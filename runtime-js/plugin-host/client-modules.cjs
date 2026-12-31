'use strict'

/**
 * Client-side plugin module registry (Web half of every installed plugin).
 *
 * Ported from the official `@deepseek-ai/dsh-client-modules` Node half so the
 * dsh-rs Node plugin host serves the same `/plugins` contract: combo scripts
 * (`/plugins/??<pkgA>/client.js,<pkgB>/client.js&rev=<rev>`), package-local
 * lazy chunks (`/plugins/<pkg>/client.<name>.js?rev=<rev>`), indexed source
 * maps and `exports["./assets/*"]` package assets with the official caching
 * headers. Discovery is profile-driven (dependencies, `dsh.profile.bundles`,
 * `plugins.json`, bundle patch rows, `DSH_PLUGIN_DEV_PATHS`), covering pure
 * Web packages, bundle packages and bundles whose patch rows reference Web
 * child packages.
 */

const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { createRequire } = require('node:module')
const { Readable } = require('node:stream')

const { readJson, bundleRows, log } = require('./loader.cjs')

const HASH_REVISION_LENGTH = 12
const MAX_COMBO_URL_BYTES = 3 * 1024
const COMBO_REVISION_PLACEHOLDER = '0'.repeat(HASH_REVISION_LENGTH)
const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable'
const PLUGIN_ROUTE = '/plugins'
const PACKAGE_ASSET_SEGMENT = 'assets'
const PACKAGE_ASSET_PATH = /^\/plugins\/(@[^/]+\/[^/]+|[^@/][^/]*)\/assets\/(.*)$/
const CLIENT_CHUNK_FILE = /^client\.[A-Za-z0-9][A-Za-z0-9._-]*\.js$/
const PACKAGE_ASSET_MEDIA_TYPES = new Map([
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.woff2', 'font/woff2'],
  ['.woff', 'font/woff'],
  ['.ttf', 'font/ttf'],
  ['.otf', 'font/otf'],
])
const SOURCE_MAP_TRAILER = /(?:\r?\n)?\/\/# sourceMappingURL=[^\r\n]*(?:\r?\n)?$/
const SOURCE_URL_TRAILER = /(?:\r?\n)?\/\/# sourceURL=([^\r\n]+)(?:\r?\n)?$/
const PARSER_PRELOAD_IDS = ['@deepseek-ai/dsh-client-modules']

function shortHash(input) {
  return createHash('sha1').update(input).digest('hex').slice(0, HASH_REVISION_LENGTH)
}

function framedHash(domain, parts) {
  const hash = createHash('sha1').update(domain).update('\0')
  for (const part of parts) hash.update(`${String(Buffer.byteLength(part))}:`).update(part)
  return hash.digest('hex').slice(0, HASH_REVISION_LENGTH)
}

/** Identify an entry's build from filesystem metadata without hashing its contents. */
function artifactRevision(baseline) {
  return framedHash('plugin-artifact', [String(baseline.mtimeMs), String(baseline.ctimeMs), String(baseline.size)])
}

function packageAssetMediaType(assetPath) {
  const name = assetPath.slice(Math.max(assetPath.lastIndexOf('/'), assetPath.lastIndexOf('\\')) + 1)
  const dot = name.lastIndexOf('.')
  return dot <= 0 ? undefined : PACKAGE_ASSET_MEDIA_TYPES.get(name.slice(dot).toLowerCase())
}

/** Resolve `exports["./client"]` to a relative path, accepting the string and one-level conditional forms. */
function clientExportOf(pkgName, exportsField) {
  if (typeof exportsField !== 'object' || exportsField === null) return undefined
  const client = exportsField['./client']
  if (client === undefined) return undefined
  if (typeof client === 'string') return client
  if (typeof client === 'object' && client !== null) {
    const fallback = client.default
    if (typeof fallback === 'string') return fallback
    // Legacy dsh-rs manifests also used a `browser` condition.
    if (typeof client.browser === 'string') return client.browser
  }
  throw new Error(`client-modules: ${pkgName} exports["./client"] must be a string or an object with a string default`)
}

