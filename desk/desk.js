/* IEC Suite — shared shell: nav, clock, themes, sign-out, helpers. */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','&lt;':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DESK = '/desk';
const avatarFor = name => DESK + '/assets/team/' + String(name || '').toLowerCase().replace(/[^a-z]/g, '') + '.jpg';

/* ---- nav + the Office module registry ----
   NAV_GROUPS is the single source of truth for what the Office
   contains: the sidebar renders it, and Muse's Office (desk/
   office.html) renders its "Your office" grid from it — that grid
   carries the rearrange controls (drag / hide / reset, saved via
   api/office-layout.js). The standalone Organizer page was
   retired 2026-11-09: the Suite Lobby is home, with one office per asset (December 23, 2026 rearrange). Ids must
   match the allowlist in api/office-layout.js. */
const NAV_GROUPS = [
  { sec: 'Lobby', items: [
    { id: 'home', href: '/', icon: '🏠', label: 'Lobby', page: 'home', desc: 'Suite control panel — decisions waiting, every office, today, and quick actions.' },
    { id: 'super-admin', href: '/desk/super-admin.html', icon: '👑', label: 'Super Admin', page: 'super-admin', desc: 'Control panel for Super Admin of all IEC assets — one Suite sign-in, no second login.' },
  ]},
  { sec: 'Offices', items: [
    { id: 'office-insnapp-auto', href: '/desk/offices/insnapp-auto.html', icon: '🚗', label: 'INSNAPP Auto Office', page: 'office-insnapp-auto', desc: 'Tenants, drivers, store status, and Super Admin dispatch.' },
    { id: 'office-iec', href: '/desk/offices/iec.html', icon: '🏛️', label: 'IEC Office', page: 'office-iec', desc: 'Company record, SAM and CAGE, data network, and partners.' },
    { id: 'office-medexec', href: '/desk/offices/medexec.html', icon: '🩺', label: 'MEDEXEC Office', page: 'office-medexec', desc: 'Demo, expert registry, accuracy audit, and threat watch.' },
    { id: 'office-curavia', href: '/desk/offices/curavia.html', icon: '💙', label: 'CURAVIA / CURA6 Office', page: 'office-curavia', desc: 'Pilot readiness, program fees, and signatures waiting.' },
    { id: 'office-arbexec', href: '/desk/offices/arbexec.html', icon: '⚖️', label: 'ARBEXEC Office', page: 'office-arbexec', desc: 'Hospital principals, cases, and the IDR watch.' },
    { id: 'office-insnapp', href: '/desk/offices/insnapp.html', icon: '📱', label: 'INSNAPP Office', page: 'office-insnapp', desc: 'Appointment recovery, matching, demos, and registry.' },
    { id: 'office-booklens', href: '/desk/offices/booklens.html', icon: '📚', label: 'BookLens Office', page: 'office-booklens', desc: 'Pilot status and users.' },
    { id: 'office-foundation', href: '/desk/offices/foundation.html', icon: '🕊️', label: 'Foundation Office', page: 'office-foundation', desc: 'Dr.Adriana Feliz Foundation,Inc — donations, scholarship, and filings.' },
    { id: 'office-bpc', href: '/desk/offices/bpc.html', icon: '🏥', label: 'Boston Pain Clinic Office', page: 'office-bpc', desc: 'Strategic partner, internal only — website back office and Aprima items.' },
    { id: 'office-fernandez', href: '/desk/offices/fernandez.html', icon: '🇩🇴', label: 'Fernández Office', page: 'office-fernandez', desc: 'Campaign status and the Claudia and counsel gate.' },
  ]},
  { sec: 'People & Partners', items: [
    { id: 'contacts', href: '/desk/contacts.html', icon: '📇', label: 'Contacts', page: 'contacts', badgeId: 'nav-contacts', desc: "Rosa's CRM — people, companies and segments, kept clean." },
    { id: 'contractors-admin', href: '/desk/contractors-admin.html', icon: '🤝', label: 'Partners', page: 'contractors-admin', desc: 'IEC partner portal — partner registrations, agreement + NDA status, activation links, client pipeline, IEC duplicate guard and referral fees.' },
    { id: 'questionnaire-submissions', href: '/desk/questionnaire-submissions.html', icon: '📝', label: 'Questionnaire Submissions', page: 'questionnaire-submissions', desc: 'Every online data-evaluation questionnaire as it lands — segment, business and time received, straight from the database. Read-only.' },
    { id: 'demo-users', href: '/desk/demo-users.html', icon: '🎟️', label: 'Demo Users', page: 'demo-users', desc: 'Demo accounts and the permission matrix for all five assets — plus NDA signings and the activity feed.' },
  ]},
  { sec: 'Money & Deals', items: [
    { id: 'opps', href: '/desk/opportunities.html', icon: '💼', label: 'Dana — Opportunities', page: 'opps', badgeId: 'nav-opps', desc: "Dana's pipeline — scouted employers and data buyers, ranked and followed up." },
    { id: 'dana-followup', href: '/desk/dana-followup.html', icon: '🧭', label: 'Dana — Follow-Up', page: 'dana-followup', desc: "Follow-up board for Dana's buyer scouting — pipeline, decisions, run log." },
    { id: 'deals', href: '/desk/deals.html', icon: '⚖️', label: 'Deals', page: 'deals', desc: "Judy's deal evaluator — verdicts on every scored opportunity." },
    { id: 'data-builder', href: '/desk/data-builder.html', icon: '🧱', label: 'Data Asset Builder', page: 'data-builder', desc: 'Builds buyer-safe specimen packages from data counts — upload a counts document, screen, map, validate, assess (medical & non-medical).' },
    { id: 'trade', href: '/desk/trade.html', icon: '📈', label: 'Trade — PILOT Bot', page: 'trade', desc: "The PILOT trade bot — live crypto desk on Coinbase; stocks desk (Candidate A via Alpaca) in build. Sasha watches it." },
  ]},
  { sec: 'Legal & Records', items: [
    { id: 'docs', href: '/desk/documents.html', icon: '📄', label: 'Documents', page: 'docs', desc: 'Suite documents and files.' },
    { id: 'vault', href: '/desk/vault.html', icon: '🔒', label: 'PDF Vault', page: 'vault', desc: 'The locked PDF vault.' },
    { id: 'zipform', href: '/desk/zipform.html', icon: '📋', label: 'ZipForm', page: 'zipform', desc: 'Blank ZipForm forms library — all 251 MassForms (MAOR) and GBAR forms, in ZipForm order.' },
  ]},
  { sec: 'Agents & Crew', items: [
    { id: 'team', href: '/desk/team.html', icon: '👥', label: 'Team', page: 'team', desc: 'The virtual crew — departments, agents and their briefings.' },
    { id: 'suzy-chat', href: '/desk/suzy-chat.html', icon: '💬', label: 'Chat with Suzy', page: 'suzy-chat', desc: 'Talk to Suzy — she carries the agenda, the briefing and the to-do list.' },
    { id: 'office', href: '/desk/office.html', icon: '🏢', label: "Muse's Office", page: 'office', desc: "Muse's desk — leave work, watch the notes, meet the team she runs." },
    { id: 'news', href: '/desk/news.html', icon: '📰', label: 'News', page: 'news', desc: "What's new in the Suite, plus Piper's daily WIIFM digest." },
    { id: 'growth', href: '/desk/growth.html', icon: '🚀', label: 'Growth 24/7', page: 'growth', desc: 'The always-on growth board — campaigns and funnels.' },
    { id: 'strategy', href: '/desk/strategy.html', icon: '🎯', label: 'Strategy', page: 'strategy', desc: 'Growth strategy and positioning, written down.' },
    { id: 'projects', href: '/desk/projects.html', icon: '📁', label: 'Projects', page: 'projects', desc: 'Every project, tracked in one place.' },
  ]},
  { sec: 'Studio', items: [
    { id: 'meeting', href: '/desk/meeting-room.html', icon: '🎥', label: 'IEC Suite Video Conference', page: 'meeting', desc: 'Start a video conference and send guests an invitation link — plus the 8 AM standup boardroom.' },
    { id: 'podcast-mixer', href: '/desk/podcast-mixer.html', icon: '🎙️', label: 'Podcast Mixer', page: 'podcast-mixer', desc: 'Audio-visual podcast board — two mic channels with volume, noise gate and EQ, camera switching, and recording with separate tracks.' },
    { id: 'virtual', href: '/desk/virtual-office.html', icon: '🏙️', label: 'Virtual Office', page: 'virtual', desc: 'The 3D virtual office floor.' },
    { id: 'games', href: '/desk/games.html', icon: '🏓', label: 'Games', page: 'games', desc: 'Motion Arena — Ping Pong for the TV, phone controllers, and the USB/Android downloads.' },
    { id: 'yt-archive', href: '/desk/yt-archive.html', icon: '📺', label: 'YT Archive', page: 'yt-archive', desc: 'The YouTube archive — library and download jobs.' },
    { id: 'demos', href: '/desk/demos.html', icon: '🖥️', label: 'Demo Launcher', page: 'demos', desc: 'All five asset demos in one place — open any demo and present.' },
  ]},
  { sec: 'Settings', items: [
    { id: 'settings', href: '/desk/settings.html', icon: '⚙️', label: 'Settings', page: 'settings', desc: 'Appearance, layout rearrange, account, and passkey.' },
  ]},
];
const NAV = NAV_GROUPS.flatMap(g => g.items);
const OFFICE_MODULES = NAV_GROUPS.flatMap(g => g.items.map(n => ({ ...n, group: g.sec })));
const MODULE_DEFAULT_ORDER = OFFICE_MODULES.map(m => m.id);

