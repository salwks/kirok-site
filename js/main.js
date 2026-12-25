import { G } from './graph.js?v=c2446059';
import { fill, groups, linked, summary } from './parts.js?v=c2446059';
import { createSpace } from './space.js?v=c2446059';
const $ = (id) => document.getElementById(id), root = document.documentElement, T = JSON.parse($('d').textContent), name = (i) => G.nodes[i][2];
const st = { sel: G.r7, ok: false, ver: 2, signed: '', clause: -1, tab: 0 }, cl = G.nodes.map((_, i) => i).filter((i) => G.nodes[i][0] === 5);
const req = $('req'), cards = [...$('cards').children], reqs = req.innerHTML; let sp = null, goal = null;

/* 글과 단추: 입체든 평면이든 같다 */
function drawSel() {
  const L = linked(G, st.sel), n = L.length, isReq = G.nodes[st.sel][0] === 1;
  req.innerHTML = (isReq ? '' : `<option value=""></option>`) + reqs; if (!isReq) req.options[0].textContent = `${T.hero.kinds[G.nodes[st.sel][1]]}, ${name(st.sel)}`; req.value = isReq ? st.sel : '';
  $('found').textContent = fill(T.hero.found, { n, by: summary(G, st.sel) }); $('changed').textContent = fill(T.impact.item, { t: name(st.sel) }); $('groups').innerHTML = groups(G, st.sel);
  const all = [st.sel, ...L].sort((a, b) => a - b); cards.forEach((e, k) => { e.textContent = all[k] == null ? '' : name(all[k]); }); drawOk();
}
function drawOk() { const n = linked(G, st.sel).length, e = $('todo'); e.textContent = fill(st.ok ? T.impact.done : T.impact.left, { n }); e.classList.toggle('done', st.ok); $('confirm').textContent = st.ok ? T.impact.undo : T.impact.confirm; if (sp) sp.S.ok = st.ok; }
function choose(i) { st.sel = i; st.ok = false; if (sp) sp.select(i); drawSel(); }
function setClause(j) {
  st.clause = j; $('cl').value = j; if (sp) sp.S.clause = j; const c = G.clauses[j], k = T.clauses; if (!c) { $('ev').textContent = k.hint; return; }
  const o = { c: `${k.stds[c[0]][0]} ${c[1]}`, n: c[2] }, ev = linked(G, cl[j]).map(name).concat(c[3]); $('ev').textContent = c[2] < 0 ? fill(k.isNa, o) : c[2] === 0 ? fill(k.isEmpty, o) : fill(k.has, o) + (ev.length ? `: ${ev.join(', ')}` : '');
}
req.onchange = () => { if (req.value) choose(Number(req.value)); };
$('confirm').onclick = () => { st.ok = !st.ok; drawOk(); };
$('ver').oninput = (e) => { st.ver = Number(e.target.value); const n = T.versions.names[st.ver]; e.target.setAttribute('aria-valuetext', n); document.querySelector('label[for=ver]').textContent = fill(T.versions.move, { t: n }); };
$('sign').onclick = () => {
  const d = new Date(), z = (n) => String(n).padStart(2, '0'), a = T.approve; st.signed = st.signed ? '' : `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
  const v = st.signed ? [a.signed, a.who, a.mean, st.signed] : [a.wait, '-', '-', '-']; $('sig').querySelectorAll('dd').forEach((e, i) => { e.textContent = v[i]; }); document.querySelectorAll('[data-sig]').forEach((e) => { e.textContent = v[0]; }); $('sign').textContent = st.signed ? a.reset : a.sign;
};
$('cl').onchange = (e) => setClause(Number(e.target.value));
const turn = (d) => { if (sp) goal = (goal == null ? sp.S.dYaw : goal) + d; }; $('left').onclick = () => turn(-.5); $('right').onclick = () => turn(.5);
[...$('tabs').children].forEach((b, i) => { b.onclick = async () => {
  st.tab = i; [...$('tabs').children].forEach((x, k) => x.setAttribute('aria-pressed', k === i)); const [f, n, d] = T.product.steps[i], im = $('shot').firstElementChild, nx = new Image(); $('desc').textContent = d;
  nx.sizes = im.sizes; nx.srcset = `assets/shots/${f}-900.webp 900w, assets/shots/${f}.webp 1440w`; try { await nx.decode(); } catch { /* 그림이 늦어도 아래에서 바꾼다 */ } if (st.tab !== i) return; im.srcset = nx.srcset; im.src = `assets/shots/${f}.webp`; im.alt = fill(T.product.alt, { t: n });
}; });

/* 입체 */
const world = $('world'), stage = $('stage'), cv = $('cv'), bar = document.querySelector('.bar'), chs = [...$('chs').children], panels = chs.map((x) => x.querySelector('.panel')), rail = [...$('rail').children], tip = $('tip');
const mq = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); let raf = 0, mx = 0, my = 0, tipAt = null, dead = false;
const resize = () => { if (sp && stage.clientHeight) sp.size(stage.clientWidth, stage.clientHeight); };
function mode() {
  const on = !dead && window.kirokSpace(); if (on === root.classList.contains('space') && (on ? raf : true)) return;
  root.className = on ? 'js space' : 'js flat'; bar.classList.remove('solid');
  if (!on) { cancelAnimationFrame(raf); raf = 0; panels.forEach((x) => { x.style.opacity = x.style.transform = ''; }); return; }
  if (!sp) { try { sp = createSpace(cv, G, { chapter: (c) => { goal = 0; rail.forEach((a, i) => (i === c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); } }); } catch { sp = null; } if (!sp) { dead = true; mode(); return; } if (st.sel !== G.r7) sp.select(st.sel); sp.S.ok = st.ok; sp.S.clause = st.clause; new ResizeObserver(resize).observe(stage); }
  resize(); last = performance.now(); ready = false; raf = requestAnimationFrame(tick);
}
cv.addEventListener('webglcontextlost', () => { dead = true; mode(); });
let down = null, moved = 0; const xy = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, say = (t) => { if (tip.textContent !== t) tip.textContent = t; };
cv.addEventListener('pointerdown', (e) => { if (!sp) return; down = [e.clientX, e.clientY, sp.S.dYaw, sp.S.dPitch]; moved = 0; });
cv.addEventListener('pointermove', (e) => {
  if (!sp) return; const S = sp.S, [x, y] = xy(e);
  if (down && e.buttons) { const dx = e.clientX - down[0], dy = e.clientY - down[1]; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); if (moved > 5) { goal = null; S.dYaw = down[2] - dx * .006; S.dPitch = clamp(down[3] + dy * .004, -.5, .8); cv.style.cursor = 'grabbing'; } return; }
  if (e.pointerType !== 'mouse') return; mx = x / S.W * 2 - 1; my = y / S.H * 2 - 1; const c = Math.round(S.u), i = c === 0 || c === 4 ? sp.pick(x, y) : -1; S.hover = i; tipAt = [x, y]; cv.style.cursor = i >= 0 ? 'pointer' : c < 2 || c === 4 ? 'grab' : 'default'; say(i < 0 ? '' : `${T.hero.kinds[G.nodes[i][1]]}, ${name(i)}`);
});
const off = () => { if (sp) sp.S.hover = -1; down = null; say(''); }; cv.addEventListener('pointerleave', off); cv.addEventListener('pointercancel', off);
cv.addEventListener('pointerup', (e) => { down = null; cv.style.cursor = 'grab'; if (!sp || moved > 5) return; const c = Math.round(sp.S.u), i = sp.pick(...xy(e)); if (i < 0) return; if (c === 0) choose(i); if (c === 4 && G.nodes[i][0] === 5) setClause(cl.indexOf(i)); });
/* 글쇠로 옮겨 간 조작이 흐려진 구역에 있으면 그 구역으로 간다 */
$('chs').addEventListener('focusin', (e) => { if (!raf || !e.target.matches(':focus-visible')) return; const i = chs.findIndex((x) => x.contains(e.target)); requestAnimationFrame(() => { const y = -world.getBoundingClientRect().top, H = sp.S.H, a = chs[i].offsetTop, b = a + chs[i].offsetHeight - H; if (y < a - 2 || y > b + 2) scrollTo({ top: world.offsetTop + (i ? (a + b) / 2 : 0), behavior: 'instant' }); }); });

const put = (el, x, y, w, h, o, f) => { el.style.opacity = o.toFixed(3); if (o > .01) { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (w) { el.style.width = `${w.toFixed(1)}px`; el.style.height = `${h.toFixed(1)}px`; } if (f) el.style.fontSize = `${f.toFixed(1)}px`; } };
let prev = -1, moveAt = 0, last = 0, ready = false, v = 2, drop = 0, slow = 0, cnt = 0; const [floorEls, wallEls, stdEls, sheetEls] = ['floors', 'wall', 'stds', 'sheets'].map((x) => [...$(x).children]), box = $('sheets'), shot = $('shot');
function tick(now) {
  raf = requestAnimationFrame(tick); const S = sp.S, H = S.H, b = world.getBoundingClientRect(); bar.classList.toggle('solid', b.bottom < H - 8); $('rail').classList.toggle('off', b.bottom < H * .6); if (b.bottom < 0) { last = now; return; }
  const gap = now - last, dt = Math.min(.05, gap / 1000); last = now; S.still = mq.matches;
  /* 느린 기기: 그림의 촘촘함을 낮추고, 그래도 느리면 평면으로 */
  if (gap < 400) { slow += gap; if (++cnt === 45) { const m = slow / cnt; slow = cnt = 0; if (m > 34 && S.q > .45) { S.q *= .7; resize(); } else if (m > 90 && scrollY < H / 2) { dead = true; mode(); return; } } }
  /* 스크롤이 멈추면 가까운 구역으로 그림과 글이 자리를 잡는다. 스크롤 위치는 바꾸지 않는다 */
  const at = clamp(-b.top / H, 0, 5), n = Math.floor(at), t0 = clamp((at - n - .2) / .6); if (at !== prev) { prev = at; moveAt = now; }
  const u = S.still || now - moveAt > 160 ? Math.round(at) : n + t0 * t0 * (3 - 2 * t0);
  S.u += (u - S.u) * (ready && !S.still ? 1 - Math.exp(-dt * 9) : 1); if (Math.abs(u - S.u) < .0005) S.u = u; ready = true;
  if (goal != null) { const q = S.still ? 1 : 1 - Math.exp(-dt * 6); S.dYaw += (goal - S.dYaw) * q; if (goal === 0) S.dPitch -= S.dPitch * q; } if (!S.still) { S.px += (mx - S.px) * .05; S.py += (my - S.py) * .05; }
  const cur = Math.round(S.u); panels.forEach((x, i) => { x.style.opacity = clamp(1.7 - Math.abs(S.u - i) * 3.4).toFixed(3); x.classList.toggle('on', i === cur); x.style.transform = i === cur ? `translateY(${(at * H - chs[i].offsetTop).toFixed(1)}px)` : ''; });
  const t = clamp((S.u - 4.35) / .6), e = 1 - (1 - t) ** 3; shot.style.opacity = t; shot.style.visibility = t < .01 ? 'hidden' : 'visible'; shot.style.transform = `translateY(-50%) perspective(1400px) rotateX(${((1 - e) * 58).toFixed(2)}deg)`; S.shot = { x: shot.offsetLeft, y: shot.offsetTop - shot.offsetHeight / 2, w: shot.offsetWidth }; S.cells = st.tab === 0;
  sp.frame(dt, now); const c = Math.round(S.u), near = (k) => Math.max(0, 1 - Math.abs(S.u - k) * 2.6);
  floorEls.forEach((el, f) => { const q = sp.project([-sp.PW / 2 - .6, (2.5 - f) * sp.GAP - .1, sp.PD / 2 + .6]), q2 = sp.project([sp.PW / 2 + .6, (2.5 - f) * sp.GAP - .1, sp.PD / 2 + .6]), l = q[0] < q2[0] ? q : q2; put(el, Math.max(6, l[0]), l[1] + 6, 0, 0, near(0)); });
  const cs = sp.cards(); cards.forEach((el, k) => { const i = cs[k]; if (i == null) { el.style.opacity = 0; return; } const a = sp.at(i, -.5, .5, .5), z = sp.at(i, .5, -.5, .5); put(el, a[0], a[1], z[0] - a[0], z[1] - a[1], near(1), S.small ? 10.5 : clamp((z[0] - a[0]) / 10, 11, 14)); });
  wallEls.forEach((el, j) => { if (!near(4)) { el.style.opacity = 0; return; } const i = cl[j], a = sp.at(i, -.5, .5, .5), z = sp.at(i, .5, -.5, .5); put(el, a[0], a[1], z[0] - a[0], z[1] - a[1], sp.pick((a[0] + z[0]) / 2, (a[1] + z[1]) / 2) === i ? near(4) : 0, Math.max(9, (z[1] - a[1]) * .3)); });
  const w = sp.wall(); stdEls.forEach((el, s) => { const g = w.find((x) => x[1] === s); if (!g) return; const a = sp.at(g[0], -.5, .5, -.5); put(el, a[0], a[1] - (S.small ? 19 : 28), 0, 0, near(4)); });
  put(tip, tipAt ? Math.min(S.W - 290, tipAt[0] + 14) : 0, tipAt ? tipAt[1] + 18 : 0, 0, 0, tip.textContent && (c === 0 || c === 4) ? 1 : 0);
  const kk = S.still ? 1 : 1 - Math.exp(-dt * 7); v += (st.ver - v) * kk; drop += ((st.signed ? 1 : 0) - drop) * kk; const s = clamp(S.u - 2), on = clamp((S.u - 1.12) * 4) * clamp((3.62 - S.u) * 4), k = S.small ? .5 : 1; box.style.opacity = on; box.style.visibility = on < .01 ? 'hidden' : 'visible'; if (on < .01) return;
  const L = (a, z) => a + (z - a) * s, tx = S.px * (1 - s) * 5, ty = S.py * 4, fly = Math.max(0, 1 - Math.max(0, S.u - 1.12) / .88) ** 1.5 * -2600 - Math.max(0, S.u - 3) * 2600;
  box.style.transform = `translate(-50%,-50%) translateZ(${fly.toFixed(1)}px) scale(${L(1, S.small ? .6 : .95)}) rotateX(${(L(4, 54) - ty).toFixed(2)}deg) rotateY(${(L(-16, 0) + tx).toFixed(2)}deg) rotateZ(${(L(0, -30) + S.px * s * 5).toFixed(2)}deg)`;
  sheetEls.forEach((el, i) => { const d = i - v, A = d > 0 ? [d * 60 * k, d * 40 * k, d * 420, Math.max(0, 1 - d * 1.6)] : [d * -64 * k, d * 58 * k, d * 210, 1], z = i === 2 ? 60 + (1 - drop) * (S.small ? 90 : 170) : i * 30; el.style.transform = `translate3d(${L(A[0], 0).toFixed(1)}px,${L(A[1], 0).toFixed(1)}px,${L(A[2], z).toFixed(1)}px)`; el.style.opacity = L(A[3], 1); });
}
drawSel(); addEventListener('resize', mode); matchMedia('(forced-colors: active)').addEventListener('change', mode); mode();
