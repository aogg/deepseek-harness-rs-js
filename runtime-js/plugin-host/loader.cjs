'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const VENDOR = path.join(__dirname, 'vendor', 'node_modules')
const yaml = require(path.join(VENDOR, 'js-yaml'))

const JsTag = new yaml.Type('tag:yaml.org,2002:js', {
  kind: 'scalar',
  construct: (data) => ({ __js: String(data) }),
})
const YAML_SCHEMA = yaml.DEFAULT_SCHEMA.extend([JsTag])

function log(message, ...rest) {
  process.stderr.write(`[plugin-host] ${message}${rest.length ? ' ' + rest.map((item) => String(item)).join(' ') : ''}\n`)
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

function insidePackage(packageDir, relative) {
  const clean = relative.startsWith('./') ? relative.slice(2) : relative
  const target = path.resolve(packageDir, clean)
  const root = path.resolve(packageDir)
  return target === root || target.startsWith(root + path.sep) ? target : null
}

function resolveEntry(packageDir, manifest) {
  let relative = typeof manifest.main === 'string' ? manifest.main : 'index.js'
  const exportsField = manifest.exports
  if (exportsField) {
    const root = typeof exportsField === 'string' ? exportsField : exportsField['.'] ?? exportsField
    if (typeof root === 'string') relative = root
    else if (root && typeof root === 'object') {
      const pick = root.import?.default ?? root.import ?? root.default ?? root.node ?? root.browser
      if (typeof pick === 'string') relative = pick
      else if (pick && typeof pick === 'object' && typeof pick.default === 'string') relative = pick.default
    }
  }
  for (const candidate of [relative, 'lib/index.js', 'lib/index.mjs', 'lib/index.cjs', 'index.js']) {
    const file = insidePackage(packageDir, candidate)
    if (file && fs.existsSync(file) && fs.statSync(file).isFile()) return file
  }
  return null
}

function patchFiles(manifest) {
  const patch = manifest?.dsh?.bundle?.patch
  if (typeof patch === 'string') return [patch]
  if (Array.isArray(patch)) return patch.filter((item) => typeof item === 'string')
  return []
}

function loadPatchRows(patchPath) {
  let text
  try {
    text = fs.readFileSync(patchPath, 'utf8')
  } catch {
    return []
  }
  let parsed
  try {
    parsed = yaml.load(text, { schema: YAML_SCHEMA })
  } catch (error) {
    log(`failed to parse patch ${patchPath}: ${error.message}`)
    return []
  }
  if (!Array.isArray(parsed)) return []
  const rows = []
  for (const entry of parsed) {
    if (!entry || typeof entry !== 'object') continue
    if (Array.isArray(entry.insert)) {
      for (const row of entry.insert) {
        if (row && typeof row === 'object' && typeof row.name === 'string') {
          rows.push({
            id: typeof row.id === 'string' ? row.id : row.name,
            name: row.name,
            disabled: row.disabled,
            config: row.config && typeof row.config === 'object' ? row.config : {},
          })
        }
      }
    }
  }
  return rows
}

function bundleRows(profileDir, packageName, packageDir, manifest) {
  const rows = []
  for (const relative of patchFiles(manifest)) {
    const file = insidePackage(packageDir, relative)
    if (!file || !fs.existsSync(file)) {
      log(`bundle patch missing for ${packageName}: ${relative}`)
      continue
    }
    rows.push(...loadPatchRows(file))
  }
  return rows
}

function rowDisabled(value) {
  if (value === true) return true
  if (value === false || value === undefined || value === null) return false
  if (typeof value === 'string') return !['false', '!!js false', 'no', '0'].includes(value.trim().toLowerCase())
  if (typeof value === 'object' && value.__js) return false
  return Boolean(value)
}

/**
 * Discover enabled bundle plugin rows from the active profile.
 * Returns `[{ bundle, packageName, packageDir, id, name, disabled, config, entry }]`.
 */
function discoverPluginRows({ profileDir, profileName, entries }) {
  const manifest = readJson(path.join(profileDir, 'package.json')) || {}
  const dependencies = manifest.dependencies && typeof manifest.dependencies === 'object' ? manifest.dependencies : {}
  const profileSection = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : []
  const nodeModules = path.join(profileDir, 'node_modules')
  const disabledIds = new Set()
  const collectDisabled = (list, parentDisabled = false) => {
    if (!Array.isArray(list)) return
    for (const row of list) {
      if (!row || typeof row !== 'object') continue
      const disabled = parentDisabled || row.disabled === true
      if (disabled) {
        if (typeof row.id === 'string') disabledIds.add(row.id)
        if (typeof row.name === 'string') disabledIds.add(row.name)
      }
      if (row.group === true && Array.isArray(row.config)) collectDisabled(row.config, disabled)
    }
  }
  collectDisabled(entries)

  const candidates = new Set()
  for (const name of Object.keys(dependencies)) candidates.add(name)
  for (const name of profileSection) candidates.add(name)
  for (const row of Array.isArray(entries) ? entries : []) {
    if (row && typeof row.name === 'string') candidates.add(row.name)
  }
  // Development mode: DSH_PLUGIN_DEV_PATHS is a platform-path-list of plugin
  // source directories loaded in addition to installed profile packages.
  const devDirs = new Map()
  for (const directory of String(process.env.DSH_PLUGIN_DEV_PATHS || '').split(path.delimiter).filter(Boolean)) {
    const manifest = readJson(path.join(directory, 'package.json'))
    if (!manifest || typeof manifest.name !== 'string') continue
    // Development directories may carry a Node host half (`dsh.bundle.patch`),
    // a pure Web client half (`dsh.client.platform === 'web'`) or both.
    if (!manifest?.dsh?.bundle?.patch && manifest?.dsh?.client?.platform !== 'web') continue
    devDirs.set(manifest.name, directory)
    candidates.add(manifest.name)
  }

  const rows = []
  const seen = new Set()
  for (const bundleName of candidates) {
    const bundleDir = devDirs.get(bundleName) || path.join(nodeModules, ...bundleName.split('/'))
    const bundleManifest = readJson(path.join(bundleDir, 'package.json'))
    if (!bundleManifest || !bundleManifest?.dsh?.bundle?.patch) continue
    let rowsForBundle = bundleRows(profileDir, bundleName, bundleDir, bundleManifest)
    if (rowsForBundle.length === 0) {
      rowsForBundle = [{ id: bundleName, name: bundleName, disabled: false, config: {} }]
    }
    for (const row of rowsForBundle) {
      const key = `${bundleName}:${row.id}:${row.name}`
      if (seen.has(key)) continue
      seen.add(key)
      let packageDir = path.join(nodeModules, ...row.name.split('/'))
      if (devDirs.has(row.name)) {
        packageDir = devDirs.get(row.name)
      } else if (!fs.existsSync(path.join(packageDir, 'package.json')) && row.name === bundleName) {
        packageDir = bundleDir
      }
      const pluginManifest = readJson(path.join(packageDir, 'package.json'))
      if (!pluginManifest) {
        rows.push({ ...row, bundle: bundleName, packageName: row.name, packageDir: null, entry: null, available: false })
        continue
      }
      const entry = resolveEntry(packageDir, pluginManifest)
      rows.push({
        ...row,
        bundle: bundleName,
        packageName: pluginManifest.name || row.name,
        packageDir,
        entry,
        available: Boolean(entry),
      })
    }
  }
  return { rows, disabledIds, profileName }
}

async function importPluginModule(entry) {
  const url = pathToFileURL(entry).href
  const namespace = await import(url)
  const candidates = [namespace.default, namespace]
  for (const candidate of candidates) {
    if (!candidate) continue
    if (typeof candidate === 'function' || typeof candidate.apply === 'function') return candidate
  }
  if (typeof namespace.apply === 'function' || typeof namespace.default === 'function') return namespace.default || namespace
  throw new Error(`plugin entry ${entry} does not export an apply function or plugin object`)
}

module.exports = {
  VENDOR,
  yaml,
  YAML_SCHEMA,
  readJson,
  insidePackage,
  resolveEntry,
  patchFiles,
  loadPatchRows,
  bundleRows,
  rowDisabled,
  discoverPluginRows,
  importPluginModule,
  log,
}