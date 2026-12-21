import { sfx } from '../sfx.js';
// Classic table games: chess, ludo, pool, a colour-match card game, snake, memory, four in a row.
const COLORS = ['#f72585', '#22d3ee', '#fde047', '#4ade80'];
const NAMES = ['Pink', 'Blue', 'Yellow', 'Green'];
function text(ctx, s, x, y, size = 22, col = '#fff', font = '"Baloo 2", sans-serif', align = 'center') {
  ctx.fillStyle = col; ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.textAlign = 'left';
}
function button(ctx, b, label, col = '#22d3ee') {
  ctx.fillStyle = col; ctx.fillRect(b.x, b.y, b.w, b.h);
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 8, 20, '#0d0221');
}
const inside = (t, b) => t.x > b.x && t.x < b.x + b.w && t.y > b.y && t.y < b.y + b.h;
function picker(api, ctx, state, title, opts, question) {
  const { W, H } = api;
  ctx.fillStyle = '#0d0221'; ctx.fillRect(0, 0, W, H);
  text(ctx, title, W / 2, 110, 24, '#fde68a', '"Press Start 2P", monospace');
  text(ctx, question, W / 2, 165, 24);
  const bw = 150, gap = 20, x0 = W / 2 - (opts.length * bw + (opts.length - 1) * gap) / 2;
  opts.forEach((o, i) => {
    const b = { x: x0 + i * (bw + gap), y: 210, w: bw, h: 100 };
    ctx.fillStyle = COLORS[i % 4]; ctx.fillRect(b.x, b.y, b.w, b.h);
    text(ctx, o.label, b.x + b.w / 2, b.y + 62, 30, '#0d0221', '"Press Start 2P", monospace');
    for (const t of api.taps) if (inside(t, b)) { state.pick = o.value; sfx.select(); }
    if (api.pressed.has('Digit' + o.key)) state.pick = o.value;
  });
  return state.pick;
}

