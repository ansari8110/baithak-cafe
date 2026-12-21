// Original animated canvas scenes for the cafe sections.
// Each scene only animates while it is on screen.

function loop(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let visible = false, raf = 0, t0 = performance.now();
  const frame = (now) => { draw(ctx, (now - t0) / 1000, canvas.width, canvas.height); if (visible) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  }).observe(canvas);
  draw(ctx, 0, canvas.width, canvas.height);
}

function person(ctx, x, y, color, hair, bounce, armUp) {
  ctx.save(); ctx.translate(x, y - bounce);
  ctx.fillStyle = color; // body from behind
  ctx.beginPath(); ctx.ellipse(0, 40, 42, 50, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(-42, 40, 84, 40);
  ctx.fillStyle = '#c68642'; ctx.beginPath(); ctx.arc(0, -18, 26, 0, 7); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -24, 27, Math.PI * 1.0, Math.PI * 2.0); ctx.fill();
  ctx.fillRect(-27, -26, 54, 12);
  // arms holding controller
  ctx.strokeStyle = color; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-36, 20); ctx.lineTo(-18, armUp ? -40 : 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(36, 20); ctx.lineTo(18, armUp ? -40 : 10); ctx.stroke();
  ctx.fillStyle = '#222'; ctx.fillRect(-20, armUp ? -52 : 0, 40, 14);
  ctx.restore();
}

function fighter(ctx, x, y, dir, col, punch, hit) {
  ctx.save(); ctx.translate(x + (hit ? -dir * 6 : 0), y);
  ctx.fillStyle = col;
  ctx.fillRect(-10, -50, 20, 34); // torso
  ctx.beginPath(); ctx.arc(0, -60, 10, 0, 7); ctx.fill();
  ctx.fillRect(-10, -16, 8, 26); ctx.fillRect(2, -16, 8, 26);
  ctx.fillRect(0, -46, dir * (punch ? 34 : 14), 7);
  if (punch) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(dir * 36, -43, 6, 0, 7); ctx.fill(); }
  ctx.restore();
}

function gaming(ctx, t, W, H) {
  // room
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1036'); g.addColorStop(1, '#3b1d0e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // fairy lights
  for (let i = 0; i < 18; i++) { ctx.fillStyle = `hsla(${(i * 40 + t * 60) % 360},90%,65%,${0.5 + 0.5 * Math.sin(t * 3 + i)})`; ctx.beginPath(); ctx.arc(20 + i * 35, 18 + 6 * Math.sin(i), 4, 0, 7); ctx.fill(); }
  // TV
  const tx = 150, ty = 40, tw = 340, th = 190;
  ctx.fillStyle = '#111'; ctx.fillRect(tx - 10, ty - 10, tw + 20, th + 20);
  const sky = ctx.createLinearGradient(0, ty, 0, ty + th); sky.addColorStop(0, '#ff7b54'); sky.addColorStop(1, '#5f0f40');
  ctx.fillStyle = sky; ctx.fillRect(tx, ty, tw, th);
  ctx.fillStyle = '#2b0b3f'; ctx.fillRect(tx, ty + th - 40, tw, 40);
  // fight: alternate attacks
  const phase = Math.floor(t * 1.6) % 4, sub = (t * 1.6) % 1;
  const p1Punch = phase === 0 && sub < .5, p2Punch = phase === 2 && sub < .5;
  const gap = 90 + 20 * Math.sin(t);
  fighter(ctx, tx + tw / 2 - gap / 2, ty + th - 40, 1, '#4dabf7', p1Punch, p2Punch);
  fighter(ctx, tx + tw / 2 + gap / 2, ty + th - 40, -1, '#ff6b6b', p2Punch, p1Punch);
  if (p1Punch || p2Punch) { ctx.fillStyle = '#ffe066'; ctx.font = 'bold 22px "Press Start 2P",monospace'; ctx.fillText('POW!', tx + tw / 2 - 40, ty + 70); }
  // health bars
  const h1 = 1 - ((t * 0.05) % 1), h2 = 1 - ((t * 0.07) % 1);
  ctx.fillStyle = '#000'; ctx.fillRect(tx + 10, ty + 10, 140, 12); ctx.fillRect(tx + tw - 150, ty + 10, 140, 12);
  ctx.fillStyle = '#40c057'; ctx.fillRect(tx + 12, ty + 12, 136 * h1, 8); ctx.fillRect(tx + tw - 148 + 136 * (1 - h2), ty + 12, 136 * h2, 8);
  // screen glow
  ctx.fillStyle = `rgba(255,180,120,${0.08 + 0.04 * Math.sin(t * 9)})`; ctx.fillRect(0, 0, W, H);
  // couch
  ctx.fillStyle = '#7f2c0b'; ctx.fillRect(60, 280, 520, 80); ctx.fillRect(40, 260, 40, 100); ctx.fillRect(560, 260, 40, 100);
  // friends
  const cheer = Math.sin(t * 2) > .7;
  person(ctx, 160, 260, '#e64980', '#1a1a1a', Math.abs(Math.sin(t * 6)) * 6, false);
  person(ctx, 290, 262, '#fab005', '#3b2314', cheer ? 18 : 2, cheer);
  person(ctx, 420, 258, '#15aabf', '#111', Math.abs(Math.sin(t * 5 + 1)) * 6, false);
  // chai on table with steam
  ctx.fillStyle = '#c8693a'; ctx.fillRect(520, 240, 22, 26);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) { const o = (t * 30 + i * 15) % 30; ctx.beginPath(); ctx.moveTo(526 + i * 10, 236 - o); ctx.quadraticCurveTo(520 + i * 10, 228 - o, 526 + i * 10, 220 - o); ctx.stroke(); }
  if (cheer) { ctx.fillStyle = '#fff'; ctx.font = 'bold 20px "Baloo 2"'; ctx.fillText('Yes! We won! 🎉', 230, 205); }
}

