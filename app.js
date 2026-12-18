/* Lectopia v2 — bibliothèque personnelle (PWA, 100 % locale, aucune dépendance) */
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
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const vibrate = (n = 12) => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) { /* ignore */ } };
const fmtDur = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)}`);
const fmt = (s) => new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const money = (n) => (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
const num = (v) => parseFloat(String(v).replace(',', '.')) || 0;
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
const MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

const TYPES = {
  roman: { label: 'Roman', plural: 'Romans', emoji: '📖' },
  livre: { label: 'Livre', plural: 'Livres', emoji: '📘' },
  manga: { label: 'Manga', plural: 'Mangas', emoji: '🍥' },
  bd: { label: 'BD / Comics', plural: 'BD', emoji: '💭' },
};
const STATUS = { toread: 'À lire', reading: 'En cours', read: 'Lu' };
const PRESET_TAGS = ['Coup de cœur', 'À offrir', 'À relire', 'Collector', 'Dédicacé'];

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
const SNAP_KEY = 'lectopia.snap';
const BLANK = {
  title: '', author: '', cover: '', isbn: '', pages: 0, year: '', publisher: '', type: 'livre', series: '', volume: '',
  status: 'toread', wishlist: false, rating: 0, progress: 0, notes: '', quotes: [], tags: [], price: 0,
  lentTo: '', lentSince: '', desc: '', addedAt: '', startedAt: '', finishedAt: '',
};
const defaults = () => ({
  v: 2, books: [], log: [], sessions: [], series: {}, chDone: {}, timer: null, created: today(),
  settings: { goal: 12, dailyGoal: 20, theme: 'auto', name: '', fontScale: 100, contrast: false, accent: 'violet', haptics: true, lastExport: '', snooze: '' },
  ui: { view: 'home', type: 'all', status: 'all', tag: 'all', sort: 'recent', mode: 'grid', year: new Date().getFullYear() },
});
function hydrate(raw) {
  const d = defaults();
  const s = Object.assign(d, raw || {});
  s.settings = Object.assign(defaults().settings, (raw || {}).settings);
  s.ui = Object.assign(defaults().ui, (raw || {}).ui);
  ['books', 'log', 'sessions'].forEach((k) => { if (!Array.isArray(s[k])) s[k] = []; });
  if (!s.series || typeof s.series !== 'object') s.series = {};
  if (!s.chDone || typeof s.chDone !== 'object') s.chDone = {};
  s.books = s.books.map((b) => Object.assign({}, BLANK, b, { quotes: b.quotes || [], tags: b.tags || [] }));
  if (!['grid', 'list', 'series', 'shelf'].includes(s.ui.mode)) s.ui.mode = 'grid';
  s.v = 2;
  return s;
}
const HAD_DATA = !!localStorage.getItem(KEY);
let S;
try { S = hydrate(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = hydrate({}); }
let q = '';

let saveT;
const lsBytes = () => { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch (e) { /* ignore */ } return n; };
function flush() {
  clearTimeout(saveT); const j = JSON.stringify(S);
  try { localStorage.setItem(KEY, j); return; } catch (e) { /* quota du navigateur (≈5 Mo) : on libère d'abord les copies de secours locales */ }
  try { localStorage.removeItem(SNAP_KEY); localStorage.removeItem('lectopia.covmiss'); localStorage.removeItem('lectopia.metamiss'); localStorage.setItem(KEY, j); toast('Espace libéré : anciennes copies locales supprimées ✓'); }
  catch (e2) { toast('Espace de l\'app plein ⚠️ · exporte ta bibliothèque dans Réglages'); }
}
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 120); if (typeof syncTouch === 'function') syncTouch(); }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

/* sauvegardes automatiques : 1 point par jour, 3 conservés */
const stripImgs = (o) => JSON.stringify(o, (k, v) => (k === 'cover' && typeof v === 'string' && v.startsWith('data:') ? '' : v));
function snapshot() {
  try {
    if (!S.books.length) return;
    const snaps = JSON.parse(localStorage.getItem(SNAP_KEY) || '[]');
    if (snaps.length && snaps[0].d === today()) return;
    snaps.unshift({ d: today(), n: S.books.length, data: stripImgs(S) });   // sans les photos de couverture (trop lourdes)
    localStorage.setItem(SNAP_KEY, JSON.stringify(snaps.slice(0, 2)));
  } catch (e) { /* quota : on ignore */ }
}
// anciennes copies de secours (v. précédentes) : on les allège pour récupérer de la place
(function trimSnaps() {
  try {
    const raw = localStorage.getItem(SNAP_KEY); if (!raw || lsBytes() < 2.4e6) return;
    const snaps = JSON.parse(raw).slice(0, 2).map((x) => ({ d: x.d, n: x.n, data: stripImgs(JSON.parse(x.data)) }));
    localStorage.setItem(SNAP_KEY, JSON.stringify(snaps));
  } catch (e) { try { localStorage.removeItem(SNAP_KEY); } catch (e2) { /* ignore */ } }
})();
const getSnaps = () => { try { return JSON.parse(localStorage.getItem(SNAP_KEY) || '[]'); } catch (e) { return []; } };
function keepStorage() { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* ignore */ } }

const byId = (id) => S.books.find((b) => b.id === id);
const owned = () => S.books.filter((b) => !b.wishlist);
const wishes = () => S.books.filter((b) => b.wishlist);

function newBook(o) { return Object.assign({}, BLANK, { id: uid(), addedAt: today(), quotes: [], tags: [] }, o); }
function addBook(o) { const b = newBook(o); S.books.unshift(b); keepStorage(); save(); if (!b.cover && typeof queueCover === 'function') queueCover(b); if (typeof queueMeta === 'function') queueMeta(b); return b; }
function logPages(id, p) { S.log.push({ d: today(), id, p: Math.max(0, p | 0) }); }

function removeBooks(ids) {
  const gone = S.books.filter((b) => ids.includes(b.id));
  const logs = S.log.filter((l) => ids.includes(l.id)), sess = S.sessions.filter((s) => ids.includes(s.id));
  S.books = S.books.filter((b) => !ids.includes(b.id));
  S.log = S.log.filter((l) => !ids.includes(l.id)); S.sessions = S.sessions.filter((s) => !ids.includes(s.id));
  if (S.timer && ids.includes(S.timer.id)) S.timer = null;
  save(); closeDetailSheets(); render();
  toast(gone.length > 1 ? `${gone.length} livres supprimés` : 'Livre supprimé', {
    label: 'Annuler', fn: () => { S.books.unshift(...gone); S.log.push(...logs); S.sessions.push(...sess); save(); render(); toast('Restauré ✓'); },
  });
}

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
const STOP = new Set(['tome', 't', 'vol', 'volume', 'edition', 'editions', 'poche', 'grand', 'format', 'nouvelle', 'new', 'the', 'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'a', 'of', 'and', 'coffret', 'integrale', 'collector']);
const toks = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w) && !/^\d+$/.test(w));
function similar(c) {
  const t = toks(c.title); if (!t.length) return null;
  const v = String(c.volume || parseSeries(c.title)?.volume || '');
  const ca = toks(c.author);
  return S.books.find((b) => {
    if (String(b.volume || '') !== v) return false;
    const u = toks(b.title); if (!u.length) return false;
    const j = t.filter((w) => u.includes(w)).length / new Set([...t, ...u]).size;
    if (j < 0.7) return false;
    const ba = toks(b.author);
    return !ca.length || !ba.length || ca.some((w) => ba.includes(w));
  });
}
function parseSeries(title) {
  const m = String(title || '').match(/^(.*?)[\s,:\-–]*(?:tome|t\.?|vol(?:ume)?\.?|#|n°)\s*(\d{1,3})\b\s*(?:[:\-–(].*)?$/i);
  if (m && m[1].trim().length > 1) return { series: m[1].trim().replace(/[,:\-–]+$/, ''), volume: m[2] };
  return null;
}
function guessType(c) {
  const t = `${c.cats || ''} ${c.title || ''} ${c.publisher || ''}`;
  if (/manga|glénat manga|glenat manga|\bkana\b|ki-oon|kurokawa|\bpika\b|kazé|kaze|shueisha|kodansha|shonen|shōnen|seinen|shojo|shōjo|tonkam|meian|nobi nobi|doki-doki|akata|ototo|taifu|mangetsu|shogakukan|delcourt\/tonkam|soleil manga|crunchyroll|noeve grafx|vega|isan manga|panini manga|light novel|webtoon/i.test(t)) return /light novel/i.test(t) ? 'roman' : 'manga';
  if (/traduit du japonais|traduction du japonais|trad\. du japonais|translated from japanese/i.test(t) && !/roman|nouvelle|novel|essai/i.test(t)) return 'manga';
  if (/comics|graphic novel|roman graphique|bande dessin|bandes dessin|\bbd\b|delcourt|dargaud|dupuis|lombard|casterman|urban comics|marvel|dc comics|glénat bd|fluide glacial|vents d'ouest|futuropolis|soleil productions|bamboo|jungle|image comics|dark horse/i.test(t)) return 'bd';
  if (/fiction|roman|novel|fantasy|thriller|policier|science-fiction|nouvelles|contes/i.test(t)) return 'roman';
  return 'livre';
}
// genres lisibles déduits des sujets / catégories
const GENRES = [[/fantasy|fantastique/i, 'Fantasy'], [/science[- ]fiction|\bsf\b|dystopi/i, 'Science-fiction'], [/thriller|suspense/i, 'Thriller'], [/policier|polar|crime|detective|enqu[êe]te/i, 'Policier'], [/romance|sentimental|love story/i, 'Romance'], [/horreur|horror/i, 'Horreur'], [/histori/i, 'Historique'], [/jeunesse|young adult|enfant|juvenile/i, 'Jeunesse'], [/sh[oō]nen/i, 'Shōnen'], [/seinen/i, 'Seinen'], [/sh[oō]jo/i, 'Shōjo'], [/biograph|m[ée]moires|autobiograph/i, 'Biographie'], [/d[ée]veloppement personnel|self-help|psycholog/i, 'Développement perso'], [/humour|com[ée]die|humor/i, 'Humour'], [/aventure|adventure/i, 'Aventure'], [/philosoph/i, 'Philosophie'], [/essai|document/i, 'Essai']];
const genreTags = (cats) => { const o = []; GENRES.forEach(([re, n]) => { if (re.test(cats || '') && o.length < 3) o.push(n); }); return o; };
function candToBook(c, wishlist = false) {
  const sv = parseSeries(c.title);
  return newBook({
    title: c.title, author: c.author || '', cover: c.cover || '', isbn: c.isbn || '', pages: c.pages || 0, year: c.year || '',
    publisher: c.publisher || '', desc: c.desc || '', type: guessType(c), series: sv ? sv.series : '', volume: sv ? sv.volume : '', wishlist,
  });
}
const allTags = () => {
  const m = {}; S.books.forEach((b) => b.tags.forEach((t) => { m[t] = (m[t] || 0) + 1; }));
  return Object.entries(m).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
};

/* ───────────────────────── gamification (dérivée des données) ───────────────────────── */
function pagesOn(from, to = '9999') { return S.log.filter((l) => l.d >= from && l.d <= to).reduce((a, l) => a + l.p, 0); }
function readingDays() { return new Set([...S.log.map((l) => l.d), ...S.sessions.map((s) => s.d)]); }
function streak() {
  const days = readingDays(); let d = new Date(), n = 0;
  if (!days.has(ymd(d))) d.setDate(d.getDate() - 1);
  while (days.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function bestStreak(days = [...readingDays()]) {
  days = [...days].sort(); let best = 0, cur = 0, prev = null;
  for (const s of days) {
    const d = new Date(s + 'T12:00:00');
    cur = prev && Math.round((d - prev) / 864e5) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = d;
  }
  return best;
}
const totalMin = () => S.sessions.reduce((a, s) => a + s.min, 0);
function xp() {
  const o = owned();
  return o.length * 5 + o.filter((b) => b.status === 'read').length * 40 + Math.round(S.log.reduce((a, l) => a + l.p, 0) / 2)
    + o.reduce((a, b) => a + b.quotes.length * 3 + (b.rating ? 2 : 0), 0) + Math.round(totalMin() / 5) + Object.keys(S.chDone).length * 30;
}
const lvlXp = (l) => 40 * (l - 1) * (l - 1);
function level() {
  const x = xp(); let l = 1; while (x >= lvlXp(l + 1)) l++;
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
  const months = new Set(read.map((b) => (b.finishedAt || '').slice(0, 7)).filter(Boolean));
  const fast = read.some((b) => b.startedAt && b.finishedAt && daysBetween(b.startedAt, b.finishedAt) <= 2 && b.pages >= 150);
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
    { e: '🌙', n: 'Lecteur de nuit', d: 'Session après 22 h', ok: S.sessions.some((s) => s.h >= 22 || s.h < 5) },
    { e: '🌅', n: 'Lève-tôt', d: 'Session avant 8 h', ok: S.sessions.some((s) => s.h >= 5 && s.h < 8) },
    { e: '📖', n: 'Mille pages', d: '1 000 pages lues', ok: S.log.reduce((a, l) => a + l.p, 0) >= 1000 },
    { e: '🚀', n: 'Éclair', d: 'Un livre fini en 2 jours', ok: fast },
    { e: '🎨', n: 'Éclectique', d: 'Lis les 4 types', ok: new Set(read.map((b) => b.type)).size >= 4 },
    { e: '🗓️', n: 'Fidèle', d: '3 mois avec un livre fini', ok: months.size >= 3 },
  ];
}
function missions() {
  const ws = weekStart(); const o = owned();
  return [
    { e: '📄', t: 'Lire 100 pages', v: pagesOn(ws), max: 100 },
    { e: '🏁', t: 'Terminer un livre', v: o.filter((b) => b.finishedAt && b.finishedAt >= ws).length, max: 1 },
    { e: '🛒', t: 'Ajouter 2 livres', v: o.filter((b) => b.addedAt >= ws).length, max: 2 },
    { e: '💬', t: 'Noter une citation', v: o.reduce((a, b) => a + b.quotes.filter((x) => x.d >= ws).length, 0), max: 1 },
  ];
}
/* défis du mois : 3 parmi 8, qui changent chaque mois ; une fois réussis ils rapportent 30 XP définitivement */
const finIn = (m) => owned().filter((b) => b.status === 'read' && (b.finishedAt || '').startsWith(m));
const CH_POOL = [
  { id: 'manga', e: '🍥', t: 'Terminer un manga', max: 1, f: (m) => finIn(m).filter((b) => b.type === 'manga').length },
  { id: 'two', e: '📚', t: 'Terminer 2 livres', max: 2, f: (m) => finIn(m).length },
  { id: 'p500', e: '📄', t: 'Lire 500 pages', max: 500, f: (m) => pagesOn(m + '-01', m + '-31') },
  { id: 'big', e: '🐘', t: 'Finir un livre de 300+ pages', max: 1, f: (m) => finIn(m).filter((b) => b.pages >= 300).length },
  { id: 'new', e: '🧭', t: 'Découvrir un nouvel auteur', max: 1, f: (m) => finIn(m).filter((b) => b.author && !owned().some((o) => o.id !== b.id && o.status === 'read' && norm(o.author) === norm(b.author) && (o.finishedAt || '') < m + '-01')).length },
  { id: 'roman', e: '📖', t: 'Terminer un roman', max: 1, f: (m) => finIn(m).filter((b) => b.type === 'roman').length },
  { id: 'rate', e: '⭐', t: 'Noter 3 livres lus', max: 3, f: (m) => finIn(m).filter((b) => b.rating).length },
  { id: 'streak', e: '🔥', t: '5 jours de lecture d\'affilée', max: 5, f: (m) => bestStreak([...readingDays()].filter((d) => d.startsWith(m))) },
];
function monthChallenges() {
  const ym = today().slice(0, 7); const base = +ym.slice(0, 4) * 12 + +ym.slice(5, 7);
  return [0, 3, 5].map((k) => CH_POOL[(base + k) % CH_POOL.length]).map((c) => ({ ...c, key: ym + ':' + c.id, v: Math.min(c.max, c.f(ym)) }));
}
function checkChallenges() {
  monthChallenges().forEach((c) => {
    if (c.v >= c.max && !S.chDone[c.key] && S.books.length) { S.chDone[c.key] = today(); save(); toast(`Défi réussi : ${c.t} (+30 XP) 🏅`); confetti(); }
  });
}

/* ───────────────────────── UI de base ───────────────────────── */
let toastT, toastFn = null;
function toast(msg, act) {
  const t = $('#toast'); toastFn = act ? act.fn : null;
  t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button data-act="toastact">${esc(act.label)}</button>` : ''}`;
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), act ? 5500 : 2300);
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
function applyTheme() {
  const r = document.documentElement;
  r.dataset.theme = S.settings.theme; r.dataset.contrast = S.settings.contrast ? '1' : '0';
  r.style.setProperty('--zs', String(S.settings.fontScale / 100)); r.dataset.accent = S.settings.accent || 'violet';
  const m = $('meta[name=theme-color]'); if (m) m.content = S.settings.theme === 'light' ? '#f1f1f8' : '#0b0b14';
}
function cover(b, o = {}) {
  const hue = hash(b.title) % 360;
  const vol = b.volume && o.vol !== false ? `<span class="vol t-${b.type || 'livre'}">T${esc(b.volume)}</span>` : '';
  const tick = b.status === 'read' && !b.wishlist && o.tick !== false ? '<span class="tick">✓</span>' : '';
  const chk = o.sel ? '<span class="selmark">✓</span>' : '';
  return `<div class="cover"><div class="cover-fb" style="--h:${hue}"><span>${esc(b.title)}</span></div>${(() => { const l = coverList(b); return l.length ? `<img loading="lazy" referrerpolicy="no-referrer" src="${esc(l[0])}" data-first="${esc(l[0])}" data-alt="${esc(l.slice(1).join('|'))}" data-isbn="${esc(b.isbn || '')}"${b.id ? ` data-bid="${b.id}"` : ''} alt="" onerror="coverNext(this)" onload="coverChk(this)">` : ''; })()}${vol}${tick}${chk}</div>`;
}
const stars = (n) => `<span class="stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
const cnt = (n) => `<span data-count="${n}">${n}</span>`;
function ring(pct, label, sub, grad = 'g1') {
  const r = 42, c = 2 * Math.PI * r; const p = clamp(pct, 0, 1);
  return `<div class="ring"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="${r}"/><circle class="p" cx="50" cy="50" r="${r}" stroke="url(#${grad})" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg><div class="c"><b>${label}</b><small>${sub}</small></div></div>`;
}
function animateCounts(anim) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $$('[data-count]').forEach((el) => {
    const to = +el.dataset.count;
    if (!anim || reduce || !isFinite(to) || to < 2) { el.textContent = to.toLocaleString('fr-FR'); return; }
    const t0 = performance.now(), d = 750;
    const step = (t) => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('fr-FR'); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ───────────────────────── vues principales ───────────────────────── */
const app = $('#app');
let renderedView = null, sel = null;
const TAB_ORDER = ['home', 'lib', 'wish', 'stats'];
function updateTabInd() {
  const b = $('#tabbar [data-tab].on'), ind = $('#tabbar .ind'); if (!b || !ind) return;
  const nav = $('#tabbar'), W = nav.clientWidth, fr = (W - 76) / 4;
  const c = { home: fr * .5, lib: fr * 1.5, wish: fr * 2.5 + 76, stats: fr * 3.5 + 76 }[b.dataset.tab];
  ind.style.setProperty('--x', (c - 27) + 'px');
}
addEventListener('resize', updateTabInd);
if (window.ResizeObserver) new ResizeObserver(updateTabInd).observe($('#tabbar'));
addEventListener('load', () => setTimeout(updateTabInd, 50));
/* indicateur glissant des contrôles segmentés */
const segMem = {};
function initSegs(root, animate) {
  $$('.seg', root).forEach((sg, idx) => {
    const on = $('button.on', sg); if (!on) return;
    let ind = $('.seg-ind', sg); const fresh = !ind;
    if (fresh) { ind = document.createElement('i'); ind.className = 'seg-ind'; sg.prepend(ind); }
    const set = (l, w) => { ind.style.width = w + 'px'; ind.style.transform = `translateX(${l}px)`; };
    const l = on.offsetLeft, w = on.offsetWidth; const key = animate ? `${S.ui.view}:${idx}` : null;
    if (key && segMem[key] && fresh) { set(segMem[key].l, segMem[key].w); ind.getBoundingClientRect(); requestAnimationFrame(() => set(l, w)); } else set(l, w);
    if (key) segMem[key] = { l, w };
  });
}
function render() {
  applyTheme(); checkChallenges();
  const v = S.ui.view;
  $$('#tabbar [data-tab]').forEach((b) => { b.classList.toggle('on', b.dataset.tab === v); const k = { home: 'home', lib: 'lib', wish: 'heart', stats: 'stats' }[b.dataset.tab]; if (!b.innerHTML) b.innerHTML = I[k]; });
  const fab = $('#tabbar .fab'); if (!fab.innerHTML) fab.innerHTML = I.plus;
  const html = { home: viewHome, lib: viewLib, wish: viewWish, stats: viewStats }[v]();
  const prev = renderedView; const same = prev === v; renderedView = v;
  const dir = same ? 'still' : prev === null ? 'first' : TAB_ORDER.indexOf(v) > TAB_ORDER.indexOf(prev) ? 'from-r' : 'from-l';
  app.innerHTML = `<div class="view ${dir}">${html}</div>`;
  $('#tabbar').dataset.a = v; updateTabInd(); initSegs(app, true);
  animateCounts(!same); updateSelBar(); updateTimerBar();
}

function banners() {
  const out = []; const days = readingDays(); const st = streak(); const t = today();
  if (st > 0 && !days.has(t) && new Date().getHours() >= 17) out.push(`<div class="banner glass tint-a"><span>🔥</span><div><b>Garde ta série de ${st} jour${st > 1 ? 's' : ''} !</b><small>Lis quelques pages avant ce soir.</small></div></div>`);
  owned().filter((b) => b.lentTo && b.lentSince && daysBetween(b.lentSince, t) >= 30).slice(0, 2).forEach((b) =>
    out.push(`<div class="banner glass tint-p" data-act="open" data-id="${b.id}"><span>🤝</span><div><b>« ${esc(b.title)} » est prêté</b><small>à ${esc(b.lentTo)} depuis ${daysBetween(b.lentSince, t)} jours</small></div></div>`));
  const since = S.settings.lastExport || S.created;
  if (owned().length >= 5 && daysBetween(since, t) >= (S.settings.lastExport ? 30 : 7) && (!S.settings.snooze || S.settings.snooze < t))
    out.push(`<div class="banner glass tint-v"><span>💾</span><div><b>Pense à sauvegarder ta bibliothèque</b><small>Un fichier de secours, au cas où.</small></div><button class="pill sm pri" data-act="export">Sauvegarder</button><button class="x" data-act="snooze" aria-label="Plus tard">✕</button></div>`);
  return out.join('');
}
function weekDots() {
  const days = readingDays(); const ws = new Date(weekStart() + 'T12:00:00'); const L = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  return `<div class="wk">${L.map((l, i) => { const d = new Date(ws); d.setDate(d.getDate() + i); const s = ymd(d); const on = days.has(s); return `<div class="${on ? 'on' : ''} ${s === today() ? 'now' : ''}"><i>${on ? '🔥' : ''}</i><span>${l}</span></div>`; }).join('')}</div>`;
}

function viewHome() {
  const o = owned(), lv = level(), st = streak();
  const reading = o.filter((b) => b.status === 'reading');
  const toread = o.filter((b) => b.status === 'toread');
  const year = String(new Date().getFullYear());
  const doneYear = o.filter((b) => b.status === 'read' && (b.finishedAt || '').startsWith(year)).length;
  const goal = S.settings.goal || 0, dg = S.settings.dailyGoal || 0;
  const todayP = pagesOn(today(), today());
  const ms = missions(), chs = monthChallenges();
  const hr = new Date().getHours();
  const hi = hr < 6 ? 'Bonne nuit' : hr < 18 ? 'Bonjour' : 'Bonsoir';
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const pagesRead = S.log.reduce((a, l) => a + l.p, 0);
  const tm = S.timer;

  const readingCards = reading.length ? `<div class="scroller">${reading.map((b) => {
    const pct = b.pages ? clamp(b.progress / b.pages, 0, 1) : 0; const run = tm && tm.id === b.id;
    return `<div class="reading">
      <div data-act="open" data-id="${b.id}" style="cursor:pointer">${cover(b)}</div>
      <div class="info">
        <h4>${esc(b.title)}</h4><div class="auth">${esc(b.author || 'Auteur inconnu')}</div>
        <div class="bar"><i style="width:${Math.round(pct * 100)}%"></i></div>
        <div class="meta"><span><b>${b.progress}</b>${b.pages ? ' / ' + b.pages : ''} p.</span><span>${b.pages ? Math.round(pct * 100) + ' %' : ''}</span></div>
        <div class="quick"><button class="pill sm" data-act="pg" data-id="${b.id}" data-d="10">+10</button><button class="pill sm ${run ? 'on' : ''}" data-act="${run ? 'timerstop' : 'timer'}" data-id="${b.id}">${run ? '⏹ Stop' : '⏱'}</button><button class="pill sm pri" data-act="finish" data-id="${b.id}">Terminé ✓</button></div>
      </div></div>`;
  }).join('')}</div>` : (toread.length
    ? `<div class="sub" style="margin:-4px 0 12px">Rien en cours. Qu'est-ce qui te tente ?</div><div class="hscroll">${toread.slice(0, 8).map((b) => `<div class="mini" data-act="start" data-id="${b.id}">${cover(b)}<p>${esc(b.title)}</p></div>`).join('')}</div>`
    : '<div class="sub">Ajoute un livre pour commencer ta première lecture.</div>');
  const nextBadge = badgeDefs().find((b) => !b.ok);

  return `
  <div class="top"><div class="logo"><img class="mark" src="icons/logo-mark.png" alt="" width="40" height="40"><b>Lectopia</b></div><button class="icon-btn" data-act="settings" aria-label="Réglages">${I.gear}</button></div>
  <div class="hello"><h1>${hi}${S.settings.name ? ', ' + esc(S.settings.name) : ''} 👋</h1><p>${date}</p></div>
  ${banners()}
  <div class="bento">
    <section class="glass card span2 tint-v"><h3>📖 En cours ${reading.length > 1 ? `<span class="muted">${reading.length} livres</span>` : ''}</h3>${readingCards}</section>

    <section class="glass card tint-g"><h3>Objectif ${year}</h3>
      ${ring(goal ? doneYear / goal : 0, `${cnt(doneYear)}<span style="font-size:14px;opacity:.6">/${goal || '–'}</span>`, 'livres lus', 'g3')}</section>
    <section class="glass card tint-b"><h3>Aujourd'hui</h3>
      ${ring(dg ? todayP / dg : 0, `${cnt(todayP)}<span style="font-size:14px;opacity:.6">/${dg || '–'}</span>`, 'pages', 'g2')}</section>

    <section class="glass card span2 tint-a"><h3>Série de lecture <span class="muted">Record ${bestStreak()} j</span></h3>
      <div class="row-between"><div><div class="big plain"><span class="flame">🔥</span> <span class="n">${cnt(st)}</span></div><div class="sub">${st > 1 ? 'jours d\'affilée' : st === 1 ? 'jour de lecture' : 'Lis quelques pages !'}</div></div></div>${weekDots()}</section>

    <section class="glass card span2 tint-p"><h3>Niveau ${lv.l} <span class="muted">${lv.x} XP</span></h3>
      <div class="row-between" style="margin-bottom:10px"><div style="font-size:20px;font-weight:900;letter-spacing:-.03em">${levelName(lv.l)}</div><div class="sub" style="margin:0">→ ${lv.to} XP</div></div>
      <div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div>
      ${nextBadge ? `<div class="sub mt">Prochain badge : ${nextBadge.e} <b style="color:var(--text)">${nextBadge.n}</b> — ${nextBadge.d}</div>` : ''}</section>

    <section class="glass card span2 tint-b"><h3>Défis de ${MONTHS_LONG[new Date().getMonth()]} <span class="muted">+30 XP</span></h3>
      ${chs.map((m) => { const d = m.v >= m.max; return `<div class="mission ${d ? 'done' : ''}"><div class="ic">${d ? '✓' : m.e}</div><div class="tx"><b>${m.t}</b><div class="bar ${d ? 'g' : 'a'}"><i style="width:${Math.round(clamp(m.v / m.max, 0, 1) * 100)}%"></i></div></div><div class="n">${m.v}/${m.max}</div></div>`; }).join('')}</section>

    <section class="glass card span2 tint-v"><h3>Missions de la semaine</h3>
      ${ms.map((m) => { const d = m.v >= m.max; return `<div class="mission ${d ? 'done' : ''}"><div class="ic">${d ? '✓' : m.e}</div><div class="tx"><b>${m.t}</b><div class="bar ${d ? 'g' : ''}"><i style="width:${Math.round(clamp(m.v / m.max, 0, 1) * 100)}%"></i></div></div><div class="n">${Math.min(m.v, m.max)}/${m.max}</div></div>`; }).join('')}</section>

    <section class="glass card span2"><h3>Ma collection</h3>
      <div class="tiles">
        <div class="tile" data-act="goto" data-tab="lib"><b>${cnt(o.length)}</b><span>livres</span></div>
        <div class="tile"><b>${cnt(pagesRead)}</b><span>pages lues</span></div>
        <div class="tile" data-act="goto" data-tab="wish"><b>${cnt(wishes().length)}</b><span>wishlist</span></div>
      </div></section>

    ${toread.length && reading.length ? `<section class="glass card span2"><h3>À lire ensuite <a data-act="goto" data-tab="lib" data-status="toread">Tout voir</a></h3>
      <div class="hscroll">${toread.slice(0, 10).map((b) => `<div class="mini" data-act="open" data-id="${b.id}">${cover(b)}<p>${esc(b.title)}</p></div>`).join('')}</div></section>` : ''}

    ${!o.length ? '<section class="glass card span2 empty" style="padding:30px 20px"><div class="em">📚</div><h3 style="text-transform:none;letter-spacing:0;display:block;font-size:18px">Ta bibliothèque est vide</h3><p>Scanne le code-barres d\'un livre ou cherche-le par titre.</p><button class="pill pri" data-act="add">Ajouter mon premier livre</button></section>' : ''}
  </div>`;
}

function filteredBooks() {
  let list = owned();
  const { type, status, sort, tag } = S.ui;
  if (type !== 'all') list = list.filter((b) => b.type === type);
  if (status !== 'all') list = list.filter((b) => b.status === status);
  if (tag !== 'all') list = list.filter((b) => b.tags.includes(tag));
  if (q) { const n = norm(q); list = list.filter((b) => norm(`${b.title} ${b.author} ${b.series} ${b.publisher} ${b.tags.join(' ')}`).includes(n)); }
  const cmp = {
    recent: () => 0, title: (a, b) => norm(a.title).localeCompare(norm(b.title)),
    author: (a, b) => norm(a.author).localeCompare(norm(b.author)) || norm(a.title).localeCompare(norm(b.title)),
    rating: (a, b) => b.rating - a.rating,
  }[sort];
  return [...list].sort(cmp);
}

function viewLib() {
  const { type, status, sort, mode, tag } = S.ui;
  const counts = (t) => (t === 'all' ? owned().length : owned().filter((b) => b.type === t).length);
  const tags = allTags();
  if (tag !== 'all' && !tags.includes(tag)) S.ui.tag = 'all';
  return `
  <div class="page-title">Bibliothèque <small id="libCount"></small></div>
  <label class="search glass">${I.search}<input id="q" type="search" placeholder="Titre, auteur, série, étagère…" value="${esc(q)}" autocomplete="off" data-in="q"></label>
  <div class="chips">${['all', ...Object.keys(TYPES)].map((t) => `<button class="chip ${type === t ? 'on' : ''}" data-act="ftype" data-v="${t}" ${t === 'all' ? '' : `data-t="${t}"`}>${t === 'all' ? 'Tout' : TYPES[t].emoji + ' ' + TYPES[t].plural} · ${counts(t)}</button>`).join('')}</div>
  <div class="chips">${[['all', 'Tous'], ['toread', 'À lire'], ['reading', 'En cours'], ['read', 'Lus']].map(([k, l]) => `<button class="chip ${status === k ? 'on' : ''}" data-act="fstatus" data-v="${k}">${l}</button>`).join('')}</div>
  ${tags.length ? `<div class="chips"><button class="chip ${S.ui.tag === 'all' ? 'on' : ''}" data-act="ftag" data-v="all">🏷 Toutes les étagères</button>${tags.map((t) => `<button class="chip ${S.ui.tag === t ? 'on' : ''}" data-act="ftag" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
  <div class="toolbar">
    <select data-ch="sort" aria-label="Tri">${[['recent', 'Plus récents'], ['title', 'Titre A→Z'], ['author', 'Auteur A→Z'], ['rating', 'Mieux notés']].map(([k, l]) => `<option value="${k}" ${sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <div class="seg">${[['grid', '▦', 'Grille'], ['list', '☰', 'Liste'], ['shelf', '📚', 'Étagère'], ['series', '🧩', 'Séries']].map(([k, l, a]) => `<button class="${mode === k ? 'on' : ''}" data-act="fmode" data-v="${k}" aria-label="${a}">${l}</button>`).join('')}</div>
    <button class="pill sm" data-act="selmode" aria-label="Sélectionner">☑︎</button>
  </div>
  <div id="libList">${libList()}</div>`;
}
const selCls = (id) => (sel && sel.has(id) ? 'sel' : '');
function libList() {
  const list = filteredBooks(); const mode = S.ui.mode;
  const cnt2 = $('#libCount'); if (cnt2) cnt2.textContent = list.length + (list.length > 1 ? ' livres' : ' livre');
  if (mode === 'series') return seriesView(list);
  if (!list.length) return owned().length
    ? '<div class="empty"><div class="em">🔎</div><h3>Aucun résultat</h3><p>Essaie un autre filtre ou une autre recherche.</p></div>'
    : '<div class="empty"><div class="em">📚</div><h3>C\'est tout vide ici</h3><p>Ajoute tes livres en les scannant ou en les cherchant par titre.</p><button class="pill pri" data-act="add">Ajouter un livre</button></div>';
  if (mode === 'shelf') return `<div class="shelf">${list.map((b) => {
    const p = b.pages || (b.type === 'manga' ? 190 : 300);
    const h = 118 + Math.round(clamp(p, 80, 800) / 800 * 74), w = 20 + Math.round(clamp(p, 60, 700) / 700 * 24);
    return `<div class="slot"><button class="spine ${selCls(b.id)}" data-act="open" data-id="${b.id}" style="--h:${hash(b.title + b.author) % 360};height:${h}px;width:${w}px" aria-label="${esc(b.title)}"><span>${esc(b.title)}</span>${b.status === 'read' ? '<i>✓</i>' : ''}</button></div>`;
  }).join('')}</div><p class="hint">Plus le livre est épais, plus il a de pages.</p>`;
  if (mode === 'list') return `<div class="list">${list.map((b, i) => `
    <div class="row glass t-${b.type} ${selCls(b.id)}" data-act="open" data-id="${b.id}" style="animation-delay:${Math.min(i, 12) * 25}ms">${cover(b, { tick: false, sel: sel && sel.has(b.id) })}
      <div class="tx"><b>${esc(b.title)}</b><span>${esc(b.author || '—')}</span>
      <div><span class="badge ${b.status === 'read' ? 'g' : b.status === 'reading' ? 'a' : ''}" style="display:inline-block;margin-top:5px">${STATUS[b.status]}</span><span class="badge t-${b.type}">${TYPES[b.type].label}</span>${b.tags.slice(0, 2).map((t) => `<span class="badge">${esc(t)}</span>`).join('')}${b.rating ? stars(b.rating) : ''}</div></div></div>`).join('')}</div>`;
  return `<div class="grid">${list.map((b, i) => `
    <div class="item t-${b.type} ${selCls(b.id)}" data-act="open" data-id="${b.id}" style="animation-delay:${Math.min(i, 15) * 20}ms">${cover(b, { sel: sel && sel.has(b.id) })}
      <div class="t">${esc(b.title)}</div><div class="a">${esc(b.author || '—')}</div>
      ${b.status === 'reading' && b.pages ? `<div class="bar pbar"><i style="width:${Math.round(clamp(b.progress / b.pages, 0, 1) * 100)}%"></i></div>` : ''}</div>`).join('')}</div>`;
}
function seriesView(list) {
  const map = {};
  list.filter((b) => b.series).forEach((b) => { (map[b.series] ||= []).push(b); });
  const names = Object.keys(map).sort((a, b) => norm(a).localeCompare(norm(b)));
  const loose = list.filter((b) => !b.series).length;
  if (!names.length) return '<div class="empty"><div class="em">🧩</div><h3>Aucune série</h3><p>Les livres dont le titre contient « Tome 3 » ou dont tu renseignes la série apparaîtront ici, avec les tomes qu\'il te manque.</p></div>';
  return names.map((n) => {
    const bs = map[n]; const vols = bs.map((b) => parseInt(b.volume, 10)).filter(Boolean);
    const total = S.series[n]?.total || 0; const max = Math.max(total, ...vols, 0);
    const has = new Map(bs.map((b) => [parseInt(b.volume, 10), b]));
    const wl = new Set(wishes().filter((b) => b.series === n).map((b) => parseInt(b.volume, 10)));
    let chips = '';
    for (let i = 1; i <= max; i++) {
      const b = has.get(i);
      chips += b ? `<button class="vol ${b.status === 'read' ? 'rd' : ''}" data-act="open" data-id="${b.id}">${i}</button>`
        : `<button class="vol miss ${wl.has(i) ? 'wl' : ''}" data-act="missing" data-s="${esc(n)}" data-n="${i}" title="Tome manquant">${wl.has(i) ? '♡' : i}</button>`;
    }
    chips += bs.filter((b) => !parseInt(b.volume, 10)).map((b) => `<button class="vol" data-act="open" data-id="${b.id}">★</button>`).join('');
    const missing = max ? max - vols.length : 0;
    return `<section class="glass series"><header><h4>${esc(n)}</h4><small>${bs.length}${total ? '/' + total : ''} tome${bs.length > 1 ? 's' : ''}${missing ? ` · <span style="color:var(--amber)">${missing} manquant${missing > 1 ? 's' : ''}</span>` : ''}</small></header>
      <div class="vols">${chips}</div>
      <div class="row-between mt"><button class="link" data-act="nextvol" data-s="${esc(n)}" data-n="${Math.max(max, 0) + 1}">🔎 Chercher le tome ${Math.max(max, 0) + 1}</button><button class="link" data-act="seriestotal" data-s="${esc(n)}">${total ? 'Total : ' + total : 'Définir le total'}</button></div></section>`;
  }).join('') + (loose ? `<p class="hint">+ ${loose} livre${loose > 1 ? 's' : ''} sans série</p>` : '');
}

function viewWish() {
  const list = wishes(); const budget = list.reduce((a, b) => a + (b.price || 0), 0);
  return `<div class="page-title">Wishlist <small>${list.length}</small></div>
  <p class="sub mb" style="margin-top:-6px">Les livres que tu veux acheter. Ils ne comptent pas dans ta bibliothèque.${budget ? ` <b style="color:var(--text)">Budget : ${money(budget)}</b>` : ''}</p>
  ${list.length ? `<div class="list">${list.map((b, i) => `
    <div class="row glass t-${b.type}" style="animation-delay:${Math.min(i, 12) * 25}ms"><div data-act="open" data-id="${b.id}" style="width:52px;flex:none">${cover(b)}</div>
      <div class="tx" data-act="open" data-id="${b.id}"><b>${esc(b.title)}</b><span>${esc(b.author || '—')}</span><span class="badge t-${b.type}">${TYPES[b.type].label}</span>${b.price ? `<span class="badge a">${money(b.price)}</span>` : ''}</div>
      <div style="display:flex;flex-direction:column;gap:6px"><button class="pill sm pri" data-act="bought" data-id="${b.id}">Acheté ✓</button><button class="pill sm danger" data-act="del" data-id="${b.id}">Retirer</button></div></div>`).join('')}</div>`
    : '<div class="empty"><div class="em">🎁</div><h3>Wishlist vide</h3><p>Repère un livre en librairie, scanne-le : tu sauras tout de suite si tu l\'as déjà.</p><button class="pill pri" data-act="add">Chercher un livre</button></div>'}`;
}

function viewStats() {
  const o = owned(), read = o.filter((b) => b.status === 'read');
  const year = S.ui.year, ys = String(year), nowY = new Date().getFullYear();
  const perMonth = Array(12).fill(0);
  read.forEach((b) => { if ((b.finishedAt || '').startsWith(ys)) perMonth[+b.finishedAt.slice(5, 7) - 1]++; });
  const maxM = Math.max(1, ...perMonth);
  const rated = o.filter((b) => b.rating);
  const avg = rated.length ? (rated.reduce((a, b) => a + b.rating, 0) / rated.length).toFixed(1) : '–';
  const pagesRead = S.log.reduce((a, l) => a + l.p, 0);
  const totalPages = read.reduce((a, b) => a + (b.pages || 0), 0);
  const byType = Object.keys(TYPES).map((t) => [t, o.filter((b) => b.type === t).length]).filter((x) => x[1]);
  const maxT = Math.max(1, ...byType.map((x) => x[1]));
  const au = {}; o.forEach((b) => { if (b.author) (au[b.author] ||= []).push(b); });
  const top = Object.entries(au).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
  const badges = badgeDefs(), lv = level();
  const sess = S.sessions, tmin = totalMin();
  const sp = sess.filter((s) => s.p > 0 && s.min >= 3), pph = sp.length ? Math.round(sp.reduce((a, s) => a + s.p, 0) / (sp.reduce((a, s) => a + s.min, 0) / 60)) : 0;
  const slots = { 'le matin': 0, 'l\'après-midi': 0, 'le soir': 0, 'la nuit': 0 };
  sess.forEach((s) => { slots[s.h >= 5 && s.h < 12 ? 'le matin' : s.h >= 12 && s.h < 18 ? 'l\'après-midi' : s.h >= 18 && s.h < 22 ? 'le soir' : 'la nuit'] += s.min; });
  const fav = Object.entries(slots).sort((a, b) => b[1] - a[1])[0];
  const spent = o.reduce((a, b) => a + (b.price || 0), 0), priced = o.filter((b) => b.price > 0);
  const spentY = o.filter((b) => (b.addedAt || '').startsWith(String(nowY))).reduce((a, b) => a + (b.price || 0), 0);
  const doneY = perMonth.reduce((a, b) => a + b, 0);
  return `<div class="page-title">Statistiques <small>niv. ${lv.l}</small></div>
  <div class="bento">
    <section class="glass card tint-v"><div class="big">${cnt(read.length)}</div><div class="sub">livres lus</div></section>
    <section class="glass card tint-g"><div class="big">${cnt(Math.max(pagesRead, totalPages))}</div><div class="sub">pages lues</div></section>
    <section class="glass card tint-a"><div class="big">${avg}<span style="font-size:18px">★</span></div><div class="sub">note moyenne</div></section>
    <section class="glass card tint-p"><div class="big">${cnt(o.length)}</div><div class="sub">livres possédés</div></section>

    <section class="glass card span2 tint-v"><h3><span>Livres terminés</span><span class="yearnav"><button data-act="year" data-d="-1" aria-label="Année précédente">‹</button><b>${year}</b><button data-act="year" data-d="1" aria-label="Année suivante" ${year >= nowY ? 'disabled' : ''}>›</button></span></h3>
      <div class="bars">${perMonth.map((n, i) => `<div><em>${n || ''}</em><i class="${n ? '' : 'z'}" style="height:${n ? Math.round(n / maxM * 78) + 8 : 4}%"></i><span>${MONTHS[i][0]}</span></div>`).join('')}</div>
      <div class="sub mt">${doneY} livre${doneY > 1 ? 's' : ''} en ${year}</div></section>

    ${tmin ? `<section class="glass card span2 tint-g"><h3>⏱ Temps de lecture</h3>
      <div class="tiles"><div class="tile"><b>${fmtDur(tmin)}</b><span>au total</span></div><div class="tile"><b>${sess.length}</b><span>sessions</span></div><div class="tile"><b>${pph || '–'}</b><span>pages / heure</span></div></div>
      <div class="sub mt">Moyenne : ${fmtDur(Math.round(tmin / sess.length))} par session · tu lis surtout <b style="color:var(--text)">${fav[0]}</b>.</div></section>` : ''}

    ${rhythmCard(read)}
    <section class="glass card span2"><h3>Répartition</h3>
      ${byType.length ? byType.map(([t, n]) => `<div class="hbar"><span>${TYPES[t].emoji} ${TYPES[t].plural}</span><div class="bar"><i style="width:${n / maxT * 100}%"></i></div><b>${n}</b></div>`).join('') : '<p class="sub">Pas encore de données.</p>'}</section>

    ${top.length ? `<section class="glass card span2 tint-b"><h3>Auteurs les plus présents</h3>${top.map(([a, bs]) => `<div class="hbar"><span style="width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a)}</span><div class="bar a"><i style="width:${bs.length / top[0][1].length * 100}%"></i></div><b>${bs.length}</b></div>`).join('')}</section>` : ''}

    ${spent ? `<section class="glass card span2 tint-a"><h3>💶 Budget livres</h3>
      <div class="tiles"><div class="tile"><b>${money(spent)}</b><span>valeur totale</span></div><div class="tile"><b>${money(spentY)}</b><span>achats ${nowY}</span></div><div class="tile"><b>${money(spent / priced.length)}</b><span>prix moyen</span></div></div>
      <div class="sub mt">Calculé sur ${priced.length} livre${priced.length > 1 ? 's' : ''} dont tu as renseigné le prix.</div></section>` : ''}

    <section class="glass card span2 tint-p"><h3>🎁 Mon bilan de lecture</h3><p class="sub" style="margin:0 0 12px">Une image à partager avec tes chiffres de ${nowY}.</p><button class="pill pri" data-act="recap">Créer mon bilan ${nowY}</button></section>

    <section class="glass card span2"><h3>Badges <span class="muted">${badges.filter((b) => b.ok).length}/${badges.length}</span></h3>
      <div class="badges">${badges.map((b) => `<div class="bdg ${b.ok ? '' : 'lock'}"><div class="e">${b.e}</div><b>${b.n}</b><small>${b.d}</small></div>`).join('')}</div></section>
  </div>`;
}

/* ───────────────────────── barre de sélection & chrono ───────────────────────── */
function updateSelBar() {
  const el = $('#selbar'); document.body.classList.toggle('selecting', !!sel);
  if (!sel) { el.classList.remove('show'); el.innerHTML = ''; return; }
  const n = sel.size, dis = n ? '' : 'disabled';
  el.innerHTML = `<b data-act="bk-all" aria-label="Tout sélectionner">${n}</b><button data-act="bk-status" ${dis}>Statut</button><button data-act="bk-tag" ${dis}>Étagère</button><button data-act="bk-series" ${dis}>Série</button><button data-act="bk-type" ${dis}>Type</button><button data-act="bk-del" ${dis}>🗑</button><button data-act="bk-cancel" aria-label="Annuler">✕</button>`;
  el.classList.add('show');
}
function toggleSel(id) {
  if (!sel) sel = new Set();
  sel.has(id) ? sel.delete(id) : sel.add(id);
  const l = $('#libList'); if (l) l.innerHTML = libList(); updateSelBar();
}
function exitSel() { sel = null; const l = $('#libList'); if (l) l.innerHTML = libList(); updateSelBar(); }

function updateTimerBar() {
  const el = $('#timerbar'); const t = S.timer;
  if (!t || !byId(t.id)) { el.classList.remove('show'); el.dataset.id = ''; return; }
  const s = Math.max(0, Math.floor((Date.now() - t.t0) / 1000));
  if (el.dataset.id !== t.id) {
    el.dataset.id = t.id;
    el.innerHTML = `<span class="dot"></span><b id="tmClock"></b><span class="tt">${esc(byId(t.id).title)}</span><button class="pill sm" data-act="nightmode" aria-label="Mode nuit">🌙</button><button class="pill sm pri" data-act="timerstop" data-id="${t.id}">Stop</button>`;
  }
  $('#tmClock').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  el.classList.add('show');
}
setInterval(() => { if (S.timer) updateTimerBar(); }, 1000);

/* ───────────────────────── feuilles (sheets) + bouton retour ───────────────────────── */
const sheets = $('#sheets');
let sentinel = false, ignorePop = 0;
function syncHistory() {
  if (ignorePop > 0) return;
  const n = sheets.children.length;
  if (n > 0 && !sentinel) { history.pushState({ lec: 1 }, ''); sentinel = true; }
  else if (n === 0 && sentinel) { sentinel = false; ignorePop++; history.back(); }
}
addEventListener('popstate', () => {
  if (ignorePop > 0) { ignorePop--; if (!ignorePop) syncHistory(); return; }
  sentinel = false;
  const top = lastOpen(); if (top) closeSheet(top);
  if (!top && sel) exitSel();
});
const lastOpen = () => [...sheets.children].filter((o) => !o.closing).pop();
function openSheet(title, body, { onClose, id } = {}) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  if (id) ov.dataset.sid = id;
  ov.innerHTML = `<div class="sheet" role="dialog" aria-label="${esc(title)}"><div class="grab"></div>
    <div class="sheet-head"><h2>${esc(title)}</h2><button class="x" data-act="close" aria-label="Fermer">✕</button></div><div class="sheet-body">${body}</div></div>`;
  ov._onClose = onClose;
  ov.addEventListener('click', (e) => { if (e.target === ov) closeSheet(ov); });
  sheets.appendChild(ov); document.body.style.overflow = 'hidden'; syncHistory();
  $('.sheet', ov).classList.add('fresh'); setTimeout(() => { const s = $('.sheet', ov); s && s.classList.remove('fresh'); }, 1100);
  initSegs(ov, false);
  return ov;
}
function closeSheet(ov) {
  ov = ov || lastOpen(); if (!ov || ov.closing) return; ov.closing = true;
  $('.sheet', ov).classList.add('closing');
  setTimeout(() => { ov._onClose && ov._onClose(); ov.remove(); if (!sheets.children.length) document.body.style.overflow = ''; syncHistory(); }, 200);
}
function closeDetailSheets() {
  $$('.overlay').forEach((o) => { if ((o.dataset.sid || '').startsWith('detail:')) { o.closing = true; o.remove(); } });
  if (!sheets.children.length) document.body.style.overflow = '';
  syncHistory();
}
function closeAll() {
  $$('.overlay').forEach((o) => { o.closing = true; o._onClose && o._onClose(); o.remove(); });
  document.body.style.overflow = ''; syncHistory();
}

function askText(title, value, cb, { type = 'text', chips = [] } = {}) {
  const ov = openSheet(title, `<input class="input" id="askIn" type="${type}" value="${esc(value || '')}" ${type === 'number' ? 'inputmode="numeric"' : ''} autocomplete="off">
    ${chips.length ? `<div class="tagrow mt">${chips.map((c) => `<button class="tag" data-fill="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
    <div class="actions"><button class="pill pri" id="askOk">Valider</button></div>`);
  const inp = $('#askIn', ov); setTimeout(() => inp.focus(), 300);
  const ok = () => { cb(inp.value.trim()); closeSheet(ov); };
  $('#askOk', ov).onclick = ok; inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
  $$('[data-fill]', ov).forEach((b) => { b.onclick = () => { inp.value = b.dataset.fill; inp.focus(); }; });
}
/* — ajouter d'un coup plusieurs tomes d'une même collection — */
function volPicker(ref) {
  const { base, vol } = volInfo(ref); const name = (ref.series || base || ref.title || '').trim(); if (!name) return;
  const sameS = (b) => norm(b.series || volInfo(b).base) === norm(name);
  const have = () => { const m = {}; S.books.filter(sameS).forEach((b) => { const v = String(b.volume || volInfo(b).vol || '').replace(/^0+/, ''); if (v) m[v] = b; }); return m; };
  const own = have();
  let N = clamp(Math.max((S.series[name] && S.series[name].total) || 0, ...Object.keys(own).map(Number), +vol || 0, 1), 1, 300);
  const pick = new Set(); let status = 'toread';
  const sync = (from) => { for (let n = from; n <= N; n++) if (!(own[n] && !own[n].wishlist)) pick.add(String(n)); [...pick].forEach((n) => { if (+n > N) pick.delete(n); }); };
  sync(1);
  const grid = () => { let h = ''; for (let n = 1; n <= N; n++) { const o = own[n], k = String(n); h += `<button class="volchip ${o && !o.wishlist ? 'own' : pick.has(k) ? 'on' : ''} ${o && o.wishlist ? 'wl' : ''}" data-n="${n}" ${o && !o.wishlist ? 'disabled' : ''}>${n}</button>`; } return h; };
  const ov = openSheet(`Tomes · ${esc(name)}`, `<p class="sub mb">Coche les tomes que tu possèdes : ils sont ajoutés tout de suite, puis leurs infos (auteur, pages, éditeur, année…) et leurs couvertures sont récupérées automatiquement.</p>
    <div class="prog-row"><label class="sub" style="white-space:nowrap">Nombre de tomes parus</label><input class="input" id="vpN" type="number" inputmode="numeric" min="1" max="300" value="${N}" style="flex:1;width:auto;text-align:center"></div>
    <div class="actions" style="margin:10px 0 8px"><button class="pill sm" id="vpAll">Tout cocher</button><button class="pill sm" id="vpNone">Tout décocher</button></div>
    <div class="volgrid" id="vpGrid">${grid()}</div>
    <div class="seg full mt" id="vpSt">${Object.entries(STATUS).map(([k, l]) => `<button class="${status === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>
    <p class="sub mt" id="vpInfo" style="font-size:12px"></p>
    <div class="actions"><button class="pill pri" id="vpOk">Ajouter</button></div>`);
  const upd = () => { const n = pick.size; $('#vpOk', ov).textContent = n ? `Ajouter ${n} tome${n > 1 ? 's' : ''}` : 'Aucun tome coché'; $('#vpOk', ov).disabled = !n; const k = Object.values(own).filter((b) => !b.wishlist).length; $('#vpInfo', ov).textContent = k ? `${k} tome${k > 1 ? 's' : ''} déjà dans ta bibliothèque (grisés). Les tomes ♡ de ta wishlist passent en bibliothèque.` : ''; };
  const paint = () => { $('#vpGrid', ov).innerHTML = grid(); upd(); };
  $('#vpGrid', ov).onclick = (e) => { const c = e.target.closest('.volchip'); if (!c || c.disabled) return; const k = c.dataset.n; pick.has(k) ? pick.delete(k) : pick.add(k); vibrate(6); c.classList.toggle('on', pick.has(k)); upd(); };
  $('#vpN', ov).oninput = (e) => { const v = clamp(parseInt(e.target.value, 10) || 0, 1, 300); if (!parseInt(e.target.value, 10)) return; const old = N; N = v; sync(old + 1); paint(); };
  $('#vpAll', ov).onclick = () => { sync(1); paint(); }; $('#vpNone', ov).onclick = () => { pick.clear(); paint(); };
  $('#vpSt', ov).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; status = b.dataset.v; $$('#vpSt button', ov).forEach((x) => x.classList.toggle('on', x === b)); };
  upd();
  $('#vpOk', ov).onclick = () => {
    if (!pick.size) return;
    if (!ref.series) { ref.series = name; if (!ref.volume && vol) ref.volume = vol; }
    S.series[name] = { total: Math.max(N, (S.series[name] && S.series[name].total) || 0) };
    let k = 0; const nums = [...pick].map(Number).sort((a, b) => a - b);
    nums.forEach((n) => {
      const o = own[n];
      if (o && o.wishlist) { o.wishlist = false; setStatus(o, status, true); k++; queueMeta(o); return; }
      const b = addBook({ title: `${name} Tome ${n}`, series: name, volume: String(n), type: ref.type, author: ref.author || '', publisher: ref.publisher || '', year: '', wishlist: false });
      if (status !== 'toread') setStatus(b, status, true); k++;
    });
    save(); closeSheet(ov); render(); vibrate([10, 40, 10]);
    toast(`${k} tome${k > 1 ? 's' : ''} ajouté${k > 1 ? 's' : ''} ✓ · récupération des infos en cours…`);
  };
}
/* — affecter plusieurs livres à une ou plusieurs étagères d'un coup — */
function shelfPicker() {
  const books = bulkBooks(); if (!books.length) return;
  const names = [...new Set([...allTags(), ...PRESET_TAGS])];
  const st = {}; // tag → { n: nb de livres qui l'ont, to: 'all' | 'none' | 'keep' }
  const add = (t, extra) => { const n = books.filter((b) => b.tags.includes(t)).length; st[t] = { n, to: extra ? 'all' : 'keep' }; };
  names.forEach((t) => add(t, false));
  const state = (t) => { const x = st[t]; return x.to === 'all' ? 'all' : x.to === 'none' ? 'none' : x.n === books.length ? 'all' : x.n ? 'some' : 'none'; };
  const rows = () => Object.keys(st).map((t) => { const k = state(t), x = st[t]; const sub = x.to === 'all' && x.n < books.length ? `+${books.length - x.n}` : x.to === 'none' && x.n ? `−${x.n}` : x.n ? `${x.n}/${books.length}` : '';
    return `<button class="shrow ${k}" data-t="${esc(t)}"><i>${k === 'all' ? '✓' : k === 'some' ? '–' : ''}</i><span>${esc(t)}</span><small>${sub}</small></button>`; }).join('');
  const ov = openSheet(`Étagères · ${books.length} livre${books.length > 1 ? 's' : ''}`, `<p class="sub mb">Touche une étagère pour y ajouter les livres sélectionnés, touche-la encore pour les en retirer.</p>
    <div class="shpick" id="shList">${rows()}</div>
    <div class="prog-row mt"><input class="input" id="shNew" placeholder="Nouvelle étagère…" autocomplete="off" style="flex:1;width:auto;text-align:left"><button class="pill sm" id="shAdd">＋</button></div>
    <div class="actions"><button class="pill pri" id="shOk">Appliquer</button></div>`);
  const paint = () => { $('#shList', ov).innerHTML = rows(); };
  $('#shList', ov).onclick = (e) => {
    const r = e.target.closest('.shrow'); if (!r) return; const t = r.dataset.t, x = st[t], k = state(t); vibrate(8);
    if (k === 'all') x.to = 'none'; else if (k === 'none') x.to = 'all'; else x.to = 'all';   // partiel → tous ; puis retiré au clic suivant
    paint();
  };
  const addNew = () => { const inp = $('#shNew', ov); const v = inp.value.trim().slice(0, 30); if (!v) return; const ex = Object.keys(st).find((t) => norm(t) === norm(v)); if (ex) st[ex].to = 'all'; else add(v, true); inp.value = ''; paint(); };
  $('#shAdd', ov).onclick = addNew; $('#shNew', ov).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addNew(); } };
  $('#shOk', ov).onclick = () => {
    addNew(); let added = 0, removed = 0;
    Object.entries(st).forEach(([t, x]) => {
      if (x.to === 'all') books.forEach((b) => { if (!b.tags.includes(t)) { b.tags.push(t); added++; } });
      else if (x.to === 'none') books.forEach((b) => { const i = b.tags.indexOf(t); if (i >= 0) { b.tags.splice(i, 1); removed++; } });
    });
    if (!added && !removed) { closeSheet(ov); return; }
    save(); closeSheet(ov); exitSel(); render();
    toast(`${added ? `${added} ajout${added > 1 ? 's' : ''}` : ''}${added && removed ? ' · ' : ''}${removed ? `${removed} retrait${removed > 1 ? 's' : ''}` : ''} ✓`);
  };
}
function confirmSheet(title, text, label, cb, cls = 'danger', cancel = 'Annuler') {
  const ov = openSheet(title, `<p class="sub" style="font-size:15px;line-height:1.5">${text}</p><div class="actions"><button class="pill ${cls}" id="cfOk">${label}</button><button class="pill" data-act="close">${cancel}</button></div>`);
  $('#cfOk', ov).onclick = () => { cb(); closeSheet(ov); };
}

/* ───────────────────────── livre en 3D (doigt / souris) ───────────────────────── */
function book3dHTML(b) {
  const h = hash(b.title) % 360, D = clamp(Math.round((b.pages || 240) / 13), 14, 44);
  return `<div class="b3d" style="--W:156px;--H:234px;--D:${D}px;--h:${h}">
    <div class="b3d-stage" aria-label="Livre en 3D : glisse pour le faire tourner">
      <div class="b3d-shadow"></div>
      <div class="b3d-book">
        <div class="b3d-f b3d-front">${cover(b, { tick: false })}</div>
        <div class="b3d-f b3d-back"><b>${esc(b.title)}</b><span>${esc(b.author || '')}</span>${b.pages ? `<em>${b.pages} pages</em>` : ''}${b.isbn ? `<em>ISBN ${esc(b.isbn)}</em>` : ''}<s>Lectopia</s></div>
        <div class="b3d-f b3d-spine"><span>${esc(b.title)}</span></div>
        <div class="b3d-f b3d-pages"></div><div class="b3d-f b3d-top"></div><div class="b3d-f b3d-bot"></div>
      </div>
    </div>
    <div class="b3d-bar"><span>Glisse pour tourner · double tap pour retourner</span></div>
  </div>`;
}
function initBook3d(root) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $$('.b3d-stage', root).forEach((st) => {
    if (st._b3d) return;
    const bk = $('.b3d-book', st), sh = $('.b3d-shadow', st);
    let rx = -8, ry = 26, tx = -8, ty = 26, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, lastIn = 0, moved = 0, lastTap = 0;
    st._b3d = true;
    const snap = () => Math.round(ty / 180) * 180;
    st.addEventListener('pointerdown', (e) => {
      drag = true; lx = e.clientX; ly = e.clientY; vx = vy = 0; moved = 0; lastIn = performance.now();
      try { st.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    });
    st.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      ty += dx * .7; tx = clamp(tx - dy * .5, -60, 60); vy = dx * .7; vx = -dy * .5; lastIn = performance.now();
    });
    const up = () => {
      if (!drag) return; drag = false;
      if (moved < 8) { // simple tap : double tap = retourner le livre
        const n = performance.now();
        if (n - lastTap < 320) { ty = snap() + (Math.abs(ty - snap()) > 90 ? 0 : 180); vy = vx = 0; vibrate(8); lastTap = 0; } else lastTap = n;
      }
      lastIn = performance.now();
    };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('dblclick', (e) => e.preventDefault());
    const t0 = performance.now();
    (function loop(now) {
      if (!st.isConnected) return;
      if (!drag) {
        if (Math.abs(vy) > .04 || Math.abs(vx) > .04) {      // inertie après un lancer
          ty += vy; tx = clamp(tx + vx, -60, 60); vy *= .94; vx *= .94;
        } else if (now - lastIn > 1800) {                            // retour doux + léger balancement
          const base = snap(), t = (now - t0) / 1000;
          ty += ((base + (reduce ? 0 : Math.sin(t * .7) * 22 + 8)) - ty) * .04;
          tx += ((-8 + (reduce ? 0 : Math.sin(t * 1.1) * 5)) - tx) * .04;
        }
      }
      rx += (tx - rx) * .16; ry += (ty - ry) * .16;
      bk.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      sh.style.transform = `translate3d(${(Math.sin(ry * Math.PI / 180) * 26).toFixed(1)}px,0,0) scaleX(${(1 - Math.abs(Math.sin(ry * Math.PI / 180)) * .35).toFixed(3)})`;
      requestAnimationFrame(loop);
    })(performance.now());
  });
}

/* ───────────────────────── fiche livre ───────────────────────── */
function detailHTML(b) {
  const pct = b.pages ? clamp(b.progress / b.pages, 0, 1) : 0; const run = S.timer && S.timer.id === b.id;
  const sugg = [...new Set([...PRESET_TAGS, ...allTags()])].filter((t) => !b.tags.includes(t)).slice(0, 8);
  const bg = b.cover ? `url('${esc(b.cover)}')` : `linear-gradient(135deg,hsl(${hash(b.title) % 360} 70% 45%),hsl(${(hash(b.title) + 60) % 360} 70% 25%))`;
  return `
  <div class="hero-wrap" style="--bgimg:${bg}">${book3dHTML(b)}<div class="hero">
    <div class="tx"><h2>${esc(b.title)}</h2><div class="auth">${esc(b.author || 'Auteur inconnu')}</div>
      <div class="meta">${TYPES[b.type].emoji} ${TYPES[b.type].label}${b.series ? ` · ${esc(b.series)}${b.volume ? ' T' + esc(b.volume) : ''}` : ''}<br>${[b.publisher, b.year, b.pages ? b.pages + ' p.' : ''].filter(Boolean).map(esc).join(' · ')}${b.isbn ? `<br>ISBN ${esc(b.isbn)}` : ''}</div>
    </div></div></div>

  ${b.wishlist ? `<div class="actions" style="margin:0 0 6px"><button class="pill pri" data-act="bought" data-id="${b.id}">J'ai acheté ce livre ✓</button></div>` : `
  <div class="field-l">Statut</div>
  <div class="seg full">${Object.entries(STATUS).map(([k, l]) => `<button class="${b.status === k ? 'on' : ''}" data-act="status" data-id="${b.id}" data-v="${k}">${l}</button>`).join('')}</div>

  ${b.status !== 'toread' || b.progress ? `<div class="field-l">Progression <span>${b.pages ? Math.round(pct * 100) + ' %' : ''}</span></div>
  <div class="prog-row"><input class="input" type="number" inputmode="numeric" min="0" ${b.pages ? `max="${b.pages}"` : ''} value="${b.progress}" data-ch="setpg" data-id="${b.id}"><span class="muted">${b.pages ? '/ ' + b.pages + ' pages' : 'pages'}</span>
    <button class="pill sm" data-act="pg" data-id="${b.id}" data-d="10">+10</button><button class="pill sm" data-act="pg" data-id="${b.id}" data-d="25">+25</button></div>
  ${b.pages ? `<div class="bar mt"><i style="width:${Math.round(pct * 100)}%"></i></div>` : ''}` : ''}
  ${b.status !== 'read' ? `<button class="pill mt ${run ? 'on' : ''}" data-act="${run ? 'timerstop' : 'timer'}" data-id="${b.id}" style="width:100%">${run ? '⏹ Terminer la session' : '⏱ Lancer une session de lecture'}</button>` : ''}

  <div class="field-l">Ma note</div>
  <div class="rate">${[1, 2, 3, 4, 5].map((n) => `<button class="${b.rating >= n ? 'on' : ''}" data-act="rate" data-id="${b.id}" data-v="${n}" aria-label="${n} étoiles">★</button>`).join('')}</div>`}

  <div class="field-l">Étagères</div>
  ${b.tags.length ? `<div class="tagrow">${b.tags.map((t) => `<button class="tag on" data-act="deltag" data-id="${b.id}" data-t="${esc(t)}">${esc(t)} ✕</button>`).join('')}</div>` : ''}
  <div class="tagrow">${sugg.map((t) => `<button class="tag" data-act="addtag" data-id="${b.id}" data-t="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>
  <div class="prog-row mt"><input class="input" id="tagIn" placeholder="Nouvelle étagère…" style="flex:1;width:auto;text-align:left"><button class="pill pri sm" data-act="addtagin" data-id="${b.id}">＋</button></div>

  <div class="field-l">Notes personnelles</div>
  <textarea class="textarea" placeholder="Mon avis, mes impressions…" data-in="notes" data-id="${b.id}">${esc(b.notes)}</textarea>

  <div class="field-l">Citations préférées <span>${b.quotes.length}</span></div>
  ${b.quotes.map((x, i) => `<div class="quote">${esc(x.t)}<small>${x.p ? 'p. ' + esc(x.p) + ' · ' : ''}${x.d}</small><button class="qcard" data-act="quotecard" data-id="${b.id}" data-i="${i}" aria-label="Créer une image à partager">🖼</button><button data-act="delquote" data-id="${b.id}" data-i="${i}" aria-label="Supprimer">✕</button></div>`).join('')}
  <div class="prog-row"><input class="input" id="quoteIn" placeholder="Ajouter une citation…" style="flex:1;width:auto;text-align:left"><input class="input" id="quoteP" placeholder="p." inputmode="numeric" style="width:64px"><button class="pill pri sm" data-act="addquote" data-id="${b.id}">＋</button></div>

  <div class="form" style="margin-top:6px"><div><div class="field-l">Prix (€)</div><input class="input" inputmode="decimal" placeholder="0" value="${b.price || ''}" data-in="price" data-id="${b.id}"></div>
  ${!b.wishlist ? `<div><div class="field-l">Prêté à</div><input class="input" placeholder="Personne" value="${esc(b.lentTo)}" data-in="lentTo" data-id="${b.id}"></div>` : ''}</div>

  ${b.desc ? `<details class="mt"><summary class="field-l" style="cursor:pointer;margin-top:18px">Résumé</summary><p class="sub" style="line-height:1.5;font-size:14px">${esc(b.desc.replace(/<[^>]+>/g, ''))}</p></details>` : ''}

  <div class="actions"><button class="pill" data-act="edit" data-id="${b.id}">✏️ Modifier la fiche</button>${b.author ? `<button class="pill" data-act="sameauthor" data-id="${b.id}">👤 Du même auteur</button>` : ''}<button class="pill" data-act="fillmeta" data-id="${b.id}">✨ Compléter les infos</button>${(b.series || b.volume || /(?:tome|t\.?|vol\.?)\s*\d/i.test(b.title)) ? `<button class="pill" data-act="moretomes" data-id="${b.id}">📚 Ajouter d'autres tomes</button>` : ''}${!b.cover ? `<button class="pill" data-act="autocover" data-id="${b.id}">🖼 Trouver la couverture</button>` : ''}<button class="pill" data-act="owncover" data-id="${b.id}">📷 Photo de couverture</button><button class="pill danger" data-act="del" data-id="${b.id}">🗑 Supprimer</button></div>
  ${b.startedAt || b.finishedAt ? `<p class="hint mt">${b.startedAt ? 'Commencé le ' + fmt(b.startedAt) : ''}${b.finishedAt ? ' · Terminé le ' + fmt(b.finishedAt) : ''}</p>` : ''}`;
}
function openDetail(id) {
  const b = byId(id); if (!b) return;
  const ov = openSheet(b.wishlist ? 'Wishlist' : 'Fiche livre', detailHTML(b), { id: 'detail:' + id });
  initBook3d(ov);
}
function refreshDetail(id) {
  const ov = $(`[data-sid="detail:${id}"]`); const b = byId(id);
  if (ov && b) { const body = $('.sheet-body', ov); const st = body.scrollTop; body.innerHTML = detailHTML(b); body.scrollTop = st; initSegs(body, false); initBook3d(body); }
  render();
}

/* — logique de lecture — */
function setStatus(b, st, silent) {
  if (b.status === st) return;
  b.status = st;
  if (st === 'reading') { if (!b.startedAt) b.startedAt = today(); b.finishedAt = ''; }
  if (st === 'read') {
    if (!b.startedAt) b.startedAt = today();
    b.finishedAt = today(); if (b.pages) b.progress = b.pages;
    logPages(b.id, 0);
    if (S.timer && S.timer.id === b.id) S.timer = null;
    if (!silent) { confetti(); toast('Livre terminé ! 🎉'); }
  }
  if (st === 'toread') b.finishedAt = '';
  vibrate([10, 40, 10]); save();
}
function addPages(b, d) {
  const np = b.pages ? clamp(b.progress + d, 0, b.pages) : Math.max(0, b.progress + d);
  const delta = np - b.progress; if (delta <= 0) return 0;
  b.progress = np; logPages(b.id, delta);
  if (b.status === 'toread') { b.status = 'reading'; b.startedAt = b.startedAt || today(); }
  if (b.pages && np >= b.pages) setStatus(b, 'read'); else toast(`+${delta} pages 📖`);
  vibrate(8); save(); return delta;
}

/* — sessions chronométrées — */
function timerStart(id) {
  const b = byId(id); if (!b) return;
  if (S.timer) { toast('Une session est déjà en cours'); return; }
  if (b.status === 'toread') setStatus(b, 'reading', true);
  S.timer = { id, t0: Date.now() }; save(); vibrate(15); toast('Session lancée ⏱ Bonne lecture !'); render();
  if ($(`[data-sid="detail:${id}"]`)) refreshDetail(id);
}
function timerStop() {
  const t = S.timer; if (!t) return; const b = byId(t.id); if (!b) { S.timer = null; save(); render(); return; }
  const min = Math.max(1, Math.round((Date.now() - t.t0) / 60000));
  const ov = openSheet('Fin de session', `<div class="hero-wrap" style="--bgimg:linear-gradient(135deg,#8b6bff,#ff5fa2)"><div style="text-align:center;padding:10px 0"><div class="big">${fmtDur(min)}</div><div class="sub">de lecture — ${esc(b.title)}</div></div></div>
    <div class="field-l">Je suis arrivé à la page</div>
    <input class="input" id="endP" type="number" inputmode="numeric" min="0" ${b.pages ? `max="${b.pages}"` : ''} value="${b.progress}">
    <div class="actions"><button class="pill pri" id="endOk">Enregistrer la session</button><button class="pill danger" id="endNo">Annuler la session</button></div>`);
  $('#endOk', ov).onclick = () => {
    const np = Math.max(0, parseInt($('#endP', ov).value, 10) || b.progress); const before = b.progress;
    const delta = np > before ? addPages(b, np - before) : 0;
    S.sessions.push({ d: ymd(new Date(t.t0)), id: b.id, min, p: delta, h: new Date(t.t0).getHours() });
    if (!delta) logPages(b.id, 0);
    S.timer = null; save(); closeSheet(ov); vibrate([10, 40, 10]); toast(`Session enregistrée : ${fmtDur(min)}${delta ? ` · ${delta} pages` : ''} ✓`);
    if ($(`[data-sid="detail:${b.id}"]`)) refreshDetail(b.id); else render();
  };
  $('#endNo', ov).onclick = () => { S.timer = null; save(); closeSheet(ov); render(); if ($(`[data-sid="detail:${b.id}"]`)) refreshDetail(b.id); };
}

/* — formulaire (édition + ajout manuel) — */
function formHTML(b) {
  return `<div class="form">
    <div class="full"><label>Titre *</label><input class="input" name="title" value="${esc(b.title)}" required></div>
    <div class="full"><button type="button" class="pill sm coverbtn" data-act="formfill">✨ Auto-remplir depuis le titre</button></div>
    <div class="full"><label>Auteur</label><input class="input" name="author" value="${esc(b.author)}"></div>
    <div><label>Type</label><select class="select" name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${b.type === k ? 'selected' : ''}>${v.emoji} ${v.label}</option>`).join('')}</select></div>
    <div><label>Pages</label><input class="input" name="pages" type="number" inputmode="numeric" value="${b.pages || ''}"></div>
    <div><label>Série</label><input class="input" name="series" value="${esc(b.series)}"></div>
    <div><label>N° de tome</label><input class="input" name="volume" inputmode="numeric" value="${esc(b.volume)}"></div>
    <div><label>Éditeur</label><input class="input" name="publisher" value="${esc(b.publisher)}"></div>
    <div><label>Année</label><input class="input" name="year" inputmode="numeric" value="${esc(b.year)}"></div>
    <div><label>ISBN</label><input class="input" name="isbn" inputmode="numeric" value="${esc(b.isbn)}"></div>
    <div><label>Prix (€)</label><input class="input" name="price" inputmode="decimal" value="${b.price || ''}"></div>
    <div class="full"><label>Couverture (lien image)</label><input class="input" name="cover" type="url" placeholder="https://…" value="${esc(b.cover)}"></div>
  </div>`;
}
function readForm(root) {
  const o = {}; $$('[name]', root).forEach((el) => { o[el.name] = el.value.trim(); });
  o.pages = parseInt(o.pages, 10) || 0; o.price = num(o.price); return o;
}
function saveForm(root, editing, wl, done) {
  const o = readForm(root); if (!o.title) { toast('Il faut au moins un titre'); return; }
  if (editing) { Object.assign(editing, o); save(); done(); refreshDetail(editing.id); toast('Fiche mise à jour ✓'); return; }
  const sv = !o.series && parseSeries(o.title); if (sv) { o.series = sv.series; o.volume = o.volume || sv.volume; }
  const dup = findDup(o);
  const create = () => { const b = addBook(Object.assign(o, { wishlist: wl })); done(); render(); offerTomes(b); toast(wl ? 'Ajouté à la wishlist ♡' : 'Ajouté à ta bibliothèque ✓', { label: 'Annuler', fn: () => { removeSilently(b.id); render(); } }); };
  if (dup && !dup.wishlist) confirmSheet('Déjà dans ta bibliothèque', `« ${esc(dup.title)} » est déjà dans ta bibliothèque. L'ajouter quand même ?`, 'Ajouter un doublon', create);
  else create();
}
function removeSilently(id) { S.books = S.books.filter((b) => b.id !== id); S.log = S.log.filter((l) => l.id !== id); save(); }
function openForm(id) {
  const editing = byId(id); const b = editing || newBook({});
  const ov = openSheet('Modifier la fiche', formHTML(b) + '<div class="actions"><button class="pill pri" id="fSave">Enregistrer</button></div>');
  $('#fSave', ov).onclick = () => saveForm(ov, editing, false, () => closeSheet(ov));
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
var gbDown = 0;
async function bnfSearch(text, byIsbn, custom) {
  const q = custom || (byIsbn ? `bib.isbn adj "${text}"` : `bib.anywhere all "${text.replace(/"/g, ' ')}"`);
  const r = await fetch(`https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&query=${encodeURIComponent(q)}&recordSchema=dublincore&maximumRecords=${byIsbn ? 3 : 12}`);
  if (!r.ok) throw new Error(r.status);
  const x = new DOMParser().parseFromString(await r.text(), 'text/xml');
  return [...x.getElementsByTagNameNS('*', 'dc')].map((d) => {
    const g = (n) => [...d.getElementsByTagNameNS('*', n)].map((e) => e.textContent.trim());
    const ib = g('identifier').map((i) => (i.match(/^ISBN\s*([\dXx-]+)/) || [])[1]).filter(Boolean)[0] || '';
    const cr = (g('creator')[0] || '').replace(/\s*\(.*$/, '').replace(/\.\s*(Auteur|Illustrateur|Traducteur|Éditeur)[^.]*$/i, '');
    const au = cr.includes(',') ? cr.split(',').reverse().map((p) => p.trim()).join(' ') : cr;
    let t = (g('title')[0] || '').split(' / ')[0].replace(/\s+(scénario|dessin|texte)\b.*$/i, '');
    const nd = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (au && nd(t).endsWith(nd(au))) t = t.slice(0, t.length - au.length).trim();
    const pg = ((g('format')[0] || '').match(/(\d{2,4})\s*p\./) || [])[1];
    return { title: t, author: au, cover: '', isbn: isbn13(ib) || ib, pages: pg ? +pg : 0, year: (g('date')[0] || '').slice(0, 4), publisher: (g('publisher')[0] || '').replace(/\s*\(.*\)/, ''), desc: '', cats: [...g('subject'), ...g('description')].join(' '), type: g('type')[0] || '' };
  }).filter((it) => it.title && it.isbn && (!it.type || /texte imprim/i.test(it.type)));
}
async function olByIsbn(code) {
  const j = await fetchT(`https://openlibrary.org/api/books?bibkeys=ISBN:${code}&format=json&jscmd=data`);
  return Object.values(j).map((x) => ({ title: x.title || '', author: (x.authors || []).map((a) => a.name).join(', '), cover: (x.cover && (x.cover.large || x.cover.medium)) || '', isbn: code, pages: x.number_of_pages || 0, year: String(x.publish_date || '').slice(-4), publisher: ((x.publishers || [])[0] || {}).name || '', desc: '', cats: '' })).filter((x) => x.title);
}
async function searchBooks(text) {
  const raw = text.trim(); const code = raw.replace(/[-\s]/g, '');
  const isb = isIsbn(code); const query = isb ? `isbn:${code}` : raw;
  const key = (S.settings.gbKey || '').trim();
  let items = [], hadOk = false;
  if (key || Date.now() - gbDown > 30 * 60 * 1000) {
    try {
      const j = await fetchT(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=20&printType=books${key ? '&key=' + encodeURIComponent(key) : ''}`);
      hadOk = true; items = (j.items || []).map(gb).filter((x) => x.title);
    } catch (e) { if (/^(429|403)$/.test(String(e.message))) gbDown = Date.now(); /* quota Google épuisé : on passe aux autres sources */ }
  }
  if (!items.length && !/^(inauthor|intitle):/.test(raw)) {
    try {
      const f = 'title,author_name,cover_i,first_publish_year,number_of_pages_median,isbn,publisher';
      const u = isb ? `https://openlibrary.org/search.json?isbn=${code}&limit=10&fields=${f}` : `https://openlibrary.org/search.json?q=${encodeURIComponent(raw)}&limit=20&fields=${f}`;
      const j = await fetchT(u); hadOk = true;
      items = (j.docs || []).map((d) => ({ title: d.title || '', author: (d.author_name || []).join(', '), cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : '', isbn: (d.isbn || []).find((x) => x.length === 13) || (d.isbn || [])[0] || '', pages: d.number_of_pages_median || 0, year: d.first_publish_year || '', publisher: (d.publisher || [])[0] || '', desc: '', cats: '' })).filter((x) => x.title);
    } catch (e) { /* suite */ }
  }
  if (isb && !items.length) { try { items = await olByIsbn(isbn13(code) || code); hadOk = true; } catch (e) { /* suite */ } }
  // Bibliothèque nationale de France : très bon pour les livres, mangas et BD français
  if (items.length < 4 && !/^(inauthor|intitle):/.test(raw)) {
    try { const bn = await bnfSearch(isb ? (isbn13(code) || code) : raw, isb); hadOk = true; items = items.concat(bn); } catch (e) { /* suite */ }
  }
  const seen = new Set(); items = items.filter((x) => { const k = x.isbn ? isbn13(x.isbn) || x.isbn : norm(x.title + x.author); if (seen.has(k)) return false; seen.add(k); return true; });
  return { items, error: !items.length && !hadOk };
}
/* ───────────────── enrichissement automatique des infos (pages, auteur, éditeur, genre…) ───────────────── */
async function gbByIsbn(code) {
  const key = (S.settings.gbKey || '').trim(); if (!key && Date.now() - gbDown < 30 * 60 * 1000) return null;
  try { const j = await fetchT(`https://www.googleapis.com/books/v1/volumes?q=isbn:${code}&maxResults=3${key ? '&key=' + encodeURIComponent(key) : ''}`, 7000); const it = (j.items || []).map(gb)[0]; return it || null; }
  catch (e) { if (/^(429|403)$/.test(String(e.message))) gbDown = Date.now(); return null; }
}
async function olMeta(code) {
  try {
    const j = await fetchT(`https://openlibrary.org/api/books?bibkeys=ISBN:${code}&format=json&jscmd=data`, 7000); const x = Object.values(j)[0]; if (!x) return null;
    const m = { title: x.title || '', author: (x.authors || []).map((a) => a.name).join(', '), pages: x.number_of_pages || 0, year: String(x.publish_date || '').slice(-4).replace(/\D/g, ''), publisher: ((x.publishers || [])[0] || {}).name || '', cats: (x.subjects || []).slice(0, 12).map((o) => o.name).join(' '), desc: '' };
    try { const e = await fetchT(`https://openlibrary.org/isbn/${code}.json`, 6000); const wk = (e.works || [])[0]; if (wk) { const w = await fetchT(`https://openlibrary.org${wk.key}.json`, 6000); const d = w.description; m.desc = typeof d === 'string' ? d : (d && d.value) || ''; if (!m.pages && e.number_of_pages) m.pages = e.number_of_pages; } } catch (er) { /* facultatif */ }
    return m;
  } catch (e) { return null; }
}
const cleanDesc = (d) => String(d || '').replace(/<[^>]+>/g, ' ').replace(/\s*\r?\n\s*/g, ' ').replace(/\s{2,}/g, ' ').replace(/\(\[?source[^)]*\)/ig, '').trim().slice(0, 700);
// meilleur résultat pour un titre (+ auteur, + tome) saisi à la main
function bestMatch(b, items) {
  const tw = (x) => norm(x).split(' ').filter((w) => w.length > 1 && !/^(tome|vol|volume|t)$/.test(w));
  const { base, vol } = volInfo(b); const want = tw(base || b.title); const au = tw(b.author || '');
  let best = null, bs = 0;
  items.forEach((c) => {
    const ct = tw(c.title); if (!ct.length || !want.length) return;
    const hit = want.filter((w) => ct.includes(w)).length / want.length; if (hit < .6) return;
    let sc = hit - Math.max(0, ct.length - want.length - (vol ? 2 : 0)) * .05;
    if (au.length) { const ca = tw(c.author); sc += au.some((w) => ca.includes(w)) ? .35 : -.15; }
    if (vol) { const nums = (c.title.match(/\d+/g) || []).map((n) => String(+n)); sc += nums.includes(vol) ? .4 : -.3; }
    if (c.isbn) sc += .1; if (c.pages) sc += .05;
    if (sc > bs) { bs = sc; best = c; }
  });
  return bs >= .5 ? best : null;
}
// rassemble toutes les infos connues d'un livre : renvoie { …champs, type, tags } ou null
async function lookupMeta(b) {
  let code = isbn13(b.isbn), base = null;
  if (!code) {
    const r = await searchBooks(`${b.title} ${b.author || ''}`.trim()); const m = bestMatch(b, r.items);
    if (!m) { if (r.error) return null; const r2 = b.author ? await searchBooks(b.title) : { items: [] }; base = bestMatch(b, r2.items); if (!base) return null; } else base = m;
    code = isbn13(base.isbn);
  }
  const [g, o, f] = await Promise.all([code ? gbByIsbn(code) : null, code ? olMeta(code) : null, code ? bnfSearch(code, true).then((x) => x[0] || null).catch(() => null) : null]);
  const src = [f, g, o, base].filter(Boolean); if (!src.length) return null;
  const pick = (k) => { for (const x of src) if (x[k]) return x[k]; return k === 'pages' ? 0 : ''; };
  const cats = src.map((x) => x.cats || '').join(' ');
  const m = { isbn: code || '', title: pick('title'), author: pick('author'), pages: pick('pages'), year: pick('year'), publisher: pick('publisher'), desc: cleanDesc(g && g.desc || o && o.desc || (base && base.desc) || ''), cover: (g && g.cover) || (base && base.cover) || '', cats };
  m.type = guessType({ cats, title: m.title || b.title, publisher: m.publisher || b.publisher });
  m.tags = genreTags(cats);
  return m;
}
// remplit uniquement les champs vides ; renvoie la liste des champs complétés
function applyMeta(b, m) {
  const done = [];
  const set = (k, v, label) => { if (v && !b[k]) { b[k] = v; done.push(label || k); } };
  set('isbn', m.isbn, 'ISBN'); set('author', m.author, 'auteur'); set('pages', m.pages, 'pages'); set('year', m.year, 'année'); set('publisher', m.publisher, 'éditeur'); set('desc', m.desc, 'résumé'); set('cover', m.cover, 'couverture');
  if (!b.series && !b.volume) { const sv = parseSeries(m.title) || parseSeries(b.title); if (sv) { b.series = sv.series; b.volume = sv.volume; done.push('série'); } }
  if (b.type === 'livre' && m.type && m.type !== 'livre') { b.type = m.type; done.push('type'); }
  if (!(b.tags || []).length && m.tags && m.tags.length) { b.tags = m.tags.slice(); done.push('genre'); }
  return done;
}
var metaQ = [], metaRun = false, metaMiss = (() => { try { return JSON.parse(localStorage.getItem('lectopia.metamiss') || '{}'); } catch (e) { return {}; } })();
const needsMeta = (b) => !b.pages || !b.author || !b.publisher || !b.year || !b.desc;
function queueMeta(b) { if (!b || !b.title || S.settings.autoMeta === false || !needsMeta(b)) return; if (metaMiss[b.id] && Date.now() - metaMiss[b.id] < 3 * 864e5) return; if (!metaQ.includes(b.id)) metaQ.push(b.id); if (!metaRun) metaPump(); }
async function metaPump() {
  metaRun = true;
  while (metaQ.length) {
    const b = byId(metaQ.shift());
    if (b && navigator.onLine !== false) {
      try { const m = await lookupMeta(b); const d = m ? applyMeta(b, m) : []; if (d.length) { save(); refreshDetail(b.id); } else { metaMiss[b.id] = Date.now(); try { localStorage.setItem('lectopia.metamiss', JSON.stringify(metaMiss)); } catch (e) { /* ignore */ } } } catch (e) { /* suite */ }
      await new Promise((r) => setTimeout(r, 700));
    }
  }
  metaRun = false;
}
async function fillBook(b) {
  if (!b) return; if (navigator.onLine === false) return toast('Pas de connexion');
  toast('Recherche des infos…'); delete metaMiss[b.id];
  const m = await lookupMeta(b).catch(() => null);
  if (!m) return toast('Aucune info trouvée · vérifie le titre ou l\'auteur');
  const d = applyMeta(b, m);
  if (d.length) { save(); refreshDetail(b.id); render(); toast(`Complété : ${d.slice(0, 4).join(', ')}${d.length > 4 ? '…' : ''} ✨`); } else toast('La fiche est déjà complète ✓');
}
/* ───────────────── couvertures automatiques (ISBN → Decitre, Amazon, Open Library, Google) ───────────────── */
const isbn13 = (x) => { x = String(x || '').replace(/[-\s]/g, '').toUpperCase(); if (/^\d{13}$/.test(x)) return x;
  if (/^\d{9}[\dX]$/.test(x)) { const d = '978' + x.slice(0, 9); let t = 0; for (let i = 0; i < 12; i++) t += +d[i] * (i % 2 ? 3 : 1); return d + ((10 - t % 10) % 10); } return ''; };
const isbn10 = (x) => { const t = isbn13(x); if (!t || !t.startsWith('978')) return ''; const d = t.slice(3, 12); let n = 0; for (let k = 0; k < 9; k++) n += (10 - k) * +d[k]; const c = (11 - n % 11) % 11; return d + (c === 10 ? 'X' : c); };
const coverUrls = (isbn) => { const a = isbn13(isbn), b = isbn10(isbn); return [
  a && `https://products-images.di-static.com/image/-/${a}-475x500-1.jpg`,
  b && `https://images-na.ssl-images-amazon.com/images/P/${b}.01.LZZZZZZZ.jpg`,
  a && `https://covers.openlibrary.org/b/isbn/${a}-L.jpg?default=false`].filter(Boolean); };
var covMiss = (() => { try { return JSON.parse(localStorage.getItem('lectopia.covmiss') || '{}'); } catch (e) { return {}; } })();
const covMissed = (isbn) => { const k = isbn13(isbn); return !!(k && covMiss[k] && Date.now() - covMiss[k] < 3 * 864e5); };
function covMark(isbn) { const k = isbn13(isbn); if (!k) return; covMiss[k] = Date.now(); try { localStorage.setItem('lectopia.covmiss', JSON.stringify(covMiss)); } catch (e) { /* ignore */ } }
function coverList(b) {
  const l = []; if (b.cover) l.push(b.cover);
  if (b.isbn && !(b.cover && b.cover.startsWith('data:')) && !covMissed(b.isbn)) coverUrls(b.isbn).forEach((u) => { if (!l.includes(u)) l.push(u); });
  return l;
}
function coverNext(img) {
  const a = (img.dataset.alt || '').split('|').filter(Boolean);
  if (a.length) { img.dataset.alt = a.slice(1).join('|'); img.src = a[0]; return; }
  if (img.dataset.isbn && !img.dataset.bid) covMark(img.dataset.isbn);
  else if (img.dataset.isbn && img.dataset.bid) { const b = byId(img.dataset.bid); if (b && !b.cover) covMark(b.isbn); }
  img.remove();
}
var covCached = new Set();
function cacheCover(u) {
  if (!u || u.startsWith('data:') || u.startsWith('blob:') || covCached.has(u) || !window.caches) return; covCached.add(u);
  caches.open('lectopia-img-v1').then(async (c) => {
    if (await c.match(u)) return;
    const r = await fetch(u, { mode: 'no-cors', referrerPolicy: 'no-referrer' }); await c.put(u, r);
    const ks = await c.keys(); if (ks.length > 500) for (const k of ks.slice(0, ks.length - 500)) c.delete(k);
  }).catch(() => {});
}
function coverChk(img) {
  if (img.naturalWidth <= 2 || img.naturalHeight <= 2) { coverNext(img); return; }
  // une couverture trouvée par la chaîne de secours est mémorisée sur le livre
  cacheCover(img.src);
  if (img.dataset.bid && img.dataset.first && img.src !== img.dataset.first) { const b = byId(img.dataset.bid); if (b && b.cover !== img.src) { b.cover = img.src; save(); } }
}
const imgOk = (u) => new Promise((r) => { const i = new Image(); i.referrerPolicy = 'no-referrer'; const t = setTimeout(() => r(false), 6000);
  i.onload = () => { clearTimeout(t); r(i.naturalWidth >= 60 && i.naturalHeight >= 80); }; i.onerror = () => { clearTimeout(t); r(false); }; i.src = u; });
// série + tome : « One Piece » T54 → { base: 'One Piece', vol: '54' }
function volInfo(b) {
  let base = String(b.series || b.title || '').trim(), vol = String(b.volume || '').trim().replace(/^0+(?=\d)/, '');
  const re = /^(.*?)[\s,:–-]*(?:tome|t\.?|vol(?:ume)?\.?|n°|#)?\s*0*(\d{1,3})$/i;
  if (!vol) { const m = base.match(re); if (m && m[1].trim().length > 1) { base = m[1].trim(); vol = m[2]; } }
  else { const m = base.match(re); if (m && m[2] === vol && m[1].trim().length > 1) base = m[1].trim(); }
  base = base.replace(/[\s,:–-]*(?:tome|t\.?|vol(?:ume)?\.?)$/i, '').trim();
  return { base, vol };
}
// ISBN candidats d'un livre saisi à la main (pas d'ISBN) : BnF (titre exact de la série + tome), puis Open Library
async function volumeIsbns(b) {
  const { base, vol } = volInfo(b); const out = []; const add = (x) => { const k = isbn13(x); if (k && !out.includes(k)) out.push(k); };
  if (base && vol) {
    try { const r = await bnfSearch(`${base}. ${vol}`, false, `bib.title adj "${base.replace(/"/g, ' ')}. ${vol}"`); r.forEach((it) => add(it.isbn)); } catch (e) { /* suite */ }
    try {
      const f = 'title,cover_i,isbn,language';
      const j = await fetchT(`https://openlibrary.org/search.json?q=${encodeURIComponent(base + ' ' + vol)}&limit=12&fields=${f}`);
      const re = new RegExp(`(^|[^\\d])0*${vol}([^\\d]|$)`);
      (j.docs || []).filter((d) => re.test(d.title || '')).forEach((d) => {
        const l = (d.isbn || []).map(isbn13).filter(Boolean);
        l.filter((x) => x.startsWith('9782')).forEach(add); l.slice(0, 3).forEach(add);
        if (d.cover_i) out.push('olid:' + d.cover_i);
      });
    } catch (e) { /* suite */ }
  }
  return out;
}
async function findCover(b) {
  const tryIsbn = async (isbn) => { for (const u of coverUrls(isbn)) if (await imgOk(u)) return u; return ''; };
  const found = (u, isbn) => { if (isbn && !b.isbn) b.isbn = isbn; return u; };
  let url = b.isbn ? await tryIsbn(b.isbn) : '';
  if (url) return url;
  // 1) série + tome (mangas, BD)
  for (const x of await volumeIsbns(b)) {
    if (x.startsWith('olid:')) { const u = `https://covers.openlibrary.org/b/id/${x.slice(5)}-L.jpg`; if (await imgOk(u)) return u; continue; }
    const u = await tryIsbn(x); if (u) return found(u, x);
  }
  // 2) recherche générale par titre et auteur
  if (b.title) {
    const r = await searchBooks(`${b.title} ${b.author || ''}`);
    for (const c of r.items.slice(0, 6)) {
      const u = (c.isbn && await tryIsbn(c.isbn)) || (c.cover && await imgOk(c.cover) ? c.cover : '');
      if (u) return found(u, c.isbn ? isbn13(c.isbn) || c.isbn : '');
    }
  }
  return '';
}
async function autoCover(b, silent) {
  if (!b) return;
  if (!silent) toast('Recherche de la couverture…');
  const url = await findCover(b).catch(() => '');
  if (url) { b.cover = url; save(); refreshDetail(b.id); if (!silent) toast('Couverture trouvée ✓'); }
  else { if (b.isbn) covMark(b.isbn); if (!silent) toast('Aucune couverture trouvée · tu peux la photographier'); }
}
// file d'attente en arrière-plan : un livre sans couverture la cherche tout seul
var covQ = [], covRun = false, covFound = 0;
function queueCover(b) { if (!b || b.cover || S.settings.autoCover === false) return; if (!covQ.includes(b.id)) covQ.push(b.id); if (!covRun) covPump(); }
async function covPump() {
  covRun = true;
  while (covQ.length) {
    const b = byId(covQ.shift());
    if (b && !b.cover && navigator.onLine !== false) {
      const url = await findCover(b).catch(() => '');
      if (url) { b.cover = url; covFound++; save(); } else if (b.isbn) covMark(b.isbn);
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  covRun = false;
  if (covFound) { const n = covFound; covFound = 0; if (!sheets.children.length && !document.body.classList.contains('touring')) render(); if (covManual) { covManual = false; toast(`${n} couverture${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''} ✓`); } }
  else if (covManual) { covManual = false; toast('Aucune nouvelle couverture trouvée'); }
}
var covManual = false;
function coverSweep(force, max) {
  const miss = S.books.filter((b) => !b.cover && (b.isbn || b.title) && (force || !b.isbn || !covMissed(b.isbn)));
  if (force) miss.forEach((b) => { if (b.isbn) delete covMiss[isbn13(b.isbn)]; });
  miss.slice(0, max || 12).forEach((b) => { if (!covQ.includes(b.id)) covQ.push(b.id); });
  if (miss.length && !covRun) covPump();
  return miss.length;
}
// photo de la couverture prise avec l'appareil (recadrée en 2:3, 240×360)
function ownCoverFrom(file, id) {
  const b = byId(id); if (!b || !file) return;
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const W = 240, H = 360, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const r = W / H, ir = im.naturalWidth / im.naturalHeight; let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0;
    if (ir > r) { sw = sh * r; sx = (im.naturalWidth - sw) / 2; } else { sh = sw / r; sy = (im.naturalHeight - sh) / 2; }
    x.imageSmoothingQuality = 'high'; x.drawImage(im, sx, sy, sw, sh, 0, 0, W, H); URL.revokeObjectURL(url);
    b.cover = c.toDataURL('image/jpeg', .72); save(); refreshDetail(id); toast('Couverture enregistrée ✓');
  };
  im.onerror = () => { URL.revokeObjectURL(url); toast('Image illisible'); };
  im.src = url;
}

/* — résultats de recherche : ajout avec détection de doublons « souples » — */
function offerTomes(b) {
  if (!b || b.wishlist || !(b.series && b.volume)) return;
  const n = S.books.filter((x) => !x.wishlist && norm(x.series) === norm(b.series)).length; if (n !== 1) return;
  setTimeout(() => confirmSheet('Tu as d\'autres tomes ?', `Ajoute d'un coup les autres tomes de « ${esc(b.series)} » que tu possèdes : les infos et les couvertures sont récupérées automatiquement.`, '📚 Ajouter plusieurs tomes', () => volPicker(b), 'pri', 'Non merci'), 700);
}
function addCand(c, wl, after) {
  const go = () => {
    const b = addBook(candToBook(c, wl)); vibrate([10, 40, 10]);
    toast(wl ? 'Ajouté à la wishlist ♡' : 'Ajouté à ta bibliothèque ✓', { label: 'Annuler', fn: () => { removeSilently(b.id); render(); after && after(); } });
    after && after(); if (S.ui.view !== 'home') render();
    offerTomes(b);
  };
  const sim = similar(c);
  if (sim) confirmSheet('C\'est le même livre ?', `Ça ressemble à « ${esc(sim.title)} »${sim.wishlist ? ' (dans ta wishlist)' : ' (déjà dans ta bibliothèque)'}.`, 'Ajouter quand même', go, 'pri', 'Non, c\'est le même');
  else go();
}
function candRows(items, act) {
  return items.map((c, i) => {
    const dup = findDup(c); let btns;
    if (dup && !dup.wishlist) btns = '<span class="badge g" style="margin:0;text-align:center">✓ Déjà possédé</span>';
    else if (dup && dup.wishlist) btns = `<span class="badge a" style="margin:0;text-align:center">♡ Wishlist</span><button class="pill sm pri" data-act="bought" data-id="${dup.id}">Acheté</button>`;
    else btns = `<button class="pill sm pri" data-act="${act}" data-i="${i}" data-wl="0">＋ Biblio</button><button class="pill sm" data-act="${act}" data-i="${i}" data-wl="1">♡</button>`;
    return `<div class="res">${cover({ title: c.title, cover: c.cover, volume: '' }, { vol: false })}<div class="tx"><b>${esc(c.title)}</b><span>${esc(c.author || '—')}</span><span>${[c.publisher, c.year, c.pages ? c.pages + ' p.' : ''].filter(Boolean).map(esc).join(' · ')}</span></div><div class="btns">${btns}</div></div>`;
  }).join('');
}
const skeleton = '<div class="sk"></div><div class="sk"></div><div class="sk"></div>';

/* — feuille d'ajout — */
const A = { tab: 'search', results: [], loading: false, msg: '', ov: null, q: '', scan: { mode: 'shop', added: 0, last: '', lastT: 0, paused: false, cur: null, track: null, torch: false } };
let stopCam = null;
function openAdd(tab = 'search') {
  A.tab = tab; A.results = []; A.loading = false; A.msg = ''; A.q = '';
  A.ov = openSheet('Ajouter un livre', '<div id="addBody"></div>', { onClose: () => { stopScan(); A.ov = null; render(); } });
  renderAdd();
}
function renderAdd() {
  const body = $('#addBody', A.ov); if (!body) return;
  const seg = `<div class="seg full mb">${[['search', '🔎 Chercher'], ['scan', '📷 Scanner'], ['manual', '✏️ Manuel']].map(([k, l]) => `<button class="${A.tab === k ? 'on' : ''}" data-act="addtab" data-v="${k}">${l}</button>`).join('')}</div>`;
  if (A.tab !== 'scan') stopScan();
  if (A.tab === 'manual') {
    body.innerHTML = seg + formHTML(newBook({})) + '<div class="actions"><button class="pill pri" id="fAdd">Ajouter à ma bibliothèque</button><button class="pill" id="fWish">♡ Wishlist</button></div>';
    $('#fAdd', body).onclick = () => saveForm(body, null, false, () => closeSheet(A.ov));
    $('#fWish', body).onclick = () => saveForm(body, null, true, () => closeSheet(A.ov));
  } else if (A.tab === 'search') {
    body.innerHTML = seg + `<label class="search glass" style="margin-bottom:10px">${I.search}<input id="aq" type="search" placeholder="Titre, auteur ou ISBN…" autocomplete="off" enterkeyhint="search" value="${esc(A.q)}"></label><button class="pill coverbtn" data-act="coverphoto">📸 Photographier la couverture</button><input type="file" id="coverFile" accept="image/*" capture="environment" hidden><div id="aRes">${resHTML()}</div>`;
    $('#coverFile', body).onchange = (e) => coverSearch(e.target.files[0]);
    const inp = $('#aq', body); let t; if (!A.results.length) setTimeout(() => inp.focus(), 350);
    inp.oninput = () => { clearTimeout(t); A.q = inp.value; t = setTimeout(() => runSearch(inp.value), 450); };
    inp.onkeydown = (e) => { if (e.key === 'Enter') { clearTimeout(t); runSearch(inp.value); inp.blur(); } };
  } else {
    const m = A.scan.mode;
    body.innerHTML = seg + `<div class="seg full mb" id="scanModes"><button class="${m === 'shop' ? 'on' : ''}" data-act="scanmode" data-v="shop">🛒 Mode librairie</button><button class="${m === 'batch' ? 'on' : ''}" data-act="scanmode" data-v="batch">📚 Ajout en rafale</button></div>
      <div id="scanBox"><div class="msg">Démarrage de la caméra…</div></div>
      <p class="hint" id="scanHint"></p>
      <div class="prog-row mt"><input class="input" id="isbnIn" placeholder="…ou tape l'ISBN" inputmode="numeric" style="flex:1;width:auto;text-align:left"><button class="pill pri sm" id="isbnGo">OK</button></div><div id="manualVerdict" class="vd"></div>`;
    $('#isbnGo', body).onclick = () => { const v = $('#isbnIn', body).value.replace(/[^\dXx]/g, ''); if (isIsbn(v)) { A.scan.paused = true; onScanned(v); } else toast('ISBN invalide (10 ou 13 chiffres)'); };
    scanHint(); startScan();
  }
  initSegs(body, false);
}
function scanHint() {
  const h = $('#scanHint'); if (!h) return;
  h.textContent = A.scan.mode === 'shop' ? 'En librairie : scanne un livre pour savoir tout de suite si tu l\'as déjà.' : 'Scanne les livres à la suite : chacun est ajouté automatiquement à ta bibliothèque.';
}
function resHTML() {
  if (A.loading) return skeleton;
  if (A.msg) return `<p class="hint">${A.msg}</p>`;
  return candRows(A.results, 'addc');
}
async function runSearch(text) {
  if (!text.trim() || text.trim().length < 2) { A.results = []; A.msg = ''; A.loading = false; paintRes(); return; }
  if (!navigator.onLine) { A.msg = 'Pas de connexion : la recherche en ligne a besoin d\'internet. Tu peux utiliser l\'ajout manuel.'; A.results = []; paintRes(); return; }
  A.loading = true; A.msg = ''; paintRes();
  const mine = text; const r = await searchBooks(text);
  if ($('#aq') && $('#aq').value !== mine) return;
  A.loading = false; A.results = r.items;
  A.msg = r.error ? 'Impossible de joindre le service de recherche. Réessaie ou ajoute le livre à la main.' : (!r.items.length ? 'Aucun résultat. Essaie avec moins de mots, ou ajoute-le manuellement.' : '');
  paintRes();
}
function paintRes() { const r = $('#aRes'); if (r) r.innerHTML = resHTML(); }

/* — liste de candidats générique (même auteur, tome suivant) — */
const C = { items: [], ov: null };
function openCands(title, items, note) {
  C.items = items;
  C.ov = openSheet(title, `${note ? `<p class="sub mb">${note}</p>` : ''}<div id="cRes">${candRows(items, 'addc2')}</div>`, { onClose: () => { C.ov = null; } });
}
const paintCands = () => { const r = $('#cRes'); if (r) r.innerHTML = candRows(C.items, 'addc2'); };

/* — scanner de code-barres (librairie / rafale) — */
function stopScan() { if (stopCam) { try { stopCam(); } catch (e) { /* ignore */ } stopCam = null; } A.scan.track = null; A.scan.torch = false; }
let zxingP;
function loadZXing() {
  if (window.ZXing) return Promise.resolve();
  return zxingP ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'; s.onload = res; s.onerror = () => { zxingP = null; rej(new Error('zxing')); }; document.head.appendChild(s); });
}
async function startScan() {
  stopScan();
  const box = $('#scanBox'); if (!box) return;
  const sc = A.scan; sc.paused = false; sc.cur = null; sc.added = 0; sc.last = '';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { box.classList.add('off'); box.innerHTML = '<div class="msg">La caméra n\'est pas disponible ici (HTTPS requis).<br>Tape l\'ISBN ci-dessous.</div>'; return; }
  box.innerHTML = '<video playsinline muted autoplay></video><div class="scan-frame"></div><div class="scan-top"><span class="count" id="scanCount" hidden></span><button class="torch zoom" data-act="zoom" hidden aria-label="Zoom">1×</button><button class="torch" data-act="torch" hidden aria-label="Lampe">🔦</button></div><div class="scan-tip">Code à 15–20 cm · touche l’écran pour faire le point</div><div class="focus-ring"></div><div id="scanVerdict" class="vd"></div>';
  const video = $('video', box); let alive = true;
  const handle = (raw) => {
    const code = String(raw).replace(/[^\dXx]/g, ''); const now = Date.now();
    if (!alive || !isIsbn(code) || sc.paused) return;
    if (code === sc.last && now - sc.lastT < 6000) return;
    sc.last = code; sc.lastT = now; sc.paused = true; vibrate(30); onScanned(code);
  };
  try {
    const tune = async (track) => {
      sc.track = track;
      let caps = {}; try { caps = track.getCapabilities ? track.getCapabilities() : {}; } catch (e) { /* ignore */ }
      sc.caps = caps;
      const adv = {};
      if (caps.focusMode && caps.focusMode.includes('continuous')) adv.focusMode = 'continuous';
      if (caps.exposureMode && caps.exposureMode.includes('continuous')) adv.exposureMode = 'continuous';
      if (caps.whiteBalanceMode && caps.whiteBalanceMode.includes('continuous')) adv.whiteBalanceMode = 'continuous';
      if (caps.zoom && caps.zoom.max >= 2) { sc.zoom = Math.min(caps.zoom.max, 1.6); adv.zoom = sc.zoom; const z = $('.zoom', box); if (z) { z.hidden = false; z.textContent = sc.zoom.toFixed(1).replace('.0', '') + '×'; } }
      if (Object.keys(adv).length) await track.applyConstraints({ advanced: [adv] }).catch(() => {});
      if (caps.torch) { const t = $('.torch:not(.zoom)', box); if (t) t.hidden = false; }
    };
    const refocus = (ev) => {
      const r = video.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      const ring = $('.focus-ring', box); if (ring) { const b = box.getBoundingClientRect(); ring.style.left = (ev.clientX - b.left) + 'px'; ring.style.top = (ev.clientY - b.top) + 'px'; ring.classList.remove('go'); void ring.offsetWidth; ring.classList.add('go'); }
      const t = sc.track; if (!t) return; const c = sc.caps || {};
      if (c.focusMode && c.focusMode.includes('single-shot')) {
        t.applyConstraints({ advanced: [Object.assign({ focusMode: 'single-shot' }, c.pointsOfInterest ? { pointsOfInterest: [{ x, y }] } : {})] }).catch(() => {});
        setTimeout(() => { if (alive && c.focusMode.includes('continuous')) t.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {}); }, 1500);
      } else if (c.focusMode && c.focusMode.includes('continuous')) t.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
    };
    box.addEventListener('click', (ev) => { if (!ev.target.closest('.torch,#scanVerdict')) refocus(ev); });
    const vconstr = { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } };
    if ('BarcodeDetector' in window) {
      const stream = await navigator.mediaDevices.getUserMedia({ video: vconstr, audio: false });
      video.srcObject = stream; await video.play().catch(() => {});
      await tune(stream.getVideoTracks()[0]);
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] });
      stopCam = () => { alive = false; stream.getTracks().forEach((t) => t.stop()); };
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); let n = 0;
      const loop = async () => {
        if (!alive) return;
        if (!sc.paused && video.videoWidth) {
          try {
            const vw = video.videoWidth, vh = video.videoHeight; let src = video;
            if (n++ % 3 !== 2) { /* 2 images sur 3 : zone centrale pleine résolution, plus nette et plus rapide */
              const w = Math.round(vw * .8), h = Math.round(vh * .5); cv.width = w; cv.height = h;
              cx.filter = 'contrast(1.25) grayscale(1)'; cx.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, w, h); src = cv;
            }
            const r = await det.detect(src); if (r.length) handle(r[0].rawValue);
          } catch (e) { /* frame pas prête */ }
        }
        setTimeout(loop, 120);
      };
      loop();
    } else {
      await loadZXing();
      const hints = new Map(); hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
      hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A]);
      const reader = new ZXing.BrowserMultiFormatReader(hints, 150);
      stopCam = () => { alive = false; reader.reset(); };
      const cb = (res) => { if (res) handle(res.getText()); };
      if (reader.decodeFromConstraints) reader.decodeFromConstraints({ video: vconstr, audio: false }, video, cb); else reader.decodeFromVideoDevice(null, video, cb);
      video.addEventListener('playing', () => { const s = video.srcObject; if (s && s.getVideoTracks) tune(s.getVideoTracks()[0]); }, { once: true });
    }
  } catch (e) {
    console.warn('scan', e);
    const denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
    box.classList.add('off'); box.innerHTML = `<div class="msg">${denied ? 'Accès à la caméra refusé. Autorise-le dans les réglages du navigateur.' : 'Scanner indisponible sur cet appareil.'}<br>Tu peux taper l'ISBN ci-dessous.</div>`;
  }
}
function resumeScan(delay = 0) { setTimeout(() => { A.scan.paused = false; A.scan.cur = null; $$('#scanVerdict,#manualVerdict').forEach((v) => { v.className = 'vd'; v.innerHTML = ''; }); }, delay); }
function verdict(cls, html) { const v = $('#scanVerdict') || $('#manualVerdict'); if (v) { v.className = `vd show ${cls}${v.id === 'manualVerdict' ? ' static' : ''}`; v.innerHTML = html; if (v.id === 'manualVerdict') v.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }
async function onScanned(code) {
  const sc = A.scan;
  verdict('wait', '<div class="spin" style="margin:6px auto"></div><b>Recherche…</b>');
  const r = await searchBooks(code); const c = r.items[0]; sc.cur = c || null;
  if (!c) {
    verdict('miss', `<b>Livre introuvable</b><small>${r.error ? 'Pas de connexion au service de recherche.' : 'ISBN ' + esc(code) + ' absent des bases.'}</small><div class="vb"><button class="pill sm" data-act="sv-next">Suivant</button></div>`);
    if (sc.mode === 'batch') resumeScan(2500); return;
  }
  const dup = findDup(c), sim = !dup && similar(c);
  const head = `<div class="vh">${cover({ title: c.title, cover: c.cover, volume: '' }, { vol: false })}<div><b>${esc(c.title)}</b><small>${esc(c.author || '')}</small></div></div>`;
  if (dup && !dup.wishlist) { verdict('have', `${head}<div class="vs">✅ Tu l'as déjà !</div><div class="vb"><button class="pill sm" data-act="sv-open" data-id="${dup.id}">Voir la fiche</button><button class="pill sm" data-act="sv-next">Suivant</button></div>`); vibrate([20, 40, 20]); if (sc.mode === 'batch') resumeScan(2800); return; }
  if (dup && dup.wishlist) { verdict('wish', `${head}<div class="vs">♡ Dans ta wishlist</div><div class="vb"><button class="pill sm pri" data-act="sv-bought" data-id="${dup.id}">Je l'ai acheté</button><button class="pill sm" data-act="sv-next">Suivant</button></div>`); return; }
  if (sim) { verdict('sim', `${head}<div class="vs">≈ Ressemble à « ${esc(sim.title)} »</div><div class="vb"><button class="pill sm pri" data-act="sv-add" data-wl="0">Ajouter quand même</button><button class="pill sm" data-act="sv-next">Même livre</button></div>`); return; }
  if (sc.mode === 'batch') {
    const b = addBook(candToBook(c, false)); sc.added++; vibrate([10, 40, 10]);
    const cc = $('#scanCount'); if (cc) { cc.hidden = false; cc.textContent = `📚 ${sc.added} ajouté${sc.added > 1 ? 's' : ''}`; }
    verdict('added', `${head}<div class="vs">✓ Ajouté à ta bibliothèque</div><div class="vb"><button class="pill sm" data-act="sv-undo" data-id="${b.id}">Annuler</button></div>`); resumeScan(1700); return;
  }
  verdict('new', `${head}<div class="vs">🆕 Pas dans ta bibliothèque</div><div class="vb"><button class="pill sm pri" data-act="sv-add" data-wl="0">＋ Biblio</button><button class="pill sm" data-act="sv-add" data-wl="1">♡ Wishlist</button><button class="pill sm" data-act="sv-next">Suivant</button></div>`);
}

/* ───────────────────────── bilan annuel (image à partager) ───────────────────────── */
function recapData(year) {
  const y = String(year); const read = owned().filter((b) => b.status === 'read' && (b.finishedAt || '').startsWith(y));
  const pl = S.log.filter((l) => l.d.startsWith(y)).reduce((a, l) => a + l.p, 0);
  const pages = Math.max(pl, read.reduce((a, b) => a + (b.pages || 0), 0));
  const min = S.sessions.filter((s) => s.d.startsWith(y)).reduce((a, s) => a + s.min, 0);
  const bt = {}; read.forEach((b) => { bt[b.type] = (bt[b.type] || 0) + 1; });
  const au = {}; read.forEach((b) => { if (b.author) au[b.author] = (au[b.author] || 0) + 1; });
  const best = [...read].sort((a, b) => (b.rating - a.rating) || (a.finishedAt < b.finishedAt ? 1 : -1))[0];
  return { y, read, pages, min, topType: Object.entries(bt).sort((a, b) => b[1] - a[1])[0], topAu: Object.entries(au).sort((a, b) => b[1] - a[1])[0], best, bs: bestStreak([...readingDays()].filter((d) => d.startsWith(y))) };
}
function makeRecap(year) {
  const d = recapData(year); const W = 1080, H = 1920;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1d1246'); bg.addColorStop(.55, '#0f0c24'); bg.addColorStop(1, '#0b0b14'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = (x, y, r, c) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'transparent'); g.fillStyle = rg; g.fillRect(0, 0, W, H); };
  glow(180, 260, 700, 'rgba(139,107,255,.55)'); glow(960, 980, 700, 'rgba(255,95,162,.38)'); glow(120, 1750, 650, 'rgba(76,201,240,.3)');
  const F = 'ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  const fit = (t, size, maxW, w = 800) => { g.font = `${w} ${size}px ${F}`; while (g.measureText(t).width > maxW && size > 26) { size -= 2; g.font = `${w} ${size}px ${F}`; } return size; };
  const txt = (t, x, y, size, color = '#fff', w = 800, align = 'left', maxW = 940) => { fit(t, size, maxW, w); g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y); };
  g.textBaseline = 'alphabetic';
  txt('LECTOPIA', 90, 150, 42, 'rgba(255,255,255,.75)', 900);
  txt('Mon année de lecture', 90, 290, 76, '#fff', 800);
  const tg = g.createLinearGradient(90, 330, 700, 620); tg.addColorStop(0, '#a68bff'); tg.addColorStop(1, '#ff5fa2');
  g.font = `900 300px ${F}`; g.fillStyle = tg; g.textAlign = 'left'; g.fillText(String(d.y), 80, 590);
  const card = (x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(x, y, w, h, 44); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.stroke(); };
  card(90, 680, 900, 300); txt(String(d.read.length), 540, 880, 230, '#fff', 900, 'center', 800); txt(d.read.length > 1 ? 'livres lus' : 'livre lu', 540, 945, 48, 'rgba(255,255,255,.7)', 700, 'center');
  card(90, 1010, 435, 230); card(555, 1010, 435, 230);
  txt(d.pages.toLocaleString('fr-FR'), 307, 1150, 100, '#fff', 900, 'center', 390); txt('pages', 307, 1205, 38, 'rgba(255,255,255,.7)', 700, 'center');
  const t2 = d.min ? fmtDur(d.min) : String(d.bs) + ' j'; txt(t2, 772, 1150, 100, '#fff', 900, 'center', 390); txt(d.min ? 'de lecture' : 'record de série', 772, 1205, 38, 'rgba(255,255,255,.7)', 700, 'center');
  let y = 1340;
  const line = (label, val) => { if (!val) return; txt(label, 90, y, 34, 'rgba(255,255,255,.55)', 800); txt(val, 90, y + 62, 56, '#fff', 800); y += 150; };
  line('AUTEUR PRÉFÉRÉ', d.topAu ? `${d.topAu[0]} · ${d.topAu[1]}` : '');
  line('GENRE N°1', d.topType ? `${TYPES[d.topType[0]].emoji} ${TYPES[d.topType[0]].plural} · ${d.topType[1]}` : '');
  line('COUP DE CŒUR', d.best ? `${d.best.title}${d.best.rating ? ' ' + '★'.repeat(d.best.rating) : ''}` : '');
  txt('Lis, collectionne, progresse.', 540, 1840, 40, 'rgba(255,255,255,.6)', 700, 'center');
  return new Promise((res) => cv.toBlob(res, 'image/png'));
}
function downloadBlob(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
async function openRecap() {
  const year = new Date().getFullYear(); const ov = openSheet(`Mon bilan ${year}`, '<div class="spin"></div>');
  try {
    const blob = await makeRecap(year); const url = URL.createObjectURL(blob);
    $('.sheet-body', ov).innerHTML = `<img src="${url}" alt="Bilan de lecture ${year}" style="width:100%;border-radius:22px;box-shadow:var(--shadow)">
      <div class="actions"><button class="pill pri" id="rcShare">📤 Partager</button><button class="pill" id="rcDl">⬇︎ Enregistrer l'image</button></div>`;
    const file = new File([blob], `lectopia-bilan-${year}.png`, { type: 'image/png' });
    $('#rcDl', ov).onclick = () => downloadBlob(file.name, blob);
    $('#rcShare', ov).onclick = async () => {
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: `Mon année de lecture ${year}` }); else downloadBlob(file.name, blob); } catch (e) { /* annulé */ }
    };
  } catch (e) { $('.sheet-body', ov).innerHTML = '<p class="hint">Impossible de générer l\'image sur cet appareil.</p>'; }
}

