'use strict';

/* GreekFitUMD: wellness challenges for Greek life chapters.
   Class prototype for BMIN305. All leaderboard data for other chapters and
   brothers is generated demo data; only what you log is real, and it is
   stored on this device (localStorage). */

const STORE_KEY = 'greekfit-v1';

/* ---------- Demo data ---------- */

// Edit this list to change which chapters appear.
// "pinned" gives a chapter a fixed demo score so it always leads the board.
const CHAPTERS = [
  // Fraternities
  { id: 'tep', type: 'fraternity', name: 'Tau Epsilon Phi', letters: 'ΤΕΦ', members: 64, pinned: 98 },
  { id: 'aepi', type: 'fraternity', name: 'Alpha Epsilon Pi', letters: 'ΑΕΠ', members: 62 },
  { id: 'zbt', type: 'fraternity', name: 'Zeta Beta Tau', letters: 'ΖΒΤ', members: 71 },
  { id: 'sam', type: 'fraternity', name: 'Sigma Alpha Mu', letters: 'ΣΑΜ', members: 48 },
  { id: 'phipsi', type: 'fraternity', name: 'Phi Kappa Psi', letters: 'ΦΚΨ', members: 55 },
  { id: 'sigchi', type: 'fraternity', name: 'Sigma Chi', letters: 'ΣΧ', members: 80 },
  { id: 'pike', type: 'fraternity', name: 'Pi Kappa Alpha', letters: 'ΠΚΑ', members: 74 },
  { id: 'sigep', type: 'fraternity', name: 'Sigma Phi Epsilon', letters: 'ΣΦΕ', members: 66 },
  { id: 'phidelt', type: 'fraternity', name: 'Phi Delta Theta', letters: 'ΦΔΘ', members: 58 },
  { id: 'ato', type: 'fraternity', name: 'Alpha Tau Omega', letters: 'ΑΤΩ', members: 52 },
  { id: 'tke', type: 'fraternity', name: 'Tau Kappa Epsilon', letters: 'ΤΚΕ', members: 45 },
  // Sororities
  { id: 'aephi', type: 'sorority', name: 'Alpha Epsilon Phi', letters: 'ΑΕΦ', members: 118, pinned: 100 },
  { id: 'sdt', type: 'sorority', name: 'Sigma Delta Tau', letters: 'ΣΔΤ', members: 124 },
  { id: 'aphi', type: 'sorority', name: 'Alpha Phi', letters: 'ΑΦ', members: 132 },
  { id: 'dg', type: 'sorority', name: 'Delta Gamma', letters: 'ΔΓ', members: 140 },
  { id: 'theta', type: 'sorority', name: 'Kappa Alpha Theta', letters: 'ΚΑΘ', members: 128 },
  { id: 'phisig', type: 'sorority', name: 'Phi Sigma Sigma', letters: 'ΦΣΣ', members: 110 },
  { id: 'kkg', type: 'sorority', name: 'Kappa Kappa Gamma', letters: 'ΚΚΓ', members: 136 },
  { id: 'dphie', type: 'sorority', name: 'Delta Phi Epsilon', letters: 'ΔΦΕ', members: 105 },
  { id: 'axo', type: 'sorority', name: 'Alpha Chi Omega', letters: 'ΑΧΩ', members: 121 },
];

const BROTHERS = ['Jake M.', 'Ethan R.', 'Matt L.', 'Ben K.', 'Ryan S.', 'Josh F.', 'Danny W.',
  'Sam G.', 'Max T.', 'Tyler B.', 'Adam H.', 'Zach P.', 'Jordan C.', 'Eli N.', 'Nate D.'];
const SISTERS = ['Rachel S.', 'Emma K.', 'Sophie L.', 'Jess M.', 'Ava R.', 'Hannah B.', 'Lily G.',
  'Maya F.', 'Olivia T.', 'Sarah W.', 'Abby H.', 'Julia P.', 'Talia C.', 'Noa D.', 'Grace N.'];
const memberWord = (plural = true) => (myChapter().type === 'sorority' ? (plural ? 'sisters' : 'sister') : (plural ? 'brothers' : 'brother'));

const WORKOUT_TYPES = ['Lift', 'Run', 'Tennis', 'Basketball', 'Cardio', 'Other'];

// Edit before launch: confirm each number is current.
const RESOURCES = [
  { name: 'Emergency', detail: 'Police, fire, ambulance', tel: '911' },
  { name: 'UMD Police (UMPD)', detail: 'Campus emergencies', tel: '3014053333' },
  { name: 'NITE Ride', detail: 'Free safe ride on campus', tel: '3013146483' },
  { name: '988 Lifeline', detail: 'Mental health crisis, call or text', tel: '988' },
];

