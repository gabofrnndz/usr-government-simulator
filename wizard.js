// Guided founding screen and undo
const WSTEPS=['School','Sections','Congress and parties','Officers','Review'];
const fresh=()=>({school:'',start:'2026-06-01',level:'Normal',term:'10',g7:'',g8:'',g9:'',g10:'',g11:'Rizal, 35\nBonifacio, 35',g12:'Mabini, 35\nLuna, 35',ns:'12',nh:'25',parties:'Unity Party\nReform Party\nYouth Alliance',pres:'',vp:''});
let wiz={step:0,data:fresh()};
const sections=d=>[7,8,9,10,11,12].flatMap(g=>String(d['g'+g]).split('\n').map(l=>l.split(',')).filter(x=>x[0].trim()).slice(0,12).map(([n,z])=>({g,name:`Grade ${g}-${clean(n)}`,enr:Math.max(1,Math.min(60,parseInt(z)||35)),d:2,ord:0})));
const partyList=d=>[...new Set(d.parties.split('\n').map(clean).filter(x=>x))].slice(0,4);
function problem(d,step){const p=sections(d);
if(step==0&&!d.school.trim())return'Enter the school name.';
if(step==0&&!d.start)return'Choose the first day of the school year.';
if(step==1&&!p.length)return'Add at least one section.';
if(step==1&&new Set(p.map(x=>x.name.toLowerCase())).size<p.length)return'Two sections in one grade have the same name.';
if(step==2&&partyList(d).length<2)return'Enter at least two different parties.';return''}
const w=(k,l,type='text',x='')=>`<p><label>${l}<br><input name="${k}" type="${type}" value="${esc(wiz.data[k])}" ${x}></label></p>`;
const area=(k,l)=>`<p><label>${l}<br><textarea name="${k}" rows="4" cols="34">${esc(wiz.data[k])}</textarea></label></p>`;
const choose=(k,l,o)=>`<p><label>${l}<br><select name="${k}">${o.map(([v,t])=>`<option value="${v}" ${v==wiz.data[k]?'selected':''}>${t}</option>`).join('')}</select></label></p>`;
const pages=[
()=>w('school','School name')+w('start','First day of the school year','date')+choose('level','Starting conditions',[['Calm','Calm: high trust and more funds'],['Normal','Normal'],['Crisis','Crisis: low trust and few funds']])+choose('term','Time between elections',[[5,'5 weeks'],[10,'10 weeks'],[20,'20 weeks']]),
()=>'<p>One section per line, as name and class size, such as Rizal, 35. Leave a grade empty to skip it.</p><div class="grid">'+[7,8,9,10,11,12].map(g=>area('g'+g,'Grade '+g)).join('')+'</div>',
()=>w('ns','Senate seats (6 to 24)','number','min="6" max="24"')+w('nh','House seats (at least one per section, up to 80)','number','min="6" max="80"')+area('parties','Parties, one per line (2 to 4). The first is yours.'),
()=>'<p>Enter the current SSLG officers, or leave blank to generate names.</p>'+w('pres','SSLG President')+w('vp','SSLG Vice President'),
()=>{const d=wiz.data,p=sections(d),H=Math.max(p.length,Math.min(80,+d.nh||25)),h=hamilton(p.map(x=>x.enr),H);return`<p><b>${esc(d.school)}</b>: ${p.length} sections, ${p.reduce((a,x)=>a+x.enr,0)} students, ${H} House seats. Parties: ${partyList(d).map(esc).join(', ')}.</p>${table(['Province','Students','Board seats','House seats'],p.map((x,i)=>[x.name,x.enr,boardSize(x.enr),h[i]]))}`}];
function keep(){const f=$('#w');if(f)for(const[k,v]of new FormData(f))wiz.data[k]=v}
function go(to){keep();if(to>wiz.step){const m=problem(wiz.data,wiz.step);if(m)return alert(m)}wiz.step=to;render()}
function establish(){const d=wiz.data;for(let i=0;i<3;i++){const m=problem(d,i);if(m)return alert(m)}
const provinces=sections(d),[trust,welfare,stab,funds]=LEVEL[d.level];
S={school:clean(d.school),start:d.start,term:+d.term,pres:clean(d.pres)||nm(),vp:clean(d.vp)||nm(),parties:partyList(d),provinces,ns:Math.max(6,Math.min(24,+d.ns||12)),nh:Math.max(provinces.length,Math.min(80,+d.nh||25)),week:1,day:0,trust,welfare,stab,funds,bill:null,laws:[],log:[],over:false};
past=[];last=null;elect();log(`${S.school} founds its republic.`);tab='Overview';wiz={step:0,data:fresh()};save();render()}
function undo(){if(!past.length)return;if(timer){clearInterval(timer);timer=null}last=past.pop();S=JSON.parse(last);roll='';try{localStorage.setItem(KEY,last)}catch(e){}render()}
const render3=render;
render=()=>{render3();if(S){$('#stats').insertAdjacentHTML('beforeend',`<button onclick="undo()" ${past.length?'':'disabled'}>Undo</button>`);return}
past=[];last=null;const i=wiz.step;
$('#view').innerHTML=`<section><h2>Found your republic</h2><p>${WSTEPS.map((s,j)=>j==i?`<b class="step">${s}</b>`:s).join(', ')}</p><form id="w" onsubmit="return false">${pages[i]()}</form>${i?`<button onclick="go(${i-1})">Back</button>`:''}${i<4?`<button class="on" onclick="go(${i+1})">Next</button>`:'<button class="on" onclick="establish()">Establish the republic</button>'}</section>${i?'':`<section>${file}</section>`}`};
render();