function optionalStringArray(subject, field, value) {
  if (value === undefined) return undefined
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new Error(`client-modules: ${subject} ${field} must be a string array`)
  }
  return value
}

function isClientIsolation(value) {
  return typeof value === 'string' && ['script', 'style', 'scriptandstyle'].includes(value)
}

/** Validate a package's `dsh.client` declaration. */
function parseDshClient(pkgName, value) {
  if (value === undefined) return undefined
  if (typeof value !== 'object' || value === null) {
    throw new Error(`client-modules: ${pkgName} dsh.client must be an object`)
  }
  const platform = value.platform
  if (platform !== undefined && typeof platform !== 'string') {
    throw new Error(`client-modules: ${pkgName} dsh.client.platform must be a string`)
  }
  const inject = optionalStringArray(pkgName, 'dsh.client.inject', value.inject)
  const external = optionalStringArray(pkgName, 'dsh.client.external', value.external)
  if (value.immediately !== undefined && typeof value.immediately !== 'boolean') {
    throw new Error(`client-modules: ${pkgName} dsh.client.immediately must be a boolean`)
  }
  return {
    platform,
    inject,
    external,
    immediately: value.immediately === true,
  }
}

function isolationOf(value) {
  if (value === undefined || value === null) return { mode: undefined, script: false, style: false }
  if (!isClientIsolation(value)) {
    throw new Error(`client-modules: isolation must be "script", "style", or "scriptandstyle", received ${JSON.stringify(value)}`)
  }
  return { mode: value, script: value !== 'style', style: value !== 'script' }
}

// ---------------------------------------------------------------------------
// Discovery
// ---------------------------------------------------------------------------

function devPluginDirs() {
  const dirs = new Map()
  for (const directory of String(process.env.DSH_PLUGIN_DEV_PATHS || '').split(path.delimiter).filter(Boolean)) {
    const manifest = readJson(path.join(directory, 'package.json'))
    if (!manifest || typeof manifest.name !== 'string') continue
    if (!manifest?.dsh?.client && !manifest?.dsh?.bundle?.patch) continue
    dirs.set(manifest.name, directory)
  }
  return dirs
}

/**
 * Scan the profile for every package that carries a Web client half
 * (`dsh.client.platform === 'web'` + `exports["./client"]`).
 *
 * Returns `{ packages, errors, devDirs }`. Each package carries the resolved
 * client entry, its `dsh.client` metadata and the isolation mode from its
 * `plugins.json` row. Broken packages are reported in `errors` and never
 * poison the rest of the scan.
 */
