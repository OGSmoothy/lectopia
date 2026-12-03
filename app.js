/* Lectopia — bibliothèque personnelle (PWA, 100 % locale, aucune dépendance) */
'use strict';

/* ───────────────────────── utilitaires ───────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 9));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const weekStart = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
const vibrate = (n = 12) => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { /* ignore */ } };
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

const TYPES = {
  roman: { label: 'Roman', plural: 'Romans', emoji: '📖' },
  livre: { label: 'Livre', plural: 'Livres', emoji: '📘' },
  manga: { label: 'Manga', plural: 'Mangas', emoji: '🍥' },
  bd: { label: 'BD / Comics', plural: 'BD', emoji: '💭' },
};
const STATUS = { toread: 'À lire', reading: 'En cours', read: 'Lu' };

/* icônes */
const svg = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const I = {
  home: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9"/>'),
  lib: svg('<path d="M4 4v16"/><path d="M9 4v16"/><path d="m13.5 5.2 3.9-1 3.1 15.6-3.9 1z"/>'),
  heart: svg('<path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7 3.7 4 6.9 4c1.9 0 3.5 1 5.1 3 1.6-2 3.2-3 5.1-3 3.2 0 5.3 3 4.1 6.6C19.5 15.4 12 20 12 20z"/>'),
  stats: svg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>', 'stroke-width="2.6"'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  logo: `<svg viewBox="0 0 48 48"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6bff"/><stop offset="1" stop-color="#ff5fa2"/></linearGradient></defs><path d="M24 14 6 10v26l18 4z" fill="url(#lg)" opacity=".7"/><path d="M24 14l18-4v26l-18 4z" fill="url(#lg)"/><path d="M30 5h8v18l-4-3.5L30 23z" fill="#ffb547"/></svg>`,
};

/* ───────────────────────── état ───────────────────────── */
const KEY = 'lectopia.v1';
const defaults = () => ({
  v: 1, books: [], log: [], series: {},
  settings: { goal: 12, theme: 'auto', name: '' },
  ui: { view: 'home', type: 'all', status: 'all', sort: 'recent', mode: 'grid' },
});
let S;
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
  const d = defaults();
  S = Object.assign(d, raw);
  S.settings = Object.assign(defaults().settings, raw.settings);
  S.ui = Object.assign(defaults().ui, raw.ui);
  if (!Array.isArray(S.books)) S.books = [];
  if (!Array.isArray(S.log)) S.log = [];
} catch (e) { S = defaults(); }
let q = ''; // recherche bibliothèque (non persistée)

let saveT;
function flush() { clearTimeout(saveT); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Stockage du téléphone plein ⚠️'); } }
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 120); }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

const byId = (id) => S.books.find((b) => b.id === id);
const owned = () => S.books.filter((b) => !b.wishlist);
const wishes = () => S.books.filter((b) => b.wishlist);

function newBook(o) {
  return Object.assign({
    id: uid(), title: '', author: '', cover: '', isbn: '', pages: 0, year: '', publisher: '', type: 'livre',
    series: '', volume: '', status: 'toread', wishlist: false, rating: 0, progress: 0, notes: '', quotes: [],
    lentTo: '', desc: '', addedAt: today(), startedAt: '', finishedAt: '',
  }, o);
}
function addBook(o) { const b = newBook(o); S.books.unshift(b); save(); return b; }
function logPages(id, p) { S.log.push({ d: today(), id, p: Math.max(0, p | 0) }); }

function findDup(c) {
  const isbn = String(c.isbn || '').replace(/\D/g, '');
  const t = norm(c.title);
  const v = String(c.volume || parseSeries(c.title)?.volume || '');
  return S.books.find((b) => {
    if (isbn && b.isbn && String(b.isbn).replace(/\D/g, '') === isbn) return true;
    if (!t || norm(b.title) !== t) return false;
    if (String(b.volume || '') !== v) return false;
    const a1 = norm(c.author), a2 = norm(b.author);
    return !a1 || !a2 || a1.includes(a2) || a2.includes(a1);
  });
}