/* ---------- Helpers ---------- */

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 0) => Number(n).toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: d });
const uid = () => Math.random().toString(36).slice(2, 10);

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; }

function startOfWeek(d = new Date()) {
  const x = new Date(d); x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
const dayIndex = () => (new Date().getDay() + 6) % 7; // Monday = 0
const weekFraction = () => (dayIndex() + 1) / 7;
const weekSeed = () => Math.floor(startOfWeek().getTime() / 864e5);
const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();
const inThisWeek = (iso) => new Date(iso) >= startOfWeek();

/* ---------- State ---------- */

function defaultState() {
  return {
    profile: null,
    logs: [],
    safe: { active: false, startedAt: null, checkins: [], waters: [] },
    buddy: { name: '', phone: '' },
    safeHistory: [],
    hideInstall: false,
  };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && typeof s === 'object') return Object.assign(defaultState(), s);
  } catch (e) { /* ignore bad data */ }
  return defaultState();
}
let state = load();
if (!Array.isArray(state.safe.checkins)) { state.safe.checkins = []; delete state.safe.drinks; }
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

let tab = 'home';
let boardMode = 'houses';

/* ---------- Scoring ---------- */

function pointsFor(log) {
  switch (log.type) {
    case 'steps': return log.value / 1000;
    case 'workout': return Math.min(log.value, 120) / 10;
    case 'sleep': return log.value >= 7 ? 3 : log.value >= 6 ? 1 : 0;
    case 'water': return 0.5;
    default: return 0;
  }
}
const weekLogs = () => state.logs.filter((l) => inThisWeek(l.date));
const myWeekPoints = () => weekLogs().reduce((a, l) => a + pointsFor(l), 0);

function todayTotals() {
  const t = { steps: 0, workout: 0, sleep: 0, water: 0 };
  state.logs.filter((l) => isToday(l.date)).forEach((l) => {
    if (l.type === 'sleep') t.sleep = Math.max(t.sleep, l.value);
    else t[l.type] += l.value;
  });
  return t;
}
function weekTotals() {
  const w = weekLogs();
  return {
    steps: w.filter((l) => l.type === 'steps').reduce((a, l) => a + l.value, 0),
    workouts: w.filter((l) => l.type === 'workout').length,
    goodSleep: w.filter((l) => l.type === 'sleep' && l.value >= 7).length,
  };
}

const myChapter = () => CHAPTERS.find((c) => c.id === state.profile?.chapterId) || CHAPTERS[0];

function houseBoard() {
  const f = weekFraction();
  const mine = myWeekPoints();
  return CHAPTERS.map((ch) => {
    const r = mulberry32(hash(ch.id) + weekSeed());
    let avg = (ch.pinned || 55 + r() * 40) * f;
    const participation = ch.pinned ? 94 + Math.round(r() * 4) : Math.round(52 + r() * 40);
    if (ch.id === state.profile?.chapterId) avg = (avg * (ch.members - 1) + mine) / ch.members;
    return { ...ch, avg, participation };
  }).sort((a, b) => b.avg - a.avg);
}
function brotherBoard() {
  const r = mulberry32(hash(myChapter().id) + weekSeed() + 99);
  const f = weekFraction();
  const names = myChapter().type === 'sorority' ? SISTERS : BROTHERS;
  const list = names.map((name) => ({ name, pts: (25 + r() * 90) * f, me: false }));
  list.push({ name: `${state.profile.name} (you)`, pts: myWeekPoints(), me: true });
  return list.sort((a, b) => b.pts - a.pts);
}
// Rank among chapters of the same type (fraternities vs sororities).
const houseRank = () => houseBoard().filter((c) => c.type === myChapter().type).findIndex((c) => c.id === state.profile.chapterId) + 1;
const typeCount = () => CHAPTERS.filter((c) => c.type === myChapter().type).length;
let houseFilter = null; // null = default to the user's own type

/* ---------- Seed a sample week ---------- */

