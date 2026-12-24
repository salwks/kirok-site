import { $, T, calm, fill, record } from './store.js';
import { LAYOUT, STROKES, place } from './word.js';
import { word } from './hero.js';
const S = T.scatter;
export function scatter() {
  const sec = $('scatter'), form = $('guess'), bars = [...sec.querySelectorAll('[data-bar]')].sort((a, b) => a.dataset.bar - b.dataset.bar);
  // 첫 화면의 글자 획 12개가 스크롤에 따라 제 자리(기록 12줄)로 흩어진다
  let from = null; const wide = matchMedia('(min-width: 1101px)');
  function measure() {
    bars.forEach((b) => { b.style.transform = ''; }); from = null; if (calm() || !wide.matches) return;
    const o = sec.getBoundingClientRect(), W = LAYOUT.wide.box, k = Math.min(o.width * 0.27, 400) / W[2], ox = o.width - k * W[2] - 60, oy = 120;
    from = bars.map((b, i) => { const r = b.getBoundingClientRect(), q = place(word.cur[i], i, 'wide'), L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) * k, ang = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]);
      return { x: ox + (q.a[0] + q.b[0]) / 2 * k - (r.left - o.left + r.width / 2), y: oy + (q.a[1] + q.b[1]) / 2 * k - (r.top - o.top + r.height / 2), sx: L / r.width, sy: 13 * k / r.height, ang }; });
    move();
  }
  let q = 0;
  function move() { q = 0; if (!from) return; const y = sec.getBoundingClientRect().top / innerHeight, p0 = Math.max(0, Math.min(1, (0.12 - y) / 0.32));
    bars.forEach((b, i) => { const f = from[i], p = Math.max(0, Math.min(1, p0 * 1.5 - i * 0.042)), ease = (t) => { const c = Math.max(0, Math.min(1, t)); return 1 - c * c * (3 - 2 * c); }, e = ease(p), ex = ease((p - 0.4) / 0.6), ey = ease(p / 0.6); /* 먼저 내려온 뒤 옆으로 — 제목과 설명을 가리지 않는다 */ b.style.transform = e < 0.001 ? '' : `translate(${f.x * ex}px, ${f.y * ey}px) rotate(${f.ang * e}rad) scale(${1 + (f.sx - 1) * e}, ${1 + (f.sy - 1) * e})`; }); }
  addEventListener('scroll', () => { q ||= requestAnimationFrame(move); }, { passive: true });
  let w = 0; new ResizeObserver(() => { if (w !== innerWidth) { w = innerWidth; measure(); } }).observe(sec); addEventListener('kirok:word', () => { if (sec.getBoundingClientRect().top > 0) measure(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault(); let a = 0, extra = 0; $('jhit').innerHTML = ''; $('jno').innerHTML = '';
    form.querySelectorAll('.rec').forEach((r) => { const on = r.querySelector('input').checked, hit = r.dataset.hit === '1'; if (hit && on) a++; if (!hit && on) extra++;
      r.classList.toggle('miss', hit && !on); r.querySelector('.tag').textContent = hit ? (on ? S.tagHit : S.tagMiss) : on ? S.tagExtra : '';
      const li = document.createElement('li'); li.innerHTML = r.querySelector('.t').innerHTML; $(hit ? 'jhit' : 'jno').append(li); r.querySelector('input').disabled = true; });
    form.classList.add('judged'); $('res').innerHTML = fill(S.result, { a, b: a === 8 ? S.none : fill(S.miss, { n: 8 - a }) }); $('miss').textContent = extra ? fill(S.extra, { n: extra }) : '';
    $('verdict').hidden = false; $('verdict').focus({ preventScroll: true }); $('verdict').scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); record(fill(T.log.guess, { n: a }));
  });
  $('again').onclick = () => { form.reset(); form.classList.remove('judged'); form.querySelectorAll('.rec').forEach((r) => { r.classList.remove('miss'); r.querySelector('.tag').textContent = ''; r.querySelector('input').disabled = false; }); $('verdict').hidden = true; const f = form.querySelector('input'); f.focus({ preventScroll: true }); form.scrollIntoView({ block: 'center' }); };
}
