/* IEC Suite — Lobby and asset offices (rearrange, December 23, 2026).
   One data set drives the Lobby directory and every office page, so a
   status or number is written once and shown in both places.
   Numbers are the recorded figures as of December 23, 2026. Where a
   figure is not recorded in the Suite, the office says so plainly
   instead of showing an invented number. */
const OFFICES_AS_OF = 'December 23, 2026';

const OFFICES = [
  {
    id: 'insnapp-auto', name: 'INSNAPP Auto', logo: '/assets/logo-inssnapp.png', icon: '🚗',
    status: 'amber', statusText: 'Launch build — about 75% ready',
    overview: 'The limo operating system: tenant businesses run their own bookings, drivers, and pricing inside an IEC-owned dashboard. Phase 1 serves each tenant\u2019s own business only. IEC-fed overflow work waits for counsel review.',
    keyNumbers: [['Launch readiness', '~75%'], ['iOS 1.0', 'Waiting for Review']],
    numbers: [
      ['Launch readiness (December 22 audit)', 'About 75% — web and backend 90%, Android 85%, iOS 50%, store 30%, payments and messages 40%, legal 50%'],
      ['iOS app 1.0', 'Submitted December 22 — Waiting for Review'],
      ['Android', 'Internal testing published December 22; production listing still to finish'],
      ['Tenant pricing proposal', '$99 / $249 / $499 — proposal only, no tenant is charged yet'],
      ['First fleet', 'Fleet #1 signed up in Malden with 3 Suburbans'],
    ],
    needs: [
      'Payments and text messages are still stubs, and there is no expiry-reminder schedule yet.',
      'Massachusetts counsel review is still open before IEC-fed overflow work.',
      'The first real tenant signup still needs a live proof run.',
    ],
    superAdmin: { kind: 'post-handoff', aud: 'insnapp-auto', url: 'https://insnapp-auto-inssnapp.vercel.app/api/suite-handoff',
      label: 'Open Super Admin dispatch',
      note: 'Opens the Super Admin board from your Suite sign-in. No second login.' },
    documents: [
      ['Executive summary and launch audit', '/desk/documents.html'],
      ['Tenant legal documents at signup', '/desk/documents.html'],
    ],
    agents: [['Muse', 'Build and launch audit'], ['Opal', 'Grammar gate before every deploy']],
    actions: [
      ['Open the tenant OS', 'https://insnapp-auto-inssnapp.vercel.app'],
      ['Demo accounts', '/desk/demo-users.html'],
    ],
    links: [['Tenant OS (live)', 'https://insnapp-auto-inssnapp.vercel.app']],
  },
  {
    id: 'iec', name: 'IEC', logo: '/assets/iec-logo.png', icon: '🏛️',
    status: 'amber', statusText: 'SAM.gov submitted — CAGE pending',
    overview: 'International Empire Consultants, Inc. — the parent company. Healthcare is 60% of the focus. This office holds the company record, the data network, and the Partner Portal summary.',
    keyNumbers: [['Data buyer list', '244'], ['Healthcare focus', '60%']],
    numbers: [
      ['SAM.gov registration', 'Submitted December 19, 2026 — TIN and CAGE still pending'],
      ['Data buyer list', '244 direct labs and buyers on the December 16 list'],
      ['Partner referral', '3% of the first $250,000 of owner gross, then 1%, with no cap'],
    ],
    needs: [
      'The CAGE reply is drafted and held. It goes out only on your word.',
      'Partner Portal sign-flow audit must stay green before any CNDA or agreement is sent.',
    ],
    superAdmin: { kind: 'link', url: '/desk/contractors-admin.html', label: 'Open Partner Portal admin',
      note: 'Partner registrations, agreements, and client pipeline, inside your Suite sign-in.' },
    documents: [
      ['Suite documents', '/desk/documents.html'],
      ['PDF Vault', '/desk/vault.html'],
      ['Questionnaire submissions', '/desk/questionnaire-submissions.html'],
    ],
    agents: [['Dana', 'Opportunities and follow-up'], ['Rosa', 'Contacts'], ['Eleanor', 'Contract audit'], ['Mara', 'Mail watch']],
    actions: [
      ['Partners', '/desk/contractors-admin.html'],
      ['Opportunities', '/desk/opportunities.html'],
      ['Contacts', '/desk/contacts.html'],
    ],
    links: [
      ['Public site', '/welcome.html'],
      ['Partner Portal sign-in', 'https://partners.iecincglobal.com/signin'],
      ['Partner Portal dashboard', 'https://partners.iecincglobal.com/#/dashboard'],
    ],
  },
  {
    id: 'medexec', name: 'MEDEXEC', logo: '/assets/logo-medexec.png', icon: '🩺',
    status: 'amber', statusText: 'Demo live — registry empty',
    overview: 'Medical expert reports from intake to the signed report. The demo runs on synthetic cases only. The expert registry is built and still empty; seeding it waits for your approval.',
    keyNumbers: [['Precision (Dec 21 audit)', '99.0%'], ['Recall (Dec 21 audit)', '98.5%']],
    numbers: [
      ['Precision (December 21 audit)', '99.0%'],
      ['Recall (December 21 audit)', '98.5%'],
      ['Citation accuracy (December 21 audit)', '100%'],
      ['Expert registry', 'Empty — seeding 9 guests is not approved'],
    ],
    needs: [
      'Decide whether to seed the registry, and with whom.',
      'Threat watch: retrieval-based competitors are ahead. MEDEXEC has no upstream retrieval yet.',
    ],
    superAdmin: { kind: 'demo-handoff', aud: 'medexec', url: 'https://getmedexec.com/demo/',
      label: 'Open MEDEXEC as Super Admin',
      note: 'Opens from your Suite sign-in with a signed handoff. No second login.' },
    documents: [['Demo accounts and NDA signings', '/desk/demo-users.html']],
    agents: [['Lyra', 'AI watch and model changes'], ['Opal', 'Grammar gate']],
    actions: [['Demo Launcher', '/desk/demos.html'], ['Demo Users', '/desk/demo-users.html']],
    links: [['MEDEXEC site', 'https://getmedexec.com'], ['MEDEXEC demo', 'https://getmedexec.com/demo/']],
  },
  {
    id: 'curavia', name: 'CURAVIA / CURA6', logo: '/assets/logo-curavia.webp', icon: '💙',
    status: 'red', statusText: 'Pilot 56/100 — no real patients yet',
    overview: 'The clinic platform and its chronic-care programs. The scribe drafts and the doctor signs before anything reaches billing. The December 22 pilot audit scored 56 of 100: synthetic work and signatures may proceed, real patients may not.',
    keyNumbers: [['Pilot readiness', '56/100'], ['Real patients', 'No-go']],
    numbers: [
      ['Pilot readiness (December 22)', '56 of 100 — no-go for real patients or billable work'],
      ['RTM fee', '$25 per patient per month'],
      ['CCM and CPM fees', '$15 each per patient per month'],
      ['PCM fee', '$20 per patient per month'],
      ['TCM fee', '$50 per patient'],
      ['Monthly cap', '$50 per patient'],
    ],
    needs: [
      'Your plain-words go-ahead for the CURAVIA code fixes: 48 Patient Mode fixes are queued and none are applied.',
      'Signatures and approvals from Dr. Roberto Feliz are still waiting.',
      'Named RTM staffing and the AWS spending cap are still open.',
    ],
    superAdmin: { kind: 'demo-handoff', aud: 'curavia', url: 'https://getcuravia.com/demo/',
      label: 'Open CURAVIA as Super Admin',
      note: 'Opens from your Suite sign-in with a signed handoff. No second login.' },
    documents: [['Signature-ready pilot documents', '/desk/documents.html']],
    agents: [['Muse', 'Pilot build and audit'], ['Opal', 'Grammar gate']],
    actions: [['Demo Launcher', '/desk/demos.html'], ['Boston Pain Clinic office', '/desk/offices/bpc.html']],
    links: [['CURAVIA site', 'https://www.getcuravia.com'], ['CURA6 site', 'https://cura6.com']],
  },
  {
    id: 'arbexec', name: 'ARBEXEC', logo: '/assets/logo-arbexec.png', icon: '⚖️',
    status: 'amber', statusText: 'Engine green — first hospital principal waiting',
    overview: 'No Surprises Act arbitration support. IEC acts as the hospital\u2019s direct agent, principal to principal, and never files as an entity. Identified claims never leave the building.',
    keyNumbers: [['Test suite (Dec 21)', '557/557'], ['CMS web forms until', 'Feb 16, 2027']],
    numbers: [
      ['Test suite (December 21)', '557 of 557 green'],
      ['CMS IDR web forms', 'Open until 9 p.m. ET on February 16, 2027; Gateway only after that'],
      ['Certified IDR entities tracked', '8 — FHAS recertified for 5 years from January 1, 2027; 7 still pending'],
    ],
    needs: [
      'Phase 0 and Phase 1 approval, and the first hospital principal.',
    ],
    superAdmin: { kind: 'link', url: 'https://arbexec.com',
      label: 'Open ARBEXEC',
      note: 'The ARBEXEC Super Admin handoff is not wired yet. This opens the public site; the demo opens through the central CNDA.' },
    documents: [['Suite documents', '/desk/documents.html']],
    agents: [['Muse', 'Engine and IDR watch']],
    actions: [['Demo Users', '/desk/demo-users.html']],
    links: [['ARBEXEC site', 'https://arbexec.com']],
  },
  {
    id: 'insnapp', name: 'INSNAPP', logo: '/assets/logo-inssnapp.png', icon: '📱',
    status: 'amber', statusText: 'Appointment recovery — pilot stage',
    overview: 'INSNAPP Medical recovers cancelled appointments: a patient accepts within 3 minutes, and the booking counts only after it is written back to the EHR. The matching platform and demos sit in this office too.',
    keyNumbers: [['Accept window', '3 minutes'], ['Counts after', 'EHR write-back']],
    numbers: [
      ['Accept window', '3 minutes'],
      ['Counting rule', 'A recovered appointment counts only after EHR write-back'],
      ['Live user count', 'Not recorded in the Suite yet'],
    ],
    needs: [
      'Record the live user and clinic counts here once they are verified.',
    ],
    superAdmin: { kind: 'demo-handoff', aud: 'insnapp', url: 'https://www.inssnapp.com/demo',
      label: 'Open INSNAPP as Super Admin',
      note: 'Opens from your Suite sign-in with a signed handoff. No second login.' },
    documents: [['Demo accounts and registry', '/desk/demo-users.html']],
    agents: [['Muse', 'Build and demos']],
    actions: [['Demo Launcher', '/desk/demos.html'], ['Demo Users', '/desk/demo-users.html']],
    links: [['INSNAPP site', 'https://inssnapp.com'], ['INSNAPP demo', 'https://www.inssnapp.com/demo']],
  },
  {
    id: 'booklens', name: 'BookLens', logo: '/assets/logo-booklens.png', icon: '📚',
    status: 'amber', statusText: 'Pilot',
    overview: 'A personal study companion. Readers upload their books, highlight key passages, build flashcards, and quiz themselves. BookLens is in pilot.',
    keyNumbers: [['Stage', 'Pilot'], ['Users', 'Not recorded yet']],
    numbers: [
      ['Stage', 'Pilot'],
      ['User count', 'Not recorded in the Suite yet'],
    ],
    needs: [
      'Record the pilot user count here once it is verified.',
    ],
    superAdmin: { kind: 'link', url: 'https://booklens-delta.vercel.app', label: 'Open BookLens',
      note: 'The BookLens Super Admin handoff is not wired yet. This opens the app; its own sign-in still applies.' },
    documents: [['Suite documents', '/desk/documents.html']],
    agents: [['Muse', 'Build'], ['Opal', 'Grammar gate']],
    actions: [['Open BookLens', 'https://booklens-delta.vercel.app']],
    links: [['BookLens app', 'https://booklens-delta.vercel.app']],
  },
  {
    id: 'foundation', name: 'Dr.Adriana Feliz Foundation,Inc', logo: null, icon: '🕊️',
    status: 'amber', statusText: 'Filings prepared — not filed',
    overview: 'The HLH Research foundation in memory of Dr. Adriana Feliz. Massachusetts registration is done and the EIN is received. The Attorney General and IRS papers are prepared and not filed. Donations go through Chase only.',
    keyNumbers: [['Shown raised', '$48,000 of $50,000'], ['Scholarship', '$3,000 × 4 a year']],
    numbers: [
      ['Legacy Fund goal', '$50,000 by February 20, 2027'],
      ['Shown raised', '$48,000 of $50,000 — the remaining $2,000 is your decision'],
      ['Scholarship', '$3,000, four times a year, from 2027'],
      ['Tax status', 'Federal tax-exempt status has not yet been determined, so gifts are not yet tax-deductible'],
    ],
    needs: [
      'Insert the certified Articles when they arrive, then file only on your word.',
      'Decide the remaining $2,000 of the $50,000 goal.',
      'Add the contact-form email key, then redeploy and test the form.',
    ],
    superAdmin: { kind: 'link', url: '/desk/documents.html', label: 'Open Foundation records',
      note: 'Foundation records live in Suite documents under your Suite sign-in. No second login.' },
    documents: [['Foundation filing set', '/desk/documents.html'], ['PDF Vault', '/desk/vault.html']],
    agents: [['Muse', 'Filings and site'], ['Opal', 'Grammar gate']],
    actions: [['Documents', '/desk/documents.html']],
    links: [],
  },
  {
    id: 'bpc', name: 'Boston Pain Clinic', logo: null, icon: '🏥',
    status: 'amber', statusText: 'Strategic partner — internal office only',
    overview: 'Boston Pain Clinic is a strategic partner, not an IEC asset. This office is internal only and the clinic is never listed as an IEC asset in public. The clinic site is live, Spanish first, and CURAVIA pilots here.',
    keyNumbers: [['Aprima patients', '7,527'], ['Clinical notes', '700,000+']],
    numbers: [
      ['Aprima patients', '7,527'],
      ['Clinical notes', 'More than 700,000'],
      ['Clinic size', '14,000 square feet with an ASC, 2 operating rooms, lab, physical therapy, and imaging'],
      ['Aprima bundle offer', '4.3% — the base it applies to is still undefined in writing'],
    ],
    needs: [
      'Do not sign the Aprima bundle until the 4.3% base is answered in writing.',
      'The held memorial page still returns 404 and waits for Dr. Roberto Feliz.',
      'Spanish clinical documentation needs a ruling from Dr. Roberto Feliz.',
    ],
    superAdmin: { kind: 'link', url: 'https://bostonpaincenter.org/admin/pictures.html', label: 'Open website back office',
      note: 'Logo and pictures back office. It needs the clinic admin sign-in; a Suite handoff is not wired yet.' },
    documents: [['CURAVIA pilot documents', '/desk/documents.html']],
    agents: [['Muse', 'Website and pilot'], ['Mara', 'Mail watch']],
    actions: [['CURAVIA / CURA6 office', '/desk/offices/curavia.html'], ['Documents', '/desk/documents.html']],
    links: [['Clinic site', 'https://bostonpaincenter.org']],
  },
  {
    id: 'fernandez', name: 'Fernández 2028', logo: null, icon: '🇩🇴',
    status: 'amber', statusText: 'Staging live — Claudia and counsel gate',
    overview: 'The United States diaspora campaign for Leonel Fernández and the May 2028 Dominican Republic election, co-led with Dr. Roberto Feliz as a nonprofit. The platform runs on IEC technology and is live on staging.',
    keyNumbers: [['Election', 'May 2028'], ['Public launch', 'Gated']],
    numbers: [
      ['Election', 'May 2028'],
      ['Platform', 'Live on staging; public launch is gated'],
      ['Supporter count', 'Not recorded in the Suite yet'],
    ],
    needs: [
      'Claudia K. Feliz and counsel must pass the Spanish pages before anything goes public.',
    ],
    superAdmin: { kind: 'link', url: '/desk/documents.html', label: 'Open campaign records',
      note: 'Campaign records live in Suite documents under your Suite sign-in. No second login.' },
    documents: [['Campaign documents', '/desk/documents.html']],
    agents: [['Muse', 'Platform build'], ['Opal', 'Grammar gate']],
    actions: [['Documents', '/desk/documents.html'], ['Team', '/desk/team.html']],
    links: [],
  },
];