function seedSampleWeek() {
  const r = mulberry32(Date.now() % 100000);
  const start = startOfWeek();
  for (let d = 0; d <= dayIndex(); d++) {
    const day = new Date(start); day.setDate(start.getDate() + d);
    const at = (h) => { const x = new Date(day); x.setHours(h, 0, 0, 0); return x.toISOString(); };
    const today = d === dayIndex();
    state.logs.push({ id: uid(), date: at(8), type: 'sleep', value: Math.round((5.5 + r() * 3) * 2) / 2 });
    if (!today) state.logs.push({ id: uid(), date: at(21), type: 'steps', value: Math.round(5500 + r() * 6500) });
    if (r() > 0.4) state.logs.push({ id: uid(), date: at(16), type: 'workout', value: 30 + Math.round(r() * 6) * 10, sub: WORKOUT_TYPES[Math.floor(r() * 4)] });
    const glasses = today ? 2 : 3 + Math.floor(r() * 5);
    for (let g = 0; g < glasses; g++) state.logs.push({ id: uid(), date: at(9 + g), type: 'water', value: 1 });
  }
}

/* ---------- Icons ---------- */

const ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  compete: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  safe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
  chapter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
};
const TABS = [
  ['home', 'Home'], ['log', 'Log'], ['compete', 'Compete'], ['safe', 'Safe Night'], ['chapter', 'Chapter'],
];

/* ---------- Rendering ---------- */

function render() {
  if (!state.profile) return renderOnboarding();
  $('#app').hidden = false;
  const titles = {
    home: [`Hey, ${esc(state.profile.name)}`, `${esc(myChapter().name)} · week of ${startOfWeek().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`],
    log: ['Log', 'Every entry earns points for your house'],
    compete: ['Compete', 'Ranked by average points per member'],
    safe: ['Safe Night', 'Stick together, get home safe'],
    chapter: ['Chapter', 'Wellness chair view · anonymous data only'],
  };
  const [t, s] = titles[tab];
  $('#topbar').innerHTML = `
    <div><h1>${t}</h1><div class="sub">${s}</div></div>
    <button class="avatar" data-action="settings" aria-label="Settings">${esc(state.profile.name.charAt(0).toUpperCase())}</button>`;
  $('#tabbar').innerHTML = TABS.map(([id, label]) =>
    `<button class="${tab === id ? 'active' : ''}" data-tab="${id}">${ICONS[id]}<span>${label}</span></button>`).join('');
  const views = { home: viewHome, log: viewLog, compete: viewCompete, safe: viewSafe, chapter: viewChapter };
  $('#view').innerHTML = views[tab]();
}

function ring(value, max, size = 120, stroke = 11, color = 'var(--accent)') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, value / max));
  return `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--surface-2)" stroke-width="${stroke}" fill="none"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg>`;
}
const bar = (pct, cls = '') => `<div class="bar ${cls}"><span style="width:${Math.max(2, Math.min(100, pct))}%"></span></div>`;

function installBanner() {
  if (state.hideInstall) return '';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const how = ios
    ? 'Tap the <b>Share</b> button, then <b>Add to Home Screen</b>.'
    : (deferredInstall ? '<button class="chip green" data-action="install">Install app</button>' : 'Open your browser menu and choose <b>Install app</b> or <b>Add to Home Screen</b>.');
  return `<div class="banner"><div><b>Get GreekFitUMD on your phone.</b> ${how}</div><button class="x" data-action="hide-install" aria-label="Dismiss">×</button></div>`;
}

function challenges() {
  const w = weekTotals();
  const t = todayTotals();
  return [
    { name: 'December Step-Off', desc: 'House vs house, steps this week', val: w.steps, goal: 70000, unit: 'steps', cls: '' },
    { name: 'Lift Club', desc: '4 workouts this week', val: w.workouts, goal: 4, unit: 'workouts', cls: 'gold' },
    { name: 'Finals Week Sleep', desc: '5 nights of 7+ hours', val: w.goodSleep, goal: 5, unit: 'nights', cls: 'blue' },
    { name: 'Hydration Station', desc: '8 glasses of water today', val: t.water, goal: 8, unit: 'glasses', cls: 'blue' },
  ];
}