/* ---- Verified CRM contacts count ----
   Declared BEFORE the first renderNav() call below: refreshBadges()
   (invoked by renderNav) reads _verifiedContactsCount, and a `let`
   declared later in the file is in the temporal dead zone at that
   point — the ReferenceError killed the whole shell script (clock,
   pinned sign-out, themes) on every page. One shared fetch + cache
   so every Desk page shows the same audited number: the length of
   the deduped master (desk/data/contacts-verified.json, built by
   scripts/build-contacts-verified.py). The browser's localStorage
   copy is stale — fallback only if the fetch fails. */
let _verifiedContactsCount = null;
function verifiedContactsCount(){
  if(_verifiedContactsCount !== null) return Promise.resolve(_verifiedContactsCount);
  return fetch('/desk/data/contacts-verified.json')
    .then(r => { if(!r.ok) throw new Error(r.status); return r.json(); })
    .then(list => { _verifiedContactsCount = list.length; return _verifiedContactsCount; });
}

/* ---- layout merge: modules missing from a saved order are inserted
   at their registry position (after the nearest registry predecessor
   that IS in the order), never dumped at the end — a module shipped
   after the layout was saved (e.g. Dana — Follow-Up) must surface
   next to its neighbours, not at the bottom of the sidebar. Mirrors
   buildLayout() in api/office-layout.js. ---- */