function parseSeries(title) {
  const m = String(title || '').match(/^(.*?)[\s,:\-–]*(?:tome|t\.?|vol(?:ume)?\.?|#|n°)\s*(\d{1,3})\b\s*(?:[:\-–(].*)?$/i);
  if (m && m[1].trim().length > 1) return { series: m[1].trim().replace(/[,:\-–]+$/, ''), volume: m[2] };
  return null;
}
function guessType(c) {
  const t = `${c.cats || ''} ${c.title || ''} ${c.publisher || ''}`;
  if (/manga|glénat manga|glenat manga|\bkana\b|ki-oon|kurokawa|\bpika\b|kazé|kaze|shueisha|kodansha|shonen|shōnen|seinen|tonkam|meian|nobi nobi|doki-doki|akata|ototo|taifu|mangetsu|shogakukan/i.test(t)) return 'manga';
  if (/comics|graphic novel|bande dessin|\bbd\b|delcourt|dargaud|dupuis|lombard|casterman|urban comics|marvel|dc comics/i.test(t)) return 'bd';
  if (/fiction|roman|novel|fantasy|thriller|policier|science-fiction/i.test(t)) return 'roman';
  return 'livre';
}
function candToBook(c, wishlist = false) {
  const sv = parseSeries(c.title);
  return newBook({
    title: c.title, author: c.author || '', cover: c.cover || '', isbn: c.isbn || '', pages: c.pages || 0, year: c.year || '',
    publisher: c.publisher || '', desc: c.desc || '', type: guessType(c), series: sv ? sv.series : '', volume: sv ? sv.volume : '', wishlist,
  });
}

/* ───────────────────────── gamification (tout est dérivé des données) ───────────────────────── */
function pagesOn(from, to = '9999') { return S.log.filter((l) => l.d >= from && l.d <= to).reduce((a, l) => a + l.p, 0); }
function readingDays() { return new Set(S.log.map((l) => l.d)); }
function streak() {
  const days = readingDays();
  let d = new Date(), n = 0;
  if (!days.has(ymd(d))) d.setDate(d.getDate() - 1);
  while (days.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function bestStreak() {
  const days = [...readingDays()].sort();
  let best = 0, cur = 0, prev = null;
  for (const s of days) {
    const d = new Date(s + 'T12:00:00');
    cur = prev && Math.round((d - prev) / 864e5) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur); prev = d;
  }
  return best;
}
function xp() {
  const o = owned();
  return o.length * 5 + o.filter((b) => b.status === 'read').length * 40 + Math.round(S.log.reduce((a, l) => a + l.p, 0) / 2)
    + o.reduce((a, b) => a + b.quotes.length * 3 + (b.rating ? 2 : 0), 0);
}
const lvlXp = (l) => 40 * (l - 1) * (l - 1);
function level() {
  const x = xp(); let l = 1;
  while (x >= lvlXp(l + 1)) l++;
  return { l, x, from: lvlXp(l), to: lvlXp(l + 1), pct: (x - lvlXp(l)) / (lvlXp(l + 1) - lvlXp(l)) };
}
const LEVEL_NAMES = ['Lecteur curieux', 'Rat de bibliothèque', 'Dévoreur de pages', 'Chasseur d\'histoires', 'Érudit', 'Gardien des livres', 'Maître archiviste', 'Légende vivante'];
const levelName = (l) => LEVEL_NAMES[Math.min(LEVEL_NAMES.length - 1, Math.floor((l - 1) / 2))];

function badgeDefs() {
  const o = owned(), read = o.filter((b) => b.status === 'read');
  const year = String(new Date().getFullYear());
  const doneYear = read.filter((b) => (b.finishedAt || '').startsWith(year)).length;
  const bs = bestStreak();
  const seriesDone = Object.entries(S.series).some(([n, s]) => s.total && o.filter((b) => b.series === n).length >= s.total);
  return [
    { e: '🌱', n: 'Première page', d: 'Ajoute ton 1er livre', ok: o.length >= 1 },
    { e: '📚', n: 'Collectionneur', d: '25 livres', ok: o.length >= 25 },
    { e: '🏛️', n: 'Bibliothécaire', d: '100 livres', ok: o.length >= 100 },
    { e: '✅', n: 'Lecteur', d: 'Termine 1 livre', ok: read.length >= 1 },
    { e: '🏆', n: 'Grand lecteur', d: 'Termine 10 livres', ok: read.length >= 10 },
    { e: '🔥', n: 'Régulier', d: '7 jours d\'affilée', ok: bs >= 7 },
    { e: '⚡', n: 'Inarrêtable', d: '30 jours d\'affilée', ok: bs >= 30 },
    { e: '🍥', n: 'Otaku', d: '10 mangas', ok: o.filter((b) => b.type === 'manga').length >= 10 },
    { e: '🧩', n: 'Série complète', d: 'Complète une série', ok: seriesDone },
    { e: '✍️', n: 'Critique', d: '10 notes données', ok: o.filter((b) => b.rating).length >= 10 },
    { e: '💬', n: 'Citeur', d: '10 citations', ok: o.reduce((a, b) => a + b.quotes.length, 0) >= 10 },
    { e: '🎯', n: 'Objectif atteint', d: 'Objectif annuel', ok: S.settings.goal > 0 && doneYear >= S.settings.goal },
    { e: '🐘', n: 'Marathon', d: 'Un livre de 500+ pages', ok: read.some((b) => b.pages >= 500) },
  ];
}
function missions() {
  const ws = weekStart();
  const pages = pagesOn(ws);
  const added = owned().filter((b) => b.addedAt >= ws).length;
  const finished = owned().filter((b) => b.finishedAt && b.finishedAt >= ws).length;
  const noted = owned().reduce((a, b) => a + b.quotes.filter((x) => x.d >= ws).length, 0);
  return [
    { e: '📄', t: 'Lire 100 pages', v: pages, max: 100 },
    { e: '🏁', t: 'Terminer un livre', v: finished, max: 1 },
    { e: '🛒', t: 'Ajouter 2 livres', v: added, max: 2 },
    { e: '💬', t: 'Noter une citation', v: noted, max: 1 },
  ];
}

/* ───────────────────────── UI de base ───────────────────────── */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2300);
}
function confetti() {
  const fx = $('#fx'); const cols = ['#8b6bff', '#ff5fa2', '#ffb547', '#34d399', '#4cc9f0'];
  for (let i = 0; i < 44; i++) {
    const el = document.createElement('i');
    el.style.left = Math.random() * 100 + '%'; el.style.background = cols[i % cols.length];
    el.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); el.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    el.style.animationDelay = Math.random() * .35 + 's'; el.style.animationDuration = (1.4 + Math.random() * 1.2) + 's';
    fx.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
}
function applyTheme() { document.documentElement.dataset.theme = S.settings.theme; const m = $('meta[name=theme-color]'); if (m) m.content = S.settings.theme === 'light' ? '#f1f1f8' : '#0b0b14'; }

function cover(b, o = {}) {
  const hue = hash(b.title) % 360;
  const vol = b.volume && o.vol !== false ? `<span class="vol">T${esc(b.volume)}</span>` : '';
  const tick = b.status === 'read' && !b.wishlist && o.tick !== false ? '<span class="tick">✓</span>' : '';
  return `<div class="cover"><div class="cover-fb" style="--h:${hue}"><span>${esc(b.title)}</span></div>${b.cover ? `<img loading="lazy" referrerpolicy="no-referrer" src="${esc(b.cover)}" alt="" onerror="this.remove()">` : ''}${vol}${tick}</div>`;
}
const stars = (n) => `<span class="stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
function ring(pct, label, sub, grad = 'g1') {
  const r = 42, c = 2 * Math.PI * r; const p = clamp(pct, 0, 1);
  return `<div class="ring"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="${r}"/><circle class="p" cx="50" cy="50" r="${r}" stroke="url(#${grad})" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg><div class="c"><b>${label}</b><small>${sub}</small></div></div>`;
}

/* ───────────────────────── vues principales ───────────────────────── */
const app = $('#app');
function render() {
  applyTheme();
  const v = S.ui.view;
  $$('#tabbar [data-tab]').forEach((b) => { b.classList.toggle('on', b.dataset.tab === v); const k = { home: 'home', lib: 'lib', wish: 'heart', stats: 'stats' }[b.dataset.tab]; if (!b.innerHTML) b.innerHTML = I[k]; });
  const fab = $('#tabbar .fab'); if (!fab.innerHTML) fab.innerHTML = I.plus;
  const html = { home: viewHome, lib: viewLib, wish: viewWish, stats: viewStats }[v]();
  app.innerHTML = `<div class="view">${html}</div>`;
}

function viewHome() {
  const o = owned(), lv = level(), st = streak();
  const reading = o.filter((b) => b.status === 'reading');
  const toread = o.filter((b) => b.status === 'toread');
  const year = String(new Date().getFullYear());
  const doneYear = o.filter((b) => b.status === 'read' && (b.finishedAt || '').startsWith(year)).length;
  const goal = S.settings.goal || 0;
  const ms = missions();
  const hr = new Date().getHours();
  const hi = hr < 6 ? 'Bonne nuit' : hr < 18 ? 'Bonjour' : 'Bonsoir';
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const pagesRead = S.log.reduce((a, l) => a + l.p, 0);

  const readingCards = reading.length ? `<div class="scroller">${reading.map((b) => {
    const pct = b.pages ? clamp(b.progress / b.pages, 0, 1) : 0;
    return `<div class="reading">
      <div data-act="open" data-id="${b.id}" style="cursor:pointer">${cover(b)}</div>
      <div class="info">
        <h4>${esc(b.title)}</h4><div class="auth">${esc(b.author || 'Auteur inconnu')}</div>
        <div class="bar"><i style="width:${Math.round(pct * 100)}%"></i></div>
        <div class="meta"><span><b>${b.progress}</b>${b.pages ? ' / ' + b.pages : ''} p.</span><span>${b.pages ? Math.round(pct * 100) + ' %' : ''}</span></div>
        <div class="quick"><button class="pill sm" data-act="pg" data-id="${b.id}" data-d="10">+10</button><button class="pill sm" data-act="pg" data-id="${b.id}" data-d="25">+25</button><button class="pill sm pri" data-act="finish" data-id="${b.id}">Terminé ✓</button></div>
      </div></div>`;
  }).join('')}</div>` : (toread.length
    ? `<div class="sub" style="margin:-4px 0 12px">Rien en cours. Qu'est-ce qui te tente ?</div><div class="hscroll">${toread.slice(0, 8).map((b) => `<div class="mini" data-act="start" data-id="${b.id}">${cover(b)}<p>${esc(b.title)}</p></div>`).join('')}</div>`
    : `<div class="sub">Ajoute un livre pour commencer ta première lecture.</div>`);

  const nextBadge = badgeDefs().find((b) => !b.ok);

  return `
  <div class="top"><div class="logo">${I.logo}<b>Lectopia</b></div><button class="icon-btn" data-act="settings" aria-label="Réglages">${I.gear}</button></div>
  <div class="hello"><h1>${hi}${S.settings.name ? ', ' + esc(S.settings.name) : ''} 👋</h1><p>${date}</p></div>
  <div class="bento">
    <section class="glass card span2 tint-v"><h3>📖 En cours ${reading.length > 1 ? `<span class="muted">${reading.length} livres</span>` : ''}</h3>${readingCards}</section>

    <section class="glass card"><h3>Objectif ${year}</h3>
      ${ring(goal ? doneYear / goal : 0, `${doneYear}<span style="font-size:14px;opacity:.6">/${goal || '–'}</span>`, 'livres lus', 'g3')}
    </section>
    <section class="glass card tint-a" style="display:flex;flex-direction:column;justify-content:space-between"><h3>Série</h3>
      <div><div class="big">🔥 ${st}</div><div class="sub">${st > 1 ? 'jours de lecture d\'affilée' : st === 1 ? 'jour de lecture' : 'Lis quelques pages !'}</div></div>
      <div class="sub" style="margin-top:12px">Record : <b style="color:var(--text)">${bestStreak()} j</b></div>
    </section>

    <section class="glass card span2 tint-p"><h3>Niveau ${lv.l} <span class="muted">${lv.x} XP</span></h3>
      <div class="row-between" style="margin-bottom:10px"><div style="font-size:20px;font-weight:900;letter-spacing:-.03em">${levelName(lv.l)}</div><div class="sub" style="margin:0">→ ${lv.to} XP</div></div>
      <div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div>
      ${nextBadge ? `<div class="sub mt">Prochain badge : ${nextBadge.e} <b style="color:var(--text)">${nextBadge.n}</b> — ${nextBadge.d}</div>` : ''}
    </section>

    <section class="glass card span2"><h3>Missions de la semaine</h3>
      ${ms.map((m) => { const d = m.v >= m.max; return `<div class="mission ${d ? 'done' : ''}"><div class="ic">${d ? '✓' : m.e}</div><div class="tx"><b>${m.t}</b><div class="bar ${d ? 'g' : ''}"><i style="width:${Math.round(clamp(m.v / m.max, 0, 1) * 100)}%"></i></div></div><div class="n">${Math.min(m.v, m.max)}/${m.max}</div></div>`; }).join('')}
    </section>

    <section class="glass card span2"><h3>Ma collection</h3>
      <div class="tiles">
        <div class="tile"><b>${o.length}</b><span>livres</span></div>
        <div class="tile"><b>${pagesRead.toLocaleString('fr-FR')}</b><span>pages lues</span></div>
        <div class="tile"><b>${wishes().length}</b><span>wishlist</span></div>
      </div>
    </section>

    ${toread.length && reading.length ? `<section class="glass card span2"><h3>À lire ensuite <a data-act="goto" data-tab="lib" data-status="toread">Tout voir</a></h3>
      <div class="hscroll">${toread.slice(0, 10).map((b) => `<div class="mini" data-act="open" data-id="${b.id}">${cover(b)}<p>${esc(b.title)}</p></div>`).join('')}</div></section>` : ''}

    ${!o.length ? `<section class="glass card span2 empty" style="padding:30px 20px"><div class="em">📚</div><h3 style="text-transform:none;letter-spacing:0;display:block;font-size:18px">Ta bibliothèque est vide</h3><p>Scanne le code-barres d'un livre ou cherche-le par titre.</p><button class="pill pri" data-act="add">Ajouter mon premier livre</button></section>` : ''}
  </div>`;
}

function filteredBooks() {
  let list = owned();
  const { type, status, sort } = S.ui;
  if (type !== 'all') list = list.filter((b) => b.type === type);
  if (status !== 'all') list = list.filter((b) => b.status === status);
  if (q) { const n = norm(q); list = list.filter((b) => norm(`${b.title} ${b.author} ${b.series} ${b.publisher}`).includes(n)); }
  const cmp = {
    recent: (a, b) => 0, // l'ordre du tableau = plus récents d'abord
    title: (a, b) => norm(a.title).localeCompare(norm(b.title)),
    author: (a, b) => norm(a.author).localeCompare(norm(b.author)) || norm(a.title).localeCompare(norm(b.title)),
    rating: (a, b) => b.rating - a.rating,
  }[sort];
  return [...list].sort(cmp);
}

function viewLib() {
  const { type, status, sort, mode } = S.ui;
  const counts = (t) => (t === 'all' ? owned().length : owned().filter((b) => b.type === t).length);
  return `
  <div class="page-title">Bibliothèque <small id="libCount"></small></div>
  <label class="search glass">${I.search}<input id="q" type="search" placeholder="Titre, auteur, série…" value="${esc(q)}" autocomplete="off" data-in="q"></label>
  <div class="chips">${['all', ...Object.keys(TYPES)].map((t) => `<button class="chip ${type === t ? 'on' : ''}" data-act="ftype" data-v="${t}">${t === 'all' ? 'Tout' : TYPES[t].emoji + ' ' + TYPES[t].plural} · ${counts(t)}</button>`).join('')}</div>
  <div class="chips">${[['all', 'Tous'], ['toread', 'À lire'], ['reading', 'En cours'], ['read', 'Lus']].map(([k, l]) => `<button class="chip ${status === k ? 'on' : ''}" data-act="fstatus" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="toolbar">
    <select data-ch="sort" aria-label="Tri">${[['recent', 'Plus récents'], ['title', 'Titre A→Z'], ['author', 'Auteur A→Z'], ['rating', 'Mieux notés']].map(([k, l]) => `<option value="${k}" ${sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <div class="seg">${[['grid', '▦'], ['list', '☰'], ['series', '🧩']].map(([k, l]) => `<button class="${mode === k ? 'on' : ''}" data-act="fmode" data-v="${k}" aria-label="${k}">${l}</button>`).join('')}</div>
  </div>
  <div id="libList">${libList()}</div>`;
}
function libList() {
  const list = filteredBooks(); const mode = S.ui.mode;
  const cnt = $('#libCount'); if (cnt) cnt.textContent = list.length + (list.length > 1 ? ' livres' : ' livre');
  if (mode === 'series') return seriesView(list);
  if (!list.length) return owned().length
    ? `<div class="empty"><div class="em">🔎</div><h3>Aucun résultat</h3><p>Essaie un autre filtre ou une autre recherche.</p></div>`
    : `<div class="empty"><div class="em">📚</div><h3>C'est tout vide ici</h3><p>Ajoute tes livres en les scannant ou en les cherchant par titre.</p><button class="pill pri" data-act="add">Ajouter un livre</button></div>`;
  if (mode === 'list') return `<div class="list">${list.map((b, i) => `
    <div class="row glass" data-act="open" data-id="${b.id}" style="animation-delay:${Math.min(i, 12) * 25}ms">${cover(b, { tick: false })}
      <div class="tx"><b>${esc(b.title)}</b><span>${esc(b.author || '—')}</span>
      <div><span class="badge ${b.status === 'read' ? 'g' : b.status === 'reading' ? 'a' : ''}" style="display:inline-block;margin-top:5px">${STATUS[b.status]}</span><span class="badge v">${TYPES[b.type].label}</span>${b.rating ? stars(b.rating) : ''}</div></div></div>`).join('')}</div>`;
  return `<div class="grid">${list.map((b, i) => `
    <div class="item" data-act="open" data-id="${b.id}" style="animation-delay:${Math.min(i, 15) * 20}ms">${cover(b)}
      <div class="t">${esc(b.title)}</div><div class="a">${esc(b.author || '—')}</div>
      ${b.status === 'reading' && b.pages ? `<div class="bar pbar"><i style="width:${Math.round(clamp(b.progress / b.pages, 0, 1) * 100)}%"></i></div>` : ''}</div>`).join('')}</div>`;
}
function seriesView(list) {
  const map = {};
  list.filter((b) => b.series).forEach((b) => { (map[b.series] ||= []).push(b); });
  const names = Object.keys(map).sort((a, b) => norm(a).localeCompare(norm(b)));
  const loose = list.filter((b) => !b.series).length;
  if (!names.length) return `<div class="empty"><div class="em">🧩</div><h3>Aucune série</h3><p>Les livres dont le titre contient « Tome 3 » ou dont tu renseignes la série apparaîtront ici, avec les tomes qu'il te manque.</p></div>`;
  return names.map((n) => {
    const bs = map[n]; const vols = bs.map((b) => parseInt(b.volume, 10)).filter(Boolean);
    const total = S.series[n]?.total || 0; const max = Math.max(total, ...vols, 0);
    const has = new Map(bs.map((b) => [parseInt(b.volume, 10), b]));
    let chips = '';
    for (let i = 1; i <= max; i++) {
      const b = has.get(i);
      chips += b ? `<button class="vol ${b.status === 'read' ? 'rd' : ''}" data-act="open" data-id="${b.id}">${i}</button>`
        : `<button class="vol miss" data-act="missing" data-s="${esc(n)}" data-n="${i}" title="Tome manquant">${i}</button>`;
    }
    const noVol = bs.filter((b) => !parseInt(b.volume, 10));
    chips += noVol.map((b) => `<button class="vol" data-act="open" data-id="${b.id}">★</button>`).join('');
    const missing = max ? max - vols.length : 0;
    return `<section class="glass series"><header><h4>${esc(n)}</h4><small>${bs.length}${total ? '/' + total : ''} tome${bs.length > 1 ? 's' : ''}${missing ? ` · <span style="color:var(--amber)">${missing} manquant${missing > 1 ? 's' : ''}</span>` : ''}</small></header>
      <div class="vols">${chips}</div>
      <div class="row-between mt"><span class="sub" style="margin:0">Touche un tome manquant pour le mettre en wishlist</span><button class="link" data-act="seriestotal" data-s="${esc(n)}">${total ? 'Total : ' + total : 'Définir le total'}</button></div></section>`;
  }).join('') + (loose ? `<p class="hint">+ ${loose} livre${loose > 1 ? 's' : ''} sans série</p>` : '');
}

function viewWish() {
  const list = wishes();
  return `<div class="page-title">Wishlist <small>${list.length}</small></div>
  <p class="sub mb" style="margin-top:-6px">Les livres que tu veux acheter. Ils ne comptent pas dans ta bibliothèque.</p>
  ${list.length ? `<div class="list">${list.map((b, i) => `
    <div class="row glass" style="animation-delay:${Math.min(i, 12) * 25}ms"><div data-act="open" data-id="${b.id}" style="width:52px;flex:none">${cover(b)}</div>
      <div class="tx" data-act="open" data-id="${b.id}"><b>${esc(b.title)}</b><span>${esc(b.author || '—')}</span><span class="badge v">${TYPES[b.type].label}</span></div>
      <div style="display:flex;flex-direction:column;gap:6px"><button class="pill sm pri" data-act="bought" data-id="${b.id}">Acheté ✓</button><button class="pill sm danger" data-act="del" data-id="${b.id}">Retirer</button></div></div>`).join('')}</div>`
    : `<div class="empty"><div class="em">🎁</div><h3>Wishlist vide</h3><p>Repère un livre en librairie, scanne-le : tu sauras tout de suite si tu l'as déjà.</p><button class="pill pri" data-act="add">Chercher un livre</button></div>`}`;
}

function viewStats() {
  const o = owned(), read = o.filter((b) => b.status === 'read');
  const year = new Date().getFullYear();
  const perMonth = Array(12).fill(0);
  read.forEach((b) => { if ((b.finishedAt || '').startsWith(String(year))) perMonth[+b.finishedAt.slice(5, 7) - 1]++; });
  const maxM = Math.max(1, ...perMonth);
  const rated = o.filter((b) => b.rating);
  const avg = rated.length ? (rated.reduce((a, b) => a + b.rating, 0) / rated.length).toFixed(1) : '–';
  const pagesRead = S.log.reduce((a, l) => a + l.p, 0);
  const totalPages = read.reduce((a, b) => a + (b.pages || 0), 0);
  const byType = Object.keys(TYPES).map((t) => [t, o.filter((b) => b.type === t).length]).filter((x) => x[1]);
  const maxT = Math.max(1, ...byType.map((x) => x[1]));
  const au = {}; o.forEach((b) => { if (b.author) (au[b.author] ||= []).push(b); });
  const top = Object.entries(au).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
  const badges = badgeDefs();
  const lv = level();
  return `<div class="page-title">Statistiques <small>niv. ${lv.l}</small></div>
  <div class="bento">
    <section class="glass card tint-v"><div class="big">${read.length}</div><div class="sub">livres lus</div></section>
    <section class="glass card tint-g"><div class="big">${(Math.max(pagesRead, totalPages)).toLocaleString('fr-FR')}</div><div class="sub">pages lues</div></section>
    <section class="glass card tint-a"><div class="big">${avg}<span style="font-size:18px">★</span></div><div class="sub">note moyenne</div></section>
    <section class="glass card tint-p"><div class="big">${o.length}</div><div class="sub">livres possédés</div></section>

    <section class="glass card span2"><h3>Livres terminés en ${year}</h3>
      <div class="bars">${perMonth.map((n, i) => `<div><em>${n || ''}</em><i class="${n ? '' : 'z'}" style="height:${n ? Math.round(n / maxM * 78) + 8 : 4}%"></i><span>${MONTHS[i][0]}</span></div>`).join('')}</div></section>

    <section class="glass card span2"><h3>Répartition</h3>
      ${byType.length ? byType.map(([t, n]) => `<div class="hbar"><span>${TYPES[t].emoji} ${TYPES[t].plural}</span><div class="bar"><i style="width:${n / maxT * 100}%"></i></div><b>${n}</b></div>`).join('') : '<p class="sub">Pas encore de données.</p>'}</section>

    ${top.length ? `<section class="glass card span2"><h3>Auteurs les plus présents</h3>${top.map(([a, bs]) => `<div class="hbar"><span style="width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a)}</span><div class="bar a"><i style="width:${bs.length / top[0][1].length * 100}%"></i></div><b>${bs.length}</b></div>`).join('')}</section>` : ''}

    <section class="glass card span2"><h3>Badges <span class="muted">${badges.filter((b) => b.ok).length}/${badges.length}</span></h3>
      <div class="badges">${badges.map((b) => `<div class="bdg ${b.ok ? '' : 'lock'}"><div class="e">${b.e}</div><b>${b.n}</b><small>${b.d}</small></div>`).join('')}</div></section>
  </div>`;
}

/* ───────────────────────── feuilles (sheets) ───────────────────────── */
const sheets = $('#sheets');
function openSheet(title, body, { onClose, id } = {}) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  if (id) ov.dataset.sid = id;
  ov.innerHTML = `<div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="grab"></div>
    <div class="sheet-head"><h2>${esc(title)}</h2><button class="x" data-act="close" aria-label="Fermer">✕</button></div><div class="sheet-body">${body}</div></div>`;
  ov._onClose = onClose;
  ov.addEventListener('click', (e) => { if (e.target === ov) closeSheet(ov); });
  sheets.appendChild(ov); document.body.style.overflow = 'hidden';
  return ov;
}
function closeSheet(ov) {
  ov = ov || sheets.lastElementChild; if (!ov) return;
  const s = $('.sheet', ov); s.classList.add('closing');
  setTimeout(() => { ov._onClose && ov._onClose(); ov.remove(); if (!sheets.children.length) document.body.style.overflow = ''; }, 200);
}
const topSheet = () => sheets.lastElementChild;

function askText(title, value, cb, type = 'text') {
  const ov = openSheet(title, `<input class="input" id="askIn" type="${type}" value="${esc(value || '')}" ${type === 'number' ? 'inputmode="numeric"' : ''}><div class="actions"><button class="pill pri" id="askOk">Valider</button></div>`);
  const inp = $('#askIn', ov); setTimeout(() => inp.focus(), 300);
  const ok = () => { cb(inp.value.trim()); closeSheet(ov); };
  $('#askOk', ov).onclick = ok; inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
}
function confirmSheet(title, text, label, cb) {
  const ov = openSheet(title, `<p class="sub" style="font-size:15px;line-height:1.5">${text}</p><div class="actions"><button class="pill danger" id="cfOk">${label}</button><button class="pill" data-act="close">Annuler</button></div>`);
  $('#cfOk', ov).onclick = () => { cb(); closeSheet(ov); };
}

/* — détail d'un livre — */
function detailHTML(b) {
  const pct = b.pages ? clamp(b.progress / b.pages, 0, 1) : 0;
  return `
  <div class="hero">${cover(b, { tick: false })}
    <div class="tx"><h2>${esc(b.title)}</h2><div class="auth">${esc(b.author || 'Auteur inconnu')}</div>
      <div class="meta">${TYPES[b.type].emoji} ${TYPES[b.type].label}${b.series ? ` · ${esc(b.series)}${b.volume ? ' T' + esc(b.volume) : ''}` : ''}<br>${[b.publisher, b.year, b.pages ? b.pages + ' p.' : ''].filter(Boolean).map(esc).join(' · ')}${b.isbn ? `<br>ISBN ${esc(b.isbn)}` : ''}</div>
    </div></div>

  ${b.wishlist ? `<div class="actions" style="margin:0 0 6px"><button class="pill pri" data-act="bought" data-id="${b.id}">J'ai acheté ce livre ✓</button></div>` : `
  <div class="field-l">Statut</div>
  <div class="seg full">${Object.entries(STATUS).map(([k, l]) => `<button class="${b.status === k ? 'on' : ''}" data-act="status" data-id="${b.id}" data-v="${k}">${l}</button>`).join('')}</div>

  ${b.status !== 'toread' || b.progress ? `<div class="field-l">Progression <span>${b.pages ? Math.round(pct * 100) + ' %' : ''}</span></div>
  <div class="prog-row"><input class="input" type="number" inputmode="numeric" min="0" ${b.pages ? `max="${b.pages}"` : ''} value="${b.progress}" data-ch="setpg" data-id="${b.id}"><span class="muted">${b.pages ? '/ ' + b.pages + ' pages' : 'pages'}</span>
    <button class="pill sm" data-act="pg" data-id="${b.id}" data-d="10">+10</button><button class="pill sm" data-act="pg" data-id="${b.id}" data-d="25">+25</button></div>
  ${b.pages ? `<div class="bar mt"><i style="width:${Math.round(pct * 100)}%"></i></div>` : ''}` : ''}

  <div class="field-l">Ma note</div>
  <div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button class="${b.rating >= n ? 'on' : ''}" data-act="rate" data-id="${b.id}" data-v="${n}" aria-label="${n} étoiles">★</button>`).join('')}</div>`}

  <div class="field-l">Notes personnelles</div>
  <textarea class="textarea" placeholder="Mon avis, mes impressions…" data-in="notes" data-id="${b.id}">${esc(b.notes)}</textarea>

  <div class="field-l">Citations préférées <span>${b.quotes.length}</span></div>
  ${b.quotes.map((x, i) => `<div class="quote">${esc(x.t)}<small>${x.p ? 'p. ' + esc(x.p) + ' · ' : ''}${x.d}</small><button data-act="delquote" data-id="${b.id}" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')}
  <div class="prog-row"><input class="input" id="quoteIn" placeholder="Ajouter une citation…" style="flex:1;width:auto;text-align:left"><input class="input" id="quoteP" placeholder="p." inputmode="numeric" style="width:64px"><button class="pill pri sm" data-act="addquote" data-id="${b.id}">＋</button></div>

  ${!b.wishlist ? `<div class="field-l">Prêt</div>
  <div class="prog-row"><input class="input" placeholder="Prêté à… (laisse vide si non)" value="${esc(b.lentTo)}" data-in="lentTo" data-id="${b.id}" style="flex:1;width:auto;text-align:left"></div>` : ''}

  ${b.desc ? `<details class="mt"><summary class="field-l" style="cursor:pointer;margin-top:18px">Résumé</summary><p class="sub" style="line-height:1.5;font-size:14px">${esc(b.desc.replace(/<[^>]+>/g, ''))}</p></details>` : ''}

  <div class="actions"><button class="pill" data-act="edit" data-id="${b.id}">✏️ Modifier la fiche</button><button class="pill danger" data-act="del" data-id="${b.id}">🗑 Supprimer</button></div>
  ${b.startedAt || b.finishedAt ? `<p class="hint mt">${b.startedAt ? 'Commencé le ' + fmt(b.startedAt) : ''}${b.finishedAt ? ' · Terminé le ' + fmt(b.finishedAt) : ''}</p>` : ''}`;
}
const fmt = (s) => new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });

function openDetail(id) {
  const b = byId(id); if (!b) return;
  openSheet(b.wishlist ? 'Wishlist' : 'Fiche livre', detailHTML(b), { id: 'detail:' + id });
}
function refreshDetail(id) {
  const ov = $(`[data-sid="detail:${id}"]`); const b = byId(id);
  if (ov && b) { const body = $('.sheet-body', ov); const st = body.scrollTop; body.innerHTML = detailHTML(b); body.scrollTop = st; }
  render();
}

/* — logique de lecture — */
function setStatus(b, st, silent) {
  const prev = b.status; if (prev === st) return;
  b.status = st;
  if (st === 'reading') { if (!b.startedAt) b.startedAt = today(); b.finishedAt = ''; }
  if (st === 'read') {
    if (!b.startedAt) b.startedAt = today();
    b.finishedAt = today();
    if (b.pages) b.progress = b.pages;
    logPages(b.id, 0); // compte pour la série
    if (!silent) { confetti(); toast('Livre terminé ! 🎉'); }
  }
  if (st === 'toread') { b.finishedAt = ''; }
  vibrate(); save();
}
function addPages(b, d) {
  const np = b.pages ? clamp(b.progress + d, 0, b.pages) : Math.max(0, b.progress + d);
  const delta = np - b.progress; if (delta <= 0) return;
  b.progress = np; logPages(b.id, delta);
  if (b.status === 'toread') { b.status = 'reading'; b.startedAt = b.startedAt || today(); }
  if (b.pages && np >= b.pages) setStatus(b, 'read'); else toast(`+${delta} pages 📖`);
  vibrate(8); save();
}

