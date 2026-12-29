'use strict'

const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const zlib = require('node:zlib')

const { ErrorCodes, ProtocolError } = require('./protocol.cjs')
const { log } = require('./loader.cjs')

const ZSTD_MAGIC = [0x28, 0xb5, 0x2f, 0xfd]

function sessionRootDir() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'sessions')
}

function decodeSessionFile(file) {
  const buffer = fs.readFileSync(file)
  const offsets = []
  for (let i = 0; i <= buffer.length - ZSTD_MAGIC.length; i += 1) {
    if (ZSTD_MAGIC.every((byte, j) => buffer[i + j] === byte)) offsets.push(i)
  }
  offsets.push(buffer.length)
  let text = ''
  for (let i = 0; i < offsets.length - 1; i += 1) {
    const frame = buffer.subarray(offsets[i], offsets[i + 1])
    try {
      text += zlib.zstdDecompressSync(frame).toString('utf8')
      if (!text.endsWith('\n')) text += '\n'
    } catch {
      // A false-positive frame boundary inside compressed bytes is skipped.
    }
  }
  let header = null
  const events = []
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    let value
    try {
      value = JSON.parse(line)
    } catch {
      continue
    }
    if (value && value.type === 'session' && header === null) {
      header = value
      continue
    }
    if (value && typeof value.type === 'string' && typeof value.seq === 'number') events.push(value)
  }
  if (header === null) return null
  events.sort((a, b) => a.seq - b.seq)
  const seq = events.length > 0 ? events[events.length - 1].seq : -1
  const inheritedEventCount = header.inheritedEventCount ?? (header.isSeeded ? header.seedLength ?? 0 : 0)
  return {
    id: typeof header.id === 'string' ? header.id : path.basename(path.dirname(file)),
    header,
    events,
    seq,
    inheritedEventCount,
    source: 'live',
  }
}

function createSessionSnapshots(onSessionCreated) {
  const fileCache = new Map()
  const sessionCache = new Map()
  const notified = new Set()
  let indexCache = null

  function notifyCreated(snapshot) {
    if (notified.has(snapshot.id)) return
    notified.add(snapshot.id)
    if (typeof onSessionCreated === 'function') {
      try {
        onSessionCreated(snapshot)
      } catch (error) {
        log(`session/created dispatch failed for ${snapshot.id}: ${error.message}`)
      }
    }
  }

  function listFiles() {
    const root = sessionRootDir()
    const files = []
    const stack = [root]
    while (stack.length > 0) {
      const dir = stack.pop()
      let entries = []
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true })
      } catch {
        continue
      }
      for (const entry of entries) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) stack.push(full)
        else if (entry.isFile() && /^session\.v\d+\.jsonl\.zstd$/.test(entry.name)) files.push(full)
      }
    }
    return files
  }

  function fileForId(id) {
    const direct = sessionCache.get(id)
    if (direct && direct.file && fs.existsSync(direct.file)) return direct.file
    if (indexCache === null || Date.now() - indexCache.at > 1500) {
      const index = new Map()
      for (const file of listFiles()) {
        const parts = file.split(path.sep)
        const sessionDir = parts[parts.length - 2]
        if (sessionDir && !index.has(sessionDir)) index.set(sessionDir, file)
      }
      indexCache = { at: Date.now(), index }
    }
    const found = indexCache.index.get(id)
    if (found === undefined) return null
    // The session directory is the parent of the file itself.
    return found
  }

  function snapshotOfFile(file) {
    let stat
    try {
      stat = fs.statSync(file)
    } catch {
      return null
    }
    const key = `${stat.mtimeMs}:${stat.size}`
    const cached = fileCache.get(file)
    if (cached && cached.key === key) {
      sessionCache.set(cached.snapshot.id, { ...cached.snapshot, file })
      return { ...cached.snapshot, file }
    }
    let snapshot = null
    try {
      snapshot = decodeSessionFile(file)
    } catch (error) {
      log(`session decode failed for ${file}: ${error.message}`)
    }
    if (snapshot === null) return null
    fileCache.set(file, { key, snapshot })
    sessionCache.set(snapshot.id, { ...snapshot, file })
    return { ...snapshot, file }
  }

  function get(id) {
    if (typeof id !== 'string' || id === '') return undefined
    const file = fileForId(id)
    if (file === null) return undefined
    const fresh = snapshotOfFile(file)
    if (fresh === null) return undefined
    // Refresh indexCache's mapping for newly created sessions.
    if (indexCache !== null && !indexCache.index.has(id)) indexCache.index.set(id, file)
    notifyCreated(fresh)
    return fresh
  }

  function listIds() {
    const ids = new Set()
    for (const file of listFiles()) {
      const parts = file.split(path.sep)
      const id = parts[parts.length - 2]
      if (id) ids.add(id)
    }
    return ids
  }

  function list() {
    const snapshots = []
    for (const id of listIds()) {
      const snapshot = get(id)
      if (snapshot !== null && snapshot !== undefined) snapshots.push(snapshot)
    }
    return snapshots
  }

  return { get, list, listIds }
}