/* ───────────────────────── import CSV (Goodreads, Lectopia, autre) ───────────────────────── */
function parseCSV(t) {
  t = t.replace(/^﻿/, ''); const first = t.split(/\r?\n/)[0] || '';
  const d = first.split(';').length > first.split(',').length ? ';' : ',';
  const rows = []; let row = [], cur = '', qt = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (qt) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else qt = false; } else cur += c; }
    else if (c === '"') qt = true;
    else if (c === d) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); if (row.some((x) => x !== '')) rows.push(row); }
  return rows;
}
function csvToBooks(text) {
  const rows = parseCSV(text); if (rows.length < 2) return [];
  const H = rows[0].map((h) => norm(h).replace(/ /g, ''));
  const col = (...n) => H.findIndex((h) => n.includes(h));
  const ix = { title: col('title', 'titre'), author: col('author', 'auteur'), isbn: col('isbn13', 'isbn'), pages: col('numberofpages', 'pages', 'nombredepages'), year: col('yearpublished', 'originalpublicationyear', 'year', 'annee'), publisher: col('publisher', 'editeur'), rating: col('myrating', 'rating', 'note'), shelf: col('exclusiveshelf', 'status', 'statut'), read: col('dateread', 'finishedat'), added: col('dateadded', 'addedat'), type: col('type'), series: col('series', 'serie'), volume: col('volume', 'tome'), wish: col('wishlist'), tags: col('bookshelves', 'tags'), price: col('price', 'prix') };
  if (ix.title < 0) return [];
  const g = (r, k) => (ix[k] >= 0 ? (r[ix[k]] || '').trim() : '');
  const dateOf = (s) => { const m = String(s).match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/); return m ? `${m[1]}-${pad(+m[2])}-${pad(+m[3])}` : ''; };
  return rows.slice(1).map((r) => {
    let title = g(r, 'title'); if (!title) return null;
    let series = g(r, 'series'), volume = g(r, 'volume');
    const gs = title.match(/\s*\(([^()]+?),?\s*#(\d+)\)\s*$/); if (gs && !series) { series = gs[1].trim(); volume = gs[2]; title = title.replace(gs[0], '').trim(); }
    const sh = norm(g(r, 'shelf')); const wl = /^(true|1|oui|yes)$/i.test(g(r, 'wish')) || /wish|souhait/.test(sh);
    const status = /current|cours|reading/.test(sh) ? 'reading' : /^(read|lu|termine)/.test(sh) ? 'read' : 'toread';
    const type = TYPES[g(r, 'type')] ? g(r, 'type') : guessType({ title, publisher: g(r, 'publisher'), cats: '' });
    const fin = status === 'read' ? (dateOf(g(r, 'read')) || today()) : '';
    return { title, author: g(r, 'author').replace(/\s+/g, ' '), isbn: g(r, 'isbn').replace(/[^\dXx]/g, ''), pages: parseInt(g(r, 'pages'), 10) || 0, year: g(r, 'year'), publisher: g(r, 'publisher'), rating: clamp(parseInt(g(r, 'rating'), 10) || 0, 0, 5), status: wl ? 'toread' : status, wishlist: wl, type, series, volume, finishedAt: fin, progress: status === 'read' ? (parseInt(g(r, 'pages'), 10) || 0) : 0, addedAt: dateOf(g(r, 'added')) || today(), price: num(g(r, 'price')), tags: g(r, 'tags') && ix.tags >= 0 ? g(r, 'tags').split(/[,|]/).map((x) => x.trim()).filter((x) => x && !/^(read|to-read|currently-reading)$/i.test(x)) : [] };
  }).filter(Boolean);
}
function importCSV(file) {
  if (!file) return; const r = new FileReader();
  r.onload = () => {
    const list = csvToBooks(String(r.result));
    if (!list.length) { toast('CSV non reconnu : il faut une colonne « Title » ou « Titre »'); return; }
    const fresh = list.filter((c) => !findDup(c));
    confirmSheet('Importer ce CSV', `<b>${list.length}</b> livres trouvés, dont <b>${fresh.length}</b> nouveaux (les doublons seront ignorés).`, `Importer ${fresh.length} livres`, () => {
      const added = fresh.filter((c) => !findDup(c)).map((c) => addBook(c)); save(); closeAll(); render(); toast(`${added.length} livres importés ✓`, { label: 'Annuler', fn: () => { const ids = added.map((b) => b.id); S.books = S.books.filter((b) => !ids.includes(b.id)); save(); render(); } });
    }, 'pri');
  };
  r.readAsText(file);
}

/* ───────────────────────── réglages ───────────────────────── */
let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
function openSettings() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const snaps = getSnaps(); const st = S.settings;
  openSheet('Réglages', `
    <div class="field-l" style="margin-top:6px">Profil</div>
    <input class="input" data-in="name" placeholder="Ton prénom" value="${esc(st.name)}">
    <div class="form" style="margin-top:4px"><div><div class="field-l">Objectif annuel (livres)</div><input class="input" type="number" inputmode="numeric" min="0" data-in="goal" value="${st.goal}"></div>
    <div><div class="field-l">Objectif du jour (pages)</div><input class="input" type="number" inputmode="numeric" min="0" data-in="dailyGoal" value="${st.dailyGoal}"></div></div>
    <div class="field-l">Thème</div>
    <div class="seg full">${[['auto', 'Auto'], ['dark', 'Sombre'], ['light', 'Clair']].map(([k, l]) => `<button class="${st.theme === k ? 'on' : ''}" data-act="theme" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="field-l">Taille du texte</div>
    <div class="seg full">${[[100, 'Normal'], [112, 'Grand'], [125, 'Très grand']].map(([k, l]) => `<button class="${st.fontScale === k ? 'on' : ''}" data-act="fontscale" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="switch mt ${st.contrast ? 'on' : ''}" data-act="contrast"><span>Contraste renforcé</span><i></i></div>
    <div class="switch mt ${st.haptics !== false ? 'on' : ''}" data-act="haptics"><span>Vibrations légères</span><i></i></div>
    <div class="field-l">Couleur de l'app</div>
    <div class="swatches">${[['violet', 'Violet'], ['ocean', 'Océan'], ['foret', 'Forêt'], ['rose', 'Rose poudré']].map(([k, l]) => `<button class="sw sw-${k} ${(st.accent || 'violet') === k ? 'on' : ''}" data-act="accent" data-v="${k}" aria-label="${l}"><i></i><span>${l}</span></button>`).join('')}</div>
    <div class="field-l">Couvertures</div>
    <div class="switch ${st.autoCover !== false ? 'on' : ''}" data-act="autocovers"><span>Récupération automatique</span><i></i></div>
    <div class="switch ${st.autoMeta !== false ? 'on' : ''}" data-act="autometa"><span>Compléter les infos (pages, éditeur, genre…)</span><i></i></div>
    <button class="pill" style="margin-top:8px" data-act="coversweep">🖼 Chercher les couvertures manquantes</button>
    <button class="pill" style="margin-top:8px" data-act="metasweep">✨ Compléter les infos manquantes</button>
    <div class="field-l">Clé API Google Books (facultatif)</div>
    <input class="input" data-in="gbKey" placeholder="Colle ta clé ici" autocomplete="off" value="${esc(st.gbKey || '')}">
    <p class="sub" style="line-height:1.5;margin-top:6px">Sans clé, l'app utilise d'autres sources gratuites (Bibliothèque nationale, Open Library, Decitre). Une clé personnelle gratuite évite les limites quotidiennes de Google.</p>
    <div class="field-l">Aide</div>
    <button class="pill" data-act="tour">🎓 Revoir le tutoriel</button>
    ${!standalone ? `<div class="field-l">Installer l'app</div>${installEvt ? '<button class="pill pri" data-act="install">📲 Installer Lectopia</button>' : `<p class="sub" style="line-height:1.5">${ios ? 'Dans Safari : bouton Partager <b>⬆︎</b> puis « Sur l\'écran d\'accueil ».' : 'Dans Chrome : menu <b>⋮</b> puis « Installer l\'application » (ou « Ajouter à l\'écran d\'accueil »).'}</p>`}` : ''}
    ${typeof syncCard === 'function' ? syncCard() : ''}
    <div class="field-l">Mes données</div>
    <p class="sub" style="line-height:1.5;margin-bottom:10px">Tout est stocké sur ton téléphone (${(lsBytes() / 1048576).toFixed(1)} Mo sur ≈5 Mo)${st.lastExport ? ` · dernière sauvegarde le ${fmt(st.lastExport)}` : ''}. <span id="persistState"></span></p>
    <div class="actions" style="margin-top:0"><button class="pill" data-act="export">⬇︎ Sauvegarde (JSON)</button><button class="pill" data-act="exportcsv">⬇︎ Export CSV</button><button class="pill" data-act="import">⬆︎ Restaurer</button><button class="pill" data-act="importcsv">⬆︎ Importer un CSV</button></div>
    <input type="file" id="impFile" accept="application/json,.json" hidden><input type="file" id="impCsv" accept=".csv,text/csv" hidden>
    <p class="hint" style="text-align:left;padding:8px 0 0">L'import CSV accepte l'export Goodreads, un export Lectopia ou un tableur avec une colonne Titre.</p>
    ${snaps.length ? `<div class="field-l">Points de restauration automatiques</div>${snaps.map((s, i) => `<div class="row-between mb" style="padding:2px 0"><span class="sub" style="margin:0">${fmt(s.d)} · ${s.n} livres</span><button class="pill sm" data-act="snaprestore" data-i="${i}">Restaurer</button></div>`).join('')}` : ''}
    <div class="actions"><button class="pill danger" data-act="reset">Tout effacer</button></div>
    <p class="hint mt">Lectopia · données de livres : Google Books &amp; Open Library</p>`);
  $('#impFile').onchange = (e) => importFile(e.target.files[0]);
  $('#impCsv').onchange = (e) => importCSV(e.target.files[0]);
  try { navigator.storage && navigator.storage.persisted && navigator.storage.persisted().then((p) => { const el = $('#persistState'); if (el) el.textContent = p ? 'Stockage protégé ✓' : ''; }); } catch (e) { /* ignore */ }
}
function download(name, text, type) { downloadBlob(name, new Blob([text], { type })); }
function replaceState(j) {
  S = hydrate(j); flush(); closeAll(); sel = null; render(); toast('Sauvegarde restaurée ✓');
}
function importFile(f) {
  if (!f) return; const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result); if (!Array.isArray(j.books)) throw new Error('format');
      confirmSheet('Restaurer la sauvegarde', `Cette sauvegarde contient <b>${j.books.length} livres</b>. Elle remplacera ta bibliothèque actuelle.`, 'Restaurer', () => replaceState(j));
    } catch (e) { toast('Fichier invalide'); }
  };
  r.readAsText(f);
}

/* ───────────────────────── actions ───────────────────────── */
const bulkBooks = () => (sel ? [...sel].map(byId).filter(Boolean) : []);
const ACT = {
  tab: (el) => { if (sel) exitSel(); S.ui.view = el.dataset.tab; save(); render(); scrollTo({ top: 0 }); },
  goto: (el) => { S.ui.view = el.dataset.tab; if (el.dataset.status) S.ui.status = el.dataset.status; save(); render(); scrollTo({ top: 0 }); },
  add: () => openAdd(),
  addtab: (el) => { stopScan(); A.tab = el.dataset.v; A.results = []; A.msg = ''; renderAdd(); },
  scanmode: (el) => { A.scan.mode = el.dataset.v; $$('#scanModes button').forEach((b) => b.classList.toggle('on', b === el)); initSegs(el.closest('.seg').parentElement, false); scanHint(); },
  zoom: (el) => {
    const t = A.scan.track, z = A.scan.caps && A.scan.caps.zoom; if (!t || !z) return;
    const lv = [1, 1.6, 2.5, 4].filter((v) => v >= z.min && v <= z.max); if (!lv.length) return;
    const i = lv.findIndex((v) => Math.abs(v - (A.scan.zoom || 1)) < .05); A.scan.zoom = lv[(i + 1) % lv.length];
    t.applyConstraints({ advanced: [{ zoom: A.scan.zoom }] }).catch(() => {}); el.textContent = String(A.scan.zoom).replace(/(\.\d).*/, '$1') + '×';
  },
  torch: (el) => { const t = A.scan.track; if (!t) return; A.scan.torch = !A.scan.torch; t.applyConstraints({ advanced: [{ torch: A.scan.torch }] }).catch(() => toast('Lampe indisponible')); el.classList.toggle('on', A.scan.torch); },
  'sv-next': () => resumeScan(),
  'sv-add': (el) => { const c = A.scan.cur; if (!c) return; addBook(candToBook(c, el.dataset.wl === '1')); vibrate([10, 40, 10]); toast(el.dataset.wl === '1' ? 'Ajouté à la wishlist ♡' : 'Ajouté à ta bibliothèque ✓'); resumeScan(); },
  'sv-bought': (el) => { const b = byId(el.dataset.id); b.wishlist = false; b.addedAt = today(); save(); toast('Ajouté à ta bibliothèque ✓'); resumeScan(); },
  'sv-open': (el) => { resumeScan(); openDetail(el.dataset.id); },
  'sv-undo': (el) => { removeSilently(el.dataset.id); A.scan.added = Math.max(0, A.scan.added - 1); const cc = $('#scanCount'); if (cc) { cc.textContent = `📚 ${A.scan.added} ajouté${A.scan.added > 1 ? 's' : ''}`; cc.hidden = !A.scan.added; } toast('Annulé'); resumeScan(); },
  rescan: () => startScan(),
  close: (el) => closeSheet(el.closest('.overlay')),
  settings: () => openSettings(),
  open: (el) => { if (sel) toggleSel(el.dataset.id); else openDetail(el.dataset.id); },
  start: (el) => { const b = byId(el.dataset.id); setStatus(b, 'reading'); render(); toast('Bonne lecture 📖'); },
  pg: (el) => { const b = byId(el.dataset.id); addPages(b, +el.dataset.d); refreshDetail(b.id); },
  finish: (el) => { const b = byId(el.dataset.id); setStatus(b, 'read'); refreshDetail(b.id); },
  status: (el) => { const b = byId(el.dataset.id); setStatus(b, el.dataset.v); refreshDetail(b.id); },
  rate: (el) => { const b = byId(el.dataset.id); b.rating = b.rating === +el.dataset.v ? 0 : +el.dataset.v; vibrate(8); save(); refreshDetail(b.id); },
  timer: (el) => timerStart(el.dataset.id),
  timerstop: () => timerStop(),
  addquote: (el) => { const b = byId(el.dataset.id); const t = $('#quoteIn').value.trim(); if (!t) return; b.quotes.push({ t, p: $('#quoteP').value.trim(), d: today() }); save(); toast('Citation ajoutée 💬'); refreshDetail(b.id); },
  delquote: (el) => { const b = byId(el.dataset.id); b.quotes.splice(+el.dataset.i, 1); save(); refreshDetail(b.id); },
  addtag: (el) => { const b = byId(el.dataset.id); if (!b.tags.includes(el.dataset.t)) b.tags.push(el.dataset.t); save(); refreshDetail(b.id); },
  deltag: (el) => { const b = byId(el.dataset.id); b.tags = b.tags.filter((t) => t !== el.dataset.t); save(); refreshDetail(b.id); },
  addtagin: (el) => { const b = byId(el.dataset.id); const t = $('#tagIn').value.trim().slice(0, 24); if (!t) return; if (!b.tags.includes(t)) b.tags.push(t); save(); refreshDetail(b.id); },
  edit: (el) => openForm(el.dataset.id),
  moretomes: (el) => volPicker(byId(el.dataset.id)),
  fillmeta: (el) => fillBook(byId(el.dataset.id)),
  formfill: async (el) => {
    const root = el.closest('.form').parentElement, o = readForm(root); if (!o.title) return toast('Tape d\'abord un titre');
    if (navigator.onLine === false) return toast('Pas de connexion');
    el.disabled = true; el.textContent = '⏳ Recherche…';
    const m = await lookupMeta(Object.assign(newBook({}), o)).catch(() => null);
    el.disabled = false; el.textContent = '✨ Auto-remplir depuis le titre';
    if (!m) return toast('Aucune info trouvée · précise le titre ou l\'auteur');
    const f = (n) => $(`[name="${n}"]`, root); let k = 0;
    const put = (n, v) => { const e = f(n); if (e && v && !e.value.trim()) { e.value = v; k++; } };
    put('author', m.author); put('pages', m.pages); put('publisher', m.publisher); put('year', m.year); put('isbn', m.isbn); put('cover', m.cover);
    const sv = parseSeries(m.title) || parseSeries(o.title); if (sv && !f('series').value.trim()) { f('series').value = sv.series; if (!f('volume').value.trim()) f('volume').value = sv.volume; k++; }
    if (f('type').value === 'livre' && m.type !== 'livre') { f('type').value = m.type; k++; }
    root._meta = m; toast(k ? `${k} champ${k > 1 ? 's' : ''} rempli${k > 1 ? 's' : ''} ✨` : 'Rien à ajouter : tout est déjà rempli');
  },
  autocover: (el) => autoCover(byId(el.dataset.id)),
  owncover: (el) => { const inp = $('#ownCover') || (() => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.id = 'ownCover'; i.hidden = true; i.onchange = () => { ownCoverFrom(i.files[0], i.dataset.id); i.value = ''; }; document.body.appendChild(i); return i; })(); inp.dataset.id = el.dataset.id; inp.click(); },
  metasweep: () => { if (navigator.onLine === false) return toast('Pas de connexion'); metaMiss = {}; try { localStorage.removeItem('lectopia.metamiss'); } catch (e) { /* ignore */ } const l = S.books.filter(needsMeta); l.forEach(queueMeta); toast(l.length ? `Recherche des infos de ${l.length} livre${l.length > 1 ? 's' : ''}…` : 'Toutes tes fiches sont complètes ✓'); },
  autometa: (el) => { S.settings.autoMeta = S.settings.autoMeta === false; save(); el.classList.toggle('on', S.settings.autoMeta !== false); },
  autocovers: (el) => { S.settings.autoCover = S.settings.autoCover === false; save(); el.classList.toggle('on', S.settings.autoCover !== false); if (S.settings.autoCover !== false) coverSweep(false, 12); },
  coversweep: () => { if (navigator.onLine === false) return toast('Pas de connexion'); covManual = true; const n = coverSweep(true, 60); if (!n) { covManual = false; toast('Toutes tes couvertures sont déjà là ✓'); } else toast(`Recherche de ${n} couverture${n > 1 ? 's' : ''}…`); },
  sameauthor: async (el) => {
    const b = byId(el.dataset.id); toast(`Recherche des livres de ${b.author}…`);
    const r = await searchBooks(`inauthor:"${b.author.split(',')[0]}"`);
    const items = r.items.filter((c) => norm(c.title) !== norm(b.title)).sort((a, c) => !!findDup(a) - !!findDup(c));
    if (!items.length) { toast(r.error ? 'Pas de connexion au service de recherche' : 'Aucun autre livre trouvé'); return; }
    openCands(`Du même auteur`, items, `Autres livres de <b>${esc(b.author)}</b>. Ceux que tu as déjà sont signalés.`);
  },
  del: (el) => removeBooks([el.dataset.id]),
  bought: (el) => { const b = byId(el.dataset.id); b.wishlist = false; b.addedAt = today(); save(); toast('Ajouté à ta bibliothèque ✓'); if (A.ov) paintRes(); if (C.ov) paintCands(); if ($(`[data-sid="detail:${b.id}"]`)) refreshDetail(b.id); else render(); },
  addc: (el) => addCand(A.results[+el.dataset.i], el.dataset.wl === '1', paintRes),
  addc2: (el) => addCand(C.items[+el.dataset.i], el.dataset.wl === '1', paintCands),
  ftype: (el) => { S.ui.type = el.dataset.v; save(); render(); },
  fstatus: (el) => { S.ui.status = el.dataset.v; save(); render(); },
  ftag: (el) => { S.ui.tag = el.dataset.v; save(); render(); },
  fmode: (el) => { S.ui.mode = el.dataset.v; save(); render(); },
  selmode: () => { sel = sel ? null : new Set(); const l = $('#libList'); if (l) l.innerHTML = libList(); updateSelBar(); if (sel) toast('Touche les livres à sélectionner'); },
  'bk-cancel': () => exitSel(),
  'bk-del': () => { const ids = bulkBooks().map((b) => b.id); sel = null; updateSelBar(); removeBooks(ids); },
  'bk-status': () => { const ov = openSheet('Changer le statut', `<div class="actions" style="margin-top:0">${Object.entries(STATUS).map(([k, l]) => `<button class="pill" data-act="bk-status-set" data-v="${k}">${l}</button>`).join('')}</div>`); void ov; },
  'bk-status-set': (el) => { bulkBooks().forEach((b) => setStatus(b, el.dataset.v, true)); toast('Statut mis à jour ✓'); closeSheet(el.closest('.overlay')); exitSel(); render(); },
  'bk-type': () => { openSheet('Changer le type', `<div class="actions" style="margin-top:0">${Object.entries(TYPES).map(([k, v]) => `<button class="pill" data-act="bk-type-set" data-v="${k}">${v.emoji} ${v.label}</button>`).join('')}</div>`); },
  'bk-type-set': (el) => { bulkBooks().forEach((b) => { b.type = el.dataset.v; }); save(); toast('Type mis à jour ✓'); closeSheet(el.closest('.overlay')); exitSel(); render(); },
  'bk-all': () => { if (!sel) return; const ids = $$('#libList [data-id]').map((e) => e.dataset.id); const all = ids.length && ids.every((id) => sel.has(id)); ids.forEach((id) => (all ? sel.delete(id) : sel.add(id))); const l = $('#libList'); if (l) l.innerHTML = libList(); updateSelBar(); vibrate(10); },
  'bk-tag': () => shelfPicker(),
  'bk-series': () => askText('Nom de la série', '', (v) => { if (!v) return; bulkBooks().forEach((b) => { b.series = v; }); save(); toast('Série mise à jour ✓'); exitSel(); render(); }),
  missing: (el) => {
    const s = el.dataset.s, n = el.dataset.n; const ref = S.books.find((b) => b.series === s);
    if (wishes().some((b) => b.series === s && String(b.volume) === n)) { toast('Déjà dans ta wishlist ♡'); return; }
    confirmSheet(`${s} — tome ${n}`, 'Ajouter ce tome manquant à ta wishlist ?', 'Ajouter à la wishlist', () => { addBook({ title: `${s} Tome ${n}`, series: s, volume: n, type: ref ? ref.type : 'manga', author: ref ? ref.author : '', publisher: ref ? ref.publisher : '', wishlist: true }); render(); toast('Tome ajouté à la wishlist ♡'); }, 'pri');
  },
  nextvol: async (el) => {
    const s = el.dataset.s, n = el.dataset.n; toast(`Recherche du tome ${n} de ${s}…`);
    const r = await searchBooks(`${s} tome ${n}`); const ns = norm(s);
    const items = r.items.filter((c) => { const nt = norm(c.title); return nt.includes(ns) && new RegExp(`(^| )${n}( |$)`).test(nt); });
    if (!items.length) { toast(r.error ? 'Pas de connexion au service de recherche' : `Aucun tome ${n} trouvé : c'est peut-être la fin de la série ?`); return; }
    openCands(`${s} — tome ${n}`, items.slice(0, 6), 'Bonne nouvelle, il existe !');
  },
  seriestotal: (el) => { const s = el.dataset.s; askText(`Nombre total de tomes — ${s}`, S.series[s]?.total || '', (v) => { S.series[s] = { total: parseInt(v, 10) || 0 }; save(); render(); }, { type: 'number' }); },
  year: (el) => { S.ui.year = clamp(S.ui.year + +el.dataset.d, 2000, new Date().getFullYear()); save(); render(); },
  recap: () => openRecap(),
  snooze: () => { const d = new Date(); d.setDate(d.getDate() + 7); S.settings.snooze = ymd(d); save(); render(); },
  toastact: () => { const f = toastFn; toastFn = null; $('#toast').classList.remove('show'); f && f(); },
  theme: (el) => { S.settings.theme = el.dataset.v; save(); applyTheme(); $$('[data-act=theme]').forEach((b) => b.classList.toggle('on', b === el)); initSegs(el.closest('.sheet-body'), false); },
  fontscale: (el) => { S.settings.fontScale = +el.dataset.v; save(); applyTheme(); $$('[data-act=fontscale]').forEach((b) => b.classList.toggle('on', b === el)); initSegs(el.closest('.sheet-body'), false); },
  contrast: (el) => { S.settings.contrast = !S.settings.contrast; save(); applyTheme(); el.classList.toggle('on', S.settings.contrast); },
  install: async () => { if (installEvt) { installEvt.prompt(); await installEvt.userChoice; installEvt = null; } },
  export: () => { S.settings.lastExport = today(); flush(); download(`lectopia-sauvegarde-${today()}.json`, JSON.stringify(S, null, 1), 'application/json'); toast('Sauvegarde téléchargée ✓'); render(); },
  exportcsv: () => {
    const cols = ['title', 'author', 'type', 'series', 'volume', 'publisher', 'year', 'pages', 'isbn', 'status', 'rating', 'price', 'wishlist', 'tags', 'startedAt', 'finishedAt'];
    const cell = (v) => `"${String(Array.isArray(v) ? v.join('|') : v ?? '').replace(/"/g, '""')}"`;
    download(`lectopia-${today()}.csv`, '﻿' + [cols.join(';'), ...S.books.map((b) => cols.map((c) => cell(b[c])).join(';'))].join('\n'), 'text/csv');
  },
  import: () => $('#impFile').click(),
  importcsv: () => $('#impCsv').click(),
  snaprestore: (el) => { const s = getSnaps()[+el.dataset.i]; if (s) confirmSheet('Restaurer ce point', `Revenir à l'état du <b>${fmt(s.d)}</b> (${s.n} livres). Ta bibliothèque actuelle sera remplacée.`, 'Restaurer', () => replaceState(JSON.parse(s.data))); },
  reset: () => confirmSheet('Tout effacer ?', 'Tous tes livres, notes et statistiques seront supprimés de cet appareil. Pense à faire une sauvegarde avant.', 'Tout effacer', () => { S = hydrate({}); flush(); closeAll(); sel = null; render(); toast('Données effacées'); }),
};

