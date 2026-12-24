// 만들 때와 브라우저에서 함께 쓰는 조각
export const FLOOR = ['요구사항', '요구사항', '설계', '위험', '시험', '규격'];
export const linked = (G, i) => G.edges.filter((e) => e.includes(i)).map(([a, b]) => (a === i ? b : a));
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const by = (G, i) => { const m = new Map(); linked(G, i).sort((a, b) => a - b).forEach((k) => { const f = FLOOR[G.nodes[k][0]]; m.set(f, [...(m.get(f) || []), G.nodes[k][2]]); }); return [...m]; };
export const summary = (G, i) => by(G, i).map(([f, xs]) => `${f} ${xs.length}`).join(', ');
export const groups = (G, i) => by(G, i).map(([f, xs]) => `<div><h3>${f}</h3><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
