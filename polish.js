// Grouped navigation, appointment sync, report, guide
const POSTKEYS={'Executive Secretary':/^sec\d/,'Chief Student Justice':/^cj$/,'Associate Student Justice':/^aj/,'COMEA Chairperson':/^COMEA0/,'COMEA Commissioner':/^COMEA[1-4]/,'COA Chairperson':/^COA0/,'COA Commissioner':/^COA[12]/,'Student Ombudsman':/^omb$/};
const set0=setStudent;
setStudent=(j,k,v)=>{const s=S.provinces[sec].roster[j],was=s.pos;set0(j,k,v);if(k!='pos'||s.pos===was)return;
S.off??={};const re=POSTKEYS[was];if(re)for(const key in S.off)if(re.test(key)&&S.off[key]===s.n)S.off[key]='';
const now=POSTKEYS[s.pos];if(now){const list=allSeats().filter(x=>now.test(x.key));if(!list.some(x=>x.name===s.n)){const free=list.find(x=>!x.name);if(free)S.off[free.key]=s.n;else alert(`All ${s.pos} seats are filled. Change one in Officials.`)}}save();render()};
const GROUPS={Home:['Overview','Office','Map','Guide'],Government:['Cabinet','Officials','Congress','Courts','Institutions'],Elections:['Students','Screening','Elections','Districts'],Records:['Budget','Gazette','Records']};
function report(){const list=(t,a)=>`\n## ${t}\n${a.length?a.map(x=>'- '+x).join('\n'):'None.'}\n`;
download('usr-report.md',`# ${S.school||'United School Republic'}: State of the Republic\nWeek ${S.week}. Trust ${S.trust}, Welfare ${S.welfare}, Stability ${S.stab}, Funds ${S.funds}.\n`+
list('Officials',allSeats().filter(s=>s.name).map(s=>`${s.title} (${s.group}): ${s.name}`))+list('Laws',S.laws.map(l=>l.b[0]+(l.struck?' (voided)':'')))+list('Projects',(S.ppa||[]).map(x=>`${x.t}: ${STAGE[x.step]}`))+list('Court cases',(S.cases||[]).map(c=>`${c.who}: ${c.ruling||'pending'}`))+list('Record',S.log),'text/markdown')}
views.Guide=()=>`<section><h2>How to play</h2><ol><li>Add class lists in Students.</li><li>Fill posts in Officials and Cabinet.</li><li>File candidacies, clear them in Screening, then hold an election.</li><li>File bills in Congress and sign or veto them.</li><li>Pass a budget, propose projects and decide cases.</li><li>Press Play or Step one day to move time.</li></ol><p>Download a backup in Records before starting a new game.</p></section><section><h2>Report</h2><button onclick="report()">Download State of the Republic report</button><p>The report includes student names. Share it with care.</p></section>`;
const render4=render;
render=()=>{render4();if(!S)return;const g=Object.keys(GROUPS).find(k=>GROUPS[k].includes(tab))||'Home';
const b=(label,to,on)=>`<button class="${on?'on':''}" onclick="tab='${to}';roll='';render()">${label}</button>`;
$('#nav').innerHTML=`<div style="width:100%">${Object.keys(GROUPS).map(k=>b(k,GROUPS[k][0],k==g)).join('')}</div><div>${GROUPS[g].filter(t=>views[t]).map(t=>b(t,t,t==tab)).join('')}</div>`};
render();
