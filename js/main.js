import { ROW, cells, hits } from './matrix.js?v=75dd4ec9';
const D = JSON.parse(document.getElementById('d').textContent), $ = (id) => document.getElementById(id);
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

function matrix() {
  const box = $('mx'), sel = $('req');
  const draw = (r) => { const h = hits(D.matrix, r); $('mx-cells').innerHTML = cells(D.matrix.links, r); $('mx-lines').innerHTML = h.lines; $('names').innerHTML = h.names; $('band').style.top = `${r * ROW}px`; sel.value = r; $('found').textContent = fill(D.t.found, { n: h.n }); };
  const at = (e) => Math.max(0, Math.min(D.matrix.rows.length - 1, Math.floor((e.clientY - box.getBoundingClientRect().top) / ROW)));
  sel.addEventListener('change', () => draw(+sel.value)); box.addEventListener('click', (e) => draw(at(e)));
  box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = at(e); box.title = D.matrix.rows[r]; $('hover').hidden = false; $('hover').style.top = `${r * ROW}px`; });
  box.addEventListener('pointerleave', () => { $('hover').hidden = true; });
  sel.value = D.first;
}
function impact() {
  const s = $('impact'); let done = false;
  $('confirm').onclick = () => { done = !done; s.classList.toggle('done', done); $('left').textContent = done ? D.t.done : D.t.left; $('confirm').textContent = done ? D.t.undo : D.t.confirm; s.querySelectorAll('.state').forEach((x) => { x.textContent = done ? D.t.ok : D.t.todo; }); };
}
function approve() {
  const p = $('doc'), q = $('row7').querySelectorAll('td'); let on = false;
  const now = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; };
  $('sign').onclick = () => { on = !on; const st = on ? D.t.signed : D.t.wait; p.classList.toggle('ok', on); $('sig-state').textContent = st; [on ? D.t.who : '-', on ? D.t.mean : '-', on ? now() : '-', st].forEach((x, i) => { q[i].textContent = x; }); $('sign').textContent = on ? D.t.reset : D.t.sign; };
}
function product() {
  const b = [...$('tabs').children], f = [...document.querySelectorAll('#shots figure')];
  const show = (n) => { b.forEach((x, i) => x.setAttribute('aria-pressed', String(i === n))); f.forEach((x, i) => { x.hidden = i !== n; }); f[n].querySelector('img').loading = 'eager'; };
  b.forEach((x, i) => { x.onclick = () => show(i); }); show(0);
}
// 한 구역이 실패해도 다른 구역은 움직인다
for (const start of [matrix, impact, approve, product]) { try { start(); } catch (e) { console.error(start.name, e); } }
