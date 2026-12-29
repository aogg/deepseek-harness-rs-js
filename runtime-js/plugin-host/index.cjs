#!/usr/bin/env node
'use strict'

/**
 * dsh-rs Node/Cordis plugin host entry point (protocol v0).
 *
 * Environment:
 *   DSH_HOME     data root (contains profiles/<profile>)
 *   DSH_PROFILE  active profile name (default: web)
 *   DSH_JS_ROOT  JS asset root (informational)
 *
 * stdout is reserved for NDJSON IPC frames; diagnostics go to stderr.
 *
 * The host owns every plugin type of the active profile:
 *   - Node host halves (`dsh.bundle.patch`) load through Cordis and register
 *     tools, events and `/api/<plugin>/*` routes;
 *   - Web client halves (`dsh.client.platform === 'web'` +
 *     `exports["./client"]`) are composed by `ClientModuleRegistry` into the
 *     official `WebBootGraph` and served under `/plugins` (combo scripts,
 *     lazy chunks, source maps, `exports["./assets/*"]` assets);
 *   - hybrid packages do both.
 */

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { registerHooks } = require('node:module')

const { PROTOCOL_VERSION, ErrorCodes, ProtocolError, IpcChannel } = require('./protocol.cjs')
const { VENDOR, readJson, discoverPluginRows, rowDisabled, importPluginModule, log } = require('./loader.cjs')
const { HttpRouteServer } = require('./http-server.cjs')
const { installCoreServices } = require('./core-services.cjs')
const { ClientModuleRegistry } = require('./client-modules.cjs')

const VENDOR_FILES = {
  '@deepseek-ai/cordis': path.join(VENDOR, '@deepseek-ai/cordis/lib/index.js'),
  '@deepseek-ai/cosmokit': path.join(VENDOR, '@deepseek-ai/cosmokit/lib/index.js'),
  '@deepseek-ai/schemastery': path.join(VENDOR, '@deepseek-ai/schemastery/lib/index.mjs'),
  '@deepseek-ai/dsh-session': path.join(VENDOR, '@deepseek-ai/dsh-session/lib/index.cjs'),
  '@standard-schema/spec': path.join(VENDOR, '@standard-schema/spec/dist/index.js'),
}

