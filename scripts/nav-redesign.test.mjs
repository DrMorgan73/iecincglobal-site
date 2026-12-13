/* Guard: IEC top nav redesign Dec 13, 2026 — 8 destinations wired,
   Book a Call gold pill, quiet Español/Team, mobile hamburger,
   function cap. Run: node scripts/nav-redesign.test.mjs */
import fs from 'node:fs';
let pass=0,fail=0; const ok=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n));};
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const en=['cnda.html','questionnaires.html','contractors.html','/desk/demos.html','media.html','book.html','es/welcome.html','/desk/login.html'];
const es=['cnda.html','questionnaires.html','contractors.html','/desk/demos.html','media.html','book.html','../welcome.html','/desk/login.html'];
for(const [file,hrefs] of [['welcome.html',en],['es/welcome.html',es],['es/index.html',es]]){
  const s=read(file);
  const nav=s.match(/<nav class="rd-nav"[\s\S]*?<\/nav>/)?.[0]||'';
  ok(file+' nav present',!!nav);
  for(const h of hrefs) ok(file+' href '+h,nav.includes(`href="${h}"`));
  ok(file+' exactly 8 nav links',(nav.match(/<a /g)||[]).length===8);
  ok(file+' book gold pill',/rd-util-book \{ background:#C9A227;[^}]*border-radius:999px/.test(s)&&nav.includes('class="rd-util-book"'));
  ok(file+' quiet utility',nav.includes('rd-util-quiet'));
  ok(file+' hamburger',s.includes('rd-menu-btn')&&s.includes('aria-expanded')&&s.includes("classList.toggle('open')"));
  ok(file+' mobile panel',/@media \(max-width:760px\)[\s\S]*\.rd-nav \{ display:none;/.test(s)&&s.includes('.rd-nav.open { display:flex; }'));
  ok(file+' navy gold serif',s.includes('#0E2A47')&&s.includes('#C9A227')&&s.includes('"Playfair Display"'));
}
const api=fs.readdirSync(new URL('../api',import.meta.url)).filter(f=>f.endsWith('.js')&&!f.startsWith('_'));
const node=api.filter(f=>!/runtime:\s*['"]edge['"]/.test(read('api/'+f)));
ok('node functions <=11 got '+node.length,node.length<=11);
console.log(`nav-redesign: ${pass} pass, ${fail} fail`);
process.exit(fail?1:0);
