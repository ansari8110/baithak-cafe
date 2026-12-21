import { sfx } from './sfx.js';
// Baithak Arcade: a tiny game runner plus original mini games.
import { kulhadKudo, galliGuard, kulhadBreaker, udtiPatang } from './games/retro.js';
import { chess, ludo, pool, matchMasala, snake, memory, fourInRow } from './games/board.js';
import { rangoliRace, chaiPong, reflexBattle, rassaKassi, kaataZero } from './games/multi.js';

export const games = [
  { id: 'chess', cat: 'classic', title: 'Chess', players: '2 players', desc: 'Full chess with check, checkmate and castling. Play a friend on one device.', make: chess },
  { id: 'ludo', cat: 'classic', title: 'Ludo', players: '2-4 players', desc: 'Roll, race your four tokens home and knock rivals back to start.', make: ludo },
  { id: 'pool', cat: 'classic', title: 'Pool', players: '2 players', desc: 'Top-down billiards. Drag to aim and shoot, pot the most balls.', make: pool },
  { id: 'masala', cat: 'classic', title: 'Match Masala', players: '1 + 1-3 bots', desc: 'Our own colour-and-number card game. Match the top card and empty your hand first.', make: matchMasala },
  { id: 'four', cat: 'classic', title: 'Four in a Row', players: '2 players', desc: 'Drop discs and connect four before your friend does.', make: fourInRow },
  { id: 'memory', cat: 'classic', title: 'Memory Match', players: '1-4 players', desc: 'Flip cards and find the pairs. Take turns with friends.', make: memory },
  { id: 'snake', cat: 'retro', title: 'Samosa Snake', players: '1 player', desc: 'The classic snake. Eat samosas, grow longer, don\'t crash.', make: snake },
  { id: 'kudo', cat: 'retro', title: 'Kulhad Kudo', players: '1 player', desc: 'A little kulhad jumps across platforms, collects samosas and dodges flies.', make: kulhadKudo },
  { id: 'galli', cat: 'retro', title: 'Galli Guard', players: '1 player', desc: 'Run and gun: chase the robots out of your street.', make: galliGuard },
  { id: 'breaker', cat: 'retro', title: 'Kulhad Breaker', players: '1 player', desc: 'Smash a wall of kulhads with the ball.', make: kulhadBreaker },
  { id: 'patang', cat: 'retro', title: 'Udti Patang', players: '1 player', desc: 'Fly your kite through the gaps between the poles.', make: udtiPatang },
  { id: 'rangoli', cat: 'multi', title: 'Rangoli Race', players: '2-4 players', desc: 'Draw colour trails. Crash and you are out. Last one standing wins.', make: rangoliRace },
  { id: 'pong', cat: 'multi', title: 'Chai Pong', players: '2 players', desc: 'A biscuit ball on the table. First to 7 points wins.', make: chaiPong },
  { id: 'reflex', cat: 'multi', title: 'Reflex Battle', players: '2-4 players', desc: 'Hit your key the moment it turns green. Fastest friend wins.', make: reflexBattle },
  { id: 'rassa', cat: 'multi', title: 'Rassa Kassi', players: '2 players', desc: 'Mash your button to win the tug of war.', make: rassaKassi },
  { id: 'kaata', cat: 'multi', title: 'Kaata Zero', players: '2 players', desc: 'The old classic noughts and crosses. First to 3 rounds.', make: kaataZero },
];

const W = 800, H = 450;
const modal = document.getElementById('gameModal');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const pad = document.getElementById('touchPad');
let running = null;

