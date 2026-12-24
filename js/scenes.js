import { $, T, events, fill, record } from './store.js';
import { LAYOUT, STROKES, place, poly } from './word.js';
import { echoes, word } from './hero.js';

export function gap() {
  const G = T.gap, piece = $('piece'), say = $('gap-say'), teeth = [...document.querySelectorAll('.tooth')], hole = teeth.find((t) => t.dataset.hole === '1'), other = teeth.find((t) => t.dataset.hole === '0'); let g = null, done = false;
  teeth.forEach((t) => t.addEventListener('pointerenter', (e) => { if (!g && e.pointerType === 'mouse') say.textContent = t.dataset.say; }));
  teeth.forEach((t) => t.addEventListener('click', () => { say.textContent = t.dataset.say; }));
  const at = (x, y) => [hole, other].map((h) => { const r = h.getBoundingClientRect(); return [h, Math.max(r.left - x, x - r.right, 0) + Math.max(r.top - y, y - r.bottom, 0)]; }).sort((a, b) => a[1] - b[1]).find((v) => v[1] < 44)?.[0];
  function put() { if (done) return; done = true; hole.className = 'tooth full'; hole.style.setProperty('--n', 1); hole.dataset.say = hole.dataset.say.replace(/·.*/, `· ${fill(G.ev, { n: 1 })}`); piece.parentElement.hidden = true; $('holes').textContent = '1'; say.textContent = G.ok; record(T.log.gap); }
  piece.addEventListener('pointerdown', (e) => { if (e.button) return; g = { x: e.clientX, y: e.clientY }; piece.classList.remove('back'); piece.classList.add('drag'); piece.setPointerCapture(e.pointerId); });
  piece.addEventListener('pointermove', (e) => { if (!g) return; piece.style.transform = `translate(${e.clientX - g.x}px, ${e.clientY - g.y}px)`; const n = at(e.clientX, e.clientY); [hole, other].forEach((h) => h.classList.toggle('near', h === n)); });
  const end = (e) => { if (!g) return; g = null; piece.classList.remove('drag'); [hole, other].forEach((h) => h.classList.remove('near')); const n = e.type === 'pointerup' ? at(e.clientX, e.clientY) : null; if (n === hole) { put(); return; } if (n === other) say.textContent = G.wrong; piece.classList.add('back'); piece.style.transform = ''; };
  piece.addEventListener('pointerup', end); piece.addEventListener('pointercancel', end); $('put').onclick = () => { put(); say.tabIndex = -1; say.focus({ preventScroll: true }); };
}

export function time() {
  const M = T.time, r = $('scrub'), ins = [...document.querySelectorAll('.now ins')], li = [...$('stops').children];
  const set = () => { const v = +r.value; ins.forEach((x, i) => { const p = Math.max(0, Math.min(1, v - i)); x.style.setProperty('--r', p); x.classList.toggle('off', p === 0); }); const n = Math.round(v), gh = $('ghosts').children; gh[0].classList.toggle('off', v < 1.5); gh[1].classList.toggle('off', v < 0.5); li.forEach((x, i) => { x.classList.toggle('on', i === n); x.firstElementChild.setAttribute('aria-pressed', String(i === n)); }); r.setAttribute('aria-valuetext', `${M.stops[n].n}: ${M.stops[n].why}`); };
  r.addEventListener('input', set); r.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); r.value = Math.round(+r.value) + d; set(); } });
  li.forEach((x, i) => { x.firstElementChild.onclick = () => { r.value = i; set(); }; }); set();
}

export function seal() {
  const Z = T.seal, now = $('fp-now'), old = $('fp-old'), say = $('sign-say'); let n = 3, signed = null, cur = null, job = 0;
  const bars = (box, h, ref) => { if (box.children.length !== 32) box.innerHTML = '<i></i>'.repeat(32); [...box.children].forEach((b, i) => { b.style.setProperty('--h', h[i] / 255); b.className = ref && ref[i] !== h[i] ? 'x' : ''; }); };
  async function draw(edited) {
    const id = ++job; $('num').textContent = n; $('dn').disabled = n <= 1; $('up').disabled = n >= 9;
    if (!crypto.subtle) { now.textContent = Z.nofp; return; }
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(Z.text[0] + n + Z.text[1]))); if (id !== job) return; cur = h; bars(now, h, signed?.h);
    if (!signed) return; bars(old, signed.h); const same = signed.n === n; $('stamp').classList.toggle('old', !same); $('sign').disabled = same; $('sign').textContent = same ? Z.signed : Z.sign; say.textContent = same ? Z.same : Z.diff;
    if (edited && !same) record(fill(T.log.edit, { n }));
  }
  $('dn').onclick = () => { n--; draw(1); }; $('up').onclick = () => { n++; draw(1); };
  $('sign').onclick = () => { if (!cur) return; signed = { n, h: cur }; const s = $('stamp'); s.hidden = false; s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); record(fill(T.log.sign, { n })); draw(); };
  draw();
}

export function product() {
  const li = [...document.querySelectorAll('.viewer li')], pan = (x) => { const p = x.querySelector('.pan'), s = x.querySelector('.spot'); if (p.scrollWidth > p.clientWidth) p.scrollLeft = s.offsetLeft - 12; };
  li.forEach((x) => { x.firstElementChild.onclick = () => li.forEach((y) => { const on = y === x; y.classList.toggle('on', on); on ? y.firstElementChild.setAttribute('aria-current', 'true') : y.firstElementChild.removeAttribute('aria-current'); if (on) y.querySelector('img').loading = 'eager'; }); });
  li.forEach(pan);
}
export function field() { $('pick').addEventListener('change', (e) => { $('kinds').dataset.f = e.target.value; }); }

export function end() {
  const E = T.end, esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), clock = (d) => [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
  const own = () => { const S = word.cur; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LAYOUT.wide.box.join(' ')}" aria-hidden="true"><g class="echo" fill="none" stroke="#8C98FF" stroke-width=".5">${echoes('wide').map((p) => `<polygon points="${p}"/>`).join('')}</g><g class="ink" fill="#FFF">${STROKES.map((_, i) => { const q = place(S[i], i, 'wide'); return `<polygon points="${poly(q.a, q.b)}"${word.flags.has(i) ? ' class="flag"' : ''}/>`; }).join('')}</g></svg>`; };
  const rows = () => events.map((e) => `<tr><td>${clock(e.at)}</td><td>${esc(e.text)}</td></tr>`).join('');
  const draw = () => { $('own').innerHTML = own(); $('log').innerHTML = rows(); $('log-empty').hidden = events.length > 1; };
  addEventListener('kirok:record', draw); addEventListener('kirok:word', draw); draw();
  $('save').onclick = () => {
    const html = `<!doctype html><html lang="${document.documentElement.lang}"><meta charset="utf-8"><title>${E.fileTitle}</title><style>body{font:16px/1.6 sans-serif;max-width:760px;margin:48px auto;padding:0 20px;color:#11151C}svg{width:100%;background:#11151C;padding:24px;box-sizing:border-box}.flag{fill:#FFB400}td{padding:8px 16px 8px 0;border-bottom:1px solid #B9C0C4;vertical-align:top}</style><h1>${E.fileTitle}</h1><p>${events[0].at.toLocaleDateString(document.documentElement.lang)}</p>${own()}<table>${rows()}</table><p>${E.fileNote}</p></html>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'my-kirok.html'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('save').textContent = E.saved; setTimeout(() => { $('save').textContent = E.save; }, 2500);
  };
}
