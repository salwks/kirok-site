// 추적표 그리기 — 만들 때(build)와 브라우저가 같은 함수를 쓴다
export const COLS = 60, ROW = 11, HEIGHT = 440, FIRST = 6;
const pc = (n) => `${+(n / COLS * 100).toFixed(4)}%`, half = `${100 / COLS / 2}%`;
export const cells = (links, sel) => links.map(([r, c]) => `<i${r === sel ? ' class="on"' : ''} style="left:${pc(c)};top:${r * ROW + 1}px"></i>`).join('');
/** 고른 줄의 시험: 오른쪽 것부터 얕게 내려 선과 이름이 겹치지 않는다 */
export function hits({ links, cols }, sel) {
  const mine = links.filter((l) => l[0] === sel).sort((a, b) => b[1] - a[1]), y = (sel + 1) * ROW;
  return { n: mine.length,
    lines: mine.map(([, c], i) => `<b style="left:calc(${pc(c)} + ${half});top:${y}px;height:${HEIGHT - y + 32 + i * 30}px"></b>`).join(''),
    names: mine.map(([, c], i) => `<li style="top:${8 + i * 30}px;${c > 46 ? `right:calc(${pc(COLS - c)} - ${half} + 4px)` : `left:calc(${pc(c)} + ${half} + 6px)`}">${cols[c].replace(/&/g, '&amp;').replace(/</g, '&lt;')}</li>`).join('') };
}