/* — formulaire manuel / édition — */
function formHTML(b) {
  return `<div class="form">
    <div class="full"><label>Titre *</label><input class="input" name="title" value="${esc(b.title)}" required></div>
    <div class="full"><label>Auteur</label><input class="input" name="author" value="${esc(b.author)}"></div>
    <div><label>Type</label><select class="select" name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${b.type === k ? 'selected' : ''}>${v.emoji} ${v.label}</option>`).join('')}</select></div>
    <div><label>Pages</label><input class="input" name="pages" type="number" inputmode="numeric" value="${b.pages || ''}"></div>
    <div><label>Série</label><input class="input" name="series" value="${esc(b.series)}"></div>
    <div><label>N° de tome</label><input class="input" name="volume" inputmode="numeric" value="${esc(b.volume)}"></div>
    <div><label>Éditeur</label><input class="input" name="publisher" value="${esc(b.publisher)}"></div>
    <div><label>Année</label><input class="input" name="year" inputmode="numeric" value="${esc(b.year)}"></div>
    <div class="full"><label>ISBN</label><input class="input" name="isbn" inputmode="numeric" value="${esc(b.isbn)}"></div>
    <div class="full"><label>Couverture (lien image)</label><input class="input" name="cover" type="url" placeholder="https://…" value="${esc(b.cover)}"></div>
  </div>`;
}
function openForm(id) {
  const editing = id ? byId(id) : null; const b = editing || newBook({});
  const ov = openSheet(editing ? 'Modifier la fiche' : 'Ajout manuel', formHTML(b) + `<div class="actions"><button class="pill pri" id="fSave">${editing ? 'Enregistrer' : 'Ajouter à ma bibliothèque'}</button>${editing ? '' : '<button class="pill" id="fWish">♡ Wishlist</button>'}</div>`);
  const read = () => { const o = {}; $$('[name]', ov).forEach((el) => { o[el.name] = el.value.trim(); }); o.pages = parseInt(o.pages, 10) || 0; return o; };
  const go = (wl) => {
    const o = read(); if (!o.title) { toast('Il faut au moins un titre'); return; }
    if (editing) { Object.assign(editing, o); save(); closeSheet(ov); refreshDetail(editing.id); toast('Fiche mise à jour ✓'); return; }
    const sv = !o.series && parseSeries(o.title); if (sv) { o.series = sv.series; o.volume = o.volume || sv.volume; }
    const dup = findDup(o);
    const create = () => { addBook(Object.assign(o, { wishlist: wl })); closeSheet(ov); render(); toast(wl ? 'Ajouté à la wishlist ♡' : 'Ajouté à ta bibliothèque ✓'); };
    if (dup && !dup.wishlist) confirmSheet('Déjà dans ta bibliothèque', `« ${esc(dup.title)} » est déjà dans ta bibliothèque. L'ajouter quand même ?`, 'Ajouter un doublon', create);
    else create();
  };
  $('#fSave', ov).onclick = () => go(false);
  const w = $('#fWish', ov); if (w) w.onclick = () => go(true);
}