// ---------- input ----------
const keys = new Set();
let pressed = new Set();
let taps = [];
const pointers = new Map();
const GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
addEventListener('keydown', (e) => {
  if (!running) return;
  if (GAME_KEYS.includes(e.code)) e.preventDefault();
  if (!keys.has(e.code)) pressed.add(e.code);
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
const toCanvas = (e) => {
  const r = canvas.getBoundingClientRect();
  // In rotated (sideways) mode the canvas is turned 90deg clockwise on screen.
  if (modal.classList.contains('rotated')) return { x: ((e.clientY - r.top) / r.height) * W, y: ((r.right - e.clientX) / r.width) * H };
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
};
// On a phone held upright, turn the whole game view sideways so it fills the screen.
const portraitPhone = matchMedia('(pointer: coarse) and (orientation: portrait)');
const setRotated = () => modal.classList.toggle('rotated', portraitPhone.matches);
portraitPhone.addEventListener?.('change', setRotated); setRotated();
canvas.addEventListener('pointerdown', (e) => { const p = toCanvas(e); pointers.set(e.pointerId, p); taps.push(p); });
canvas.addEventListener('pointermove', (e) => { if (pointers.has(e.pointerId)) pointers.set(e.pointerId, toCanvas(e)); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => canvas.addEventListener(t, (e) => pointers.delete(e.pointerId)));

function buildPad(buttons = []) {
  pad.innerHTML = '';
  pad.className = 'touchpad auto';
  for (const b of buttons) {
    const el = document.createElement('button');
    el.textContent = b.label;
    const down = (e) => { e.preventDefault(); if (!keys.has(b.key)) pressed.add(b.key); keys.add(b.key); };
    const up = (e) => { e.preventDefault(); keys.delete(b.key); };
    el.addEventListener('pointerdown', down);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => el.addEventListener(t, up));
    pad.appendChild(el);
  }
}

// ---------- scores ----------
const LB = 'baithak-arcade-scores';
const loadScores = () => { try { return JSON.parse(localStorage.getItem(LB)) || {}; } catch { return {}; } };
function saveScore(id, score) {
  const s = loadScores();
  if (!s[id] || score > s[id]) { s[id] = score; localStorage.setItem(LB, JSON.stringify(s)); renderLeaderboard(); return true; }
  return false;
}
export function renderLeaderboard() {
  const s = loadScores();
  document.getElementById('leaderboard').innerHTML = games.map((g) =>
    `<li><b>${g.title}</b>: ${s[g.id] != null ? s[g.id] + (g.cat === 'retro' ? ' best score' : ' matches played') : 'no record yet'}</li>`).join('');
}

// ---------- runner ----------
export function openGame(id) {
  const def = games.find((g) => g.id === id);
  document.getElementById('gameTitle').textContent = def.title;
  modal.showModal();
  if (matchMedia('(pointer: coarse)').matches) goFull(true);
  let game, over = null, last = performance.now();
  const api = {
    W, H, keys, get pressed() { return pressed; }, get taps() { return taps; }, pointers,
    end(text, score) {
      if (over) return;
      let best = false;
      if (score != null) best = saveScore(def.id, score);
      over = { text, score, best, at: performance.now() };
      best ? sfx.win() : sfx.lose();
    },
    match(text) {
      if (over) return;
      const s = loadScores(); s[def.id] = (s[def.id] || 0) + 1;
      localStorage.setItem(LB, JSON.stringify(s)); renderLeaderboard();
      over = { text, score: null, at: performance.now() };
      sfx.win();
    },
  };
  const token = Symbol(id);
  const start = () => { over = null; game = def.make(api); document.getElementById('gameHelp').textContent = game.help; buildPad(game.touch); };
  start();
  const frame = (now) => {
    if (running !== token) return;
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (!over) game.update(dt); else if (now - over.at > 600 && (pressed.has('Space') || pressed.has('Enter') || taps.length)) start();
    game.draw(ctx);
    if (over) {
      ctx.fillStyle = 'rgba(13,2,33,.75)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.fillStyle = '#fde68a'; ctx.font = '28px "Press Start 2P", monospace';
      ctx.fillText(over.text, W / 2, H / 2 - 30);
      ctx.font = '22px "Baloo 2", sans-serif'; ctx.fillStyle = '#fff';
      if (over.score != null) ctx.fillText(`Score: ${over.score}${over.best ? '  🏆 New record!' : ''}`, W / 2, H / 2 + 15);
      ctx.fillText('Press Space or tap to play again', W / 2, H / 2 + 55);
      ctx.textAlign = 'left';
    }
    pressed = new Set(); taps = [];
    requestAnimationFrame(frame);
  };
  running = token;
  requestAnimationFrame(frame);
}
// Full screen: fills the phone screen and turns it sideways where the browser allows.
function goFull(on) {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
  if (on && !fsEl) {
    const req = modal.requestFullscreen || modal.webkitRequestFullscreen;
    const p = req ? req.call(modal) : null;
    Promise.resolve(p).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    modal.classList.add('full');
  } else if (!on) {
    if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {});
    modal.classList.remove('full');
    screen.orientation?.unlock?.();
  }
}
const muteBtn = document.getElementById('muteGame');
const showMute = () => { muteBtn.textContent = sfx.isMuted() ? '🔇' : '🔊'; muteBtn.title = sfx.isMuted() ? 'Sound off' : 'Sound on'; };
muteBtn.addEventListener('click', () => { sfx.toggle(); showMute(); }); showMute();
document.getElementById('fullGame').addEventListener('click', () => goFull(!modal.classList.contains('full')));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) modal.classList.remove('full'); });
function stop() { running = null; keys.clear(); pointers.clear(); goFull(false); if (modal.open) modal.close(); }
document.getElementById('closeGame').addEventListener('click', stop);
modal.addEventListener('close', () => { running = null; keys.clear(); goFull(false); });