function insertMissingInRegistryOrder(order){
  const seen = new Set();
  const base = [];
  for(const id of (Array.isArray(order) ? order : [])){
    if(!MODULE_DEFAULT_ORDER.includes(id) || seen.has(id)) continue;
    seen.add(id); base.push(id);
  }
  for(let i = 0; i < MODULE_DEFAULT_ORDER.length; i++){
    const id = MODULE_DEFAULT_ORDER[i];
    if(base.includes(id)) continue;
    let insertAt = 0;
    for(let j = i - 1; j >= 0; j--){
      const idx = base.indexOf(MODULE_DEFAULT_ORDER[j]);
      if(idx >= 0){ insertAt = idx + 1; break; }
    }
    base.splice(insertAt, 0, id);
  }
  return base;
}

/* ---- DrMorgan's saved Office layout (api/office-layout) ----
   { order:[ids], hidden:[ids] } lives server-side in the Office
   Blob store so it follows him across devices. A localStorage
   mirror paints the nav instantly; the server copy then wins. */
const LAYOUT_CACHE_KEY = 'morgan-desk-office-layout';
let deskLayout = null;
function getCachedLayout(){
  try{ return JSON.parse(localStorage.getItem(LAYOUT_CACHE_KEY)) || null; }catch{ return null; }
}
function setDeskLayout(layout){
  deskLayout = layout && Array.isArray(layout.order)
    ? { ...layout, order: insertMissingInRegistryOrder(layout.order) } : null;
  try{
    if(deskLayout) localStorage.setItem(LAYOUT_CACHE_KEY, JSON.stringify(deskLayout));
    else localStorage.removeItem(LAYOUT_CACHE_KEY);
  }catch{}
  renderNav();
}
function moduleRank(id){
  const fallback = MODULE_DEFAULT_ORDER.indexOf(id);
  if(!deskLayout) return fallback;
  const i = deskLayout.order.indexOf(id);
  return i < 0 ? 1000 + fallback : i;
}
function moduleHidden(id){
  return !!(deskLayout && Array.isArray(deskLayout.hidden) && deskLayout.hidden.includes(id));
}
function renderNav(){
  const nav = $('nav'); if(!nav) return;
  const page = document.body.dataset.page || 'home';
  nav.innerHTML = NAV_GROUPS.map(g => {
    const items = g.items
      .filter(n => !moduleHidden(n.id))
      .slice()
      .sort((a, b) => moduleRank(a.id) - moduleRank(b.id));
    if(!items.length) return '';
    return (g.sec ? `<div class="nav-sec">${g.sec}</div>` : '') +
      items.map(n =>
        `<a href="${n.href}" class="${n.page === page ? 'on' : ''}"><i>${n.icon}</i>${n.label}` +
        (n.badge ? `<span class="badge">${n.badge}</span>` : '') +
        (n.badgeId ? `<span class="badge" id="${n.badgeId}" style="display:none"></span>` : '') +
        `</a>`).join('');
  }).join('');
  try{ refreshBadges(); }catch(e){ /* a badge failure must never kill the shell */ }
}
const _cachedLayout = getCachedLayout();
deskLayout = _cachedLayout ? { ..._cachedLayout, order: insertMissingInRegistryOrder(_cachedLayout.order) } : null;
renderNav();
fetch('/api/office-layout')
  .then(r => (r.ok ? r.json() : null))
  .then(d => { if(d && d.ok) setDeskLayout(d.layout); })
  .catch(() => {});