// ---------- Chess (2 players, one device) ----------
export function chess(api) {
  const { W, H } = api, S = 52, X0 = 30, Y0 = 17;
  const G = { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' };
  const init = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
  let board = [];
  for (const row of init.split('/')) { const r = []; for (const c of row) { if (/\d/.test(c)) for (let i = 0; i < +c; i++) r.push(null); else r.push(c); } board.push(r); }
  let turn = 'w', sel = null, moves = [], last = null, msg = '', over = false, moved = {};
  const col = (p) => (p ? (p === p.toUpperCase() ? 'w' : 'b') : null);
  const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  function raw(bd, r, c, castle = true) {
    const p = bd[r][c], me = col(p), t = p.toLowerCase(), out = [];
    const add = (rr, cc) => { if (on(rr, cc) && col(bd[rr][cc]) !== me) out.push([rr, cc]); };
    const slide = (dirs) => { for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (on(rr, cc)) { if (bd[rr][cc]) { if (col(bd[rr][cc]) !== me) out.push([rr, cc]); break; } out.push([rr, cc]); rr += dr; cc += dc; } } };
    if (t === 'p') {
      const d = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1;
      if (on(r + d, c) && !bd[r + d][c]) { out.push([r + d, c]); if (r === start && !bd[r + 2 * d][c]) out.push([r + 2 * d, c]); }
      for (const dc of [-1, 1]) if (on(r + d, c + dc) && bd[r + d][c + dc] && col(bd[r + d][c + dc]) !== me) out.push([r + d, c + dc]);
    }
    if (t === 'n') for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(r + dr, c + dc);
    if (t === 'b' || t === 'q') slide([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    if (t === 'r' || t === 'q') slide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    if (t === 'k') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) add(r + dr, c + dc);
      if (castle && !moved[`${r},${c}`] && !inCheck(bd, me)) {
        if (bd[r][7] && bd[r][7].toLowerCase() === 'r' && !moved[`${r},7`] && !bd[r][5] && !bd[r][6] && !attacked(bd, r, 5, me)) out.push([r, 6]);
        if (bd[r][0] && bd[r][0].toLowerCase() === 'r' && !moved[`${r},0`] && !bd[r][1] && !bd[r][2] && !bd[r][3] && !attacked(bd, r, 3, me)) out.push([r, 2]);
      }
    }
    return out;
  }
  function attacked(bd, r, c, me) {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (bd[i][j] && col(bd[i][j]) !== me && raw(bd, i, j, false).some(([a, b]) => a === r && b === c)) return true;
    return false;
  }
  function inCheck(bd, me) {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (bd[i][j] && bd[i][j].toLowerCase() === 'k' && col(bd[i][j]) === me) return attacked(bd, i, j, me);
    return false;
  }
  const apply = (bd, r, c, rr, cc) => {
    const nb = bd.map((x) => x.slice()); const p = nb[r][c];
    nb[rr][cc] = p; nb[r][c] = null;
    if (p.toLowerCase() === 'k' && Math.abs(cc - c) === 2) { const rc = cc === 6 ? 7 : 0, nc = cc === 6 ? 5 : 3; nb[r][nc] = nb[r][rc]; nb[r][rc] = null; }
    if (p.toLowerCase() === 'p' && (rr === 0 || rr === 7)) nb[rr][cc] = col(p) === 'w' ? 'Q' : 'q';
    return nb;
  };
  const legal = (r, c) => raw(board, r, c).filter(([rr, cc]) => !inCheck(apply(board, r, c, rr, cc), col(board[r][c])));
  const anyLegal = (me) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (col(board[i][j]) === me && legal(i, j).length) return true; return false; };
  return {
    help: 'Two players on one device. Tap a piece, then tap a highlighted square. Pawns promote to a queen automatically. Castling is supported.',
    touch: [],
    update() {
      for (const t of api.taps) {
        const c = Math.floor((t.x - X0) / S), r = Math.floor((t.y - Y0) / S);
        if (!on(r, c) || over) continue;
        if (sel && moves.some(([a, b]) => a === r && b === c)) {
          const capt = !!board[r][c]; board = apply(board, sel[0], sel[1], r, c); moved[`${sel[0]},${sel[1]}`] = true; moved[`${r},${c}`] = true;
          last = [sel, [r, c]]; sel = null; moves = [];
          turn = turn === 'w' ? 'b' : 'w';
          const chk = inCheck(board, turn);
          if (!anyLegal(turn)) { over = true; return chk ? api.match(`${turn === 'w' ? 'Black' : 'White'} wins!`) : api.match('Stalemate!'); }
          msg = chk ? 'Check!' : ''; chk ? sfx.check() : capt ? sfx.capture() : sfx.move();
        } else if (col(board[r][c]) === turn) { sel = [r, c]; moves = legal(r, c); sfx.select(); }
        else { sel = null; moves = []; }
      }
    },
    draw(ctx) {
      ctx.fillStyle = '#2b1a10'; ctx.fillRect(0, 0, W, H);
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        ctx.fillStyle = (r + c) % 2 ? '#b5651d' : '#f3d9b1';
        if (last && ((last[0][0] === r && last[0][1] === c) || (last[1][0] === r && last[1][1] === c))) ctx.fillStyle = (r + c) % 2 ? '#c9a227' : '#ede07a';
        if (sel && sel[0] === r && sel[1] === c) ctx.fillStyle = '#74c0fc';
        ctx.fillRect(X0 + c * S, Y0 + r * S, S, S);
        const p = board[r][c];
        if (p) {
          ctx.font = `${S - 8}px serif`; ctx.textAlign = 'center';
          ctx.fillStyle = col(p) === 'w' ? '#fff' : '#111'; ctx.strokeStyle = col(p) === 'w' ? '#111' : '#fff'; ctx.lineWidth = 1.2;
          ctx.fillText(G[p.toLowerCase()], X0 + c * S + S / 2, Y0 + r * S + S - 10); ctx.strokeText(G[p.toLowerCase()], X0 + c * S + S / 2, Y0 + r * S + S - 10);
          ctx.textAlign = 'left';
        }
      }
      ctx.fillStyle = 'rgba(47,158,68,.7)';
      for (const [r, c] of moves) { ctx.beginPath(); ctx.arc(X0 + c * S + S / 2, Y0 + r * S + S / 2, board[r][c] ? S / 2 - 3 : 9, 0, 7); board[r][c] ? (ctx.lineWidth = 4, ctx.strokeStyle = 'rgba(47,158,68,.9)', ctx.stroke()) : ctx.fill(); }
      text(ctx, 'CHESS', 620, 80, 22, '#fde68a', '"Press Start 2P", monospace');
      text(ctx, `${turn === 'w' ? 'White' : 'Black'} to move`, 620, 150, 28, turn === 'w' ? '#fff' : '#adb5bd');
      if (msg) text(ctx, msg, 620, 200, 34, '#ff6b6b');
    },
  };
}

