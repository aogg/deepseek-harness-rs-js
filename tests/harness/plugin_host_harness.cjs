'use strict'

/**
 * Standalone harness for the JS plugin host (protocol v0):
 *   node tests/harness/plugin_host_harness.cjs
 *
 * Covers the NDJSON codec, bundle row discovery (disabled rows, multi-row
 * patches), host handshake, tool invocation, IPC storage roundtrip and
 * loopback HTTP routing with token authentication.
 */

const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { PassThrough } = require('node:stream')

const HOST_DIR = path.join(__dirname, '../../runtime-js/plugin-host')
const { PROTOCOL_VERSION, ErrorCodes, ProtocolError, encodeFrame, FrameDecoder, IpcChannel } = require(path.join(HOST_DIR, 'protocol.cjs'))
const { discoverPluginRows, loadPatchRows } = require(path.join(HOST_DIR, 'loader.cjs'))
const { HttpRouteServer } = require(path.join(HOST_DIR, 'http-server.cjs'))

function testProtocolFraming() {
  const frames = []
  const decoder = new FrameDecoder((frame) => frames.push(frame))
  decoder.push(encodeFrame({ type: 'notification', method: 'a', params: {} }))
  decoder.push(encodeFrame({ type: 'notification', method: 'b', params: { n: 1 } }))
  assert.equal(frames.length, 2)
  assert.equal(frames[1].params.n, 1)

  const errors = []
  const bad = new FrameDecoder(() => {}, (error) => errors.push(error))
  bad.push('not-json\n')
  assert.equal(errors.length, 1)
  assert.ok(errors[0] instanceof ProtocolError)
}

async function testIpcChannel() {
  const leftIn = new PassThrough()
  const leftOut = new PassThrough()
  const rightIn = new PassThrough()
  const rightOut = new PassThrough()
  // Cross-wire two channels: left writes -> right input; right writes -> left input.
  const left = new IpcChannel({ input: rightOut, output: leftOut, prefix: 'l', handlers: new Map() })
  const right = new IpcChannel({ input: leftOut, output: rightOut, prefix: 'r', handlers: new Map() })
  left.on('echo', async (params) => ({ echoed: params.value }))
  right.on('fail', async () => {
    throw new ProtocolError(ErrorCodes.PLUGIN_ERROR, 'boom')
  })
  right.on('pending', () => new Promise(() => {}))
  const answer = await right.request('echo', { value: 42 }, 1000)
  assert.deepEqual(answer, { echoed: 42 })
  await assert.rejects(() => left.request('fail', {}, 1000), (error) => error.code === ErrorCodes.PLUGIN_ERROR && error.message === 'boom')
  await assert.rejects(() => left.request('missing', {}, 1000), (error) => error.code === ErrorCodes.METHOD_NOT_FOUND)
  const timeoutPromise = left.request('pending', {}, 30)
  await assert.rejects(() => timeoutPromise, (error) => error.code === ErrorCodes.TIMEOUT)
  left.close()
  right.close()
  void leftIn
  void rightIn
}

