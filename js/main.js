import { food, chai, zone, craft, activities } from './data.js';
import { startScenes } from './scenes.js';
import { games, openGame, renderLeaderboard, drawThumb } from './arcade.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function makeTabs(el, names, onPick) {
  el.innerHTML = names.map((n, i) => `<button class="tab${i ? '' : ' active'}" role="tab">${esc(n)}</button>`).join('');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.tab');
    if (!b) return;
    el.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === b));
    onPick(b.textContent);
  });
  onPick(names[0]);
}

const card = (it, i) => `
  <article class="card" style="--i:${i}">
    <div class="art" style="background:${it.bg}"><span>${it.art}</span></div>
    <div class="body">
      <h3>${esc(it.name)}</h3>
      <p>${esc(it.en ? it.en + ' • ' : '')}${esc(it.desc)}</p>
      <div class="row">
        <span class="price">${typeof it.price === 'number' ? '₹' + it.price : esc(it.price)}</span>
        ${it.veg === undefined ? '' : `<span class="tag ${it.veg ? 'veg' : ''}">${it.veg ? 'Veg' : 'Non-veg'}</span>`}
      </div>
    </div>
  </article>`;

// Food corner
makeTabs($('#foodTabs'), Object.keys(food), (k) => { $('#foodGrid').innerHTML = food[k].map(card).join(''); });

// Chai & coffee
makeTabs($('#chaiTabs'), Object.keys(chai), (k) => {
  $('#chaiList').innerHTML = chai[k].map((it, i) => `
    <li style="--i:${i}"><span class="emo">${it.art}</span><span><b>${esc(it.name)}</b><small>${esc(it.desc)}</small></span><span class="price">₹${it.price}</span></li>`).join('');
});

$('#zoneGrid').innerHTML = zone.map(card).join('');
$('#craftGrid').innerHTML = craft.map(card).join('');
$('#activityList').innerHTML = activities.map((a, i) => `
  <div class="event" style="--i:${i}"><span class="emo">${a.art}</span><div class="day">${esc(a.day)}</div><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div>`).join('');

// Arcade
const cats = ['All', 'Retro', '2-4 players'];
makeTabs($('#arcadeTabs'), cats, (k) => {
  const list = games.filter((g) => k === 'All' || (k === 'Retro' ? g.cat === 'retro' : g.cat === 'multi'));
  const grid = $('#arcadeGrid');
  grid.innerHTML = list.map((g, i) => `
    <button class="game-card" data-id="${g.id}" style="--i:${i}">
      <canvas width="160" height="90"></canvas>
      <div class="body"><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p><span class="players">👥 ${esc(g.players)}</span></div>
    </button>`).join('');
  grid.querySelectorAll('.game-card').forEach((b) => drawThumb(b.dataset.id, b.querySelector('canvas')));
});
$('#arcadeGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.game-card');
  if (b) openGame(b.dataset.id);
});
renderLeaderboard();

// Nav toggle
const links = $('.links');
$('.menu-btn').addEventListener('click', (e) => {
  const open = links.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', open);
});
links.addEventListener('click', () => links.classList.remove('open'));

// Reveal on scroll + counters
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

document.querySelectorAll('[data-count]').forEach((el) => {
  const target = +el.dataset.count; const t0 = performance.now();
  const tick = (t) => { const p = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(target * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});

$('#year').textContent = new Date().getFullYear();
startScenes();