function discoverClientPackages({ profileDir, entries }) {
  const manifest = readJson(path.join(profileDir, 'package.json')) || {}
  const dependencies = manifest.dependencies && typeof manifest.dependencies === 'object' ? manifest.dependencies : {}
  const profileBundles = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : []
  const nodeModules = path.join(profileDir, 'node_modules')
  const devDirs = devPluginDirs()

  const entryById = new Map()
  for (const row of Array.isArray(entries) ? entries : []) {
    if (!row || typeof row !== 'object') continue
    for (const key of [row.package, row.name, row.id]) {
      if (typeof key === 'string' && !entryById.has(key)) entryById.set(key, row)
    }
  }

  const candidates = new Set()
  for (const name of Object.keys(dependencies)) candidates.add(name)
  for (const name of profileBundles) if (typeof name === 'string') candidates.add(name)
  for (const row of Array.isArray(entries) ? entries : []) {
    if (row && typeof row.name === 'string') candidates.add(row.name)
    if (row && typeof row.package === 'string') candidates.add(row.package)
  }
  for (const name of devDirs.keys()) candidates.add(name)

  // Bundle packages may reference Web child packages from their patch rows;
  // expand them into candidates as well.
  for (const name of [...candidates]) {
    const directory = devDirs.get(name) || path.join(nodeModules, ...name.split('/'))
    const packageManifest = readJson(path.join(directory, 'package.json'))
    if (!packageManifest || !packageManifest?.dsh?.bundle?.patch) continue
    let rows = []
    try {
      rows = bundleRows(profileDir, name, directory, packageManifest)
    } catch {
      rows = []
    }
    for (const row of rows) {
      if (typeof row.name === 'string') candidates.add(row.name)
    }
  }

  const packages = []
  const errors = []
  const seen = new Set()
  for (const name of candidates) {
    if (seen.has(name)) continue
    seen.add(name)
    const directory = devDirs.get(name) || path.join(nodeModules, ...name.split('/'))
    const manifestPath = path.join(directory, 'package.json')
    const packageManifest = readJson(manifestPath)
    if (!packageManifest) continue
    let declaration
    try {
      declaration = parseDshClient(name, packageManifest?.dsh?.client)
    } catch (error) {
      errors.push({ id: name, error: error.message })
      continue
    }
    if (declaration === undefined || declaration.platform !== 'web') continue
    let relative
    try {
      relative = clientExportOf(name, packageManifest.exports)
    } catch (error) {
      errors.push({ id: name, error: error.message })
      continue
    }
    if (relative === undefined) {
      errors.push({ id: name, error: `client-modules: ${name} declares dsh.client but exports no "./client" bundle` })
      continue
    }
    const clientPath = path.resolve(directory, relative)
    try {
      const stat = fs.statSync(clientPath)
      if (!stat.isFile()) throw new Error('not a file')
    } catch {
      errors.push({
        id: name,
        error: `client-modules: ${name} is missing its built client bundle ${relative}; run the package build (pnpm run build) before loading it`,
      })
      continue
    }
    const row = entryById.get(name)
    let isolation
    try {
      isolation = isolationOf(row?.__unstable_enable_client_isolation ?? row?.isolation)
    } catch (error) {
      errors.push({ id: name, error: error.message })
      continue
    }
    packages.push({
      id: name,
      packageName: name,
      directory,
      manifestPath,
      clientPath,
      declaration,
      isolation,
    })
  }
  packages.sort((left, right) => left.id.localeCompare(right.id))
  return { packages, errors, devDirs }
}

// ---------------------------------------------------------------------------
// Combo URL helpers and bundles
// ---------------------------------------------------------------------------

function comboSearch(ids, rev, sourceMap = false) {
  const resources = ids.map((id) => `${id}/client.js${sourceMap ? '.map' : ''}`).join(',')
  return `??${resources}&rev=${rev}`
}

function comboUrl(ids, rev, sourceMap = false) {
  return `${PLUGIN_ROUTE}/${comboSearch(ids, rev, sourceMap)}`
}

/** Document-relative browser reference (leading slash stripped). */
function comboReference(ids, rev, sourceMap = false) {
  return comboUrl(ids, rev, sourceMap).slice(1)
}

function chunkUrl(id, fileName, rev, sourceMap = false) {
  return `${PLUGIN_ROUTE}/${id}/${fileName}${sourceMap ? '.map' : ''}?rev=${rev}`
}

function chunkMapReference(fileName, rev) {
  return `${fileName}.map?rev=${rev}`
}

function projectedComboUrlBytes(records) {
  return Buffer.byteLength(comboReference(records.map((record) => record.entry.id), COMBO_REVISION_PLACEHOLDER, true))
}

/** Partition one phase in graph order without letting a URL exceed 3 KiB. */
function partitionComboRecords(records) {
  const chunks = []
  let current = []
  for (const record of records) {
    const candidate = [...current, record]
    if (projectedComboUrlBytes(candidate) <= MAX_COMBO_URL_BYTES) {
      current = candidate
      continue
    }
    if (current.length === 0) {
      throw new Error(`client-modules: ${record.entry.id} exceeds the ${MAX_COMBO_URL_BYTES}-byte combo URL limit`)
    }
    chunks.push(current)
    current = [record]
    if (projectedComboUrlBytes(current) > MAX_COMBO_URL_BYTES) {
      throw new Error(`client-modules: ${record.entry.id} exceeds the ${MAX_COMBO_URL_BYTES}-byte combo URL limit`)
    }
  }
  if (current.length > 0) chunks.push(current)
  return chunks
}