/* clic + appui long (sélection multiple) */
let lpT = null, lpFired = false;
document.addEventListener('pointerdown', (e) => {
  lpFired = false; clearTimeout(lpT);
  const it = e.target.closest('#libList [data-id]');
  if (!it || S.ui.view !== 'lib' || sel) return;
  lpT = setTimeout(() => { lpFired = true; vibrate(20); toggleSel(it.dataset.id); }, 480);
});
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, () => clearTimeout(lpT)));
document.addEventListener('pointermove', (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) clearTimeout(lpT); });
document.addEventListener('contextmenu', (e) => { if (e.target.closest('#libList [data-id]')) e.preventDefault(); });
document.addEventListener('click', (e) => {
  if (lpFired) { lpFired = false; e.stopPropagation(); e.preventDefault(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const f = ACT[el.dataset.act]; if (f) { if (S.settings.haptics !== false && !/^(close|tour)/.test(el.dataset.act)) vibrate(7); e.stopPropagation(); f(el, e); }
}, true);
document.addEventListener('input', (e) => {
  const el = e.target; const k = el.dataset && el.dataset.in; if (!k) return;
  if (k === 'q') { q = el.value; const l = $('#libList'); if (l) l.innerHTML = libList(); return; }
  const b = el.dataset.id ? byId(el.dataset.id) : null;
  if (b && (k === 'notes' || k === 'lentTo' || k === 'price')) {
    if (k === 'price') b.price = num(el.value);
    else if (k === 'lentTo') { const v = el.value; if (v && !b.lentTo) b.lentSince = today(); if (!v) b.lentSince = ''; b.lentTo = v; }
    else b.notes = el.value;
    save(); return;
  }
  if (k === 'name') { S.settings.name = el.value.trim(); save(); }
  if (k === 'goal') { S.settings.goal = Math.max(0, parseInt(el.value, 10) || 0); save(); }
  if (k === 'gbKey') { S.settings.gbKey = el.value.trim(); gbDown = 0; save(); }
  if (k === 'dailyGoal') { S.settings.dailyGoal = Math.max(0, parseInt(el.value, 10) || 0); save(); }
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
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (sheets.children.length) closeSheet(); else if (sel) exitSel(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && A.ov) stopScan(); });

/* swipe gauche/droite pour changer d'onglet */
let sw = null;
document.addEventListener('touchstart', (e) => {
  if (sheets.children.length || sel || document.body.classList.contains('touring') || e.touches.length !== 1 || e.target.closest('.scroller,.hscroll,.chips,.shelf,input,textarea,select,.bars,#selbar,.seg,#timerbar')) { sw = null; return; }
  const t = e.touches[0]; sw = { x: t.clientX, y: t.clientY, t: Date.now() };
}, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!sw) return; const t = e.changedTouches[0]; const dx = t.clientX - sw.x, dy = t.clientY - sw.y, s = sw; sw = null;
  if (Math.abs(dx) > 70 && Math.abs(dy) < 45 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - s.t < 650) {
    const i = TAB_ORDER.indexOf(S.ui.view) + (dx < 0 ? 1 : -1);
    if (i >= 0 && i < TAB_ORDER.length) { vibrate(6); ACT.tab({ dataset: { tab: TAB_ORDER[i] } }); }
  }
}, { passive: true });
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('.sheet .grab, .sheet .sheet-head'); if (!h || e.target.closest('button')) return;
  const sh = h.closest('.sheet'), ov = sh.parentElement; if (ov.closing) return;
  const y0 = e.clientY; let dy = 0;
  sh.style.animation = 'none'; sh.style.transition = 'none';
  const mv = (ev) => { dy = Math.max(0, ev.clientY - y0); sh.style.transform = `translateY(${dy}px)`; ov.style.background = `rgba(5,5,12,${(.55 * (1 - Math.min(1, dy / 420))).toFixed(3)})`; };
  const up = () => {
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    if (dy > 110) { sh.style.animation = ''; sh.style.transform = ''; sh.style.transition = ''; ov.style.background = ''; closeSheet(ov); }
    else { sh.style.transition = 'transform .4s cubic-bezier(.2,1.2,.3,1)'; sh.style.transform = ''; ov.style.background = ''; }
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});



