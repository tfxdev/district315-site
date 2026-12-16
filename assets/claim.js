(function () {
  var G = window.CLAIM_GROUPS || [];
  var $ = function (id) { return document.getElementById(id); };
  var state = { step: 1, group: '', sub: null, count: 1, date: '', photos: [], declared: false };
  var KEY = 'district315-claim-draft';
  var MAX = 5;

  function fillGroups() {
    var sel = $('f-group');
    sel.innerHTML = '<option value="">Choose a group</option>' + G.map(function (g) {
      return '<option value="' + g.id + '">' + g.name + '</option>';
    }).join('');
  }
  function fillSubs() {
    var sel = $('f-sub'), g = G.filter(function (x) { return x.id === state.group; })[0];
    sel.innerHTML = '<option value="">' + (g ? 'Choose a sub-group code' : 'Choose a group first') + '</option>' +
      (g ? g.subs.map(function (s) { return '<option value="' + s.code + '">' + s.code + '</option>'; }).join('') : '');
    sel.disabled = !g;
  }
  function currentSub() {
    var g = G.filter(function (x) { return x.id === state.group; })[0];
    return g ? g.subs.filter(function (s) { return s.code === state.sub; })[0] : null;
  }
  function total() { var s = currentSub(); return s ? s.points * state.count : 0; }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function updateSummary() {
    var g = G.filter(function (x) { return x.id === state.group; })[0];
    var s = currentSub();
    $('sum-group').textContent = g ? g.name : 'No group chosen';
    $('sum-sub').textContent = s ? s.title : 'Sub-group not chosen';
    $('f-title').value = s ? s.title : 'Choose a sub-group';
    $('sum-each').textContent = s ? s.points : 0;
    $('sum-count').textContent = state.count;
    $('sum-total').textContent = total();
    var ok = s && state.count >= 1 && state.date;
    $('sum-status').textContent = state.step === 3 ? 'Ready to submit' : (ok ? 'In progress' : 'Draft');
    $('sum-status').style.color = ok ? '#FFC315' : '';
  }
  function renderSteps(n) {
    var TICK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
    document.querySelectorAll('.step-tab').forEach(function (t) {
      var k = Number(t.getAttribute('data-step')), cur = k === n, done = k < n;
      t.style.position = 'relative';
      // done = deep button blue, active = light blue, upcoming = white
      if (done) { t.style.background = '#00338D'; t.style.color = '#ffffff'; t.style.borderTopColor = '#FFC315'; }
      else if (cur) { t.style.background = '#EAF0FA'; t.style.color = '#0D2240'; t.style.borderTopColor = '#00338D'; }
      else { t.style.background = '#ffffff'; t.style.color = '#0D2240'; t.style.borderTopColor = '#CBD5E1'; }
      var lab = t.querySelector('p');
      lab.style.color = done ? '#FFC315' : (cur ? '#00338D' : '#64748B');
      var title = t.querySelectorAll('p')[1]; if (title) title.style.color = done ? '#ffffff' : '#0D2240';
      var tick = t.querySelector('.tick');
      if (done) {
        if (!tick) { tick = document.createElement('span'); tick.className = 'tick'; t.appendChild(tick); }
        tick.style.cssText = 'position:absolute;right:-16px;bottom:-20px;width:112px;height:112px;border-radius:50%;background:rgba(255,255,255,.14);color:rgba(255,255,255,.35);display:grid;place-items:center;pointer-events:none';
        tick.innerHTML = TICK.replace('width="16" height="16"','width="52" height="52"').replace('stroke-width="3"','stroke-width="3"');
      } else if (tick) { tick.remove(); }
    });
  }
  function setStep(n) {
    state.step = n;
    document.querySelectorAll('.claim-panel[data-panel]').forEach(function (p) {
      p.classList.toggle('hidden', Number(p.getAttribute('data-panel')) !== n);
    });
    renderSteps(n);
    if (n === 3) renderReview();
    updateSummary(); save();
    window.scrollTo({ top: document.getElementById('claim-steps').getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  }
  function step1Valid() {
    var d = $('f-date').value;
    if (!state.group) return 'Choose a group.';
    if (!state.sub) return 'Choose a sub-group code.';
    if (!(state.count >= 1)) return 'Enter at least one activity.';
    if (!d) return 'Choose the activity date.';
    if (d > new Date().toISOString().slice(0, 10)) return 'The activity date cannot be in the future.';
    return '';
  }
  function renderPhotos() {
    var grid = $('photo-grid');
    grid.innerHTML = state.photos.map(function (p, i) {
      return '<div class="relative aspect-[4/3] overflow-hidden bg-mist"><img src="' + p.url + '" alt="Evidence photo ' + (i + 1) + '" class="h-full w-full object-cover">' +
        '<span class="absolute left-2 top-2 bg-white px-2 py-0.5 text-xs font-extrabold text-ink">' + (i + 1) + '</span>' +
        '<button type="button" data-remove="' + i + '" class="absolute right-2 top-2 bg-ink px-2 py-0.5 text-xs font-bold text-white" aria-label="Remove photo ' + (i + 1) + '">Remove</button></div>';
    }).join('');
    var n = state.photos.length;
    $('photo-msg').textContent = n === 0 ? 'No photos yet. At least one is needed.' : (n + ' photo' + (n > 1 ? 's' : '') + ' added. ' + (MAX - n) + ' more allowed.');
    $('photo-msg').className = 'mt-3 text-sm font-bold ' + (n ? 'text-lion-600' : 'text-slate-500');
    $('evidence-next').disabled = n < 1;
    $('dropzone').classList.toggle('opacity-50', n >= MAX);
  }
  function addFiles(files) {
    Array.prototype.slice.call(files).forEach(function (f) {
      if (state.photos.length >= MAX || !/^image\//.test(f.type) || f.size > 10 * 1024 * 1024) return;
      state.photos.push({ name: f.name, url: URL.createObjectURL(f) });
    });
    renderPhotos(); updateSummary(); save();
  }
  function renderReview() {
    var s = currentSub(), g = G.filter(function (x) { return x.id === state.group; })[0];
    var rows = [['Group', g ? g.name : '-'], ['Sub-group', s ? s.title : '-'], ['Activity date', state.date || '-'],
      ['Activities', state.count], ['Points each', s ? s.points : 0], ['Total claim points', total()], ['Evidence photos', state.photos.length]];
    $('review').innerHTML = rows.map(function (r) {
      return '<div class="flex items-center justify-between border-b border-slate-200 py-4"><span class="text-sm text-slate-500">' + r[0] + '</span><span class="font-extrabold text-ink">' + esc(r[1]) + '</span></div>';
    }).join('');
    $('submit-claim').disabled = !$('f-declare').checked;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ group: state.group, sub: state.sub, count: state.count, date: state.date })); } catch (e) {}
  }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!d) return;
      state.group = d.group || ''; state.sub = d.sub || null; state.count = d.count || 1; state.date = d.date || '';
      $('f-group').value = state.group; fillSubs(); $('f-sub').value = state.sub || '';
      $('f-count').value = state.count; $('f-date').value = state.date;
    } catch (e) {}
  }

  fillGroups(); load(); fillSubs();
  if (state.group) $('f-group').value = state.group;
  if (state.sub) $('f-sub').value = state.sub;
  var today = new Date().toISOString().slice(0, 10); $('f-date').max = today;

  $('f-group').addEventListener('change', function () { state.group = this.value; state.sub = null; fillSubs(); updateSummary(); save(); });
  $('f-sub').addEventListener('change', function () { state.sub = this.value || null; updateSummary(); save(); });
  $('f-count').addEventListener('input', function () { state.count = Math.max(1, Math.min(50, parseInt(this.value, 10) || 1)); updateSummary(); save(); });
  $('f-date').addEventListener('change', function () { state.date = this.value; updateSummary(); save(); });
  document.querySelectorAll('[data-next]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (state.step === 1) { var e = step1Valid(); if (e) { alert(e); return; } }
      setStep(Math.min(3, state.step + 1));
    });
  });
  document.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { setStep(Math.max(1, state.step - 1)); }); });
  var dz = $('dropzone'), inp = $('f-photos');
  inp.addEventListener('change', function () { addFiles(this.files); this.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('bg-lion-50'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('bg-lion-50'); }); });
  dz.addEventListener('drop', function (e) { addFiles(e.dataTransfer.files); });
  $('photo-grid').addEventListener('click', function (e) {
    var i = e.target.getAttribute('data-remove');
    if (i !== null) { state.photos.splice(Number(i), 1); renderPhotos(); updateSummary(); }
  });
  $('f-declare').addEventListener('change', function () { state.declared = this.checked; $('submit-claim').disabled = !this.checked; });
  $('submit-claim').addEventListener('click', function () {
    var ref = 'CC-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
    $('claim-ref').textContent = ref;
    try {
      var sub = currentSub(), arr = JSON.parse(localStorage.getItem('district315-claims') || '[]');
      arr.unshift({ id: ref, date: state.date, group: state.group, sub: state.sub, title: sub ? sub.title : '', points: total(), count: state.count, status: 'Pending review', photos: state.photos.length, note: 'Waiting for a reviewer.' });
      localStorage.setItem('district315-claims', JSON.stringify(arr));
    } catch (e) {}
    document.querySelectorAll('.claim-panel[data-panel]').forEach(function (p) { p.classList.add('hidden'); });
    $('claim-done').classList.remove('hidden');
    $('sum-status').textContent = 'Submitted: pending review';
    renderSteps(4);
    try { localStorage.removeItem(KEY); } catch (e) {}
    window.scrollTo({ top: $('claim-done').getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  });
  $('new-claim').addEventListener('click', function () { location.reload(); });
  setStep(1);
})();