function viewHome() {
  const pts = myWeekPoints();
  const rank = houseRank();
  const t = todayTotals();
  const goal = 80;
  return `
    ${installBanner()}
    <div class="card hero">
      <div class="ring">${ring(pts, goal)}<div class="center"><div><div class="num">${fmt(pts)}</div><div class="lbl">of ${goal} pts</div></div></div></div>
      <div>
        <div class="muted small">House rank this week</div>
        <div class="rank-big">#${rank} <span class="muted small" style="font-weight:500">of ${typeCount()} ${myChapter().type === 'sorority' ? 'sororities' : 'fraternities'}</span></div>
        <div class="small" style="margin-top:8px">${pts >= goal ? 'Weekly goal hit. Absolute machine.' : `${fmt(goal - pts)} pts to your weekly goal`}</div>
      </div>
    </div>

    <div class="section-title">Today</div>
    <div class="stat-grid">
      <div class="stat"><div class="v">${fmt(t.steps)}</div><div class="k">steps</div></div>
      <div class="stat"><div class="v">${fmt(t.workout)}<span class="small muted"> min</span></div><div class="k">workout</div></div>
      <div class="stat"><div class="v">${t.sleep ? fmt(t.sleep, 1) : '-'}<span class="small muted"> hrs</span></div><div class="k">sleep last night</div></div>
      <div class="stat"><div class="v">${fmt(t.water)}<span class="small muted"> / 8</span></div><div class="k">glasses of water</div></div>
    </div>

    <div class="section-title">Active challenges</div>
    ${challenges().map((c) => `
      <div class="card">
        <div class="row"><h3 style="margin:0">${c.name}</h3><span class="chip ${c.val >= c.goal ? 'green' : ''}">${c.val >= c.goal ? 'Done' : `${fmt(Math.min(100, (c.val / c.goal) * 100))}%`}</span></div>
        <div class="small muted">${c.desc} · ${fmt(c.val)} / ${fmt(c.goal)} ${c.unit}</div>
        ${bar((c.val / c.goal) * 100, c.cls)}
      </div>`).join('')}

    <div class="card" style="border-color:rgba(245,196,81,.4)">
      <div class="row"><div><h2>Going out tonight?</h2><div class="small muted">Start Safe Night to check in with your buddy and get home safe.</div></div></div>
      <button class="btn gold" style="margin-top:12px" data-tab="safe">Open Safe Night</button>
    </div>
    <p class="disclaimer">Student class prototype (BMIN305). Leaderboards use demo data. Not affiliated with or endorsed by any chapter, national organization or UMD.</p>`;
}

