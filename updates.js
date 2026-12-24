// Section names, apportionment, districts, campaigns and budget
const pops=p=>p.dp?.length==p.d?p.dp:Array.from({length:p.d},(_,k)=>Math.floor(p.enr/p.d)+(k<p.enr%p.d?1:0));
// Art. XIII §15: two districts split equally; three or more use Hamilton
function boardSplit(p){const n=boardSize(p.enr),q=pops(p);if(p.d>2)return hamilton(q,n);const a=[Math.floor(n/2),Math.floor(n/2)];if(n%2)a[q[1]>q[0]?1:0]++;return a}
const math=(names,q,seats,got)=>{const T=q.reduce((a,b)=>a+b,0);return table(['Unit','Population','Quota','Whole','Remainder','Seats'],q.map((x,i)=>{const v=x/T*seats;return[names[i],x,v.toFixed(3),Math.floor(v),(v%1).toFixed(3),got[i]]}))};
function setName(v){v=v.trim().slice(0,40);if(!v||S.provinces.some((q,i)=>i!=sec&&q.name==esc(v)))return render();const p=S.provinces[sec];log(`${p.name} is renamed ${esc(v)}.`);p.name=esc(v);save();render()}
function setDistrict(k,key,v){const p=S.provinces[sec];if(key=='pop'){const q=[...pops(p)];q[k]=Math.max(1,Math.min(60,parseInt(v)||1));p.dp=q;p.enr=q.reduce((a,b)=>a+b,0)}else{(p.dn??=[])[k]=v.trim().slice(0,30)}save();render()}
function setCount(v){const p=S.provinces[sec];p.d=+v;delete p.dp;delete p.res;for(const s of p.roster||[])if((s.dist||0)>=p.d)s.dist=0;save();render()}
function assign(j,v){S.provinces[sec].roster[j].dist=+v;save();render()}
delete views.Provinces;
views.Districts=()=>{const p=S.provinces[sec]||S.provinces[sec=0],q=pops(p),split=boardSplit(p),names=q.map((_,k)=>esc(p.dn?.[k]||`District ${k+1}`)),T=S.provinces.map(x=>x.enr),H=S.nh||25;
return`<section><h2>Province</h2><select aria-label="Section" onchange="sec=+this.value;render()">${S.provinces.map((x,i)=>`<option value="${i}" ${i==sec?'selected':''}>${x.name}</option>`).join('')}</select> <label>Name <input value="${p.name}" onchange="setName(this.value)"></label> <label>Districts <select onchange="setCount(this.value)">${[2,3,4].map(n=>`<option ${n==p.d?'selected':''}>${n}</option>`).join('')}</select></label><p>${p.enr} students, ${boardSize(p.enr)} board seats</p></section>
<section><h2>District detail</h2>${table(['Name','Population','Board seats','Elected members'],q.map((n,k)=>[`<input aria-label="District name" value="${names[k]}" onchange="setDistrict(${k},'name',this.value)">`,`<input type="number" aria-label="Population" value="${n}" style="width:5em" onchange="setDistrict(${k},'pop',this.value)">`,split[k],(p.res?.[k]||[]).map(esc).join('; ')||'None yet']))}${p.roster?.length?'<h3>Student districts</h3>'+table(['Student','District'],p.roster.map((s,j)=>[esc(s.n),`<select aria-label="District" onchange="assign(${j},this.value)">${names.map((n,k)=>`<option value="${k}" ${k==(s.dist||0)?'selected':''}>${n}</option>`).join('')}</select>`])):''}</section>
<section><h2>Board apportionment</h2>${p.d>2?math(names,q,boardSize(p.enr),split):'<p>With two districts, seats are split equally (Art. XIII §15).</p>'}<h2>House apportionment</h2><p>Quota = section enrollment ÷ total × ${H} seats. Each section gets at least one, so seats can differ from the plain remainder result. Applies at the next election.</p>${math(S.provinces.map(x=>x.name),T,H,hamilton(T,H))}</section>`};
function rally(){if((S.camp||0)>=3)return;S.camp=(S.camp||0)+1;log(`${esc(S.parties[0])} holds a campaign rally.`);save();render()}
const elect2=elect;elect=()=>{elect2();S.camp=0};
const returns=views.Elections;
views.Elections=()=>`<section><h2>Campaign</h2><p>Next regular election: week ${(Math.floor(S.week/(S.term||10))+1)*(S.term||10)}. Rallies used: ${S.camp||0} of 3.</p><button onclick="rally()">Hold a rally</button>${btn('election','Hold election now')}</section>${returns()}${S.ret?.by?`<section><h2>Turnout by section</h2>${table(['Section','Registered','Voted','Turnout'],S.ret.by)}</section>`:''}`;
// National budget (Art. XII): [office, trust, welfare, stability, income] per 10 points
const DEPTS=[['Education and Academic Affairs',1,3,0,0],['Finance',0,0,0,4],['Public Information',3,0,0,0],['Student Welfare',1,3,0,0],['Environment and Sustainability',0,1,2,0],['Internal Administration',0,0,3,0],['Provincial allocations',1,2,1,0]];
let draft=DEPTS.map(()=>0);
const period=()=>Math.floor((S.week-1)/10);
function setLine(i,v){draft[i]=Math.max(0,Math.min(999,parseInt(v)||0));render()}
act.budget=()=>{const total=draft.reduce((a,b)=>a+b,0);if(S.budgetPeriod===period()||!total||total>S.funds)return;
const h=vote(S.house,0),s=vote(S.sen,0);roll=dots('House',h)+dots('Senate',s);if(h.y<=h.n/2||s.y<=s.n/2)return log('Congress rejects the budget. Revise and resubmit.');
S.funds-=total;S.budgetPeriod=period();DEPTS.forEach((d,i)=>{const u=draft[i]/10;S.trust+=Math.round(d[1]*u);S.welfare+=Math.round(d[2]*u);S.stab+=Math.round(d[3]*u);S.funds+=Math.round(d[4]*u)});
(S.ledger??=[]).unshift({week:S.week,lines:[...draft],total,prov:hamilton(S.provinces.map(p=>p.enr),draft[6],0)});log(`Congress passes a budget of ${total}.`);draft=DEPTS.map(()=>0)};
views.Budget=()=>{const total=draft.reduce((a,b)=>a+b,0),b=S.ledger?.[0];return`<section><h2>National budget</h2><p>Available: ${S.funds}. Drafted: ${total}. One approved budget every 10 weeks.</p>${table(['Office','Amount'],DEPTS.map((d,i)=>[d[0],`<input type="number" min="0" aria-label="${d[0]}" value="${draft[i]}" style="width:6em" onchange="setLine(${i},this.value)">`]))}${S.budgetPeriod===period()?'<p>A budget is already approved for this period.</p>':total>S.funds?'<p>Lower the amounts to fit the available funds.</p>':btn('budget','Submit to Congress')}${roll}</section>${b?`<section><h2>Latest provincial shares</h2>${table(['Province','Share'],S.provinces.map((p,i)=>[p.name,b.prov[i]??0]))}<h2>Ledger</h2>${table(['Week','Total'],S.ledger.map(x=>[x.week,x.total]))}</section>`:''}`};
render();