/* ───────────────────────── recherche en ligne ───────────────────────── */
async function fetchT(url, ms = 9000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); }
}
const isIsbn = (s) => /^(\d{9}[\dXx]|\d{13})$/.test(String(s).replace(/[-\s]/g, ''));
function gb(it) {
  const v = it.volumeInfo || {}; const ids = v.industryIdentifiers || [];
  const i = ids.find((x) => x.type === 'ISBN_13') || ids.find((x) => x.type === 'ISBN_10');
  let cv = (v.imageLinks && (v.imageLinks.thumbnail || v.imageLinks.smallThumbnail)) || '';
  cv = cv.replace('http://', 'https://').replace('&edge=curl', '');
  const isbn = i ? i.identifier : '';
  if (!cv && isbn) cv = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`;
  return { title: v.title || '', author: (v.authors || []).join(', '), cover: cv, isbn, pages: v.pageCount || 0, year: (v.publishedDate || '').slice(0, 4), publisher: v.publisher || '', desc: v.description || '', cats: (v.categories || []).join(' ') };
}
async function searchBooks(text) {
  const raw = text.trim(); const code = raw.replace(/[-\s]/g, '');
  const query = isIsbn(code) ? `isbn:${code}` : raw;
  let items = [];
  try {
    const j = await fetchT(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20&printType=books`);
    items = (j.items || []).map(gb).filter((x) => x.title);
  } catch (e) { /* on tente Open Library */ }
  if (!items.length) {
    try {
      const f = 'title,author_name,cover_i,first_publish_year,number_of_pages_median,isbn,publisher';
      const u = isIsbn(code) ? `https://openlibrary.org/search.json?isbn=${code}&limit=10&fields=${f}` : `https://openlibrary.org/search.json?q=${encodeURIComponent(raw)}&limit=20&fields=${f}`;
      const j = await fetchT(u);
      items = (j.docs || []).map((d) => ({ title: d.title || '', author: (d.author_name || []).join(', '), cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : '', isbn: (d.isbn || []).find((x) => x.length === 13) || (d.isbn || [])[0] || '', pages: d.number_of_pages_median || 0, year: d.first_publish_year || '', publisher: (d.publisher || [])[0] || '', desc: '', cats: '' })).filter((x) => x.title);
    } catch (e) { return { items: [], error: true }; }
  }
  // dédoublonnage par ISBN / titre
  const seen = new Set(); items = items.filter((x) => { const k = x.isbn || norm(x.title + x.author); if (seen.has(k)) return false; seen.add(k); return true; });
  return { items, error: false };
}

