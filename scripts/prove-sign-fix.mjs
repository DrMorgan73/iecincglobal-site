/* Prove script — IEC Partner Portal sign-flow audit fix
   (Dec 6, 2026, DrMorgan: "Fix audit Green").

   Renders the audit evidence with CLEARLY-MARKED test data
   only (never a real partner, never a real signature): the
   filled CNDA as the signer reads it at Step 2, the filled
   Referral Agreement as rendered at Step 3, and both EXECUTED
   PDFs as the sign-complete email attaches them. The full
   flow (sign-start -> sign-cnda -> sign-agreement ->
   sign-complete with the emailed attachments) is proven by
   scripts/partner-sign-link.test.mjs (ALL GREEN); this script
   produces the human-readable artifacts of the same code
   paths for review.

   Run: node scripts/prove-sign-fix.mjs
   (writes ~/workspace/partner-sign-fix-evidence/) */

import fs from 'node:fs';
import path from 'node:path';

const OUT = path.join(process.env.HOME || '', 'workspace/partner-sign-fix-evidence');
fs.mkdirSync(OUT, { recursive: true });

const docs = await import('../api/_partner-documents.js');
const { blocksToPdf } = await import('../api/_data-assets-pdf.js');
const cndaContent = await import('../api/_cnda-content.js');
const { AGREEMENT_HTML } = await import('../api/_agreement-content.js');

const sigUri = 'data:image/png;base64,'
  + fs.readFileSync(path.join(process.cwd(), 'api/_assets/iec-signature.png')).toString('base64');

/* Clearly-marked test data — the audit's own test signer. */
const now = new Date().toISOString();
const c = {
  name: 'Test Audit User',
  company: 'Test Audit Company LLC',
  email: 'audit-test@example.com',
  phone: '617-555-0100',
  addressStreet: '1 Test Way',
  addressCity: 'Boston',
  addressState: 'MA',
  addressZip: '02136',
  entityTypeState: 'Test limited liability company, Delaware',
  signerTitle: 'Test Managing Director',
  ndaStatus: 'signed',
  ndaSignedAt: now,
  ndaAcceptedName: 'Test Audit User',
  ndaAcceptedVia: 'portal',
  ndaVersion: 'test',
  agreementStatus: 'signed',
  agreementSignedAt: now,
  agreementAcceptedName: 'Test Audit User',
  agreementAcceptedVersion: 'test',
  agreementAcceptedVia: 'portal'
};

const { fmtDateUtc, cndaValues, fillAgreementHtml } = docs._internals;
const { fillCndaText } = cndaContent;
const TODAY = fmtDateUtc(now);
const PLACEHOLDERS = ['[EFFECTIVE DATE]', '[ENTITY TYPE/STATE]', '[ADDRESS]', '[COUNTERPARTY NAME]', '[STATE]', '[PURPOSE]'];

let failures = 0;
const check = (name, cond, extra) => {
  console.log(cond ? `  ok — ${name}` : `  FAIL — ${name}${extra ? ' :: ' + String(extra).slice(0, 200) : ''}`);
  if (!cond) failures++;
};

/* 1 — the CNDA as the signer reads it at Step 2: the sign
   view fills the Effective Date with today (the date of the
   last signature) and the entity/address from Step 1. */
const viewValues = cndaValues(c, { effectiveDate: TODAY });
const viewSections = cndaContent.CNDA_TEXTS.slice(0, cndaContent.CNDA_TEXTS.length - 1).map((text, i) => {
  const marker = text.indexOf('\n\n---\n\nAGREED AND ACCEPTED');
  const trimmed = marker > 0 ? text.slice(0, marker) : text;
  return `## ${cndaContent.CNDA_TITLES[i] || ''}\n\n${fillCndaText(trimmed, viewValues)}`;
});
const cndaViewText = viewSections.join('\n\n---\n\n');
fs.writeFileSync(path.join(OUT, '01-filled-cnda-sign-view.txt'), cndaViewText);
check('Step 2 CNDA: no bracketed placeholder left', PLACEHOLDERS.every(p => !cndaViewText.includes(p)), PLACEHOLDERS.filter(p => cndaViewText.includes(p)));
check('Step 2 CNDA: effective date is today', cndaViewText.includes(TODAY));
check('Step 2 CNDA: entity type/state + address filled',
  cndaViewText.includes('Test limited liability company, Delaware')
  && cndaViewText.includes('1 Test Way, Boston, MA, 02136'));