// ---------- Ludo (2-4 players) ----------
export function ludo(api) {
  const { W, H } = api, S = 30, X0 = 20, Y0 = 0;
  // Standard 15x15 cross board. Main track of 52 cells, clockwise, starting at Pink's start.
  const track = [];
  const push = (r, c) => track.push([r, c]);
  for (let c = 1; c <= 5; c++) push(6, c);
  for (let r = 5; r >= 0; r--) push(r, 6);
  push(0, 7);
  for (let r = 0; r <= 5; r++) push(r, 8);
  for (let c = 9; c <= 14; c++) push(6, c);
  push(7, 14);
  for (let c = 14; c >= 9; c--) push(8, c);
  for (let r = 9; r <= 14; r++) push(r, 8);
  push(14, 7);
  for (let r = 14; r >= 9; r--) push(r, 6);
  for (let c = 5; c >= 0; c--) push(8, c);
  push(7, 0);
  push(6, 0);
  // track length 52; player start offsets: 0 (top-left/Pink), 13, 26, 39
  const homeLane = [
    [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
    [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
    [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
    [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]],
  ];
  const yards = [[0, 0], [0, 9], [9, 9], [9, 0]];
  const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
  const order = [0, 1, 2, 3];
  const state = { pick: 0 };
  let n = 0, players, cur = 0, dice = 0, rolled = false, msg = 'Tap ROLL or press Space', anim = 0, hop = null;
  const rollBtn = { x: 520, y: 330, w: 220, h: 70 };
  const setup = () => {
    const seats = n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3];
    players = seats.map((s) => ({ seat: s, tokens: [-1, -1, -1, -1] })); // -1 yard, 0..50 track steps, 51..55 home lane, 56 done
    cur = 0;
  };
  const cellOf = (pl, i) => {
    const s = pl.tokens[i];
    if (s < 0) { const [yr, yc] = yards[pl.seat]; return [yr + 2 + (i >> 1), yc + 2 + (i & 1)]; }
    if (s <= 50) return track[(s + pl.seat * 13) % 52];
    if (s <= 55) return homeLane[pl.seat][s - 51];
    return [7, 7];
  };
  const canMove = (pl, i) => { const s = pl.tokens[i]; if (s < 0) return dice === 6; return s + dice <= 56 && s < 56; };
  const next = () => { rolled = false; if (dice !== 6) cur = (cur + 1) % players.length; msg = `${NAMES[players[cur].seat]}'s turn`; };
  const move = (i) => {
    const pl = players[cur];
    if (pl.tokens[i] < 0) { pl.tokens[i] = 0; sfx.move(); finish(i); } else hop = { i, left: dice, t: 0 };
  };
  const finish = (i) => {
    const pl = players[cur];
    const s = pl.tokens[i];
    if (s === 56) sfx.home();
    if (s <= 50) {
      const abs = (s + pl.seat * 13) % 52;
      if (!SAFE.includes(abs)) for (const o of players) if (o !== pl) o.tokens.forEach((t, j) => { if (t >= 0 && t <= 50 && (t + o.seat * 13) % 52 === abs) { o.tokens[j] = -1; msg = `${NAMES[pl.seat]} captured ${NAMES[o.seat]}!`; sfx.capture(); } });
    }
    if (pl.tokens.every((t) => t === 56)) return api.match(`${NAMES[pl.seat]} wins!`);
    next();
  };
  return {
    help: 'Roll the dice with Space or the ROLL button. You need a 6 to bring a token out. Tap a token to move it. Landing on a rival sends it home, except on star squares. A 6 gives another turn.',
    touch: [],
    update(dt) {
      if (!n) { n = state.pick; if (n) setup(); return; }
      anim = Math.max(0, anim - dt);
      const pl = players[cur];
      if (hop) { hop.t -= dt; if (hop.t <= 0) { pl.tokens[hop.i]++; sfx.step(); hop.left--; hop.t = 0.14; if (!hop.left) { const i = hop.i; hop = null; finish(i); } } return; }
      if (!rolled && (api.pressed.has('Space') || api.taps.some((t) => inside(t, rollBtn)))) {
        dice = 1 + Math.floor(Math.random() * 6); rolled = true; anim = .4; sfx.dice(); if (dice === 6) setTimeout(sfx.six, 480);
        const movable = pl.tokens.map((_, i) => i).filter((i) => canMove(pl, i)); const rolledNow = dice;
        if (!movable.length) { msg = `${NAMES[pl.seat]} rolled ${dice}, no move`; setTimeout(() => { if (rolled) { dice = 0; next(); } }, 700); }
        else if (movable.length === 1 || new Set(movable.map((i) => pl.tokens[i])).size === 1) setTimeout(() => { if (rolled && dice === rolledNow && !hop) move(movable[0]); }, 650);
        else msg = 'Tap a token to move';
        return;
      }
      if (rolled) for (const t of api.taps) {
        const c = Math.floor((t.x - X0) / S), r = Math.floor((t.y - Y0) / S);
        const i = pl.tokens.findIndex((_, k) => { const [rr, cc] = cellOf(pl, k); return rr === r && cc === c && canMove(pl, k); });
        if (i >= 0 && !hop) { move(i); break; }
      }
    },
    draw(ctx) {
      if (!n) { picker(api, ctx, state, 'LUDO', [{ label: '2', value: 2, key: 2 }, { label: '3', value: 3, key: 3 }, { label: '4', value: 4, key: 4 }], 'How many players? Press or tap 2, 3 or 4'); return; }
      ctx.fillStyle = '#1b0f08'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.fillRect(X0, Y0, S * 15, S * 15);
      const yardCol = ['#f72585', '#22d3ee', '#fde047', '#4ade80'];
      yards.forEach(([r, c], i) => { ctx.fillStyle = yardCol[i]; ctx.fillRect(X0 + c * S, Y0 + r * S, S * 6, S * 6); ctx.fillStyle = '#fff'; ctx.fillRect(X0 + c * S + S, Y0 + r * S + S, S * 4, S * 4); });
      ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1;
      track.forEach(([r, c], i) => { ctx.fillStyle = SAFE.includes(i) ? '#ffe8cc' : '#fff'; if (i % 13 === 0) ctx.fillStyle = yardCol[i / 13]; ctx.fillRect(X0 + c * S, Y0 + r * S, S, S); ctx.strokeRect(X0 + c * S, Y0 + r * S, S, S); if (SAFE.includes(i) && i % 13) text(ctx, '★', X0 + c * S + S / 2, Y0 + r * S + S - 8, 18, '#e8590c'); });
      homeLane.forEach((lane, i) => lane.slice(0, 5).forEach(([r, c]) => { ctx.fillStyle = yardCol[i]; ctx.fillRect(X0 + c * S, Y0 + r * S, S, S); ctx.strokeRect(X0 + c * S, Y0 + r * S, S, S); }));
      ctx.fillStyle = '#5a2a0c'; ctx.fillRect(X0 + 6 * S, Y0 + 6 * S, S * 3, S * 3);
      text(ctx, 'HOME', X0 + 7.5 * S, Y0 + 7.5 * S + 6, 16, '#fff');
      for (const [pi, pl] of players.entries()) pl.tokens.forEach((t, i) => {
        if (t === 56) return;
        const [r, c] = cellOf(pl, i), stackOff = (i - 1.5) * 3;
        const glow = pi === cur && rolled && canMove(pl, i);
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(X0 + c * S + S / 2 + stackOff, Y0 + r * S + S / 2, 11, 0, 7); ctx.fill();
        ctx.fillStyle = yardCol[pl.seat]; ctx.beginPath(); ctx.arc(X0 + c * S + S / 2 + stackOff, Y0 + r * S + S / 2, 9, 0, 7); ctx.fill();
        if (glow) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X0 + c * S + S / 2 + stackOff, Y0 + r * S + S / 2, 13 + Math.sin(performance.now() / 120) * 2, 0, 7); ctx.stroke(); }
      });
      const pl = players[cur];
      text(ctx, 'LUDO', 630, 50, 22, '#fde68a', '"Press Start 2P", monospace');
      text(ctx, `${NAMES[pl.seat]}'s turn`, 630, 100, 30, yardCol[pl.seat]);
      players.forEach((p, i) => text(ctx, `${NAMES[p.seat]}: ${p.tokens.filter((t) => t === 56).length}/4 home`, 630, 140 + i * 28, 18, yardCol[p.seat]));
      ctx.fillStyle = '#fff'; ctx.fillRect(585, 240, 80, 80);
      const face = anim > 0 ? 1 + Math.floor(Math.random() * 6) : dice;
      const pips = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] }[face] || [];
      ctx.fillStyle = '#111'; for (const [a, b] of pips) { ctx.beginPath(); ctx.arc(600 + b * 25, 255 + a * 25, 7, 0, 7); ctx.fill(); }
      button(ctx, rollBtn, rolled ? msg.slice(0, 22) : 'ROLL 🎲', rolled ? '#868e96' : yardCol[pl.seat]);
      if (!rolled) text(ctx, msg, 630, 430, 18, '#fff');
    },
  };
}