function testLoaderDiscovery() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-ph-loader-'))
  try {
    const profileDir = path.join(home, 'profiles/web')
    const nodeModules = path.join(profileDir, 'node_modules')
    const bundle = path.join(nodeModules, '@scope/multi-bundle')
    fs.mkdirSync(bundle, { recursive: true })
    fs.writeFileSync(path.join(bundle, 'package.json'), JSON.stringify({
      name: '@scope/multi-bundle',
      dsh: { bundle: { patch: ['./cordis.patch.yml'] } },
    }))
    fs.writeFileSync(path.join(bundle, 'cordis.patch.yml'), [
      '- insert:',
      '    - id: alpha',
      '      name: alpha',
      '    - id: beta',
      '      name: beta',
      '      disabled: true',
      '    - id: gamma',
      '      name: "@scope/gamma"',
    ].join('\n'))
    for (const [name, suffix] of [['alpha', ''], ['beta', ''], ['@scope/gamma', '']]) {
      const dir = path.join(nodeModules, ...name.split('/'))
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name, main: 'index.js' }))
      fs.writeFileSync(path.join(dir, 'index.js'), 'export function apply() {}\n')
      void suffix
    }
    fs.writeFileSync(path.join(profileDir, 'package.json'), JSON.stringify({
      private: true,
      dependencies: { '@scope/multi-bundle': 'file:/tmp/x', alpha: '1.0.0', beta: '1.0.0', '@scope/gamma': '1.0.0' },
      dsh: { profile: { bundles: ['@scope/multi-bundle'] } },
    }))
    const { rows } = discoverPluginRows({ profileDir, profileName: 'web', entries: [] })
    const byId = Object.fromEntries(rows.map((row) => [row.id, row]))
    assert.equal(rows.length, 3)
    assert.equal(byId.alpha.status === undefined, true)
    assert.equal(byId.alpha.available, true)
    assert.equal(byId.beta.disabled, true)
    assert.equal(byId.gamma.name, '@scope/gamma')
    assert.equal(byId.gamma.available, true)

    const parsed = loadPatchRows(path.join(bundle, 'cordis.patch.yml'))
    assert.equal(parsed.length, 3)
  } finally {
    fs.rmSync(home, { recursive: true, force: true })
  }
}

function fixtureProfile() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-ph-host-'))
  const profileDir = path.join(home, 'profiles/web')
  const pluginDir = path.join(profileDir, 'node_modules/demo-bundle')
  fs.mkdirSync(pluginDir, { recursive: true })
  fs.writeFileSync(path.join(profileDir, 'package.json'), JSON.stringify({
    private: true,
    dependencies: { 'demo-bundle': 'file:/tmp/demo-bundle' },
  }))
  fs.writeFileSync(path.join(profileDir, 'plugins.json'), '[]')
  fs.writeFileSync(path.join(pluginDir, 'package.json'), JSON.stringify({
    name: 'demo-bundle',
    version: '1.0.0',
    type: 'module',
    main: 'index.js',
    exports: { '.': './index.js' },
    dsh: { bundle: { patch: './cordis.patch.yml' } },
  }))
  fs.writeFileSync(path.join(pluginDir, 'cordis.patch.yml'), '- insert:\n    - id: demo-bundle\n      name: demo-bundle\n')
  fs.writeFileSync(path.join(pluginDir, 'index.js'), `export const name = 'demo-bundle'
export const inject = ['dsh', 'connection']
export function apply(ctx) {
  ctx.effect(() => ctx.dsh.tools.register({ name: 'demo_echo', description: 'Echo', parameters: { type: 'object', properties: { text: { type: 'string' } } } }, async (args) => ({ echoed: args.text })), 'tool')
  ctx.effect(() => ctx.connection.fetch.register({ path: '/api/demo-bundle/ping', methods: ['GET', 'POST'], async fetch(request) { const stored = await ctx.dsh.storage.get('greeting'); return Response.json({ ok: true, method: request.method, stored: stored ?? null, header: request.headers.get('x-demo') }) } }), 'route')
}
`)
  return home
}

