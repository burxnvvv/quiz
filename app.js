(() => {
'use strict';
const DATA = window.QUIZ_DATA || {};
const STAGE_INFO = { 1: { name: 'Dinamik makroiqtisodiyot' }, 2: { name: 'Soliq va soliqqa tortish' }, 3: { name: 'Tadbirkorlik asoslari' }, 4: { name: "Tadqiqot usullari va ko'nikmalari" } };
let stage = 1, QS = [], BY = new Map();
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];
const RM = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- storage (alohida kalit har bir bosqich uchun) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const STAGE_IDS = [1, 2, 3, 4];
const KEYS = { 1: 'quiz_stage1_progress', 2: 'quiz_stage2_progress', 3: 'quiz_stage3_progress', 4: 'quiz_stage4_progress' };
const LEGACY = 'dmq-state-v1'; // eski (faqat 1-bosqich) kalit: bir marta ko'chiriladi, o'chirilmaydi
function loadStage(n) {
  const ids = new Set((DATA[n] || []).map(q => q.id));
  let raw = store.get(KEYS[n], null), migrated = false;
  if (raw == null && n === 1) { raw = store.get(LEGACY, null); migrated = raw != null; }
  const st = Object.assign({ stats: {}, wrong: [], session: null }, raw || {});
  st.stats = Object.assign({ done: 0, best: 0, right: 0, wrong: 0 }, st.stats);
  if (!Array.isArray(st.wrong)) st.wrong = [];
  st.wrong = st.wrong.filter(id => ids.has(id));
  if (st.session && (!Array.isArray(st.session.ids) || !st.session.ids.every(id => ids.has(id)) || (st.session.stage && st.session.stage !== n))) st.session = null;
  if (migrated) store.set(KEYS[n], st);
  return st;
}
const ST = {};
STAGE_IDS.forEach(n => { ST[n] = loadStage(n); });
let S = ST[1];
const save = () => store.set(KEYS[stage], S);
function pickStage(n) { stage = n; S = ST[n]; QS = DATA[n] || []; BY = new Map(QS.map(q => [q.id, q])); }
pickStage(1);

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const app = $('#app');
function h(t, a = {}, ...c) {
  const e = document.createElement(t);
  for (const k in a) {
    const v = a[k];
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  c.flat().forEach(x => x != null && x !== false && e.append(x.nodeType ? x : document.createTextNode(x)));
  return e;
}
const P = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  vol: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  redo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>'
};
const ico = n => h('span', { class: 'ico', html: `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>` }).firstChild;
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j;
    if (window.crypto && crypto.getRandomValues) { const u = new Uint32Array(1); crypto.getRandomValues(u); j = u[0] % (i + 1); }
    else j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const fmtPct = v => (Math.round(v * 10) / 10).toString().replace(/\.0$/, '');
const pctOf = (r, t) => (t > 0 ? r / t * 100 : 0);
function fmtTime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)), m = Math.floor(s / 60), hh = Math.floor(m / 60);
  const p = n => String(n).padStart(2, '0');
  return hh ? `${hh}:${p(m % 60)}:${p(s % 60)}` : `${p(m)}:${p(s % 60)}`;
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}
let modalOpen = false;
function modal(build) {
  return new Promise(res => {
    modalOpen = true;
    const close = v => { ov.remove(); modalOpen = false; res(v); };
    const box = h('div', { class: 'card modal', role: 'dialog', 'aria-modal': 'true' });
    const ov = h('div', { class: 'ov', onclick: e => { if (e.target === ov) close(null); } }, box);
    build(box, close);
    document.body.append(ov);
    const f = box.querySelector('button.pri,button.dng') || box.querySelector('button'); f && f.focus();
  });
}
const confirmBox = (title, text, ok = 'Ha', danger = false) => modal((box, close) => {
  box.append(h('h3', {}, title), h('p', {}, text), h('div', { class: 'acts' },
    h('button', { class: 'btn', onclick: () => close(false) }, 'Bekor qilish'),
    h('button', { class: 'btn ' + (danger ? 'dng' : 'pri'), onclick: () => { play('tap'); close(true); } }, ok)));
}).then(v => v === true);