// ---------- Pool (2 players, top-down) ----------
export function pool(api) {
  const { W, H } = api, L = 50, T = 40, R = W - 50, B = H - 40, r = 10;
  const pockets = [[L, T], [W / 2, T - 4], [R, T], [L, B], [W / 2, B + 4], [R, B]];
  const cols = ['#ffd43b', '#1c7ed6', '#e03131', '#7048e8', '#f76707', '#2f9e44', '#862e9c', '#111', '#fab005', '#1971c2', '#c92a2a', '#5f3dc4', '#e8590c', '#2b8a3e', '#a61e4d'];
  let balls = [{ x: 220, y: H / 2, vx: 0, vy: 0, c: '#fff', cue: true }];
  let k = 0;
  for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) balls.push({ x: 560 + row * 18, y: H / 2 + (i - row / 2) * 21, vx: 0, vy: 0, c: cols[k], n: ++k });
  const score = [0, 0]; let turn = 0, aim = null, moving = false, potted = false, msg = 'Drag back from the white ball to aim, release to shoot';
  return {
    help: 'Two players take turns. Drag away from the white ball (mouse or finger) and release to shoot. Pot a ball to score a point and keep your turn. Potting the white gives your rival a point. Most balls wins.',
    touch: [],
    update(dt) {
      const cue = balls.find((b) => b.cue);
      if (!moving) {
        const p = [...api.pointers.values()][0];
        if (p && !aim && Math.hypot(p.x - cue.x, p.y - cue.y) < 60) aim = { x: p.x, y: p.y };
        if (aim && p) aim = { x: p.x, y: p.y };
        if (aim && !p) {
          const dx = cue.x - aim.x, dy = cue.y - aim.y, pw = Math.min(160, Math.hypot(dx, dy));
          if (pw > 8) { sfx.cue(); const a = Math.atan2(dy, dx); cue.vx = Math.cos(a) * pw * 9; cue.vy = Math.sin(a) * pw * 9; moving = true; potted = false; }
          aim = null;
        }
        return;
      }
      for (let s = 0; s < 6; s++) {
        for (const b of balls) {
          b.x += b.vx * dt / 6; b.y += b.vy * dt / 6;
          const f = Math.pow(0.4, dt / 6); b.vx *= f; b.vy *= f;
          if (b.x < L + r) { b.x = L + r; b.vx *= -.9; } if (b.x > R - r) { b.x = R - r; b.vx *= -.9; }
          if (b.y < T + r) { b.y = T + r; b.vy *= -.9; } if (b.y > B - r) { b.y = B - r; b.vy *= -.9; }
        }
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < r * 2) { const nx = dx / d, ny = dy / d, p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; if (p > 40) sfx.ball(); } const o = (r * 2 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; }
        }
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          if (pockets.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < 18)) {
            if (b.cue) { sfx.bad(); b.x = 220; b.y = H / 2; b.vx = b.vy = 0; score[1 - turn]++; msg = 'Foul! White potted'; potted = 'foul'; }
            else { sfx.pocket(); balls.splice(i, 1); score[turn]++; if (potted !== 'foul') potted = true; }
          }
        }
      }
      if (balls.every((b) => Math.hypot(b.vx, b.vy) < 6)) {
        balls.forEach((b) => (b.vx = b.vy = 0)); moving = false;
        if (balls.length === 1) return api.match(score[0] === score[1] ? 'Draw!' : `Player ${score[0] > score[1] ? 1 : 2} wins!`);
        if (potted !== true) turn = 1 - turn;
        msg = potted === true ? 'Nice shot! Go again' : potted === 'foul' ? 'Foul! Turn passes' : 'Turn passes';
      }
    },
    draw(ctx) {
      ctx.fillStyle = '#3b1d0e'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#6b3410'; ctx.fillRect(L - 26, T - 26, R - L + 52, B - T + 52);
      ctx.fillStyle = '#1b7a3a'; ctx.fillRect(L, T, R - L, B - T);
      ctx.fillStyle = '#000'; for (const [x, y] of pockets) { ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); }
      const cue = balls.find((b) => b.cue);
      if (aim) {
        const dx = cue.x - aim.x, dy = cue.y - aim.y, a = Math.atan2(dy, dx), pw = Math.min(160, Math.hypot(dx, dy));
        ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cue.x, cue.y); ctx.lineTo(cue.x + Math.cos(a) * 300, cue.y + Math.sin(a) * 300); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cue.x - Math.cos(a) * (14 + pw * .6), cue.y - Math.sin(a) * (14 + pw * .6)); ctx.lineTo(cue.x - Math.cos(a) * (250 + pw * .6), cue.y - Math.sin(a) * (250 + pw * .6)); ctx.stroke();
      }
      for (const b of balls) {
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(b.x + 3, b.y + 3, r, 0, 7); ctx.fill();
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.fill();
        if (b.n) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill(); text(ctx, String(b.n), b.x, b.y + 3, 8, '#000', 'sans-serif'); }
      }
      text(ctx, `P1: ${score[0]}`, 120, 28, 20, turn === 0 ? '#fde047' : '#adb5bd');
      text(ctx, `P2: ${score[1]}`, W - 120, 28, 20, turn === 1 ? '#fde047' : '#adb5bd');
      text(ctx, moving ? '' : `Player ${turn + 1}: ${msg}`, W / 2, H - 10, 18, '#fff');
    },
  };
}