/* ---- pinned sign-out: always visible at the foot of the sidebar ---- */
(function pinnedSignout(){
  const sb = document.querySelector('.sidebar'); if(!sb) return;
  if(document.getElementById('signout-pinned')) return;
  const bar = document.createElement('div');
  bar.className = 'side-account';
  bar.innerHTML = `<button class="signout-big" id="passkey-setup" title="Set up Face / fingerprint passkey sign-in for the IEC Suite"><i>🔑</i>Set up passkey</button>` +
    `<button class="signout-big" id="signout-pinned" title="Sign out of the IEC Suite"><i>🚪</i>Sign out</button>`;
  sb.appendChild(bar);
  bar.querySelector('#passkey-setup').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget;
    const loadClient = () => window.iecPasskey ? Promise.resolve() : new Promise((resolve, reject) => {
      const s = document.createElement('script'); s.src = '/assets/passkey-client.js';
      s.onload = resolve; s.onerror = reject; document.head.appendChild(s);
    });
    btn.disabled = true;
    try {
      await loadClient();
      if (!iecPasskey.supported()) { alert('Passkey setup needs a browser with Face ID, fingerprint, or a device PIN.'); return; }
      const r = await fetch('/api/contractors?action=desk-passkey-register-options', { method: 'POST', headers: {'content-type':'application/json'}, body: '{}' });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error('options');
      const cred = await iecPasskey.create(d.options);
      const v = await fetch('/api/contractors?action=desk-passkey-register-verify', { method: 'POST', headers: {'content-type':'application/json'}, body: JSON.stringify(Object.assign({ token: d.token }, cred)) });
      const vd = await v.json().catch(() => ({}));
      alert(v.ok && vd.ok ? vd.message : 'Passkey setup did not finish — try again, or keep using your password.');
    } catch (e) { alert('Passkey setup was cancelled — your password still works.'); }
    finally { btn.disabled = false; }
  });
  bar.querySelector('#signout-pinned').addEventListener('click', () => {
    fetch('/api/desk-logout', {method: 'GET'}).finally(() => { location.href = '/desk/login.html'; });
  });
})();

/* nav badges: opportunities from localStorage; contacts from the verified
   master (verifiedContactsCount is declared near the top of this file,
   before the first renderNav() call — see the note there). The whole
   body is guarded: a badge failure must never kill the shell. */
function refreshBadges(){
  try{
    const opps = JSON.parse(localStorage.getItem('morgan-desk-opportunities')) || [];
    const b1 = $('nav-opps');
    if(b1){ b1.textContent = opps.length; b1.style.display = opps.length ? '' : 'none'; }
  }catch{}
  try{
    const b2 = $('nav-contacts');
    if(b2){
      verifiedContactsCount()
        .then(n => { b2.textContent = n; b2.style.display = n ? '' : 'none'; })
        .catch(() => {
          try{
            const cs = JSON.parse(localStorage.getItem('morgan-desk-contacts')) || [];
            b2.textContent = cs.length; b2.style.display = cs.length ? '' : 'none';
          }catch{}
        });
    }
  }catch{}
}
refreshBadges();

