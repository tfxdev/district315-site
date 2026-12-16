(function () {
  if (window.__lionTop) return; window.__lionTop = true;
  var st = document.createElement('style');
  st.textContent = '#lt-btn{position:fixed;right:20px;bottom:20px;z-index:94;width:48px;height:48px;background:#0D2240;color:#FFC315;border:2px solid #FFC315;display:grid;place-items:center;cursor:pointer;opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .25s ease,transform .25s ease,visibility .25s}' +
    '#lt-btn.show{opacity:1;visibility:visible;transform:none}' +
    '#lt-btn:hover{background:#7A2582;border-color:#FFC315}' +
    '#lt-btn svg{width:22px;height:22px}';
  document.head.appendChild(st);
  var b = document.createElement('button');
  b.id = 'lt-btn'; b.type = 'button'; b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  document.body.appendChild(b);
  function onScroll() { b.classList.toggle('show', window.scrollY > 400); }
  window.addEventListener('scroll', onScroll, { passive: true });
  b.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  onScroll();
})();
