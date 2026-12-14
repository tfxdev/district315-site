(function () {
  if (window.__lionChat) return; window.__lionChat = true;
  var css = [
    '#lc-btn{position:fixed;left:20px;bottom:20px;z-index:95;height:52px;padding:0 20px 0 8px;border-radius:999px;background:#FFCF06;color:#0D2240;border:0;display:flex;align-items:center;gap:10px;cursor:pointer;font-family:Roboto,Helvetica,Arial,sans-serif;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;transition:background .2s ease,transform .2s ease}',
    '#lc-btn:hover{background:#EBB700;transform:translateY(-1px)}',
    '#lc-btn .lc-ico{width:38px;height:38px;border-radius:999px;background:#0D2240;color:#FFCF06;display:grid;place-items:center}',
    '#lc-btn .lc-ico svg{width:20px;height:20px}',
    '#lc-btn .lc-dot{width:8px;height:8px;border-radius:999px;background:#0D2240;margin-left:2px}',
    '#lc-panel{position:fixed;left:20px;bottom:88px;z-index:96;width:min(370px,calc(100vw - 40px));height:min(520px,calc(100vh - 140px));background:#fff;border:1px solid #CBD5E1;display:none;flex-direction:column;font-family:Roboto,Helvetica,Arial,sans-serif}',
    '#lc-panel.open{display:flex}',
    '#lc-head{background:#fff;color:#0D2240;padding:16px;display:flex;align-items:center;gap:12px;border-bottom:3px solid #FFCF06}',
    '#lc-head .lc-av{width:36px;height:36px;background:#0D2240;color:#FFCF06;display:grid;place-items:center;flex-shrink:0}',
    '#lc-head .lc-av svg{width:20px;height:20px}',
    '#lc-head b{display:block;font-size:14px;letter-spacing:.06em;text-transform:uppercase}',
    '#lc-head span{display:block;font-size:11px;color:#64748B;margin-top:2px}',
    '#lc-head .lc-sp{flex:1}',
    '#lc-close{background:none;border:0;color:#0D2240;font-size:24px;line-height:1;cursor:pointer;padding:4px 6px}',
    '#lc-log{flex:1;overflow-y:auto;padding:16px;background:#fff;display:flex;flex-direction:column;gap:12px}',
    '.lc-row{display:flex;gap:8px;align-items:flex-end}',
    '.lc-row.lc-r{justify-content:flex-end}',
    '.lc-ava{width:24px;height:24px;background:#E6ECF8;color:#00338D;display:grid;place-items:center;flex-shrink:0}',
    '.lc-ava svg{width:14px;height:14px}',
    '.lc-m{max-width:80%;padding:10px 13px;font-size:14px;line-height:1.5}',
    '.lc-bot{background:#E6ECF8;color:#0D2240}',
    '.lc-me{background:#0D2240;color:#fff}',
    '.lc-m a{display:inline-block;margin-top:8px;font-weight:800;color:#00338D;text-decoration:none;border-bottom:2px solid #FFCF06}',
    '.lc-m a:hover{color:#7A2582}',
    '.lc-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 12px;background:#fff}',
    '.lc-chips button{background:#fff;border:1px solid #0D2240;color:#0D2240;font-size:12px;font-weight:700;padding:6px 10px;cursor:pointer}',
    '.lc-chips button:hover{background:#0D2240;color:#fff}',
    '.lc-typing{display:flex;gap:4px;padding:4px 0}',
    '.lc-typing i{width:6px;height:6px;background:#00338D;display:block;animation:lcDot 1s ease-in-out infinite}',
    '.lc-typing i:nth-child(2){animation-delay:.15s}.lc-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes lcDot{0%,100%{opacity:.25}50%{opacity:1}}',
    '#lc-form{display:flex;border-top:1px solid #E2E8F0;background:#fff}',
    '#lc-input{flex:1;border:0;padding:14px;font-size:14px;outline:none;color:#0D2240;min-width:0}',
    '#lc-form button{background:#0D2240;color:#fff;border:0;padding:0 20px;font-weight:800;cursor:pointer;font-size:12px;letter-spacing:.06em;text-transform:uppercase}',
    '#lc-form button:hover{background:#7A2582}',
    '@media (max-width:480px){#lc-btn .lc-txt{display:none}#lc-btn{padding:0 8px}}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.id = 'lc-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Open LION AI chat');
  btn.innerHTML = '<span class="lc-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 4.5V8"/><circle cx="9.2" cy="13.2" r="1.35" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.2" r="1.35" fill="currentColor" stroke="none"/></svg></span><span class="lc-txt">Ask LION AI</span>';

  var panel = document.createElement('div');
  panel.id = 'lc-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'LION AI chat');
  panel.innerHTML = '<div id="lc-head"><div class="lc-av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 4.5V8"/><circle cx="9.2" cy="13.2" r="1.35" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.2" r="1.35" fill="currentColor" stroke="none"/></svg></div><div><b>LION AI</b><span>District 315 A2 assistant</span></div><div class="lc-sp"></div><button id="lc-close" type="button" aria-label="Close chat">&times;</button></div>' +
    '<div id="lc-log"></div>' +
    '<div class="lc-chips"><button type="button" data-q="Clubs">Clubs</button><button type="button" data-q="Events">Events</button><button type="button" data-q="How do I join">Join</button><button type="button" data-q="Donate">Donate</button><button type="button" data-q="Shop">Shop</button></div>' +
    '<form id="lc-form"><input id="lc-input" type="text" placeholder="Ask about clubs, events, joining..." autocomplete="off" aria-label="Your question"><button type="submit">Send</button></form>';

  document.body.appendChild(btn); document.body.appendChild(panel);

  var log = document.getElementById('lc-log');
  var form = document.getElementById('lc-form');
  var input = document.getElementById('lc-input');
  var rules = [
    { k: /hello|hi\b|hey|salam|assalam/i, a: 'Hello! Ask me about clubs, events, joining, donating, or district leaders.' },
    { k: /club|find|zone|branch/i, a: 'You can search the club directory by name or zone.', link: ['Open the club directory', 'clubs.html'] },
    { k: /event|calend|upcoming|meeting/i, a: 'District and club events are listed on the district calendar.', link: ['Open the event calendar', 'district-calendar.html'] },
    { k: /join|member|become/i, a: 'To join a Lions club, find a club near you and contact its president.', link: ['Find a club', 'clubs.html'] },
    { k: /shop|merch|buy|order|t-shirt|polo|pin/i, a: 'The district shop has apparel, pins and club supplies. Orders are confirmed by the district office.', link: ['Open the shop', 'shop.html'] },
    { k: /donat|give|fund|lcif|grant/i, a: 'You can support LCIF grants and programs through the official donation page.', link: ['Donate to LCIF', 'https://www.lionsclubs.org/en/donate'] },
    { k: /governor|dg|leader|lead|team/i, a: 'The District Governor and district team are listed on the homepage.', link: ['See the leadership', 'index.html#leadership'] },
    { k: /project|service|help|volunteer/i, a: 'Current service projects are listed on the homepage.', link: ['See service projects', 'index.html#projects'] },
    { k: /contact|email|phone|office/i, a: 'You can reach the district office through the contact section.', link: ['Contact the district', 'contact.html'] }
  ];
  var fallback = { a: "I don't have a good answer for that yet. Try asking about clubs, events, joining, donating or the shop." };

  var AVA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 4.5V8"/><circle cx="9.2" cy="13.2" r="1.35" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13.2" r="1.35" fill="currentColor" stroke="none"/></svg>';
  function bubble(who, text, link) {
    var row = document.createElement('div'); row.className = 'lc-row' + (who === 'me' ? ' lc-r' : '');
    if (who !== 'me') { var av = document.createElement('div'); av.className = 'lc-ava'; av.innerHTML = AVA; row.appendChild(av); }
    var d = document.createElement('div'); d.className = 'lc-m ' + (who === 'me' ? 'lc-me' : 'lc-bot');
    d.textContent = text;
    if (link) {
      var a = document.createElement('a'); a.href = link[1]; a.textContent = link[0] + ' \u2192';
      if (/^https?:/.test(link[1])) { a.target = '_blank'; a.rel = 'noopener'; }
      d.appendChild(a);
    }
    row.appendChild(d); log.appendChild(row); log.scrollTop = log.scrollHeight;
  }
  function typing() {
    var row = document.createElement('div'); row.className = 'lc-row';
    row.innerHTML = '<div class="lc-ava">' + AVA + '</div><div class="lc-m lc-bot"><div class="lc-typing"><i></i><i></i><i></i></div></div>';
    log.appendChild(row); log.scrollTop = log.scrollHeight; return row;
  }
  function ask(q) {
    var t = (q || '').trim(); if (!t) return;
    bubble('me', t);
    var tp = typing();
    var hit = rules.find(function (r) { return r.k.test(t); }) || fallback;
    setTimeout(function () { tp.remove(); bubble('bot', hit.a, hit.link); }, 700);
  }
  function open() { panel.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); setTimeout(function () { input.focus(); }, 50); }
  function close() { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function () { panel.classList.contains('open') ? close() : open(); });
  document.getElementById('lc-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  panel.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { ask(b.getAttribute('data-q')); }); });
  bubble('bot', 'Hello, I am LION AI. How can I help you with District 315 A2 today?');
})();