/* — feuille d'ajout — */
const A = { tab: 'search', results: [], loading: false, msg: '', ov: null };
let stopCam = null;
function openAdd(tab = 'search') {
  A.tab = tab; A.results = []; A.loading = false; A.msg = '';
  A.ov = openSheet('Ajouter un livre', '<div id="addBody"></div>', { onClose: () => { stopScan(); A.ov = null; render(); } });
  renderAdd();
}
function renderAdd() {
  const body = $('#addBody', A.ov); if (!body) return;
  const seg = `<div class="seg full mb">${[['search', '🔎 Chercher'], ['scan', '📷 Scanner'], ['manual', '✏️ Manuel']].map(([k, l]) => `<button class="${A.tab === k ? 'on' : ''}" data-act="addtab" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (A.tab === 'manual') { stopScan(); closeSheet(A.ov); A.ov = null; openForm(); return; }
  if (A.tab === 'search') {
    body.innerHTML = seg + `<label class="search glass" style="margin-bottom:10px">${I.search}<input id="aq" type="search" placeholder="Titre, auteur ou ISBN…" autocomplete="off" enterkeyhint="search" value="${esc(A.q || '')}"></label><div id="aRes">${resHTML()}</div>`;
    const inp = $('#aq', body); let t; if (!A.results.length) setTimeout(() => inp.focus(), 350);
    inp.oninput = () => { clearTimeout(t); A.q = inp.value; t = setTimeout(() => runSearch(inp.value), 450); };
    inp.onkeydown = (e) => { if (e.key === 'Enter') { clearTimeout(t); runSearch(inp.value); inp.blur(); } };
  } else {
    body.innerHTML = seg + `<div id="scanBox"><div class="msg">Démarrage de la caméra…</div></div><div id="aRes">${resHTML()}</div>
      <div class="prog-row mt"><input class="input" id="isbnIn" placeholder="…ou tape l'ISBN" inputmode="numeric" style="flex:1;width:auto;text-align:left"><button class="pill pri sm" id="isbnGo">OK</button></div>
      <p class="hint">Astuce en librairie : scanne le code-barres pour savoir si tu as déjà le livre.</p>`;
    $('#isbnGo', body).onclick = () => { const v = $('#isbnIn', body).value; if (v.trim()) onCode(v); };
    if (!A.results.length) startScan(); else $('#scanBox', body).innerHTML = `<div class="msg"><button class="pill pri" data-act="rescan">📷 Scanner un autre livre</button></div>`;
  }
}
function resHTML() {
  if (A.loading) return '<div class="spin"></div>';
  if (A.msg) return `<p class="hint">${A.msg}</p>`;
  return A.results.map((c, i) => {
    const dup = findDup(c); const isbn = c.isbn;
    let btns;
    if (dup && !dup.wishlist) btns = `<span class="badge g" style="margin:0;text-align:center">✓ Déjà possédé</span>`;
    else if (dup && dup.wishlist) btns = `<span class="badge a" style="margin:0;text-align:center">♡ Wishlist</span><button class="pill sm pri" data-act="bought" data-id="${dup.id}">Acheté</button>`;
    else btns = `<button class="pill sm pri" data-act="addc" data-i="${i}" data-wl="0">＋ Biblio</button><button class="pill sm" data-act="addc" data-i="${i}" data-wl="1">♡</button>`;
    return `<div class="res">${cover({ title: c.title, cover: c.cover, volume: '' }, { vol: false })}<div class="tx"><b>${esc(c.title)}</b><span>${esc(c.author || '—')}</span><span>${[c.publisher, c.year, c.pages ? c.pages + ' p.' : ''].filter(Boolean).map(esc).join(' · ')}</span></div><div class="btns">${btns}</div></div>`;
  }).join('');
}
async function runSearch(text) {
  if (!text.trim() || text.trim().length < 2) { A.results = []; A.msg = ''; A.loading = false; paintRes(); return; }
  if (!navigator.onLine) { A.msg = 'Pas de connexion : la recherche en ligne a besoin d\'internet. Tu peux utiliser l\'ajout manuel.'; A.results = []; paintRes(); return; }
  A.loading = true; A.msg = ''; paintRes();
  const mine = text; const r = await searchBooks(text);
  if (A.q !== undefined && A.tab === 'search' && $('#aq') && $('#aq').value !== mine) return; // une recherche plus récente est en cours
  A.loading = false; A.results = r.items;
  A.msg = r.error ? 'Impossible de joindre le service de recherche. Réessaie ou ajoute le livre à la main.' : (!r.items.length ? 'Aucun résultat. Essaie avec moins de mots, ou ajoute-le manuellement.' : '');
  paintRes();
}
function paintRes() { const r = $('#aRes'); if (r) r.innerHTML = resHTML(); }

