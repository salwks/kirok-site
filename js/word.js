// "기록" 두 글자의 획 12개. 획 = 기록 하나. 좌표는 글자마다의 안쪽 자리(단위 u), 굵기 T.
export const T = 13;
export const STROKES = [
  // 기
  { g: 0, a: [0, 6.5], b: [74, 6.5] }, { g: 0, a: [67.5, 16], b: [67.5, 122] }, { g: 0, a: [111.5, 0], b: [111.5, 160] },
  // 록: ㄹ
  { g: 1, a: [14, 6.5], b: [116, 6.5] }, { g: 1, a: [109.5, 15.5], b: [109.5, 27] }, { g: 1, a: [14, 36], b: [116, 36] },
  { g: 1, a: [20.5, 45], b: [20.5, 57] }, { g: 1, a: [14, 66], b: [116, 66] },
  // ㅗ
  { g: 1, a: [65, 75], b: [65, 92] }, { g: 1, a: [0, 101], b: [130, 101] },
  // ㄱ
  { g: 1, a: [14, 124], b: [116, 124] }, { g: 1, a: [109.5, 133], b: [109.5, 162] },
];
export const LAYOUT = {
  wide: { off: [[0, 0], [146, 0]], box: [-16, -14, 308, 192] },
  tall: { off: [[6, 0], [0, 184]], box: [-26, -14, 182, 376] },
};
const f = (n) => Math.round(n * 100) / 100;
/** 끝을 비스듬히 자른 막대 */
export function poly(a, b, t = T) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const u = [dx / L, dy / L], n = [-u[1] * t / 2, u[0] * t / 2], s = Math.min(t * 0.3, L * 0.25);
  const p = [[a[0] - n[0] + u[0] * s, a[1] - n[1] + u[1] * s], [b[0] - n[0], b[1] - n[1]],
    [b[0] + n[0] - u[0] * s, b[1] + n[1] - u[1] * s], [a[0] + n[0], a[1] + n[1]]];
  return p.map((q) => `${f(q[0])},${f(q[1])}`).join(' ');
}
export const place = (shape, i, layout) => {
  const o = LAYOUT[layout].off[STROKES[i].g];
  return { a: [shape.a[0] + o[0], shape.a[1] + o[1]], b: [shape.b[0] + o[0], shape.b[1] + o[1]] };
};
export const base = () => STROKES.map((s) => ({ a: [...s.a], b: [...s.b] }));
export const mid = (s) => [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2];
/** 바꾼 획 k 와 이어진 8개(가까운 차례)와 그대로인 3개 — 시연 자료의 실제 수와 같다 */
export function linked(shapes, k, layout, n = 8) {
  const m = mid(place(shapes[k], k, layout));
  return shapes.map((s, i) => [i, Math.hypot(...mid(place(s, i, layout)).map((v, j) => v - m[j]))])
    .filter(([i]) => i !== k).sort((x, y) => x[1] - y[1]).slice(0, n).map(([i]) => i);
}
export const KINDS = ['설계', '시험', '시험', '위험', '시험', '규격', '시험', '규격'];