const officeById = id => OFFICES.find(o => o.id === id);
const officeHref = o => '/desk/offices/' + o.id + '.html';
const statusDot = o => '<span class="dot ' + o.status + '" aria-hidden="true"></span>';

function officeLogo(o, cls) {
  if (o.logo) return '<img class="' + cls + '" src="' + o.logo + '" alt="' + esc(o.name) + ' logo">';
  return '<span class="' + cls + ' office-initial" aria-hidden="true">' + o.icon + '</span>';
}

/* Super Admin entry. The button never decides its own target: it
   asks the Suite server (api/office-layout.js office-action), which
   checks the Desk session, writes the audit log, and returns the
   instruction — post-handoff, demo-handoff, or link. If the server
   refuses or the audit write fails, nothing opens and the honest
   error shows on the button. */
function superAdminButton(o, cls) {
  return '<button type="button" class="' + cls + '" data-super-admin="' + o.id + '">👑 ' + esc(o.superAdmin.label) + '</button>';
}

function wireSuperAdmin(scope) {
  (scope || document).querySelectorAll('[data-super-admin]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const o = officeById(btn.dataset.superAdmin);
      if (!o) return;
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Checking with the Suite server…';
      try {
        const auth = await fetch('/api/office-layout', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action: 'office-action', office: o.id, op: 'super-admin' })
        }).then(r => r.json()).catch(() => null);
        if (!auth || !auth.ok || !auth.instruction) {
          throw new Error((auth && (auth.detail || auth.error)) || 'server refused');
        }
        const s = auth.instruction;
        if (s.kind === 'link') {
          if (s.url.startsWith('http')) window.open(s.url, '_blank', 'noopener');
          else location.href = s.url;
          btn.textContent = original;
          return;
        }
        btn.textContent = 'Opening…';
        const r = await fetch('/api/demo-handoff?aud=' + encodeURIComponent(s.aud), { credentials: 'same-origin' });
        const d = r.ok ? await r.json() : null;
        if (!d || !d.ok || !d.token) throw new Error('handoff token refused');
        if (s.kind === 'post-handoff') {
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = s.url;
          form.target = '_blank';
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = 'token';
          input.value = d.token;
          form.appendChild(input);
          document.body.appendChild(form);
          form.submit();
          form.remove();
        } else {
          window.open(s.url + '?handoff=' + encodeURIComponent(d.token), '_blank', 'noopener');
        }
        btn.textContent = original;
      } catch (e) {
        btn.textContent = 'Could not open — ' + String(e && e.message || e);
        setTimeout(() => { btn.textContent = original; }, 6000);
      } finally {
        btn.disabled = false;
      }
    });
  });
}

