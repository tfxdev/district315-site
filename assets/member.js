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
      ['Claims sent', stats.claims, 'border-azure'], ['Approved points', stats.approved, 'border-gold'], ['Pending points', stats.pending, 'border-coral'],
      ['Needs action', list.filter(function (c) { return c.status === 'Returned'; }).length, 'border-ink']
    ].map(function (x) { return '<div class="border-t-4 ' + x[2] + ' bg-mist p-5"><p class="text-xs font-bold uppercase tracking-wider text-slate-500">' + x[0] + '</p><p class="mt-2 text-3xl font-black text-ink">' + x[1] + '</p></div>'; }).join('');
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
      return '<div><div class="flex items-end justify-between gap-4"><p class="font-extrabold text-ink">' + esc(GROUP_NAMES[g]) + '</p><p class="text-sm font-bold text-slate-600">' + got + ' of ' + target + ' points</p></div>' +
        '<div class="mt-3 h-3 w-full bg-slate-200"><div class="h-3 bg-lion-600" style="width:' + pct + '%"></div></div></div>';
    }).join('');
  }

  if (document.getElementById('hist-rows')) {
    var sorted = list.filter(function (c) { return c.status === 'Approved'; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    var run = 0;
    document.getElementById('hist-rows').innerHTML = sorted.length ? sorted.map(function (c) {
      run += c.points;
      return '<tr class="border-b border-slate-200"><td class="py-4 pr-4">' + esc(c.date) + '</td><td class="py-4 pr-4 font-bold text-ink">' + esc(c.sub) + ' approved</td><td class="py-4 pr-4 text-slate-600">' + esc(c.id) + '</td><td class="py-4 pr-4 text-right font-black text-ink">+' + c.points + '</td><td class="py-4 text-right font-black text-lion-600">' + run + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="py-10 text-center text-slate-500">No approved points yet.</td></tr>';
  }

  if (document.getElementById('detail')) {
    var id = new URLSearchParams(location.search).get('id');
    var c = list.filter(function (x) { return x.id === id; })[0] || list[0];
    if (!c) { document.getElementById('detail').innerHTML = '<p class="text-slate-600">No claim found.</p>'; return; }
    document.getElementById('detail').innerHTML = '<div class="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><p class="text-xs font-extrabold uppercase tracking-[.2em] text-purple">Claim ' + esc(c.id) + '</p><h1 class="mt-2 text-3xl font-black text-ink">' + esc(c.sub) + ' · ' + esc(GROUP_NAMES[c.group] || c.group) + '</h1><p class="mt-2 text-slate-600">Activity date ' + esc(c.date) + ' · ' + c.count + ' activit' + (c.count > 1 ? 'ies' : 'y') + '</p></div><div class="text-right">' + pill(c.status) + '<p class="mt-3 text-4xl font-black text-ink">' + c.points + '</p><p class="text-xs font-bold uppercase tracking-wider text-slate-500">points</p></div></div>';
    var photos = [];
    for (var i = 0; i < c.photos; i++) photos.push('images/lions/' + ['tree-planting.jpg', 'relief-shelters.jpg', 'youth-activity.jpg'][i % 3]);
    document.getElementById('detail-photos').innerHTML = photos.map(function (p, i) { return '<div class="aspect-[4/3] overflow-hidden bg-mist"><img src="' + p + '" alt="Evidence photo ' + (i + 1) + '" class="h-full w-full object-cover"></div>'; }).join('');
    document.getElementById('detail-notes').textContent = c.note || 'No notes yet.';
  }
})();
