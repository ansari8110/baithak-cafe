import { sfx } from '../sfx.js';
// Original single-player retro style games.
const rnd = (a, b) => a + Math.random() * (b - a);
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const left = (k) => k.has('ArrowLeft') || k.has('KeyA');
const right = (k) => k.has('ArrowRight') || k.has('KeyD');
const jumpP = (p) => p.has('Space') || p.has('ArrowUp') || p.has('KeyW');
const PAD_MOVE = [{ label: '◀', key: 'ArrowLeft' }, { label: '▶', key: 'ArrowRight' }, { label: '⤒ Jump', key: 'Space' }];

function hud(ctx, text, x = 16, y = 30, col = '#fff') {
  ctx.fillStyle = col; ctx.font = '14px "Press Start 2P", monospace'; ctx.fillText(text, x, y);
}
function cup(ctx, x, y, w, h, face = true) {
  ctx.fillStyle = '#c8693a'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 5, y + h); ctx.lineTo(x + 5, y + h); ctx.fill();
  ctx.fillStyle = '#e8c39e'; ctx.fillRect(x - 1, y - 3, w + 2, 5);
  if (face) { ctx.fillStyle = '#2b1a10'; ctx.fillRect(x + w * .3, y + h * .35, 4, 4); ctx.fillRect(x + w * .62, y + h * .35, 4, 4); ctx.fillRect(x + w * .38, y + h * .62, w * .3, 3); }
}

