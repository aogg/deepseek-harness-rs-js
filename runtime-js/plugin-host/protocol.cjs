'use strict'

/**
 * dsh-rs plugin host IPC protocol v0 (stdio NDJSON).
 *
 * This file is shared by the host entry point and its unit tests. The Rust
 * counterpart lives in `crates/host/dsh-host/src/node_plugin_host.rs`.
 */

const PROTOCOL_VERSION = 0
const MAX_FRAME_BYTES = 4 * 1024 * 1024
const DEFAULT_TIMEOUT_MS = 120000

const ErrorCodes = Object.freeze({
  VERSION_INCOMPATIBLE: 'version_incompatible',
  METHOD_NOT_FOUND: 'method_not_found',
  TIMEOUT: 'timeout',
  PERMISSION_DENIED: 'permission_denied',
  INVALID_PARAMS: 'invalid_params',
  PLUGIN_ERROR: 'plugin_error',
  INTERNAL: 'internal',
})

class ProtocolError extends Error {
  constructor(code, message, data) {
    super(message)
    this.code = code
    if (data !== undefined) this.data = data
  }
}

function encodeFrame(value) {
  const line = JSON.stringify(value)
  if (Buffer.byteLength(line, 'utf8') > MAX_FRAME_BYTES) {
    throw new ProtocolError(ErrorCodes.INVALID_PARAMS, 'IPC frame exceeds 4 MiB limit')
  }
  return line + '\n'
}

/** Line-buffered NDJSON decoder. Calls `onFrame` for each parsed object. */
class FrameDecoder {
  constructor(onFrame, onError) {
    this.onFrame = onFrame
    this.onError = onError || (() => {})
    this.buffer = ''
  }

  push(chunk) {
    this.buffer += chunk
    if (Buffer.byteLength(this.buffer, 'utf8') > MAX_FRAME_BYTES * 2) {
      this.buffer = ''
      this.onError(new ProtocolError(ErrorCodes.INVALID_PARAMS, 'IPC receive buffer exceeded'))
      return
    }
    for (;;) {
      const index = this.buffer.indexOf('\n')
      if (index === -1) break
      const line = this.buffer.slice(0, index).trim()
      this.buffer = this.buffer.slice(index + 1)
      if (!line) continue
      let frame
      try {
        frame = JSON.parse(line)
      } catch (error) {
        this.onError(new ProtocolError(ErrorCodes.INVALID_PARAMS, `invalid JSON frame: ${error.message}`))
        continue
      }
      try {
        this.onFrame(frame)
      } catch (error) {
        this.onError(error instanceof Error ? error : new Error(String(error)))
      }
    }
  }
}

/** Bidirectional request/response + notification channel over a stream pair. */
class IpcChannel {
  constructor({ input, output, prefix, handlers }) {
    this.output = output
    this.prefix = prefix
    this.handlers = handlers || new Map()
    this.pending = new Map()
    this.nextId = 1
    this.decoder = new FrameDecoder(
      (frame) => this._dispatch(frame),
      (error) => this.log?.('protocol-error', error),
    )
    input.setEncoding('utf8')
    input.on('data', (chunk) => this.decoder.push(chunk))
  }

  on(method, handler) {
    this.handlers.set(method, handler)
  }

  log(...args) {
    if (this.logger) this.logger(...args)
  }

  send(frame) {
    this.output.write(encodeFrame(frame))
  }

  notify(method, params) {
    this.send({ type: 'notification', method, params: params ?? {} })
  }

  request(method, params, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const id = `${this.prefix}-${this.nextId++}`
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new ProtocolError(ErrorCodes.TIMEOUT, `IPC request ${method} timed out after ${timeoutMs}ms`))
      }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer, method })
      try {
        this.send({ type: 'request', id, method, params: params ?? {} })
      } catch (error) {
        clearTimeout(timer)
        this.pending.delete(id)
        reject(error)
      }
    })
  }

  respond(id, result) {
    this.send({ type: 'response', id, result: result === undefined ? null : result })
  }

  respondError(id, error) {
    const payload = error instanceof ProtocolError
      ? { code: error.code, message: error.message, ...(error.data !== undefined ? { data: error.data } : {}) }
      : { code: ErrorCodes.INTERNAL, message: error instanceof Error ? error.message : String(error) }
    this.send({ type: 'response', id, error: payload })
  }

  _dispatch(frame) {
    if (!frame || typeof frame !== 'object' || typeof frame.type !== 'string') {
      throw new ProtocolError(ErrorCodes.INVALID_PARAMS, 'IPC frame must be an object with a type')
    }
    if (frame.type === 'response') {
      const pending = this.pending.get(frame.id)
      if (!pending) return
      clearTimeout(pending.timer)
      this.pending.delete(frame.id)
      if (frame.error) {
        pending.reject(new ProtocolError(frame.error.code || ErrorCodes.INTERNAL, frame.error.message || 'IPC request failed', frame.error.data))
      } else {
        pending.resolve(frame.result)
      }
      return
    }
    if (frame.type === 'notification') {
      const handler = this.handlers.get(frame.method)
      if (handler) {
        Promise.resolve(handler(frame.params || {}, { notification: true })).catch((error) => this.log?.('notification-error', frame.method, error))
      }
      return
    }
    if (frame.type === 'request') {
      const handler = this.handlers.get(frame.method)
      if (!handler) {
        this.respondError(frame.id, new ProtocolError(ErrorCodes.METHOD_NOT_FOUND, `unknown IPC method: ${frame.method}`))
        return
      }
      Promise.resolve()
        .then(() => handler(frame.params || {}, { id: frame.id }))
        .then((result) => this.respond(frame.id, result), (error) => this.respondError(frame.id, error))
      return
    }
    throw new ProtocolError(ErrorCodes.INVALID_PARAMS, `unknown IPC frame type: ${frame.type}`)
  }

  close(error) {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer)
      pending.reject(error || new ProtocolError(ErrorCodes.INTERNAL, 'IPC channel closed'))
    }
    this.pending.clear()
  }
}

module.exports = {
  PROTOCOL_VERSION,
  MAX_FRAME_BYTES,
  DEFAULT_TIMEOUT_MS,
  ErrorCodes,
  ProtocolError,
  encodeFrame,
  FrameDecoder,
  IpcChannel,
}