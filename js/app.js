/* 코디 컬러북 — 화면 동작 */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('codi.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('codi.' + k, JSON.stringify(v)); } catch { /* 저장 불가 환경 */ } }
};
const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 색 ---------- */
const hex = k => C[k][1];
const nm = k => C[k][0];
const METAL = {
  gold: 'linear-gradient(135deg,#EBD38E,#B48D38 60%,#DCC077)',
  silver: 'linear-gradient(135deg,#F2F4F6,#A3A9AF 60%,#D9DDE0)'
};
const bg = k => METAL[k] || hex(k);
function toLab(h) {
  const n = parseInt(h.slice(1), 16);
  const [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, Y = r * 0.2126 + g * 0.7152 + b * 0.0722, Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const LAB = Object.fromEntries(Object.keys(C).map(k => [k, toLab(hex(k))]));
const L = k => LAB[k][0];
const dE = (a, b) => Math.hypot(LAB[a][0] - LAB[b][0], LAB[a][1] - LAB[b][1], LAB[a][2] - LAB[b][2]);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sw = (k, cls = '') => `<i class="sw ${cls}" style="background:${bg(k)}" title="${nm(k)}"></i>`;
const cn = k => `<span class="cn">${sw(k)}${nm(k)}</span>`;
const pp = (a, b) => `<span class="pp" aria-hidden="true"><i style="background:${bg(a)}"></i><i style="background:${bg(b)}"></i></span>`;
const strip = pairs => `<span class="strip" aria-hidden="true">${pairs.map(([k, w]) => `<i style="flex:${w};background:${bg(k)}"></i>`).join('')}</span>`;

/* ---------- 아이콘 ---------- */
const ICON = {
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-9.2-9.4C1.7 7.6 3.9 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.3 0 5.5 3.1 4.4 6.4-1.6 4.8-9.2 9.4-9.2 9.4z"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>'
};

/* ---------- 옷 그림 ---------- */
const P = {
  pants: 'M43,98 L97,98 L94,200 L75,200 L70,118 L65,200 L46,200 Z',
  crease: 'M55.5,124 L56,196 M84.5,124 L84,196',
  shoeL: 'M45,199 L65,199 L66,207 Q56,211 38,210 Q37,204 45,199 Z',
  shoeR: 'M95,199 L75,199 L74,207 Q84,211 102,210 Q103,204 95,199 Z',
  longL: 'M46,27 L36,31 L30,94 L39,96 L47,56 Z', longR: 'M94,27 L104,31 L110,94 L101,96 L93,56 Z',
  shortL: 'M46,27 L36,31 L32,56 L43,58 L46,46 Z', shortR: 'M94,27 L104,31 L108,56 L97,58 L94,46 Z',
  torso: 'M46,27 L59,23 Q70,31 81,23 L94,27 L96,104 L44,104 Z',
  oSleeveL: 'M45,26 L34,30 L27,98 L38,100 L47,58 Z', oSleeveR: 'M95,26 L106,30 L113,98 L102,100 L93,58 Z',
  jacketL: 'M45,25 L59,21 L66,64 L66,106 L41,106 Z', jacketR: 'M95,25 L81,21 L74,64 L74,106 L99,106 Z',
  coatL: 'M45,25 L59,21 L66,64 L66,150 L38,150 Z', coatR: 'M95,25 L81,21 L74,64 L74,150 L102,150 Z',
  lapels: 'M59,21 L55,40 L66,64 M81,21 L85,40 L74,64'
};
let figSeq = 0;
const piece = (d, fill) => `<path class="g" d="${d}" style="fill:${fill}"/><path class="shade" d="${d}"/>`;
const vis = on => `style="opacity:${on ? 1 : 0}"`;

/* x = { o, tp, tp2, b, sh, coat, short } — 값은 색 키 */
function figureSVG(x, { label = '', cls = 'fig' } = {}) {
  const id = 'pat' + (++figSeq);
  let defs = '', top = hex(x.tp);
  if (x.tp2) {
    defs = `<defs><pattern id="${id}" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="6" fill="${hex(x.tp2)}"/><rect width="8" height="2.4" fill="${hex(x.tp)}"/></pattern></defs>`;
    top = `url(#${id})`;
  }
  const o = x.o ? hex(x.o) : '#000';
  const aria = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
  return `<svg class="${cls}" viewBox="0 0 140 218" ${aria}>${defs}
    <ellipse class="ground" cx="70" cy="211" rx="40" ry="4.5"/>
    <path class="form" d="M63,9 h14 v19 h-14z"/>
    <g data-k="bottom">${piece(P.pants, hex(x.b))}<path class="seam" d="${P.crease}"/></g>
    <g data-k="shoes">${piece(P.shoeL, hex(x.sh))}${piece(P.shoeR, hex(x.sh))}</g>
    <g data-k="top">
      <g data-v="long" ${vis(!x.o && !x.short)}>${piece(P.longL, top)}${piece(P.longR, top)}</g>
      <g data-v="short" ${vis(!x.o && x.short)}>${piece(P.shortL, top)}${piece(P.shortR, top)}</g>
      ${piece(P.torso, top)}
    </g>
    <g data-k="outer" ${vis(!!x.o)}>
      ${piece(P.oSleeveL, o)}${piece(P.oSleeveR, o)}
      <g data-v="jacket" ${vis(!x.coat)}>${piece(P.jacketL, o)}${piece(P.jacketR, o)}</g>
      <g data-v="coat" ${vis(!!x.coat)}>${piece(P.coatL, o)}${piece(P.coatR, o)}</g>
      <path class="seam" d="${P.lapels}"/>
    </g>
  </svg>`;
}
function applyFigure(svg, x) {
  const fill = (k, c) => $$(`[data-k="${k}"] .g`, svg).forEach(p => { p.style.fill = c; });
  const show = (sel, on) => { const el = $(sel, svg); if (el) el.style.opacity = on ? 1 : 0; };
  fill('bottom', hex(x.b)); fill('shoes', hex(x.sh)); fill('top', hex(x.tp));
  if (x.o) fill('outer', hex(x.o));
  show('[data-k="outer"]', !!x.o);
  show('[data-v="jacket"]', !x.coat); show('[data-v="coat"]', !!x.coat);
  show('[data-v="long"]', !x.o && !x.short); show('[data-v="short"]', !x.o && x.short);
  svg.setAttribute('aria-label', figLabel(x));
}
const lookFig = l => ({ o: l.o && l.o[0], tp: l.tp[0], tp2: l.tp[2], b: l.b[0], sh: l.sh[0], coat: !!l.coat, short: !!l.short });
function figLabel(x) {
  const parts = [];
  if (x.o) parts.push(`${nm(x.o)} ${x.coat ? '코트' : '자켓'}`);
  parts.push(`${nm(x.tp)} 상의`, `${nm(x.b)} 하의`, `${nm(x.sh)} 신발`);
  return parts.join(', ');
}

/* ---------- 공통: 토스트 ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- 라우팅 ---------- */
const VIEWS = ['looks', 'build', 'match', 'guide'];
const TITLES = { looks: '추천 코디', build: '조합 만들기', match: '색 궁합', guide: '가이드' };
const scrollPos = {};
let current = null;
function route() {
  const h = location.hash.slice(1);
  const v = VIEWS.includes(h) ? h : 'looks';
  if (v === current) return;
  if (current) scrollPos[current] = scrollY;
  $$('.view').forEach(s => { s.hidden = s.dataset.view !== v; });
  $$('.tab').forEach(t => t.dataset.tab === v ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
  current = v;
  document.title = `${TITLES[v]} · 코디 컬러북`;
  scrollTo(0, scrollPos[v] || 0);
  if (v === 'match') requestAnimationFrame(() => centerPick($(`.pick[data-k="${matchKey}"]`)));
}
function go(v) { if (location.hash !== '#' + v) location.hash = v; else route(); }

/* ---------- 헤더 원단 띠 ---------- */
$('#band').innerHTML = BAND.map((k, i) => `<i style="background:${hex(k)};--i:${i}"></i>`).join('');

/* =========================================================
   코디 탭
   ========================================================= */
const SEASONS = ['봄', '여름', '가을', '겨울'];
const nowSeason = (() => { const m = new Date().getMonth() + 1; return m >= 3 && m <= 5 ? '봄' : m >= 6 && m <= 8 ? '여름' : m >= 9 && m <= 11 ? '가을' : '겨울'; })();
const F = { season: 'all', type: 'all', saved: false };
let favs = new Set(store.get('favs', []));
let mine = store.get('mine', []);
const allLooks = () => [...LOOKS, ...mine];
const findLook = id => allLooks().find(l => l.id === id);
const saveFavs = () => store.set('favs', [...favs]);
const saveMine = () => store.set('mine', mine);

function chip(group, v, text, pressed, extra = '') {
  return `<button type="button" class="chip" data-group="${group}" data-v="${v}" aria-pressed="${pressed}">${extra}${text}</button>`;
}
function renderFilters() {
  const savedN = favs.size + mine.length;
  $('#fSeason').innerHTML =
    chip('saved', 'saved', `저장 <b class="n">${savedN}</b>`, F.saved, `<span class="chip-heart">${ICON.heart}</span>`) +
    '<span class="chip-sep" aria-hidden="true"></span>' +
    chip('season', 'all', '전체', !F.saved && F.season === 'all') +
    SEASONS.map(s => chip('season', s, s, !F.saved && F.season === s, s === nowSeason ? '<span class="now" title="지금 계절"></span>' : '')).join('');
  $('#fType').innerHTML = chip('type', 'all', '모든 유형', F.type === 'all') +
    Object.entries(TYPES).map(([k, t]) => chip('type', k, t, F.type === k)).join('');
  $('#fType').classList.toggle('dim', F.saved);
}
const lvl = n => `<span class="lvl" title="난이도 ${LEVEL[n]}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}<em>${LEVEL[n]}</em></span>`;
function cardHTML(l, i) {
  const sws = [l.o && l.o[0], l.tp[0], l.b[0]].filter(Boolean).map(k => `<i style="background:${hex(k)}"></i>`).join('');
  const faved = favs.has(l.id);
  return `<button type="button" class="card" data-id="${l.id}" style="--i:${i}" aria-label="${esc(l.n)} 자세히 보기">
    <span class="card-stage">
      ${figureSVG(lookFig(l))}
      <span class="card-type">${l.custom ? '내 조합' : TYPES[l.t]}</span>
      ${faved ? `<span class="card-fav" title="저장함">${ICON.heart}</span>` : ''}
    </span>
    <span class="card-body">
      <span class="card-title">${esc(l.n)}</span>
      <span class="card-meta"><span class="sws">${sws}<i class="shoe" style="background:${hex(l.sh[0])}"></i></span>${l.custom ? '' : lvl(l.l)}</span>
    </span>
  </button>`;
}
function renderLooks() {
  let list;
  if (F.saved) list = [...LOOKS.filter(l => favs.has(l.id)), ...mine.slice().reverse()];
  else list = LOOKS.filter(l => (F.season === 'all' || l.s.includes(F.season) || l.s.includes('사계절')) && (F.type === 'all' || l.t === F.type));
  const grid = $('#lookGrid');
  if (!list.length) {
    grid.innerHTML = F.saved
      ? `<div class="empty"><span class="empty-ic">${ICON.heart}</span><b>아직 저장한 코디가 없어요</b><span>코디를 열어 하트를 누르거나, 만들기 탭에서 조합을 저장해 보세요.</span></div>`
      : `<div class="empty"><b>이 조건에 맞는 코디가 없어요</b><span>계절이나 유형을 바꿔 보세요.</span></div>`;
  } else grid.innerHTML = list.map(cardHTML).join('');
  $('#lookCount').textContent = F.saved ? `저장한 코디 ${list.length}벌` : `${list.length}벌`;
}
$('#view-looks').addEventListener('click', e => {
  const c = e.target.closest('.chip');
  if (c) {
    const g = c.dataset.group;
    if (g === 'saved') F.saved = !F.saved;
    else if (g === 'season') { F.season = c.dataset.v; F.saved = false; }
    else if (g === 'type') { F.type = c.dataset.v; F.saved = false; }
    renderFilters(); renderLooks();
    return;
  }
  const card = e.target.closest('.card');
  if (card) openLook(card.dataset.id, card);
});

/* ---------- 상세 시트 ---------- */
const sheet = $('#sheet'), backdrop = $('#backdrop'), sheetBody = $('#sheetBody');
let sheetOpen = false, lastFocus = null, sheetLook = null;
function openSheet(html, focusFrom) {
  sheetBody.innerHTML = html;
  sheetBody.scrollTop = 0;
  lastFocus = focusFrom || document.activeElement;
  if (!sheetOpen) {
    sheetOpen = true;
    sheet.hidden = false; backdrop.hidden = false;
    sheet.style.transform = '';
    void sheet.offsetWidth;
    sheet.classList.add('show'); backdrop.classList.add('show');
    document.documentElement.classList.add('locked');
    history.pushState({ sheet: 1 }, '');
  }
  setTimeout(() => $('#sheetClose').focus({ preventScroll: true }), 60);
}
function closeSheet(fromPop) {
  if (!sheetOpen) return;
  sheetOpen = false; sheetLook = null;
  sheet.classList.remove('show'); backdrop.classList.remove('show');
  sheet.style.transform = '';
  document.documentElement.classList.remove('locked');
  const done = () => { if (!sheetOpen) { sheet.hidden = true; backdrop.hidden = true; } };
  if (motionOK()) setTimeout(done, 420); else done();
  if (!fromPop && history.state && history.state.sheet) history.back();
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}
addEventListener('popstate', () => { if (sheetOpen) closeSheet(true); });
backdrop.addEventListener('click', () => closeSheet());
$('#sheetClose').addEventListener('click', () => closeSheet());
addEventListener('keydown', e => {
  if (!sheetOpen) return;
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Tab') {
    const f = $$('button, a[href], input', sheet).filter(el => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
/* 아래로 끌어 닫기 */
(() => {
  let y0 = null, dy = 0, t0 = 0;
  const start = e => {
    if (!sheetOpen || matchMedia('(min-width: 700px)').matches) return;
    if (e.target.closest('button')) return;
    if (!e.target.closest('.sheet-grab') && sheetBody.scrollTop > 0) return;
    y0 = e.clientY; dy = 0; t0 = performance.now();
    sheet.classList.add('dragging');
  };
  const move = e => {
    if (y0 == null) return;
    dy = Math.max(0, e.clientY - y0);
    if (dy > 4) sheet.style.transform = `translateY(${dy}px)`;
  };
  const end = () => {
    if (y0 == null) return;
    const v = dy / Math.max(1, performance.now() - t0);
    sheet.classList.remove('dragging');
    y0 = null;
    if (dy > 110 || (dy > 30 && v > 0.6)) closeSheet(); else sheet.style.transform = '';
  };
  sheet.addEventListener('pointerdown', e => { if (e.target.closest('.sheet-grab, .sheet-stage')) start(e); });
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
})();

function layerRows(l) {
  const row = (k, label, val, cls = '', swHTML) =>
    `<li class="${cls}">${swHTML || sw(k)}<span class="lk">${label}</span><span class="lv">${esc(val)}</span><span class="hx">${METAL[k] ? '' : hex(k)}</span></li>`;
  let r = '';
  if (l.o) r += row(l.o[0], '아우터', `${nm(l.o[0])} ${l.o[1]}`);
  const topSw = l.tp[2] ? `<i class="sw" style="background:repeating-linear-gradient(0deg,${hex(l.tp[0])} 0 3px,${hex(l.tp[2])} 3px 6px)"></i>` : null;
  r += row(l.tp[0], '상의', `${nm(l.tp[0])} ${l.tp[1]}`, '', topSw);
  r += row(l.b[0], '하의', `${nm(l.b[0])} ${l.b[1]}`);
  r += `<li class="divider"><span>부가</span></li>`;
  r += row(l.sh[0], '신발', `${nm(l.sh[0])} ${l.sh[1]}`, 'sub');
  (l.a || []).forEach((a, i) => { r += row(a[0], i === 0 ? '액세서리' : '', `${nm(a[0])} ${a[1]}`, 'sub'); });
  return r;
}
function openLook(id, from) {
  const l = findLook(id);
  if (!l) return;
  sheetLook = l;
  const fav = favs.has(l.id);
  const tags = l.custom
    ? `<span class="tag">내 조합</span>`
    : `<span class="tag">${TYPES[l.t]}</span><span class="tag line">${l.s.join(' · ')}</span>${lvl(l.l)}`;
  let extra = '';
  if (l.custom) {
    const res = evaluate(fromLook(l));
    extra = `<div class="mini-checks"><p class="eyebrow">조합 체크</p><ul class="checks">${res.checks.map(checkHTML).join('')}</ul></div>`;
  }
  openSheet(`
    <div class="sheet-stage">${figureSVG(lookFig(l), { cls: 'fig dress', label: figLabel(lookFig(l)) })}</div>
    <div class="sheet-head">
      <h2 id="sheetTitle">${esc(l.n)}</h2>
      ${l.custom ? '' : `<button type="button" class="icon-btn fav" data-act="fav" aria-pressed="${fav}" aria-label="${fav ? '저장 취소' : '저장'}">${ICON.heart}</button>`}
    </div>
    <div class="tags">${tags}</div>
    <ul class="layers">${layerRows(l)}</ul>
    ${l.tip ? `<p class="tip"><b>포인트</b>${esc(l.tip)}</p>` : ''}
    ${extra}
    <div class="sheet-actions">
      <button type="button" class="btn primary" data-act="tobuild">만들기에서 바꿔 보기 ${ICON.arrow}</button>
      ${l.custom ? '<button type="button" class="btn ghost danger" data-act="delete">이 조합 삭제</button>' : ''}
    </div>`, from);
}
sheetBody.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || !sheetLook) return;
  const l = sheetLook;
  if (b.dataset.act === 'fav') {
    const on = !favs.has(l.id);
    on ? favs.add(l.id) : favs.delete(l.id);
    saveFavs();
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', on ? '저장 취소' : '저장');
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    toast(on ? '저장했어요. 코디 탭의 ‘저장’에서 모아 볼 수 있어요.' : '저장을 취소했어요.');
    renderFilters(); renderLooks();
  } else if (b.dataset.act === 'tobuild') {
    loadBuild(fromLook(l));
    closeSheet();
    setTimeout(() => go('build'), motionOK() ? 120 : 0);
  } else if (b.dataset.act === 'delete') {
    mine = mine.filter(m => m.id !== l.id);
    saveMine();
    closeSheet();
    renderFilters(); renderLooks();
    toast('조합을 삭제했어요.');
  }
});

/* ---------- 설치 안내 ---------- */
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function renderInstall() {
  const box = $('#install');
  if (standalone() || store.get('installDismissed', false)) { box.hidden = true; return; }
  const how = installEvt
    ? '버튼 한 번이면 홈 화면에 앱으로 추가돼요.'
    : isIOS
      ? 'Safari 아래쪽 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>를 누르세요.'
      : '브라우저 메뉴(⋮)에서 <b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 누르세요.';
  box.innerHTML = `<span class="install-ic" aria-hidden="true"><img src="icons/icon-192.png" alt="" width="40" height="40"></span>
    <span class="install-tx"><b>홈 화면에 추가하기</b><span>${how}</span></span>
    ${installEvt ? '<button type="button" class="btn small primary" data-act="install">추가</button>' : ''}
    <button type="button" class="icon-btn small" data-act="dismiss" aria-label="안내 닫기">${ICON.close}</button>`;
  box.hidden = false;
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
addEventListener('appinstalled', () => { installEvt = null; store.set('installDismissed', true); renderInstall(); toast('홈 화면에 추가했어요.'); });
$('#install').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  if (b.dataset.act === 'install' && installEvt) {
    installEvt.prompt();
    try { await installEvt.userChoice; } catch { /* 무시 */ }
    installEvt = null; renderInstall();
  } else if (b.dataset.act === 'dismiss') {
    store.set('installDismissed', true);
    $('#install').hidden = true;
  }
});

/* =========================================================
   만들기 탭
   ========================================================= */
const fromLook = l => ({ outer: l.o ? l.o[0] : null, len: l.coat ? 'coat' : 'jacket', top: l.tp[0], sleeve: l.short ? 'short' : 'long', bottom: l.b[0], shoes: l.sh[0] });
let B = store.get('build', null);
if (!B || !C[B.top] || !C[B.bottom] || !C[B.shoes] || (B.outer && !C[B.outer])) B = fromLook(LOOKS[0]);
let layer = 'top';
let lastOuter = B.outer || 'navy';
const LAYERS = [['outer', '아우터'], ['top', '상의'], ['bottom', '하의'], ['shoes', '신발']];
const bFig = (s = B) => ({ o: s.outer, tp: s.top, b: s.bottom, sh: s.shoes, coat: s.len === 'coat', short: s.sleeve === 'short' });

function evaluate(s) {
  const checks = [];
  const add = (id, level, html) => checks.push({ id, level, html });
  const clothes = [['아우터', s.outer], ['상의', s.top], ['하의', s.bottom]].filter(([, k]) => k);
  const keys = clothes.map(([, k]) => k);
  const uniq = [...new Set(keys)];

  // 1. 색 개수
  const count = uniq.reduce((a, k) => a + (HALF.has(k) ? 0.5 : 1), 0);
  const cntTx = Number.isInteger(count) ? count : count.toFixed(1);
  if (count <= 3) add('count', 'good', `옷 색이 <b>${cntTx}개</b>예요. 3개 이내라 정돈돼 보여요.`);
  else add('count', 'warn', `옷 색이 <b>${cntTx}개</b>예요. 하나를 무채색이나 데님으로 바꾸면 덜 산만해요.`);

  // 2. 쨍한 색과 톤
  const all = [...uniq, s.shoes];
  const vivid = [...new Set(all.filter(k => VIVID.has(k)))];
  const pastel = [...new Set(all.filter(k => PASTEL.has(k)))];
  if (vivid.length > 1) add('vivid', 'warn', `쨍한 색이 ${vivid.map(nm).join('·')} 두 가지예요. 원색은 하나만 남기는 게 안전해요.`);
  else if (vivid.length && pastel.length) add('vivid', 'warn', `쨍한 ${nm(vivid[0])}과 파스텔 ${nm(pastel[0])}이 섞였어요. 톤이 달라 한쪽이 바래 보일 수 있어요.`);

  // 3. 색 궁합
  const pairs = [];
  for (let i = 0; i < clothes.length; i++) for (let j = i + 1; j < clothes.length; j++) pairs.push([clothes[i], clothes[j]]);
  const seen = new Set();
  let pairWarn = false;
  for (const [[la, a], [lb, b]] of pairs) {
    const key = [a, b].sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    const fa = FINDER.find(f => f.k === a), fb = FINDER.find(f => f.k === b);
    const bad = (fa && fa.bad.find(([x]) => x === b)) || (fb && fb.bad.find(([x]) => x === a));
    if (bad) { add('pair-' + key, 'warn', `<b>${la} ${nm(a)} + ${lb} ${nm(b)}</b> · ${bad[1]}`); pairWarn = true; continue; }
    if (a !== b && !(HALF.has(a) && HALF.has(b)) && dE(a, b) < 11) {
      add('pair-' + key, 'warn', `<b>${nm(a)}</b>과 <b>${nm(b)}</b>은 비슷하지만 다른 색이라 애매해 보일 수 있어요. 밝기 차이를 더 크게 두세요.`);
      pairWarn = true; continue;
    }
    const best = (fa && fa.best.includes(b)) || (fb && fb.best.includes(a));
    if (best) add('pair-' + key, 'good', `<b>${nm(a)} + ${nm(b)}</b>은 대표적인 좋은 궁합이에요.`);
  }
  // 계열 판단: 톤온톤 / 무채색
  const fams = new Set(uniq.map(k => FAMILY[k]));
  const Ls = uniq.map(L);
  const spread = Math.max(...Ls) - Math.min(...Ls);
  if (!pairWarn && uniq.length >= 2 && fams.size === 1) {
    const f = [...fams][0];
    if (f === 'achro') add('family', 'good', '무채색끼리라 실패가 적은 조합이에요.');
    else if (spread >= 15) add('family', 'good', `${FAMILY_NAME[f] || '같은'} 계열을 밝기 차이로 쌓은 톤온톤이에요.`);
  } else if (uniq.length === 1) {
    add('family', 'info', HALF.has(uniq[0]) && uniq[0] !== 'indigo' && uniq[0] !== 'ldenim'
      ? `전부 ${nm(uniq[0])}이에요. 가죽·니트처럼 소재를 섞으면 덜 밋밋해요.`
      : `위아래가 같은 ${nm(uniq[0])}이에요. 같은 원단 셋업이 아니면 소재 차이가 어색할 수 있어요.`);
  }

  // 4. 밝기 배치
  const upper = s.outer || s.top;
  const d = L(upper) - L(s.bottom);
  if (d >= 15) add('light', 'good', '밝은 위 + 어두운 아래. 가장 안정적인 배치예요.');
  else if (d <= -15) add('light', 'info', '어두운 위 + 밝은 아래. 경쾌하고 시선이 아래로 가요.');
  else add('light', 'info', '위아래 밝기가 비슷해요. 길고 슬림해 보이는 원톤 느낌이에요.');

  // 5. 신발 (부가)
  const sh = s.shoes;
  if (sh === s.bottom) add('shoes', 'good', `신발이 하의와 같은 ${nm(sh)}이라 다리가 길어 보여요.`);
  else if (sh === s.top || sh === s.outer) add('shoes', 'good', `신발이 ${sh === s.outer ? '아우터' : '상의'} 색과 이어져요. 위아래가 묶이는 샌드위치 배색이에요.`);
  else if (['white', 'black', 'brown', 'dbrown', 'tan'].includes(sh)) add('shoes', 'good', `${nm(sh)} 신발은 거의 모든 옷에 붙는 기본 색이에요.`);
  else if (HALF.has(sh) || FAMILY[sh] === 'earth') add('shoes', 'good', `${nm(sh)} 신발은 무난한 중립색이에요.`);
  else if (keys.every(k => HALF.has(k))) add('shoes', 'good', `옷을 무채색으로 비워서 ${nm(sh)} 신발이 포인트가 돼요.`);
  else add('shoes', 'warn', `${nm(sh)} 신발이 옷 색과 이어지지 않아요. 화이트·블랙·브라운을 고려해 보세요.`);

  // 6. 액세서리 (부가)
  const warm = keys.filter(k => WARM.has(k)).length, cool = keys.filter(k => COOL.has(k)).length;
  const metal = warm > cool ? '골드' : cool > warm ? '실버' : null;
  const leather = ['brown', 'dbrown', 'tan', 'camel'].includes(sh) ? '브라운' : sh === 'black' ? '블랙' : null;
  add('acc', 'info', `${metal ? `금속은 <b>${metal}</b>가 잘 맞아요.` : '금속은 골드든 실버든 하나로 통일하세요.'}${leather ? ` 벨트는 신발과 같은 <b>${leather}</b>로.` : ''}`);

  const warns = checks.filter(c => c.level === 'warn').length;
  const verdict = warns === 0
    ? { level: 'good', title: '잘 어울리는 조합', sub: '확인할 점이 없어요.' }
    : { level: 'warn', title: `확인할 점 ${warns}개`, sub: warns === 1 ? '하나만 손보면 좋아져요.' : '아래 항목을 하나씩 손봐 보세요.' };
  return { checks, verdict };
}
const MARK = { good: '✓', warn: '!', info: 'i' };
const checkHTML = c => `<li class="check ${c.level}" data-id="${c.id}"><span class="ic" aria-hidden="true">${MARK[c.level]}</span><span>${c.html}</span></li>`;

let liveSvg = null;
let prevChecks = {};
function buildStage() {
  $('#buildFig').innerHTML = figureSVG(bFig(), { cls: 'fig live dress', label: figLabel(bFig()) });
  liveSvg = $('#buildFig svg');
}
function renderSeg() {
  $('#seg').innerHTML = LAYERS.map(([k, t]) => {
    const c = B[k];
    return `<button type="button" role="tab" aria-selected="${layer === k}" data-layer="${k}" id="seg-${k}" aria-controls="palette">
      <i class="dot ${c ? '' : 'none'}" style="${c ? `background:${hex(c)}` : ''}"></i><span>${t}</span></button>`;
  }).join('');
}
function renderOpts() {
  const box = $('#opts');
  let html = '';
  if (layer === 'outer') {
    const v = B.outer ? B.len : 'none';
    html = [['none', '없음'], ['jacket', '자켓'], ['coat', '코트']].map(([k, t]) =>
      `<button type="button" class="opt" data-opt="outer" data-v="${k}" aria-pressed="${v === k}">${t}</button>`).join('');
  } else if (layer === 'top') {
    html = [['long', '긴팔'], ['short', '반팔']].map(([k, t]) =>
      `<button type="button" class="opt" data-opt="sleeve" data-v="${k}" aria-pressed="${B.sleeve === k}">${t}</button>`).join('');
    if (B.outer) html += '<span class="opt-note">아우터를 입으면 소매는 가려져요</span>';
  }
  box.innerHTML = html;
  box.hidden = !html;
}
function renderPalette() {
  const cur = B[layer];
  $('#palette').setAttribute('aria-labelledby', 'seg-' + layer);
  $('#palette').innerHTML = PALETTE.map(([g, ks]) => `
    <div class="pal-group"><p class="pal-label">${g}</p>
      <div class="pal">${ks.map(k => `<button type="button" class="pcolor" role="radio" aria-checked="${cur === k}" data-k="${k}"><i style="background:${hex(k)}"></i><span>${nm(k)}</span></button>`).join('')}</div>
    </div>`).join('');
}
function renderChecks() {
  const { checks, verdict } = evaluate(B);
  const pill = $('#verdictPill');
  pill.className = 'verdict-pill ' + verdict.level;
  pill.innerHTML = `<span class="ic" aria-hidden="true">${MARK[verdict.level]}</span>${verdict.title}`;
  $('#verdictTitle').textContent = verdict.title;
  $('#verdictSub').textContent = verdict.sub;
  $('#verdict').dataset.level = verdict.level;
  $('#checks').innerHTML = checks.map(checkHTML).join('');
  const next = {};
  checks.forEach(c => {
    next[c.id] = c.html;
    if (Object.keys(prevChecks).length && prevChecks[c.id] !== c.html) $(`#checks [data-id="${c.id}"]`).classList.add('flash');
  });
  prevChecks = next;
}
function updateBuild() {
  $('#lookText').hidden = true;
  store.set('build', B);
  if (liveSvg) applyFigure(liveSvg, bFig());
  renderSeg(); renderOpts(); renderChecks();
}
function loadBuild(s) {
  B = { ...s };
  if (B.outer) lastOuter = B.outer;
  if (!B.outer && layer === 'outer') layer = 'top';
  updateBuild(); renderPalette();
}
$('#seg').addEventListener('click', e => {
  const b = e.target.closest('[data-layer]');
  if (!b) return;
  layer = b.dataset.layer;
  renderSeg(); renderOpts(); renderPalette();
});
$('#seg').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const i = LAYERS.findIndex(([k]) => k === layer);
  layer = LAYERS[(i + (e.key === 'ArrowRight' ? 1 : LAYERS.length - 1)) % LAYERS.length][0];
  renderSeg(); renderOpts(); renderPalette();
  $(`#seg-${layer}`).focus();
});
$('#opts').addEventListener('click', e => {
  const b = e.target.closest('.opt');
  if (!b) return;
  if (b.dataset.opt === 'outer') {
    if (b.dataset.v === 'none') { if (B.outer) lastOuter = B.outer; B.outer = null; }
    else { B.outer = B.outer || lastOuter; B.len = b.dataset.v; }
  } else B.sleeve = b.dataset.v;
  updateBuild(); renderPalette();
});
$('#palette').addEventListener('click', e => {
  const b = e.target.closest('.pcolor');
  if (!b) return;
  B[layer] = b.dataset.k;
  if (layer === 'outer') lastOuter = b.dataset.k;
  $$('.pcolor', $('#palette')).forEach(p => p.setAttribute('aria-checked', p === b));
  updateBuild();
});
$('#verdictPill').addEventListener('click', () => {
  const stage = $('.build-stage');
  const stuck = innerWidth < 900;
  const off = stuck ? stage.offsetHeight + parseFloat(getComputedStyle(stage).top) + 12 : 90;
  scrollTo({ top: $('#verdict').getBoundingClientRect().top + scrollY - off, behavior: motionOK() ? 'smooth' : 'auto' });
});
let lastRandom = null;
$('#btnShuffle').addEventListener('click', () => {
  let l;
  do { l = LOOKS[Math.floor(Math.random() * LOOKS.length)]; } while (LOOKS.length > 1 && l.id === lastRandom);
  lastRandom = l.id;
  loadBuild(fromLook(l));
  toast(`‘${l.n}’ 조합을 입혀 봤어요.`);
});
$('#shareLook').addEventListener('click', async () => {
  const text = ['코디 컬러북 · 오늘의 조합',
    B.outer && `${B.len === 'coat' ? '코트' : '자켓'} · ${nm(B.outer)}`,
    `${B.sleeve === 'short' ? '반팔 ' : ''}상의 · ${nm(B.top)}`,
    `하의 · ${nm(B.bottom)}`, `신발 · ${nm(B.shoes)}`].filter(Boolean).join('\n');
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('조합을 복사했어요.');
  } catch {
    const box = $('#lookText');
    box.value = text;
    box.hidden = false;
    box.select();
    toast('선택한 내용을 복사해 주세요.');
  }
});