/* 2 — the Referral Agreement as rendered at Step 3. */
const agreementViewHtml = fillAgreementHtml(AGREEMENT_HTML, c, {
  iecSignatureImg: sigUri,
  signedName: c.name,
  signedDate: TODAY,
  iecDate: TODAY
});
fs.writeFileSync(path.join(OUT, '02-filled-agreement-step3.html'), agreementViewHtml);
check('Step 3 agreement: no blank signature line left', !agreementViewHtml.includes('___'));
check('Step 3 agreement: §18 names the Contractor in full',
  agreementViewHtml.includes('Entity (if any): Test Audit Company LLC')
  && agreementViewHtml.includes('Name / Title: Test Audit User / Test Managing Director')
  && agreementViewHtml.includes('Address / Email: 1 Test Way, Boston, MA, 02136 / audit-test@example.com'));
check('Step 3 agreement: IEC pre-signed with the signature image',
  agreementViewHtml.includes('data:image/png;base64,'));

/* 3 + 4 — the executed PDFs (the sign-complete email's
   attachments) and their HTML twins. */
const cndaDoc = docs.partnerCndaDocument(c, { iecSignatureImg: sigUri });
const agrDoc = docs.partnerAgreementDocument(c, { iecSignatureImg: sigUri });
const cndaPdf = Buffer.from(blocksToPdf(cndaDoc.blocks, `${cndaDoc.title} — ${c.company} — ${now.slice(0, 10)}`, { footer: cndaDoc.title }));
const agrPdf = Buffer.from(blocksToPdf(agrDoc.blocks, `${agrDoc.title} — ${c.company} — ${now.slice(0, 10)}`, { footer: agrDoc.title }));
fs.writeFileSync(path.join(OUT, '03-executed-cnda.pdf'), cndaPdf);
fs.writeFileSync(path.join(OUT, '04-executed-agreement.pdf'), agrPdf);
fs.writeFileSync(path.join(OUT, '05-executed-cnda.html'), cndaDoc.html);
fs.writeFileSync(path.join(OUT, '06-executed-agreement.html'), agrDoc.html);
for (const [label, pdf] of [['executed CNDA PDF', cndaPdf], ['executed Agreement PDF', agrPdf]]) {
  const raw = pdf.toString('latin1');
  check(`${label}: valid PDF`, pdf.subarray(0, 5).toString() === '%PDF-');
  check(`${label}: no bracketed placeholder left`, PLACEHOLDERS.every(p => !raw.includes(p)));
  check(`${label}: carries IEC's script signature image`, raw.includes('/Subtype /Image') && raw.includes('/Im1 Do'));
}
check('executed Agreement PDF: no blank signature line left', !agrPdf.toString('latin1').includes('___'));

/* 5 — the README: what each artifact proves. */
fs.writeFileSync(path.join(OUT, 'README.md'), `# Partner sign-flow audit fix — evidence (Dec 6, 2026)

DrMorgan's order: "Fix audit Green". These artifacts were rendered by
\`scripts/prove-sign-fix.mjs\` with CLEARLY-MARKED test data only —
signer "Test Audit User", company "Test Audit Company LLC",
audit-test@example.com — never a real partner, never a real signature.

| File | What it proves |
| --- | --- |
| \`01-filled-cnda-sign-view.txt\` | Step 2 CNDA as the signer reads it: NO bracketed placeholder left — Effective Date is the signing date (${TODAY}), entity type/state and address from Step 1. |
| \`02-filled-agreement-step3.html\` | Step 3 Referral Agreement as rendered: §18 signature block FILLED (entity, signatory name/title, address/email, dates) with IEC pre-signed. |
| \`03-executed-cnda.pdf\` | The executed CNDA PDF the sign-complete email attaches: filled, dated, IEC's script signature embedded. |
| \`04-executed-agreement.pdf\` | The executed Referral Agreement PDF the sign-complete email attaches: filled §18, IEC pre-signed. |
| \`05-executed-cnda.html\` / \`06-executed-agreement.html\` | The HTML twins of the executed copies (the in-portal My CNDA / My Agreement views). |

Flow proof (mocked Neon + Resend, no real database, no real email):
\`node scripts/partner-sign-link.test.mjs\` — ALL GREEN, including:
sign-start refuses without the entity type/state or the address;
the served CNDA carries none of the six placeholders;
Step 3 renders the filled agreement; sign-complete emails the
activation link with BOTH executed PDFs attached (valid PDFs,
signer + IEC named, dated, signature image embedded).

Note: the CNDA's Schedules A/B keep their blank introduction-record
forms (Introduced Party / Opportunity / Date / Initials) — those are
part of the instrument's own text, completed per introduction, not
placeholders to fill at signing.

Deploy (on DrMorgan's word only — NOT deployed by this fix):
\`\`\`
cd ~/workspace/repos/iecincglobal-site-fresh
git checkout fix/partner-sign-executed-pdfs
git push origin fix/partner-sign-executed-pdfs
# then merge to the deployment branch in the Vercel project
# (partners.iecincglobal.com) and re-audit the live page.
\`\`\`
`);
console.log(failures === 0 ? '\nprove-sign-fix.mjs: ALL GREEN — evidence in ' + OUT : `\nprove-sign-fix.mjs: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