// ---------- 1. Kulhad Kudo: platformer ----------
export function kulhadKudo(api) {
  const { W, H } = api;
  const p = { x: 100, y: 200, w: 30, h: 36, vx: 0, vy: 0, ground: false };
  let cam = 0, score = 0, coins = 0;
  const plats = [{ x: 0, y: 380, w: 600, h: 70 }];
  const items = [], flies = [];
  let edge = 600;
  const gen = () => {
    while (edge < cam + W * 2) {
      const gap = rnd(60, 150), w = rnd(120, 320), y = Math.max(220, Math.min(400, plats[plats.length - 1].y + rnd(-90, 70)));
      const x = edge + gap; plats.push({ x, y, w, h: H - y });
      if (Math.random() < .5) plats.push({ x: x + rnd(0, w - 100), y: y - rnd(90, 130), w: 90, h: 16, float: true });
      for (let i = 0; i < 3; i++) if (Math.random() < .6) items.push({ x: x + 20 + i * 35, y: y - 40, w: 20, h: 20 });
      if (Math.random() < .45 && edge > 900) flies.push({ x: x + w / 2, y0: y - 70, y: y - 70, w: 24, h: 18, t: rnd(0, 6) });
      edge = x + w;
    }
  };
  gen();
  return {
    help: '◀ ▶ or A/D to move, Space/↑ to jump. Land on a fly from above to squash it!',
    touch: PAD_MOVE,
    update(dt) {
      const k = api.keys;
      p.vx = (right(k) ? 260 : 0) - (left(k) ? 260 : 0);
      if (jumpP(api.pressed) && p.ground) { p.vy = -560; p.ground = false; sfx.jump(); }
      if (!(k.has('Space') || k.has('ArrowUp') || k.has('KeyW')) && p.vy < -200) p.vy = -200; // variable jump
      p.vy += 1500 * dt;
      p.x += p.vx * dt; p.x = Math.max(cam, p.x);
      for (const s of plats) if (hit(p, s)) { if (p.vx > 0) p.x = s.x - p.w; else if (p.vx < 0) p.x = s.x + s.w; }
      p.y += p.vy * dt; p.ground = false;
      for (const s of plats) if (hit(p, s)) { if (p.vy > 0) { p.y = s.y - p.h; p.vy = 0; p.ground = true; } else { p.y = s.y + s.h; p.vy = 0; } }
      cam = Math.max(cam, p.x - 300); gen();
      for (let i = items.length - 1; i >= 0; i--) if (hit(p, items[i])) { items.splice(i, 1); coins++; sfx.coin(); }
      for (let i = flies.length - 1; i >= 0; i--) {
        const f = flies[i]; f.t += dt; f.y = f.y0 + Math.sin(f.t * 3) * 30; f.x -= 40 * dt;
        if (hit(p, f)) { if (p.vy > 0 && p.y + p.h - f.y < 18) { flies.splice(i, 1); p.vy = -400; coins += 3; sfx.hit(); } else return api.end('GAME OVER', score); }
      }
      score = Math.floor(cam / 10) + coins * 10;
      if (p.y > H) api.end('GAME OVER', score);
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4dabf7'); g.addColorStop(1, '#d0ebff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 6; i++) { const x = ((i * 220 - cam * .3) % (W + 200) + W + 200) % (W + 200) - 100; ctx.beginPath(); ctx.arc(x, 70 + (i % 3) * 30, 28, 0, 7); ctx.arc(x + 30, 70 + (i % 3) * 30, 22, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(-cam, 0);
      for (const s of plats) { ctx.fillStyle = s.float ? '#a0522d' : '#8d5524'; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = '#51cf66'; if (!s.float) ctx.fillRect(s.x, s.y, s.w, 10); }
      for (const it of items) { ctx.fillStyle = '#fab005'; ctx.beginPath(); ctx.moveTo(it.x + 10, it.y); ctx.lineTo(it.x + 20, it.y + 18); ctx.lineTo(it.x, it.y + 18); ctx.fill(); }
      for (const f of flies) { ctx.fillStyle = '#212529'; ctx.beginPath(); ctx.ellipse(f.x + 12, f.y + 10, 12, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(f.x + 8, f.y + 2 + Math.sin(f.t * 40) * 2, 7, 4, -.5, 0, 7); ctx.fill(); ctx.fillStyle = '#e03131'; ctx.fillRect(f.x + 2, f.y + 7, 4, 4); }
      cup(ctx, p.x, p.y, p.w, p.h);
      ctx.restore();
      hud(ctx, `SCORE ${score}`); hud(ctx, `SAMOSAS ${coins}`, W - 170, 30);
    },
  };
}

// ---------- 2. Galli Guard: run and gun ----------
export function galliGuard(api) {
  const { W, H } = api, GY = 380;
  const p = { x: 80, y: GY - 44, w: 26, h: 44, vy: 0, dir: 1, cool: 0, inv: 0 };
  let lives = 3, score = 0, t = 0, spawn = 1, scroll = 0;
  const bullets = [], foes = [], shots = [], boom = [];
  return {
    help: '◀ ▶ to move, Space to jump, X or J to shoot. You have 3 lives.',
    touch: [...PAD_MOVE, { label: '● Fire', key: 'KeyX' }],
    update(dt) {
      t += dt; const k = api.keys;
      const mv = (right(k) ? 1 : 0) - (left(k) ? 1 : 0); if (mv) p.dir = mv;
      p.x = Math.max(10, Math.min(W * .6, p.x + mv * 240 * dt));
      if (mv > 0 && p.x >= W * .6 - 1) scroll += 240 * dt;
      scroll += 40 * dt;
      if (jumpP(api.pressed) && p.y >= GY - p.h) { p.vy = -600; sfx.jump(); }
      p.vy += 1600 * dt; p.y = Math.min(GY - p.h, p.y + p.vy * dt);
      p.cool -= dt; p.inv -= dt;
      if ((k.has('KeyX') || k.has('KeyJ')) && p.cool <= 0) { bullets.push({ x: p.x + (p.dir > 0 ? p.w : -8), y: p.y + 16, w: 10, h: 4, vx: 700 * p.dir }); p.cool = .16; sfx.shoot(); }
      spawn -= dt;
      if (spawn <= 0) {
        const fly = Math.random() < .35;
        foes.push(fly ? { x: W + 20, y: rnd(150, 260), w: 34, h: 22, hp: 1, fly: true, t: 0, cool: rnd(1, 2) } : { x: W + 20, y: GY - 40, w: 30, h: 40, hp: 2, t: 0, cool: rnd(1.2, 2.5) });
        spawn = Math.max(.45, 1.6 - t * .02);
      }
      for (const b of bullets) b.x += b.vx * dt;
      for (const f of foes) {
        f.t += dt; f.x -= (f.fly ? 140 : 90 + t) * dt; if (f.fly) f.y += Math.sin(f.t * 4) * 2;
        f.cool -= dt;
        if (f.cool <= 0 && f.x < W) { const a = Math.atan2(p.y + 20 - f.y, p.x - f.x); shots.push({ x: f.x, y: f.y + 10, w: 8, h: 8, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 }); f.cool = rnd(1.5, 3); }
      }
      for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; }
      for (const b of bullets) for (const f of foes) if (!b.dead && f.hp > 0 && hit(b, f)) { b.dead = true; if (--f.hp <= 0) { score += f.fly ? 150 : 100; boom.push({ x: f.x + 15, y: f.y + 15, t: 0 }); sfx.boom(); } else sfx.hit(); }
      const hurt = () => { if (p.inv > 0) return; sfx.bad(); lives--; p.inv = 1.5; if (lives <= 0) api.end('GAME OVER', score); };
      for (const f of foes) if (f.hp > 0 && hit(p, f)) { f.hp = 0; hurt(); }
      for (const s of shots) if (!s.dead && hit(p, s)) { s.dead = true; hurt(); }
      for (const b of boom) b.t += dt;
      const keep = (arr, ok) => { for (let i = arr.length - 1; i >= 0; i--) if (!ok(arr[i])) arr.splice(i, 1); };
      keep(bullets, (b) => !b.dead && b.x > -20 && b.x < W + 20);
      keep(shots, (s) => !s.dead && s.x > -20 && s.x < W + 20 && s.y < H);
      keep(foes, (f) => f.hp > 0 && f.x > -60);
      keep(boom, (b) => b.t < .4);
      score += Math.floor(dt * 10);
    },
    draw(ctx) {
      ctx.fillStyle = '#2b1055'; ctx.fillRect(0, 0, W, H);
      // buildings parallax
      for (let i = 0; i < 12; i++) { const bw = 90, x = ((i * bw - scroll * .4) % (W + bw * 2) + W + bw * 2) % (W + bw * 2) - bw, bh = 120 + ((i * 53) % 140); ctx.fillStyle = i % 2 ? '#3d1a78' : '#4c2a85'; ctx.fillRect(x, GY - bh, bw - 6, bh); ctx.fillStyle = '#fde68a'; for (let wy = GY - bh + 15; wy < GY - 20; wy += 28) for (let wx = 10; wx < bw - 20; wx += 24) if ((i + wx + wy) % 3) ctx.fillRect(x + wx, wy, 8, 10); }
      ctx.fillStyle = '#343a40'; ctx.fillRect(0, GY, W, H - GY);
      ctx.fillStyle = '#868e96'; for (let x = -(scroll % 60); x < W; x += 60) ctx.fillRect(x, GY + 30, 30, 4);
      // player
      if (p.inv <= 0 || Math.floor(p.inv * 10) % 2) {
        ctx.fillStyle = '#fab005'; ctx.fillRect(p.x, p.y + 14, p.w, 22);
        ctx.fillStyle = '#c68642'; ctx.fillRect(p.x + 5, p.y, 16, 14);
        ctx.fillStyle = '#e03131'; ctx.fillRect(p.x + 3, p.y, 20, 4);
        ctx.fillStyle = '#1c7ed6'; ctx.fillRect(p.x + 2, p.y + 36, 9, 8); ctx.fillRect(p.x + 15, p.y + 36, 9, 8);
        ctx.fillStyle = '#495057'; ctx.fillRect(p.dir > 0 ? p.x + p.w - 4 : p.x - 14, p.y + 16, 18, 6);
      }
      ctx.fillStyle = '#ffe066'; for (const b of bullets) ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#ff6b6b'; for (const s of shots) { ctx.beginPath(); ctx.arc(s.x + 4, s.y + 4, 4, 0, 7); ctx.fill(); }
      for (const f of foes) {
        if (f.fly) { ctx.fillStyle = '#adb5bd'; ctx.fillRect(f.x, f.y, f.w, f.h); ctx.fillStyle = '#495057'; ctx.fillRect(f.x - 6, f.y - 4 + Math.sin(f.t * 30) * 2, f.w + 12, 3); }
        else { ctx.fillStyle = '#adb5bd'; ctx.fillRect(f.x, f.y, f.w, f.h - 8); ctx.fillStyle = '#495057'; ctx.fillRect(f.x + 2, f.y + f.h - 8, 10, 8); ctx.fillRect(f.x + 18, f.y + f.h - 8, 10, 8); }
        ctx.fillStyle = '#e03131'; ctx.fillRect(f.x + 5, f.y + 6, 6, 6);
      }
      for (const b of boom) { ctx.fillStyle = `rgba(255,${150 + b.t * 200},0,${1 - b.t * 2.5})`; ctx.beginPath(); ctx.arc(b.x, b.y, 10 + b.t * 60, 0, 7); ctx.fill(); }
      hud(ctx, `SCORE ${score}`); hud(ctx, '♥'.repeat(Math.max(0, lives)), W - 100, 30, '#ff6b6b');
    },
  };
}

