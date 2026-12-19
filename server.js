const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static('public'));
app.get('/health', (_req, res) => res.json({ ok: true, game: 'Mini Royale Online Pro' }));
const rooms = new Map();
const MAX_PLAYERS = 8;
function code() { return crypto.randomBytes(3).toString('hex').toUpperCase(); }
function roomPayload(r) { return { code: r.code, host: r.host, players: r.players.size }; }
function broadcastRoom(r) { io.to(r.code).emit('roomUpdate', roomPayload(r)); }
function publicPlayers(r) {
  return [...r.players.values()].map(p => ({
    id: p.id, name: p.name, x: p.x, y: p.y, z: p.z, yaw: p.yaw,
    hp: p.hp, shield: p.shield, weapon: p.weapon, kills: p.kills, dead: p.dead
  }));
}
io.on('connection', socket => {
  socket.on('createRoom', ({ name }) => {
    let c = code();
    while (rooms.has(c)) c = code();
    const r = { code: c, host: socket.id, started: false, players: new Map() };
    rooms.set(c, r); socket.join(c);
    r.players.set(socket.id, {
      id: socket.id, name: String(name || 'Jogador').slice(0, 16),
      x: (Math.random() - 0.5) * 30, y: 0, z: (Math.random() - 0.5) * 30,
      yaw: 0, hp: 100, shield: 50, weapon: 0, kills: 0, dead: false
    });
    socket.data.room = c; socket.emit('roomCreated', roomPayload(r)); broadcastRoom(r);
  });
  socket.on('joinRoom', ({ name, code: c }) => {
    c = String(c || '').trim().toUpperCase();
    const r = rooms.get(c);
    if (!r) return socket.emit('roomError', 'Sala não encontrada.');
    if (r.players.size >= MAX_PLAYERS) return socket.emit('roomError', 'Sala cheia.');
    socket.join(c); socket.data.room = c;
    const p = {
      id: socket.id, name: String(name || 'Jogador').slice(0, 16),
      x: (Math.random() - 0.5) * 40, y: 0, z: (Math.random() - 0.5) * 40,
      yaw: 0, hp: 100, shield: 50, weapon: 0, kills: 0, dead: false
    };
    r.players.set(socket.id, p); socket.emit('roomJoined', roomPayload(r));
    if (r.started) socket.emit('gameStarted');
    socket.to(c).emit('playerJoined', p); broadcastRoom(r);
  });
  socket.on('startGame', ({ code: c }) => {
    const r = rooms.get(String(c || '').toUpperCase());
    if (!r || r.host !== socket.id) return;
    r.started = true; io.to(r.code).emit('gameStarted');
  });
  socket.on('playerState', s => {
    const r = rooms.get(String(s.code || '').toUpperCase());
    if (!r || !r.players.has(socket.id)) return;
    const p = r.players.get(socket.id);
    if (p.dead) return;
    for (const k of ['x', 'y', 'z', 'yaw', 'weapon']) {
      if (Number.isFinite(Number(s[k]))) p[k] = Number(s[k]);
    }
  });
  socket.on('playerShotFx', s => {
    const r = rooms.get(String(s.code || '').toUpperCase());
    if (!r || !r.started) return;
    socket.to(r.code).emit('remoteShot', { shooterId: socket.id, from: s.from, to: s.to, weapon: s.weapon });
  });
  socket.on('shootPlayer', s => {
    const r = rooms.get(String(s.code || '').toUpperCase());
    if (!r || !r.started || !r.players.has(socket.id)) return;
    const shooter = r.players.get(socket.id), target = r.players.get(String(s.target || ''));
    if (!target || target.id === shooter.id || target.dead || shooter.dead) return;
    const dx = target.x - shooter.x, dz = target.z - shooter.z, dist = Math.hypot(dx, dz);
    if (dist > 260) return;
    const yaw = Number(s.yaw) || 0;
    const dot = (dx * Math.sin(yaw) + dz * (-Math.cos(yaw))) / (dist || 1);
    if (dot < 0.78) return;
    const damage = Math.max(1, Math.min(120, Math.round(Number(s.damage) || 22)));
    let remaining = damage;
    if (target.shield > 0) { const abs = Math.min(target.shield, remaining); target.shield -= abs; remaining -= abs; }
    target.hp = Math.max(0, target.hp - remaining);
    io.to(r.code).emit('playerDamaged', {
      targetId: target.id, shooterId: shooter.id, shooterName: shooter.name,
      targetName: target.name, damage, hp: target.hp, shield: target.shield
    });
    if (target.hp <= 0 && !target.dead) {
      target.dead = true; shooter.kills = (shooter.kills || 0) + 1;
      io.to(r.code).emit('playerEliminated', {
        id: target.id, name: target.name, killerId: shooter.id, killerName: shooter.name, killerKills: shooter.kills
      });
      setTimeout(() => {
        if (!rooms.has(r.code) || !r.players.has(target.id)) return;
        target.dead = false; target.hp = 100; target.shield = 50;
        target.x = (Math.random() - 0.5) * 90; target.y = 0; target.z = (Math.random() - 0.5) * 90;
        io.to(r.code).emit('playerRespawned', { id: target.id, x: target.x, y: target.y, z: target.z, hp: target.hp, shield: target.shield });
      }, 3500);
    }
  });
  socket.on('disconnect', () => {
    const c = socket.data.room, r = rooms.get(c);
    if (!r) return;
    r.players.delete(socket.id); socket.to(c).emit('playerLeft', socket.id);
    if (r.players.size === 0) { rooms.delete(c); return; }
    if (r.host === socket.id) r.host = r.players.keys().next().value;
    broadcastRoom(r);
  });
});
setInterval(() => { for (const r of rooms.values()) { if (r.started) io.to(r.code).emit('playersSnapshot', publicPlayers(r)); } }, 50);
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log(`Mini Royale Online Pro rodando na porta ${PORT}`));
