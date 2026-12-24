// Cabinet, SSLG officers, school supervision, candidacy screening, project approval
const seats0=allSeats;
allSeats=()=>{const out=seats0(),add=(group,key,title)=>out.push({b:'Executive',group,key,title,name:named(key,'')});
['Secretary','Treasurer','Auditor','Public Information Officer','Protocol Officer'].forEach((t,i)=>add('SSLG officers','sslg'+i,'SSLG '+t));
add('School supervision','adviser','SSLG Adviser');add('School supervision','head','School Head');return out};
const CHECKS=['Currently enrolled','Application form filed','Report card submitted','Meets school requirements'];
function cleared(s){return !S.screen||CHECKS.every((_,i)=>s.chk?.[i])}
function check(p,j,i,on){const s=S.provinces[p].roster[j];(s.chk??=[])[i]=on;save();render()}
const who=key=>named(key,'');
const STAGE=['Proposed','Endorsed by adviser','Approved by school head','Completed','Report filed'],NEXT=['Endorse (adviser)','Approve (school head, 5 funds)','Mark completed','File accomplishment report'];
function propose(){const t=clean($('#ppa').value);if(!t)return alert('Give the project a title.');(S.ppa??=[]).unshift({t,d:$('#dept').value,step:0});log(`${$('#dept').value} proposes ${t}.`);save();render()}
function move(i){const x=S.ppa[i];if(x.step==0&&!who('adviser'))return alert('Name the SSLG Adviser first.');
if(x.step==1){if(!who('head'))return alert('Name the School Head first.');if(S.funds<5)return alert('The republic needs 5 funds.');S.funds-=5}
x.step++;if(x.step==3){S.welfare=Math.min(100,S.welfare+3);S.trust=Math.min(100,S.trust+2)}if(x.step==4)S.trust=Math.min(100,S.trust+1);log(`${x.t}: ${STAGE[x.step].toLowerCase()}.`);save();render()}
function meet(){if(S.met===S.week)return;const n=seats.filter(s=>s.group=='Cabinet'&&s.name).length;if(n<3)return alert('Appoint at least three secretaries first.');S.met=S.week;S.stab=Math.min(100,S.stab+2);log(`The President convenes the Cabinet with ${n} secretaries.`);save();render()}
const people=()=>`<datalist id="people">${everyone().map(s=>`<option value="${esc(s.n)}">`).join('')}</datalist>`;
const block=g=>`<section><h2>${g}</h2>${table(['Office','Holder'],seats.map((s,n)=>[s,n]).filter(([s])=>s.group==g).map(([s,n])=>[s.title,`<input list="people" aria-label="${s.title}" value="${esc(s.name)}" placeholder="Vacant" onchange="setOfficial(${n},this.value)">`]))}</section>`;
views.Cabinet=()=>{seats=allSeats();const depts=seats.filter(s=>s.group=='Cabinet').map(s=>s.title.replace('Secretary of ',''));
return people()+block('Cabinet')+`<section><p>Chaired by President ${esc(S.pres)}, with Vice President ${esc(S.vp)} (Art. IV §7).</p><button onclick="meet()" ${S.met===S.week?'disabled':''}>Convene Cabinet</button></section>`+block('SSLG officers')+block('School supervision')+
`<section><h2>Programs, projects and activities</h2><input id="ppa" aria-label="Project title" placeholder="Project title" size="34"><select id="dept" aria-label="Department">${depts.map(d=>`<option>${d}</option>`).join('')}</select><button onclick="propose()">Propose project</button>${table(['Project','Department','Status',''],(S.ppa||[]).map((x,i)=>[esc(x.t),x.d,STAGE[x.step],x.step<4?`<button onclick="move(${i})">${NEXT[x.step]}</button>`:'']))}</section>`};
views.Screening=()=>{const list=S.provinces.flatMap((p,i)=>(p.roster||[]).map((s,j)=>({p,i,s,j}))).filter(x=>x.s.run);
return`<section><h2>Candidacy screening</h2><p><label><input type="checkbox" ${S.screen?'checked':''} onchange="S.screen=this.checked;save();render()"> Only cleared candidates can be elected</label></p><p>Set the actual requirements with your adviser and the current DepEd memo. Do not enter grades here.</p>${list.length?table(['Candidate','Section','Race',...CHECKS,'Status'],list.map(({p,i,s,j})=>[esc(s.n),p.name,s.run,...CHECKS.map((c,k)=>`<input type="checkbox" aria-label="${c}" ${s.chk?.[k]?'checked':''} onchange="check(${i},${j},${k},this.checked)">`),cleared(s)?'Can run':'Incomplete'])):'<p>No candidacies filed. File them in the Students tab.</p>'}</section>`};
render();
