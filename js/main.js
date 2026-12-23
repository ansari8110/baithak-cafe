import { food, chai, zone, craft, activities } from './data.js';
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

// Photos are served from Unsplash (free Unsplash License). If one fails to load, the emoji shows instead.
const ph = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 0.66)}&q=70`;
const photo = (it, w) => it.img ? `<img src="${ph(it.img, w)}" alt="${esc(it.name)}" loading="lazy" onerror="this.remove()">` : '';
const card = (it, i) => `
  <article class="card" style="--i:${i}">
    <div class="art" style="background:${it.bg || '#ffd8a8'}"><span>${it.art}</span>${photo(it, 480)}</div>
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
    <li style="--i:${i}"><span class="emo">${it.art}${photo(it, 160)}</span><span><b>${esc(it.name)}</b><small>${esc(it.desc)}</small></span><span class="price">₹${it.price}</span></li>`).join('');
});

$('#zoneGrid').innerHTML = zone.map(card).join('');
$('#craftGrid').innerHTML = craft.map(card).join('');
$('#activityList').innerHTML = activities.map((a, i) => `
  <div class="event" style="--i:${i}">${a.img ? `<div class="event-img">${photo(a, 520)}</div>` : ''}<span class="emo">${a.art}</span><div class="day">${esc(a.day)}</div><h3>${esc(a.name)}</h3><p>${esc(a.desc)}</p></div>`).join('');

// Arcade
const cats = ['All', 'Classics', 'Retro', '2-4 players'];
makeTabs($('#arcadeTabs'), cats, (k) => {
  const list = games.filter((g) => k === 'All' || (k === 'Retro' ? g.cat === 'retro' : k === 'Classics' ? g.cat === 'classic' : g.cat === 'multi'));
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

// Totals come from the data, so the numbers always match what the site lists.
const size = (menu) => Object.values(menu).flat().length;
const totals = { menu: size(food) + size(chai), games: zone.length + games.length, craft: craft.length };
document.querySelectorAll('[data-count]').forEach((el) => {
  const target = totals[el.dataset.count]; const t0 = performance.now();
  const tick = (t) => { const p = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(target * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});

// Logo and "Back to top" always scroll to the very top (the sticky header made the plain anchor a no-op).
document.querySelectorAll('a[href="#top"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); history.replaceState(null, '', location.pathname);
}));

$('#year').textContent = new Date().getFullYear();