$('#btnSave').addEventListener('click', () => {
  const nums = mine.map(m => +(m.n.match(/\d+$/) || [0])[0]);
  const n = (nums.length ? Math.max(...nums) : 0) + 1;
  mine.push({
    id: 'my-' + Date.now().toString(36), custom: true, n: `내 조합 ${n}`,
    o: B.outer ? [B.outer, B.len === 'coat' ? '코트' : '자켓'] : null,
    tp: [B.top, B.sleeve === 'short' ? '반팔 상의' : '상의'], b: [B.bottom, '하의'], sh: [B.shoes, '신발'],
    a: [], coat: B.len === 'coat' ? 1 : 0, short: B.sleeve === 'short' ? 1 : 0
  });
  saveMine(); renderFilters(); renderLooks();
  toast(`‘내 조합 ${n}’을 저장했어요. 코디 탭의 ‘저장’에서 볼 수 있어요.`);
});

/* =========================================================
   색 궁합 탭
   ========================================================= */
const label = f => f.label || nm(f.k);
let matchKey = store.get('match', 'navy');
if (!FINDER.some(f => f.k === matchKey)) matchKey = 'navy';
$('#picker').innerHTML = FINDER.map(f =>
  `<button type="button" class="pick" role="radio" aria-checked="false" tabindex="-1" data-k="${f.k}"><i style="background:${hex(f.k)}"></i><span>${label(f)}</span></button>`).join('');