/* Live backend status, fetched from the Suite server at view time.
   The server probes the asset and reads the counts it owns; this
   renders exactly what it answered, red flag included. */
function liveStatusHtml(st) {
  if (!st) return '<p class="hint">Live status could not be loaded from the Suite server.</p>';
  let h = '<p class="hint">Checked by the Suite server at ' + esc(new Date(st.checkedAt).toLocaleString()) + '.</p>';
  if (!st.probes.length) h += '<p class="red-flag">🔴 No backend address to probe.</p>';
  h += st.probes.map(pr =>
    '<p class="live-line">' + (pr.ok ? '🟢' : '🔴') + ' ' + esc(pr.finalUrl) + ' — ' +
    (pr.httpStatus ? 'HTTP ' + pr.httpStatus : esc(pr.error || 'unreachable')) +
    ' · ' + pr.latencyMs + ' ms</p>').join('');
  if (st.liveCounts.length) {
    h += '<dl class="office-numbers" style="margin-top:12px">' + st.liveCounts.map(c =>
      '<div><dt>' + esc(c.label) + ' — live</dt><dd>' + esc(c.value) +
      ' <span class="hint">(' + esc(c.source) + ')</span></dd></div>').join('') + '</dl>';
  }
  if (st.liveErrors.length) h += st.liveErrors.map(e => '<p class="red-flag">🔴 ' + esc(e) + '</p>').join('');
  if (st.redFlag) h += '<p class="red-flag">🔴 RED FLAG — ' + esc(st.redFlag) + '</p>';
  return h;
}