/* ───────────────────────── synchronisation chiffrée (Supabase, gratuit) ─────────────────────────
   Le téléphone chiffre toute la bibliothèque (AES-GCM) avec une clé secrète que seul toi connais.
   Le serveur ne stocke que du texte illisible ; l'identifiant est le hash de la clé. */
const SYNC_URL = 'https://udlkqlkhyugjwonobuew.supabase.co/functions/v1/sync';
const SYNC_KEY = 'lectopia.sync';
const sy = { st: 'idle', msg: '', busy: false, t: null };
const syMeta = () => { try { return JSON.parse(localStorage.getItem(SYNC_KEY) || 'null'); } catch (e) { return null; } };
const syWrite = (m) => { try { if (m) localStorage.setItem(SYNC_KEY, JSON.stringify(m)); else localStorage.removeItem(SYNC_KEY); } catch (e) { /* ignore */ } };
const b64 = (u8) => { let s = ''; u8.forEach((c) => { s += String.fromCharCode(c); }); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (buf) => Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, '0')).join('');
function newSyncKey() {
  const al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = crypto.getRandomValues(new Uint8Array(24));
  const c = Array.from(r, (x) => al[x % 32]).join(''); return c.match(/.{4}/g).join('-');
}
const normKey = (k) => String(k || '').toUpperCase().replace(/[^A-Z2-9]/g, '').replace(/(.{4})(?=.)/g, '$1-');
async function syCrypto(key) {
  const enc = new TextEncoder();
  const id = hex(await crypto.subtle.digest('SHA-256', enc.encode('lectopia-id:' + key)));
  const base = await crypto.subtle.importKey('raw', enc.encode('lectopia-key:' + key), 'PBKDF2', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('lectopia-v1'), iterations: 120000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { id, k };
}
// compression gzip avant chiffrement (le JSON se réduit d'environ 5 à 10 fois) ; l'ancien format non compressé reste lisible
const gz = async (u8, mode) => { const cs = new (mode === 'c' ? CompressionStream : DecompressionStream)('gzip'); const w = cs.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); };
const syEncrypt = async (k, obj) => {
  const iv = crypto.getRandomValues(new Uint8Array(12)); let raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== 'undefined') { try { raw = await gz(raw, 'c'); } catch (e) { /* non compressé */ } }
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, raw)); const o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return b64(o);
};
const syDecrypt = async (k, s) => {
  const u = unb64(s); let raw = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, k, u.slice(12)));
  if (raw[0] === 0x1f && raw[1] === 0x8b) raw = await gz(raw, 'd');
  return JSON.parse(new TextDecoder().decode(raw));
};
// données prêtes à envoyer : si c'est encore trop lourd, on retire les photos de couverture prises à la main
const SY_MAX = 5.5e6;
async function syPayload(k) {
  let o = snapshotForSync(), d = await syEncrypt(k, o);
  if (d.length > SY_MAX) { o = Object.assign({}, o, { books: o.books.map((b) => (b.cover && b.cover.startsWith('data:') ? Object.assign({}, b, { cover: '' }) : b)) }); d = await syEncrypt(k, o); }
  if (d.length > SY_MAX) throw new Error('Bibliothèque trop volumineuse pour le cloud');
  return d;
}
async function syCall(o) {
  const r = await fetch(SYNC_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) });
  let j = {}; try { j = await r.json(); } catch (e) { /* ignore */ }
  return Object.assign({ status: r.status }, j);
}
const snapshotForSync = () => {
  const o = { v: 2, books: S.books, log: S.log, sessions: S.sessions, series: S.series, chDone: S.chDone, settings: S.settings, created: S.created };
  return o;
};
function applyRemote(obj) {
  const keep = { ui: S.ui, timer: S.timer };
  S = hydrate(Object.assign({}, obj, keep)); flush();
}
function mergeStates(loc, rem) {
  const ids = new Set(loc.books.map((b) => b.id)); const books = loc.books.concat(rem.books.filter((b) => !ids.has(b.id)));
  const uniq = (x, y) => { const m = new Map(); x.concat(y).forEach((e) => m.set(JSON.stringify(e), e)); return Array.from(m.values()); };
  return Object.assign({}, loc, { books, log: uniq(loc.log, rem.log || []), sessions: uniq(loc.sessions, rem.sessions || []), series: Object.assign({}, rem.series, loc.series), chDone: Object.assign({}, rem.chDone, loc.chDone) });
}
function syStatus(st, msg) { sy.st = st; sy.msg = msg || ''; const el = $('#syncState'); if (el) el.innerHTML = syLabel(); }
function syLabel() {
  const m = syMeta(); if (!m) return '';
  const ago = m.at ? timeAgo(m.at) : 'jamais';
  const map = { idle: `✓ Synchronisé · ${ago}`, busy: '⟳ Synchronisation…', off: '⚠︎ Hors ligne — sera synchronisé au retour du réseau', err: `⚠︎ ${esc(sy.msg || 'Erreur de synchro')}` };
  return map[sy.st] || '';
}
function timeAgo(t) { const s = Math.max(0, (Date.now() - t) / 1000); if (s < 60) return 'à l\'instant'; if (s < 3600) return `il y a ${Math.round(s / 60)} min`; if (s < 86400) return `il y a ${Math.round(s / 3600)} h`; return `il y a ${Math.round(s / 86400)} j`; }
let syTimer;
function syncTouch() { const m = syMeta(); if (!m || applyingRemote) return; if (!m.dirty) { m.dirty = true; syWrite(m); } clearTimeout(syTimer); syTimer = setTimeout(() => syncNow(), 4000); }
let applyingRemote = false;
async function syncNow(opts = {}) {
  const m = syMeta(); if (!m || sy.busy) return;
  if (!navigator.onLine) { syStatus('off'); return; }
  sy.busy = true; syStatus('busy');
  try {
    const { id, k } = await syCrypto(m.key);
    const g = await syCall({ action: 'get', id });
    if (g.status !== 200) throw new Error('Serveur indisponible');
    if (!g.exists) {
      const p = await syCall({ action: 'put', id, rev: 0, data: await syPayload(k) });
      if (!p.ok) throw new Error(p.status === 413 ? 'Bibliothèque trop volumineuse pour le cloud' : 'Envoi impossible');
      m.rev = p.rev; m.dirty = false; m.at = Date.now(); syWrite(m);
    } else if (g.rev === m.rev) {
      if (m.dirty || opts.force) {
        const p = await syCall({ action: 'put', id, rev: g.rev, data: await syPayload(k) });
        if (p.status === 409) { sy.busy = false; return syncNow(); }
        if (!p.ok) throw new Error(p.status === 413 ? 'Bibliothèque trop volumineuse pour le cloud' : 'Envoi impossible');
        m.rev = p.rev; m.dirty = false;
      }
      m.at = Date.now(); syWrite(m);
    } else {
      let remote; try { remote = await syDecrypt(k, g.data); } catch (e) { throw new Error('Clé incorrecte ou données illisibles'); }
      if (!m.dirty) { applyingRemote = true; applyRemote(remote); applyingRemote = false; m.rev = g.rev; m.at = Date.now(); syWrite(m); closeSyncOnly(); render(); toast('Bibliothèque mise à jour depuis le cloud ☁️'); }
      else { sy.busy = false; syStatus('idle'); return syConflict(remote, g.rev, k, id); }
    }
    syStatus('idle');
  } catch (e) { syStatus(navigator.onLine ? 'err' : 'off', e.message); }
  sy.busy = false;
}
function closeSyncOnly() { /* les feuilles restent ouvertes */ }
function syConflict(remote, rev, k, id) {
  syConflict.ctx = { remote, rev, k, id };
  if ($('[data-sid=syc]')) return;
  const nl = S.books.length, nr = (remote.books || []).length;
  openSheet('Deux versions trouvées', `
    <p class="sub" style="line-height:1.5">Cet appareil contient <b>${nl} livre${nl > 1 ? 's' : ''}</b>, le cloud en contient <b>${nr}</b>. Que veux-tu garder ?</p>
    <div class="actions" style="flex-direction:column;align-items:stretch;gap:10px">
      <button class="pill pri" data-act="sy-merge">🧩 Fusionner (garder tout)</button>
      <button class="pill" data-act="sy-cloud">☁️ Garder la version du cloud</button>
      <button class="pill" data-act="sy-local">📱 Garder cet appareil</button>
    </div>`, { id: 'syc' });
  syConflict.ctx = { remote, rev, k, id };
}
async function syResolve(kind) {
  const { remote, rev, k, id } = syConflict.ctx || {}; if (!remote) return;
  const m = syMeta();
  closeAll();
  applyingRemote = true;
  try {
    if (kind === 'cloud') applyRemote(remote);
    else if (kind === 'merge') applyRemote(mergeStates(snapshotForSync(), remote));
    applyingRemote = false;
    const p = await syCall({ action: 'put', id, rev, data: await syPayload(k) });
    if (!p.ok) throw new Error(p.status === 413 ? 'Bibliothèque trop volumineuse pour le cloud' : 'Envoi impossible');
    m.rev = p.rev; m.dirty = false; m.at = Date.now(); syWrite(m);
    render(); toast('Synchronisé ✓');
  } catch (e) { applyingRemote = false; syStatus('err', e.message); }
}
Object.assign(ACT, {
  'sy-merge': () => syResolve('merge'), 'sy-cloud': () => syResolve('cloud'), 'sy-local': () => syResolve('local'),
  'sy-on': () => {
    const key = newSyncKey(); syWrite({ key, rev: 0, dirty: true, at: 0 });
    openSheet('Ta clé de synchronisation', `
      <p class="sub" style="line-height:1.5">Note cette clé : elle chiffre ta bibliothèque et sert à la retrouver sur un autre appareil. <b>Personne ne peut la récupérer</b> si tu la perds.</p>
      <div class="synckey" id="syKey">${key}</div>
      <div class="actions"><button class="pill pri" data-act="sy-copy" data-v="${key}">Copier la clé</button><button class="pill" data-act="sy-start">Terminé</button></div>`, { id: 'syk' });
  },
  'sy-copy': (el) => { try { navigator.clipboard.writeText(el.dataset.v).then(() => toast('Clé copiée ✓')); } catch (e) { toast('Copie impossible : note-la à la main'); } },
  'sy-start': () => { closeAll(); syncNow({ force: true }); setTimeout(openSettings, 450); },
  'sy-join': () => {
    openSheet('Se connecter avec une clé', `<p class="sub" style="line-height:1.5">Entre la clé affichée sur ton autre appareil (Réglages → Synchronisation).</p>
      <input class="input" id="syIn" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false" style="letter-spacing:.06em;font-weight:800">
      <div class="actions"><button class="pill pri" data-act="sy-join-go">Se connecter</button></div>`, { id: 'syj' });
  },
  'sy-join-go': async () => {
    const key = normKey(($('#syIn') || {}).value); if (key.replace(/-/g, '').length !== 24) { toast('Clé incomplète'); return; }
    const { id } = await syCrypto(key); let g; try { g = await syCall({ action: 'get', id }); } catch (e) { toast('Pas de réseau'); return; }
    if (!g.exists) { toast('Aucune sauvegarde pour cette clé'); return; }
    syWrite({ key, rev: 0, dirty: S.books.length > 0, at: 0 }); closeAll(); await syncNow(); setTimeout(openSettings, 450);
  },
  'sy-now': () => syncNow({ force: true }),
  'sy-off': () => confirmSheet('Désactiver la synchro', 'Ta bibliothèque reste sur cet appareil. Tu peux aussi supprimer la copie du cloud.', 'Désactiver', async () => { syWrite(null); toast('Synchronisation désactivée'); setTimeout(openSettings, 300); }),
  'sy-del': () => confirmSheet('Supprimer la copie du cloud', 'La sauvegarde chiffrée sera effacée du serveur. Ta bibliothèque locale n\'est pas touchée.', 'Supprimer', async () => { const m = syMeta(); if (m) { const { id } = await syCrypto(m.key); await syCall({ action: 'delete', id }).catch(() => {}); syWrite(null); } toast('Copie du cloud supprimée'); setTimeout(openSettings, 300); }),
  'sy-show': () => { const m = syMeta(); if (m) openSheet('Ta clé de synchronisation', `<div class="synckey">${m.key}</div><div class="actions"><button class="pill pri" data-act="sy-copy" data-v="${m.key}">Copier la clé</button></div>`, { id: 'syk2' }); },
});
addEventListener('online', () => syncNow());
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
function syncCard() {
  const m = syMeta();
  return `<div class="field-l">Synchronisation entre appareils</div>
  ${m ? `<p class="sub" id="syncState" style="line-height:1.5;margin-bottom:10px">${syLabel()}</p>
    <div class="actions" style="margin-top:0"><button class="pill pri" data-act="sy-now">⟳ Synchroniser</button><button class="pill" data-act="sy-show">🔑 Ma clé</button><button class="pill" data-act="sy-off">Désactiver</button><button class="pill danger" data-act="sy-del">Effacer le cloud</button></div>`
  : `<p class="sub" style="line-height:1.5;margin-bottom:10px">Retrouve ta bibliothèque sur ton téléphone <b>et</b> ton ordinateur. Chiffrée de bout en bout, gratuite, sans compte.</p>
    <div class="actions" style="margin-top:0"><button class="pill pri" data-act="sy-on">☁️ Activer la synchro</button><button class="pill" data-act="sy-join">J'ai déjà une clé</button></div>`}`;
}