// ---------- thumbnails ----------
export function drawThumb(id, c) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const bg = { chess: '#b5651d', ludo: '#fff', pool: '#1b7a3a', masala: '#2b8a3e', four: '#1971c2', memory: '#5f3dc4', snake: '#132a13', kudo: '#4dabf7', galli: '#5f3dc4', breaker: '#212529', patang: '#74c0fc', rangoli: '#0d0221', pong: '#2b8a3e', reflex: '#c2255c', rassa: '#e8590c', kaata: '#fff4e0' }[id];
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  if (id === 'chess') { for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#b5651d' : '#f3d9b1'; g.fillRect(c * 20, 5 + r * 20, 20, 20); } g.font = '18px serif'; g.fillStyle = '#111'; g.fillText('♚', 62, 42); g.fillStyle = '#fff'; g.fillText('♛', 82, 62); }
  if (id === 'ludo') { [['#f72585', 0, 0], ['#22d3ee', 110, 0], ['#fde047', 110, 50], ['#4ade80', 0, 50]].forEach(([cc, x, y]) => { g.fillStyle = cc; g.fillRect(x, y, 50, 40); }); g.fillStyle = '#5a2a0c'; g.fillRect(65, 30, 30, 30); }
  if (id === 'pool') { const bc = ['#ffd43b', '#e03131', '#1c7ed6', '#111', '#2f9e44', '#7048e8']; bc.forEach((cc, i) => { g.fillStyle = cc; g.beginPath(); g.arc(100 + (i > 2 ? 12 : 0) + (i % 3) * 0, 30 + (i % 3) * 14 + (i > 2 ? 7 : 0), 6, 0, 7); g.fill(); }); g.fillStyle = '#fff'; g.beginPath(); g.arc(40, 45, 6, 0, 7); g.fill(); }
  if (id === 'masala') { ['#d9480f', '#2f9e44', '#1971c2', '#f59f00'].forEach((cc, i) => { g.fillStyle = '#fff'; g.fillRect(28 + i * 26, 14 + (i % 2) * 6, 34, 52); g.fillStyle = cc; g.fillRect(30 + i * 26, 16 + (i % 2) * 6, 30, 48); }); }
  if (id === 'four') { for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { g.fillStyle = (r + c) % 3 === 0 ? '#e03131' : (r * c) % 4 === 1 ? '#fcc419' : '#0d0221'; g.beginPath(); g.arc(25 + c * 18, 16 + r * 19, 7, 0, 7); g.fill(); } }
  if (id === 'memory') { for (let i = 0; i < 6; i++) { g.fillStyle = i === 2 || i === 4 ? '#fff4e0' : '#ff9f43'; g.fillRect(14 + i * 23, 25, 19, 40); } }
  if (id === 'snake') { g.fillStyle = '#4ade80'; for (let i = 0; i < 8; i++) g.fillRect(30 + i * 10, 45, 9, 9); g.fillStyle = '#fab005'; g.fillRect(125, 45, 9, 9); }
  if (id === 'kudo') { g.fillStyle = '#8d5524'; g.fillRect(10, 70, 60, 20); g.fillRect(90, 55, 60, 35); g.fillStyle = '#c8693a'; g.fillRect(30, 50, 14, 18); g.fillStyle = '#fab005'; g.beginPath(); g.moveTo(110, 30); g.lineTo(120, 45); g.lineTo(100, 45); g.fill(); }
  if (id === 'galli') { g.fillStyle = '#343a40'; g.fillRect(0, 72, w, 18); g.fillStyle = '#fab005'; g.fillRect(20, 50, 12, 22); g.fillStyle = '#ffe066'; for (let i = 0; i < 4; i++) g.fillRect(40 + i * 18, 58, 6, 3); g.fillStyle = '#adb5bd'; g.fillRect(125, 48, 18, 24); g.fillStyle = '#e03131'; g.fillRect(129, 53, 4, 4); }
  if (id === 'breaker') { const cs = ['#e03131', '#f08c00', '#fab005', '#2f9e44']; cs.forEach((cc, r) => { g.fillStyle = cc; for (let i = 0; i < 8; i++) g.fillRect(4 + i * 19.5, 8 + r * 9, 17, 7); }); g.fillStyle = '#fff'; g.fillRect(60, 80, 40, 5); g.beginPath(); g.arc(85, 65, 4, 0, 7); g.fill(); }
  if (id === 'patang') { g.fillStyle = '#2f9e44'; g.fillRect(100, 0, 18, 30); g.fillRect(100, 60, 18, 30); g.fillStyle = '#f03e3e'; g.beginPath(); g.moveTo(50, 30); g.lineTo(62, 45); g.lineTo(50, 60); g.lineTo(38, 45); g.fill(); }
  if (id === 'rangoli') { [['#f72585', 10, 20, 70, 20], ['#22d3ee', 150, 70, 80, 70], ['#fde047', 20, 80, 20, 40], ['#4ade80', 140, 10, 100, 10]].forEach(([cc, x1, y1, x2, y2]) => { g.strokeStyle = cc; g.lineWidth = 4; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y1); g.lineTo(x2, y2); g.stroke(); }); }
  if (id === 'pong') { g.fillRect(8, 30, 5, 28); g.fillRect(147, 40, 5, 28); g.fillStyle = '#e9c46a'; g.beginPath(); g.arc(80, 45, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(79, 0, 2, h); }
  if (id === 'reflex') { g.fillStyle = '#40c057'; g.beginPath(); g.arc(80, 45, 28, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center'; g.fillText('GO!', 80, 51); g.textAlign = 'left'; }
  if (id === 'rassa') { g.strokeStyle = '#e9c46a'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, 50); g.lineTo(150, 50); g.stroke(); g.fillStyle = '#fff'; g.fillRect(78, 35, 4, 30); g.fillStyle = '#1c7ed6'; g.fillRect(14, 35, 14, 28); g.fillStyle = '#e03131'; g.fillRect(132, 35, 14, 28); }
  if (id === 'kaata') { g.strokeStyle = '#5a2a0c'; g.lineWidth = 3; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(50 + i * 20, 15); g.lineTo(50 + i * 20, 75); g.stroke(); g.beginPath(); g.moveTo(50, 15 + i * 20); g.lineTo(110, 15 + i * 20); g.stroke(); } g.fillStyle = '#d9480f'; g.font = 'bold 16px sans-serif'; g.fillText('X', 54, 32); g.fillText('O', 75, 52); g.fillText('X', 95, 72); }
}
