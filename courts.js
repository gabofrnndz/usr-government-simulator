// Student courts, custom bills, overview
const clean=s=>String(s||'').replace(/[<>&"`]/g,'').trim().slice(0,70);
// [case type, court of first instance]
const CASES=[['Election protest','COMEA'],['Constitutional challenge','Supreme Student Court'],['Rights petition','Provincial Student Court'],['Public records request','Regional Student Court']];
const STEPS=['Filed','Notice sent','Heard','Decided'];
function bench(){return everyone().filter(s=>s.pos.endsWith('Student Justice'))}
function fileCase(){const who=clean($('#who2').value),issue=clean($('#issue').value),k=+$('#ctype').value;if(!who||!issue)return alert('Enter a petitioner and the issue.');
(S.cases??=[]).unshift({who,issue,k,court:CASES[k][1],step:0,ruling:''});log(`${who} files a ${CASES[k][0].toLowerCase()}.`);save();render()}
function advance(i){const c=S.cases[i];if(c.step<2)c.step++;save();render()}
function rule(i,grant){const c=S.cases[i];if(c.step!=2)return;const why=clean($('#why'+i).value);if(!why)return alert('Write the reason for the ruling.');
if(c.court=='Supreme Student Court'&&!bench().length)return alert('Appoint a Student Justice in the Students tab first.');
c.step=3;c.ruling=`${grant?'Granted':'Denied'} by ${c.court}: ${why}`;S.stab=Math.min(100,S.stab+1);log(`${c.court} ${grant?'grants':'denies'} the petition of ${c.who}.`);save();render()}
function appeal(i){const c=S.cases[i];if(c.step!=3||c.court=='Supreme Student Court')return;c.court=c.court=='Court of Appeals'||c.court=='COMEA'?'Supreme Student Court':'Court of Appeals';c.step=0;log(`${c.who} appeals to the ${c.court}.`);save();render()}
views.Courts=()=>`<section><h2>File a case</h2><p>Courts here handle government matters only. Student discipline stays with the school (Art. I §7).</p><input id="who2" aria-label="Petitioner" placeholder="Petitioner"><select id="ctype" aria-label="Case type">${CASES.map((c,i)=>`<option value="${i}">${c[0]}</option>`).join('')}</select><input id="issue" aria-label="Issue" placeholder="Issue in one line" size="40"><button onclick="fileCase()">File case</button><p>Justices appointed: ${bench().map(s=>esc(s.n)).join(', ')||'none'}</p></section>
${(S.cases||[]).map((c,i)=>`<section><h3>${CASES[c.k][0]}: ${esc(c.who)}</h3><p>${esc(c.issue)}<br>${c.court}, ${STEPS[c.step].toLowerCase()}</p>${c.step<2?`<button onclick="advance(${i})">${c.step?'Hold hearing':'Send notice'}</button>`:c.step==2?`<input id="why${i}" aria-label="Reason" placeholder="Reason for ruling" size="40"><button onclick="rule(${i},true)">Grant</button><button onclick="rule(${i},false)">Deny</button>`:`<p>${esc(c.ruling)}</p>${c.court=='Supreme Student Court'?'<p>This ruling is final.</p>':`<button onclick="appeal(${i})">Appeal</button>`}`}</section>`).join('')}`;
// custom bills: [title, cost, trust, welfare, stability]
const AREAS={Welfare:[1,8,0],Environment:[2,3,4],Transparency:[8,0,2],Academics:[3,6,1]};
function ownBill(){const t=clean($('#bt').value),cost=Math.max(0,Math.min(100,parseInt($('#bc').value)||0));if(!t)return alert('Give the bill a title.');if(S.bill)return;const f=Math.min(1,cost/15);
S.bill=[t,cost,...AREAS[$('#ba').value].map(x=>Math.round(x*f))];S.stage=0;roll='';log(`${t} is referred to committee.`);save();render()}
const cong=views.Congress;
views.Congress=()=>(S.bill?'':`<section><h2>Write your own bill</h2><input id="bt" aria-label="Title" placeholder="Bill title" size="36"><select id="ba" aria-label="Area">${Object.keys(AREAS).map(a=>`<option>${a}</option>`)}</select><input id="bc" type="number" min="0" max="100" value="15" aria-label="Cost" style="width:5em"><button onclick="ownBill()">File bill</button><p>Cost is in funds. Benefits grow with cost up to 15.</p></section>`)+cong();
function needs(){const held=new Set(everyone().map(s=>s.pos)),a=[];
if(S.bill)a.push(['Congress',`${S.bill[0]} is pending`]);
if(!everyone().length)a.push(['Students','No class rosters yet']);
for(const p of POSTS.slice(3))if(!held.has(p))a.push(['Students',`${p} is vacant`]);
if(S.budgetPeriod!==Math.floor((S.week-1)/10))a.push(['Budget','No approved budget for this period']);
const open=(S.cases||[]).filter(c=>c.step<3).length;if(open)a.push(['Courts',`Open cases: ${open}`]);
for(const k of['trust','welfare','stab'])if(S[k]<30)a.push(['Office',`${k=='stab'?'Stability':k[0].toUpperCase()+k.slice(1)} is low (${S[k]})`]);return a}
const old={...views};for(const k in views)delete views[k];
Object.assign(views,{Overview:()=>`<section><h2>Needs your attention</h2>${table(['Matter',''],needs().map(([t,m])=>[m,`<button onclick="tab='${t}';render()">Open ${t}</button>`]))}<p>Next regular election: week ${(Math.floor(S.week/(S.term||10))+1)*(S.term||10)}.</p></section><section><h2>Recent record</h2>${S.log.slice(0,8).map(esc).join('<br>')}</section>`},old);
tab='Overview';render();
