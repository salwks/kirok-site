// 방문자가 이 페이지에서 한 일. 메모리에만 있고 밖으로 보내지 않는다.
export const T = JSON.parse(document.getElementById('t').textContent);
export const $ = (id) => document.getElementById(id);
export const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const events = [{ at: new Date(), text: T.end.open }];
export const record = (text) => { events.push({ at: new Date(), text }); dispatchEvent(new CustomEvent('kirok:record')); };