function renderMatch(animate) {
  const f = FINDER.find(x => x.k === matchKey);
  $$('.pick').forEach(b => { const on = b.dataset.k === matchKey; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  const d = $('#matchDetail');
  d.innerHTML = `
    <div class="m-head">${sw(f.k, 'xl')}<div><p class="eyebrow">기준 색</p><h2>${label(f)}</h2><span class="hx">${hex(f.k)}</span></div></div>
    <p class="m-note">${f.note}</p>
    <div class="m-sec"><h3><span class="dot good"></span>가장 잘 어울림</h3>
      <div class="pairs">${f.best.map(p => `<button type="button" class="pair" data-pair="${p}" aria-label="${label(f)}와 ${nm(p)} 입혀 보기">${pp(f.k, p)}<span>${nm(p)}</span></button>`).join('')}</div>
      <p class="m-hint">색 쌍을 누르면 만들기 탭에서 입혀 볼 수 있어요.</p></div>
    <div class="m-sec"><h3><span class="dot mid"></span>무난하게 어울림</h3><div class="chips-inline">${f.good.map(cn).join('')}</div></div>
    <div class="m-sec"><h3><span class="dot warn"></span>조심할 조합</h3>
      <ul class="bad">${f.bad.map(([p, why]) => `<li>${pp(f.k, p)}<span><b>${nm(p)}</b> · ${why}</span></li>`).join('')}</ul></div>
    <div class="m-sec"><h3><span class="dot muted"></span>추천 신발 색 <em class="sub-tag">부가</em></h3><div class="chips-inline">${f.shoes.map(cn).join('')}</div></div>`;
  if (animate && motionOK()) { d.classList.remove('swap'); void d.offsetWidth; d.classList.add('swap'); }
}
$('#picker').addEventListener('click', e => {
  const b = e.target.closest('.pick');
  if (!b) return;
  matchKey = b.dataset.k; store.set('match', matchKey); renderMatch(true);
  centerPick(b);
});
function centerPick(b) {
  const strip = $('#picker');
  if (getComputedStyle(strip).display !== 'flex') return;
  strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: motionOK() ? 'smooth' : 'auto' });
}
$('#picker').addEventListener('keydown', e => {
  const k = { ArrowRight: 1, ArrowDown: 4, ArrowLeft: -1, ArrowUp: -4 }[e.key];
  if (!k) return;
  e.preventDefault();
  const i = FINDER.findIndex(f => f.k === matchKey);
  matchKey = FINDER[(i + k + FINDER.length) % FINDER.length].k;
  store.set('match', matchKey); renderMatch(true);
  const nb = $(`.pick[data-k="${matchKey}"]`); nb.focus({ preventScroll: true }); centerPick(nb);
});
$('#matchDetail').addEventListener('click', e => {
  const b = e.target.closest('[data-pair]');
  if (!b) return;
  const f = FINDER.find(x => x.k === matchKey);
  let a = f.k, p = b.dataset.pair;
  // 데님은 아래로, 그 외에는 밝은 색을 위로
  const denim = k => k === 'indigo' || k === 'ldenim';
  let top, bottom;
  if (denim(a) !== denim(p)) { bottom = denim(a) ? a : p; top = denim(a) ? p : a; }
  else { top = L(a) >= L(p) ? a : p; bottom = top === a ? p : a; }
  loadBuild({ ...B, outer: null, top, bottom, shoes: f.shoes[0] });
  go('build');
  toast(`${nm(top)} 상의 + ${nm(bottom)} 하의를 입혀 봤어요.`);
});