function prepareSource(resource) {
  let source = resource.record.readBundle().toString('utf8')
  const sourceUrl = SOURCE_URL_TRAILER.exec(source)?.[1]
  source = source.replace(SOURCE_URL_TRAILER, '').replace(SOURCE_MAP_TRAILER, '')
  if (!source.endsWith('\n')) source += '\n'
  const fallbackSource = sourceUrl === undefined
    ? `/plugins/${resource.id}/${resource.fileName}`
    : /^(?:[A-Za-z][A-Za-z\d+.-]*:|\/)/.test(sourceUrl) ? sourceUrl : `/${sourceUrl}`
  return { source, fallbackSource }
}

function comboScript(input, sourceMapUrl) {
  return Buffer.from(sourceMapUrl === undefined ? input : `${input}//# sourceMappingURL=${sourceMapUrl}\n`)
}

function readSourceMap(clientPath) {
  let body
  try {
    body = fs.readFileSync(`${clientPath}.map`)
  } catch (error) {
    if (error?.code === 'ENOENT') return undefined
    throw error
  }
  let parsed
  try {
    parsed = JSON.parse(body.toString('utf8'))
  } catch {
    return undefined
  }
  if (
    typeof parsed !== 'object' || parsed === null
    || parsed.version !== 3
    || !Array.isArray(parsed.sources)
    || parsed.sources.some((source) => typeof source !== 'string')
    || !Array.isArray(parsed.names)
    || parsed.names.some((name) => typeof name !== 'string')
    || typeof parsed.mappings !== 'string'
  ) {
    return undefined
  }
  return parsed
}

function newlineCount(value) {
  let count = 0
  for (const char of value) if (char === '\n') count += 1
  return count
}

function comboSectionMap(resource, original) {
  const sourcePaths = original.sources
  const sourceRoot = typeof original.sourceRoot === 'string' ? original.sourceRoot : ''
  const base = new URL(`/plugins/${resource.id}/client.js.map`, 'http://dsh.invalid')
  const relocated = sourcePaths.map((source) => {
    const separator = sourceRoot !== '' && !sourceRoot.endsWith('/') && !source.startsWith('/') ? '/' : ''
    const resolved = new URL(`${sourceRoot}${separator}${source}`, base)
    return resolved.origin === base.origin
      ? `${resolved.pathname}${resolved.search}${resolved.hash}`
      : resolved.href
  })
  const section = { ...original, sources: relocated }
  delete section.sourceRoot
  return section
}

function identitySectionMap(source, sourceUrl) {
  const mappings = Array.from({ length: newlineCount(source) }, (_, index) => (index === 0 ? 'AAAA' : 'AACA')).join(';')
  return {
    version: 3,
    names: [],
    sources: [sourceUrl],
    sourcesContent: [source],
    mappings,
  }
}

/** Run one producer in the first requester's microtask and share its settlement. */
function lazyBody(produce) {
  let result
  return () => {
    result ??= Promise.resolve().then(produce).catch((error) => {
      result = undefined
      throw error
    })
    return result
  }
}

function comboRevision(resources) {
  return framedHash('combo', resources.flatMap((resource) => [resource.id, resource.rev]))
}

function buildComboScript(resources, sourceMapUrl) {
  let source = ''
  for (const resource of resources) source += `${prepareSource(resource).source};\n`
  return comboScript(source, sourceMapUrl)
}