// ---------- Match Masala: colour-and-number card game vs computer ----------
export function matchMasala(api) {
  const { W, H } = api;
  const SUITS = [{ c: '#d9480f', n: 'Red' }, { c: '#2f9e44', n: 'Green' }, { c: '#1971c2', n: 'Blue' }, { c: '#f59f00', n: 'Yellow' }];
  const state = { pick: 0 };
  let deck = [], hands = [], pile = [], cur = 0, dir = 1, wildColour = null, timer = 0, msg = '', bots = 0, choosing = false;
  const make = () => {
    const d = [];
    for (let s = 0; s < 4; s++) { for (let v = 0; v <= 9; v++) { d.push({ s, v: String(v) }); if (v) d.push({ s, v: String(v) }); } for (const v of ['skip', 'flip', '+2']) d.push({ s, v }, { s, v }); }
    for (let i = 0; i < 4; i++) d.push({ s: -1, v: 'any' }, { s: -1, v: '+4' });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  };
  const draw1 = () => { if (!deck.length) { const top = pile.pop(); deck = pile.sort(() => Math.random() - .5); pile = [top]; } return deck.pop(); };
  const top = () => pile[pile.length - 1];
  const fits = (c) => c.s === -1 || c.s === (top().s === -1 ? wildColour : top().s) || c.v === top().v;
  const setup = () => {
    deck = make(); hands = Array.from({ length: bots + 1 }, () => Array.from({ length: 7 }, draw1));
    let first; do { first = draw1(); if (first.s === -1) deck.unshift(first); } while (first.s === -1);
    pile = [first]; cur = 0; dir = 1; msg = 'Your turn: tap a matching card, or the deck to draw';
  };
  const nextP = (steps = 1) => (cur = (cur + dir * steps + hands.length * 4) % hands.length);
  const play = (p, i, colour) => {
    const c = hands[p].splice(i, 1)[0]; pile.push(c); sfx.card(); if (c.v === '+2' || c.v === '+4' || c.v === 'skip') setTimeout(sfx.bad, 150); if (hands[p].length === 1) setTimeout(sfx.six, 250); wildColour = c.s === -1 ? colour : null;
    if (!hands[p].length) return api.match(p === 0 ? 'You win!' : `Bot ${p} wins!`), true;
    let skip = 1;
    if (c.v === 'skip') skip = 2;
    if (c.v === 'flip') { dir *= -1; if (hands.length === 2) skip = 2; }
    if (c.v === '+2' || c.v === '+4') { const t = (cur + dir + hands.length) % hands.length; for (let k = 0; k < (c.v === '+2' ? 2 : 4); k++) hands[t].push(draw1()); skip = 2; }
    nextP(skip); timer = .9;
    msg = cur === 0 ? 'Your turn' : `Bot ${cur} is thinking...`;
  };
  const cardRect = (i, n) => { const w = 56, gap = Math.min(64, (W - 120) / Math.max(1, n)); return { x: W / 2 - (gap * (n - 1) + w) / 2 + i * gap, y: H - 112, w, h: 86 }; };
  const deckRect = { x: W / 2 - 110, y: 170, w: 70, h: 100 };
  const colourBtns = SUITS.map((s, i) => ({ x: W / 2 - 170 + i * 90, y: 200, w: 80, h: 60 }));
  function cardDraw(ctx, c, b, hidden) {
    ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
    if (hidden) { ctx.fillStyle = '#5a2a0c'; ctx.fillRect(b.x, b.y, b.w, b.h); text(ctx, 'बैठक', b.x + b.w / 2, b.y + b.h / 2 + 6, 16, '#ffd8a8', '"Yatra One"'); return; }
    if (c.s === -1) { SUITS.forEach((s, i) => { ctx.fillStyle = s.c; ctx.fillRect(b.x + (i % 2) * b.w / 2, b.y + (i >> 1) * b.h / 2, b.w / 2, b.h / 2); }); }
    else { ctx.fillStyle = SUITS[c.s].c; ctx.fillRect(b.x, b.y, b.w, b.h); }
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w * .36, b.h * .3, -.5, 0, 7); ctx.fill();
    const label = { skip: '⦸', flip: '⇄', any: '★' }[c.v] || c.v;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 8, c.v.length > 2 ? 16 : 24, '#1b0f08', '"Baloo 2"');
  }
  return {
    help: 'Match the colour or the value of the top card. ⦸ skips the next player, ⇄ flips direction, +2 and +4 make the next player draw. ★ and +4 let you choose a colour. First to empty their hand wins.',
    touch: [],
    update(dt) {
      if (!bots) { bots = state.pick; if (bots) setup(); return; }
      if (cur === 0) {
        for (const t of api.taps) {
          if (choosing !== false) { const k = colourBtns.findIndex((b) => inside(t, b)); if (k >= 0) { const i = choosing; choosing = false; if (play(0, i, k)) return; } continue; }
          if (inside(t, deckRect)) { sfx.flip(); const c = draw1(); hands[0].push(c); if (!fits(c)) { nextP(); timer = .9; msg = `Bot ${cur} is thinking...`; } else msg = 'You can play the card you drew'; return; }
          for (let i = hands[0].length - 1; i >= 0; i--) if (inside(t, cardRect(i, hands[0].length)) && fits(hands[0][i])) { if (hands[0][i].s === -1) { choosing = i; sfx.select(); } else if (play(0, i)) return; break; }
        }
        return;
      }
      timer -= dt; if (timer > 0) return;
      const h = hands[cur];
      let i = h.findIndex((c) => c.s !== -1 && fits(c)); if (i < 0) i = h.findIndex(fits);
      if (i < 0) { sfx.flip(); h.push(draw1()); nextP(); timer = .7; msg = cur === 0 ? 'Your turn' : `Bot ${cur} is thinking...`; return; }
      const counts = [0, 0, 0, 0]; h.forEach((c) => c.s >= 0 && counts[c.s]++);
      play(cur, i, counts.indexOf(Math.max(...counts)));
    },
    draw(ctx) {
      if (!bots) { picker(api, ctx, state, 'MATCH MASALA', [{ label: '1', value: 1, key: 1 }, { label: '2', value: 2, key: 2 }, { label: '3', value: 3, key: 3 }], 'How many computer players? Press or tap 1, 2 or 3'); return; }
      ctx.fillStyle = '#2b8a3e'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(W / 2, H / 2 - 20, 330, 150, 0, 0, 7); ctx.fill();
      for (let p = 1; p < hands.length; p++) {
        const x = (W / (hands.length)) * p;
        for (let k = 0; k < Math.min(hands[p].length, 10); k++) cardDraw(ctx, null, { x: x - 60 + k * 10, y: 20, w: 40, h: 60 }, true);
        text(ctx, `Bot ${p}: ${hands[p].length}`, x, 104, 18, cur === p ? '#fde047' : '#fff');
      }
      cardDraw(ctx, null, deckRect, true); text(ctx, 'DRAW', deckRect.x + 35, deckRect.y + deckRect.h + 22, 14, '#fff');
      cardDraw(ctx, top(), { x: W / 2 + 10, y: 170, w: 70, h: 100 });
      if (wildColour != null) { ctx.fillStyle = SUITS[wildColour].c; ctx.beginPath(); ctx.arc(W / 2 + 120, 220, 18, 0, 7); ctx.fill(); }
      text(ctx, dir === 1 ? '↻' : '↺', W / 2 + 190, 230, 36, '#fff');
      hands[0].forEach((c, i) => { const b = cardRect(i, hands[0].length); if (cur === 0 && fits(c)) b.y -= 12; cardDraw(ctx, c, b); });
      text(ctx, msg, W / 2, 320, 20, '#fff');
      if (choosing !== false) {
        ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 140, W, 150);
        text(ctx, 'Pick a colour', W / 2, 180, 24, '#fff');
        colourBtns.forEach((b, i) => { ctx.fillStyle = SUITS[i].c; ctx.fillRect(b.x, b.y, b.w, b.h); text(ctx, SUITS[i].n, b.x + b.w / 2, b.y + 38, 16, '#fff'); });
      }
    },
  };
}

