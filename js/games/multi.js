import { sfx } from '../sfx.js';
// Original local multiplayer games: 2-4 friends on one keyboard or one phone.
const COLORS = ['#f72585', '#22d3ee', '#fde047', '#4ade80'];
const NAMES = ['Pink', 'Blue', 'Yellow', 'Green'];

function text(ctx, s, x, y, size = 22, col = '#fff', font = '"Baloo 2", sans-serif', align = 'center') {
  ctx.fillStyle = col; ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.textAlign = 'left';
}

// Player-count picker shown before 2-4 player games. Returns n or 0.
function pickPlayers(api, ctx, state, title) {
  const { W, H } = api;
  ctx.fillStyle = '#0d0221'; ctx.fillRect(0, 0, W, H);
  text(ctx, title, W / 2, 110, 26, '#fde68a', '"Press Start 2P", monospace');
  text(ctx, 'How many friends are playing? Press or tap 2, 3 or 4', W / 2, 165, 24);
  const btns = [2, 3, 4].map((n, i) => ({ n, x: W / 2 - 240 + i * 170, y: 210, w: 140, h: 110 }));
  for (const b of btns) { ctx.fillStyle = COLORS[b.n - 2]; ctx.fillRect(b.x, b.y, b.w, b.h); text(ctx, String(b.n), b.x + b.w / 2, b.y + 75, 54, '#0d0221', '"Press Start 2P", monospace'); }
  for (const n of [2, 3, 4]) if (api.pressed.has('Digit' + n) || api.pressed.has('Numpad' + n)) state.n = n;
  for (const t of api.taps) for (const b of btns) if (t.x > b.x && t.x < b.x + b.w && t.y > b.y && t.y < b.y + b.h) { state.n = b.n; sfx.select(); }
  return state.n;
}

// Which player region a tap falls in (2 = halves, 3-4 = quadrants).
function region(api, n, t) {
  const { W, H } = api;
  if (n === 2) return t.x < W / 2 ? 0 : 1;
  const i = (t.y < H / 2 ? 0 : 2) + (t.x < W / 2 ? 0 : 1);
  return i < n ? i : -1;
}