/* =========================================================
   가이드 탭
   ========================================================= */
function miniFig(tp, b, sh) { return figureSVG({ tp, b, sh }); }
function renderGuide() {
  $('#g-rules').innerHTML = `
    <article class="panel rule">
      <h3>옷 색은 3개까지</h3>
      <p>아우터·상의·하의를 합쳐 3가지 색이면 충분하다. 흰색·검정·회색·데님은 어디에나 섞이니 반 개로 센다. 신발과 액세서리는 새 색을 더하지 말고 이미 쓴 색이나 무채색으로 맞춘다.</p>
      <div class="vs"><span class="vs-l good">정돈됨</span>${strip([['navy', 45], ['white', 30], ['beige', 25]])}<span class="vs-l bad">산만함</span>${strip([['red', 20], ['cobalt', 20], ['mustard', 20], ['forest', 20], ['pink', 20]])}</div>
    </article>
    <article class="panel rule">
      <h3>60 : 30 : 10</h3>
      <p>가장 넓은 베이스색, 그다음 서브색, 마지막으로 작은 포인트색. 포인트는 신발·가방·이너처럼 작은 면적에 둔다.</p>
      ${strip([['navy', 60], ['white', 30], ['brown', 10]])}
      <ul class="ratio"><li>${sw('navy')}<b>60</b>베이스: 아우터·하의</li><li>${sw('white')}<b>30</b>서브: 상의</li><li>${sw('brown')}<b>10</b>포인트: 신발·벨트·가방</li></ul>
    </article>
    <article class="panel rule wide">
      <h3>위아래 밝기 배치</h3>
      <p>색보다 먼저 보이는 건 밝기 차이다. 위아래 중 어디를 밝게 두느냐에 따라 인상이 달라진다.</p>
      <div class="demos">
        <div class="demo">${miniFig('sky', 'navy', 'brown')}<b>밝은 위 + 어두운 아래</b><span>가장 안정적인 기본형</span></div>
        <div class="demo">${miniFig('navy', 'beige', 'white')}<b>어두운 위 + 밝은 아래</b><span>경쾌함, 시선이 아래로</span></div>
        <div class="demo">${miniFig('oatmeal', 'beige', 'tan')}<b>비슷한 밝기</b><span>길고 슬림해 보임</span></div>
      </div>
    </article>
    <article class="panel rule">
      <h3>톤을 맞춘다</h3>
      <p>선명함과 밝기가 비슷한 색끼리는 색이 달라도 어울린다. 쨍한 색과 흐린 색을 섞으면 한쪽이 바래 보인다.</p>
      <div class="vs"><span class="vs-l good">같은 톤</span>${strip([['sky', 34], ['pink', 33], ['lavender', 33]])}<span class="vs-l bad">섞인 톤</span>${strip([['red', 34], ['mint', 33], ['mustard', 33]])}</div>
    </article>
    <article class="panel rule">
      <h3>얼굴 가까이엔 맞는 색</h3>
      <p>상의와 아우터는 얼굴 바로 아래라 피부톤 영향이 크다. 하의와 신발은 자유롭게 골라도 된다. 잘 모르겠으면 상의는 흰색·네이비·그레이부터.</p>
      <div class="tone-rows"><span>웜톤에 잘 받는</span><div class="chips-inline">${['cream', 'camel', 'olive', 'mustard', 'brown'].map(cn).join('')}</div>
      <span>쿨톤에 잘 받는</span><div class="chips-inline">${['white', 'navy', 'gray', 'lavender', 'burgundy'].map(cn).join('')}</div></div>
    </article>`;
  $('#g-formulas').innerHTML = FORMULAS.map(f => `
    <article class="panel formula">
      <span class="f-type">${TYPES[f.t]}</span>
      <h3>${f.name}</h3>
      ${strip(f.strip)}
      <p>${f.d}</p>
      <button type="button" class="link" data-goto="${f.t}">이 유형의 코디 보기 ${ICON.arrow}</button>
    </article>`).join('');
  $('#g-shoes').innerHTML = `
    <div class="demos">
      <div class="demo">${miniFig('white', 'black', 'black')}<b>하의와 연결</b><span>다리가 길어 보임</span></div>
      <div class="demo">${miniFig('white', 'black', 'white')}<b>상의와 연결</b><span>샌드위치 배색</span></div>
      <div class="demo">${miniFig('sky', 'beige', 'brown')}<b>브라운 연결</b><span>뉴트럴 옷에 무난</span></div>
    </div>
    <ol class="rules">
      <li><b>하의 색과 이으면</b> 다리가 길어 보인다. 블랙 슬랙스 + 블랙 구두처럼.</li>
      <li><b>상의 색과 맞추면</b> 위아래가 이어져 정돈된다. 흰 티 + 검은 바지 + 흰 스니커즈가 대표적이다.</li>
      <li><b>애매하면 화이트·블랙·브라운</b> 중 하나. 이 셋은 거의 모든 코디에 붙는다.</li>
      <li><b>컬러 신발을 신는 날엔</b> 옷을 무채색으로 비운다. 같은 색을 가방이나 양말에 한 번 더 넣으면 더 자연스럽다.</li>
      <li><b>양말</b>은 바지 색에 맞추면 다리가 이어지고, 신발 색에 맞추면 발끝이 정돈된다. 흰 양말은 스니커즈와만.</li>
    </ol>
    <div class="shoe-list">${SHOE_GUIDE.map(([k, name, pants, mood]) => `
      <div class="shoe-row">
        <span class="shoe-name">${sw(k, 'lg')}<b>${name}</b></span>
        <span class="shoe-mood">${mood}</span>
        <div class="chips-inline">${pants.map(cn).join('')}</div>
      </div>`).join('')}</div>`;
  $('#g-acc').innerHTML = `
    <div class="metals">
      <article class="panel metal"><span class="disc gold" aria-hidden="true"></span><div><h3>골드</h3><p>따뜻한 색 옷과</p></div><div class="chips-inline">${['camel', 'beige', 'brown', 'olive', 'cream', 'mustard'].map(cn).join('')}</div></article>
      <article class="panel metal"><span class="disc silver" aria-hidden="true"></span><div><h3>실버</h3><p>차가운 색 옷과</p></div><div class="chips-inline">${['black', 'gray', 'navy', 'white', 'sky', 'lavender'].map(cn).join('')}</div></article>
    </div>
    <ol class="rules">
      <li><b>금속은 한 가지로.</b> 골드 시계에 실버 반지처럼 섞이면 산만해 보인다.</li>
      <li><b>가죽 소품은 신발 색에 맞춘다.</b> 벨트 = 신발이 기본이고, 가방과 시계줄까지 같은 계열이면 가장 정돈돼 보인다.</li>
      <li><b>포인트 색은 액세서리로 넣는 게 가장 쉽다.</b> 스카프, 가방, 양말은 실패해도 빼기 쉽다.</li>
      <li><b>포인트 색을 두 번 쓰면 의도가 보인다.</b> 버건디 니트에 버건디 양말처럼 작은 면적으로 한 번 더.</li>
      <li><b>가방은 신발이나 아우터 색과 연결한다.</b> 애매하면 블랙·브라운·아이보리 중에서.</li>
    </ol>`;
  const CHECK = [
    ['옷 색이 3가지 이하인가?', '흰·검·회·데님은 반 개로 센다.'],
    ['쨍한 원색은 하나뿐인가?', ''],
    ['위아래 밝기 차이가 의도한 대로인가?', '밝은 위 + 어두운 아래가 기본.'],
    ['비슷하지만 다른 색이 맞붙어 있지 않은가?', ''],
    ['신발이 상의·하의 중 하나, 또는 화이트·블랙·브라운과 연결되는가?', ''],
    ['벨트와 신발의 가죽색이 같은가?', ''],
    ['금속이 골드나 실버 한 가지인가?', '']
  ];
  $('#g-check').innerHTML = `
    <ul class="checklist">${CHECK.map(([q, s], i) => `<li><label for="ck${i}"><input type="checkbox" id="ck${i}"><span class="box" aria-hidden="true"></span><span class="q">${q}${s ? `<small>${s}</small>` : ''}</span></label></li>`).join('')}</ul>
    <button type="button" class="link" id="ckReset">체크 모두 지우기</button>
    <h3 class="sub-h">자주 하는 실수와 고치는 법</h3>
    <div class="mistakes">${MISTAKES.map(([a, b, t, why, fix]) => `<div class="panel mistake">${pp(a, b)}<div><b>${t}</b><span>${why}</span><span class="fix">${fix}</span></div></div>`).join('')}</div>`;
}
$('#view-guide').addEventListener('click', e => {
  const jump = e.target.closest('[data-jump]');
  if (jump) { $('#' + jump.dataset.jump).scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' }); return; }
  const g = e.target.closest('[data-goto]');
  if (g) { F.type = g.dataset.goto; F.season = 'all'; F.saved = false; renderFilters(); renderLooks(); scrollPos.looks = 0; go('looks'); return; }
  if (e.target.closest('#ckReset')) $$('#g-check input').forEach(i => { i.checked = false; });
});

/* ---------- 시작 ---------- */
renderFilters(); renderLooks(); renderInstall();
buildStage(); renderSeg(); renderOpts(); renderPalette(); renderChecks();
renderMatch(false); renderGuide();
requestAnimationFrame(() => centerPick($(`.pick[data-k="${matchKey}"]`)));
addEventListener('hashchange', route);
route();
requestAnimationFrame(() => document.documentElement.classList.add('ready'));

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// The export runs inside the installed app so it can read its own local records.
document.addEventListener('click', async event => {
  if (!event.target.closest('.daily-export')) return;
  try {
    const data = {};
    for (const key of ["codi.mine", "codi.favs"]) data[key] = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Object.values(data).some(list => list.length)) {
      alert('아직 내보낼 기록이 없어요.');
      return;
    }
    const file = new File([JSON.stringify({format:'daily-records-1', data})], 'records-codi.json', {type:'application/json'});
    if (navigator.canShare?.({files:[file]})) {
      try { await navigator.share({files:[file]}); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const link = document.createElement('a');
    link.download = file.name;
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  } catch { alert('기록을 읽지 못했어요. 앱을 삭제하지 말고 저장 공간을 확인해 주세요.'); }
});
