// One directory for every office: executive, legislative, judicial, commissions, local
let branch='Executive',seats={};
const byPost=(post,i=0)=>everyone().filter(s=>s.pos==post)[i]?.n||'';
const named=(key,def)=>S.off?.[key]??def;
function allSeats(){const out=[],add=(b,group,key,title,def='',party)=>out.push({b,group,key,title,name:named(key,def),party});
add('Executive','National','pres','President',S.pres);add('Executive','National','vp','Vice President',S.vp);
['Education and Academic Affairs','Finance','Public Information','Student Welfare','Environment and Sustainability','Internal Administration'].forEach((d,i)=>add('Executive','Cabinet','sec'+i,'Secretary of '+d,byPost('Executive Secretary',i)));
S.sen.forEach((p,i)=>add('Legislative','Senate','sen'+i,`Senator ${i+1}`,S.ret?.c[i]?.n||'',['sen',i]));
let k=0;S.provinces.forEach((pr,i)=>{const w=(pr.roster||[]).filter(s=>s.pos=='Representative');for(let j=0;j<S.h[i];j++,k++)add('Legislative','House',`rep${i}-${j}`,`${pr.name}, seat ${j+1}`,w[j]?.n||'',['house',k])});
add('Judicial','Supreme Student Court','cj','Chief Student Justice',byPost('Chief Student Justice'));
for(let i=0;i<4;i++)add('Judicial','Supreme Student Court','aj'+i,'Associate Justice '+(i+1),byPost('Associate Student Justice',i));
for(let i=0;i<3;i++)add('Judicial','Court of Appeals','ca'+i,'Appeals Justice '+(i+1));
const grades=[...new Set(S.provinces.map(p=>p.g))];
grades.forEach(g=>add('Judicial','Regional Courts','rc'+g,`Grade ${g} Regional Judge`));
S.provinces.forEach((p,i)=>add('Judicial','Provincial Courts','pc'+i,`${p.name} Judge`));
[['COMEA',['Chairperson','Vice Chairperson','Commissioner 1','Commissioner 2','Commissioner 3']],['COA',['Chairperson','Commissioner 1','Commissioner 2']]].forEach(([c,t])=>t.forEach((x,i)=>add('Commissions',c,c+i,x,i==0?byPost(c+' Chairperson'):x.startsWith('Commissioner')?byPost(c+' Commissioner',+x.slice(-1)-1):'')));
add('Commissions','Ombudsman','omb','Student Ombudsman',byPost('Student Ombudsman'));
grades.forEach(g=>add('Local','Regional Governors','rg'+g,`Grade ${g} Governor`));
S.provinces.forEach((p,i)=>{add('Local',p.name,'gov'+i,'Governor',p.gov);add('Local',p.name,'vg'+i,'Vice Governor',p.vg);
boardSplit(p).forEach((n,d)=>{for(let j=0;j<n;j++)add('Local',p.name,`bm${i}-${d}-${j}`,`${p.dn?.[d]?esc(p.dn[d]):'District '+(d+1)} Board Member ${j+1}`,p.res?.[d]?.[j]||'')})});
return out}
function setOfficial(n,v){const s=seats[n];v=clean(v);const clash={Legislative:'Judicial',Judicial:'Legislative'}[s.b];
if(v&&clash&&allSeats().some(o=>o.b==clash&&o.name.toLowerCase()==v.toLowerCase())){alert('Art. VI §12: one person cannot sit in both Congress and the Judiciary.');return render()}
const m=s.key.match(/^(gov|vg)(\d+)$/);
if(s.key=='pres'||s.key=='vp'){if(!v)return render();S[s.key]=v}else if(m)S.provinces[m[2]][m[1]]=v||'Vacant';else(S.off??={})[s.key]=v;
log(v?`${v} now holds ${s.title} (${s.group}).`:`${s.title} (${s.group}) is vacated.`);save();render()}
function setSeatParty(n,v){const[c,i]=seats[n].party;S[c][i]=+v;save();render()}
views.Officials=()=>{seats=allSeats();const list=seats.map((s,n)=>({...s,n})).filter(s=>s.b==branch);
return`<section>${['Executive','Legislative','Judicial','Commissions','Local'].map(b=>`<button class="${b==branch?'on':''}" onclick="branch='${b}';render()">${b}</button>`).join('')}<p>Type a name or pick a student, then press Enter. Clear the box to vacate.</p><datalist id="people">${everyone().map(s=>`<option value="${esc(s.n)}">`).join('')}</datalist></section>${[...new Set(list.map(s=>s.group))].map(g=>`<section><h3>${g}</h3>${table(['Office','Holder','Party'],list.filter(s=>s.group==g).map(s=>[s.title,`<input list="people" aria-label="${s.title}" value="${esc(s.name)}" placeholder="Vacant" onchange="setOfficial(${s.n},this.value)">`,s.party?`<select aria-label="Party" onchange="setSeatParty(${s.n},this.value)">${S.parties.map((p,i)=>`<option value="${i}" ${S[s.party[0]][s.party[1]]==i?'selected':''}>${esc(p)}</option>`).join('')}</select>`:'']))}</section>`).join('')}`};
// elected seats are refilled by each election
const elect3=elect;elect=()=>{for(const k in S.off||{})if(/^(sen|rep|bm)/.test(k))delete S.off[k];elect3()};
bench=()=>allSeats().filter(s=>s.group=='Supreme Student Court'&&s.name).map(s=>({n:s.name,pos:s.title}));
const needs0=needs;needs=()=>{const held=allSeats().filter(s=>s.name);return needs0().filter(([t,m])=>!(t=='Students'&&m.endsWith('vacant')&&held.some(s=>(s.group+' '+s.title).includes(m.replace(' is vacant','').replace(/^(COMEA|COA) /,'')))))};
render();
