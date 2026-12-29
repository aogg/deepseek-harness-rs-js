'use strict'

const http = require('node:http')
const { log } = require('./loader.cjs')

class HttpRouteServer {
  constructor({ token }) {
    this.token = token
    this.routes = new Map()
    this.prefixRoutes = new Map()
    this.server = null
    this.port = 0
  }

  /** Register a longest-prefix route (e.g. `/plugins`); the handler decides methods and responses. */
  registerPrefix(prefix, fetch) {
    if (typeof prefix !== 'string' || !prefix.startsWith('/') || typeof fetch !== 'function') {
      throw new Error('http prefix route requires { prefix, fetch }')
    }
    const normalized = prefix.length > 1 && prefix.endsWith('/') ? prefix.slice(0, -1) : prefix
    const entry = { prefix: normalized, fetch }
    this.prefixRoutes.set(normalized, entry)
    return () => {
      if (this.prefixRoutes.get(normalized) === entry) this.prefixRoutes.delete(normalized)
    }
  }

  matchPrefix(pathname) {
    let best = null
    for (const entry of this.prefixRoutes.values()) {
      const matches = entry.prefix === '/' || pathname === entry.prefix || pathname.startsWith(entry.prefix + '/')
      if (matches && (best === null || entry.prefix.length > best.prefix.length)) best = entry
    }
    return best
  }

  register(route) {
    if (!route || typeof route.path !== 'string' || typeof route.fetch !== 'function') {
      throw new Error('http route requires { path, fetch }')
    }
    const methods = Array.isArray(route.methods) && route.methods.length > 0
      ? route.methods.map((method) => String(method).toUpperCase())
      : ['GET', 'POST']
    const entry = { path: route.path, methods, fetch: route.fetch, plugin: route.plugin || null }
    this.routes.set(route.path, entry)
    return () => {
      if (this.routes.get(route.path) === entry) this.routes.delete(route.path)
    }
  }

  async listen() {
    this.server = http.createServer((req, res) => {
      this._handle(req, res).catch((error) => {
        log(`HTTP handler failed: ${error?.stack || error}`)
        if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, error: { code: 'plugin-error', message: error?.message || String(error) } }))
      })
    })
    await new Promise((resolve, reject) => {
      this.server.once('error', reject)
      this.server.listen(0, '127.0.0.1', resolve)
    })
    this.port = this.server.address().port
    return this.port
  }

  async close() {
    if (!this.server) return
    await new Promise((resolve) => this.server.close(() => resolve()))
    this.server = null
  }

  async _handle(req, res) {
    const url = new URL(req.url || '/', `http://127.0.0.1:${this.port}`)
    if (req.headers['x-dsh-plugin-host-token'] !== this.token) {
      res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: { code: 'forbidden', message: 'invalid plugin host token' } }))
      return
    }
    const prefixRoute = this.matchPrefix(url.pathname)
    const route = prefixRoute ?? this.routes.get(url.pathname)
    if (!route) {
      res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, error: { code: 'not_found', message: `no plugin route for ${url.pathname}` } }))
      return
    }
    const method = (req.method || 'GET').toUpperCase()
    if (!prefixRoute && !route.methods.includes(method)) {
      res.writeHead(405, { 'content-type': 'application/json; charset=utf-8', allow: route.methods.join(', ') })
      res.end(JSON.stringify({ ok: false, error: { code: 'method_not_allowed', message: `${method} not allowed` } }))
      return
    }
    let body
    // Static resources (GET/HEAD) never buffer a request body.
    if (method !== 'GET' && method !== 'HEAD') {
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 32 * 1024 * 1024) {
          res.writeHead(413, { 'content-type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: false, error: { code: 'payload_too_large', message: 'request body too large' } }))
          return
        }
        chunks.push(chunk)
      }
      body = chunks.length > 0 ? Buffer.concat(chunks) : undefined
    }
    const headers = new Headers()
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue
      if (key === 'x-dsh-plugin-host-token' || key === 'host' || key === 'connection' || key === 'content-length') continue
      headers.set(key, Array.isArray(value) ? value.join(', ') : value)
    }
    const request = new Request(url.href, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : body,
    })
    const response = await route.fetch(request)
    if (!(response instanceof Response)) {
      const payload = response === undefined ? { ok: true } : response
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify(payload))
      return
    }
    const outHeaders = {}
    response.headers.forEach((value, key) => {
      if (key === 'transfer-encoding' || key === 'connection' || key === 'content-length') return
      outHeaders[key] = value
    })
    res.writeHead(response.status, outHeaders)
    if (!response.body) {
      res.end()
      return
    }
    const reader = response.body.getReader()
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        res.write(Buffer.from(value))
      }
    } finally {
      res.end()
    }
  }
}

module.exports = { HttpRouteServer }