/* ───────────────────────── confort & finition ───────────────────────── */
function rhythmCard(read) {
  const dow = Array(7).fill(0); S.log.forEach((l) => { const d = new Date(l.d + 'T12:00:00'); if (!isNaN(d)) dow[(d.getDay() + 6) % 7] += l.p; });
  const tot = dow.reduce((x, y) => x + y, 0); if (!tot && !S.sessions.length) return '';
  const names = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], mx = Math.max(...dow, 1);
  const best = dow.indexOf(Math.max(...dow));
  const yr = new Date().getFullYear(), cur = read.filter((b) => (b.finishedAt || '').startsWith(String(yr))).length, prev = read.filter((b) => (b.finishedAt || '').startsWith(String(yr - 1))).length;
  const hrs = S.sessions.reduce((x, s) => x + (s.min || 0), 0) / 60;
  const part = [0, 0, 0, 0]; S.sessions.forEach((s) => { const h = s.h; part[h >= 5 && h < 12 ? 0 : h >= 12 && h < 18 ? 1 : h >= 18 && h < 23 ? 2 : 3] += s.min || 0; });
  const pn = ['le matin', 'l\'après-midi', 'le soir', 'la nuit'], bp = part.indexOf(Math.max(...part));
  return `<section class="glass card span2 tint-b"><h3>📈 Ton rythme</h3>
    <div class="dowbars">${dow.map((v, i) => `<div class="${i === best && tot ? 'best' : ''}"><i style="height:${Math.max(6, Math.round(v / mx * 56))}px"></i><span>${names[i][0].toUpperCase()}</span></div>`).join('')}</div>
    <div class="sub mt">${tot ? `Ton jour de lecture préféré : <b style="color:var(--text)">${names[best]}</b>.` : ''}${Math.max(...part) ? ` Tu lis surtout <b style="color:var(--text)">${pn[bp]}</b>.` : ''}</div>
    <div class="sub">${hrs >= .1 ? `⏱ ${hrs.toFixed(1).replace('.0', '')} h de lecture chronométrée. ` : ''}${yr} : <b style="color:var(--text)">${cur}</b> livre${cur > 1 ? 's' : ''} lu${cur > 1 ? 's' : ''}${prev ? ` (${yr - 1} : ${prev})` : ''}.</div></section>`;
}

