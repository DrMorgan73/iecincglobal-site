import assert from 'node:assert'; import fs from 'node:fs';
const html=fs.readFileSync(new URL('../desk/podcast-mixer.html',import.meta.url),'utf8');
for(const x of ['value="downloads"','value="cloud"','showDirectoryPicker','Montage Editor','data-shot="closeup"','data-shot="auto"','splitAtPlayhead','Ripple delete','lutFilter','drawScopes','data-export-aspect="1080x1920"','deliverTake','/api/podcast-upload']) assert.ok(html.includes(x),x);
assert.ok(!/coming soon/i.test(html));
for(const x of ['@media (max-width: 820px)','section[aria-label="Video switcher"] { order: -2; }','.rec-cluster { display: contents; }','min-height: 44px','.montage-row { min-width: 560px; }','class="tl-scroll"','overflow-x: clip']) assert.ok(html.includes(x),'mobile: '+x);
const api=fs.readFileSync(new URL('../api/yt-archive.js',import.meta.url),'utf8');
assert.ok(api.includes('handleUpload')&&api.includes('podcast-upload'));
assert.ok(!fs.existsSync(new URL('../api/podcast-upload.js',import.meta.url)),'no extra function: Hobby 12-function cap');
console.log('podcast mixer editor/save tests PASS');