/* ---------- sound (Web Audio) ---------- */
let soundOn = store.get('dmq-sound', true) !== false, actx = null;
function ac() {
  try {
    if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; actx = new A(); }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  } catch { return null; }
}
function tone(f, at, d, type = 'sine', v = 0.13) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
  ok() { tone(660, 0, .13); tone(880, .1, .2); },
  no() { tone(230, 0, .16, 'triangle', .16); tone(170, .13, .24, 'triangle', .16); },
  done() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .25)); },
  tap() { tone(520, 0, .05, 'sine', .06); }
};
function play(n) { if (!soundOn) return; try { SFX[n](); } catch {} }

/* ---------- theme / header ---------- */
function curTheme() { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; }
function setTheme(t, anim) {
  const r = document.documentElement;
  if (anim) { r.classList.add('theming'); setTimeout(() => r.classList.remove('theming'), 450); }
  r.dataset.theme = t;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0e1117' : '#f4f6fb';
  paintTools();
}
function paintTools() {
  const th = $('#btnTheme'), so = $('#btnSound');
  th.replaceChildren(ico(curTheme() === 'dark' ? 'sun' : 'moon'));
  th.setAttribute('aria-label', curTheme() === 'dark' ? "Kunduzgi mavzu" : "Tungi mavzu");
  so.replaceChildren(ico(soundOn ? 'vol' : 'mute'));
  so.classList.toggle('off', !soundOn);
  so.setAttribute('aria-label', soundOn ? "Ovozni o'chirish" : "Ovozni yoqish");
}
$('#btnTheme').addEventListener('click', () => {
  const t = curTheme() === 'dark' ? 'light' : 'dark';
  store.set('dmq-theme', t); setTheme(t, true); play('tap');
});
$('#btnSound').addEventListener('click', () => {
  soundOn = !soundOn; store.set('dmq-sound', soundOn); paintTools();
  if (soundOn) play('tap');
});
$('#brand').addEventListener('click', e => { e.preventDefault(); if (view === 'quiz') exitQuiz('stages'); else stages(); });

/* ---------- view plumbing ---------- */
let view = 'home', timer = null;
function show(node, v) {
  view = v; clearInterval(timer); timer = null;
  node.classList.add('enter');
  app.replaceChildren(node);
  window.scrollTo(0, 0);
}
const elapsed = s => s.el + (Date.now() - s.t0);
function sync() { const s = S.session; if (s) { s.el = elapsed(s); s.t0 = Date.now(); } save(); }
const answeredCount = s => s.ids.filter(id => s.ans[id] !== undefined).length;