/* ---- clock ---- */
(function tick(){
  const c = $('clock'); if(!c) return;
  const n = new Date();
  c.textContent = n.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  const d = $('dateline');
  if(d) d.textContent = n.toLocaleDateString([], {weekday:'long', month:'long', day:'numeric'});
  setTimeout(tick, 15000);
})();

/* ---- desktop moods ---- */
const THEMES = ['iec','midnight','amethyst','ocean','ember','emerald','rose'];
const CUSTOM_KEY = 'morgan-desk-custom-colors';
function getCustom(){ try{ return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || {}; }catch{ return {}; } }
function applyCustom(){
  const c = getCustom(), r = document.documentElement.style;
  if(c.gold) r.setProperty('--gold', c.gold); else r.removeProperty('--gold');
  if(c.teal) r.setProperty('--teal', c.teal); else r.removeProperty('--teal');
  const g = document.getElementById('pick-gold'), t = document.getElementById('pick-teal');
  if(g) g.value = c.gold || getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#f0b942';
  if(t) t.value = c.teal || getComputedStyle(document.documentElement).getPropertyValue('--teal').trim() || '#2dd4bf';
}
function saveCustom(gold, teal){
  const c = getCustom();
  if(gold !== undefined) c.gold = gold;
  if(teal !== undefined) c.teal = teal;
  try{ localStorage.setItem(CUSTOM_KEY, JSON.stringify(c)); }catch{}
  applyCustom();
}

function setTheme(t){
  if(!THEMES.includes(t)) t = 'iec';
  document.documentElement.dataset.theme = t;
  try{ localStorage.setItem('morgan-desk-theme', t); }catch{}
  document.querySelectorAll('#themes button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  applyCustom();
}
try{ setTheme(localStorage.getItem('morgan-desk-theme') || 'iec'); }catch{ setTheme('iec'); }
(function wirePickers(){
  const g = document.getElementById('pick-gold'), t = document.getElementById('pick-teal'), r = document.getElementById('pick-reset');
  if(g) g.addEventListener('input', () => saveCustom(g.value, undefined));
  if(t) t.addEventListener('input', () => saveCustom(undefined, t.value));
  if(r) r.addEventListener('click', () => { try{ localStorage.removeItem(CUSTOM_KEY); }catch{} applyCustom(); });
})();
(function wireThemes(){
  const box = $('themes'); if(!box) return;
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    /* #pick-reset lives inside #themes but is NOT a theme button —
       without this guard, resetting the accent colours also reset
       the theme itself to midnight (setTheme(undefined)). */
    if(b.id === 'pick-reset' || !b.dataset.t) return;
    setTheme(b.dataset.t);
  });
})();
function shuffleTheme(){
  const cur = document.documentElement.dataset.theme;
  const rest = THEMES.filter(t => t !== cur);
  setTheme(rest[Math.floor(Math.random() * rest.length)]);
}
document.addEventListener('click', e => {
  if(e.target.closest('[data-action="shuffle-theme"]')) shuffleTheme();
});

/* ---- sign out ---- */
(function wireSignout(){
  const b = $('signout'); if(!b) return;
  b.addEventListener('click', () => {
    fetch('/api/desk-logout', {method: 'GET'}).finally(() => { location.href = '/desk/login.html'; });
  });
})();

/* ---- detail drawer (injected; harmless on pages that don't use it) ---- */
(function injectDrawer(){
  if($('drawer')) return;
  const d = document.createElement('div');
  d.innerHTML = `<div class="scrim" id="scrim"></div>
    <aside class="drawer" id="drawer" aria-hidden="true">
      <button class="drawer-x" id="drawer-x" title="Close">✕</button>
      <div id="drawer-body"></div>
    </aside>`;
  document.body.appendChild(d);
  $('drawer-x').addEventListener('click', closeDrawer);
  $('scrim').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeDrawer(); });
})();
function openDrawer(html){
  $('drawer-body').innerHTML = html;
  $('drawer').classList.add('open');
  $('drawer').setAttribute('aria-hidden', 'false');
  $('scrim').classList.add('open');
}
function closeDrawer(){
  const dr = $('drawer'); if(!dr) return;
  dr.classList.remove('open');
  dr.setAttribute('aria-hidden', 'true');
  $('scrim').classList.remove('open');
}

