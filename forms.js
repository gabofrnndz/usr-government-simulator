// Separate fields for names, sections and parties
const make=(tag,props={})=>Object.assign(document.createElement(tag),props);
const field2=(label,value='',cls='')=>{const i=make('input',{value,placeholder:label,className:cls});i.setAttribute('aria-label',label);return i};
const join=(last,first,mi='',suf='')=>{last=last.trim();first=[first.trim(),mi.trim()].filter(x=>x).join(' ');return last&&first?`${last}, ${first}${suf.trim()?' '+suf.trim():''}`:last||first};
function splitName(el){const v=lastFirst(el.value),c=v.indexOf(', '),box=make('div',{className:'pair'});
const last=field2('Last name',c<0?v:v.slice(0,c)),first=field2('First name',c<0?'':v.slice(c+2)),before=el.value;box.append(last,first);
const sync=()=>el.value=join(last.value,first.value),commit=()=>{sync();if(el.value!==before&&el.value!==v&&el.onchange)el.onchange()};
box.oninput=sync;box.onfocusout=e=>{if(!box.contains(e.relatedTarget))commit()};box.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();commit()}};
if(el.getAttribute('list')=='people'){const s=make('select');s.setAttribute('aria-label','Pick a student');s.append(new Option('Pick a student',''),...everyone().map(x=>new Option(x.n,x.n)));s.onchange=e=>{e.stopPropagation();if(s.value){el.value=s.value;el.onchange()}};box.append(s)}
el.type='hidden';el.after(box)}
// turns a "one per line" textarea into rows of fields
function rows(el,cols,max){const box=make('div'),add=make('button',{type:'button',textContent:'Add row'});
const sync=()=>el.value=[...box.children].map(r=>[...r.children].map(i=>i.value.replace(/,/g,' ').trim())).filter(r=>r[0]).map(r=>r.join(', ').replace(/, $/,'')).join('\n');
const row=(vals=[])=>{if(box.children.length>=max)return;const r=make('div',{className:'pair'});cols.forEach(([l,c],i)=>r.append(field2(l,(vals[i]||'').trim(),c)));box.append(r)};
el.value.split('\n').filter(x=>x.trim()).forEach(l=>row(l.split(',')));if(!box.children.length)row();
box.oninput=sync;add.onclick=()=>row();el.hidden=true;el.after(box,add)}
function addOne(){const g=id=>$('#'+id).value.replace(/[<>"`]/g,''),mi=g('smi').trim().replace(/\.$/,'');
if(!g('sln').trim()||!g('sfn').trim())return alert('Enter both the last name and the first name.');
const p=S.provinces[sec];p.roster??=[];const n=join(g('sln'),g('sfn'),mi?mi+'.':'',g('ssx')).slice(0,60);
if(p.roster.some(s=>s.n.toLowerCase()==n.toLowerCase()))return alert('That student is already on this roster.');
p.roster.push({id:Date.now()+'-'+R(1e9),n,fixed:true,pos:'',run:'',res:'',party:0});p.enr=Math.max(p.enr,p.roster.length);save();render();$('#sln').focus()}
const entry=`<div class="pair" onkeydown="if(event.key=='Enter')addOne()"><input id="sln" aria-label="Last name" placeholder="Last name"><input id="sfn" aria-label="First name" placeholder="First name"><input id="smi" class="short" aria-label="Middle initial" placeholder="M.I." maxlength="3"><input id="ssx" class="short" aria-label="Suffix" placeholder="Suffix" maxlength="4"><button onclick="addOne()">Add student</button></div><details><summary>Paste a whole list</summary>`;
const students0=views.Students;views.Students=()=>students0().replace('<p><textarea',entry+'<p><textarea').replace('Add students</button>','Add pasted list</button></p></details><p>');
rename=()=>{tab='Officials';branch='Local';render()};
function reform(){if(!document.querySelectorAll)return;
for(const el of document.querySelectorAll('input[list=people],input[name=pres],input[name=vp],input[aria-label="Student name"],#who2'))splitName(el);
for(const el of document.querySelectorAll('textarea[name^=g]'))rows(el,[['Section name',''],['Class size','short']],12);
for(const el of document.querySelectorAll('textarea[name=parties]'))rows(el,[['Party name','']],4)}
const render6=render;render=()=>{render6();reform()};
render();