// ---------- 3. Kulhad Breaker ----------
export function kulhadBreaker(api) {
  const { W, H } = api;
  const paddle = { x: W / 2 - 60, y: H - 30, w: 120, h: 14 };
  let ball, bricks = [], score = 0, lives = 3, level = 1;
  const cols = ['#e03131', '#f08c00', '#fab005', '#2f9e44', '#1c7ed6', '#7048e8'];
  const build = () => { bricks = []; for (let r = 0; r < 4 + Math.min(level, 2); r++) for (let c = 0; c < 10; c++) bricks.push({ x: 25 + c * 75, y: 50 + r * 28, w: 68, h: 20, c: cols[r % cols.length] }); };
  const reset = () => { ball = { x: W / 2, y: H - 60, w: 12, h: 12, vx: 0, vy: 0, stuck: true }; };
  build(); reset();
  return {
    help: 'Move the paddle with ◀ ▶ or your mouse/finger. Space launches the ball.',
    touch: [{ label: '◀', key: 'ArrowLeft' }, { label: 'Launch', key: 'Space' }, { label: '▶', key: 'ArrowRight' }],
    update(dt) {
      const k = api.keys;
      paddle.x += ((right(k) ? 1 : 0) - (left(k) ? 1 : 0)) * 520 * dt;
      for (const pt of api.pointers.values()) paddle.x = pt.x - paddle.w / 2;
      paddle.x = Math.max(0, Math.min(W - paddle.w, paddle.x));
      if (ball.stuck) { ball.x = paddle.x + paddle.w / 2 - 6; ball.y = paddle.y - 14; if (api.pressed.has('Space') || api.taps.length) { ball.stuck = false; ball.vx = rnd(-200, 200); ball.vy = -(330 + level * 30); sfx.cue(); } return; }
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < 0 || ball.x > W - ball.w) { ball.vx *= -1; ball.x = Math.max(0, Math.min(W - ball.w, ball.x)); }
      if (ball.y < 0) { ball.vy = Math.abs(ball.vy); }
      if (hit(ball, paddle) && ball.vy > 0) { sfx.ball(); const off = (ball.x + 6 - paddle.x - paddle.w / 2) / (paddle.w / 2); const sp = Math.hypot(ball.vx, ball.vy) * 1.02; ball.vx = sp * Math.sin(off * 1.1); ball.vy = -Math.abs(sp * Math.cos(off * 1.1)); }
      for (let i = bricks.length - 1; i >= 0; i--) { const b = bricks[i]; if (hit(ball, b)) { bricks.splice(i, 1); score += 10 * level; sfx.hit(); const ox = Math.min(ball.x + 12 - b.x, b.x + b.w - ball.x), oy = Math.min(ball.y + 12 - b.y, b.y + b.h - ball.y); if (ox < oy) ball.vx *= -1; else ball.vy *= -1; break; } }
      if (!bricks.length) { level++; build(); reset(); }
      if (ball.y > H) { sfx.bad(); if (--lives <= 0) api.end('GAME OVER', score); else reset(); }
    },
    draw(ctx) {
      ctx.fillStyle = '#1b0f08'; ctx.fillRect(0, 0, W, H);
      for (const b of bricks) cup(ctx, b.x + 14, b.y, b.w - 28 + 0, b.h, false), (ctx.fillStyle = b.c), ctx.fillRect(b.x, b.y + b.h - 5, b.w, 5);
      ctx.fillStyle = '#fff4e0'; ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(ball.x + 6, ball.y + 6, 6, 0, 7); ctx.fill();
      hud(ctx, `SCORE ${score}`, 16, 28); hud(ctx, `LV ${level}`, W / 2 - 30, 28); hud(ctx, '♥'.repeat(lives), W - 90, 28, '#ff6b6b');
    },
  };
}