function buildComboSourceMap(resources, sourceMapOf, fileName = 'client.js') {
  const sections = []
  let line = 0
  for (const resource of resources) {
    const prepared = prepareSource(resource)
    const sourceMap = sourceMapOf(resource.clientPath)
    let section = identitySectionMap(prepared.source, prepared.fallbackSource)
    if (sourceMap !== undefined) {
      try {
        section = comboSectionMap(resource, sourceMap)
      } catch {
        // Malformed authored map: the identity fallback keeps the bundle debuggable.
      }
    }
    sections.push({ offset: { line, column: 0 }, map: section })
    line += newlineCount(`${prepared.source};\n`)
  }
  return Buffer.from(`${JSON.stringify({ version: 3, file: fileName, sections })}\n`)
}

function buildCombo(records, sourceMapOf, revision) {
  const resources = records.map((record) => ({
    id: record.entry.id,
    rev: record.entry.rev,
    clientPath: record.meta.clientPath,
    fileName: 'client.js',
    record,
  }))
  const rev = revision ?? comboRevision(resources)
  const entries = resources.map((resource) => resource.id)
  const url = comboUrl(entries, rev)
  const sourceMapUrl = comboUrl(entries, rev, true)
  return {
    url,
    rev,
    entries,
    sourceMapUrl,
    scriptBody: lazyBody(() => buildComboScript(resources, comboSearch(entries, rev, true))),
    sourceMapBody: lazyBody(() => buildComboSourceMap(resources, sourceMapOf)),
  }
}

function buildBatch(phase, records, sourceMapOf) {
  const artifact = buildCombo(records, sourceMapOf)
  return {
    ...artifact,
    descriptor: {
      phase,
      url: artifact.url.slice(1),
      rev: artifact.rev,
      entries: artifact.entries,
    },
  }
}

function graphRow(id, rev, meta, isolation) {
  return {
    id,
    url: comboReference([id], rev),
    rev,
    ...(meta.inject !== undefined ? { inject: meta.inject } : {}),
    ...(meta.immediately ? { immediately: true } : {}),
    ...(meta.external !== undefined && meta.external.length > 0 ? { external: meta.external } : {}),
    ...(isolation.mode === undefined ? {} : { isolation: isolation.mode }),
  }
}

function stripClientSuffix(spec) {
  return spec.endsWith('/client') ? spec.slice(0, -'/client'.length) : spec
}

/** Order rows so every requested dynamic package precedes its consumers; reject self-requests and cycles. */
function orderByModuleGraph(entries) {
  const rowsById = new Map()
  for (const entry of entries) rowsById.set(entry.id, entry)
  const ordered = []
  const placed = new Set()
  const open = []
  const visit = (entry) => {
    if (placed.has(entry.id)) return
    const cycleStart = open.indexOf(entry.id)
    if (cycleStart !== -1) {
      throw new Error(`client-modules: module graph cycle ${[...open.slice(cycleStart), entry.id].join(' -> ')}`)
    }
    open.push(entry.id)
    for (const name of entry.external ?? []) {
      const dependency = rowsById.get(name) ?? rowsById.get(stripClientSuffix(name))
      if (dependency === entry) {
        throw new Error(`client-modules: "${entry.id}" requests module "${name}" that it answers itself`)
      }
      if (dependency !== undefined) visit(dependency)
    }
    open.pop()
    placed.add(entry.id)
    ordered.push(entry)
  }
  for (const entry of entries) visit(entry)
  return ordered
}

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

class ClientModuleRegistry {
  constructor({ profileDir, entries = [], release, log: logger = log }) {
    this.profileDir = profileDir
    this.entries = Array.isArray(entries) ? entries : []
    this.release = release
    this.log = logger
    this.table = new Map()
    this.errors = []
    this.responses = new Map()
    this.batchResponses = new Map()
    this.previousBatchResponses = new Map()
    this.chunkResponses = new Map()
    this.composed = { rev: shortHash('[]'), ...(release ? { release } : {}), entries: [], batches: [] }
    this.graphListeners = new Set()
    this.readSourceMap = (clientPath) => {
      try {
        return readSourceMap(clientPath)
      } catch (error) {
        this.log(`source map ignored for ${clientPath}: ${error.message}`)
        return undefined
      }
    }
  }