// ---------- Snake ----------
export function snake(api) {
  const { W, H } = api, S = 25, GW = W / S, GH = Math.floor(H / S);
  let body = [[8, 9], [7, 9], [6, 9]], dir = [1, 0], nd = [1, 0], acc = 0, food = null, score = 0;
  const place = () => { do food = [Math.floor(Math.random() * GW), Math.floor(Math.random() * GH)]; while (body.some(([x, y]) => x === food[0] && y === food[1])); };
  place();
  return {
    help: 'Arrow keys or W A S D to steer, or the buttons on a phone. Eat samosas to grow. Don\'t hit the walls or yourself.',
    touch: [{ label: '◀', key: 'ArrowLeft' }, { label: '▲', key: 'ArrowUp' }, { label: '▼', key: 'ArrowDown' }, { label: '▶', key: 'ArrowRight' }],
    update(dt) {
      const p = api.pressed;
      const want = (p.has('ArrowUp') || p.has('KeyW')) ? [0, -1] : (p.has('ArrowDown') || p.has('KeyS')) ? [0, 1] : (p.has('ArrowLeft') || p.has('KeyA')) ? [-1, 0] : (p.has('ArrowRight') || p.has('KeyD')) ? [1, 0] : null;
      if (want && (want[0] !== -dir[0] || want[1] !== -dir[1])) { if (want[0] !== nd[0] || want[1] !== nd[1]) sfx.step(); nd = want; }
      acc += dt; const step = Math.max(.06, .13 - score * .002);
      if (acc < step) return; acc = 0; dir = nd;
      const h = [body[0][0] + dir[0], body[0][1] + dir[1]];
      if (h[0] < 0 || h[1] < 0 || h[0] >= GW || h[1] >= GH || body.some(([x, y]) => x === h[0] && y === h[1])) return api.end('GAME OVER', score);
      body.unshift(h);
      if (h[0] === food[0] && h[1] === food[1]) { score += 10; sfx.coin(); place(); } else body.pop();
    },
    draw(ctx) {
      ctx.fillStyle = '#132a13'; ctx.fillRect(0, 0, W, H);
      for (let x = 0; x < GW; x++) for (let y = 0; y < GH; y++) if ((x + y) % 2) { ctx.fillStyle = '#1a3a1a'; ctx.fillRect(x * S, y * S, S, S); }
      ctx.fillStyle = '#fab005'; ctx.beginPath(); ctx.moveTo(food[0] * S + S / 2, food[1] * S + 3); ctx.lineTo(food[0] * S + S - 3, food[1] * S + S - 3); ctx.lineTo(food[0] * S + 3, food[1] * S + S - 3); ctx.fill();
      body.forEach(([x, y], i) => { ctx.fillStyle = i ? '#4ade80' : '#a3e635'; ctx.fillRect(x * S + 2, y * S + 2, S - 4, S - 4); });
      text(ctx, `SCORE ${score}`, 16, 24, 14, '#fff', '"Press Start 2P", monospace', 'left');
    },
  };
}

