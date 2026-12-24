import { hero } from './hero.js';
import { scatter } from './scatter.js';
import { end, field, gap, product, seal, time } from './scenes.js';
// 한 장면이 실패해도 다른 장면은 움직인다
for (const start of [hero, scatter, gap, time, seal, product, field, end]) { try { start(); } catch (e) { console.error(start.name, e); } }
