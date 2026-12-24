// Section rosters, appointments and candidacy
const POSTS=['','Governor','Vice Governor','Executive Secretary','Chief Student Justice','Associate Student Justice','COMEA Chairperson','COMEA Commissioner','COA Chairperson','COA Commissioner','Student Ombudsman'],ELECTIVE=['Senator','Representative','Board Member'],RACE=['','Senate','House','Board'];
const SINGLE=['Governor','Vice Governor','Chief Student Justice','COMEA Chairperson','COA Chairperson','Student Ombudsman'];
let sec=0;
const everyone=()=>S.provinces.flatMap(p=>p.roster||[]);
function senateRunners(){return everyone().filter(s=>s.run=='Senate'&&cleared(s)).map(s=>({n:s.n,p:s.party,v:0,id:s.id}))}
function seatStudents(c){const all=everyone();for(const s of all){if(ELECTIVE.includes(s.pos))s.pos='';if(s.run)s.res='Lost'}
const win=(s,pos)=>{if(s.pos=='Governor')S.provinces.find(p=>p.roster?.includes(s)).gov='Vacant';if(s.pos=='Vice Governor')S.provinces.find(p=>p.roster?.includes(s)).vg='Vacant';s.pos=pos;s.res='Elected'};
for(const x of c.slice(0,S.ns||12)){const s=all.find(s=>s.id==x.id);if(s)win(s,'Senator')}
let k=0;S.provinces.forEach((p,i)=>{const rank=r=>(p.roster||[]).filter(s=>s.run==r&&cleared(s)).map(s=>[s,Math.random()+(s.party?0:(S.trust-50)/100)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
rank('House').slice(0,S.h[i]).forEach((s,j)=>{win(s,'Representative');S.house[k+j]=s.party});k+=S.h[i];
p.res=boardSplit(p).map((n,d)=>{const w=rank('Board').filter(s=>(s.dist||0)==d).slice(0,n);w.forEach(s=>win(s,'Board Member'));return w.map(s=>s.n)})});
for(const s of all)s.run=''}
function addStudents(){const p=S.provinces[sec];p.roster??=[];const names=$('#names').value.split('\n').map(x=>x.trim().slice(0,60)).filter(x=>x);
for(const n of names)if(!p.roster.some(s=>s.n.toLowerCase()==n.toLowerCase()))p.roster.push({id:Date.now()+'-'+R(1e9),n,pos:'',run:'',res:'',party:0});
p.enr=Math.max(p.enr,p.roster.length);save();render()}
function setStudent(j,k,v){const p=S.provinces[sec],s=p.roster[j];
if(k=='pos'){if(SINGLE.includes(v)){const scope=v.includes('Governor')?p.roster:everyone();if(scope.some(o=>o!==s&&o.pos==v)){alert(`${v} is already filled. Vacate it first.`);return render()}}
if(s.pos=='Governor')p.gov='Vacant';if(s.pos=='Vice Governor')p.vg='Vacant';if(v=='Governor')p.gov=s.n;if(v=='Vice Governor')p.vg=s.n;log(v?`${s.n} takes the post of ${v}.`:`${s.n} leaves office.`)}
if(k=='run'){s.res=v?'Filed':'';log(v?`${s.n} files candidacy for ${v}.`:`${s.n} withdraws candidacy.`)}
s[k]=k=='party'?+v:v;save();render()}
function dropStudent(j){const p=S.provinces[sec],s=p.roster[j];if(!confirm(`Remove ${s.n}?`))return;if(s.pos=='Governor')p.gov='Vacant';if(s.pos=='Vice Governor')p.vg='Vacant';p.roster.splice(j,1);save();render()}
const pick=(j,k,list,cur)=>`<select aria-label="${k}" onchange="setStudent(${j},'${k}',this.value)">${list.map(([v,l])=>`<option value="${v}" ${v==cur?'selected':''}>${l}</option>`).join('')}</select>`;
act.election=()=>elect();
views.Students=()=>{const p=S.provinces[sec]||S.provinces[sec=0],r=p.roster||[];
return`<section><h2>Class roster</h2><select aria-label="Section" onchange="sec=+this.value;render()">${S.provinces.map((q,i)=>`<option value="${i}" ${i==sec?'selected':''}>${q.name}</option>`).join('')}</select><p><textarea id="names" rows="4" cols="32" placeholder="Dela Cruz, Juan M."></textarea><br><button onclick="addStudents()">Add students</button>${btn('election','Hold election now')}</p>
${r.length?table(['Student','Post','Running for','Party','Result',''],r.map((s,j)=>[`<input aria-label="Student name" value="${esc(s.n)}" onchange="renameStudent(${j},this.value)">`,pick(j,'pos',[...POSTS,...ELECTIVE.filter(x=>x==s.pos)].map(x=>[x,x||'None']),s.pos),pick(j,'run',RACE.map(x=>[x,x||'Not running']),s.run),pick(j,'party',S.parties.map((x,i)=>[i,esc(x)]),s.party),s.res,`<button onclick="dropStudent(${j})">Remove</button>`])):'<p>No students yet. Paste the class list to start.</p>'}</section>
<section><h2>All officials and candidates</h2>${table(['Student','Section','Post','Candidacy'],S.provinces.flatMap(q=>(q.roster||[]).filter(s=>s.pos||s.run).map(s=>[esc(s.n),q.name,s.pos,s.run])))}</section>`};
render();