const vendorHook = registerHooks({
  resolve(specifier, context, nextResolve) {
    const target = VENDOR_FILES[specifier]
    if (target) return { url: new URL('file://' + target).href, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})

function hostRelease(jsRoot) {
  const candidates = [
    jsRoot ? path.join(jsRoot, 'package.json') : null,
    jsRoot ? path.join(jsRoot, 'web', 'package.json') : null,
  ].filter(Boolean)
  for (const candidate of candidates) {
    const manifest = readJson(candidate)
    if (manifest && typeof manifest.version === 'string') {
      const commit = process.env.DSH_CLIENT_COMMIT_HASH
      return commit ? { version: manifest.version, commit } : { version: manifest.version }
    }
  }
  return undefined
}

async function main() {
  const home = process.env.DSH_HOME
  const profile = process.env.DSH_PROFILE || 'web'
  const jsRoot = process.env.DSH_JS_ROOT || ''
  if (!home) {
    throw new ProtocolError(ErrorCodes.INVALID_PARAMS, 'DSH_HOME is required')
  }
  const profileDir = path.join(home, 'profiles', profile)
  const token = crypto.randomBytes(24).toString('hex')
  const httpServer = new HttpRouteServer({ token })
  const port = await httpServer.listen()

  const inventory = { currentPlugin: null, list: [] }
  const ipc = new IpcChannel({ input: process.stdin, output: process.stdout, prefix: 'h', handlers: new Map() })
  ipc.logger = log

  const { Context } = await import('@deepseek-ai/cordis')
  const ctx = new Context()
  const services = installCoreServices(ctx, { ipc, http: null, currentInventory: inventory, httpServer })

  let fibers = []
  let shuttingDown = false

  function readProfileEntries() {
    try {
      const entries = JSON.parse(fs.readFileSync(path.join(profileDir, 'plugins.json'), 'utf8'))
      return Array.isArray(entries) ? entries : []
    } catch {
      return []
    }
  }

  const registry = new ClientModuleRegistry({
    profileDir,
    entries: readProfileEntries(),
    release: hostRelease(jsRoot),
    log,
  })
  const unregisterPluginRoute = httpServer.registerPrefix('/plugins', (request) => registry.handleRequest(request))

  function publishGraph() {
    const graph = registry.graph()
    ipc.notify('plugins.graph', { graph, errors: registry.errorsList() })
    return graph
  }

  function refreshClientGraph(entries, notify = true) {
    const result = registry.refresh(entries)
    if (notify && result.changed) {
      ipc.notify('plugins.graph', { graph: result.graph, errors: result.errors })
    }
    return result
  }

  /** Inventory rows covering bundle host rows, pure Web packages and hybrid packages. */
  function unifiedInventory() {
    const clientItems = registry.inventory()
    const byId = new Map(clientItems.map((item) => [item.id, item]))
    const seen = new Set()
    const list = inventory.list.map((row) => {
      const client = byId.get(row.pluginPackage) || byId.get(row.id) || null
      if (client) seen.add(client.id)
      return { ...row, type: client ? 'hybrid' : 'node', ...(client ? { client } : {}) }
    })
    const entries = readProfileEntries()
    const disabledIds = new Set()
    for (const entry of entries) {
      if (entry && entry.disabled === true) {
        for (const key of [entry.id, entry.name, entry.package]) {
          if (typeof key === 'string') disabledIds.add(key)
        }
      }
    }
    for (const item of clientItems) {
      if (seen.has(item.id)) continue
      list.push({
        id: item.id,
        name: item.id,
        bundle: null,
        pluginPackage: item.id,
        entry: item.clientPath,
        disabled: disabledIds.has(item.id),
        status: 'client',
        type: 'web',
        client: item,
      })
    }
    for (const issue of registry.errorsList()) {
      if (list.some((row) => row.id === issue.id)) continue
      list.push({
        id: issue.id,
        name: issue.id,
        bundle: null,
        pluginPackage: issue.id,
        entry: null,
        disabled: disabledIds.has(issue.id),
        status: 'failed',
        type: 'web',
        error: issue.error,
      })
    }
    return list
  }

  async function flushMicrotasks() {
    await Promise.resolve()
    await new Promise((resolve) => setImmediate(resolve))
    await Promise.resolve()
    await new Promise((resolve) => setImmediate(resolve))
  }

  async function disposePlugins() {
    const existing = fibers
    fibers = []
    for (const fiber of existing.reverse()) {
      try {
        await fiber?.dispose?.()
      } catch (error) {
        log(`plugin dispose failed: ${error.message}`)
      }
    }
  }

  async function loadPlugins() {
    await disposePlugins()
    inventory.list = []
    const entries = readProfileEntries()
    const discovered = discoverPluginRows({ profileDir, profileName: profile, entries })
    const disabledIds = new Set(discovered.disabledIds)
    for (const entry of entries) {
      if (entry && entry.disabled === true) {
        if (typeof entry.id === 'string') disabledIds.add(entry.id)
        if (typeof entry.name === 'string') disabledIds.add(entry.name)
        if (typeof entry.package === 'string') {
          disabledIds.add(entry.package)
          disabledIds.add(entry.package.split('/').pop())
        }
      }
    }
    for (const row of discovered.rows) {
      const disabled = rowDisabled(row.disabled) || disabledIds.has(row.id) || disabledIds.has(row.name) || disabledIds.has(row.bundle) || disabledIds.has(row.packageName)
      const summary = {
        id: row.id,
        name: row.name,
        bundle: row.bundle,
        pluginPackage: row.packageName,
        entry: row.entry,
        disabled,
        status: 'skipped',
      }
      if (disabled) {
        summary.status = 'disabled'
        inventory.list.push(summary)
        continue
      }
      if (!row.available) {
        summary.status = 'unavailable'
        inventory.list.push(summary)
        continue
      }
      inventory.currentPlugin = row.id
      try {
        const plugin = await importPluginModule(row.entry)
        const fiber = ctx.plugin(plugin, row.config || {})
        fibers.push(fiber)
        summary.status = 'loaded'
        log(`loaded plugin row ${row.id} -> ${row.name} (${row.entry}) from bundle ${row.bundle}`)
      } catch (error) {
        summary.status = 'failed'
        summary.error = error?.message || String(error)
        log(`failed to load plugin row ${row.id} (${row.name}): ${error?.stack || error}`)
      } finally {
        inventory.currentPlugin = null
      }
      inventory.list.push(summary)
    }
    await flushMicrotasks()
    return inventory.list
  }

  ipc.on('ping', () => ({ pong: true, protocolVersion: PROTOCOL_VERSION }))
  ipc.on('tools.invoke', async (params) => {
    if (!params || typeof params.name !== 'string') {
      throw new ProtocolError(ErrorCodes.INVALID_PARAMS, 'tools.invoke requires a tool name')
    }
    const value = await services.invokeTool(params.name, params.arguments)
    return { value: value === undefined ? null : value }
  })
  ipc.on('plugins.reload', async () => {
    const list = await loadPlugins()
    refreshClientGraph(readProfileEntries(), false)
    publishGraph()
    return { inventory: unifiedInventory(), graph: registry.graph() }
  })
  // Re-scan only the Web client half; Cordis fibers and their tools/routes stay untouched.
  ipc.on('plugins.refreshClient', () => {
    const result = refreshClientGraph(readProfileEntries(), false)
    if (result.changed) publishGraph()
    return { graph: registry.graph(), errors: registry.errorsList(), changed: result.changed }
  })
  ipc.on('plugins.graph', () => ({ graph: registry.graph(), errors: registry.errorsList() }))
  ipc.on('plugins.inventory', () => ({ inventory: unifiedInventory() }))
  ipc.on('plugins.errors', () => ({ errors: registry.errorsList() }))
  ipc.on('shutdown', async () => {
    setImmediate(() => shutdown(0))
    return { ok: true }
  })
  ipc.on('events.publish', (params) => {
    services.deliverEvent(params.name, params.payload)
    return { ok: true }
  })

  await loadPlugins()
  refreshClientGraph(readProfileEntries(), false)

  ipc.send({
    type: 'ready',
    protocolVersion: PROTOCOL_VERSION,
    pid: process.pid,
    profile,
    jsRoot,
    http: { port, token },
    capabilities: [
      'tools.register',
      'tools.invoke',
      'events.publish',
      'storage',
      'session',
      'settings',
      'workspace',
      'http.routes',
      'plugins.graph',
      'plugins.client-modules',
    ],
    inventory: unifiedInventory(),
    tools: services.dsh.tools.list(),
    graph: registry.graph(),
    errors: registry.errorsList(),
  })

  async function shutdown(code) {
    if (shuttingDown) return
    shuttingDown = true
    try {
      await disposePlugins()
      unregisterPluginRoute()
      await httpServer.close()
      ipc.close()
    } finally {
      vendorHook?.deregister?.()
      process.exit(code)
    }
  }

  process.on('SIGTERM', () => shutdown(0))
  process.on('SIGINT', () => shutdown(0))
  process.stdin.on('end', () => shutdown(0))
  process.on('uncaughtException', (error) => log(`uncaught exception: ${error?.stack || error}`))
  process.on('unhandledRejection', (error) => log(`unhandled rejection: ${error?.stack || error}`))
}

main().catch((error) => {
  log(`fatal: ${error?.stack || error}`)
  process.exit(1)
})