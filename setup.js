// Founding setup and constitutional institutions
const LEVEL={Calm:[70,65,85,150],Normal:[55,50,70,100],Crisis:[35,35,45,50]};
const field=(l,h)=>`<p><label>${l}<br>${h}</label></p>`,inp=(n,v,t='text',x='')=>`<input name="${n}" type="${t}" value="${v}" ${x}>`;
const setup=()=>`<form id="f"><section><h2>Found your republic</h2>${field('School name',inp('school','','text','required'))}${field('First day of the school year',inp('start','2026-06-01','date','required'))}${field('Starting conditions',`<select name="level"><option>Normal</option><option>Calm</option><option>Crisis</option></select>`)}</section>
<section><h2>Regions and Provinces</h2><p>Grade levels ${[7,8,9,10,11,12].map(g=>`<label><input type="checkbox" name="g" value="${g}" ${g>10?'checked':''}>${g}</label>`).join(' ')}</p>${field('Section names, separated by commas (up to 8)',inp('secs','A, B, C, D'))}${field('Typical class size',inp('size',35,'number','min="10" max="55"'))}</section>
<section><h2>Congress and parties</h2>${field('Senate seats',inp('ns',12,'number','min="6" max="24"'))}${field('House seats (at least one per section)',inp('nh',25,'number','min="6" max="80"'))}${field('Parties, one per line (2 to 4). The first is yours.','<textarea name="parties" rows="4">Unity Party\nReform Party\nYouth Alliance</textarea>')}</section>
<section><h2>Current SSLG officers</h2><p>The constitution gives these officers the national posts. Leave blank to generate names.</p>${field('SSLG President',inp('pres',''))}${field('SSLG Vice President',inp('vp',''))}<button>Establish the republic</button></section></form>`;
function found(fd){const v=k=>String(fd.get(k)||'').trim(),grades=fd.getAll('g').map(Number),secs=v('secs').split(',').map(x=>x.trim().slice(0,20)).filter(x=>x).slice(0,8);
let parties=v('parties').split('\n').map(x=>x.trim()).filter(x=>x).slice(0,4);
if(!grades.length||!secs.length||parties.length<2)return alert('Choose a grade level, a section and at least two parties.');
const size=+v('size')||35,provinces=grades.flatMap(g=>secs.map(n=>({g,name:`Grade ${g}-${esc(n)}`,enr:Math.max(1,size-7+R(15)),d:2,ord:0})));
const[trust,welfare,stab,funds]=LEVEL[v('level')],ns=Math.max(6,Math.min(24,+v('ns')||12)),nh=Math.max(provinces.length,Math.min(80,+v('nh')||25));
S={school:v('school'),start:v('start'),pres:v('pres')||nm(),vp:v('vp')||nm(),parties,provinces,ns,nh,week:1,day:0,trust,welfare,stab,funds,bill:null,laws:[],log:[],over:false};
elect();log(`${S.school} founds its republic.`);tab='Map';save();render()}
Object.assign(act,{
audit(){if(S.funds<3)return;S.funds-=3;if(Math.random()<.35){S.trust+=4;S.funds+=8;log('COA finds irregular spending and recovers 8 funds.')}else{S.trust+=1;log('COA publishes a clean audit report.')}},
complaint(){if(Math.random()<.5){S.trust+=3;S.stab-=2;log('The Ombudsman upholds a complaint and refers it to school authorities.')}else log('The Ombudsman dismisses a complaint after a hearing.')},
council(){if(S.funds<4)return;S.funds-=4;S.stab+=3;S.welfare+=2;log('The National Regional Council submits joint recommendations.')},
ordinance(i){const p=S.provinces[i];if(S.funds<2)return;const b=boardSize(p.enr),y=R(b+1);if(y<=b/2)return log(`${p.name} board rejects an ordinance (${y} of ${b}).`);
S.funds-=2;p.ord=(p.ord||0)+1;S.welfare+=2;log(`${p.name} passes a classroom welfare ordinance (${y} of ${b}).`)}});
views.Institutions=()=>`<section><h2>Independent bodies</h2>${btn('audit','Order COA audit (3 funds)')}${btn('complaint','File Ombudsman complaint')}${btn('council','Convene Regional Council (4 funds)')}</section><section><h2>Provincial ordinances (2 funds if passed)</h2>${table(['Province','Passed','Board'],S.provinces.map((p,i)=>[p.name,p.ord||0,btn('ordinance','Table ordinance',i)]))}</section><section><h2>Latest</h2>${S.log.slice(0,4).map(esc).join('<br>')}</section>`;
const render1=render;
render=()=>{render1();if(!S){sel=null;if(timer){clearInterval(timer);timer=null}$('#view').innerHTML=setup();$('#f').onsubmit=e=>{e.preventDefault();found(new FormData(e.target))}}else if(S.school)$('#who').textContent=`${S.school}. President ${S.pres}, Vice President ${S.vp}`};
render();
