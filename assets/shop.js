(function () {
  var KEY = 'district315-shop-cart';
  var P = window.SHOP_PRODUCTS || {};
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function count() { return Object.keys(cart).reduce(function (a, k) { return a + cart[k]; }, 0); }
  var panel = document.getElementById('cart-panel');
  var overlay = document.getElementById('cart-overlay');
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function render() {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = count(); });
    var ids = Object.keys(cart);
    var box = document.getElementById('cart-items');
    document.getElementById('cart-send').disabled = ids.length === 0;
    if (!ids.length) {
      box.innerHTML = '<p class="py-10 text-center text-sm text-slate-500">Your order is empty. Add products from the catalogue.</p>';
      return;
    }
    box.innerHTML = ids.map(function (id) {
      var p = P[id];
      return '<div class="flex items-center gap-4 border-b border-slate-100 py-4">' +
        '<div class="min-w-0 flex-1"><p class="font-bold text-ink">' + esc(p.name) + '</p><p class="text-xs text-slate-500">' + esc(p.cat) + '</p></div>' +
        '<div class="flex items-center border border-slate-200">' +
        '<button type="button" data-qty="-1" data-id="' + id + '" class="px-3 py-1 font-bold" aria-label="Less">&minus;</button>' +
        '<span class="min-w-[2rem] text-center text-sm font-bold">' + cart[id] + '</span>' +
        '<button type="button" data-qty="1" data-id="' + id + '" class="px-3 py-1 font-bold" aria-label="More">+</button></div>' +
        '<button type="button" data-remove="' + id + '" class="text-xs font-semibold text-coral hover:underline">Remove</button></div>';
    }).join('');
  }
  function openCart() {
    panel.classList.remove('translate-x-full'); panel.setAttribute('aria-hidden', 'false');
    overlay.classList.remove('hidden');
  }
  function closeCart() {
    panel.classList.add('translate-x-full'); panel.setAttribute('aria-hidden', 'true');
    overlay.classList.add('hidden');
  }
  function add(id) { cart[id] = (cart[id] || 0) + 1; save(); render(); openCart(); }
  document.querySelectorAll('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () { add(b.getAttribute('data-add')); });
  });
  document.querySelectorAll('[data-open-cart]').forEach(function (b) { b.addEventListener('click', openCart); });
  document.querySelectorAll('[data-close-cart]').forEach(function (b) { b.addEventListener('click', closeCart); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });
  document.getElementById('cart-items').addEventListener('click', function (e) {
    var t = e.target; var id = t.getAttribute('data-id');
    if (t.hasAttribute('data-qty') && id) {
      cart[id] = (cart[id] || 0) + parseInt(t.getAttribute('data-qty'), 10);
      if (cart[id] <= 0) delete cart[id];
      save(); render();
    }
    if (t.hasAttribute('data-remove')) { delete cart[t.getAttribute('data-remove')]; save(); render(); }
  });
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('bg-ink', on); x.classList.toggle('text-white', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.querySelectorAll('#shop-grid .shop-card').forEach(function (c) {
        c.style.display = (f === 'all' || c.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  });
  document.getElementById('cart-send').addEventListener('click', function () {
    var lines = Object.keys(cart).map(function (id) { return '- ' + P[id].name + ' x' + cart[id]; });
    var body = 'Hello,\n\nI would like to request the following items:\n' + lines.join('\n') +
      '\n\nPlease confirm price, payment and delivery.\n\nName:\nClub:\nPhone:';
    window.location.href = 'mailto:district315a2@gmail.com?subject=' + encodeURIComponent('Shop order request') +
      '&body=' + encodeURIComponent(body);
  });
  render();
})();
