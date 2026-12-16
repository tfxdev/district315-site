(function () {
  var M = window.MEMBER || { claims: [], groupTargets: {} };
  var KEY = 'district315-claims';
  var GROUP_NAMES = { A: 'Group A (Administrative Activities)', B: 'Group B (Fund Raising Activities)', C: 'Group C (Permanent Project Activities)', D: 'Group D (Major Service Activities)' };
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function localClaims() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function allClaims() { return localClaims().concat(M.claims).sort(function (a, b) { return b.date.localeCompare(a.date); }); }
  var STATUS = { 'Approved': 'bg-lion-600 text-white', 'Pending review': 'bg-gold text-ink', 'Returned': 'bg-coral text-white', 'Draft': 'bg-slate-200 text-ink' };
  function pill(s) { return '<span class="inline-block px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider ' + (STATUS[s] || STATUS.Draft) + '">' + esc(s) + '</span>'; }
  function totals(list) {
    var approved = 0, pending = 0;
    list.forEach(function (c) { if (c.status === 'Approved') approved += c.points; if (c.status === 'Pending review') pending += c.points; });
    return { approved: approved, pending: pending, claims: list.length };
  }

  var page = document.body.getAttribute('data-page') || location.pathname.split('/').pop();
  var list = allClaims();

  if (document.getElementById('claim-rows')) {
    var stats = totals(list);
    document.getElementById('claim-stats').innerHTML = [
      ['Claims sent', stats.claims, 'bg-lion-600 text-white', 'text-white/80', 'text-white'], ['Approved points', stats.approved, 'bg-gold text-ink', 'text-ink/75', 'text-ink'], ['Pending points', stats.pending, 'bg-purple text-white', 'text-white/80', 'text-white'],
      ['Needs action', list.filter(function (c) { return c.status === 'Returned'; }).length, 'bg-coral text-white', 'text-white/80', 'text-white']
    ].map(function (x) { return '<div class="' + x[2] + ' p-5"><p class="text-xs font-bold uppercase tracking-wider ' + x[3] + '">' + x[0] + '</p><p class="mt-2 text-3xl font-black ' + x[4] + '">' + x[1] + '</p></div>'; }).join('');
    var filters = ['All', 'Approved', 'Pending review', 'Returned'], current = 'All';
    function draw() {
      var rows = list.filter(function (c) { return current === 'All' || c.status === current; });
      document.getElementById('claim-rows').innerHTML = rows.length ? rows.map(function (c) {
        return '<tr class="border-b border-slate-200 hover:bg-mist"><td class="py-4 pr-4 font-extrabold text-ink">' + esc(c.id) + '</td><td class="py-4 pr-4">' + esc(c.date) + '</td><td class="py-4 pr-4">' + esc(c.sub) + ' · ' + esc(GROUP_NAMES[c.group] || c.group) + '</td><td class="py-4 pr-4">' + c.count + '</td><td class="py-4 pr-4 font-black text-ink">' + c.points + '</td><td class="py-4 pr-4">' + pill(c.status) + '</td><td class="py-4 text-right"><a href="claim-detail.html?id=' + encodeURIComponent(c.id) + '" class="font-bold text-purple hover:underline">Open</a></td></tr>';
      }).join('') : '<tr><td colspan="7" class="py-10 text-center text-slate-500">No claims in this view.</td></tr>';
      document.querySelectorAll('#claim-filters button').forEach(function (b) {
        var on = b.getAttribute('data-f') === current;
        b.className = 'px-4 py-2 text-sm font-bold border-2 ' + (on ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-slate-200 hover:border-lion-600');
      });
    }
    document.getElementById('claim-filters').innerHTML = filters.map(function (f) { return '<button type="button" data-f="' + f + '">' + f + '</button>'; }).join('');
    document.getElementById('claim-filters').addEventListener('click', function (e) { var f = e.target.getAttribute('data-f'); if (f) { current = f; draw(); } });
    draw();
  }

  if (document.getElementById('pts-approved')) {
    var t = totals(list);
    document.getElementById('pts-approved').textContent = t.approved;
    document.getElementById('pts-pending').textContent = t.pending;
    document.getElementById('pts-claims').textContent = t.claims;
    var groups = ['A', 'B', 'C', 'D'];
    document.getElementById('group-progress').innerHTML = groups.map(function (g) {
      var got = list.filter(function (c) { return c.group === g && c.status === 'Approved'; }).reduce(function (a, c) { return a + c.points; }, 0);
      var target = M.groupTargets[g] || 100, pct = Math.min(100, Math.round(got / target * 100));
      var BAR = { A: 'bg-lion-600', B: 'bg-gold', C: 'bg-purple', D: 'bg-coral' }[g];
      return '<div><div class="flex items-end justify-between gap-4"><p class="font-extrabold text-ink">' + esc(GROUP_NAMES[g]) + '</p><p class="text-sm font-bold text-slate-600">' + got + ' of ' + target + ' points</p></div>' +
        '<div class="mt-3 h-3 w-full bg-slate-200"><div class="h-3 ' + BAR + '" style="width:' + pct + '%"></div></div></div>';
    }).join('');
  }

  if (document.getElementById('hist-rows')) {
    var sorted = list.filter(function (c) { return c.status === 'Approved'; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    var run = 0;
    var box = document.getElementById('hist-totals');
    if (box) {
      var today = new Date(), y = today.getFullYear(), m = today.getMonth();
      var iso = function (d) { return d.toISOString().slice(0, 10); };
      var monthStart = iso(new Date(y, m, 1)), qStart = iso(new Date(y, Math.floor(m / 3) * 3, 1));
      var lionStart = iso(new Date(m >= 6 ? y : y - 1, 6, 1));
      var sum = function (from) { return sorted.filter(function (c) { return c.date >= from; }).reduce(function (a, c) { return a + c.points; }, 0); };
      var cards = [['This month', sum(monthStart), 'bg-lion-600 text-white', 'text-white/80', 'text-white'],
        ['This quarter', sum(qStart), 'bg-gold text-ink', 'text-ink/75', 'text-ink'],
        ['Lion year 2026-27', sum(lionStart), 'bg-purple text-white', 'text-white/80', 'text-white'],
        ['Lifetime', sum('0000-00-00'), 'bg-coral text-white', 'text-white/80', 'text-white']];
      box.innerHTML = cards.map(function (x) { return '<div class="' + x[2] + ' p-5"><p class="text-xs font-bold uppercase tracking-wider ' + x[3] + '">' + x[0] + '</p><p class="mt-2 text-3xl font-black ' + x[4] + '">' + x[1] + '</p></div>'; }).join('');
    }
    document.getElementById('hist-rows').innerHTML = sorted.length ? sorted.map(function (c) {
      run += c.points;
      return '<tr class="border-b border-slate-200"><td class="py-4 pr-4">' + esc(c.date) + '</td><td class="py-4 pr-4 font-bold text-ink">' + esc(c.sub) + ' approved</td><td class="py-4 pr-4 text-slate-600">' + esc(c.id) + '</td><td class="py-4 pr-4 text-right font-black text-ink">+' + c.points + '</td><td class="py-4 text-right font-black text-purple">' + run + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="py-10 text-center text-slate-500">No approved points yet.</td></tr>';
  }

  if (document.getElementById('detail')) {
    var id = new URLSearchParams(location.search).get('id');
    var c = list.filter(function (x) { return x.id === id; })[0] || list[0];
    if (!c) { document.getElementById('detail').innerHTML = '<p class="text-slate-600">No claim found.</p>'; return; }
    document.getElementById('detail').innerHTML = '<div class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><p class="text-xs font-extrabold uppercase tracking-[.2em] text-purple">Claim ' + esc(c.id) + '</p><h1 class="mt-2 text-3xl font-black text-ink">' + esc(c.sub) + ' · ' + esc(GROUP_NAMES[c.group] || c.group) + '</h1><p class="mt-2 text-slate-600">Activity date ' + esc(c.date) + ' · ' + c.count + ' activit' + (c.count > 1 ? 'ies' : 'y') + '</p></div><div class="text-right">' + pill(c.status) + '<p class="mt-3 text-4xl font-black text-ink">' + c.points + '</p><p class="text-xs font-bold uppercase tracking-wider text-slate-500">points</p></div></div>';
    var photos = [];
    for (var i = 0; i < c.photos; i++) photos.push('images/lions/' + ['tree-planting.jpg', 'relief-shelters.jpg', 'youth-activity.jpg'][i % 3]);
    document.getElementById('detail-photos').innerHTML = photos.map(function (p, i) { return '<button type="button" class="lb-open group relative aspect-[4/3] overflow-hidden bg-mist" data-src="' + p + '" data-alt="Evidence photo ' + (i + 1) + '" aria-label="Open evidence photo ' + (i + 1) + '"><img src="' + p + '" alt="Evidence photo ' + (i + 1) + '" class="h-full w-full object-cover transition duration-500 group-hover:scale-105">'+ '<span aria-hidden="true" style="position:absolute;right:10px;bottom:10px;display:grid;place-items:center;width:40px;height:40px;background:#FFC315;color:#00338D"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span></button>'; }).join('');
    document.getElementById('detail-photos').addEventListener('click', function (e) {
      var b = e.target.closest('.lb-open'); if (!b) return;
      var o = document.createElement('div');
      o.id = 'lb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
      o.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(13,34,64,.94);overflow:hidden';
      o.innerHTML = '<div id="lb-stage" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none"><img id="lb-img" src="' + b.getAttribute('data-src') + '" alt="' + b.getAttribute('data-alt') + '" draggable="false" style="max-width:92vw;max-height:88vh;object-fit:contain;border:4px solid #FFC315;transform-origin:center center;user-select:none"></div>' +
        '<div style="position:absolute;right:20px;bottom:20px;display:flex;gap:8px"><button type="button" data-z="-0.5" style="background:#FFC315;color:#00338D;border:0;width:44px;height:44px;font-size:24px;font-weight:900;cursor:pointer">&minus;</button><button type="button" data-z="reset" style="background:#FFC315;color:#00338D;border:0;height:44px;padding:0 14px;font-weight:900;cursor:pointer">Reset</button><button type="button" data-z="0.5" style="background:#FFC315;color:#00338D;border:0;width:44px;height:44px;font-size:24px;font-weight:900;cursor:pointer">+</button></div>' +
        '<button type="button" id="lb-close" aria-label="Close" style="position:absolute;top:18px;right:22px;background:#FFC315;color:#00338D;border:0;width:44px;height:44px;font-size:26px;font-weight:900;cursor:pointer">&times;</button>';
      document.body.appendChild(o);
      var img = o.querySelector('#lb-img'), stage = o.querySelector('#lb-stage');
      var items = Array.prototype.slice.call(document.querySelectorAll('#detail-photos .lb-open'));
      var idx = items.indexOf(b), scale = 1, x = 0, y = 0, drag = null, startX = 0, moved = false;
      var nav = document.createElement('div');
      nav.style.cssText = 'position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;justify-content:space-between;padding:0 16px;pointer-events:none';
      nav.innerHTML = '<button type="button" data-go="-1" aria-label="Previous photo" style="pointer-events:auto;background:#FFC315;color:#00338D;border:0;width:48px;height:48px;font-size:28px;font-weight:900;cursor:pointer">&lsaquo;</button><button type="button" data-go="1" aria-label="Next photo" style="pointer-events:auto;background:#FFC315;color:#00338D;border:0;width:48px;height:48px;font-size:28px;font-weight:900;cursor:pointer">&rsaquo;</button>';
      o.appendChild(nav);
      var counter = document.createElement('p');
      counter.style.cssText = 'position:absolute;left:20px;bottom:24px;color:#fff;font-weight:700;font-size:14px;margin:0';
      o.appendChild(counter);
      function show(n) { idx = (n + items.length) % items.length; img.src = items[idx].getAttribute('data-src'); img.alt = items[idx].getAttribute('data-alt'); scale = 1; x = 0; y = 0; apply(); counter.textContent = (idx + 1) + ' / ' + items.length; }
      nav.querySelectorAll('[data-go]').forEach(function (btn) { btn.addEventListener('click', function () { show(idx + Number(btn.getAttribute('data-go'))); }); });
      show(idx);
      function apply() { img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'; }
      function zoom(by) { scale = Math.max(0.5, Math.min(12, scale + by)); if (scale <= 1) { x = 0; y = 0; } apply(); }
      stage.addEventListener('wheel', function (ev) { ev.preventDefault(); zoom(ev.deltaY < 0 ? 0.2 : -0.2); }, { passive: false });
      o.querySelectorAll('[data-z]').forEach(function (btn) {
        btn.addEventListener('click', function () { var v = btn.getAttribute('data-z'); if (v === 'reset') { scale = 1; x = 0; y = 0; apply(); } else { zoom(parseFloat(v)); } });
      });
      stage.addEventListener('pointerdown', function (ev) { drag = { sx: ev.clientX - x, sy: ev.clientY - y }; startX = ev.clientX; moved = false; stage.setPointerCapture(ev.pointerId); stage.style.cursor = 'grabbing'; });
      stage.addEventListener('pointermove', function (ev) { if (!drag) return; if (scale <= 1) return; x = ev.clientX - drag.sx; y = ev.clientY - drag.sy; apply(); });
      stage.addEventListener('pointerup', function (ev) { if (drag && scale <= 1) { var dx = ev.clientX - startX; if (Math.abs(dx) > 60) { show(idx + (dx < 0 ? 1 : -1)); } } drag = null; stage.style.cursor = 'grab'; });
      o.querySelector('#lb-close').addEventListener('click', function () { o.remove(); });
    });
    document.getElementById('detail-notes').textContent = c.note || 'No notes yet.';
  }
})();