/* ---------- home ---------- */
let examN = 20;
function stages() {
  const root = h('div');
  root.append(h('h1', {}, 'Bosqichni tanlang'), h('p', { class: 'sub' }, "Har bir bosqichning savollari, statistikasi va jarayoni alohida saqlanadi."));
  const grid = h('div', { class: 'stages' });
  STAGE_IDS.forEach(n => {
    const st = ST[n], d = DATA[n] || [];
    grid.append(h('div', { class: `card stage st${n}`, role: 'button', tabindex: '0', onclick: () => openStage(n), onkeydown: e => { if (e.key === 'Enter' && e.target === e.currentTarget) openStage(n); } },
      h('div', { class: 'badge' }, n), h('small', { class: 'stn' }, `${n}-bosqich`), h('strong', {}, STAGE_INFO[n].name),
      h('span', { class: 'd' }, `${d.length} ta savol`),
      st.stats.done > 0 ? h('span', { class: 'd' }, `Tugallangan testlar: ${st.stats.done} · Eng yaxshi natija: ${fmtPct(st.stats.best)}%`) : h('span', { class: 'd mut' }, 'Hali test topshirilmagan'),
      st.session ? h('span', { class: 'd pend' }, 'Tugallanmagan test bor') : null,
      h('button', { class: 'btn pri', type: 'button', onclick: e => { e.stopPropagation(); openStage(n); } }, 'Boshlash', ico('right'))));
  });
  root.append(grid);
  show(root, 'stages');
}
function openStage(n) { ac(); play('tap'); pickStage(n); home(); }
function home() {
  const st = S.stats, tot = st.right + st.wrong, s = S.session;
  const root = h('div', { class: `st${stage}` });
  root.append(h('button', { class: 'btn ghost back', onclick: stages }, ico('left'), 'Bosqichlar'),
    h('div', { class: 'stn' }, `${stage}-bosqich`), h('h1', {}, STAGE_INFO[stage].name), h('p', { class: 'sub' }, `Test bazasi: ${QS.length} ta savol. Rejimni tanlang.`));
  if (s) {
    const n = answeredCount(s);
    root.append(h('div', { class: 'card banner' },
      h('p', {}, `Tugallanmagan test: ${modeName(s.mode)} — ${n}/${s.ids.length} javob berilgan.`),
      h('button', { class: 'btn pri', onclick: () => { play('tap'); s.t0 = Date.now(); quiz(); } }, 'Davom ettirish'),
      h('button', { class: 'btn', onclick: async () => { if (await confirmBox("Testni bekor qilish", "Joriy test jarayoni o'chiriladi.", "Bekor qilish", true)) { S.session = null; save(); home(); } } }, "O'chirish")));
  }
  const stat = (l, v) => h('div', { class: 'card stat' }, h('small', {}, l), h('b', {}, v));
  root.append(h('div', { class: 'stats' },
    stat('Savollar', QS.length), stat('Tugallangan testlar', st.done),
    stat('Eng yaxshi natija', st.done ? fmtPct(st.best) + '%' : '—'),
    stat("To'g'ri javoblar", tot ? `${st.right} (${fmtPct(pctOf(st.right, tot))}%)` : '—')));
  root.append(h('h2', {}, 'Rejimlar'));
  const chips = h('div', { class: 'chips' });
  const opts = [10, 20, 40, QS.length];
  opts.forEach(n => {
    const c = h('button', { class: 'chip' + (n === examN ? ' on' : ''), type: 'button', onclick: e => { e.stopPropagation(); examN = n; [...chips.children].forEach(x => x.classList.remove('on')); c.classList.add('on'); play('tap'); } }, n === QS.length ? `Hammasi (${n})` : String(n));
    chips.append(c);
  });
  const mode = (id, icon, name, desc, extra) => h('div', { class: 'card mode', role: 'button', tabindex: '0', onclick: () => begin(id, examN), onkeydown: e => { if (e.key === 'Enter' && e.target === e.currentTarget) begin(id, examN); } },
    h('div', { class: 'ic' }, ico(icon)), h('strong', {}, name), h('span', { class: 'd' }, desc), extra);
  root.append(h('div', { class: 'modes' },
    mode('full', 'book', "To'liq test", `Barcha ${QS.length} ta savol, manba tartibida. Har javobdan so'ng natija ko'rinadi.`),
    mode('practice', 'zap', 'Mashq', "Savollar aralashtiriladi. Xato bo'lsa, to'g'ri javob ko'rsatiladi. Istalgan payt yakunlash mumkin."),
    mode('exam', 'clock', 'Imtihon', "Javoblar oxirigacha ko'rsatilmaydi. Yakunda ball va xatolar tahlili. Savollar soni:", chips),
    mode('mistakes', 'redo', 'Xatolar ustida ishlash', S.wrong.length ? `Xato qilingan savollar: ${S.wrong.length}. To'g'ri javobdan so'ng ro'yxatdan o'chadi.` : "Hozircha xatolar yo'q.")));
  root.append(h('div', { class: 'foot' }, h('button', { class: 'btn ghost', onclick: async () => {
    if (await confirmBox(`Statistikani tozalash (${stage}-bosqich)`, `Faqat ${stage}-bosqichning statistikasi va xatolar ro'yxati o'chiriladi. Boshqa bosqichga tegilmaydi. Bu amalni qaytarib bo'lmaydi.`, "Tozalash", true)) {
      S.stats = { done: 0, best: 0, right: 0, wrong: 0 }; S.wrong = []; save(); toast('Statistika tozalandi'); home();
    } } }, ico('trash'), ' Statistikani tozalash')));
  show(root, 'home');
}
const modeName = m => ({ full: "To'liq test", practice: 'Mashq', exam: 'Imtihon', mistakes: 'Xatolar ustida ishlash' })[m] || m;

/* ---------- session ---------- */
async function begin(mode, n) {
  ac(); // unlock audio on user gesture (iOS)
  if (mode === 'mistakes' && !S.wrong.filter(id => BY.has(id)).length) { toast("Xatolar yo'q — ajoyib!"); return; }
  if (S.session && answeredCount(S.session) > 0 && !(await confirmBox('Yangi test', "Tugallanmagan test o'chiriladi. Davom etasizmi?", 'Boshlash'))) return;
  play('tap');
  let ids;
  if (mode === 'full') ids = QS.map(q => q.id);
  else if (mode === 'practice') ids = shuffle(QS.map(q => q.id));
  else if (mode === 'exam') ids = shuffle(QS.map(q => q.id)).slice(0, Math.min(n, QS.length));
  else ids = shuffle(S.wrong.filter(id => BY.has(id)));
  const opts = {};
  ids.forEach(id => { opts[id] = shuffle(BY.get(id).answers.map((_, i) => i)); }); // opts[id][pos] = original answer index
  S.session = { stage, mode, n, ids, opts, ans: {}, i: 0, el: 0, t0: Date.now() };
  save(); quiz();
}
const correctPos = (s, id) => s.opts[id].indexOf(BY.get(id).correctAnswer);

