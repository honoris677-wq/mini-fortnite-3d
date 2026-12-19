const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static('public'));
app.get('/health', (_req,res)=>res.json({ok:true,game:'Mini Royale Online'}));

const rooms = new Map();
const MAX_PLAYERS = 8;
function code(){return crypto.randomBytes(3).toString('hex').toUpperCase()}
function roomPayload(r){return {code:r.code,host:r.host,players:r.players.size}}
function broadcastRoom(r){io.to(r.code).emit('roomUpdate',roomPayload(r));}
function publicPlayers(r){return [...r.players.values()].map(p=>({id:p.id,name:p.name,x:p.x,y:p.y,z:p.z,yaw:p.yaw,hp:p.hp,weapon:p.weapon}));}

io.on('connection', socket=>{
 socket.on('createRoom',({name})=>{
  let c;do{c=code()}while(rooms.has(c));
  const r={code:c,host:socket.id,started:false,players:new Map()};
  rooms.set(c,r);socket.join(c);
  r.players.set(socket.id,{id:socket.id,name:String(name||'Jogador').slice(0,16),x:0,y:0,z:20,yaw:0,hp:100,weapon:0});
  socket.data.room=c;
  socket.emit('roomCreated',roomPayload(r));broadcastRoom(r);
 });
 socket.on('joinRoom',({name,code:c})=>{
  c=String(c||'').toUpperCase();const r=rooms.get(c);
  if(!r)return socket.emit('roomError','Sala não encontrada. Confira o código.');
  if(r.started)return socket.emit('roomError','A partida já começou.');
  if(r.players.size>=MAX_PLAYERS)return socket.emit('roomError','Sala cheia (máximo 8 jogadores).');
  socket.join(c);socket.data.room=c;
  const p={id:socket.id,name:String(name||'Jogador').slice(0,16),x:Math.random()*8-4,y:0,z:20+Math.random()*8,yaw:0,hp:100,weapon:0};
  r.players.set(socket.id,p);
  socket.emit('roomJoined',roomPayload(r));
  socket.to(c).emit('playerJoined',p);broadcastRoom(r);
 });
 socket.on('startGame',({code:c})=>{
  const r=rooms.get(String(c||'').toUpperCase());
  if(!r||r.host!==socket.id)return;
  r.started=true;io.to(r.code).emit('gameStarted');
 });
 socket.on('playerState',s=>{
  const r=rooms.get(String(s.code||'').toUpperCase());if(!r||!r.players.has(socket.id))return;
  const p=r.players.get(socket.id);
  for(const k of ['x','y','z','yaw','hp','weapon'])if(Number.isFinite(Number(s[k])))p[k]=Number(s[k]);
 });
 socket.on('shootPlayer',s=>{
  const r=rooms.get(String(s.code||'').toUpperCase());if(!r||!r.started||!r.players.has(socket.id))return;
  const shooter=r.players.get(socket.id),target=r.players.get(String(s.target||''));
  if(!target||target.id===shooter.id||target.hp<=0)return;
  const dx=target.x-shooter.x,dz=target.z-shooter.z,dist=Math.hypot(dx,dz);
  if(dist>230)return;
  const yaw=Number(s.yaw)||0,forwardX=Math.sin(yaw),forwardZ=-Math.cos(yaw);
  const dot=(dx*forwardX+dz*forwardZ)/(dist||1);
  if(dot<0.94)return;
  const damage=Math.max(1,Math.min(100,Number(s.damage)||20));
  target.hp=Math.max(0,target.hp-damage);
  io.to(r.code).emit('playerDamaged',{target:target.id,damage});
  if(target.hp<=0)io.to(r.code).emit('playerEliminated',{id:target.id,name:target.name});
 });
 socket.on('disconnect',()=>{
  const c=socket.data.room,r=rooms.get(c);if(!r)return;
  r.players.delete(socket.id);socket.to(c).emit('playerLeft',socket.id);
  if(!r.players.size){rooms.delete(c);return}
  if(r.host===socket.id)r.host=r.players.keys().next().value;
  broadcastRoom(r);
 });
});

// Broadcast lightweight player snapshots at 15 Hz.
setInterval(()=>{for(const r of rooms.values())if(r.started)io.to(r.code).emit('playersSnapshot',publicPlayers(r));},66);

const PORT=process.env.PORT||3000;
server.listen(PORT,'0.0.0.0',()=>console.log(`Mini Royale Online rodando na porta ${PORT}`));
