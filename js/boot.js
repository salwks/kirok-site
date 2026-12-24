// 입체로 보일지 평면으로 보일지 첫 그림 전에 정한다. 그림 장치가 없거나 느리면, 화면이 낮으면, 고대비 모드면 평면.
(function () {
  var ok = false; try { var c = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); ok = !!c; var x = c && c.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { ok = false; }
  window.kirokSpace = function () { return ok && innerHeight >= 560 && innerWidth >= 300 && !matchMedia('(forced-colors: active)').matches; };
  document.documentElement.className = window.kirokSpace() ? 'js space' : 'js flat';
})();