// Pool: simple physics loop, re-racked every few seconds.
const pool = { balls: [], t: 0 };
function rack() {
  const cols = ['#ffd43b', '#1c7ed6', '#e03131', '#7048e8', '#f76707', '#2f9e44', '#862e9c', '#111', '#fab005', '#1971c2'];
  pool.balls = [{ x: 170, y: 180, vx: 0, vy: 0, c: '#fff' }];
  let k = 0;
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) pool.balls.push({ x: 420 + r * 19, y: 180 + (i - r / 2) * 21, vx: 0, vy: 0, c: cols[k++ % cols.length] });
  pool.balls[0].vx = 16 + Math.random() * 3; pool.balls[0].vy = (Math.random() - .5) * 1.2;
}
function poolScene(ctx, t, W, H) {
  if (!pool.balls.length || t - pool.t > 6) { rack(); pool.t = t; }
  const L = 60, T = 50, R = W - 60, B = H - 50;
  ctx.fillStyle = '#3b1d0e'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#6b3410'; ctx.fillRect(L - 30, T - 30, R - L + 60, B - T + 60);
  ctx.fillStyle = '#1b7a3a'; ctx.fillRect(L, T, R - L, B - T);
  ctx.fillStyle = '#000';
  [[L, T], [W / 2, T - 4], [R, T], [L, B], [W / 2, B + 4], [R, B]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill(); });
  const bs = pool.balls, r = 10;
  if (t - pool.t < .6) { // cue stick pulling back
    const cb = bs[0], pull = 40 + 30 * Math.sin((t - pool.t) * 5);
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cb.x - pull - 15, cb.y); ctx.lineTo(cb.x - pull - 230, cb.y + 6); ctx.stroke();
  } else {
    for (let s = 0; s < 4; s++) {
      for (const b of bs) {
        b.x += b.vx / 4; b.y += b.vy / 4; b.vx *= .996; b.vy *= .996;
        if (b.x < L + r) { b.x = L + r; b.vx *= -1; } if (b.x > R - r) { b.x = R - r; b.vx *= -1; }
        if (b.y < T + r) { b.y = T + r; b.vy *= -1; } if (b.y > B - r) { b.y = B - r; b.vy *= -1; }
      }
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < r * 2) {
          const nx = dx / d, ny = dy / d, p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; }
          const o = (r * 2 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        }
      }
    }
  }
  for (const b of bs) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(b.x + 3, b.y + 3, r, 0, 7); ctx.fill();
    ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(b.x - 3, b.y - 3, 3, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffd8a8'; ctx.font = '18px "Yatra One"'; ctx.fillText('Break shot!', 20, 28);
}

