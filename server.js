<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no">
<title>Mini Fortnite 3D Royale — Ultra Edition</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;-webkit-user-select:none}
html,body{width:100%;height:100%;overflow:hidden;background:#0a1324;color:#fff;font-family:'Segoe UI',system-ui,Arial,sans-serif}
#gameCanvas{display:block;width:100%;height:100%;cursor:crosshair}
.hud{position:fixed;z-index:3;pointer-events:none;background:rgba(10,18,36,0.78);backdrop-filter:blur(6px);border:1px solid rgba(140,185,255,0.28);border-radius:12px;font-weight:700;font-size:13px;box-shadow:0 4px 16px rgba(0,0,0,0.4)}
#stats{top:12px;left:12px;padding:10px 14px;min-width:190px}
.barWrap{width:100%;height:8px;background:rgba(255,255,255,0.14);border-radius:6px;overflow:hidden;margin:4px 0 6px}
#hpBar{height:100%;width:100%;background:linear-gradient(90deg,#22c55e,#4ade80);transition:width 0.15s}
#shBar{height:100%;width:50%;background:linear-gradient(90deg,#0284c7,#38bdf8);transition:width 0.15s}
.statRow{display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0}
#right{top:12px;right:12px;padding:10px 14px;text-align:right}
#compass{top:12px;left:50%;transform:translateX(-50%);letter-spacing:4px;padding:6px 14px;font-size:12px}
#cross{position:fixed;z-index:3;left:50%;top:50%;transform:translate(-50%,-50%);font-size:24px;color:#fff;text-shadow:0 0 6px #000,0 0 2px #38bdf8;pointer-events:none;transition:transform 0.08s,color 0.08s}
#cross.hit{color:#ef4444;transform:translate(-50%,-50%) scale(1.35)}
#toast{position:fixed;z-index:8;top:64px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.92);border:1px solid #facc15;color:#fde047;padding:8px 16px;border-radius:20px;opacity:0;transition:opacity .2s;pointer-events:none;font-weight:700;font-size:13px;box-shadow:0 4px 15px rgba(0,0,0,0.5)}
#toast.show{opacity:1}
#killFeed{position:fixed;z-index:4;top:96px;right:12px;display:flex;flex-direction:column;gap:5px;pointer-events:none;align-items:flex-end}
.killItem{background:rgba(15,23,42,0.85);border-left:3px solid #ef4444;padding:5px 10px;border-radius:6px;font-size:12px;font-weight:600}
#damageFlash{position:fixed;inset:0;z-index:2;pointer-events:none;box-shadow:inset 0 0 90px rgba(239,68,68,0);transition:box-shadow 0.15s}
#damageFlash.active{box-shadow:inset 0 0 95px rgba(239,68,68,0.85)}
#dmgContainer{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden}
.dmgNum{position:absolute;font-weight:900;font-size:20px;text-shadow:0 2px 4px #000;animation:floatUp 0.85s ease-out forwards}
@keyframes floatUp{0%{opacity:1;transform:translate(-50%,0) scale(1.2)}100%{opacity:0;transform:translate(-50%,-48px) scale(0.9)}}
#bottom{position:fixed;z-index:4;bottom:14px;left:50%;transform:translateX(-50%);display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.slot{border:1px solid rgba(148,163,184,0.4);background:rgba(15,23,42,0.82);backdrop-filter:blur(4px);border-radius:10px;padding:9px 13px;font-weight:800;font-size:12px;cursor:pointer;transition:all 0.12s}
.slot.active{border:2px solid #38bdf8;background:rgba(14,116,144,0.85);transform:translateY(-3px);box-shadow:0 4px 12px rgba(56,189,248,0.4)}
.overlay,#mpLobby{position:fixed;z-index:10;inset:0;background:radial-gradient(circle at center,rgba(15,23,42,0.88),rgba(5,10,20,0.97));display:flex;align-items:center;justify-content:center;text-align:center;padding:18px}
.panel{max-width:560px;width:100%;background:rgba(15,23,42,0.95);border:1px solid rgba(96,165,250,0.4);border-radius:22px;padding:28px;box-shadow:0 20px 60px rgba(0,0,0,0.75)}
.panel h1{font-size:clamp(26px,5vw,42px);margin-bottom:10px;background:linear-gradient(90deg,#38bdf8,#facc15);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.panel p{line-height:1.5;color:#cbd5e1;margin-bottom:14px}
button.primaryBtn{background:linear-gradient(135deg,#facc15,#eab308);color:#0f172a;border:0;padding:14px 28px;font-size:17px;font-weight:900;border-radius:12px;cursor:pointer;box-shadow:0 6px 20px rgba(250,204,21,0.35)}
.overlay.hidden,#mpLobby.hidden{display:none}
#mini{position:fixed;right:12px;top:76px;width:120px;height:120px;border-radius:50%;border:2px solid rgba(148,163,184,0.5);z-index:3;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,0.5)}
#remoteCount{position:fixed;z-index:3;top:52px;right:12px;padding:5px 10px;font-size:11px;color:#4ade80}
#lookZone{position:fixed;z-index:1;left:35%;right:0;top:0;bottom:0;touch-action:none}
#mobileControls{display:none;position:fixed;z-index:6;inset:0;pointer-events:none;touch-action:none}
#stickBase{position:absolute;left:22px;bottom:34px;width:124px;height:124px;border:2px solid rgba(255,255,255,0.45);border-radius:50%;background:rgba(15,23,42,0.55);pointer-events:auto;touch-action:none}
#stickKnob{position:absolute;left:36px;top:36px;width:48px;height:48px;border-radius:50%;background:radial-gradient(circle,#fff,#94a3b8);box-shadow:0 3px 10px rgba(0,0,0,0.6)}
.mobileBtn{position:absolute;pointer-events:auto;touch-action:none;border:2px solid rgba(255,255,255,0.6);color:#fff;background:rgba(15,23,42,0.75);backdrop-filter:blur(4px);border-radius:50%;width:60px;height:60px;font-size:11px;font-weight:900;box-shadow:0 4px 12px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center}
.mobileBtn:active{transform:scale(0.92);background:rgba(56,189,248,0.6)}
#fireBtn{right:20px;bottom:98px;width:82px;height:82px;background:radial-gradient(circle,rgba(239,68,68,0.9),rgba(153,27,27,0.9));border-color:#fca5a5;font-size:13px}
#jumpBtn{right:112px;bottom:32px}
#aimBtn{right:24px;bottom:24px}
#buildBtn{right:112px;bottom:108px}
#chestBtn{right:112px;bottom:178px}
#swapBtn{right:24px;bottom:192px}
@media(pointer:coarse),(max-width:768px){
  #mobileControls{display:block}
  #bottom{bottom:10px;left:50%;transform:translateX(-50%);gap:4px}
  .slot{padding:6px 8px;font-size:10px}
  #mini{width:84px;height:84px;top:76px}
}
#mpLobby input{width:100%;padding:13px;border-radius:10px;border:1px solid rgba(148,163,184,0.4);background:#090f1d;color:#fff;font-size:16px;margin:6px 0;text-align:center}
#mpLobby button{padding:12px 16px;border-radius:10px;border:0;font-weight:800;cursor:pointer;margin:4px}
#mpStatus{min-height:22px;color:#fde047;font-size:13px;margin:8px 0;font-weight:600}
#roomCode{font-size:28px;letter-spacing:6px;color:#facc15;font-weight:900;margin:6px 0}
</style>
</head>
<body>
<canvas id="gameCanvas"></canvas>
<div id="damageFlash"></div>
<div id="dmgContainer"></div>
<div class="hud" id="stats">
  <div class="statRow"><span>❤️ VIDA</span><span id="hpVal">100</span></div>
  <div class="barWrap"><div id="hpBar"></div></div>
  <div class="statRow"><span>🛡️ ESCUDO</span><span id="shVal">50</span></div>
  <div class="barWrap"><div id="shBar"></div></div>
  <div class="statRow" style="margin-top:4px">
    <span>🪵 <b id="matVal">150</b></span>
    <span>💀 <b id="killVal">0</b></span>
    <span>🤖 <b id="botVal">8</b></span>
  </div>
</div>
<div class="hud" id="compass">N · NE · L · SE · S · SO · O · NO</div>
<div class="hud" id="right">MINI ROYALE ULTRA<br><span id="zone" style="color:#4ade80">Zona segura</span></div>
<div class="hud" id="remoteCount">ONLINE: 1</div>
<canvas id="mini" width="120" height="120"></canvas>
<div id="killFeed"></div>
<div id="cross">+</div>
<div id="toast"></div>
<div id="lookZone" aria-label="Arraste aqui para virar a câmera"></div>
<div id="mobileControls">
  <div id="stickBase"><div id="stickKnob"></div></div>
  <button class="mobileBtn" id="fireBtn">ATIRAR</button>
  <button class="mobileBtn" id="jumpBtn">PULAR</button>
  <button class="mobileBtn" id="aimBtn">MIRA</button>
  <button class="mobileBtn" id="buildBtn">PAREDE</button>
  <button class="mobileBtn" id="chestBtn">BAÚ</button>
  <button class="mobileBtn" id="swapBtn">ARMA</button>
</div>
<div id="bottom">
  <div class="slot active" id="w1">1 · Rifle AR</div>
  <div class="slot" id="w2">2 · Escopeta</div>
  <div class="slot" id="w3">3 · Sniper</div>
  <div class="slot" id="wall">Q · Parede</div>
  <div class="slot" id="ramp">C · Rampa</div>
  <div class="slot" id="chest">E · Baú</div>
</div>
<div class="overlay hidden" id="end">
  <div class="panel">
    <h1 id="endTitle">FIM DE JOGO</h1>
    <p id="endText"></p>
    <button class="primaryBtn" id="restartBtn">JOGAR NOVAMENTE</button>
  </div>
</div>
<div id="mpLobby">
  <div class="panel">
    <h1>MINI ROYALE ULTRA</h1>
    <p>Gráficos 3D realistas e combate PvP online com seus amigos!</p>
    <input id="playerName" maxlength="16" placeholder="Seu apelido" value="Jogador">
    <button id="createRoom" style="background:#16a34a;color:#fff;width:100%">CRIAR NOVA SALA</button>
    <div style="margin:10px 0;color:#94a3b8;font-size:13px">— ou entre na sala de um amigo —</div>
    <input id="joinCode" maxlength="6" placeholder="CÓDIGO DA SALA" autocapitalize="characters">
    <button id="joinRoom" style="background:#2563eb;color:#fff;width:100%">ENTRAR NA SALA</button>
    <div id="mpStatus">Conecte-se para jogar online.</div>
    <div id="roomInfo" style="display:none;background:rgba(0,0,0,0.35);padding:12px;border-radius:12px;margin-top:8px">
      <div style="font-size:12px;color:#cbd5e1">Compartilhe este código:</div>
      <div id="roomCode"></div>
      <div id="roomPlayers" style="margin:6px 0;font-weight:700">Jogadores: 1/8</div>
      <button id="copyCode" style="background:#334155;color:#fff">COPIAR CÓDIGO</button>
      <button id="launchMatch" style="display:none;background:#facc15;color:#0f172a">INICIAR PARTIDA</button>
    </div>
  </div>
</div>
<script src="/socket.io/socket.io.js"></script>
<script type="module">
import * as THREE from 'https://unpkg.com';
const socket = window.io();
let mySocketId = null, currentRoom = null, isRoomHost = false, onlineStarted = false, myName = 'Jogador';
const remotePlayers = new Map();
function makeTexture(type) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  if (type === 'grass') {
    ctx.fillStyle = '#3b7a36'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) { ctx.fillStyle = Math.random() > 0.5 ? '#488f42' : '#2d6329'; ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 6); }
  } else if (type === 'wood') {
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#6b421c';
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 3);
    for (let i = 0; i < 400; i++) { ctx.fillStyle = 'rgba(40,20,5,0.22)'; ctx.fillRect(Math.random() * 256, Math.random() * 256, 24, 2); }
  } else if (type === 'bark') {
    ctx.fillStyle = '#5c3c24'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) { ctx.fillStyle = Math.random() > 0.5 ? '#422916' : '#734d30'; ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 22); }
  } else if (type === 'wall') {
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = '#94a3b8';
    for (let y = 0; y < 256; y += 32) ctx.fillRect(0, y, 256, 2);
    for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 2, 256);
  }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (type === 'grass') tex.repeat.set(36, 36);
  return tex;
}
const grassTex = makeTexture('grass'), woodTex = makeTexture('wood'), barkTex = makeTexture('bark'), wallTex = makeTexture('wall');
const canvas = document.querySelector('#gameCanvas'), scene = new THREE.Scene();
scene.background = new THREE.Color(0x7cc4fa); scene.fog = new THREE.FogExp2(0x9bd4fc, 0.0038);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
scene.add(new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.75));
const sun = new THREE.DirectionalLight(0xfffbeb, 2.4); sun.position.set(-90, 140, 80); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -220; sun.shadow.camera.right = 220;
sun.shadow.camera.top = 220; sun.shadow.camera.bottom = -220; sun.shadow.bias = -0.0005; scene.add(sun);
const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
sunMesh.position.copy(sun.position).multiplyScalar(2.5); scene.add(sunMesh);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(380, 380), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.88, metalness: 0.05 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const water = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.6 }));
water.rotation.x = -Math.PI / 2; water.position.y = -1.2; scene.add(water);
const obstacles = new Array();
function box(x, y, z, sx, sy, sz, color, collide = true, tex = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshStandardMaterial({ color, map: tex, roughness: 0.75 }));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  if (collide) obstacles.push({ x, z, sx, sz });
  return m;
}
function tree(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 7, 10), new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.9 }));
  trunk.position.y = 3.5; trunk.castShadow = true; g.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6, 9), leafMat); c1.position.y = 7.5; c1.castShadow = true; g.add(c1);
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5, 9), leafMat); c2.position.y = 10.2; c2.castShadow = true; g.add(c2);
  g.position.set(x, 0, z); scene.add(g); obstacles.push({ x, z, sx: 1.8, sz: 1.8 });
}
for (let i = 0; i < 48; i++) { const x = (Math.random() - 0.5) * 320, z = (Math.random() - 0.5) * 320; if (Math.hypot(x, z) > 24) tree(x, z); }
for (let i = 0; i < 75; i++) {
  const x = (Math.random() - 0.5) * 330, z = (Math.random() - 0.5) * 330; if (Math.hypot(x, z) < 22) continue;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3 + Math.random() * 1.1, 1), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 }));
  rock.position.set(x, 0.6, z); rock.rotation.set(Math.random() * 3, Math.random() * 3, 0); rock.scale.y = 0.65; rock.castShadow = true; rock.receiveShadow = true; scene.add(rock);
}
for (let i = 0; i < 26; i++) {
  const cloud = new THREE.Group(), cx = (Math.random() - 0.5) * 360, cz = (Math.random() - 0.5) * 360;
  for (let j = 0; j < 4; j++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(3.5 + Math.random() * 2.5, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
    puff.position.set(j * 3.8, Math.random() * 1.5, (Math.random() - 0.5) * 3); cloud.add(puff);
  }
  cloud.position.set(cx, 54 + Math.random() * 16, cz); scene.add(cloud);
}
const houses = new Array({ x: -65, z: -45, c: 0xe2e8f0 }, { x: 72, z: -60, c: 0xfde68a }, { x: -75, z: 75, c: 0xbae6fd }, { x: 75, z: 70, c: 0xfecaca });
for (const h of houses) {
  box(h.x, 3.2, h.z, 18, 6.4, 16, h.c, true, wallTex); box(h.x, 7.1, h.z, 20, 1.4, 18, 0x7f1d1d, false);
  box(h.x - 5, 3.5, h.z + 8.1, 3.8, 1.5, 0.3, 0x0284c7, false); box(h.x + 5, 3.5, h.z + 8.1, 3.8, 1.5, 0.3, 0x0284c7, false);
  box(h.x, 1.1, h.z - 8.1, 3.4, 2.2, 0.3, 0x451a03, false);
}
for (let floor = 0; floor < 4; floor++) box(8, floor * 4 + 2.35, -78, 22, 4.7, 20, 0x94a3b8, true, wallTex);
box(8, 18.6, -78, 25, 1.2, 23, 0x1e293b, false);
function createCharacterMesh(suitColor, visorColor) {
  const g = new THREE.Group(), bodyMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.45, metalness: 0.15 }), darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.6), bodyMat); torso.position.y = 1.65; torso.castShadow = true; g.add(torso);
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.35), darkMat); backpack.position.set(0, 1.7, 0.42); g.add(backpack);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), new THREE.MeshStandardMaterial({ color: 0xfdba74 })); head.position.y = 2.62; head.castShadow = true; g.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), darkMat); helmet.position.y = 2.66; g.add(helmet);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.2), new THREE.MeshStandardMaterial({ color: visorColor, emissive: visorColor, emissiveIntensity: 0.5 })); visor.position.set(0, 2.62, -0.34); g.add(visor);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.32), bodyMat); armL.position.set(-0.72, 1.72, 0); armL.castShadow = true; g.add(armL);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 0.32), bodyMat); armR.position.set(0.72, 1.72, 0); armR.castShadow = true; g.add(armR);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.4), darkMat); legL.position.set(-0.28, 0.5, 0); legL.castShadow = true; g.add(legL);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.95, 0.4), darkMat); legR.position.set(0.28, 0.5, 0); legR.castShadow = true; g.add(legR);
  const gun = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.85), darkMat); gun.position.set(0.65, 1.6, -0.45); g.add(gun);
  return { group: g, armL, armR, legL, legR, gun };
}
const player = { pos: new THREE.Vector3(0, 0, 12), yaw: 0, pitch: 0, hp: 100, shield: 50, mats: 150, kills: 0, weapon: 0, ground: true, vy: 0, cd: 0, dead: false };
const localChar = createCharacterMesh(0x2563eb, 0x38bdf8); scene.add(localChar.group);
const camGun = new THREE.Group();
const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.65), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })); gunBody.position.z = -0.2;
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.55, 12), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 })); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0.02, -0.75);
const muzzleFlash = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); muzzleFlash.position.set(0, 0.02, -1.08); muzzleFlash.visible = false;
camGun.add(gunBody, barrel, muzzleFlash); camGun.position.set(0.28, -0.24, -0.45); camera.add(camGun); scene.add(camera);
const bots = new Array();
function makeBot(i) {
  const colors = new Array(0xef4444, 0xd97706, 0x9333ea, 0xe11d48);
  const char = createCharacterMesh(colors[i % colors.length], 0xfef08a);
  const a = (i / 8) * Math.PI * 2, d = 45 + Math.random() * 85;
  char.group.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene.add(char.group);
  bots.push({ g: char.group, legL: char.legL, legR: char.legR, hp: 100, cd: 1 + Math.random() * 2, dir: Math.random() * 6.28 });
}
for (let i = 0; i < 8; i++) makeBot(i);
const chests = new Array();
for (let i = 0; i < 14; i++) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.5 })); base.position.y = 0.6;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.45, 1.65), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.4 })); lid.position.y = 1.42; g.add(base, lid);
  const a = Math.random() * 6.28, d = 25 + Math.random() * 130; g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene.add(g); chests.push({ g, lid, open: false });
}
function toast(t) { const e = document.querySelector('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 2000); }
function addKillFeed(text) { const feed = document.querySelector('#killFeed'), item = document.createElement('div'); item.className = 'killItem'; item.textContent = text; feed.appendChild(item); setTimeout(() => item.remove(), 4000); }
function showFloatingDamage(worldPos, amount, isShield = false) {
  const v = worldPos.clone().project(camera); if (v.z > 1) return;
  const el = document.createElement('div'); el.className = 'dmgNum'; el.textContent = `-${amount}`;
  el.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; el.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight}px`;
  el.style.color = isShield ? '#38bdf8' : (amount >= 50 ? '#facc15' : '#f87171');
  document.querySelector('#dmgContainer').appendChild(el); setTimeout(() => el.remove(), 850);
}
function triggerDamageFlash() { const f = document.querySelector('#damageFlash'); f.classList.add('active'); clearTimeout(f._t); f._t = setTimeout(() => f.classList.remove('active'), 220); }
function updateHud() {
  document.querySelector('#hpVal').textContent = Math.max(0, Math.round(player.hp));
  document.querySelector('#shVal').textContent = Math.max(0, Math.round(player.shield));
  document.querySelector('#hpBar').style.width = `${Math.max(0, player.hp)}%`;
  document.querySelector('#shBar').style.width = `${Math.min(100, player.shield)}%`;
  document.querySelector('#matVal').textContent = player.mats; document.querySelector('#killVal').textContent = player.kills; document.querySelector('#botVal').textContent = bots.length;
}
function createNameTag(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const ctx = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); spr.scale.set(3.2, 0.8, 1); spr.position.y = 3.55;
  spr.userData = { canvas: c, ctx, tex, name }; updateNameTag(spr, 100, 50); return spr;
}
function updateNameTag(spr, hp, shield) {
  const { canvas: c, ctx, tex, name } = spr.userData; ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.fillRect(24, 4, 208, 52);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(name, 128, 26);
  ctx.fillStyle = '#334155'; ctx.fillRect(42, 34, 172, 8); ctx.fillStyle = '#22c55e'; ctx.fillRect(42, 34, 172 * (Math.max(0, hp) / 100), 8);
  if (shield > 0) { ctx.fillStyle = '#38bdf8'; ctx.fillRect(42, 44, 172 * (Math.min(100, shield) / 100), 5); }
  tex.needsUpdate = true;
}
function setMpStatus(t) { document.querySelector('#mpStatus').textContent = t; }
function updateRoomInfo(data) {
  currentRoom = data.code; isRoomHost = data.host === socket.id; document.querySelector('#roomInfo').style.display = 'block';
  document.querySelector('#roomCode').textContent = data.code; document.querySelector('#roomPlayers').textContent = `Jogadores na sala: ${data.players}/8`;
  document.querySelector('#launchMatch').style.display = isRoomHost ? 'inline-block' : 'none';
}
function connectRoom(action) {
  myName = (document.querySelector('#playerName').value.trim() || 'Jogador').slice(0, 16);
  if (!socket.connected) { setMpStatus('Conectando ao servidor...'); socket.connect(); socket.once('connect', () => connectRoom(action)); return; }
  if (action === 'create') socket.emit('createRoom', { name: myName });
  else socket.emit('joinRoom', { name: myName, code: document.querySelector('#joinCode').value.trim().toUpperCase() });
}
document.querySelector('#createRoom').onclick = () => connectRoom('create');
document.querySelector('#joinRoom').onclick = () => connectRoom('join');
document.querySelector('#copyCode').onclick = async () => { try { await navigator.clipboard.writeText(currentRoom); setMpStatus('Código copiado!'); } catch { setMpStatus('Código: ' + currentRoom); } };
document.querySelector('#launchMatch').onclick = () => { if (isRoomHost && currentRoom) socket.emit('startGame', { code: currentRoom }); };
socket.on('connect', () => { mySocketId = socket.id; setMpStatus('Conectado! Crie ou entre em uma sala.'); });
socket.on('roomCreated', d => { updateRoomInfo(d); setMpStatus('Sala criada! Mande o código aos amigos.'); });
socket.on('roomJoined', d => { updateRoomInfo(d); setMpStatus('Você entrou na sala! Aguarde o início.'); });
socket.on('roomUpdate', d => { if (currentRoom) updateRoomInfo(d); });
socket.on('roomError', m => setMpStatus(m));
socket.on('gameStarted', () => { onlineStarted = true; document.querySelector('#mpLobby').classList.add('hidden'); start(); });
socket.on('playerJoined', p => { if (p.id !== socket.id) addRemotePlayer(p); });
socket.on('playersSnapshot', list => {
  for (const p of list) { if (p.id !== socket.id) addRemotePlayer(p); updateRemotePlayer(p); }
  for (const [id, obj] of remotePlayers) { if (!list.some(p => p.id === id)) { scene.remove(obj.group); remotePlayers.delete(id); } }
  document.querySelector('#remoteCount').textContent = `ONLINE: ${list.length}`;
});
socket.on('playerLeft', id => { const rem = remotePlayers.get(id); if (rem) { scene.remove(rem.group); remotePlayers.delete(id); } });
socket.on('remoteShot', s => { if (s.from && s.to) drawTracer(new THREE.Vector3(s.from.x, s.from.y, s.from.z), new THREE.Vector3(s.to.x, s.to.y, s.to.z), s.weapon); });
socket.on('playerDamaged', d => {
  if (d.targetId === socket.id) { player.hp = d.hp; player.shield = d.shield; updateHud(); triggerDamageFlash(); toast(`Acertado por ${d.shooterName} (-${d.damage})!`); }
  else { const rem = remotePlayers.get(d.targetId); if (rem) { updateNameTag(rem.tag, d.hp, d.shield); if (d.shooterId === socket.id) showFloatingDamage(rem.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)), d.damage, d.shield > 0); } }
});
socket.on('playerEliminated', d => {
  addKillFeed(`💀 ${d.killerName} eliminou ${d.name}`);
  if (d.killerId === socket.id) { player.kills = d.killerKills; player.mats += 40; updateHud(); toast(`🔥 Você eliminou ${d.name}!`); }
  if (d.id === socket.id) { player.dead = true; localChar.group.visible = false; toast('💀 Eliminado! Renascendo em 3s...'); }
  else { const rem = remotePlayers.get(d.id); if (rem) rem.group.visible = false; }
});
socket.on('playerRespawned', d => {
  if (d.id === socket.id) { player.dead = false; player.hp = d.hp; player.shield = d.shield; player.pos.set(d.x, d.y, d.z); localChar.group.visible = true; updateHud(); toast('✨ Você renasceu!'); }
  else { const rem = remotePlayers.get(d.id); if (rem) { rem.group.visible = true; rem.group.position.set(d.x, d.y, d.z); updateNameTag(rem.tag, d.hp, d.shield); } }
});
function addRemotePlayer(p) {
  if (remotePlayers.has(p.id)) return;
  const char = createCharacterMesh(0xf97316, 0x4ade80), tag = createNameTag(p.name || 'Amigo'); char.group.add(tag); scene.add(char.group);
  remotePlayers.set(p.id, { group: char.group, legL: char.legL, legR: char.legR, tag, lastPos: new THREE.Vector3(p.x, p.y, p.z), walkPhase: 0 });
}
function updateRemotePlayer(p) {
  const o = remotePlayers.get(p.id); if (!o) return; o.group.visible = !p.dead;
  const targetPos = new THREE.Vector3(p.x || 0, p.y || 0, p.z || 0), moved = targetPos.distanceTo(o.lastPos);
  if (moved > 0.02) { o.walkPhase += moved * 2.5; o.legL.rotation.x = Math.sin(o.walkPhase) * 0.6; o.legR.rotation.x = -Math.sin(o.walkPhase) * 0.6; }
  else { o.legL.rotation.x = 0; o.legR.rotation.x = 0; }
  o.lastPos.copy(targetPos); o.group.position.lerp(targetPos, 0.45); o.group.rotation.y = p.yaw || 0;
}
let netTimer = 0;
function sendNetworkState(dt) {
  if (!currentRoom || !socket.connected || !started) return;
  netTimer += dt; if (netTimer < 0.05) return; netTimer = 0;
  socket.emit('playerState', { code: currentRoom, x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw, weapon: player.weapon });
}
const builds = new Array(), keys = {}; let started = false, locked = false, fireHeld = false, aiming = false;
const weaponData = new Array({ name: 'Rifle AR', damage: 24, delay: 0.16, range: 150, color: 0xfacc15 }, { name: 'Escopeta', damage: 18, pellets: 5, spread: 0.09, delay: 0.65, range: 45, color: 0xf97316 }, { name: 'Sniper', damage: 95, delay: 1.05, range: 240, color: 0x38bdf8 });
function selectWeapon(i) { player.weapon = i; for (let v = 1; v <= 3; v++) document.querySelector('#w' + v).classList.toggle('active', v === i + 1); toast('Arma: ' + weaponData[i].name); }
document.getElementById('w1').onclick = () => selectWeapon(0); document.getElementById('w2').onclick = () => selectWeapon(1); document.getElementById('w3').onclick = () => selectWeapon(2);
function build(type) {
  if (player.dead) return; if (player.mats < 10) return toast('Sem madeira suficiente!');
  const dir = new THREE.Vector3(Math.sin(player.yaw), 0, -Math.cos(player.yaw)), p = player.pos.clone().addScaledVector(dir, 5.2);
  const m = new THREE.Mesh(type === 'wall' ? new THREE.BoxGeometry(7.5, 5.5, 0.6) : new THREE.BoxGeometry(7.5, 0.5, 7.5), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 }));
  m.position.set(Math.round(p.x / 2) * 2, type === 'wall' ? 2.75 : 1.6, Math.round(p.z / 2) * 2);
  if (type === 'ramp') m.rotation.x = -0.45; m.rotation.y = player.yaw; m.castShadow = true; m.receiveShadow = true;
  scene.add(m); builds.push(m); player.mats -= 10; updateHud(); toast(type === 'wall' ? '🧱 Parede construída!' : '📐 Rampa construída!');
}
document.querySelector('#wall').onclick = () => build('wall'); document.querySelector('#ramp').onclick = () => build('ramp');
function openChest() {
  if (player.dead) return; const c = chests.find(c => !c.open && c.g.position.distanceTo(player.pos) < 9.5);
  if (!c) return toast('Nenhum baú por perto!');
  c.open = true; c.lid.rotation.x = -1.1; c.lid.position.y = 1.9;
  player.hp = Math.min(100, player.hp + 30); player.shield = Math.min(100, player.shield + 40); player.mats += 50;
  toast('🎁 Baú aberto! +Vida, +Escudo e +Madeira'); updateHud();
}
document.querySelector('#chest').onclick = openChest;
function setAim(v) { aiming = v; camera.fov = aiming ? 44 : 72; camera.updateProjectionMatrix(); camGun.position.set(aiming ? 0 : 0.28, aiming ? -0.18 : -0.24, -0.45); }
function start() { started = true; if (!('ontouchstart' in window)) canvas.requestPointerLock?.(); toast('Partida iniciada!'); }
document.querySelector('#restartBtn').onclick = () => location.reload();
document.addEventListener('pointerlockchange', () => locked = document.pointerLockElement === canvas);
document.addEventListener('mousemove', e => { if (started && locked) { const sens = aiming ? 0.0012 : 0.0022; player.yaw -= e.movementX * sens; player.pitch = Math.max(-0.75, Math.min(0.75, player.pitch - e.movementY * sens)); } });
document.addEventListener('mousedown', e => { if (!started) return; if (e.button === 2) setAim(true); if (e.button === 0) { if (!locked) canvas.requestPointerLock?.(); shoot(); } });
document.addEventListener('mouseup', e => { if (e.button === 2) setAim(false); });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true; if (e.key === ' ' && player.ground) { player.vy = 8.5; player.ground = false; }
  if (e.key === '1') selectWeapon(0); if (e.key === '2') selectWeapon(1); if (e.key === '3') selectWeapon(2);
  if (e.key.toLowerCase() === 'q') build('wall'); if (e.key.toLowerCase() === 'c') build('ramp'); if (e.key.toLowerCase() === 'e') openChest();
});
document.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
function drawTracer(from, to, wIdx = 0) {
  const geo = new THREE.BufferGeometry().setFromPoints(new Array(from, to)), mat = new THREE.LineBasicMaterial({ color: weaponData[wIdx]?.color || 0xfacc15, transparent: true, opacity: 0.9 });
  const line = new THREE.Line(geo, mat); scene.add(line); setTimeout(() => { scene.remove(line); geo.dispose(); mat.dispose(); }, 110);
}
function flashHitCrosshair() { const c = document.querySelector('#cross'); c.classList.add('hit'); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove('hit'), 140); }
function shoot() {
  if (!started || player.dead || player.cd > 0) return; const w = weaponData[player.weapon]; player.cd = w.delay;
  muzzleFlash.visible = true; camGun.position.z = -0.35; setTimeout(() => { muzzleFlash.visible = false; camGun.position.z = -0.45; }, 70);
  const pellets = w.pellets || 1, origin = camera.position.clone();
  for (let p = 0; p < pellets; p++) {
    const spreadX = w.spread ? (Math.random() - 0.5) * w.spread : 0, spreadY = w.spread ? (Math.random() - 0.5) * w.spread : 0;
    const yaw = player.yaw + spreadX, pitch = player.pitch + spreadY;
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).normalize();
    let targetBot = null, bestBotDist = w.range;
    for (const b of bots) { const toC = b.g.position.clone().add(new THREE.Vector3(0, 1.5, 0)).sub(origin), dist = toC.length(); if (dist < bestBotDist && dir.dot(toC.normalize()) > (aiming ? 0.985 : 0.965)) { bestBotDist = dist; targetBot = b; } }
    let remoteTarget = null, bestRemoteDist = w.range;
    for (const [id, rem] of remotePlayers) { if (!rem.group.visible) continue; const toC = rem.group.position.clone().add(new THREE.Vector3(0, 1.5, 0)).sub(origin), dist = toC.length(); if (dist < bestRemoteDist && dir.dot(toC.normalize()) > (aiming ? 0.98 : 0.955)) { bestRemoteDist = dist; remoteTarget = id; } }
    const hitDist = Math.min(bestBotDist, bestRemoteDist), shotStart = origin.clone().add(new THREE.Vector3(0, -0.15, 0)), shotEnd = origin.clone().addScaledVector(dir, hitDist);
    drawTracer(shotStart, shotEnd, player.weapon);
    if (currentRoom && socket.connected && p === 0) socket.emit('playerShotFx', { code: currentRoom, from: { x: shotStart.x, y: shotStart.y, z: shotStart.z }, to: { x: shotEnd.x, y: shotEnd.y, z: shotEnd.z }, weapon: player.weapon });
    if (remoteTarget && bestRemoteDist <= bestBotDist && currentRoom) { flashHitCrosshair(); socket.emit('shootPlayer', { code: currentRoom, target: remoteTarget, damage: Math.round(w.damage * (aiming ? 1.15 : 1)), yaw: player.yaw }); }
    else if (targetBot) {
      flashHitCrosshair(); const dmg = Math.round(w.damage * (aiming ? 1.15 : 1)); targetBot.hp -= dmg;
      showFloatingDamage(targetBot.g.position.clone().add(new THREE.Vector3(0, 2.8, 0)), dmg, false);
      if (targetBot.hp <= 0) { scene.remove(targetBot.g); bots.splice(bots.indexOf(targetBot), 1); player.kills++; player.mats += 25; addKillFeed(`🤖 Bot eliminado (${bots.length} restantes)`); updateHud(); }
    }
  }
}
const stickBase = document.querySelector('#stickBase'), stickKnob = document.querySelector('#stickKnob');
let stickPointer = null, lookPointer = null, lastLookX = 0, lastLookY = 0;
function resetStick() { stickPointer = null; keys.w = keys.a = keys.s = keys.d = false; stickKnob.style.transform = 'translate(0px,0px)'; }
stickBase.addEventListener('pointerdown', e => { e.preventDefault(); stickPointer = e.pointerId; stickBase.setPointerCapture(e.pointerId); moveStick(e); });
stickBase.addEventListener('pointermove', e => { if (e.pointerId === stickPointer) { e.preventDefault(); moveStick(e); } });
function moveStick(e) {
  const r = stickBase.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy; const max = 42, len = Math.hypot(dx, dy);
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  stickKnob.style.transform = `translate(${dx}px,${dy}px)`; keys.d = dx > 12; keys.a = dx < -12; keys.s = dy > 12; keys.w = dy < -12;
}
stickBase.addEventListener('pointerup', e => { if (e.pointerId === stickPointer) resetStick(); }); stickBase.addEventListener('pointercancel', resetStick);
const lookZone = document.querySelector('#lookZone');
lookZone.addEventListener('pointerdown', e => { if (!started) return; e.preventDefault(); lookPointer = e.pointerId; lastLookX = e.clientX; lastLookY = e.clientY; lookZone.setPointerCapture(e.pointerId); });
lookZone.addEventListener('pointermove', e => { if (e.pointerId !== lookPointer) return; e.preventDefault(); const dx = e.clientX - lastLookX, dy = e.clientY - lastLookY; lastLookX = e.clientX; lastLookY = e.clientY; const sens = aiming ? 0.0032 : 0.0055; player.yaw -= dx * sens; player.pitch = Math.max(-0.75, Math.min(0.75, player.pitch - dy * sens)); });
function releaseLook(e) { if (e.pointerId === lookPointer) lookPointer = null; }
lookZone.addEventListener('pointerup', releaseLook); lookZone.addEventListener('pointercancel', releaseLook);
function bindHold(id, fn) { const el = document.getElementById(id); el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); fn(true); }); el.addEventListener('pointerup', () => fn(false)); el.addEventListener('pointercancel', () => fn(false)); el.addEventListener('lostpointercapture', () => fn(false)); }
bindHold('fireBtn', v => { fireHeld = v; if (v) shoot(); }); bindHold('jumpBtn', () => { if (player.ground && !player.dead) { player.vy = 8.5; player.ground = false; } }); bindHold('aimBtn', v => setAim(v));
document.getElementById('buildBtn').addEventListener('pointerdown', e => { e.preventDefault(); build('wall'); }); document.getElementById('chestBtn').addEventListener('pointerdown', e => { e.preventDefault(); openChest(); }); document.getElementById('swapBtn').addEventListener('pointerdown', e => { e.preventDefault(); selectWeapon((player.weapon + 1) % 3); });
let storm = 190, elapsed = 0, last = performance.now(), walkAnim = 0; const mini = document.querySelector('#mini'), mctx = mini.getContext('2d');
function drawMini() {
  mctx.clearRect(0, 0, 120, 120); mctx.fillStyle = '#1e3a2f'; mctx.fillRect(0, 0, 120, 120);
  mctx.strokeStyle = '#38bdf8'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(60, 60, (storm / 190) * 56, 0, 6.28); mctx.stroke();
  mctx.fillStyle = '#ef4444'; for (const b of bots) { mctx.beginPath(); mctx.arc(60 + b.g.position.x / 3.4, 60 + b.g.position.z / 3.4, 2.5, 0, 6.28); mctx.fill(); }
  mctx.fillStyle = '#facc15'; for (const [, rem] of remotePlayers) { if (!rem.group.visible) continue; mctx.beginPath(); mctx.arc(60 + rem.group.position.x / 3.4, 60 + rem.group.position.z / 3.4, 3.2, 0, 6.28); mctx.fill(); }
  mctx.fillStyle = '#38bdf8'; mctx.beginPath(); mctx.arc(60 + player.pos.x / 3.4, 60 + player.pos.z / 3.4, 3.5, 0, 6.28); mctx.fill();
}
function update(dt) {
  if (!started) return; player.cd = Math.max(0, player.cd - dt); if (fireHeld) shoot(); elapsed += dt; storm = Math.max(45, 190 - elapsed * 0.6);
  if (!player.dead) {
    const forward = (keys.w ? 1 : 0) - (keys.s ? 1 : 0), side = (keys.d ? 1 : 0) - (keys.a ? 1 : 0), speed = keys.shift ? 12.5 : 8.5;
    const dx = (Math.sin(player.yaw) * forward + Math.cos(player.yaw) * side) * speed * dt, dz = (-Math.cos(player.yaw) * forward + Math.sin(player.yaw) * side) * speed * dt;
    player.pos.x = THREE.MathUtils.clamp(player.pos.x + dx, -180, 180); player.pos.z = THREE.MathUtils.clamp(player.pos.z + dz, -180, 180);
    if (Math.hypot(dx, dz) > 0.005) { walkAnim += dt * 11; localChar.legL.rotation.x = Math.sin(walkAnim) * 0.65; localChar.legR.rotation.x = -Math.sin(walkAnim) * 0.65; camGun.position.y = (aiming ? -0.18 : -0.24) + Math.sin(walkAnim * 2) * 0.012; }
    else { localChar.legL.rotation.x = 0; localChar.legR.rotation.x = 0; }
    player.vy -= 21 * dt; player.pos.y += player.vy * dt; if (player.pos.y <= 0) { player.pos.y = 0; player.vy = 0; player.ground = true; }
    localChar.group.position.copy(player.pos); localChar.group.rotation.y = player.yaw;
    if (player.pos.length() > storm) { player.hp -= dt * 3; if (player.hp <= 0) { player.hp = 100; player.pos.set(0, 0, 0); toast('⚠️ Tempestade! Voltou ao centro!'); } updateHud(); }
  }
  for (const b of bots) {
    b.cd -= dt; b.legL.rotation.x = Math.sin(elapsed * 6 + b.dir) * 0.5; b.legR.rotation.x = -Math.sin(elapsed * 6 + b.dir) * 0.5;
    const toP = player.pos.clone().sub(b.g.position), dist = toP.length();
    if (dist < 65 && !player.dead) {
      toP.y = 0; b.g.position.addScaledVector(toP.normalize(), dt * (dist > 14 ? 4.8 : 1.2)); b.g.rotation.y = Math.atan2(toP.x, toP.z) + Math.PI;
      if (b.cd <= 0 && dist < 48) { b.cd = 1.6 + Math.random(); drawTracer(b.g.position.clone().add(new THREE.Vector3(0, 1.7, 0)), player.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), 0); let dmg = 7; if (player.shield > 0) { const s = Math.min(player.shield, dmg); player.shield -= s; dmg -= s; } player.hp = Math.max(10, player.hp - dmg); triggerDamageFlash(); updateHud(); }
    } else { b.g.position.x += Math.sin(b.dir) * dt * 2.5; b.g.position.z += Math.cos(b.dir) * dt * 2.5; if (Math.random() < 0.01) b.dir = Math.random() * 6.28; }
  }
  const dist = aiming ? 3.2 : 6.4, height = aiming ? 2.25 : 2.65;
  const offset = new THREE.Vector3(Math.sin(player.yaw) * dist + Math.cos(player.yaw) * (aiming ? 0.65 : 0.45), height - Math.sin(player.pitch) * 2.4, Math.cos(player.yaw) * dist - Math.sin(player.yaw) * (aiming ? 0.65 : 0.45));
  camera.position.copy(player.pos).add(offset); camera.lookAt(player.pos.clone().add(new THREE.Vector3(-Math.sin(player.yaw) * 18, 1.8 + Math.sin(player.pitch) * 18, -Math.cos(player.yaw) * 18)));
  sendNetworkState(dt); updateHud(); drawMini();
}
function animate(now) { requestAnimationFrame(animate); const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); renderer.render(scene, camera); }
animate(performance.now());
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
</script>
</body>
</html>
