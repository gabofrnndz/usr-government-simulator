const KEY='usr-sim-v1',R=n=>Math.floor(Math.random()*n),$=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const BILLS=[['Student Welfare Fund Act',20,4,8,0],['Campus Cleanliness Act',10,2,5,3],['Freedom of Information Act',5,8,0,2],['Peer Tutoring Program Act',15,3,7,1],['Appropriations Top-up Act',-30,-3,0,2],
['Barangay Restoration Act',10,1,1,-3,'Art. III §6 abolishes barangays'],['Faculty Discipline Transfer Act',0,2,0,-6,'Art. I §7 reserves discipline to the school'],['Indefinite Emergency Act',0,-10,0,-8,'Art. XIV §2 forbids indefinite suspension']];
let S,tab='Office',roll='';
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
let past=[],last=S?JSON.stringify(S):null;
function save(){const now=JSON.stringify(S);if(last&&now!==last)past=[...past.slice(-9),last];last=now;try{localStorage.setItem(KEY,now)}catch(e){}}
const log=t=>S.log.unshift(`Week ${S.week}: ${t}`);
// Art. XIII §13
const boardSize=n=>n>=36?10:n>=26?8:6;
// Hamilton largest remainder with minimum per unit
function hamilton(pops,seats,min=1){const T=pops.reduce((a,b)=>a+b,0),q=pops.map(p=>p/T*seats),a=q.map(x=>Math.max(min,Math.floor(x)));
let s=a.reduce((x,y)=>x+y,0);const o=q.map((x,i)=>i).sort((i,j)=>q[j]%1-q[i]%1);
for(let k=0;s<seats;k++,s++)a[o[k%o.length]]++;
while(s>seats){let i=a.map((x,i)=>i).filter(i=>a[i]>min).sort((i,j)=>(q[i]-a[i])-(q[j]-a[j]))[0];a[i]--;s--}return a}
function newGame(f){const parties=[f.party||'Unity Party','Reform Party','Youth Alliance'];
const provinces=[];for(const g of[11,12])for(const n of['A','B','C','D'])provinces.push({g,name:`Grade ${g}-${n}`,enr:18+R(28),d:2});
const h=hamilton(provinces.map(p=>p.enr),25);
S={pres:f.pres||'President',vp:f.vp||'Vice President',parties,provinces,h,week:1,trust:55,welfare:50,stab:70,funds:100,bill:null,laws:[],log:[],over:false};elect();log('The Republic is organized.');save()}
function elect(){const pick=()=>Math.random()<S.trust/120?0:1+R(2);
S.sen=Array.from({length:12},pick);S.house=S.h.flatMap(n=>Array.from({length:n},pick));log('COMEA certifies the congressional election.')}
function vote(seats,bonus){const v=seats.map(p=>Math.random()<.45+(p?-.1:.35)+(S.trust-50)/200+bonus);return{v,y:v.filter(x=>x).length,n:v.length}}
const dots=(l,r)=>`<p>${l}: ${r.y} yes, ${r.n-r.y} no</p><div class="seats">${r.v.map(x=>`<i class="${x?'y':''}"></i>`).join('')}</div>`;
function congress(need){const b=S.bill,bonus=(b[2]+b[3])/60,h=vote(S.house,bonus),s=vote(S.sen,bonus);roll=dots('House',h)+dots('Senate',s);return need(h)&&need(s)}
function enact(){const b=S.bill;if(S.funds<b[1]){log(`${b[0]} lapses: no funds to appropriate.`);S.bill=null;return}
S.funds-=b[1];S.trust+=b[2];S.welfare+=b[3];S.stab+=b[4];S.laws.push({b,week:S.week,struck:false});log(`${b[0]} becomes law.`);S.bill=null}
const act={
file(i){S.bill=BILLS[i];const ok=congress(r=>r.y>r.n/2);log(`${S.bill[0]} ${ok?'passes both chambers':'fails in Congress'}.`);if(!ok)S.bill=null},
sign(){roll='';enact()},
veto(){const ok=congress(r=>r.y>=Math.ceil(r.n*2/3));log(`Veto of ${S.bill[0]} ${ok?'overridden':'sustained'}.`);if(ok)enact();else S.bill=null},
week(){if(S.bill)return alert('Act on the pending bill first.');S.week++;roll='';S.funds+=12;S.welfare-=3;S.trust-=2;
for(const l of S.laws)if(l.b[5]&&!l.struck&&Math.random()<.7){l.struck=true;S.trust-=5;log(`Supreme Student Court voids ${l.b[0]}: ${l.b[5]}.`)}
const ev=[['A successful school fair lifts morale',4,3,1],['Audit finds missing receipts',-7,0,-3],['Heavy rains disrupt classes',0,-5,-4],['Public consultation goes well',5,0,2],['A quiet week',0,0,0]][R(5)];
S.trust+=ev[1];S.welfare+=ev[2];S.stab+=ev[3];log(ev[0]+'.');if(S.week%(S.term||10)==0)elect()},
address(){if(S.funds<5)return;S.funds-=5;S.trust+=4;log('President delivers a State of the Republic Address.')},
emergency(){const s=vote(S.sen,0),h=vote(S.house,0),end=s.y<s.n/2&&h.y<h.n/2;S.funds-=15;S.stab+=end?0:10;S.trust-=4;log(end?'Congress terminates the emergency declaration.':'Emergency declared under congressional oversight.')},
impeach(){const h=vote(S.house,(40-S.trust)/50-.3);roll=dots('House vote to impeach',h);if(h.y<=h.n/2)return log('Impeachment complaint fails in the House.');
const s=vote(S.sen,(40-S.trust)/50-.3);roll+=dots('Senate trial vote to convict',s);
if(s.y>=Math.ceil(s.n*2/3)){log(`${S.pres} is removed. ${S.vp} succeeds (Art. V §3).`);S.pres=S.vp;S.vp='New SSLG Vice President';S.trust=50}else log('The Senate acquits the President.')},
amend(){const ok=vote(S.house,.05),ok2=vote(S.sen,.05);const pass=ok.y>=ok.n*2/3&&ok2.y>=Math.ceil(ok2.n*2/3);roll=dots('House proposal',ok)+dots('Senate proposal',ok2);
if(!pass)return log('Amendment proposal lacks two-thirds.');const y=30+S.trust/2+R(21)-10;
if(y<=50)return log(`Referendum rejects the amendment (${y.toFixed(0)}% yes).`);
log(confirm('Ratified by referendum. Does the school administration approve?')?'Amendment approved and in effect.':'School withholds approval; amendment does not take effect.')},
reset(){if(confirm('Erase this game?')){S=null;roll='';try{localStorage.removeItem(KEY)}catch(e){}}}
};
function run(n,a){if(S.over&&n!='reset')return;act[n](a);if(S){for(const k of['trust','welfare','stab'])S[k]=Math.max(0,Math.min(100,S[k]));
if(!S.over&&(S.stab<=0||S.trust<=0)){S.over=true;log('Government collapses. School administration steps in. Game over.')}save()}render()}
const btn=(n,l,a='')=>`<button onclick="run('${n}',${a||0})">${l}</button>`;
const table=(h,rows)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const views={
Office:()=>`<section><h2>Week ${S.week}${S.over?', game over':''}</h2>${btn('week','End week')}${btn('address','Give address (5 funds)')}${btn('emergency','Declare emergency (15 funds)')}${btn('impeach','File impeachment')}${btn('amend','Propose amendment')}${btn('reset','New game')}${roll}</section><section><h2>Latest</h2>${S.log.slice(0,6).map(esc).join('<br>')}</section>`,
Congress:()=>`<section><h2>${S.bill?'On your desk: '+S.bill[0]:'File a bill'}</h2>${S.bill?btn('sign','Sign into law')+btn('veto','Veto'):BILLS.map((b,i)=>btn('file',`${b[0]} (cost ${b[1]})`,i)).join('')}${roll}</section><section><h2>Seats</h2>${table(['Party','Senate','House'],S.parties.map((p,i)=>[esc(p),S.sen.filter(x=>x==i).length,S.house.filter(x=>x==i).length]))}</section>`,
Provinces:()=>`<section><h2>Provinces and boards</h2>${table(['Province','Enrollment','Board','District seats','House seats'],S.provinces.map((p,i)=>{const pop=Array.from({length:p.d},(_,k)=>Math.floor(p.enr/p.d)+(k<p.enr%p.d?1:0));return[p.name,`<input type="number" min="1" max="60" value="${p.enr}" onchange="edit(${i},'enr',this.value)" style="width:5em">`,boardSize(p.enr),`<select onchange="edit(${i},'d',this.value)">${[2,3,4].map(n=>`<option ${n==p.d?'selected':''}>${n}</option>`).join('')}</select> ${hamilton(pop,boardSize(p.enr)).join(' / ')}`,S.h[i]]}))}<p>Enrollment changes reapportion the 25 House seats at the next election.</p></section>`,
Gazette:()=>`<section><h2>Laws</h2>${S.laws.map(l=>`${l.b[0]}, week ${l.week}${l.struck?' (voided)':''}`).join('<br>')||'No laws yet. File a bill in Congress.'}</section><section><h2>Record</h2>${S.log.map(esc).join('<br>')}</section>`};
function edit(i,k,v){S.provinces[i][k]=Math.max(k=='d'?2:1,Math.min(60,parseInt(v)||1));save();render()}
const el0=()=>S.h=hamilton(S.provinces.map(p=>p.enr),S.nh||25);
const baseElect=elect;elect=()=>{el0();baseElect()};
function render(){$('#nav').innerHTML='';$('#stats').innerHTML='';$('#who').textContent='';
if(!S){$('#view').innerHTML=`<section><h2>Take office</h2><form id="f"><input name="pres" placeholder="President's name"><input name="vp" placeholder="Vice President's name"><input name="party" placeholder="Your party"><button>Start term</button></form></section>`;
$('#f').onsubmit=e=>{e.preventDefault();newGame(Object.fromEntries(new FormData(e.target)));render()};return}
$('#who').textContent=`President ${S.pres}, Vice President ${S.vp}`;
$('#stats').innerHTML=[['Trust',S.trust],['Welfare',S.welfare],['Stability',S.stab],['Funds',S.funds]].map(x=>`<span><b>${x[1]}</b> ${x[0]}</span>`).join('');
$('#nav').innerHTML=Object.keys(views).map(k=>`<button class="${k==tab?'on':''}" onclick="tab='${k}';roll='';render()">${k}</button>`).join('');
$('#view').innerHTML=views[tab]()}
render();