async function loadLiveStatus(o) {
  const box = $('office-live');
  if (!box) return;
  try {
    const d = await fetch('/api/office-layout?action=office-status&office=' + encodeURIComponent(o.id),
      { credentials: 'same-origin' }).then(r => r.json());
    box.innerHTML = liveStatusHtml(d && d.ok ? d.status : null);
  } catch (e) {
    box.innerHTML = liveStatusHtml(null);
  }
  const auditBox = $('office-audit');
  if (auditBox) {
    try {
      const d = await fetch('/api/office-layout?action=audit-log&office=' + encodeURIComponent(o.id),
        { credentials: 'same-origin' }).then(r => r.json());
      auditBox.innerHTML = d && d.ok && d.entries.length
        ? '<ul class="office-list">' + d.entries.map(e =>
            '<li>' + esc(new Date(e.at).toLocaleString()) + ' — ' + esc(e.op) +
            ' by ' + esc(e.user) + ' (' + esc(e.kind || '') + ')</li>').join('') + '</ul>'
        : '<p class="hint">No Super Admin actions logged for this office yet.</p>';
    } catch (e) {
      auditBox.innerHTML = '<p class="red-flag">🔴 Audit log could not be loaded.</p>';
    }
  }
}

/* ---- Lobby ---- */
function renderLobby() {
  const needsBox = $('lobby-needs');
  const grid = $('lobby-offices');
  if (!needsBox || !grid) return;

  const waiting = OFFICES.filter(o => o.needs.length);
  const total = waiting.reduce((n, o) => n + o.needs.length, 0);
  needsBox.innerHTML =
    '<div class="needs-head"><h2>Needs you</h2><span class="hint">' + total +
    ' decisions waiting across ' + waiting.length + ' offices · as of ' + OFFICES_AS_OF + '</span></div>' +
    '<div class="needs-row">' + waiting.map(o =>
      '<a class="need-chip" href="' + officeHref(o) + '">' + statusDot(o) + esc(o.name) +
      ' <b>' + o.needs.length + '</b></a>').join('') + '</div>';

  grid.innerHTML = OFFICES.map(o =>
    '<article class="card office-card" data-office-card="' + o.id + '">' +
      '<div class="office-card-head">' + officeLogo(o, 'office-logo') +
        '<div><h3>' + esc(o.name) + '</h3>' +
        '<p class="office-status">' + statusDot(o) + esc(o.statusText) + '</p></div></div>' +
      '<div class="office-keys">' + o.keyNumbers.map(([label, value]) =>
        '<div><b>' + esc(value) + '</b><span>' + esc(label) + '</span></div>').join('') + '</div>' +
      '<p class="live-line" data-live-line>Checking the backend…</p>' +
      '<div class="office-card-actions">' + superAdminButton(o, 'btn small office-super') +
        '<a class="btn small ghost" href="' + officeHref(o) + '">Open office →</a></div>' +
    '</article>').join('');
  wireSuperAdmin(grid);
  fetch('/api/office-layout?action=offices-status', { credentials: 'same-origin' })
    .then(r => r.json())
    .then(d => {
      if (!d || !d.ok) throw new Error('status');
      grid.querySelectorAll('[data-office-card]').forEach(card => {
        const st = d.statuses[card.dataset.officeCard];
        const line = card.querySelector('[data-live-line]');
        if (!st || !line) return;
        line.textContent = st.reachable === null ? '🔴 No backend address recorded'
          : st.reachable ? '🟢 Backend reachable · checked ' + new Date(st.checkedAt).toLocaleTimeString()
          : '🔴 Backend unreachable · checked ' + new Date(st.checkedAt).toLocaleTimeString();
      });
    })
    .catch(() => {
      grid.querySelectorAll('[data-live-line]').forEach(line => {
        line.textContent = '🔴 Live status could not be loaded from the Suite server.';
      });
    });
}