/* carte de citation à partager */
function wrapText(x, text, maxW) {
  const words = text.split(/\s+/), lines = []; let l = '';
  words.forEach((w) => { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; });
  if (l) lines.push(l); return lines;
}
async function quoteCard(b, qt) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1b1747'); g.addColorStop(1, '#0c1022'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const blob = (cx, cy, r, c) => { const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H); };
  blob(120, 140, 640, 'rgba(139,107,255,.6)'); blob(980, 1180, 680, 'rgba(255,95,162,.42)'); blob(930, 240, 420, 'rgba(255,181,71,.28)');
  x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.roundRect(70, 140, 940, 1010, 60); x.fill(); x.strokeStyle = 'rgba(255,255,255,.24)'; x.lineWidth = 2; x.stroke();
  const qg = x.createLinearGradient(110, 160, 330, 380); qg.addColorStop(0, '#8b6bff'); qg.addColorStop(1, '#ff5fa2'); x.fillStyle = qg; x.font = '700 260px Georgia, serif'; x.fillText('“', 110, 380);
  let size = 62, lines; x.fillStyle = '#fff';
  do { x.font = `italic 700 ${size}px system-ui, -apple-system, Segoe UI, sans-serif`; lines = wrapText(x, qt.t, 800); size -= 3; } while (lines.length * size * 1.42 > 620 && size > 26);
  const lh = size * 1.42 + 4; let y = 440; lines.forEach((ln) => { x.fillText(ln, 140, y); y += lh; });
  x.font = '600 36px system-ui, sans-serif'; x.fillStyle = '#ffc766'; x.fillText('— ' + b.title.slice(0, 40), 140, 1060); x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '500 32px system-ui, sans-serif'; x.fillText((b.author || '') + (qt.p ? ` · p. ${qt.p}` : ''), 140, 1108);
  try { const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'icons/logo-mark.png'; }); x.drawImage(im, 70, 1210, 84, 84); } catch (e) { /* ignore */ }
  const wg = x.createLinearGradient(170, 0, 420, 0); wg.addColorStop(0, '#b79cff'); wg.addColorStop(1, '#ff8ec1'); x.fillStyle = wg; x.font = '900 52px system-ui, sans-serif'; x.fillText('Lectopia', 174, 1268);
  return new Promise((res) => cv.toBlob(res, 'image/png'));
}
ACT.quotecard = async (el) => {
  const b = byId(el.dataset.id), qt = b && b.quotes[+el.dataset.i]; if (!qt) return; toast('Création de l\'image…');
  const blob = await quoteCard(b, qt); const file = new File([blob], 'citation-lectopia.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: b.title }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  downloadBlob('citation-lectopia.png', blob); toast('Image enregistrée ✓');
};

/* mode lecture nocturne */
let wake = null;
function ntTick() {
  const c = $('#ntClock'); if (!c) return; if (!S.timer) { nightOff(); return; }
  const s = Math.max(0, Math.floor((Date.now() - S.timer.t0) / 1000)); c.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}
setInterval(ntTick, 1000);
async function nightOn() {
  if (!S.timer) return; const b = byId(S.timer.id); if (!b) return; let n = $('#night');
  if (!n) { n = document.createElement('div'); n.id = 'night'; document.body.appendChild(n); }
  n.innerHTML = `<div class="nt-title">${esc(b.title)}</div><div class="nt-clock" id="ntClock"></div><div class="nt-hint">Touche l'écran pour afficher les boutons</div>
    <div class="nt-btns"><button class="pill" data-act="nightoff">Quitter</button><button class="pill" data-act="nightstop">Terminer la session</button></div>`;
  n.onclick = (e) => { if (!e.target.closest('button')) n.classList.toggle('ctl'); };
  document.body.classList.add('nighting'); ntTick();
  try { wake = await navigator.wakeLock.request('screen'); } catch (e) { /* non supporté */ }
}
function nightOff() { const n = $('#night'); if (n) n.remove(); document.body.classList.remove('nighting'); try { wake && wake.release(); } catch (e) { /* ignore */ } wake = null; }
Object.assign(ACT, {
  nightmode: nightOn, nightoff: nightOff, nightstop: () => { nightOff(); timerStop(); },
  haptics: (el) => { S.settings.haptics = S.settings.haptics === false; save(); el.classList.toggle('on', S.settings.haptics); if (S.settings.haptics) vibrate(15); },
  accent: (el) => { S.settings.accent = el.dataset.v; save(); applyTheme(); $$('.swatches .sw').forEach((s) => s.classList.toggle('on', s === el)); },
  coverphoto: () => { const f = $('#coverFile'); if (f) f.click(); },
});

/* recherche par photo de couverture (OCR gratuit, dans le navigateur) */
let tessP;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve();
  return tessP ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; s.onload = res; s.onerror = () => { tessP = null; rej(new Error('ocr')); }; document.head.appendChild(s); });
}
async function loadImageCanvas(file, max = 1600) {
  const bmp = await createImageBitmap(file); const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height); return cv;
}
function coverQuery(data) {
  const lines = (data.lines || []).map((l) => ({ t: (l.text || '').replace(/[^\p{L}\p{N}'’\-:!? ]/gu, ' ').replace(/\s+/g, ' ').trim(), h: l.bbox ? l.bbox.y1 - l.bbox.y0 : 0, c: l.confidence || 0 }))
    .filter((l) => l.t.length >= 3 && /\p{L}{3}/u.test(l.t) && l.c > 45);
  lines.sort((x, y) => y.h * Math.min(1, y.t.length / 8) - x.h * Math.min(1, x.t.length / 8));
  return lines.slice(0, 3).map((l) => l.t).join(' ').trim() || String(data.text || '').replace(/\s+/g, ' ').trim().slice(0, 80);
}
async function coverSearch(file) {
  if (!file) return; const res = $('#aRes'); const say = (h) => { if (res) res.innerHTML = h; };
  say('<div class="empty" style="padding:24px"><div class="spin" style="margin:0 auto 10px"></div><p>Lecture de la couverture…</p></div>');
  try {
    const cv = await loadImageCanvas(file);
    if ('BarcodeDetector' in window) { try { const r = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'] }).detect(cv); const c = r[0] && String(r[0].rawValue).replace(/\D/g, ''); if (c && isIsbn(c)) { A.q = c; const i = $('#aq'); if (i) i.value = c; runSearch(c); return; } } catch (e) { /* ignore */ } }
    await loadTesseract();
    const w = await Tesseract.createWorker('fra+eng');
    const pre = document.createElement('canvas'); pre.width = cv.width; pre.height = cv.height; const px = pre.getContext('2d'); px.filter = 'grayscale(1) contrast(1.35)'; px.drawImage(cv, 0, 0);
    const { data } = await w.recognize(pre); try { await w.terminate(); } catch (e) { /* ignore */ }
    const query = coverQuery(data);
    if (!query) { say('<div class="empty" style="padding:20px"><div class="em">🔎</div><p>Je n\'ai pas pu lire le titre. Rapproche-toi, évite les reflets, ou tape-le ci-dessus.</p></div>'); return; }
    A.q = query; const i = $('#aq'); if (i) i.value = query; toast('Texte lu : ' + query.slice(0, 40)); runSearch(query);
  } catch (e) { say('<div class="empty" style="padding:20px"><div class="em">📵</div><p>La lecture de photo a besoin d\'une connexion la première fois. Tape le titre ci-dessus.</p></div>'); }
}

/* raccourcis d'écran d'accueil et partage vers Lectopia */
function handleLaunchParams() {
  const p = new URLSearchParams(location.search); if (![...p.keys()].length) return false;
  const tab = p.get('tab'), act = p.get('action'), shared = [p.get('title'), p.get('text'), p.get('url')].filter(Boolean).join(' ').replace(/https?:\/\/\S+/g, '').trim();
  history.replaceState(null, '', location.pathname);
  if (['home', 'lib', 'wish', 'stats'].includes(tab)) { S.ui.view = tab; render(); }
  if (act === 'scan') { setTimeout(() => openAdd('scan'), 400); return true; }
  if (shared) { setTimeout(() => { openAdd('search'); A.q = shared; const i = $('#aq'); if (i) i.value = shared; runSearch(shared); }, 400); return true; }
  return !!tab;
}

/* ───────────────────────── tutoriel guidé ───────────────────────── */
const TOUR_KEY = 'lectopia.tour';
const TOUR = [
  { tab: 'home', emoji: '👋', t: 'Bienvenue sur Lectopia', d: 'Ta bibliothèque personnelle : livres, romans, mangas et BD. Je te fais faire le tour en 1 minute, onglet par onglet.' },
  { tab: 'home', sel: '.bento > section:first-child', t: 'Accueil · ta lecture en cours', d: 'Ici ton livre du moment : ajoute des pages avec +10, lance le chrono avec ⏱ ou marque-le terminé. Chaque page lue compte pour ta série et tes objectifs.' },
  { tab: 'home', sel: ['.bento > section:nth-child(2)', '.bento > section:nth-child(3)'], t: 'Tes objectifs', d: 'Un objectif annuel de livres et un objectif de pages par jour : les anneaux se remplissent à chaque page lue.' },
  { tab: 'home', sel: ['.bento > section:nth-child(4)', '.bento > section:nth-child(5)'], t: 'Série et niveaux', d: 'Une série de jours de lecture 🔥, des XP, des niveaux, des badges et des défis qui changent chaque mois.' },
  { tab: 'home', sel: '#tabbar .fab', pos: 'top', t: 'Le bouton +', d: 'Ajoute un livre en scannant son code-barres, en le cherchant par titre, ou à la main. Le mode « En magasin » te dit tout de suite si tu l\'as déjà. Le mode rafale scanne toute une pile à la suite.' },
  { tab: 'lib', sel: '.search', t: 'Bibliothèque · chercher et filtrer', d: 'Cherche par titre, auteur, série ou étagère, puis affine avec les filtres par type (roman, manga, BD…) et par statut (à lire, en cours, lu).' },
  { tab: 'lib', sel: '.toolbar', t: 'Trier, changer de vue', d: 'Trie ta collection et passe de la grille à la liste, à l\'étagère ou aux séries (avec les tomes qui te manquent). Le bouton ☑︎, ou un appui long sur un livre, permet d\'en modifier plusieurs d\'un coup.' },
  { tab: 'wish', sel: '.page-title', t: 'Wishlist', d: 'Les livres que tu veux acheter, avec leur prix et le budget total. Un livre acheté passe dans ta bibliothèque en un tap.' },
  { tab: 'stats', sel: '.page-title', t: 'Statistiques', d: 'Livres lus par mois, répartition par type, auteurs préférés, vitesse de lecture, badges débloqués, et un bilan à partager.' },
  { tab: 'home', sel: '.icon-btn[data-act=settings]', t: 'Réglages et sauvegarde', d: 'Ton prénom, le thème, la taille du texte, et surtout la sauvegarde : tout reste sur ton téléphone, pense à exporter un fichier de secours de temps en temps. Tu peux revoir ce tutoriel ici à tout moment.' },
  { tab: 'home', emoji: '🚀', t: 'À toi de jouer !', d: 'Ajoute ton premier livre et lance ta première lecture. Bonne lecture !', last: true },
];
let tourI = -1, tourStart = null;
function tourEl() {
  let t = $('#tour');
  if (!t) {
    t = document.createElement('div'); t.id = 'tour';
    t.innerHTML = '<div class="tour-hole"></div><div class="tour-card glass"></div>';
    document.body.appendChild(t);
  }
  return t;
}
function startTour() {
  if (tourI >= 0) return;
  closeAll(); if (sel) exitSel();
  tourStart = S.ui.view; tourI = 0; document.body.classList.add('touring');
  tourEl().classList.remove('out'); tourShow();
}
function endTour(done) {
  try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) { /* ignore */ }
  const t = $('#tour'); tourI = -1; document.body.classList.remove('touring');
  if (t) { t.classList.add('out'); setTimeout(() => t.remove(), 450); }
  if (S.ui.view !== 'home') { S.ui.view = 'home'; render(); }
  scrollTo({ top: 0 });
  if (done === 'add') openAdd();
}
let tourTok = 0, tourRaf = 0;
// attend la fin des animations finies (apparition des cartes…) avant de mesurer quoi que ce soit
const tourSettle = () => new Promise(res => {
  const t0 = performance.now();
  const wait = () => {
    const run = document.getAnimations().filter(a => {
      try { const tg = a.effect && a.effect.target; if (!tg || (tg.closest && tg.closest('#tour'))) return false; const ti = a.effect.getComputedTiming(); return isFinite(ti.endTime) && ti.endTime < 4000 && a.playState === 'running'; } catch (e) { return false; }
    });
    if (!run.length || performance.now() - t0 > 1800) requestAnimationFrame(() => requestAnimationFrame(res));
    else Promise.all(run.map(a => a.finished.catch(() => 0))).then(() => setTimeout(wait, 30));
  };
  wait();
});
function tourLayout(scroll) {
  if (tourI < 0) return;
  const st = TOUR[tourI], t = $('#tour'); if (!t) return;
  const hole = $('.tour-hole', t), card = $('.tour-card', t);
  const vw = document.documentElement.clientWidth, vh = (window.visualViewport ? visualViewport.height : innerHeight), BAR = 96;
  const ch = card.offsetHeight || 220;
  const measure = () => {
    const els = (st.sel ? [].concat(st.sel) : []).map(q => $(q)).filter(Boolean);
    if (!els.length) return null;
    let r = null;
    els.forEach(el => { const b = el.getBoundingClientRect(); r = r ? { top: Math.min(r.top, b.top), left: Math.min(r.left, b.left), right: Math.max(r.right, b.right), bottom: Math.max(r.bottom, b.bottom) } : { top: b.top, left: b.left, right: b.right, bottom: b.bottom }; });
    return { els, r };
  };
  let m = measure();
  const fixedT = !!(m && m.els[0].closest('#tabbar'));
  const freeTop = 14, freeBot = vh - BAR - ch - 14;
  if (m && !fixedT && scroll) {
    const h = m.r.bottom - m.r.top, free = freeBot - freeTop;
    const y = h <= free ? freeTop + (free - h) / 2 : freeTop;
    window.scrollTo({ top: Math.max(0, scrollY + m.r.top - y), left: 0, behavior: 'instant' });
    document.documentElement.scrollLeft = 0; document.body.scrollLeft = 0;
    m = measure();
  }
  let top = 0, h = 0;
  if (m) {
    const pad = 8, r = m.r;
    top = Math.max(6, r.top - pad);
    let bottom = Math.min(vh - 6, r.bottom + pad);
    if (!fixedT) bottom = Math.min(bottom, freeBot + 6);
    const left = Math.max(6, r.left - pad), right = Math.min(vw - 6, r.right + pad);
    h = Math.max(24, bottom - top);
    const round = m.els[0].classList.contains('fab') ? 99 : Math.min(24, h / 2);
    hole.style.cssText = `opacity:1;transform:translate3d(${left}px,${top}px,0);width:${right - left}px;height:${h}px;border-radius:${round}px`;
  } else hole.style.cssText = 'opacity:1;transform:translate3d(50vw,50vh,0);width:0;height:0;border-radius:99px';
  card.classList.toggle('at-mid', !m);
  const useTop = !!(m && fixedT);
  card.classList.toggle('at-top', useTop);
  card.style.top = useTop ? Math.max(10, top - ch - 14) + 'px' : '';
  return m;
}
function tourShow() {
  const st = TOUR[tourI], t = tourEl(), card = $('.tour-card', t);
  const tok = ++tourTok; cancelAnimationFrame(tourRaf);
  if (S.ui.view !== st.tab) { S.ui.view = st.tab; render(); }
  card.innerHTML = `${st.emoji ? `<div class="tour-emoji">${st.emoji}</div>` : ''}
      <div class="tour-dots">${TOUR.map((_, i) => `<i class="${i === tourI ? 'on' : i < tourI ? 'done' : ''}"></i>`).join('')}</div>
      <h3>${st.t}</h3><p>${st.d}</p>
      <div class="tour-btns">${st.last
        ? '<button class="pill" data-act="tour-skip">Terminer</button><button class="pill pri" data-act="tour-add">Ajouter un livre</button>'
        : `<button class="tour-skip" data-act="tour-skip">Passer</button>${tourI > 0 ? '<button class="pill" data-act="tour-prev">←</button>' : ''}<button class="pill pri" data-act="tour-next">${tourI === 0 ? 'C\'est parti' : 'Suivant'}</button>`}</div>`;
  card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  t.classList.remove('follow');
  tourSettle().then(() => {
    if (tok !== tourTok || tourI < 0) return;
    tourLayout(true);
    const t0 = performance.now(); let fixes = 0;
    const loop = () => {
      if (tok !== tourTok || tourI < 0) return;
      const age = performance.now() - t0;
      if (age > 450) t.classList.add('follow');          // plus de transition : le cadre colle à la cible
      const m = tourLayout(false);
      // si la cible est sortie de l'écran (barre d'adresse, clavier…), on la recadre
      if (m && !m.els[0].closest('#tabbar') && fixes < 4 && (m.r.top < 0 || m.r.bottom > innerHeight)) { fixes++; tourLayout(true); }
      if (age < 2600) tourRaf = requestAnimationFrame(loop);
    };
    tourRaf = requestAnimationFrame(loop);
  });
}
const tourResize = () => { if (tourI >= 0 && $('#tour')) tourLayout(true); };
addEventListener('resize', tourResize);
if (window.visualViewport) visualViewport.addEventListener('resize', tourResize);
const tourGo = (n) => { tourI = Math.max(0, Math.min(TOUR.length - 1, tourI + n)); tourShow(); };
ACT.tour = () => { closeAll(); setTimeout(startTour, 350); };
ACT['tour-next'] = () => (tourI >= TOUR.length - 1 ? endTour() : tourGo(1));
ACT['tour-prev'] = () => tourGo(-1);
ACT['tour-skip'] = () => endTour();
ACT['tour-add'] = () => endTour('add');
addEventListener('resize', () => { if (tourI >= 0) tourShow(); });

/* ───────────────────────── démarrage ───────────────────────── */
snapshot(); keepStorage();
render();
const launched = handleLaunchParams();
if (!launched && !localStorage.getItem(TOUR_KEY)) {
  if (HAD_DATA) { try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) { /* ignore */ } }
  else setTimeout(startTour, 4400);
}
setTimeout(() => syncNow(), 2500);
setTimeout(() => { if (S.settings.autoCover !== false && navigator.onLine !== false) coverSweep(false, 10); }, 7000);
addEventListener('online', () => { if (S.settings.autoCover !== false) coverSweep(false, 10); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