// ---------- Memory Match (1-4 players take turns) ----------
export function memory(api) {
  const { W, H } = api;
  const ICONS = ['☕', '🍩', '🎱', '🎮', '🏺', '🥟', '🍕', '🎲', '🪔', '🍪', '🎯', '🧋'];
  const state = { pick: 0 };
  let n = 0, cards, open = [], wait = 0, turn = 0, pts, moves = 0;
  const COLS = 6, ROWS = 4, CW = 90, CH = 92, X0 = 60, Y0 = 40;
  const setup = () => { cards = [...ICONS, ...ICONS].sort(() => Math.random() - .5).map((e) => ({ e, up: false, done: false })); pts = Array(n).fill(0); };
  return {
    help: 'Tap two cards to flip them. Find a matching pair to score and go again. With friends, players take turns.',
    touch: [],
    update(dt) {
      if (!n) { n = state.pick; if (n) setup(); return; }
      if (wait > 0) { wait -= dt; if (wait <= 0) { const [a, b] = open; if (cards[a].e !== cards[b].e) { cards[a].up = cards[b].up = false; turn = (turn + 1) % n; } open = []; } return; }
      for (const t of api.taps) {
        const c = Math.floor((t.x - X0) / CW), r = Math.floor((t.y - Y0) / CH);
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
        const i = r * COLS + c; if (cards[i].up) continue;
        cards[i].up = true; open.push(i); sfx.flip();
        if (open.length === 2) {
          moves++;
          const [a, b] = open;
          if (cards[a].e === cards[b].e) { sfx.point(); cards[a].done = cards[b].done = true; pts[turn]++; open = []; if (cards.every((k) => k.done)) { if (n === 1) return api.end('ALL FOUND!', Math.max(0, 200 - moves * 5)); const best = Math.max(...pts); const w = pts.indexOf(best); return api.match(pts.filter((p) => p === best).length > 1 ? 'Draw!' : `${NAMES[w]} wins!`); } }
          else { wait = .8; setTimeout(sfx.bad, 300); }
        }
        break;
      }
    },
    draw(ctx) {
      if (!n) { picker(api, ctx, state, 'MEMORY', [{ label: '1', value: 1, key: 1 }, { label: '2', value: 2, key: 2 }, { label: '3', value: 3, key: 3 }, { label: '4', value: 4, key: 4 }], 'How many players? Press or tap 1 to 4'); return; }
      ctx.fillStyle = '#5f3dc4'; ctx.fillRect(0, 0, W, H);
      cards.forEach((k, i) => {
        const x = X0 + (i % COLS) * CW, y = Y0 + Math.floor(i / COLS) * CH;
        ctx.fillStyle = k.up ? (k.done ? '#d3f9d8' : '#fff4e0') : '#ff9f43'; ctx.fillRect(x + 4, y + 4, CW - 8, CH - 8);
        if (k.up) text(ctx, k.e, x + CW / 2, y + CH / 2 + 14, 40, '#000', 'sans-serif'); else text(ctx, '?', x + CW / 2, y + CH / 2 + 12, 34, '#5a2a0c', '"Press Start 2P", monospace');
      });
      if (n === 1) text(ctx, `Moves: ${moves}`, 690, 80, 24);
      else pts.forEach((p, i) => text(ctx, `${NAMES[i]}: ${p}`, 690, 80 + i * 40, 24, i === turn ? COLORS[i] : '#ccc'));
    },
  };
}

