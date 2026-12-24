import { $, T, calm, fill, record } from './store.js';
import { KINDS, LAYOUT, STROKES, base, linked, mid, place, poly } from './word.js';
const NS = 'http://www.w3.org/2000/svg', H = T.hero, LIMIT = 30, MAX_ECHO = 9;
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
const copy = (S) => S.map((s) => ({ a: [...s.a], b: [...s.b] }));
const lerp = (P, Q, t) => P.map((s, i) => ({ a: s.a.map((v, j) => v + (Q[i].a[j] - v) * t), b: s.b.map((v, j) => v + (Q[i].b[j] - v) * t) }));

/** 글자 하나의 상태: 지난 판들(versions), 지금 모양(cur), 이번에 바꾼 획(changed), 다시 볼 획(flags: 획 → 종류) */
export const word = { versions: [base()], cur: base(), changed: new Map(), flags: new Map(), view: null };
const layout = () => (matchMedia('(max-aspect-ratio: 1/1), (max-width: 620px)').matches ? 'tall' : 'wide');

export function echoes(lay) {
  const out = [], V = word.versions.slice(-MAX_ECHO);
  for (let v = 0; v + 1 < V.length; v++) for (const t of [0, 0.34, 0.67]) lerp(V[v], V[v + 1], t).forEach((s, i) => {
    if (Math.hypot(V[v + 1][i].a[0] - V[v][i].a[0], V[v + 1][i].a[1] - V[v][i].a[1]) + Math.hypot(V[v + 1][i].b[0] - V[v][i].b[0], V[v + 1][i].b[1] - V[v][i].b[1]) < 1) return;
    const q = place(s, i, lay); out.push(poly(q.a, q.b));
  });
  return out;
}

