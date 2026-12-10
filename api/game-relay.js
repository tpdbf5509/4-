import { createServer } from 'node:http'
import WebSocket, { WebSocketServer } from 'ws'

const UPSTREAM = 'wss://four-lane-rpg.four-lane.workers.dev'
const origin = 'https://four-lane.vercel.app'
const server = createServer((req,res) => {
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end(JSON.stringify({ok:true,region:process.env.VERCEL_REGION || 'local'}))
})
const wss = new WebSocketServer({server,maxPayload:160000})
wss.on('connection',(client,req)=>{
  const url = new URL(req.url,'https://four-lane.vercel.app')
  const room = url.searchParams.get('room'), id = url.searchParams.get('id')
  if(req.headers.origin !== origin || !/^RPG[1-4]$/.test(room||'') || !/^[A-Za-z0-9_-]{1,40}$/.test(id||'') || wss.clients.size>20){
    client.close(1008,'not allowed');return
  }
  const upstream = new WebSocket(UPSTREAM+'/rpg/'+room+'?id='+encodeURIComponent(id),{handshakeTimeout:8000,maxPayload:4*1024*1024})
  let ended=false
  const finish=(code=1012)=>{
    if(ended)return
    ended=true;clearTimeout(expiry)
    if(client.readyState===WebSocket.OPEN)client.close(code,'relay reconnect')
    if(upstream.readyState===WebSocket.OPEN)upstream.close()
    else if(upstream.readyState===WebSocket.CONNECTING)upstream.terminate()
  }
  const expiry=setTimeout(()=>finish(),240000)
  upstream.on('open',()=>{
    if(client.readyState===WebSocket.OPEN)client.send(JSON.stringify({k:'relay-ready'}))
    else finish()
  })
  client.on('message',(raw,binary)=>{
    if(binary||upstream.readyState!==WebSocket.OPEN||upstream.bufferedAmount>1024*1024){finish();return}
    upstream.send(raw,{binary:false})
  })
  upstream.on('message',(raw,binary)=>{
    if(client.readyState!==WebSocket.OPEN)return
    if(client.bufferedAmount>4*1024*1024){finish();return}
    client.send(raw,{binary})
  })
  client.on('close',()=>finish());client.on('error',()=>finish())
  upstream.on('close',(code)=>finish([4000,4001,4002,4003,4004,4005,4006,4007,4008,4009].includes(code)?code:1012));upstream.on('error',()=>finish())
})
export default server
