'use strict'

const { ErrorCodes, ProtocolError } = require('./protocol.cjs')
const { log } = require('./loader.cjs')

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

  const sessionProjections = {
    register(_definition) {
      return () => {}
    },
    get(_key) {
      return undefined
    },
    viewCheckpoint() {
      return undefined
    },
  }

  const sessions = {
    list() {
      return []
    },
    get(_id) {
      return undefined
    },
    async read(id) {
      const result = await ipc.request('session.read', { id })
      return result?.session ?? null
    },
  }

  const sessionQuery = {
    async listSessions() {
      const result = await ipc.request('session.list', {})
      return result?.sessions ?? []
    },
    observeSession() {
      return undefined
    },
    async readSession(id) {
      const result = await ipc.request('session.read', { id })
      return result?.session ?? null
    },
  }

  const sessionProjectionCache = {
    coldSnapshot() {
      return undefined
    },
  }

  const sessionPersistence = {
    async open(_id) {
      return {
        events: [],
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