export function hero() {
  const box = $('word'); box.innerHTML = '';
  const svg = el('svg', { class: 'w', 'aria-hidden': 'true', focusable: 'false' }, box);
  const gE = el('g', { class: 'echo' }, svg), gT = el('g', { class: 'echo' }, svg), gI = el('g', { class: 'ink' }, svg), gH = el('g', {}, svg), gL = el('g', {}, svg), gM = el('g', { class: 'mk' }, svg);
  const ink = STROKES.map(() => el('polygon', {}, gI)), hit = STROKES.map((_, i) => el('polygon', { class: 'hit', 'data-i': i }, gH));
  let lay = layout(), touched = false, drag = null, px = 1, raf = 0;

  const say = (s) => { $('say').textContent = s; };
  function strokes() {
    const S = word.view === null ? word.cur : word.versions[word.view];
    S.forEach((s, i) => { const q = place(s, i, lay), p = poly(q.a, q.b); ink[i].setAttribute('points', p); hit[i].setAttribute('points', p);
      const now = word.view === null; ink[i].setAttribute('class', now && word.flags.has(i) ? 'flag' : now && word.changed.has(i) ? 'chg' : ''); hit[i].setAttribute('class', `hit${word.flags.has(i) ? ' f' : ''}`); });
    gL.innerHTML = ''; if (word.view !== null) return;
    const fs = Math.max(12, Math.min(15, 13 * px * 0.42)) / px, tag = (i, txt, c) => { const s = word.cur[i], L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), m = mid(place(s, i, lay)); if (L < fs * 2.4 && 13 < fs * 1.7) return; const g = el('g', { class: `lab ${c}`, transform: `translate(${m[0]} ${m[1]})` }, gL), w = fs * (txt.length + 0.7);
      el('rect', { x: -w / 2, y: -fs * 0.75, width: w, height: fs * 1.5 }, g); el('text', { 'font-size': fs }, g).textContent = txt; };
    word.flags.forEach((k, i) => tag(i, k, '')); word.changed.forEach((_, i) => tag(i, H.change, 'c'));
  }
  function draw() {
    gE.innerHTML = ''; echoes(lay).forEach((p) => el('polygon', { points: p }, gE));
    strokes();
    $('b-all').hidden = !word.flags.size; $('b-move').hidden = !!word.flags.size;
    const V = $('vers'); V.hidden = word.versions.length < 2; V.innerHTML = '';
    if (!V.hidden) word.versions.forEach((_, v) => { if (v && v < word.versions.length - 5) return; const b = document.createElement('button'); b.type = 'button'; b.textContent = fill(H.ver, { v: v + 1 });
      const last = v === word.versions.length - 1; b.setAttribute('aria-pressed', String(word.view === v || (word.view === null && last && !word.flags.size)));
      b.onclick = () => { touched = true; word.view = last ? null : v; draw(); $('vers').querySelectorAll('button').forEach((x) => { if (x.textContent === b.textContent) x.focus(); }); say(last ? (word.flags.size ? fill(H.left, { n: word.flags.size }) : H.done) : fill(H.past, { v: v + 1 })); }; V.append(b); });
    svg.classList.toggle('past', word.view !== null);
    dispatchEvent(new CustomEvent('kirok:word'));
  }
  function size() { lay = layout(); const b = LAYOUT[lay].box; svg.setAttribute('viewBox', b.join(' ')); const r = box.getBoundingClientRect(); px = Math.min(r.width / b[2], r.height / b[3]) || 1; svg.style.setProperty('--px', px); draw(); }

  /** 획 k 를 d 만큼 옮긴 결과를 받아들인다: 이어진 8개에 표시 */
  function commit(k, d) {
    const old = word.changed.get(k) ?? [0, 0]; word.changed.set(k, [old[0] + d[0], old[1] + d[1]]); word.flags.delete(k);
    if (word.changed.size === 1 && !word.flags.size) linked(word.versions.at(-1), k, lay).forEach((i, n) => word.flags.set(i, KINDS[n]));
    draw();
  }
  function shifted(i) { // 이어진 획이 새 모양에 맞춰 가야 할 자리
    const s = word.cur[i], O = word.versions.at(-1), o0 = base()[i], out = { a: [...s.a], b: [...s.b] };
    for (const [k, d] of word.changed) { const m = mid(place(O[k], k, lay)), q = place(O[i], i, lay);
      for (const e of ['a', 'b']) { const w = 0.72 * Math.exp(-((Math.hypot(q[e][0] - m[0], q[e][1] - m[1]) / 120) ** 2)); out[e] = out[e].map((v, j) => Math.max(o0[e][j] - LIMIT, Math.min(o0[e][j] + LIMIT, v + d[j] * w))); } }
    return out;
  }
  const targets = new Map();
  function confirm(list) {
    const todo = list.filter((i) => word.flags.has(i)); if (!todo.length) return;
    todo.forEach((i) => { targets.set(i, shifted(i)); word.flags.delete(i); });
    if (calm()) { todo.forEach((i) => { word.cur[i] = targets.get(i); }); targets.clear(); } else tick();
    if (word.flags.size) { say(fill(H.left, { n: word.flags.size })); strokes(); return; }
    finish();
  }
  function tick() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { for (const [i, g] of targets) { let far = 0; for (const e of ['a', 'b']) word.cur[i][e] = word.cur[i][e].map((v, j) => { const n = v + (g[e][j] - v) * 0.2; far = Math.max(far, Math.abs(g[e][j] - n)); return n; }); if (far < 0.05) { word.cur[i] = g; targets.delete(i); } } strokes(); if (targets.size) tick(); });
  }
  function finish() {
    const final = copy(word.cur); targets.forEach((g, i) => { final[i] = { a: [...g.a], b: [...g.b] }; });
    word.versions.push(final); word.changed.clear(); draw(); say(H.done); mark();
    record(fill(T.log.ok, { n: 8, v: word.versions.length }));
  }
  function mark() { gM.innerHTML = ''; const b = LAYOUT[lay].box, g = el('g', { transform: `translate(${b[0] + b[2] - 26} ${b[1] + b[3] - 40}) rotate(-7)` }, gM); el('path', { d: 'M0 1 25 0l1 25-25 1z' , style: 'stroke-width:1.8' }, g); H.seal.forEach((s, n) => { el('text', { x: 13, y: 11.5 + n * 9.6 }, g).textContent = s; });
    if (!calm()) g.animate([{ opacity: 0 }, { opacity: 1 }], 180); }

  function release(k, d) {
    gT.innerHTML = '';
    if (Math.hypot(...d) < 5) { word.cur[k] = drag0; strokes(); return false; }
    const first = !word.changed.size; commit(k, d); gM.innerHTML = '';
    if (first) record(fill(T.log.move, { n: word.flags.size }));
    say(fill(H.pending, { n: word.flags.size, m: 11 - word.flags.size })); return true;
  }
  let drag0 = null;
  const pull = (k, d, trail) => { const o = base()[k], c = [0, 1].map((j) => Math.max(o.a[j] - LIMIT - drag0.a[j], Math.min(o.a[j] + LIMIT - drag0.a[j], d[j]))); word.cur[k] = { a: drag0.a.map((v, j) => v + c[j]), b: drag0.b.map((v, j) => v + c[j]) }; if (trail) { const q = place(word.cur[k], k, lay); el('polygon', { points: poly(q.a, q.b) }, gT); } strokes(); return c; };

  svg.addEventListener('pointerdown', (e) => {
    const i = e.target.dataset?.i; if (i === undefined || word.view !== null || !e.isPrimary || e.button) return; const k = +i; touched = true;
    if (word.flags.has(k)) { drag = { sweep: true, id: e.pointerId }; confirm([k]); return; }
    if (word.flags.size && !word.changed.has(k)) { say(fill(H.left, { n: word.flags.size })); return; }
    if (targets.size) return;
    drag0 = { a: [...word.cur[k].a], b: [...word.cur[k].b] }; drag = { k, x: e.clientX, y: e.clientY, id: e.pointerId, d: [0, 0], last: 0 }; svg.setPointerCapture(e.pointerId); svg.classList.add('held');
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.sweep) { if (!e.buttons) { drag = null; return; } const t = document.elementFromPoint(e.clientX, e.clientY)?.dataset?.i; if (t !== undefined && word.flags.has(+t)) confirm([+t]); return; }
    const d = [(e.clientX - drag.x) / px, (e.clientY - drag.y) / px], far = Math.hypot(...d), tr = Math.abs(far - drag.last) > 6; if (tr) drag.last = far; drag.d = pull(drag.k, d, tr);
  });
  // 옆으로 끌기 시작하면 브라우저가 화면 넘기기로 가로채지 못하게 한다
  svg.addEventListener('touchmove', (e) => { if (drag && !drag.sweep && e.cancelable) e.preventDefault(); }, { passive: false });
  const up = (e) => { if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null; svg.classList.remove('held'); if (g.sweep) return; if (e.type === 'pointercancel') { word.cur[g.k] = drag0; gT.innerHTML = ''; strokes(); return; } release(g.k, g.d); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

  const plan = [[2, [21, 7]], [5, [-24, 9]], [10, [18, -8]], [0, [-16, -12]], [7, [26, 5]], [1, [-19, 12]]]; let turn = 0;
  function byItself(after) {
    const [k, d] = plan[turn++ % plan.length]; const go = word.cur[k].a[0] + d[0] - base()[k].a[0]; const dir = Math.abs(go) > LIMIT ? [-d[0], -d[1]] : d;
    drag0 = { a: [...word.cur[k].a], b: [...word.cur[k].b] }; let n = 0; const steps = calm() ? 1 : 26;
    const step = () => { n++; const t = 1 - (1 - n / steps) ** 3, c = pull(k, dir.map((v) => v * t), n % 5 === 0); if (n < steps) requestAnimationFrame(step); else { release(k, c); after?.(); } }; step();
  }
  $('b-move').onclick = () => { touched = true; if (word.flags.size || targets.size) return; word.view = null; byItself(() => $('b-all').focus()); };
  $('b-all').onclick = () => { touched = true; word.view = null; confirm([...word.flags.keys()]); $('b-move').focus(); };
  new ResizeObserver(size).observe(box); size();
  say(matchMedia('(pointer: coarse)').matches ? H.idleTouch : H.idle);
  // 아무것도 하지 않는 사람에게 한 번만 보여 준다
  setTimeout(() => { if (!touched && !document.hidden && scrollY < innerHeight / 2) { touched = true; byItself(() => say(fill(H.auto, { n: word.flags.size }))); } }, calm() ? 0 : 2600);
}