// ---------- Four in a Row (2 players) ----------
export function fourInRow(api) {
  const { W, H } = api, C = 7, R = 6, S = 62, X0 = W / 2 - (C * S) / 2, Y0 = 46;
  let g = Array.from({ length: R }, () => Array(C).fill(0)), turn = 1, drop = null, wins = [0, 0, 0], hover = 3, line = null, pause = 0;
  const check = (p) => {
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]);
      if (cells.every(([a, b]) => a >= 0 && a < R && b >= 0 && b < C && g[a][b] === p)) return cells;
    }
    return null;
  };
  const playCol = (c) => {
    if (drop || pause > 0) return;
    let r = -1; for (let k = R - 1; k >= 0; k--) if (!g[k][c]) { r = k; break; }
    if (r < 0) return;
    drop = { c, r, y: -S, p: turn }; sfx.tap();
  };
  return {
    help: 'Two players take turns dropping discs. Tap a column, or use ◀ ▶ and Space. Four in a row in any direction wins the round. First to 3 rounds.',
    touch: [{ label: '◀', key: 'ArrowLeft' }, { label: 'Drop', key: 'Space' }, { label: '▶', key: 'ArrowRight' }],
    update(dt) {
      if (api.pressed.has('ArrowLeft')) hover = Math.max(0, hover - 1);
      if (api.pressed.has('ArrowRight')) hover = Math.min(C - 1, hover + 1);
      if (api.pressed.has('Space')) playCol(hover);
      for (const t of api.taps) { const c = Math.floor((t.x - X0) / S); if (c >= 0 && c < C) { hover = c; playCol(c); } }
      if (drop) {
        drop.y += 1400 * dt;
        if (drop.y >= drop.r * S) {
          g[drop.r][drop.c] = drop.p; drop = null; sfx.drop();
          line = check(turn);
          if (line || g[0].every(Boolean)) { if (line) wins[turn]++; pause = 1.6; }
          else turn = 3 - turn;
        }
      }
      if (pause > 0) {
        pause -= dt;
        if (pause <= 0) {
          if (wins[1] >= 3) return api.match('Red wins!');
          if (wins[2] >= 3) return api.match('Yellow wins!');
          g = Array.from({ length: R }, () => Array(C).fill(0)); line = null; turn = 3 - turn;
        }
      }
    },
    draw(ctx) {
      const PC = ['', '#e03131', '#fcc419'];
      ctx.fillStyle = '#0d0221'; ctx.fillRect(0, 0, W, H);
      if (!drop && pause <= 0) { ctx.fillStyle = PC[turn]; ctx.beginPath(); ctx.arc(X0 + hover * S + S / 2, 22, 18, 0, 7); ctx.fill(); }
      if (drop) { ctx.fillStyle = PC[drop.p]; ctx.beginPath(); ctx.arc(X0 + drop.c * S + S / 2, Y0 + drop.y + S / 2, S / 2 - 6, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#1971c2'; ctx.beginPath(); ctx.rect(X0, Y0, C * S, R * S);
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { ctx.moveTo(X0 + c * S + S - 6, Y0 + r * S + S / 2); ctx.arc(X0 + c * S + S / 2, Y0 + r * S + S / 2, S / 2 - 6, 0, Math.PI * 2, true); }
      ctx.fill('evenodd');
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (g[r][c]) { ctx.fillStyle = PC[g[r][c]]; ctx.beginPath(); ctx.arc(X0 + c * S + S / 2, Y0 + r * S + S / 2, S / 2 - 6, 0, 7); ctx.fill(); }
      if (line) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); const [a, b] = [line[0], line[3]]; ctx.moveTo(X0 + a[1] * S + S / 2, Y0 + a[0] * S + S / 2); ctx.lineTo(X0 + b[1] * S + S / 2, Y0 + b[0] * S + S / 2); ctx.stroke(); }
      text(ctx, `Red ${wins[1]}`, 90, 200, 28, PC[1]); text(ctx, `Yellow ${wins[2]}`, W - 90, 200, 28, PC[2]);
    },
  };
}