function answer(pos, optEl) {
  const s = S.session, id = s.ids[s.i], exam = s.mode === 'exam';
  if (!exam && s.ans[id] !== undefined) return;
  if (exam) { if (s.ans[id] === pos) delete s.ans[id]; else s.ans[id] = pos; sync(); play('tap'); return quiz(true); }
  s.ans[id] = pos;
  const ok = pos === correctPos(s, id);
  if (!ok) { if (!S.wrong.includes(id)) S.wrong.push(id); }
  else if (s.mode === 'mistakes') S.wrong = S.wrong.filter(x => x !== id);
  sync(); play(ok ? 'ok' : 'no');
  quiz(true);
  if (ok && !RM.matches) burst(document.querySelector('.opt.correct'));
}
function burst(el) {
  if (!el) return;
  const b = h('span', { class: 'burst' });
  const cols = ['#22c55e', '#facc15', '#38bdf8', '#a78bfa', '#fb923c'];
  for (let k = 0; k < 12; k++) {
    const a = Math.PI * 2 * k / 12 + Math.random() * .4, d = 28 + Math.random() * 30;
    b.append(h('i', { style: `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px;--c:${cols[k % cols.length]}` }));
  }
  el.append(b); setTimeout(() => b.remove(), 800);
}

function quiz(fresh) {
  const s = S.session; if (!s) return home();
  const id = s.ids[s.i], q = BY.get(id), o = s.opts[id], exam = s.mode === 'exam';
  const chosen = s.ans[id], answered = chosen !== undefined, locked = !exam && answered, cp = correctPos(s, id);
  const n = s.ids.length, last = s.i === n - 1;
  const root = h('div', { class: `st${stage}` });

  const timeEl = h('b', {}, fmtTime(elapsed(s)));
  root.append(h('div', { class: 'qtop' },
    h('button', { class: 'icon-btn', 'aria-label': 'Bosqichlarga qaytish', title: 'Bosqichlarga qaytish', onclick: () => exitQuiz('stages') }, ico('home')),
    h('div', { class: 'meta' },
      h('div', { class: 'lbl' }, h('span', {}, h('b', { class: 'stn' }, `${stage}-bosqich`), ' · ', `Savol `, h('b', {}, `${s.i + 1}/${n}`)), h('span', {}, ico('clock'), ' ', timeEl)),
      h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': answeredCount(s) }, h('i', { style: `width:${answeredCount(s) / n * 100}%` }))),
    h('button', { class: 'icon-btn', 'aria-label': 'Testni yakunlash', title: 'Testni yakunlash', onclick: finishAsk }, ico('flag'))));

  const list = h('div', { class: 'opts' });
  o.forEach((orig, pos) => {
    let cls = 'opt', st = null;
    if (exam && chosen === pos) cls += ' sel';
    if (locked) {
      if (pos === cp) { cls += ' correct'; st = 'check'; if (chosen !== cp && fresh) cls += ' reveal'; }
      else if (pos === chosen) { cls += ' wrong'; st = 'x'; }
      else cls += ' dim';
      if (fresh) cls += ' fresh';
    }
    list.append(h('button', { class: cls, type: 'button', disabled: locked, onclick: e => answer(pos, e.currentTarget), 'aria-pressed': exam ? String(chosen === pos) : null },
      h('span', { class: 'l' }, LABELS[pos]), h('span', { class: 't' }, q.answers[orig]), h('span', { class: 's' }, st ? ico(st) : null)));
  });
  const card = h('div', { class: 'card qcard' + (fresh ? '' : ' enter') },
    h('div', { class: 'qnum' }, `${modeName(s.mode)} · Savol ${s.i + 1}`), h('p', { class: 'qtext' }, q.question), list);
  if (locked) {
    const ok = chosen === cp;
    card.append(h('div', { class: 'fb ' + (ok ? 'ok' : 'no'), role: 'status' },
      ok ? "To'g'ri! " + (s.mode === 'mistakes' ? "Xatolar ro'yxatidan o'chirildi." : '') : `Noto'g'ri. To'g'ri javob: ${LABELS[cp]}`));
  }
  root.append(card);

  const canNext = exam || answered;
  root.append(h('div', { class: 'nav' },
    h('button', { class: 'btn', disabled: s.i === 0, onclick: () => go(-1) }, ico('left'), 'Oldingi savol'),
    exam ? h('button', { class: 'btn pal', 'aria-label': 'Savollar ro‘yxati', onclick: palette }, ico('grid')) : null,
    last ? h('button', { class: 'btn pri', disabled: !canNext, onclick: finishAsk }, 'Testni yakunlash', ico('flag'))
      : h('button', { class: 'btn pri', disabled: !canNext, onclick: () => go(1) }, 'Keyingi savol', ico('right'))));

  if (fresh) { const y = window.scrollY; app.replaceChildren(root); window.scrollTo(0, y); view = 'quiz'; }
  else show(root, 'quiz');
  clearInterval(timer);
  timer = setInterval(() => { if (S.session) timeEl.textContent = fmtTime(elapsed(S.session)); }, 1000);
}
function go(d) {
  const s = S.session, j = s.i + d;
  if (j < 0 || j >= s.ids.length) return;
  play('tap'); s.i = j; sync(); quiz();
}
function palette() {
  const s = S.session;
  modal((box, close) => {
    const g = h('div', { class: 'pal-g' });
    s.ids.forEach((id, i) => g.append(h('button', { class: (s.ans[id] !== undefined ? 'a ' : '') + (i === s.i ? 'c' : ''), onclick: () => { close(i); } }, i + 1)));
    box.append(h('h3', {}, 'Savollar'), h('p', {}, `Javob berilgan: ${answeredCount(s)}/${s.ids.length}`), g,
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: () => close(null) }, 'Yopish')));
  }).then(i => { if (typeof i === 'number') { s.i = i; sync(); quiz(); } });
}
async function exitQuiz(dest) {
  if (await confirmBox('Testdan chiqish', `Jarayon saqlanadi — keyinroq ${stage}-bosqichdan davom ettirishingiz mumkin.`, 'Chiqish')) { sync(); dest === 'stages' ? stages() : home(); }
}
async function finishAsk() {
  const s = S.session; if (!s) return;
  const n = answeredCount(s), un = s.ids.length - n;
  let ok;
  if (n === 0) {
    ok = await confirmBox('Testni tugatish', "Hech qanday savolga javob berilmagan. Test natijasiz o'chiriladi.", "O'chirish", true);
    if (ok) { S.session = null; save(); home(); }
    return;
  }
  const txt = s.mode === 'exam'
    ? (un ? `${un} ta savolga javob berilmagan — ular noto'g'ri hisoblanadi. Yakunlaysizmi?` : "Barcha savollarga javob berilgan. Yakunlaysizmi?")
    : (un ? `${un} ta savol javobsiz qoldi va natijaga kiritilmaydi. Yakunlaysizmi?` : "Testni yakunlaysizmi?");
  if (await confirmBox('Testni yakunlash', txt, 'Yakunlash')) finish();
}