// ---------- 4. Udti Patang ----------
export function udtiPatang(api) {
  const { W, H } = api;
  const k = { x: 160, y: H / 2, vy: 0, w: 30, h: 30 };
  let pipes = [], t = 0, score = 0, started = false;
  return {
    help: 'Space, ↑, click or tap to lift the kite. Avoid the poles.',
    touch: [{ label: '⤒ Fly', key: 'Space' }],
    update(dt) {
      const flap = jumpP(api.pressed) || api.taps.length;
      if (!started) { k.y = H / 2 + Math.sin(performance.now() / 300) * 10; if (flap) started = true; else return; }
      t += dt; if (flap) { k.vy = -330; sfx.jump(); }
      k.vy += 950 * dt; k.y += k.vy * dt;
      if (!pipes.length || pipes[pipes.length - 1].x < W - 260) { const gap = Math.max(130, 180 - score * 2); pipes.push({ x: W + 40, top: rnd(50, H - gap - 50), gap, passed: false }); }
      for (const p of pipes) { p.x -= (180 + score * 3) * dt; if (!p.passed && p.x + 50 < k.x) { p.passed = true; score++; sfx.coin(); } }
      pipes = pipes.filter((p) => p.x > -60);
      const box = { x: k.x - 12, y: k.y - 12, w: 24, h: 24 };
      for (const p of pipes) if (hit(box, { x: p.x, y: 0, w: 50, h: p.top }) || hit(box, { x: p.x, y: p.top + p.gap, w: 50, h: H })) return api.end('KITE CUT!', score);
      if (k.y > H || k.y < -40) api.end('KITE CUT!', score);
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#74c0fc'); g.addColorStop(1, '#ffe8cc'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(680, 80, 40, 0, 7); ctx.fill();
      for (const p of pipes) { ctx.fillStyle = '#2f9e44'; ctx.fillRect(p.x, 0, 50, p.top); ctx.fillRect(p.x, p.top + p.gap, 50, H); ctx.fillStyle = '#237032'; ctx.fillRect(p.x - 4, p.top - 14, 58, 14); ctx.fillRect(p.x - 4, p.top + p.gap, 58, 14); }
      // string
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(k.x, k.y + 18); ctx.quadraticCurveTo(80, H - 60, 0, H); ctx.stroke();
      ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(Math.max(-.5, Math.min(.6, k.vy / 600)));
      ctx.fillStyle = '#f03e3e'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(18, 0); ctx.lineTo(0, 20); ctx.lineTo(-18, 0); ctx.fill();
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(18, 0); ctx.lineTo(0, 0); ctx.fill();
      ctx.strokeStyle = '#5a2a0c'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.stroke();
      ctx.restore();
      hud(ctx, `SCORE ${score}`, 16, 30, '#1b0f08');
      if (!started) { ctx.fillStyle = '#1b0f08'; ctx.font = '24px "Baloo 2"'; ctx.textAlign = 'center'; ctx.fillText('Tap or press Space to start', W / 2, H - 60); ctx.textAlign = 'left'; }
    },
  };
}