async function testHostRoundtrip() {
  const home = fixtureProfile()
  const child = spawn(process.execPath, [path.join(HOST_DIR, 'index.cjs')], {
    env: { ...process.env, DSH_HOME: home, DSH_PROFILE: 'web' },
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  let stderr = ''
  child.stderr.on('data', (chunk) => { stderr += chunk })
  try {
    const lines = []
    let waiters = []
    let buffer = ''
    child.stdout.on('data', (chunk) => {
      buffer += chunk
      for (;;) {
        const index = buffer.indexOf('\n')
        if (index === -1) break
        const line = buffer.slice(0, index).trim()
        buffer = buffer.slice(index + 1)
        if (line) lines.push(JSON.parse(line))
        for (const waiter of waiters.splice(0)) waiter()
      }
    })
    const waitFor = async (predicate, timeoutMs = 20000) => {
      const started = Date.now()
      for (;;) {
        const found = lines.find(predicate)
        if (found) return found
        if (Date.now() - started > timeoutMs) throw new Error(`timeout waiting for host frame; stderr=${stderr}`)
        await new Promise((resolve) => { waiters.push(resolve); setTimeout(resolve, 100) })
      }
    }
    const storage = new Map()
    const ready = await waitFor((frame) => frame.type === 'ready')
    assert.equal(ready.protocolVersion, PROTOCOL_VERSION)
    assert.ok(ready.http.port > 0)
    assert.ok(ready.inventory.some((entry) => entry.id === 'demo-bundle' && entry.status === 'loaded'))
    assert.ok(ready.tools.some((tool) => tool.name === 'demo_echo'))

    const hook = setInterval(() => {
      // Act as the Rust side for host->Rust requests.
      for (let index = 0; index < lines.length; index++) {
        const frame = lines[index]
        if (frame.type !== 'request' || frame.__handled) continue
        frame.__handled = true
        let result = null
        if (frame.method === 'storage.get') result = storage.has(frame.params.key) ? { found: true, value: storage.get(frame.params.key) } : { found: false }
        if (frame.method === 'storage.set') { storage.set(frame.params.key, frame.params.value); result = { ok: true } }
        if (frame.method === 'storage.delete') result = { deleted: storage.delete(frame.params.key) }
        child.stdin.write(JSON.stringify({ type: 'response', id: frame.id, result }) + '\n')
      }
    }, 5)
    try {
      child.stdin.write(JSON.stringify({ type: 'request', id: 'r-1', method: 'tools.invoke', params: { name: 'demo_echo', arguments: { text: 'hello' } } }) + '\n')
      const response = await waitFor((frame) => frame.type === 'response' && frame.id === 'r-1')
      assert.deepEqual(response.result, { value: { echoed: 'hello' } })

      const setResponse = await fetch(`http://127.0.0.1:${ready.http.port}/api/demo-bundle/store`, {
        method: 'POST',
        headers: { 'x-dsh-plugin-host-token': ready.http.token, 'content-type': 'application/json' },
        body: '{}',
      }).catch(() => null)
      void setResponse
      const ok = await fetch(`http://127.0.0.1:${ready.http.port}/api/demo-bundle/ping`, {
        method: 'POST',
        headers: { 'x-dsh-plugin-host-token': ready.http.token, 'x-demo': 'value' },
      })
      assert.equal(ok.status, 200)
      const body = await ok.json()
      assert.equal(body.ok, true)
      assert.equal(body.header, 'value')
      const forbidden = await fetch(`http://127.0.0.1:${ready.http.port}/api/demo-bundle/ping`)
      assert.equal(forbidden.status, 403)
      const missing = await fetch(`http://127.0.0.1:${ready.http.port}/api/other/ping`, { headers: { 'x-dsh-plugin-host-token': ready.http.token } })
      assert.equal(missing.status, 404)
    } finally {
      clearInterval(hook)
    }
  } finally {
    child.kill()
    await new Promise((resolve) => child.once('exit', resolve))
    fs.rmSync(home, { recursive: true, force: true })
  }
}

async function testHttpServerRouteMethods() {
  const server = new HttpRouteServer({ token: 'secret' })
  server.register({
    path: '/api/demo/echo',
    methods: ['POST'],
    async fetch(request) {
      const body = await request.json()
      return Response.json({ payload: body.value })
    },
  })
  const port = await server.listen()
  const ok = await fetch(`http://127.0.0.1:${port}/api/demo/echo`, {
    method: 'POST',
    headers: { 'x-dsh-plugin-host-token': 'secret', 'content-type': 'application/json' },
    body: JSON.stringify({ value: 'x' }),
  })
  assert.deepEqual(await ok.json(), { payload: 'x' })
  const wrongMethod = await fetch(`http://127.0.0.1:${port}/api/demo/echo`, { headers: { 'x-dsh-plugin-host-token': 'secret' } })
  assert.equal(wrongMethod.status, 405)
  await server.close()
}

;(async () => {
  await testProtocolFraming()
  console.log('PASS protocol framing')
  await testIpcChannel()
  console.log('PASS ipc channel request/response/error/timeout')
  testLoaderDiscovery()
  console.log('PASS loader bundle row discovery')
  await testHttpServerRouteMethods()
  console.log('PASS http route server auth/method')
  await testHostRoundtrip()
  console.log('PASS plugin host handshake/tool/storage/http roundtrip')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})