  onGraphChanged(listener) {
    this.graphListeners.add(listener)
    return () => this.graphListeners.delete(listener)
  }

  notifyGraphChanged() {
    for (const listener of this.graphListeners) {
      try {
        listener(this.composed)
      } catch (error) {
        this.log(`graph listener failed: ${error.message}`)
      }
    }
  }

  /** Re-scan the profile and recompose the boot graph when any package changed. */
  refresh(entries) {
    if (Array.isArray(entries)) this.entries = entries
    const scanned = discoverClientPackages({ profileDir: this.profileDir, entries: this.entries })
    const next = new Map()
    this.errors = scanned.errors.slice()
    // 禁用插件（plugins.json disabled:true）不进入 Web 启动图与 combo 资源。
    const disabledIds = new Set()
    for (const entry of Array.isArray(this.entries) ? this.entries : []) {
      if (!entry || entry.disabled !== true) continue
      for (const key of [entry.id, entry.name, entry.package]) {
        if (typeof key === 'string' && key.length > 0) {
          disabledIds.add(key)
          if (key.includes('/')) disabledIds.add(key.split('/').pop())
        }
      }
    }
    for (const pkg of scanned.packages) {
      if (disabledIds.has(pkg.id) || disabledIds.has(pkg.id.replace(/^@[^/]+\//, ''))) continue
      let baseline
      let rev
      try {
        const stat = fs.statSync(pkg.clientPath)
        baseline = { path: pkg.clientPath, mtimeMs: stat.mtimeMs, ctimeMs: stat.ctimeMs, size: stat.size }
        rev = artifactRevision(baseline)
      } catch (error) {
        this.errors.push({ id: pkg.id, error: `client-modules: cannot stat ${pkg.clientPath}: ${error.message}` })
        continue
      }
      const meta = {
        clientPath: pkg.clientPath,
        manifestPath: pkg.manifestPath,
        inject: pkg.declaration.inject,
        external: pkg.declaration.external ?? [],
        immediately: pkg.declaration.immediately,
      }
      const existing = this.table.get(pkg.id)
      if (
        existing
        && existing.rev === rev
        && existing.meta.clientPath === meta.clientPath
        && existing.meta.manifestPath === meta.manifestPath
        && JSON.stringify(existing.meta.inject) === JSON.stringify(meta.inject)
        && JSON.stringify(existing.meta.external) === JSON.stringify(meta.external)
        && existing.meta.immediately === meta.immediately
        && existing.isolation.mode === pkg.isolation.mode
      ) {
        next.set(pkg.id, existing)
        continue
      }
      let cached
      next.set(pkg.id, {
        entry: graphRow(pkg.id, rev, meta, pkg.isolation),
        rev,
        meta,
        isolation: pkg.isolation,
        baseline,
        readBundle() {
          cached ??= fs.readFileSync(meta.clientPath)
          return cached
        },
      })
    }
    let changed = next.size !== this.table.size
    for (const [id, record] of next) {
      if (this.table.get(id) !== record) {
        changed = true
        break
      }
    }
    for (const id of this.table.keys()) {
      if (!next.has(id)) {
        changed = true
        break
      }
    }
    if (!changed) return { changed: false, graph: this.composed, errors: this.errors }
    this.table = next
    try {
      this.composed = this.compose()
    } catch (error) {
      this.errors.push({ id: '*', error: error.message })
      this.log(`client module graph composition failed: ${error.message}`)
      return { changed: false, graph: this.composed, errors: this.errors }
    }
    this.notifyGraphChanged()
    return { changed: true, graph: this.composed, errors: this.errors }
  }

  compose() {
    const entries = orderByModuleGraph([...this.table.values()].map((record) => record.entry))
    const bootstrap = PARSER_PRELOAD_IDS
      .map((id) => this.table.get(id))
      .filter((record) => record !== undefined)
    const bootstrapIds = new Set(bootstrap.map((record) => record.entry.id))
    const application = entries
      .map((entry) => this.table.get(entry.id))
      .filter((record) => record !== undefined && !bootstrapIds.has(record.entry.id) && !record.isolation.script)
    const artifacts = []
    for (const records of partitionComboRecords(bootstrap)) {
      artifacts.push(buildBatch('bootstrap', records, this.readSourceMap))
    }
    for (const records of partitionComboRecords(application)) {
      artifacts.push(buildBatch('application', records, this.readSourceMap))
    }
    const batchResponses = new Map()
    for (const artifact of artifacts) {
      batchResponses.set(artifact.url, {
        body: artifact.scriptBody,
        contentType: 'text/javascript; charset=utf-8',
      })
      batchResponses.set(artifact.sourceMapUrl, {
        body: artifact.sourceMapBody,
        contentType: 'application/json; charset=utf-8',
      })
    }
    const responses = new Map(batchResponses)
    for (const record of this.table.values()) {
      const artifact = buildCombo([record], this.readSourceMap, record.entry.rev)
      if (!responses.has(artifact.url)) {
        responses.set(artifact.url, { body: artifact.scriptBody, contentType: 'text/javascript; charset=utf-8' })
      }
      if (!responses.has(artifact.sourceMapUrl)) {
        responses.set(artifact.sourceMapUrl, { body: artifact.sourceMapBody, contentType: 'application/json; charset=utf-8' })
      }
    }
    this.previousBatchResponses = this.batchResponses
    this.batchResponses = batchResponses
    this.responses = responses
    const batches = artifacts.map((artifact) => artifact.descriptor)
    return {
      rev: shortHash(JSON.stringify({ entries, batches })),
      ...(this.release ? { release: this.release } : {}),
      entries,
      batches,
    }
  }

  graph() {
    return this.composed
  }

  inventory() {
    return [...this.table.values()].map((record) => ({
      id: record.entry.id,
      url: record.entry.url,
      rev: record.rev,
      inject: record.meta.inject ?? [],
      external: record.meta.external ?? [],
      immediately: record.meta.immediately === true,
      ...(record.isolation.mode ? { isolation: record.isolation.mode } : {}),
      clientPath: record.meta.clientPath,
    }))
  }

  errorsList() {
    return this.errors.slice()
  }

  chunkRequest(requestUrl) {
    const resourceUrl = `${requestUrl.pathname}${requestUrl.search}`
    for (const record of this.table.values()) {
      const prefix = `/plugins/${record.entry.id}/`
      if (!requestUrl.pathname.startsWith(prefix)) continue
      const requested = requestUrl.pathname.slice(prefix.length)
      const sourceMap = requested.endsWith('.map')
      const fileName = sourceMap ? requested.slice(0, -'.map'.length) : requested
      // The Node client entry and its split chunks share this directory but
      // must never be served as browser factory scripts.
      if (!CLIENT_CHUNK_FILE.test(fileName) || fileName === 'client.node.js' || fileName.startsWith('client.node.')) return undefined
      if (resourceUrl !== chunkUrl(record.entry.id, fileName, record.entry.rev, sourceMap)) return undefined
      return { record, fileName, sourceMap, resourceUrl }
    }
    return undefined
  }

  chunkResponse(requestUrl) {
    const request = this.chunkRequest(requestUrl)
    if (request === undefined) return undefined
    const { record, fileName, sourceMap, resourceUrl } = request
    const clientPath = path.join(path.dirname(record.meta.clientPath), fileName)
    try {
      const stat = fs.statSync(clientPath)
      if (!stat.isFile()) return undefined
    } catch {
      return undefined
    }
    const sourceMapUrl = chunkMapReference(fileName, record.entry.rev)
    const resource = {
      id: record.entry.id,
      rev: record.entry.rev,
      clientPath,
      fileName,
      record: { readBundle: () => fs.readFileSync(clientPath) },
    }
    const response = sourceMap
      ? {
          body: lazyBody(() => buildComboSourceMap([resource], this.readSourceMap, fileName)),
          contentType: 'application/json; charset=utf-8',
        }
      : {
          body: lazyBody(() => buildComboScript([resource], sourceMapUrl)),
          contentType: 'text/javascript; charset=utf-8',
        }
    this.chunkResponses.set(resourceUrl, response)
    this.responses.set(resourceUrl, response)
    return response
  }

  assetResponse(method, record, assetPath, ifNoneMatch) {
    if (record === undefined || assetPath === '') return { status: 404 }
    let decoded
    try {
      decoded = decodeURIComponent(assetPath)
    } catch {
      return { status: 404 }
    }
    if (decoded === '' || decoded === '.' || decoded === '..' || decoded.includes('\0')) return { status: 404 }
    let file
    try {
      file = createRequire(record.meta.manifestPath).resolve(`${record.entry.id}/${PACKAGE_ASSET_SEGMENT}/${decoded}`)
    } catch {
      return { status: 404 }
    }
    const mediaType = packageAssetMediaType(file)
    if (mediaType === undefined) return { status: 404 }
    const headers = {
      'content-type': mediaType,
      'cache-control': IMMUTABLE_CACHE,
      etag: `"${assetPath}"`,
      'x-content-type-options': 'nosniff',
      ...(mediaType === 'image/svg+xml' ? { 'content-security-policy': "script-src 'none'" } : {}),
    }
    if (ifNoneMatch === headers.etag) return { status: 304, headers }
    return { status: 200, headers, ...(method === 'HEAD' ? {} : { body: fs.createReadStream(file) }) }
  }

  /** Answer one `/plugins/...` request (GET/HEAD only). */
  async handleRequest(request) {
    const method = String(request.method || 'GET').toUpperCase()
    if (method !== 'GET' && method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { allow: 'GET, HEAD', 'x-content-type-options': 'nosniff' } })
    }
    const requestUrl = new URL(request.url, 'http://x')
    const asset = PACKAGE_ASSET_PATH.exec(requestUrl.pathname)
    if (asset !== null) {
      const [, packageName = '', assetPath = ''] = asset
      const resource = this.assetResponse(method, this.table.get(packageName), assetPath, request.headers.get('if-none-match') ?? undefined)
      if (resource.status === 404) return new Response(null, { status: 404 })
      if (resource.status === 304) return new Response(null, { status: 304, headers: resource.headers })
      if (resource.body === undefined) return new Response(null, { status: 200, headers: resource.headers })
      return new Response(Readable.toWeb(resource.body), { status: 200, headers: resource.headers })
    }
    const resourceUrl = `${requestUrl.pathname}${requestUrl.search}`
    const response = this.responses.get(resourceUrl)
      ?? this.previousBatchResponses.get(resourceUrl)
      ?? this.chunkResponse(requestUrl)
    if (response !== undefined) {
      const headers = {
        'content-type': response.contentType,
        'cache-control': IMMUTABLE_CACHE,
        'x-content-type-options': 'nosniff',
      }
      if (method === 'HEAD') return new Response(null, { status: 200, headers })
      const body = await response.body()
      return new Response(body, { status: 200, headers })
    }
    return new Response(JSON.stringify({ ok: false, error: { code: 'not_found', message: `unknown plugin resource ${requestUrl.pathname}` } }), {
      status: 404,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    })
  }
}

module.exports = {
  ClientModuleRegistry,
  discoverClientPackages,
  clientExportOf,
  parseDshClient,
  orderByModuleGraph,
  comboUrl,
  comboReference,
  packageAssetMediaType,
  artifactRevision,
  PACKAGE_ASSET_MEDIA_TYPES,
  PACKAGE_ASSET_SEGMENT,
  IMMUTABLE_CACHE,
}