/* ---- shared formatting ---- */
const money = v => !v && v !== 0 ? '—' : '$' + Number(v).toLocaleString();
const VLABEL = { solid:'Solid', couldbe:'Could be', pass:"Don't waste your time", unscored:'Unscored' };
const dot = s => ({live:'green', building:'amber', pilot:'blue', shelved:'gray', standby:'gray'}[s] || 'gray');
const OPP_KEY = 'morgan-desk-opportunities';
const loadOpps = () => { try { return JSON.parse(localStorage.getItem(OPP_KEY)) || []; } catch { return []; } };

/* ---- live popups: the Suite feels alive ---- */
(function livePopups(){
  // Styles
  const st = document.createElement('style');
  st.textContent = `
    #live-toasts{position:fixed;bottom:18px;right:18px;z-index:200;display:flex;flex-direction:column;gap:10px;max-width:340px}
    .live-toast{display:flex;gap:12px;align-items:flex-start;background:rgba(16,20,32,.96);
      border:1px solid rgba(240,185,66,.3);border-radius:14px;padding:12px 14px;
      box-shadow:0 8px 32px rgba(0,0,0,.5);animation:toastIn .35s cubic-bezier(.2,.9,.3,1.2);
      cursor:pointer;backdrop-filter:blur(8px)}
    .live-toast.out{animation:toastOut .3s ease forwards}
    @keyframes toastIn{from{opacity:0;transform:translateX(60px) scale(.95)}to{opacity:1;transform:none}}
    @keyframes toastOut{to{opacity:0;transform:translateX(60px) scale(.95)}}
    .live-toast img{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none;border:1px solid rgba(240,185,66,.4)}
    .live-toast .lt-body{flex:1;min-width:0}
    .live-toast .lt-name{font-size:13px;font-weight:700;color:#f0b942;margin-bottom:2px}
    .live-toast .lt-text{font-size:13px;line-height:1.4;color:#dfe5f2}
    .live-toast .lt-time{font-size:11px;color:#7c86a0;margin-top:4px}
    @media(max-width:480px){#live-toasts{left:18px;max-width:none}}
  `;
  document.head.appendChild(st);

  const box = document.createElement('div');
  box.id = 'live-toasts';
  document.body.appendChild(box);

  window.suzyToast = function(name, text, avatar){
    const t = document.createElement('div');
    t.className = 'live-toast';
    const av = avatar || avatarFor(name);
    t.innerHTML = `<img src="${av}" alt="" onerror="this.style.display='none'">
      <div class="lt-body"><div class="lt-name">${esc(name)}</div>
      <div class="lt-text">${esc(text)}</div>
      <div class="lt-time">just now</div></div>`;
    t.addEventListener('click', () => dismiss(t));
    box.appendChild(t);
    // Keep max 3
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => dismiss(t), 8000);
    function dismiss(el){
      el.classList.add('out');
      setTimeout(() => el.remove(), 320);
    }
  };

  // Ambient crew activity — makes the Suite feel live
  const ACTIVITY = [
    ['Vera', 'Reviewing this week\u2019s partnership targets…'],
    ['Tess', 'Inbox triage running — nothing urgent.'],
    ['Gemma', 'Scanning for new opportunities…'],
    ['Piper', 'Morning news digest queued for 8 AM.'],
    ['Iris', 'All project watchers green.'],
    ['Rosa', 'CRM standing by for your upload.'],
    ['Judy', 'Deal evaluator ready when you are.'],
    ['Suzy', 'Crew check-in complete — all on schedule.'],
  ];
  let ai = Math.floor(Math.random() * ACTIVITY.length);
  // First popup shortly after load, then every 3-5 minutes
  setTimeout(() => {
    const [n, txt] = ACTIVITY[ai++ % ACTIVITY.length];
    window.suzyToast(n, txt);
  }, 12000);
  setInterval(() => {
    // Don't popup if user is idle (no interaction in 10 min) or tab hidden
    if (document.hidden) return;
    const [n, txt] = ACTIVITY[ai++ % ACTIVITY.length];
    window.suzyToast(n, txt);
  }, 3 * 60 * 1000 + Math.random() * 2 * 60 * 1000);
})();

/* ---- moods live under Settings (rearrange, December 23, 2026) ----
   The sidebar copy is moved into the Settings page when that page is
   open, and removed on every other page. Listeners move with the
   node, so the switcher keeps working in its new home. */
(function relocateThemes(){
  const box = $('themes'); if(!box) return;
  const slot = $('settings-themes');
  if(slot) slot.appendChild(box); else box.remove();
})();
