// Student names as "Last name, First name"
const SUFFIX=/^(jr|sr|ii|iii|iv|v)\.?$/i,PARTICLE=/^(de|del|dela|delos|la|las|los|san|santa|santo|sta\.?|sto\.?|van|von)$/i;
function lastFirst(name){const t=String(name).trim().replace(/\s+/g,' ');if(t.includes(',')&&!/,\s*(jr|sr|ii|iii|iv|v)\.?$/i.test(t))return t.replace(/\s*,\s*/g,', ');
const w=t.replace(/,/g,'').split(' '),suf=w.length>2&&SUFFIX.test(w.at(-1))?' '+w.pop():'';if(w.length<2)return t;
let i=w.length-1;while(i>1&&PARTICLE.test(w[i-1]))i--;return`${w.slice(i).join(' ')}, ${w.slice(0,i).join(' ')}${suf}`}
// updates every record that refers to a student by name
function replaceName(a,b){const f=x=>x===a?b:x;S.pres=f(S.pres);S.vp=f(S.vp);for(const k in S.off||{})S.off[k]=f(S.off[k]);for(const x of S.ret?.c||[])x.n=f(x.n);
for(const p of S.provinces){p.gov=f(p.gov);p.vg=f(p.vg);if(p.res)p.res=p.res.map(d=>d.map(f))}}
function tidy(){if(!S)return;let changed=false;for(const p of S.provinces){for(const s of p.roster||[]){const n=s.fixed?s.n:lastFirst(s.n);if(n!==s.n){replaceName(s.n,n);s.n=n;changed=true}}
p.roster?.sort((a,b)=>a.n.localeCompare(b.n,'en',{sensitivity:'base'}))}if(changed)save()}
function renameStudent(j,v){const s=S.provinces[sec].roster[j],n=v.replace(/[<>"`]/g,'').trim().slice(0,60);if(!n)return render();replaceName(s.n,n);s.n=n;s.fixed=true;save();render()}
const add0=addStudents;addStudents=()=>{add0();tidy();save();render()};
const render5=render;render=()=>{tidy();render5()};
render();
