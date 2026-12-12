/* assets/site.js — progressive enhancements only. No framework. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Hero slider (auto-advance, dots, prev/next, pauses on hover)
  document.querySelectorAll('[data-slider]').forEach((root) => {
    const slides = root.querySelectorAll('.slide');
    const dots = root.querySelectorAll('[data-dot]');
    let i = 0, timer = null;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
      // progress line: restart the fill for each slide (matches the 6.5s auto-advance)
      const bar = root.querySelector('[data-progress]');
      if (bar && !reduce) {
        bar.style.transition = 'none'; bar.style.width = '0%';
        void bar.offsetWidth;
        bar.style.transition = 'width 6.5s linear'; bar.style.width = '100%';
      }
    };
    const start = () => { if (!reduce && slides.length > 1) timer = setInterval(() => show(i + 1), 6500); };
    const stop = () => clearInterval(timer);
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); stop(); start(); }));
    root.querySelectorAll('[data-prev]').forEach((b) => b.addEventListener('click', () => { show(i - 1); stop(); start(); }));
    root.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', () => { show(i + 1); stop(); start(); }));
    root.addEventListener('mouseenter', stop); root.addEventListener('mouseleave', start);
    show(0); start();
  });

  // 2. Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (el.dataset.delay || (i % 4) * 90) + 'ms');
    reduce ? el.classList.add('is-in') : io.observe(el);
  });

  // 3. Count-up numbers
  const countIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '';
      countIo.unobserve(el);
      if (reduce) { el.textContent = end.toLocaleString() + suffix; return; }
      const t0 = performance.now(), dur = 1600;
      (function tick(t) {
        const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased).toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach((el) => countIo.observe(el));

  // 4. Nav shadow after scroll
  // 4. Nav shadow after scroll
  const nav = document.getElementById('nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('shadow-soft', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // 5. Mobile menu
  const toggle = document.getElementById('menu-toggle'), menu = document.getElementById('mobile-menu');
  if (toggle && menu) toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('hidden') === false;
    toggle.setAttribute('aria-expanded', open);
  });

  // 6. Directory filter (clubs page): text search + zone chips
  const search = document.getElementById('club-search');
  const cards = document.querySelectorAll('[data-club]');
  const chips = document.querySelectorAll('[data-zone-chip]');
  const empty = document.getElementById('club-empty');
  let zone = 'all';
  function applyFilter() {
    const q = (search ? search.value : '').trim().toLowerCase();
    let shown = 0;
    cards.forEach((c) => {
      const ok = (zone === 'all' || c.dataset.zone === zone) && (!q || c.dataset.club.toLowerCase().includes(q));
      c.classList.toggle('hidden', !ok);
      if (ok) shown++;
    });
    if (empty) empty.classList.toggle('hidden', shown > 0);
    const count = document.getElementById('club-count');
    if (count) count.textContent = shown;
  }
  chips.forEach((chip) => chip.addEventListener('click', () => {
    zone = chip.dataset.zoneChip;
    chips.forEach((c) => c.setAttribute('aria-pressed', c === chip));
    applyFilter();
  }));
  if (search) search.addEventListener('input', applyFilter);

  // 7. Login: visual loading state only (no auth in this design pass)
  const form = document.getElementById('login-form');
  if (form) form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    const label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span><span class="ml-2">Signing in…</span>';
    setTimeout(() => { btn.disabled = false; btn.innerHTML = label; }, 1400);
  });
})();