function createProjectionRegistry(log) {
  const definitions = new Map()
  const computed = new WeakMap()

  function applyDefinition(definition, events) {
    let state = typeof definition.init === 'function' ? definition.init() : undefined
    for (const event of events) {
      if (typeof definition.apply !== 'function') break
      try {
        const next = definition.apply(state, event)
        if (next !== undefined) state = next
      } catch (error) {
        log(`projection ${String(definition.key)} apply failed at seq ${String(event?.seq)}: ${error.message}`)
        break
      }
    }
    return state
  }

  function rawStateOfKey(session, key, definitionOverride) {
    const events = Array.isArray(session?.events) ? session.events : []
    const definition = definitionOverride || definitions.get(key)
    if (definition === undefined) return undefined
    return applyDefinition(definition, events)
  }

  function viewOfKey(session, key, definitionOverride) {
    const definition = definitionOverride || definitions.get(key)
    if (definition === undefined) return undefined
    const state = rawStateOfKey(session, key, definitionOverride)
    if (definition.wire && typeof definition.wire.view === 'function') {
      try {
        return definition.wire.view(state)
      } catch (error) {
        log(`projection ${key} view failed: ${error.message}`)
        return undefined
      }
    }
    return state
  }

  function handleFor(definition) {
    return {
      key: definition.key,
      stateOf(session) {
        return rawStateOfKey(session, definition.key, definition)
      },
    }
  }

  function register(definition) {
    if (!definition || typeof definition.key !== 'string') {
      return Promise.reject(new Error('sessionProjections.register requires a definition with a key'))
    }
    definitions.set(definition.key, definition)
    return Promise.resolve(handleFor(definition))
  }

  function get(key) {
    return definitions.get(key)
  }

  function viewOf(session, key) {
    const definition = definitions.get(key)
    if (definition !== undefined) return viewOfKey(session, key, definition)
    if (key === 'title') {
      const events = Array.isArray(session?.events) ? session.events : []
      for (let i = events.length - 1; i >= 0; i -= 1) {
        const event = events[i]
        if (event?.type === 'session/title' && typeof event.data?.title === 'string' && event.data.title !== '') return event.data.title
      }
      return undefined
    }
    if (key === 'sessionListMetadata') {
      const events = Array.isArray(session?.events) ? session.events : []
      let lastPromptAt
      let blank = true
      for (const event of events) {
        if (event?.type === 'user/message') {
          blank = false
          if (typeof event.time === 'number') lastPromptAt = event.time
        }
      }
      return { blank, ...(lastPromptAt === undefined ? {} : { lastPromptAt }) }
    }
    return undefined
  }

  function snapshot(session, keys) {
    if (session === null || typeof session !== 'object') return undefined
    const wanted = keys === undefined ? [...definitions.keys()] : Array.from(keys)
    const values = {}
    for (const key of wanted) {
      const value = viewOf(session, key)
      if (value !== undefined) values[key] = value
    }
    return { values, asOfSeq: typeof session.seq === 'number' ? session.seq : -1 }
  }

  function stateOf(session, key) {
    if (definitions.has(key)) return rawStateOfKey(session, key)
    return viewOf(session, key)
  }

  function coldSnapshot(header, inheritedEventCount, events) {
    const session = {
      id: header?.id,
      header: header ?? {},
      events: Array.isArray(events) ? events : [],
      seq: Array.isArray(events) && events.length > 0 ? events[events.length - 1].seq : -1,
      inheritedEventCount: inheritedEventCount ?? 0,
    }
    const keys = ['contextTimeline', 'contextActivity', 'title', 'sessionListMetadata']
    return snapshot(session, keys)
  }

  function getProjectionsFromCache() {
    return undefined
  }

  function viewCheckpoint(rows) {
    return rows
  }

  return { register, get, viewCheckpoint, snapshot, stateOf, coldSnapshot, getProjectionsFromCache }
}

