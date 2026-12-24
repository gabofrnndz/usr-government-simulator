// Clock, province map, bill stages, seat charts and election returns
const STAGES=['Committee','Second reading','Third reading (House)','Senate','President'],COL=['#1B6B8A','#E3A008','#a4243b','#6b4fa0'];
const FIRST=['Ana','Ben','Carla','Diego','Ella','Franco','Gia','Hector','Ivy','Jomar','Kris','Lia'],LAST=['Reyes','Santos','Cruz','Garcia','Ramos','Flores','Mendoza','Torres'];
let timer=null,sel=null;
const nm=()=>FIRST[R(12)]+' '+LAST[R(8)];
function fill(){if(!S)return;S.day??=0;for(const p of S.provinces){p.gov??=nm();p.vg??=nm()}}
elect=()=>{S.h=hamilton(S.provinces.map(p=>p.enr),S.nh||25);
const c=Array.from({length:Math.ceil((S.ns||12)*1.5)},(_,i)=>{const p=i%S.parties.length;return{n:nm(),p,v:0}});let reg=0,cast=0;const by=[];c.splice(0,0,...senateRunners());c.length=Math.max(senateRunners().length,Math.ceil((S.ns||12)*1.5));
for(const pr of S.provinces){const t=Math.round(pr.enr*(.6+Math.random()*.35));reg+=pr.enr;cast+=t;by.push([pr.name,pr.enr,t,Math.round(t/pr.enr*100)+'%']);for(const x of c)x.v+=Math.max(0,Math.min(t,R(t+1)+(x.p?0:Math.round(t*(S.trust-50+(S.camp||0)*5)/100))))}
c.sort((a,b)=>b.v-a.v);S.ret={c,reg,cast,by};S.sen=c.slice(0,S.ns||12).map(x=>x.p);
S.house=S.h.flatMap(n=>Array.from({length:n},()=>Math.random()<(S.trust+(S.camp||0)*5)/120?0:1+R(S.parties.length-1)));seatStudents(c);log('COMEA proclaims the election winners.')};
const week0=act.week,sign0=act.sign,veto0=act.veto;
act.file=i=>{S.bill=BILLS[i];S.stage=0;roll='';log(`${S.bill[0]} is referred to committee.`)};
act.next=()=>{const s=S.stage;if(s>=4)return;if(s==2||s==3){const r=vote(s==2?S.house:S.sen,(S.bill[2]+S.bill[3])/60);roll=dots(STAGES[s],r);
if(r.y<=r.n/2){log(`${S.bill[0]} is defeated at ${STAGES[s]}.`);S.bill=null;return}}S.stage++};
act.sign=()=>{if(S.stage==4)sign0()};act.veto=()=>{if(S.stage==4)veto0()};
act.week=()=>{S.day+=7;week0()};
act.day=()=>{S.day++;if(S.bill)act.next();if(S.day%7==0&&!S.bill)week0()};
function play(){if(timer){clearInterval(timer);timer=null}else timer=setInterval(()=>{if(!S||S.over||(S.bill&&S.stage==4))play();else run('day')},1000);render()}
function chart(seats){let k=0;const n=seats.length,rows=n>12?3:2,pts=[];const s=[...seats].sort();
for(let r=0;r<rows;r++){const m=Math.floor(n/rows)+(r<n%rows?1:0),rad=90-r*18;for(let i=0;i<m;i++){const a=Math.PI*(1-(i+.5)/m);pts.push([a,100+rad*Math.cos(a),100-rad*Math.sin(a)])}}
return`<svg viewBox="0 0 200 108" role="img" aria-label="Seat chart">${pts.sort((a,b)=>b[0]-a[0]).map(p=>`<circle cx="${p[1]}" cy="${p[2]}" r="6" fill="${COL[s[k++]]}"/>`).join('')}</svg>`}
const{Office,Gazette,Provinces}=views;for(const k in views)delete views[k];
Object.assign(views,{
Map:()=>`${[...new Set(S.provinces.map(p=>p.g))].map(g=>`<section><h2>Region: Grade ${g}</h2><div class="grid">${S.provinces.map((p,i)=>p.g==g?`<button class="${sel==i?'on':''}" onclick="sel=${i};render()"><b>${p.name}</b><br>${p.enr} students</button>`:'').join('')}</div></section>`).join('')}${sel!=null?(p=>`<section><h2>${p.name}</h2>Governor ${esc(p.gov)}<br>Vice Governor ${esc(p.vg)}<br>${boardSize(p.enr)} board members, ${p.d} districts, ${S.h[sel]} House seat(s)<br><button onclick="rename()">Rename officials</button></section>`)(S.provinces[sel]):''}`,
Office,
Congress:()=>`<section><h2>${S.bill?esc(S.bill[0]):'File a bill'}</h2>${S.bill?`<p>${STAGES.map((x,i)=>i==S.stage?`<b class="step">${x}</b>`:x).join(', ')}</p>`+(S.stage<4?btn('next','Advance bill'):btn('sign','Sign into law')+btn('veto','Veto')):BILLS.map((b,i)=>btn('file',`${b[0]} (cost ${b[1]})`,i)).join('')}${roll}</section><section><h2>Senate</h2>${chart(S.sen)}<h2>House</h2>${chart(S.house)}<p>${S.parties.map((p,i)=>`<span style="color:${COL[i]}">●</span> ${esc(p)}`).join(' ')}</p></section>`,
Elections:()=>S.ret?`<section><h2>Senate returns</h2><p>Turnout: ${S.ret.cast} of ${S.ret.reg} (${Math.round(S.ret.cast/S.ret.reg*100)}%)</p>${table(['Rank','Candidate','Party','Votes','Result'],S.ret.c.map((x,i)=>[i+1,esc(x.n),esc(S.parties[x.p]),x.v,i<(S.ns||12)?'Elected':'']))}</section>`:'<section>Returns appear after the next election.</section>',
Provinces,Gazette});
function rename(){const p=S.provinces[sel];p.gov=prompt('Governor',p.gov)||p.gov;p.vg=prompt('Vice Governor',p.vg)||p.vg;save();render()}
tab='Map';const render0=render;
render=()=>{fill();render0();if(S){const d=new Date(Date.parse(S.start||'2026-06-01')+S.day*864e5).toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric',year:'numeric'});
$('#stats').insertAdjacentHTML('afterbegin',`<h3>${d}</h3><button onclick="play()">${timer?'Pause':'Play'}</button>${btn('day','Step one day')}`)}};
render();
