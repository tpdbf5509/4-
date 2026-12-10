import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import WebSocket, { WebSocketServer } from 'ws'

const server = createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify({ ok: true, region: process.env.VERCEL_REGION || 'local' }))
})
const wss = new WebSocketServer({ server, maxPayload: 256 })
wss.on('connection', (client, req) => {
  if (req.headers.origin !== 'https://four-lane.vercel.app' || wss.clients.size > 10) {
    client.close(1008, 'not allowed'); return
  }
  const id = 'probe-' + randomBytes(12).toString('hex')
  const upstream = new WebSocket('wss://four-lane-rpg.four-lane.workers.dev/rpg/CHECK?id=' + id, { handshakeTimeout: 10000, maxPayload: 1024 * 1024 })
  let ready = false, pending = null, last = 0, count = 0
  const send = (data) => { if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(data)) }
  const stop = () => { clearTimeout(expiry); upstream.terminate(); if (client.readyState === WebSocket.OPEN) client.close(1012, 'reconnect') }
  const expiry = setTimeout(stop, 240000)
  upstream.on('open', () => {
    upstream.send(JSON.stringify({ k: 'auth', d: { s: randomBytes(32).toString('hex') } }))
    upstream.send(JSON.stringify({ k: 'hello', d: { name: 'probe' } }))
  })
  upstream.on('message', (raw) => {
    let m
    try { m = JSON.parse(raw) } catch { return }
    if (m.k === 'lobby' && !ready) { ready = true; send({ k: 'ready', region: process.env.VERCEL_REGION || 'unknown' }) }
    if (m.k === 'pong' && pending !== null && m.d?.t === pending) {
      pending = null
      send({ k: 'pong', d: { t: m.d.t, edge: m.d.edge, tickMax: m.d.tickMax, snapMax: m.d.snapMax } })
    }
  })
  client.on('message', (raw) => {
    let m
    try { m = JSON.parse(raw) } catch { return }
    if (!ready || m.k !== 'ping' || !Number.isFinite(m.d?.t) || Date.now() - last < 100 || count >= 1000) return
    last = Date.now(); count++; pending = m.d.t
    upstream.send(JSON.stringify({ k: 'ping', d: { t: pending } }))
  })
  client.on('close', stop); client.on('error', stop)
  upstream.on('close', stop); upstream.on('error', stop)
})
export default server