/* — scanner de code-barres — */
function stopScan() { if (stopCam) { try { stopCam(); } catch (e) { /* ignore */ } stopCam = null; } }
let zxingP;
function loadZXing() {
  if (window.ZXing) return Promise.resolve();
  return zxingP ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'; s.onload = res; s.onerror = () => { zxingP = null; rej(new Error('zxing')); }; document.head.appendChild(s); });
}
async function startScan() {
  stopScan();
  const box = $('#scanBox'); if (!box) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { box.innerHTML = '<div class="msg">La caméra n\'est pas disponible ici (HTTPS requis).<br>Tape l\'ISBN ci-dessous.</div>'; return; }
  box.innerHTML = '<video playsinline muted autoplay></video><div class="scan-frame"></div>';
  const video = $('video', box); let alive = true, found = false;
  const hit = (code) => { if (found) return; found = true; vibrate(30); stopScan(); const b = $('#scanBox'); if (b) b.innerHTML = '<div class="msg">Code détecté ✓</div>'; onCode(code); };
  try {
    if ('BarcodeDetector' in window) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
      video.srcObject = stream; await video.play().catch(() => {});
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] });
      stopCam = () => { alive = false; stream.getTracks().forEach((t) => t.stop()); };
      const loop = async () => { if (!alive) return; try { const r = await det.detect(video); if (r.length) { hit(r[0].rawValue); return; } } catch (e) { /* frame pas prête */ } setTimeout(loop, 220); };
      loop();
    } else {
      await loadZXing();
      const reader = new ZXing.BrowserMultiFormatReader();
      stopCam = () => { alive = false; reader.reset(); };
      reader.decodeFromVideoDevice(null, video, (res) => { if (res && alive) hit(res.getText()); });
    }
  } catch (e) {
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    box.innerHTML = `<div class="msg">${denied ? 'Accès à la caméra refusé. Autorise-le dans les réglages du navigateur.' : 'Scanner indisponible sur cet appareil.'}<br>Tu peux taper l'ISBN ci-dessous.</div>`;
  }
}
async function onCode(raw) {
  const code = String(raw).replace(/[^\dXx]/g, '');
  if (!isIsbn(code)) { toast('Ce n\'est pas un code ISBN'); A.results = []; A.msg = 'Code lu : ' + esc(raw) + '. Les livres ont un code-barres qui commence par 978 ou 979.'; paintRes(); const b = $('#scanBox'); if (b) b.innerHTML = `<div class="msg"><button class="pill pri" data-act="rescan">📷 Réessayer</button></div>`; return; }
  A.loading = true; A.msg = ''; A.results = []; paintRes();
  const r = await searchBooks(code); A.loading = false; A.results = r.items.slice(0, 3);
  A.msg = r.items.length ? '' : (r.error ? 'Impossible de joindre le service de recherche (es-tu en ligne ?).' : `Aucun livre trouvé pour l'ISBN ${esc(code)}. Ajoute-le à la main.`);
  paintRes();
  const b = $('#scanBox'); if (b) b.innerHTML = `<div class="msg"><button class="pill pri" data-act="rescan">📷 Scanner un autre livre</button></div>`;
  if (r.items[0]) { const d = findDup(r.items[0]); toast(d && !d.wishlist ? 'Tu l\'as déjà ✓' : d ? 'Il est dans ta wishlist ♡' : 'Pas encore dans ta bibliothèque'); }
}