/* ---- One office page, same template for every asset ---- */
function renderOffice() {
  const box = $('office-root');
  if (!box) return;
  const o = officeById(document.body.dataset.office);
  if (!o) { box.innerHTML = '<p class="hint">This office is not in the directory. <a href="/">Back to the Lobby</a></p>'; return; }
  document.title = o.name + ' Office — IEC Suite';

  const list = items => '<ul class="office-list">' + items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul>';
  const linkList = items => items.length
    ? '<ul class="office-list">' + items.map(([label, url]) => {
        const ext = url.startsWith('http') ? ' target="_blank" rel="noopener"' : '';
        return '<li><a href="' + url + '"' + ext + '>' + esc(label) + ' →</a></li>';
      }).join('') + '</ul>'
    : '<p class="hint">No public link. This office is internal.</p>';

  box.innerHTML =
    '<p class="page-crumb"><a href="/">Lobby</a> · Offices</p>' +
    '<div class="office-hero">' + officeLogo(o, 'office-logo large') +
      '<div><h2>' + esc(o.name) + ' Office</h2>' +
      '<p class="office-status">' + statusDot(o) + esc(o.statusText) + ' · as of ' + OFFICES_AS_OF + '</p></div></div>' +

    '<section class="card office-sec"><h3>Overview</h3><p>' + esc(o.overview) + '</p></section>' +

    '<section class="card office-sec office-super-sec"><h3>Super Admin</h3>' +
      '<p>' + esc(o.superAdmin.note) + '</p>' +
      '<p class="live-line" data-live-line>Checking the backend…</p>' +
      '<div class="office-card-actions">' + superAdminButton(o, 'btn small office-super') + '</div></section>' +

    '<section class="card office-sec"><h3>Live from the backend</h3><div id="office-live"><p class="hint">Asking the Suite server…</p></div>' +
      '<div class="office-card-actions" style="margin-top:14px"><button type="button" class="btn small ghost" id="office-recheck">Re-check backend now</button></div></section>' +

    '<section class="card office-sec"><h3>Recorded numbers — ' + OFFICES_AS_OF + ', not live</h3>' +
      '<p class="hint" style="margin-bottom:12px">These figures were recorded on the date shown. Anything the backend cannot produce live is flagged red above, never staged.</p><dl class="office-numbers">' +
      o.numbers.map(([label, value]) => '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>').join('') +
      '</dl></section>' +

    '<section class="card office-sec"><h3>Decisions waiting for you</h3>' + list(o.needs) + '</section>' +

    '<section class="card office-sec"><h3>Super Admin audit log</h3><div id="office-audit"><p class="hint">Loading the audit log…</p></div></section>' +

    '<div class="grid office-cols">' +
      '<section class="card office-sec"><h3>Documents</h3>' + linkList(o.documents) + '</section>' +
      '<section class="card office-sec"><h3>Agents assigned</h3><ul class="office-list">' +
        o.agents.map(([name, role]) => '<li><b>' + esc(name) + '</b> — ' + esc(role) + '</li>').join('') + '</ul></section>' +
      '<section class="card office-sec"><h3>Actions</h3>' + linkList(o.actions) + '</section>' +
      '<section class="card office-sec"><h3>Links</h3>' + linkList(o.links) + '</section>' +
    '</div>';
  wireSuperAdmin(box);
  loadLiveStatus(o);
  const recheck = $('office-recheck');
  if (recheck) recheck.addEventListener('click', async () => {
    recheck.disabled = true;
    recheck.textContent = 'Checking…';
    try {
      const d = await fetch('/api/office-layout', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'office-action', office: o.id, op: 'probe' })
      }).then(r => r.json());
      if (d && d.ok && d.status) $('office-live').innerHTML = liveStatusHtml(d.status);
      else $('office-live').innerHTML = '<p class="red-flag">🔴 ' + esc((d && (d.detail || d.error)) || 'probe refused') + '</p>';
      loadLiveStatus(o);
    } catch (e) {
      $('office-live').innerHTML = liveStatusHtml(null);
    } finally {
      recheck.disabled = false;
      recheck.textContent = 'Re-check backend now';
    }
  });
}

renderLobby();
renderOffice();