/**
 * Install Cordis services that expose the dsh-rs core to bundle plugin host
 * halves and bridge plugin registrations back over IPC.
 */
function installCoreServices(ctx, { ipc, http, currentInventory, httpServer }) {
  const tools = new Map()
  const eventListeners = new Map()

  const routeDisposer = (pluginName, path, disposer) => () => {
    try {
      disposer?.()
    } catch (error) {
      log(`route dispose failed for ${pluginName} ${path}: ${error.message}`)
    }
  }

  const connection = {
    fetch: {
      register(options) {
        if (!options || typeof options.path !== 'string' || typeof options.fetch !== 'function') {
          throw new Error('connection.fetch.register requires { path, fetch }')
        }
        const methods = Array.isArray(options.methods) && options.methods.length > 0 ? options.methods : ['POST']
        const dispose = httpServer.register({
          path: options.path,
          methods,
          fetch: options.fetch,
          plugin: currentInventory.currentPlugin,
        })
        log(`route registered ${methods.join(',')} ${options.path} (${currentInventory.currentPlugin || 'unknown plugin'})`)
        return routeDisposer(currentInventory.currentPlugin || 'unknown', options.path, dispose)
      },
    },
  }

  const sessionsHost = createSessionSnapshots((snapshot) => ctx.emit('session/created', snapshot))
  const sessionProjections = createProjectionRegistry(log)
  const projectionCache = { coldSnapshot: sessionProjections.coldSnapshot }

  const sessions = {
    list() {
      return sessionsHost.list()
    },
    get(id) {
      return sessionsHost.get(id)
    },
    async read(id) {
      const local = sessionsHost.get(id)
      if (local !== undefined) return local
      const result = await ipc.request('session.read', { id })
      return result?.session ?? null
    },
  }

  const sessionQuery = {
    async listSessions() {
      return sessionsHost.list().map((snapshot) => ({
        header: snapshot.header,
        live: true,
      }))
    },
    async observeSession(id, _options) {
      const snapshot = sessionsHost.get(id)
      if (snapshot === undefined) return null
      return {
        events: snapshot.events,
        header: snapshot.header,
        inheritedEventCount: snapshot.inheritedEventCount,
        revision: `seq:${snapshot.seq}`,
        createdAt: snapshot.header?.createdAt,
        source: 'live',
        [Symbol.dispose]() {},
      }
    },
    async readSession(id) {
      const local = sessionsHost.get(id)
      if (local !== undefined) return local
      const result = await ipc.request('session.read', { id })
      return result?.session ?? null
    },
  }

  const sessionProjectionCache = {
    coldSnapshot(header, inheritedEventCount, events) {
      return projectionCache.coldSnapshot(header, inheritedEventCount, events)
    },
  }

  const sessionPersistence = {
    async open(id) {
      const snapshot = sessionsHost.get(id)
      if (snapshot === undefined) {
        return {
          header: null,
          inheritedEventCount: 0,
          events: [],
          async read() {
            return { events: [] }
          },
          async close() {},
          async append() {},
        }
      }
      return {
        header: snapshot.header,
        inheritedEventCount: snapshot.inheritedEventCount,
        events: snapshot.events,
        async read(offset = 0) {
          return { events: snapshot.events.slice(offset) }
        },
        async close() {},
        async append() {},
      }
    },
  }

  const systemPrompt = {
    register(_section) {
      return () => {}
    },
  }

  const dsh = {
    protocolVersion: 0,
    tools: {
      register(definition, handler) {
        if (!definition || typeof definition.name !== 'string' || !definition.name) {
          throw new Error('tools.register requires a definition with a non-empty name')
        }
        const execute = typeof handler === 'function' ? handler : definition.execute ?? definition.handler
        if (typeof execute !== 'function') {
          throw new Error(`tool ${definition.name} requires an execute/handler function`)
        }
        const plugin = currentInventory.currentPlugin || null
        const registered = {
          name: definition.name,
          description: typeof definition.description === 'string' ? definition.description : '',
          parameters: definition.parameters ?? { type: 'object', properties: {} },
          timeoutMs: typeof definition.timeoutMs === 'number' ? definition.timeoutMs : definition.timeout_ms,
          plugin,
        }
        tools.set(definition.name, { definition: registered, handler: execute })
        ipc.notify('tools.register', registered)
        log(`tool registered ${definition.name} (${plugin || 'unknown plugin'})`)
        return () => {
          const existing = tools.get(definition.name)
          if (existing && existing.handler === execute) {
            tools.delete(definition.name)
            ipc.notify('tools.unregister', { name: definition.name, plugin })
          }
        }
      },
      unregister(name) {
        const existing = tools.get(name)
        if (!existing) return false
        tools.delete(name)
        ipc.notify('tools.unregister', { name, plugin: existing.definition.plugin })
        return true
      },
      list() {
        return [...tools.values()].map((entry) => entry.definition)
      },
    },
    events: {
      on(name, listener) {
        if (typeof name !== 'string' || typeof listener !== 'function') {
          throw new Error('events.on requires (name, listener)')
        }
        const list = eventListeners.get(name) || []
        list.push(listener)
        eventListeners.set(name, list)
        return () => {
          const current = eventListeners.get(name) || []
          eventListeners.set(name, current.filter((item) => item !== listener))
        }
      },
      publish(name, payload) {
        if (typeof name !== 'string' || !name) throw new Error('events.publish requires a name')
        ipc.notify('events.publish', { name, payload: payload ?? null })
      },
    },
    storage: {
      async get(key) {
        const result = await ipc.request('storage.get', { key })
        return result?.found ? result.value : undefined
      },
      async set(key, value) {
        const result = await ipc.request('storage.set', { key, value })
        return result?.ok === true
      },
      async delete(key) {
        const result = await ipc.request('storage.delete', { key })
        return result?.deleted === true
      },
    },
    session: {
      async list() {
        const result = await ipc.request('session.list', {})
        return result?.sessions ?? []
      },
      async read(id) {
        const result = await ipc.request('session.read', { id })
        return result?.session ?? null
      },
      async append(id, event) {
        return ipc.request('session.append', { id, event })
      },
    },
    settings: {
      async read(path) {
        const result = await ipc.request('settings.read', { path: path ?? null })
        return result?.value ?? null
      },
    },
    workspace: {
      async read(path) {
        const result = await ipc.request('workspace.read', { path: path ?? null })
        return result?.value ?? result ?? null
      },
    },
  }

  ctx.provide('connection', connection)
  ctx.provide('sessionProjections', sessionProjections)
  ctx.provide('sessions', sessions)
  ctx.provide('sessionQuery', sessionQuery)
  ctx.provide('sessionProjectionCache', sessionProjectionCache)
  ctx.provide('sessionPersistence', sessionPersistence)
  ctx.provide('systemPrompt', systemPrompt)
  ctx.provide('dsh', dsh)

  function deliverEvent(name, payload) {
    const listeners = eventListeners.get(name) || []
    for (const listener of listeners) {
      try {
        Promise.resolve(listener(payload)).catch((error) => log(`event listener failed for ${name}: ${error.message}`))
      } catch (error) {
        log(`event listener threw for ${name}: ${error.message}`)
      }
    }
  }

  async function invokeTool(name, args) {
    const existing = tools.get(name)
    if (!existing) {
      throw new ProtocolError(ErrorCodes.METHOD_NOT_FOUND, `tool ${name} is not registered in the plugin host`)
    }
    return existing.handler(args ?? {}, { name })
  }

  return {
    connection,
    dsh,
    tools,
    deliverEvent,
    invokeTool,
    routeDisposer,
    disposeRoutesForPlugin(pluginName) {
      // Routes register their own disposer through Cordis effects; this helper
      // exists for plugin reload flows that unload a whole fiber.
      return pluginName
    },
  }
}

module.exports = { installCoreServices }