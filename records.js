// Backups, officials list, party accreditation, election history
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function backup(){download('usr-save.json',JSON.stringify(S),'application/json')}
// strips markup characters from imported text
function parseSave(t){const d=JSON.parse(t,(k,v)=>typeof v=='string'?v.replace(/[<>"`]/g,''):v);if(!Array.isArray(d?.provinces)||!Array.isArray(d.parties)||!Array.isArray(d.log))throw 0;return d}
async function restore(input){try{const d=parseSave(await input.files[0].text());if(S&&!confirm('Replace the current game with this backup?'))return;S=d;sel=null;sec=0;roll='';save();render()}catch(e){alert('That file is not a simulator backup. Choose a usr-save.json file.')}}
const cell=v=>`"${String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
const officialsCSV=()=>[['Student','Section','Post','Candidacy','Result'],...S.provinces.flatMap(p=>(p.roster||[]).filter(s=>s.pos||s.run||s.res).map(s=>[s.n,p.name,s.pos,s.run,s.res]))].map(r=>r.map(cell).join(',')).join('\n');
function exportCSV(){download('usr-officials.csv','\ufeff'+officialsCSV(),'text/csv')}
function accredit(){const n=$('#party').value.trim().slice(0,40);if(!n)return;if(S.parties.length>=4)return alert('The simulator holds up to four parties.');if(S.parties.some(p=>p.toLowerCase()==n.toLowerCase()))return alert('That party is already registered.');S.parties.push(n);log(`COMEA accredits ${n}.`);save();render()}
const elect1=elect;
elect=()=>{elect1();const count=a=>S.parties.map((_,i)=>a.filter(x=>x==i).length).join(' / ');(S.hist??=[]).unshift([S.week,`${Math.round(S.ret.cast/S.ret.reg*100)}%`,count(S.sen),count(S.house)])};
const file='<p><label>Restore a backup<br><input type="file" accept=".json" onchange="restore(this)"></label></p>';
views.Records=()=>`<section><h2>Save and share</h2><button onclick="backup()">Download backup</button><button onclick="exportCSV()">Download officials list</button>${file}<p>Backups include student names. Store them privately.</p></section>
<section><h2>Party accreditation</h2><p>${S.parties.map(esc).join(', ')}</p><input id="party" aria-label="New party name" placeholder="New party name"><button onclick="accredit()">Register party</button></section>
<section><h2>Election history</h2><p>Seats are listed by party in the order above.</p>${S.hist?.length?table(['Week','Turnout','Senate','House'],S.hist):'Hold an election to start the history.'}</section>`;
const render2=render;
render=()=>{render2();if(!S)$('#view').insertAdjacentHTML('beforeend',`<section>${file}</section>`)};
render();