function viewLog() {
  const recent = [...state.logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  const label = (l) => ({
    steps: `${fmt(l.value)} steps`,
    workout: `${esc(l.sub || 'Workout')} · ${l.value} min`,
    sleep: `Slept ${fmt(l.value, 1)} hrs`,
    water: 'Glass of water',
  }[l.type]);
  const emoji = { steps: '👟', workout: '🏋️', sleep: '😴', water: '💧' };
  return `
    <div class="tiles">
      <button class="tile" data-action="log-workout"><span class="ico">🏋️</span><span class="t">Workout</span><span class="s">1 pt per 10 min</span></button>
      <button class="tile" data-action="log-steps"><span class="ico">👟</span><span class="t">Steps</span><span class="s">1 pt per 1,000</span></button>
      <button class="tile" data-action="log-sleep"><span class="ico">😴</span><span class="t">Sleep</span><span class="s">3 pts for 7+ hrs</span></button>
      <button class="tile" data-action="log-water"><span class="ico">💧</span><span class="t">Water</span><span class="s">Tap to add a glass</span></button>
    </div>
    <div class="section-title">Recent</div>
    <div class="card" style="padding:4px 14px">
      ${recent.length ? `<ul class="list">${recent.map((l) => `
        <li><span style="font-size:22px">${emoji[l.type]}</span>
          <div class="grow"><div class="name">${label(l)}</div><div class="tiny muted">${new Date(l.date).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</div></div>
          <span class="chip green">+${fmt(pointsFor(l), 1)}</span>
          <button class="x" data-action="del-log" data-id="${l.id}" aria-label="Delete">×</button></li>`).join('')}</ul>`
        : '<p class="muted small">Nothing logged yet. Tap a tile above.</p>'}
    </div>`;
}

function viewCompete() {
  const seg = `<div class="seg">
    <button class="${boardMode === 'houses' ? 'on' : ''}" data-board="houses">Houses</button>
    <button class="${boardMode === 'brothers' ? 'on' : ''}" data-board="brothers">My ${myChapter().type === 'sorority' ? 'sisters' : 'brothers'}</button></div>`;
  if (boardMode === 'houses') {
    const filter = houseFilter || myChapter().type;
    const board = houseBoard().filter((c) => filter === 'all' || c.type === filter);
    const pills = `<div class="pills" style="margin-bottom:12px">${[['fraternity', 'Fraternities'], ['sorority', 'Sororities'], ['all', 'All of Greek life']]
      .map(([v, l]) => `<button class="${filter === v ? 'on' : ''}" data-filter="${v}">${l}</button>`).join('')}</div>`;
    return `${seg}${pills}
      <div class="card" style="padding:4px 14px"><ul class="list">${board.map((c, i) => `
        <li class="${c.id === state.profile.chapterId ? 'me' : ''}">
          <span class="pos ${i < 3 ? 'top' : ''}">${i + 1}</span>
          <span class="letters">${c.letters}</span>
          <div class="grow"><div class="name">${esc(c.name)}</div><div class="tiny muted">${c.members} members · ${c.participation}% active</div></div>
          <span class="pts">${fmt(c.avg, 1)}</span></li>`).join('')}</ul></div>
      <p class="small muted" style="margin:0 4px">Average points per member, so big and small houses compete fairly. Resets every Monday.</p>`;
  }
  const board = brotherBoard();
  return `${seg}
    <div class="card" style="padding:4px 14px"><ul class="list">${board.map((b, i) => `
      <li class="${b.me ? 'me' : ''}">
        <span class="pos ${i < 3 ? 'top' : ''}">${i + 1}</span>
        <div class="grow"><div class="name">${esc(b.name)}</div></div>
        <span class="pts">${fmt(b.pts, 1)}</span></li>`).join('')}</ul></div>`;
}

// Safe Night status: based on how long since the last buddy check-in.
function checkinStatus() {
  const s = state.safe;
  const last = s.checkins.length ? s.checkins[s.checkins.length - 1] : s.startedAt;
  const since = Math.round((Date.now() - new Date(last).getTime()) / 6e4);
  const buddy = esc(state.buddy.name || 'your buddy');
  if (since < 45) return { cls: 'green', since, title: 'All good', msg: `Checked in ${since === 0 ? 'just now' : `${since} min ago`}. Stick with your group.` };
  if (since < 75) return { cls: 'yellow', since, title: 'Check-in due', msg: `It has been ${since} min. Send ${buddy} a quick "I'm good".` };
  return { cls: 'red', since, title: 'Overdue check-in', msg: `No check-in for ${since} min. Text ${buddy} and find your people.` };
}

function smsBuddy(message) {
  window.location.href = `sms:${state.buddy.phone.replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(message)}`;
}

function viewSafe() {
  const s = state.safe;
  const resources = `
    <div class="section-title">Get help fast</div>
    <div class="card" style="padding:4px 14px"><ul class="list res">${RESOURCES.map((r) => `
      <li><a href="tel:${r.tel}"><span><div class="name">${r.name}</div><div class="tiny muted">${r.detail}</div></span><span>Call</span></a></li>`).join('')}</ul></div>
    <p class="small muted" style="margin:0 4px">Calling for help for a friend is always the right move.</p>`;
  if (!s.active) {
    const last = state.safeHistory.slice(-1)[0];
    return `
      <div class="card">
        <h2>Start a Safe Night</h2>
        <p class="small muted" style="margin:4px 0 14px">Pick a buddy, check in through the night, stay hydrated, and text your buddy when you head home. Your chapter only ever sees anonymous totals.</p>
        <label class="field"><span>Buddy for tonight</span><input type="text" id="buddy-name" placeholder="Name" value="${esc(state.buddy.name)}"></label>
        <label class="field"><span>Buddy's phone</span><input type="tel" id="buddy-phone" placeholder="(555) 555-5555" value="${esc(state.buddy.phone)}"></label>
        <button class="btn" data-action="safe-start">Start Safe Night</button>
      </div>
      ${last ? `<div class="card"><div class="small muted">Last Safe Night</div><div class="row" style="margin-top:6px"><span>${new Date(last.start).toLocaleDateString(undefined, { weekday: 'long' })} · ${last.checkins ?? 0} check-ins, ${last.waters} waters</span><span class="chip green">Home safe</span></div></div>` : ''}
      ${resources}`;
  }
  const c = checkinStatus();
  const mins = Math.round((Date.now() - new Date(s.startedAt).getTime()) / 6e4);
  const lastWater = s.waters.length ? new Date(s.waters[s.waters.length - 1]) : new Date(s.startedAt);
  const nextWater = Math.max(0, 45 - Math.round((Date.now() - lastWater.getTime()) / 6e4));
  return `
    <div class="pace ${c.cls}">
      <div class="small muted">Out for ${Math.floor(mins / 60)}h ${mins % 60}m · buddy: ${esc(state.buddy.name || 'not set')}</div>
      <div class="big">${c.title}</div>
      <div class="small">${c.msg}</div>
    </div>
    <div class="counter">
      <div class="stat"><div class="v">${s.checkins.length}</div><div class="k">check-ins</div></div>
      <div class="stat"><div class="v">${s.waters.length}</div><div class="k">waters</div></div>
    </div>
    <div class="btn-row">
      <button class="btn secondary" data-action="safe-checkin">I'm good: check in</button>
      <button class="btn" data-action="safe-water">+ Water</button>
    </div>
    <div class="card" style="margin-top:14px">
      <div class="row"><span>Next water reminder</span><span class="chip ${nextWater === 0 ? 'gold' : 'green'}">${nextWater === 0 ? 'Now' : `${nextWater} min`}</span></div>
    </div>
    <button class="btn gold" data-action="safe-home">I'm heading home: text ${esc(state.buddy.name || 'my buddy')}</button>
    <button class="btn secondary" data-action="safe-end">Made it home, end Safe Night</button>
    ${resources}`;
}

function chartBars(values, labels, color, max) {
  const W = 320, H = 130, pad = 20, bw = (W - pad) / values.length;
  const m = max || Math.max(...values) * 1.15;
  return `<svg class="chart" viewBox="0 0 ${W} ${H + 18}">
    ${values.map((v, i) => {
      const h = (v / m) * H;
      const x = pad / 2 + i * bw + 6;
      const last = i === values.length - 1;
      return `<rect x="${x}" y="${H - h}" width="${bw - 12}" height="${h}" rx="5" fill="${color}" opacity="${last ? 1 : 0.45}"/>
        <text x="${x + (bw - 12) / 2}" y="${H - h - 5}" font-size="10" fill="#eef1f8" text-anchor="middle">${v}</text>
        <text x="${x + (bw - 12) / 2}" y="${H + 14}" font-size="10" fill="#94a0bd" text-anchor="middle">${labels[i]}</text>`;
    }).join('')}</svg>`;
}

function viewChapter() {
  const ch = myChapter();
  const r = mulberry32(hash(ch.id) + 4242);
  const weeks = 8;
  // Participation climbs after launch (week 1 = launch), the story for the video.
  const participation = Array.from({ length: weeks }, (_, i) => Math.round(Math.min(92, 34 + i * 6.5 + r() * 8)));
  const safeNights = Array.from({ length: weeks }, (_, i) => Math.round(6 + i * 3.2 + r() * 5));
  safeNights[weeks - 1] += state.safeHistory.filter((h) => inThisWeek(h.start)).length;
  const labels = Array.from({ length: weeks }, (_, i) => (i === weeks - 1 ? 'Now' : `W${i + 1}`));
  const greenRate = Math.round(84 + r() * 10);
  const avgSleep = (6.3 + r() * 0.8).toFixed(1);
  const workouts = (2.4 + r() * 1.2).toFixed(1);
  const active = Math.round((participation[weeks - 1] / 100) * ch.members);
  return `
    <div class="card"><div class="row"><div><h2>${esc(ch.name)}</h2><div class="small muted">${ch.members} members · ${active} active this week</div></div><span class="letters">${ch.letters}</span></div></div>
    <div class="stat-grid">
      <div class="stat"><div class="v">${participation[weeks - 1]}%</div><div class="k">participation</div></div>
      <div class="stat"><div class="v">${avgSleep}<span class="small muted"> hrs</span></div><div class="k">avg sleep</div></div>
      <div class="stat"><div class="v">${workouts}</div><div class="k">workouts / ${memberWord(false)} / wk</div></div>
      <div class="stat"><div class="v">${greenRate}%</div><div class="k">Safe Nights with on-time check-ins</div></div>
    </div>
    <div class="section-title">Weekly participation since launch</div>
    <div class="card">${chartBars(participation, labels, '#6ee7a0', 100)}</div>
    <div class="section-title">Safe Night sessions per week</div>
    <div class="card">${chartBars(safeNights, labels, '#f5c451')}</div>
    <div class="section-title">Projected impact this semester</div>
    <div class="card">
      <div class="row small"><span class="muted">Emergency room visits avoided</span><b>${(ch.members / 100 * 0.9).toFixed(1)}</b></div>
      <div class="row small" style="margin-top:8px"><span class="muted">Estimated medical cost avoided</span><b>$${fmt(ch.members / 100 * 0.9 * 530)}</b></div>
      <div class="row small" style="margin-top:8px"><span class="muted">Added active minutes, chapter-wide</span><b>${fmt(active * 45 * 14)}</b></div>
      <p class="tiny muted" style="margin:10px 0 0">Illustrative estimate from demo data. Individual ${memberWord()}' data is never shown here.</p>
    </div>
    <button class="btn secondary" data-action="export">Send report to nationals</button>`;
}

/* ---------- Onboarding ---------- */

function chapterOptions(selected) {
  return [['fraternity', 'Fraternities'], ['sorority', 'Sororities']].map(([t, label]) =>
    `<optgroup label="${label}">${CHAPTERS.filter((c) => c.type === t)
      .map((c) => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
}

function renderOnboarding() {
  $('#app').hidden = true;
  let el = $('#onboard');
  if (!el) { el = document.createElement('div'); el.id = 'onboard'; document.body.appendChild(el); }
  el.innerHTML = `<div class="onboard">
    <div class="logo"><div>GF<small>UMD</small></div></div>
    <h1>GreekFit<span style="color:#E21833">UMD</span></h1>
    <p class="lead">Wellness challenges for your house. Log workouts, steps, sleep and water, climb the leaderboard, and look out for each other on nights out. For fraternities and sororities.</p>
    <label class="field"><span>First name</span><input type="text" id="ob-name" placeholder="Your name" autocomplete="given-name"></label>
    <label class="field"><span>Your chapter</span><select id="ob-chapter">${chapterOptions()}</select></label>
    <label class="check"><input type="checkbox" id="ob-sample" checked> Load a sample week so the app isn't empty</label>
    <button class="btn" data-action="onboard">Join your house</button>
    <p class="disclaimer">Student class prototype (BMIN305). Leaderboards use demo data. Not affiliated with or endorsed by any chapter, national organization or UMD. Your entries stay on this phone.</p>
  </div>`;
}

/* ---------- Sheets ---------- */

function openSheet(html) {
  $('#sheet').innerHTML = `<div class="grab"></div>${html}`;
  $('#sheet').hidden = false; $('#sheet-backdrop').hidden = false;
  const first = $('#sheet input'); if (first) setTimeout(() => first.focus(), 250);
}
function closeSheet() { $('#sheet').hidden = true; $('#sheet-backdrop').hidden = true; }

let pickedWorkout = 'Lift';
function workoutSheet() {
  openSheet(`<h2>Log a workout</h2>
    <label class="field"><span>Type</span><div class="pills">${WORKOUT_TYPES.map((w) => `<button class="${w === pickedWorkout ? 'on' : ''}" data-action="pick-workout" data-v="${w}">${w}</button>`).join('')}</div></label>
    <label class="field"><span>Minutes</span><input type="number" id="in-val" inputmode="numeric" placeholder="60" min="1" max="300"></label>
    <button class="btn" data-action="save-workout">Save workout</button>`);
}
function numberSheet(type, title, label, placeholder, step = '1') {
  openSheet(`<h2>${title}</h2>
    <label class="field"><span>${label}</span><input type="number" id="in-val" inputmode="decimal" step="${step}" placeholder="${placeholder}"></label>
    <button class="btn" data-action="save-num" data-type="${type}">Save</button>`);
}
function settingsSheet() {
  openSheet(`<h2>Settings</h2>
    <label class="field"><span>First name</span><input type="text" id="set-name" value="${esc(state.profile.name)}"></label>
    <label class="field"><span>Chapter</span><select id="set-chapter">${chapterOptions(state.profile.chapterId)}</select></label>
    <label class="field"><span>Safe Night buddy</span><input type="text" id="set-buddy" value="${esc(state.buddy.name)}" placeholder="Name"></label>
    <label class="field"><span>Buddy's phone</span><input type="tel" id="set-phone" value="${esc(state.buddy.phone)}" placeholder="(555) 555-5555"></label>
    <button class="btn" data-action="save-settings">Save</button>
    <button class="btn danger" data-action="reset">Reset all data</button>`);
}

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.timer); toast.timer = setTimeout(() => { t.hidden = true; }, 2200);
}

function addLog(type, value, sub) {
  const log = { id: uid(), date: new Date().toISOString(), type, value };
  if (sub) log.sub = sub;
  const before = houseRank();
  state.logs.push(log); save();
  const after = houseRank();
  toast(after < before ? `+${fmt(pointsFor(log), 1)} pts · your house moved up to #${after}!` : `+${fmt(pointsFor(log), 1)} pts for ${myChapter().name}`);
}

/* ---------- Events ---------- */

document.addEventListener('click', (e) => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) { tab = tabBtn.dataset.tab; closeSheet(); render(); window.scrollTo(0, 0); return; }
  const boardBtn = e.target.closest('[data-board]');
  if (boardBtn) { boardMode = boardBtn.dataset.board; render(); return; }
  const filterBtn = e.target.closest('[data-filter]');
  if (filterBtn) { houseFilter = filterBtn.dataset.filter; render(); return; }
  if (e.target.id === 'sheet-backdrop') { closeSheet(); return; }
  const a = e.target.closest('[data-action]');
  if (!a) return;
  const act = a.dataset.action;
  const val = () => parseFloat(($('#in-val') || {}).value);

  switch (act) {
    case 'onboard': {
      const name = $('#ob-name').value.trim();
      if (!name) { $('#ob-name').focus(); toast('Add your first name'); return; }
      state.profile = { name, chapterId: $('#ob-chapter').value };
      if ($('#ob-sample').checked) seedSampleWeek();
      save(); $('#onboard').remove(); tab = 'home'; render();
      break;
    }
    case 'settings': settingsSheet(); break;
    case 'save-settings': {
      const name = $('#set-name').value.trim();
      if (name) state.profile.name = name;
      state.profile.chapterId = $('#set-chapter').value;
      state.buddy = { name: $('#set-buddy').value.trim(), phone: $('#set-phone').value.trim() };
      save(); closeSheet(); render(); toast('Saved');
      break;
    }
    case 'reset':
      if (confirm('Delete everything you have logged on this phone?')) {
        localStorage.removeItem(STORE_KEY); state = defaultState(); closeSheet(); render();
      }
      break;
    case 'log-workout': workoutSheet(); break;
    case 'pick-workout': pickedWorkout = a.dataset.v; workoutSheet(); break;
    case 'save-workout': {
      const v = val();
      if (!(v > 0 && v <= 300)) { toast('Enter minutes between 1 and 300'); return; }
      closeSheet(); addLog('workout', Math.round(v), pickedWorkout); render();
      break;
    }
    case 'log-steps': numberSheet('steps', 'Log steps', 'Steps today', '8000'); break;
    case 'log-sleep': numberSheet('sleep', 'Log sleep', 'Hours slept last night', '7.5', '0.5'); break;
    case 'save-num': {
      const type = a.dataset.type, v = val();
      const ok = type === 'steps' ? v > 0 && v <= 60000 : v > 0 && v <= 16;
      if (!ok) { toast(type === 'steps' ? 'Enter up to 60,000 steps' : 'Enter hours between 0 and 16'); return; }
      closeSheet(); addLog(type, type === 'steps' ? Math.round(v) : v); render();
      break;
    }
    case 'log-water': addLog('water', 1); render(); break;
    case 'del-log': state.logs = state.logs.filter((l) => l.id !== a.dataset.id); save(); render(); break;
    case 'safe-start':
      state.buddy = { name: $('#buddy-name').value.trim(), phone: $('#buddy-phone').value.trim() };
      state.safe = { active: true, startedAt: new Date().toISOString(), checkins: [], waters: [] };
      save(); render(); toast('Safe Night started. Have fun, be smart.');
      break;
    case 'safe-checkin':
      state.safe.checkins.push(new Date().toISOString()); save(); render();
      if (state.buddy.phone) smsBuddy("Checking in: I'm good, still out with the group.");
      else toast('Checked in. Add a buddy phone in Settings to text them.');
      break;
    case 'safe-water':
      state.safe.waters.push(new Date().toISOString());
      state.logs.push({ id: uid(), date: new Date().toISOString(), type: 'water', value: 1 });
      save(); render(); toast('+0.5 pts. Hydrated legend.');
      break;
    case 'safe-home': {
      const send = (extra) => {
        const body = encodeURIComponent(`Heading home now, I'll text you when I'm back.${extra}`);
        window.location.href = `sms:${state.buddy.phone.replace(/[^\d+]/g, '')}?&body=${body}`;
      };
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (p) => send(` My location: https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`),
          () => send(''), { timeout: 5000 });
      } else send('');
      break;
    }
    case 'safe-end': {
      state.safeHistory.push({ start: state.safe.startedAt, end: new Date().toISOString(), checkins: state.safe.checkins.length, waters: state.safe.waters.length });
      state.safe = { active: false, startedAt: null, checkins: [], waters: [] };
      save(); render(); toast('Glad you made it home.');
      break;
    }
    case 'export': toast('Anonymous report sent (demo)'); break;
    case 'hide-install': state.hideInstall = true; save(); render(); break;
    case 'install':
      if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; }
      break;
  }
});

let deferredInstall = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; if (state.profile && tab === 'home') render(); });

// Keep Safe Night timers fresh while the screen is open.
setInterval(() => { if (state.profile && tab === 'safe' && state.safe.active && $('#sheet').hidden) render(); }, 30000);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

render();