function pottery(ctx, t, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f8e1c4'); g.addColorStop(1, '#d4a373');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // shelf with finished pots
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(40, 90, 200, 10);
  [[70, 22], [120, 30], [180, 18]].forEach(([x, h], i) => { ctx.fillStyle = ['#c8693a', '#b5651d', '#e07a5f'][i]; ctx.beginPath(); ctx.ellipse(x, 90 - h / 2, 16, h / 2, 0, 0, 7); ctx.fill(); });
  const cx = W / 2, base = 330;
  // wheel
  ctx.fillStyle = '#555'; ctx.fillRect(cx - 20, base + 20, 40, 60);
  ctx.fillStyle = '#777'; ctx.beginPath(); ctx.ellipse(cx, base + 10, 170, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#999'; ctx.beginPath(); ctx.ellipse(cx, base, 170, 30, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 6; i++) { const a = t * 6 + i; ctx.fillStyle = '#888'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 140, base + Math.sin(a) * 22, 5, 0, 7); ctx.fill(); }
  // pot profile grows and changes shape over time
  const grow = Math.min(1, ((t % 10) / 6)), h = 40 + 110 * grow, belly = 60 + 25 * Math.sin(t * .6);
  const neck = 34 + 10 * Math.sin(t * .9);
  ctx.save();
  const clay = ctx.createLinearGradient(cx - belly, 0, cx + belly, 0);
  const sh = (Math.sin(t * 12) + 1) / 2;
  clay.addColorStop(0, '#7a3a14'); clay.addColorStop(.35 + .1 * sh, '#d0814e'); clay.addColorStop(1, '#6a2f0e');
  ctx.fillStyle = clay;
  ctx.beginPath();
  ctx.moveTo(cx - 55, base);
  ctx.bezierCurveTo(cx - belly - 20, base - h * .4, cx - neck, base - h * .8, cx - neck - 6, base - h);
  ctx.lineTo(cx + neck + 6, base - h);
  ctx.bezierCurveTo(cx + neck, base - h * .8, cx + belly + 20, base - h * .4, cx + 55, base);
  ctx.closePath(); ctx.fill();
  // spin lines
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) { const y = base - (h * i) / 6 + ((t * 40) % (h / 6)); ctx.beginPath(); ctx.moveTo(cx - 40, y); ctx.lineTo(cx + 40, y); ctx.stroke(); }
  ctx.fillStyle = '#5a2a0c'; ctx.beginPath(); ctx.ellipse(cx, base - h, neck + 6, 8, 0, 0, 7); ctx.fill();
  ctx.restore();
  // hands shaping
  const hy = base - h * .5 + 10 * Math.sin(t * 2);
  ctx.fillStyle = '#c68642';
  ctx.beginPath(); ctx.ellipse(cx - belly - 40, hy, 40, 18, -.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + belly + 40, hy, 40, 18, .3, 0, 7); ctx.fill();
  ctx.fillRect(cx - belly - 160, hy - 14, 100, 28); ctx.fillRect(cx + belly + 60, hy - 14, 100, 28);
  // splashes
  for (let i = 0; i < 6; i++) { const a = t * 3 + i * 1.1, d = ((t * 60 + i * 30) % 80); ctx.fillStyle = 'rgba(106,47,14,.6)'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (60 + d), base - 10 - Math.abs(Math.sin(a)) * d * .5, 3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#5a2a0c'; ctx.font = '26px "Yatra One"'; ctx.fillText('Make it with your own hands', 30, 50);
}

export function startScenes() {
  loop(document.getElementById('sceneGaming'), gaming);
  loop(document.getElementById('scenePool'), poolScene);
  loop(document.getElementById('scenePottery'), pottery);
}