/* — réglages — */
let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
function openSettings() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  openSheet('Réglages', `
    <div class="field-l" style="margin-top:6px">Profil</div>
    <input class="input" data-in="name" placeholder="Ton prénom" value="${esc(S.settings.name)}">
    <div class="field-l">Objectif de lecture ${new Date().getFullYear()} (livres)</div>
    <input class="input" type="number" inputmode="numeric" min="0" data-in="goal" value="${S.settings.goal}">
    <div class="field-l">Thème</div>
    <div class="seg full">${[['auto', 'Auto'], ['dark', 'Sombre'], ['light', 'Clair']].map(([k, l]) => `<button class="${S.settings.theme === k ? 'on' : ''}" data-act="theme" data-v="${k}">${l}</button>`).join('')}</div>
    ${!standalone ? `<div class="field-l">Installer l'app</div>${installEvt ? '<button class="pill pri" data-act="install">📲 Installer Lectopia</button>' : `<p class="sub" style="line-height:1.5">${ios ? 'Dans Safari : bouton Partager <b>⬆︎</b> puis « Sur l\'écran d\'accueil ».' : 'Dans Chrome : menu <b>⋮</b> puis « Installer l\'application » (ou « Ajouter à l\'écran d\'accueil »).'}</p>`}` : ''}
    <div class="field-l">Mes données</div>
    <p class="sub" style="line-height:1.5;margin-bottom:10px">Tout est stocké sur ton téléphone. Fais une sauvegarde de temps en temps (et pour changer de téléphone).</p>
    <div class="actions" style="margin-top:0"><button class="pill" data-act="export">⬇︎ Sauvegarde (JSON)</button><button class="pill" data-act="exportcsv">⬇︎ Export CSV</button><button class="pill" data-act="import">⬆︎ Restaurer</button></div>
    <input type="file" id="impFile" accept="application/json,.json" hidden>
    <div class="actions"><button class="pill danger" data-act="reset">Tout effacer</button></div>
    <p class="hint mt">Lectopia · données de livres : Google Books &amp; Open Library</p>`);
  $('#impFile').onchange = (e) => importFile(e.target.files[0]);
}
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importFile(f) {
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result); if (!Array.isArray(j.books)) throw new Error('format');
      confirmSheet('Restaurer la sauvegarde', `Cette sauvegarde contient <b>${j.books.length} livres</b>. Elle remplacera ta bibliothèque actuelle.`, 'Restaurer', () => {
        S = Object.assign(defaults(), j); S.settings = Object.assign(defaults().settings, j.settings); S.ui = Object.assign(defaults().ui, j.ui);
        flush(); sheets.innerHTML = ''; document.body.style.overflow = ''; render(); toast('Sauvegarde restaurée ✓');
      });
    } catch (e) { toast('Fichier invalide'); }
  };
  r.readAsText(f);
}

/* ───────────────────────── événements ───────────────────────── */
const ACT = {
  tab: (el) => { S.ui.view = el.dataset.tab; save(); render(); scrollTo({ top: 0 }); },
  goto: (el) => { S.ui.view = el.dataset.tab; if (el.dataset.status) S.ui.status = el.dataset.status; save(); render(); scrollTo({ top: 0 }); },
  add: () => openAdd(),
  addtab: (el) => { stopScan(); A.tab = el.dataset.v; A.results = []; A.msg = ''; renderAdd(); },
  rescan: () => { A.results = []; A.msg = ''; paintRes(); startScan(); },
  close: (el) => closeSheet(el.closest('.overlay')),
  settings: () => openSettings(),
  open: (el) => openDetail(el.dataset.id),
  start: (el) => { const b = byId(el.dataset.id); setStatus(b, 'reading'); render(); toast('Bonne lecture 📖'); },
  pg: (el) => { const b = byId(el.dataset.id); addPages(b, +el.dataset.d); refreshDetail(b.id); },
  finish: (el) => { const b = byId(el.dataset.id); setStatus(b, 'read'); refreshDetail(b.id); },
  status: (el) => { const b = byId(el.dataset.id); setStatus(b, el.dataset.v); refreshDetail(b.id); },
  rate: (el) => { const b = byId(el.dataset.id); b.rating = b.rating === +el.dataset.v ? 0 : +el.dataset.v; vibrate(8); save(); refreshDetail(b.id); },
  addquote: (el) => { const b = byId(el.dataset.id); const t = $('#quoteIn').value.trim(); if (!t) return; b.quotes.push({ t, p: $('#quoteP').value.trim(), d: today() }); save(); toast('Citation ajoutée 💬'); refreshDetail(b.id); },
  delquote: (el) => { const b = byId(el.dataset.id); b.quotes.splice(+el.dataset.i, 1); save(); refreshDetail(b.id); },
  edit: (el) => openForm(el.dataset.id),
  del: (el) => { const b = byId(el.dataset.id); confirmSheet('Supprimer ce livre ?', `« ${esc(b.title)} » sera supprimé définitivement.`, 'Supprimer', () => { S.books = S.books.filter((x) => x.id !== b.id); S.log = S.log.filter((l) => l.id !== b.id); save(); $$('.overlay').forEach((o) => { if ((o.dataset.sid || '').startsWith('detail:')) o.remove(); }); document.body.style.overflow = sheets.children.length ? 'hidden' : ''; render(); toast('Livre supprimé'); }); },
  bought: (el) => { const b = byId(el.dataset.id); b.wishlist = false; b.addedAt = today(); save(); toast('Ajouté à ta bibliothèque ✓'); if (A.ov) paintRes(); if ($(`[data-sid="detail:${b.id}"]`)) refreshDetail(b.id); else render(); },
  addc: (el) => {
    const c = A.results[+el.dataset.i]; const wl = el.dataset.wl === '1';
    addBook(candToBook(c, wl)); vibrate(); toast(wl ? 'Ajouté à la wishlist ♡' : 'Ajouté à ta bibliothèque ✓'); paintRes();
  },
  ftype: (el) => { S.ui.type = el.dataset.v; save(); render(); },
  fstatus: (el) => { S.ui.status = el.dataset.v; save(); render(); },
  fmode: (el) => { S.ui.mode = el.dataset.v; save(); render(); },
  missing: (el) => {
    const s = el.dataset.s, n = el.dataset.n; const ref = S.books.find((b) => b.series === s);
    confirmSheet(`${s} — tome ${n}`, 'Ajouter ce tome manquant à ta wishlist ?', 'Ajouter à la wishlist', () => { addBook({ title: `${s} Tome ${n}`, series: s, volume: n, type: ref ? ref.type : 'manga', author: ref ? ref.author : '', publisher: ref ? ref.publisher : '', wishlist: true }); render(); toast('Tome ajouté à la wishlist ♡'); });
    $('.actions .pill.danger', topSheet()).classList.remove('danger'); $('.actions .pill', topSheet()).classList.add('pri');
  },
  seriestotal: (el) => { const s = el.dataset.s; askText(`Nombre total de tomes — ${s}`, S.series[s]?.total || '', (v) => { S.series[s] = { total: parseInt(v, 10) || 0 }; save(); render(); }, 'number'); },
  theme: (el) => { S.settings.theme = el.dataset.v; save(); applyTheme(); $$('[data-act=theme]').forEach((b) => b.classList.toggle('on', b === el)); },
  install: async () => { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; } },
  export: () => { flush(); download(`lectopia-sauvegarde-${today()}.json`, JSON.stringify(S, null, 1), 'application/json'); toast('Sauvegarde téléchargée'); },
  exportcsv: () => {
    const cols = ['title', 'author', 'type', 'series', 'volume', 'publisher', 'year', 'pages', 'isbn', 'status', 'rating', 'wishlist', 'startedAt', 'finishedAt'];
    const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    download(`lectopia-${today()}.csv`, '﻿' + [cols.join(';'), ...S.books.map((b) => cols.map((c) => cell(b[c])).join(';'))].join('\n'), 'text/csv');
  },
  import: () => $('#impFile').click(),
  reset: () => confirmSheet('Tout effacer ?', 'Tous tes livres, notes et statistiques seront supprimés de cet appareil. Pense à faire une sauvegarde avant.', 'Tout effacer', () => { S = defaults(); flush(); sheets.innerHTML = ''; document.body.style.overflow = ''; render(); toast('Données effacées'); }),
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (f) { e.stopPropagation(); f(el, e); }
});
document.addEventListener('input', (e) => {
  const el = e.target; const k = el.dataset && el.dataset.in; if (!k) return;
  if (k === 'q') { q = el.value; const l = $('#libList'); if (l) l.innerHTML = libList(); return; }
  if (k === 'notes' || k === 'lentTo') { const b = byId(el.dataset.id); if (b) { b[k] = el.value; save(); } return; }
  if (k === 'name') { S.settings.name = el.value.trim(); save(); }
  if (k === 'goal') { S.settings.goal = Math.max(0, parseInt(el.value, 10) || 0); save(); }
});
document.addEventListener('change', (e) => {
  const el = e.target; const k = el.dataset && el.dataset.ch; if (!k) return;
  if (k === 'sort') { S.ui.sort = el.value; save(); const l = $('#libList'); if (l) l.innerHTML = libList(); }
  if (k === 'setpg') {
    const b = byId(el.dataset.id); const v = Math.max(0, parseInt(el.value, 10) || 0); const np = b.pages ? Math.min(v, b.pages) : v;
    if (np > b.progress) addPages(b, np - b.progress); else { b.progress = np; save(); }
    refreshDetail(b.id);
  }
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheets.children.length) closeSheet(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && A.ov) stopScan(); });

/* ───────────────────────── démarrage ───────────────────────── */
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