/* ---------- finish / results ---------- */
function finish() {
  const s = S.session, exam = s.mode === 'exam';
  const items = s.ids.filter(id => exam || s.ans[id] !== undefined).map(id => {
    const q = BY.get(id), cp = correctPos(s, id), c = s.ans[id];
    return { q, o: s.opts[id], chosen: c, cp, ok: c === cp };
  });
  const total = items.length, right = items.filter(x => x.ok).length, wrong = total - right, pct = pctOf(right, total);
  const time = elapsed(s);
  items.forEach(x => { if (!x.ok && !S.wrong.includes(x.q.id)) S.wrong.push(x.q.id); if (x.ok && s.mode === 'mistakes') S.wrong = S.wrong.filter(i => i !== x.q.id); });
  S.stats.done++; S.stats.best = Math.max(S.stats.best, pct); S.stats.right += right; S.stats.wrong += wrong;
  const res = { mode: s.mode, n: s.n, items, total, right, wrong, pct, time };
  S.session = null; save(); results(res);
}
function results(r) {
  const C = 2 * Math.PI * 80;
  const ring = h('div', { class: 'ring', role: 'img', 'aria-label': `Natija ${fmtPct(r.pct)}%` });
  ring.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="80"/><circle class="fg" cx="100" cy="100" r="80" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div class="v">0%</div>`;
  const verdict = r.total === 0 ? '' : r.pct >= 86 ? "A'lo natija!" : r.pct >= 71 ? 'Yaxshi!' : r.pct >= 56 ? 'Qoniqarli' : 'Yana mashq qiling';
  const stat = (l, v, c) => h('div', { class: 'card stat' }, h('small', {}, l), h('b', { class: c || '' }, v));
  const root = h('div', { class: `res st${stage}` }, h('h1', {}, 'Natija'), h('p', { class: 'sub' }, `${stage}-bosqich · ${modeName(r.mode)} · ${verdict}`), ring,
    h('div', { class: 'rgrid' }, stat("To'g'ri", r.right, 'g'), stat("Noto'g'ri", r.wrong, 'r'), stat('Jami savollar', r.total), stat('Vaqt', fmtTime(r.time))));
  const acts = h('div', { class: 'foot' },
    h('button', { class: 'btn pri', onclick: () => begin(r.mode, r.n) }, ico('redo'), 'Qayta boshlash'),
    S.wrong.length && r.mode !== 'mistakes' ? h('button', { class: 'btn', onclick: () => begin('mistakes') }, 'Xatolar ustida ishlash') : null,
    h('button', { class: 'btn', onclick: home }, ico('home'), 'Rejimlar'),
    h('button', { class: 'btn', onclick: stages }, ico('grid'), 'Bosqichlar'));
  root.append(acts);
  const bad = r.items.filter(x => !x.ok);
  if (bad.length) {
    const rev = h('div', { class: 'rev' });
    bad.forEach(x => rev.append(h('div', { class: 'card' }, h('p', {}, x.q.question),
      h('div', { class: 'ans ' + (x.chosen === undefined ? 'n' : 'r') }, x.chosen === undefined ? 'Javob berilmagan' : `Sizning javobingiz: ${x.q.answers[x.o[x.chosen]]}`),
      h('div', { class: 'ans g' }, `To'g'ri javob: ${x.q.answers[x.q.correctAnswer]}`))));
    root.append(h('h2', { style: 'text-align:left' }, `Xatolar tahlili (${bad.length})`), rev);
  } else if (r.total) root.append(h('p', { class: 'sub', style: 'margin-top:24px' }, "Xato yo'q — barcha javoblar to'g'ri!"));
  show(root, 'results');
  play('done');
  const fg = root.querySelector('.fg'), v = root.querySelector('.v');
  const target = C * (1 - r.pct / 100);
  if (RM.matches) { fg.style.transition = 'none'; fg.setAttribute('stroke-dashoffset', target); v.textContent = fmtPct(r.pct) + '%'; }
  else {
    requestAnimationFrame(() => requestAnimationFrame(() => fg.setAttribute('stroke-dashoffset', target)));
    const t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 1100); v.textContent = fmtPct(r.pct * (1 - Math.pow(1 - k, 3))) + '%'; if (k < 1) requestAnimationFrame(tick); else v.textContent = fmtPct(r.pct) + '%'; })(t0);
  }
}

/* ---------- keyboard, unload, boot ---------- */
document.addEventListener('keydown', e => {
  if (view !== 'quiz' || modalOpen || !S.session || e.ctrlKey || e.metaKey || e.altKey) return;
  const s = S.session, id = s.ids[s.i], k = e.key.toLowerCase();
  const pos = '1234'.indexOf(k) >= 0 && k ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
  if (k.length === 1 && pos >= 0 && pos < 4) { const b = document.querySelectorAll('.opt')[pos]; if (b && !b.disabled) answer(pos); }
  else if (k === 'arrowright' || (k === 'enter' && document.activeElement === document.body)) { const b = document.querySelector('.nav .btn.pri'); if (b && !b.disabled) b.click(); }
  else if (k === 'arrowleft') go(-1);
});
window.addEventListener('beforeunload', e => { if (view === 'quiz' && S.session && answeredCount(S.session) > 0) { sync(); e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('visibilitychange', () => { if (document.hidden && view === 'quiz' && S.session) sync(); });

paintTools();
if (!STAGE_IDS.every(n => DATA[n] && DATA[n].length)) app.textContent = "Savollar bazasi yuklanmadi (stage1-questions.js … stage4-questions.js).";
else stages();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