// ---------- Rangoli Race (2-4 players, light trails) ----------
export function rangoliRace(api) {
  const { W, H } = api, S = 10, GW = W / S, GH = H / S;
  const CTRL = [
    { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', label: 'W A S D' },
    { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', label: '↑ ← ↓ →' },
    { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', label: 'I J K L' },
    { up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', label: 'Numpad 8 4 5 6' },
  ];
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const state = { n: 0 };
  let grid, players, acc = 0, countdown = 3, wins;
  const setup = () => {
    grid = new Uint8Array(GW * GH);
    const starts = [[10, 10, 1], [GW - 11, GH - 11, 3], [GW - 11, 10, 2], [10, GH - 11, 0]];
    players = Array.from({ length: state.n }, (_, i) => ({ x: starts[i][0], y: starts[i][1], d: starts[i][2], nd: starts[i][2], alive: true }));
    countdown = 3; acc = 0;
  };
  return {
    help: 'P1: W A S D • P2: arrow keys • P3: I J K L • P4: Numpad 8 4 5 6. On a phone: tap the left or right side of your area to turn.',
    touch: [],
    update(dt) {
      if (!state.n) return;
      if (!players) { wins = Array(state.n).fill(0); setup(); }
      players.forEach((p, i) => {
        const c = CTRL[i];
        [c.up, c.right, c.down, c.left].forEach((k, d) => { if (api.pressed.has(k) && (d + 2) % 4 !== p.d) p.nd = d; });
      });
      for (const t of api.taps) {
        const i = region(api, state.n, t); if (i < 0 || !players[i]) continue;
        const cx = state.n === 2 ? (i ? W * .75 : W * .25) : (i % 2 ? W * .75 : W * .25);
        players[i].nd = (players[i].d + (t.x < cx ? 3 : 1)) % 4;
      }
      if (countdown > 0) { const before = Math.ceil(countdown); countdown -= dt; if (Math.ceil(countdown) !== before) countdown > 0 ? sfx.beep() : sfx.go(); return; }
      acc += dt;
      while (acc > 0.055) {
        acc -= 0.055;
        for (const [i, p] of players.entries()) {
          if (!p.alive) continue;
          p.d = p.nd; grid[p.y * GW + p.x] = i + 1;
          p.x += DIRS[p.d][0]; p.y += DIRS[p.d][1];
          if (p.x < 0 || p.y < 0 || p.x >= GW || p.y >= GH || grid[p.y * GW + p.x]) { p.alive = false; sfx.boom(); }
        }
        for (const a of players) for (const b of players) if (a !== b && a.alive && b.alive && a.x === b.x && a.y === b.y) a.alive = b.alive = false;
        const alive = players.filter((p) => p.alive);
        if (alive.length <= 1) {
          const w = alive.length ? players.indexOf(alive[0]) : -1;
          if (w >= 0) { wins[w]++; sfx.point(); }
          if (w >= 0 && wins[w] >= 3) return api.match(`${NAMES[w]} wins!`);
          setup(); return;
        }
      }
    },
    draw(ctx) {
      if (!state.n || !players) { pickPlayers(api, ctx, state, 'RANGOLI RACE'); return; }
      ctx.fillStyle = '#0d0221'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(34,211,238,.08)';
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (let i = 0; i < grid.length; i++) if (grid[i]) { ctx.fillStyle = COLORS[grid[i] - 1]; ctx.fillRect((i % GW) * S + 1, Math.floor(i / GW) * S + 1, S - 2, S - 2); }
      players.forEach((p, i) => { if (!p.alive) return; ctx.fillStyle = '#fff'; ctx.shadowColor = COLORS[i]; ctx.shadowBlur = 14; ctx.fillRect(p.x * S, p.y * S, S, S); ctx.shadowBlur = 0; });
      players.forEach((p, i) => text(ctx, `${NAMES[i]} ${'★'.repeat(wins[i])}`, 14 + i * 190, 24, 18, COLORS[i], '"Baloo 2"', 'left'));
      if (countdown > 0) {
        text(ctx, String(Math.ceil(countdown)), W / 2, H / 2, 64, '#fde68a', '"Press Start 2P", monospace');
        players.forEach((p, i) => text(ctx, CTRL[i].label, p.x * S + (p.x < GW / 2 ? 60 : -60), p.y * S + 30, 16, COLORS[i]));
        text(ctx, 'First to win 3 rounds is champion', W / 2, H / 2 + 50, 20);
      }
    },
  };
}

// ---------- Chai Pong (2 players) ----------
export function chaiPong(api) {
  const { W, H } = api;
  const a = { y: H / 2 - 45, s: 0 }, b = { y: H / 2 - 45, s: 0 }, PH = 90;
  let ball, wait = 1;
  const serve = (dir) => { ball = { x: W / 2, y: H / 2, vx: 340 * dir, vy: (Math.random() - .5) * 300 }; wait = 1; };
  serve(1);
  return {
    help: 'P1 (left): W / S • P2 (right): ↑ / ↓. On a phone, drag up and down on your side. First to 7 points.',
    touch: [],
    update(dt) {
      const k = api.keys;
      a.y += ((k.has('KeyS') ? 1 : 0) - (k.has('KeyW') ? 1 : 0)) * 420 * dt;
      b.y += ((k.has('ArrowDown') ? 1 : 0) - (k.has('ArrowUp') ? 1 : 0)) * 420 * dt;
      for (const p of api.pointers.values()) (p.x < W / 2 ? a : b).y = p.y - PH / 2;
      a.y = Math.max(0, Math.min(H - PH, a.y)); b.y = Math.max(0, Math.min(H - PH, b.y));
      if (wait > 0) { wait -= dt; return; }
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.y < 8 || ball.y > H - 8) { sfx.tap(); ball.vy *= -1; ball.y = Math.max(8, Math.min(H - 8, ball.y)); }
      const paddle = (p, x, dir) => {
        if (Math.abs(ball.x - x) < 14 && ball.y > p.y - 8 && ball.y < p.y + PH + 8 && Math.sign(ball.vx) === -dir) {
          const off = (ball.y - p.y - PH / 2) / (PH / 2);
          const sp = Math.min(900, Math.hypot(ball.vx, ball.vy) * 1.06);
          ball.vx = dir * sp * Math.cos(off * .9); ball.vy = sp * Math.sin(off * .9); sfx.ball();
        }
      };
      paddle(a, 34, 1); paddle(b, W - 34, -1);
      if (ball.x < -10) { b.s++; sfx.point(); serve(-1); }
      if (ball.x > W + 10) { a.s++; sfx.point(); serve(1); }
      if (a.s >= 7) api.match('Left wins!');
      if (b.s >= 7) api.match('Right wins!');
    },
    draw(ctx) {
      ctx.fillStyle = '#2b8a3e'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([12, 12]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = COLORS[0]; ctx.fillRect(20, a.y, 14, PH);
      ctx.fillStyle = COLORS[1]; ctx.fillRect(W - 34, b.y, 14, PH);
      ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.arc(ball.x, ball.y, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#b08433'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(ball.x - 4 + (i % 2) * 7, ball.y - 3 + (i > 1) * 6, 1.4, 0, 7); ctx.fill(); }
      text(ctx, `${a.s}`, W / 2 - 60, 60, 36, '#fff', '"Press Start 2P", monospace');
      text(ctx, `${b.s}`, W / 2 + 60, 60, 36, '#fff', '"Press Start 2P", monospace');
    },
  };
}

// ---------- Reflex Battle (2-4 players) ----------
export function reflexBattle(api) {
  const { W, H } = api;
  const KEYS = ['KeyA', 'KeyL', 'KeyB', 'KeyP'], LABEL = ['A', 'L', 'B', 'P'];
  const state = { n: 0 };
  let pts, phase = 'wait', timer, msg = '', go = 0;
  const next = () => { phase = 'wait'; timer = 1.5 + Math.random() * 3; };
  return {
    help: 'Each player has one key: P1 = A, P2 = L, P3 = B, P4 = P. On a phone, tap your area. Pressing before green costs 1 point. First to 5 points.',
    touch: [],
    update(dt) {
      if (!state.n) return;
      if (!pts) { pts = Array(state.n).fill(0); next(); }
      const hits = [];
      for (let i = 0; i < state.n; i++) if (api.pressed.has(KEYS[i])) hits.push(i);
      for (const t of api.taps) { const i = region(api, state.n, t); if (i >= 0) hits.push(i); }
      if (phase === 'wait') {
        timer -= dt;
        for (const i of hits) { sfx.bad(); pts[i] = Math.max(0, pts[i] - 1); msg = `${NAMES[i]} pressed too early! -1`; }
        if (timer <= 0) { phase = 'go'; go = performance.now(); msg = ''; sfx.go(); }
      } else if (phase === 'go') {
        if (hits.length) {
          const i = hits[0]; pts[i]++; sfx.point(); msg = `${NAMES[i]}! ${Math.round(performance.now() - go)} ms`;
          if (pts[i] >= 5) return api.match(`${NAMES[i]} is the fastest!`);
          phase = 'show'; timer = 1.4;
        }
      } else { timer -= dt; if (timer <= 0) next(); }
    },
    draw(ctx) {
      if (!state.n || !pts) { pickPlayers(api, ctx, state, 'REFLEX BATTLE'); return; }
      ctx.fillStyle = phase === 'go' ? '#2f9e44' : phase === 'wait' ? '#c92a2a' : '#1a0b3a'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < state.n; i++) {
        let x, y, w, h;
        if (state.n === 2) { w = W / 2; h = H; x = i * w; y = 0; } else { w = W / 2; h = H / 2; x = (i % 2) * w; y = Math.floor(i / 2) * h; }
        ctx.strokeStyle = COLORS[i]; ctx.lineWidth = 6; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
        text(ctx, `${NAMES[i]} [${LABEL[i]}]`, x + w / 2, y + 44, 22, COLORS[i]);
        text(ctx, '●'.repeat(pts[i]) + '○'.repeat(5 - pts[i]), x + w / 2, y + 80, 26, '#fff');
      }
      text(ctx, phase === 'go' ? 'PRESS NOW!' : phase === 'wait' ? 'WAIT...' : '', W / 2, H / 2 + 14, 44, '#fff', '"Yatra One"');
      if (msg) text(ctx, msg, W / 2, H / 2 + 60, 22, '#fde68a');
    },
  };
}

// ---------- Rassa Kassi (2 player tug of war) ----------
export function rassaKassi(api) {
  const { W, H } = api;
  let pos = 0, t = 0, cd = 3;
  return {
    help: 'P1 (left) mashes A, P2 (right) mashes L. On a phone, tap fast on your side.',
    touch: [],
    update(dt) {
      if (cd > 0) { const before = Math.ceil(cd); cd -= dt; if (Math.ceil(cd) !== before) cd > 0 ? sfx.beep() : sfx.go(); return; }
      t += dt;
      let l = api.pressed.has('KeyA') ? 1 : 0, r = api.pressed.has('KeyL') ? 1 : 0;
      for (const tp of api.taps) tp.x < W / 2 ? l++ : r++;
      pos += (r - l) * 0.035; if (l || r) sfx.step();
      if (pos <= -1) api.match('Left team wins!');
      if (pos >= 1) api.match('Right team wins!');
    },
    draw(ctx) {
      ctx.fillStyle = '#ffd8a8'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#e8590c'; ctx.fillRect(0, H - 90, W, 90);
      ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 3, H - 160, 6, 160);
      const off = pos * (W / 2 - 120);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(60 + off, H - 150); ctx.lineTo(W - 60 + off, H - 150); ctx.stroke();
      ctx.fillStyle = '#e03131'; ctx.fillRect(W / 2 - 6 + off, H - 175, 12, 50);
      const guy = (x, col, dir) => {
        const lean = Math.sin(t * 20) * 3;
        ctx.fillStyle = col; ctx.fillRect(x - 14 + lean * dir, H - 180, 28, 60);
        ctx.fillStyle = '#c68642'; ctx.beginPath(); ctx.arc(x + lean * dir - dir * 6, H - 196, 15, 0, 7); ctx.fill();
        ctx.fillStyle = '#343a40'; ctx.fillRect(x - 14, H - 120, 10, 30); ctx.fillRect(x + 4, H - 120, 10, 30);
      };
      guy(90 + off, COLORS[0], -1); guy(150 + off, COLORS[0], -1);
      guy(W - 150 + off, COLORS[1], 1); guy(W - 90 + off, COLORS[1], 1);
      text(ctx, 'A A A A', 120, 60, 28, COLORS[0], '"Press Start 2P", monospace');
      text(ctx, 'L L L L', W - 120, 60, 28, COLORS[1], '"Press Start 2P", monospace');
      if (cd > 0) text(ctx, String(Math.ceil(cd)), W / 2, 160, 64, '#5a2a0c', '"Press Start 2P", monospace');
      else text(ctx, 'PULL!', W / 2, 160, 48, '#5a2a0c', '"Yatra One"');
    },
  };
}

// ---------- Kaata Zero (tic tac toe, 2 players) ----------
export function kaataZero(api) {
  const { W, H } = api, S = 120, X0 = W / 2 - S * 1.5, Y0 = 50;
  let b = Array(9).fill(''), turn = 'X', score = { X: 0, O: 0 }, line = null, pause = 0, first = 'X';
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const play = (i) => {
    if (b[i] || line || pause > 0) return;
    b[i] = turn; sfx.tap();
    for (const l of LINES) if (l.every((j) => b[j] === turn)) { line = l; score[turn]++; pause = 1.4; sfx.point(); return; }
    if (b.every(Boolean)) { pause = 1.2; line = []; return; }
    turn = turn === 'X' ? 'O' : 'X';
  };
  return {
    help: 'Take turns clicking or tapping a square, or press 1 to 9. First to win 3 rounds wins.',
    touch: [],
    update(dt) {
      for (let n = 1; n <= 9; n++) if (api.pressed.has('Digit' + n) || api.pressed.has('Numpad' + n)) play(n - 1);
      for (const t of api.taps) { const c = Math.floor((t.x - X0) / S), r = Math.floor((t.y - Y0) / S); if (c >= 0 && c < 3 && r >= 0 && r < 3) play(r * 3 + c); }
      if (pause > 0) {
        pause -= dt;
        if (pause <= 0) {
          if (score.X >= 3) return api.match('X wins!');
          if (score.O >= 3) return api.match('O wins!');
          b = Array(9).fill(''); line = null; first = first === 'X' ? 'O' : 'X'; turn = first;
        }
      }
    },
    draw(ctx) {
      ctx.fillStyle = '#fff4e0'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#5a2a0c'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X0 + i * S, Y0 + 10); ctx.lineTo(X0 + i * S, Y0 + 3 * S - 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X0 + 10, Y0 + i * S); ctx.lineTo(X0 + 3 * S - 10, Y0 + i * S); ctx.stroke(); }
      b.forEach((v, i) => {
        const cx = X0 + (i % 3) * S + S / 2, cy = Y0 + Math.floor(i / 3) * S + S / 2;
        ctx.lineWidth = 10;
        if (v === 'X') { ctx.strokeStyle = '#d9480f'; ctx.beginPath(); ctx.moveTo(cx - 32, cy - 32); ctx.lineTo(cx + 32, cy + 32); ctx.moveTo(cx + 32, cy - 32); ctx.lineTo(cx - 32, cy + 32); ctx.stroke(); }
        if (v === 'O') { ctx.strokeStyle = '#1971c2'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.stroke(); }
      });
      if (line && line.length) { const p = (j) => [X0 + (j % 3) * S + S / 2, Y0 + Math.floor(j / 3) * S + S / 2]; ctx.strokeStyle = '#2f9e44'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(...p(line[0])); ctx.lineTo(...p(line[2])); ctx.stroke(); }
      text(ctx, `X: ${score.X}`, 120, 120, 28, '#d9480f');
      text(ctx, `O: ${score.O}`, W - 120, 120, 28, '#1971c2');
      text(ctx, line ? (line.length ? 'Point!' : 'Draw!') : `Turn: ${turn === 'X' ? 'X' : 'O'}`, W / 2, H - 14, 24, '#5a2a0c');
    },
  };
}
