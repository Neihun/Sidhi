const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF=()=>[[99,1],[96,1.25],[93,1.5],[90,1.75],[87,2],[84,2.25],[81,2.5],[78,2.75],[75,3]];
const T=['Attendance','Written Work','Performance Task','Midterm Exam','Final Exam'];
let S={subjects:[],scale:DEF()},cur=null,tab='grading',selCat=null,draft=null,tt,q='',sortBy='name';
try{const d=JSON.parse(localStorage.getItem('sidhi.v1')||localStorage.getItem('hash.v1'));if(d&&d.subjects)S=d}catch(e){}
const save=()=>{try{localStorage.setItem('sidhi.v1',JSON.stringify(S))}catch(e){}};
const uid=()=>Math.random().toString(36).slice(2,9),fmt=n=>Number.isInteger(n)?n:+n.toFixed(2),r2=n=>+n.toFixed(2);
const find=id=>S.subjects.find(s=>s.id===id),cat=(s,id)=>s.cats.find(c=>c.id===id),totalW=s=>s.cats.reduce((a,c)=>a+c.w,0);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const toScale=p=>{for(const[m,g]of S.scale)if(p>=m)return g;return 5};
const SK={'ON TRACK':'ok','TARGET SECURED':'ok','TARGET MET':'ok','AT RISK':'wn','NO DATA YET':'no'},stc=s=>'s-'+(SK[s]||'er'),lb=s=>s[0]+s.slice(1).toLowerCase();
const ic=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={grid:ic('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),sl:ic('<path d="M4 6h8M20 6h-2M4 12h2M20 12h-8M4 18h10M20 18h-2"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'),sun:ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),moon:ic('<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>')};
const SEG=`<button data-act="theme" data-id="light">${IC.sun}<span>Light</span></button><button data-act="theme" data-id="dark">${IC.moon}<span>Dark</span></button>`;
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='toast show'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(()=>t.className='toast',2800)}
function sure(b,fn){if(b.dataset.arm){fn();return}b.dataset.arm=1;const o=b.textContent;b.textContent='Tap to confirm';setTimeout(()=>{delete b.dataset.arm;b.textContent=o},2500)}
function ask({title,body,ok='Confirm',danger}){return new Promise(res=>{const d=$('#cf'),y=$('#cfy'),n=$('#cfn');let v=false;$('#cft').textContent=title;$('#cfb').innerHTML=body;y.textContent=ok;y.className='b '+(danger?'d':'p');
 const yes=()=>{v=true;d.close()},no=()=>d.close(),done=()=>{y.removeEventListener('click',yes);n.removeEventListener('click',no);d.removeEventListener('close',done);res(v)};
 y.addEventListener('click',yes);n.addEventListener('click',no);d.addEventListener('close',done);d.showModal();n.focus()})}
const nRec=D=>D.subjects.reduce((a,s)=>a+s.cats.reduce((b,c)=>b+c.tasks.length,0),0),plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const num=v=>typeof v==='number'&&isFinite(v);
function clean(d){if(!d||!Array.isArray(d.subjects))return null;const subs=[];
 for(const s of d.subjects){if(!s||typeof s.name!=='string'||!s.name.trim()||!num(s.units)||!(s.units>0)||!Array.isArray(s.cats))return null;
  const cats=[];for(const c of s.cats){if(!c||typeof c.name!=='string'||!T.includes(c.type)||!num(c.w)||c.w<0||c.w>100||!Array.isArray(c.tasks))return null;
   const tasks=[];for(const k of c.tasks){if(!k||!num(k.s)||!num(k.t)||!(k.t>0)||k.s<0||k.s>k.t)return null;tasks.push({n:String(k.n??'').slice(0,80),s:k.s,t:k.t})}
   cats.push({id:typeof c.id==='string'&&c.id?c.id:uid(),name:c.name.slice(0,40),type:c.type,w:c.w,tasks})}
  const o={id:typeof s.id==='string'&&s.id?s.id:uid(),name:s.name.trim().slice(0,40),units:s.units,target:num(s.target)&&s.target>=0&&s.target<=100?s.target:90,cats};if(s.tm==='c')o.tm='c';subs.push(o)}
 let sc=DEF();if(Array.isArray(d.scale)&&d.scale.length&&d.scale.every(r=>Array.isArray(r)&&num(+r[0])&&num(+r[1])&&+r[0]>=0&&+r[0]<=100))sc=d.scale.map(r=>[+r[0],+r[1]]).sort((a,b)=>b[0]-a[0]);
 return{subjects:subs,scale:sc}}
/* grading logic */
const pc=k=>k.s/k.t*100,pts=l=>{let s=0,t=0;l.forEach(k=>{s+=k.s;t+=k.t});return t?s/t*100:0},avg=l=>l.length?l.reduce((a,k)=>a+pc(k),0)/l.length:0;
function catPct(c){let l=c.tasks;if(c.type==='Written Work'){if(l.length>=4){l=[...l];const m=l.reduce((a,k)=>pc(k)<pc(a)?k:a);l.splice(l.indexOf(m),1)}return pts(l)}return c.type==='Performance Task'?pts(l):avg(l)}
function analyze(s){let sec=0,done=0;s.cats.forEach(c=>{if(!c.tasks.length)return;sec+=catPct(c)/100*c.w;done+=c.w});
 if(!done)return{st:'NO DATA YET'};const left=Math.max(0,100-done),cur=sec/done*100,proj=sec+cur/100*left,req=left>.0001?(s.target-sec)/left*100:-1;let st;
 if(left<=.0001)st=sec>=s.target?'TARGET MET':'TARGET MISSED';else if(sec>=s.target)st='TARGET SECURED';else if(req>100)st='NOT REACHABLE';else if(proj>=s.target)st='ON TRACK';else st='AT RISK';
 return{sec,cur,proj,req,st}}
/* views */
const vHome=()=>`<div class="w"><section class="hero"><div class="glow"></div><div><span class="chip"><i></i>Free for students, no account needed</span><h1>Know your final grade <span>before the final exam.</span></h1><p class="lead">Sidhi turns your instructor’s grading rules into a live answer: where you stand, where you’re headed, and what you still need to hit your target.</p><div class="row wr"><button class="b p lg" data-go="subjects">Get started →</button><button class="b lg" data-act="scroll" data-id="how">See how it works</button></div></div>
<div class="win" aria-hidden="true"><div class="wb"><i></i><i></i><i></i><span>sidhi / subjects</span></div><div class="wc"><div class="kpis k3"><div class="kpi hl"><small>Overall GWA</small><b>1.75</b></div><div class="kpi"><small>Average</small><b>90.6%</b></div><div class="kpi"><small>Subjects</small><b>3</b></div></div>
<div class="mrow s-ok"><div><b>SMBUSCO</b><div class="pg"><i style="width:91%"></i></div></div><span>91.2%</span><span class="st">On track</span></div><div class="mrow s-wn"><div><b>MATH 101</b><div class="pg"><i style="width:84%"></i></div></div><span>84.5%</span><span class="st">At risk</span></div><div class="mrow s-ok"><div><b>CS 120</b><div class="pg"><i style="width:96%"></i></div></div><span>96.0%</span><span class="st">Target secured</span></div></div><div class="fl f1 s-ok"><span class="st">On track</span><div><b>Need 93.4% on finals</b><small>to reach your 90% target</small></div></div><div class="fl f2"><div><b>GWA 1.75</b><small>Dean’s List pace</small></div></div></div></section><section class="facts"><div><b>0</b><span>accounts needed</span></div><div><b>5</b><span>category types</span></div><div><b>100%</b><span>private, in your browser</span></div></section>
<section class="sec"><h2>Your grade is a puzzle only your instructor can see</h2><div class="cols"><div><b>Every class has its own rules</b><p>Weights, dropped scores, half credit for being late. No two syllabi match.</p></div><div><b>Spreadsheets quietly break</b><p>One bad formula, or weights that never add up to 100%, and the number is wrong.</p></div><div><b>Finals arrive as a surprise</b><p>Most students learn what they needed only after it is too late to act on it.</p></div></div></section>
<section class="sec" id="how"><h2>From syllabus to answer in three steps</h2><div class="steps"><div><em>1</em><b>Enter the rules</b><p>Copy your instructor’s grading system: categories, weights, and how each is scored.</p></div><div><em>2</em><b>Log what you earn</b><p>Add quizzes, exams, tasks, and attendance as they happen.</p></div><div><em>3</em><b>See your target</b><p>Get your current grade, your projected final, and the average you still need.</p></div></div></section>
<section class="sec"><h2>Built to be trusted with your grades</h2><div class="bento"><div class="cell c4"><b>Honest projections</b><p>Tells you plainly whether your target is secured, on track, at risk, or out of reach.</p><div class="big">93.4%</div><p>Example: the average you would need on your remaining work to reach a 90.</p></div><div class="cell c2"><b>Private by default</b><p>No account. Your data stays in your browser.</p></div><div class="cell c2"><b>Your school’s scale</b><p>Edit the grade scale. GWA is weighted by units.</p></div><div class="cell c4"><b>Rules that match your class</b><p>Drops your lowest written work and counts a late as half credit, like many instructors do.</p></div></div></section>
<section class="cta"><h2>Know where you stand before it counts</h2><p>Start tracking in under a minute.</p><div class="row wr" style="justify-content:center;margin-bottom:16px"><button class="b lg" data-go="subjects">Open my grades →</button></div></section>
<p class="foot">Sidhi keeps your grades in this browser only.</p></div>`;
function vSubjects(){let g=0,p=0,u=0,on=0;const all=S.subjects.map(s=>({s,r:analyze(s)}));
 all.forEach(({s,r})=>{if(r.st==='NO DATA YET')return;g+=toScale(r.cur)*s.units;p+=r.cur*s.units;u+=s.units;if(SK[r.st]==='ok')on++});
 const key={name:x=>x.s.name.toLowerCase(),grade:x=>-(x.r.cur??-1),status:x=>x.r.st};
 const L=all.filter(x=>x.s.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>{const A=key[sortBy](a),B=key[sortBy](b);return A<B?-1:A>B?1:0});
 const cards=L.map(({s,r})=>{const none=r.st==='NO DATA YET';return `<button class="sub ${stc(r.st)}" data-act="open" data-id="${s.id}"><div class="row sp"><span class="n">${esc(s.name)}</span><span class="mut" style="font-size:13px">${fmt(s.units)} units</span></div>${none?'<div class="mut">No scores yet. Open to add some.</div>':`<div class="v">${r.cur.toFixed(1)}%<small> current</small></div><div class="pg"><i style="width:${Math.min(100,r.cur)}%"></i></div><div class="mut sm2">Projected ${r.proj.toFixed(1)}% · Target ${fmt(s.target)}% · Grade ${toScale(r.cur).toFixed(2)}</div>`}<span class="st">${lb(r.st)}</span></button>`}).join('');
 const bars=all.filter(x=>x.r.st!=='NO DATA YET').map(({s,r})=>`<div class="br"><div class="row sp"><b>${esc(s.name)}</b><span>${r.cur.toFixed(1)}% <span class="mut">of ${fmt(s.target)}% target</span></span></div><div class="pg tk ${stc(r.st)}"><i style="width:${Math.min(100,r.cur)}%"></i><u style="left:${Math.min(100,s.target)}%"></u></div></div>`).join('')||'<p class="mut">Add scores to a subject to compare it with its target.</p>';
 const chips=S.scale.map(([m,v])=>`<span class="chip2"><b>${fmt(m)}%+</b> ${(+v).toFixed(2)}</span>`).join('');
 return `<div class="crumb noprint"><button class="b sm" data-go="home">← Back to home</button></div><div class="ph"><div><h2>Subjects</h2><p>Your grades at a glance.</p></div><div class="row noprint"><button class="b" data-act="print">Print</button><button class="b p" data-act="newSub">+ New subject</button></div></div>
<div class="kpis"><div class="kpi hl"><small>Overall GWA</small><b>${u?(g/u).toFixed(2):'--'}</b></div><div class="kpi"><small>Average</small><b>${u?(p/u).toFixed(1)+'%':'--'}</b></div><div class="kpi"><small>Subjects</small><b>${S.subjects.length}</b></div><div class="kpi"><small>On target</small><b>${on}</b></div></div>
${S.subjects.length?`<div class="tool noprint"><input id="qs" data-f="q" type="search" placeholder="Search subjects" value="${esc(q)}" aria-label="Search subjects"><select data-f="sort" aria-label="Sort subjects">${[['name','Sort: Name'],['grade','Sort: Highest grade'],['status','Sort: Status']].map(([k,n])=>`<option value="${k}"${sortBy===k?' selected':''}>${n}</option>`).join('')}</select></div>${cards?`<div class="sg">${cards}</div>`:'<div class="card empty"><p>No subjects match your search.</p></div>'}`:'<div class="card empty"><h3>No subjects yet</h3><p>Add your first subject to start tracking your grade.</p><button class="b p" data-act="newSub">+ New subject</button></div>'}
<div class="two"><div class="card"><h3>Progress vs target</h3><p class="mut sm2" style="margin-bottom:16px">The dark marker is each subject’s target.</p>${bars}</div>
<div class="stack"><div class="card"><h3>Grade scale</h3><p class="mut sm2" style="margin-bottom:12px">Minimum percentage for each grade.</p><div class="chips">${chips}</div><button class="b sm noprint" style="margin-top:14px" data-go="scale">Edit scale</button></div>
<div class="card noprint"><h3>Your data</h3><p class="mut sm2" style="margin-bottom:12px">Everything is stored in this browser. Save a backup file to move it elsewhere.</p><div class="row wr"><button class="b sm" data-act="exportData">Export backup</button><button class="b sm" data-act="importData">Import backup</button><button class="b d sm" data-act="resetAll">Clear all</button></div></div></div></div>`}
function vScale(){if(!draft)draft=S.scale.map(r=>[r[0],r[1]]);const hi=S.scale[0],lo=S.scale[S.scale.length-1];
 return `<div class="crumb noprint"><button class="b sm" data-go="subjects">← Back to subjects</button></div><div class="ph"><div><h2>Grade scale</h2><p>Set the grade for each percentage range. Anything below the lowest row is 5.00 (failed).</p></div></div><div class="two"><div class="card"><div class="sc"><table class="tbl"><tr><th>Minimum %</th><th>Grade</th><th></th></tr>${draft.map((r,i)=>`<tr><td><input class="w90" type="number" step="any" data-sr="${i}" data-sc="0" value="${r[0]}"></td><td><input class="w90" type="number" step="any" data-sr="${i}" data-sc="1" value="${r[1]}"></td><td><button class="b d sm" data-act="scaleDel" data-id="${i}" aria-label="Remove row">Remove</button></td></tr>`).join('')}</table></div>
<div class="add"><button class="b" data-act="scaleAdd">+ Row</button><button class="b" data-act="scaleReset">Reset to default</button><button class="b p" data-act="scaleSave" style="margin-left:auto">Save scale</button></div></div>
<div class="stack"><div class="card"><h3>Percent to grade</h3><p class="mut sm2" style="margin-bottom:12px">Type a percentage to see its grade on your saved scale.</p><input type="number" min="0" max="100" step="any" data-f="conv" placeholder="e.g. 88.5" aria-label="Percentage"><div class="cv" id="cv">--</div></div>
<div class="card"><h3>Your saved scale</h3><p class="mut" style="margin-top:6px">Top grade: <b class="ok">${hi?(+hi[1]).toFixed(2):'--'}</b> at ${hi?fmt(hi[0]):'--'}% and above.</p><p class="mut" style="margin-top:6px">Lowest passing: <b>${lo?(+lo[1]).toFixed(2):'--'}</b> at ${lo?fmt(lo[0]):'--'}%. Below that is <b class="er">5.00</b>.</p></div></div></div>`}
function vSubject(){const s=find(cur),hasAtt=s.cats.some(x=>x.type==='Attendance'),tabs={grading:['Grading',tGrading],records:['Scores',tRecords],...(hasAtt?{attendance:['Attendance',tAttendance]}:{}),grade:['My grade',tGrade]};if(!tabs[tab])tab='grading';
 return `<div class="crumb noprint"><button class="b sm" data-go="subjects">← Back to subjects</button></div><div class="ph"><div><h2>${esc(s.name)}</h2><p>${fmt(s.units)} units</p></div><div class="row noprint"><button class="b" data-act="dupSub">Duplicate</button><button class="b d" data-act="delSub">Delete subject</button></div></div>
<div class="tabs" role="tablist">${Object.entries(tabs).map(([k,v])=>`<button class="tab ${tab===k?'on':''}" data-act="tab" data-t="${k}" role="tab">${v[0]}</button>`).join('')}</div>${tabs[tab][1](s)}`}
const PRE={std:['Standard: 10 / 30 / 30 / 15 / 15',[['Attendance',10],['Written Work',30],['Performance Task',30],['Midterm Exam',15],['Final Exam',15]]],quiz:['Quizzes and exams: 40 / 30 / 30',[['Written Work',40],['Midterm Exam',30],['Final Exam',30]]],exam:['Exam heavy: 5 / 20 / 25 / 20 / 30',[['Attendance',5],['Written Work',20],['Performance Task',25],['Midterm Exam',20],['Final Exam',30]]]};
const preOf=s=>Object.keys(PRE).find(k=>PRE[k][1].length===s.cats.length&&PRE[k][1].every(([n,w],i)=>s.cats[i].name===n&&s.cats[i].w===w))||'';
async function applyPreset(s,k){const had=nRec({subjects:[s]});
 if(k===preOf(s))return route(1);
 if(!k&&!s.cats.length)return route(1);
 if(had){const ok=await ask({title:k?'Switch template?':'Clear categories?',danger:true,ok:k?'Switch template':'Clear',body:`<p>This replaces this subject’s categories and removes the ${plural(had,'record')} you entered. It can’t be undone.</p>`});if(!ok)return route(1)}
 s.cats=k?PRE[k][1].map(([n,w])=>({id:uid(),name:n,type:n,w,tasks:[]})):[];selCat=null;save();route(1);
 toast(k?'Template applied':'Cleared. Build your own system below.')}
const tGrading=s=>`<div class="card"><div class="row wr" style="margin-bottom:16px"><label class="inl grow"><span>Subject</span><input data-f="sname" value="${esc(s.name)}" maxlength="40" aria-label="Subject name"></label><label class="inl"><span>Units</span><input class="w90" type="number" min="0" step="any" data-f="sunits" value="${fmt(s.units)}" aria-label="Units"></label></div>
<p class="mut" style="margin-bottom:12px">Enter your instructor’s grading system. The weights should add up to exactly 100%.</p>
<div class="row wr noprint" style="margin-bottom:12px"><select id="preset" data-f="preset" aria-label="Grading template" style="width:auto;flex:1 1 220px"><option value="">Custom</option>${Object.entries(PRE).map(([k,v])=>`<option value="${k}"${k===preOf(s)?' selected':''}>${v[0]}</option>`).join('')}</select><button class="b" data-act="balance">Balance to 100%</button></div>
<div class="sc"><table class="tbl"><tr><th>Category</th><th>Type</th><th>Weight %</th><th></th></tr>${s.cats.map(c=>`<tr><td><input data-f="cname" data-id="${c.id}" value="${esc(c.name)}" aria-label="Category name"></td><td>${c.type}</td><td><input class="w90" type="number" min="0" max="100" step="any" data-f="cw" data-id="${c.id}" value="${c.w}" aria-label="Weight"></td><td><button class="b d sm" data-act="delCat" data-id="${c.id}">Remove</button></td></tr>`).join('')||'<tr><td colspan="4" class="mut">No categories yet. Pick a template above or add your first one below.</td></tr>'}</table></div>
<div class="tot"><b id="tl"></b><div class="pg s-ok" id="tp"><i id="tm"></i></div></div>
<div class="add"><select id="ctype" aria-label="Category type">${T.map(t=>`<option>${t}</option>`).join('')}</select><input id="cwn" type="number" min="0" max="100" step="any" placeholder="Weight %"><button class="b p" data-act="addCat">+ Add category</button></div>
<div class="savebar noprint"><span class="mut sm2">Your edits are stored on this device. Press save when your grading system is done.</span><button class="b p" data-act="saveGrading">Save</button></div></div>`;
const tRecords=s=>recs(s,false),tAttendance=s=>recs(s,true);
function recs(s,att){if(!s.cats.length)return'<div class="card mut">Set up your grading system first in the Grading tab.</div>';
 const L=s.cats.filter(x=>(x.type==='Attendance')===att);if(!L.length)return`<div class="card mut">${att?'This subject has no attendance category.':'This subject has no score categories. Attendance is on its own tab.'}</div>`;const c=L.find(x=>x.id===selCat)||L[0];selCat=c.id;
 const rows=c.tasks.map((k,i)=>`<tr><td>${esc(k.n)}</td><td>${att?`<select data-f="ratt" data-i="${i}" aria-label="Status"><option value="1"${k.s>=1?' selected':''}>Present</option><option value="0.5"${k.s>0&&k.s<1?' selected':''}>Late</option><option value="0"${k.s<=0?' selected':''}>Absent</option></select>`:`<div class="row"><input class="w70" type="number" step="any" data-f="rsc" data-i="${i}" value="${k.s}" aria-label="Score"><span class="mut">/</span><input class="w70" type="number" step="any" data-f="rtt" data-i="${i}" value="${k.t}" aria-label="Total"></div>`}</td><td>${pc(k).toFixed(att?0:1)}%</td><td><button class="b d sm" data-act="delRec" data-id="${i}" aria-label="Remove record">Remove</button></td></tr>`).join('');
 const stats=!c.tasks.length?'':att?[['Present',c.tasks.filter(k=>k.s>=1).length],['Late',c.tasks.filter(k=>k.s>0&&k.s<1).length],['Absent',c.tasks.filter(k=>k.s<=0).length]]:[['Records',c.tasks.length],['Highest',Math.max(...c.tasks.map(pc)).toFixed(1)+'%'],['Lowest',Math.min(...c.tasks.map(pc)).toFixed(1)+'%']];
 return `<div class="card cmp"><div class="row sp wr">${L.length>1?`<label class="inl"><span>Category</span><select data-f="selcat">${L.map(x=>`<option value="${x.id}"${x.id===c.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:`<b>${esc(c.name)}</b>`}<b>${c.tasks.length?`${att?'Attendance':'Category average'}: ${catPct(c).toFixed(1)}%`:'No records yet'}</b></div>
${c.type==='Written Work'?'<p class="mut" style="font-size:14px;margin-top:8px">Your lowest score is dropped once you have 4 or more.</p>':''}
${stats?`<div class="kpis k3" style="margin:12px 0 0">${stats.map(([a,b])=>`<div class="kpi"><small>${a}</small><b>${b}</b></div>`).join('')}</div>`:''}
<div class="sc" style="margin-top:12px"><table class="tbl"><tr><th>${att?'Date':'Name'}</th><th>${att?'Status':'Score'}</th><th>Percent</th><th></th></tr>${rows||'<tr><td colspan="4" class="mut">Nothing recorded yet.</td></tr>'}</table></div>
<div class="add"><button class="b p" data-act="newRec">+ Add ${att?'attendance':'score'}</button></div></div>`}
function tGrade(s){const r=analyze(s),none=r.st==='NO DATA YET',t=r2(totalW(s)),pr=s.tm==='c'?'c':s.target===90?'90':s.target===75?'75':'c';
 return `<div class="row sp wr"><div class="row wr"><label class="inl">My target <select data-f="tgt"><option value="90"${pr==='90'?' selected':''}>Dean’s List (90%)</option><option value="75"${pr==='75'?' selected':''}>Passing (75%)</option><option value="c"${pr==='c'?' selected':''}>Custom</option></select></label>${pr==='c'?`<label class="inl"><input class="w90" type="number" min="0" max="100" step="any" data-f="tgtc" value="${fmt(s.target)}" aria-label="Custom target percent"> %</label>`:''}</div><button class="b noprint" data-act="print">Print report</button></div>
${t!==100?`<p class="er" style="margin-top:14px;font-weight:600">Your grading system totals ${fmt(t)}%, not 100%. Fix it in the Grading tab.</p>`:''}
${none?'<div class="card mut" style="margin-top:16px;text-align:center">Add scores or attendance to see your grade.</div>':`<div class="gl ${stc(r.st)}"><div class="card ctr"><div class="ring" style="--p:${Math.min(100,r.cur)}"><div><b>${r.cur.toFixed(1)}%</b><span>Grade ${toScale(r.cur).toFixed(2)}</span></div></div><span class="st">${lb(r.st)}</span></div><div><div class="kpis k3" style="margin:0 0 14px"><div class="kpi"><small>Projected final</small><b>${r.proj.toFixed(1)}%</b><em>Grade ${toScale(r.proj).toFixed(2)}</em></div><div class="kpi"><small>Needed on remaining</small><b>${r.req<0?'--':Math.max(0,r.req).toFixed(1)+'%'}</b><em>${r.req<0?'All categories have records':'Average to hit your target'}</em></div><div class="kpi"><small>Target</small><b>${fmt(s.target)}%</b><em>Secured so far: ${r.sec.toFixed(1)}% of 100%</em></div></div>${bd(s,r)}</div></div>${addCard(s)}`}`}
const addCard=s=>{const open=s.cats.filter(c=>!c.tasks.length);if(!open.length)return'';return `<div class="card noprint"><h3>Still to add</h3><p class="mut sm2" style="margin:4px 0 12px">Tap a category to add its first score.</p><div class="row wr">${open.map(c=>`<button class="b" data-act="goCat" data-id="${c.id}">+ ${c.type==='Attendance'?'Attendance':esc(c.name)+' score'}</button>`).join('')}</div></div>`};
const bd=(s,r)=>`<div class="card sc"><table class="tbl"><tr><th>Category</th><th>Weight</th><th>Score</th><th>Counts toward final</th></tr>${s.cats.map(c=>{const has=c.tasks.length,p=has?catPct(c):0;return `<tr><td>${esc(c.name)}</td><td>${fmt(c.w)}%</td><td>${has?`${p.toFixed(1)}%<div class="pg mini"><i style="width:${Math.min(100,p)}%"></i></div>`:r.req>=0&&c.w>0?`<span class="mut">needs ${Math.max(0,r.req).toFixed(1)}%</span>`:'-'}</td><td>${has?`${(p/100*c.w).toFixed(2)}% of ${fmt(c.w)}%`:'-'}</td></tr>`}).join('')}</table></div>`;
function paintTotal(){const l=$('#tl');if(!l)return;const t=r2(totalW(find(cur)));l.textContent=t===100?'Total 100%, complete':t>100?`Total ${fmt(t)}%, over by ${fmt(r2(t-100))}%`:`Total ${fmt(t)}%, ${fmt(r2(100-t))}% to go`;l.className=t===100?'ok':t>100?'er':'wn';$('#tp').className='pg '+(t===100?'s-ok':t>100?'s-er':'s-wn');$('#tm').style.width=Math.min(100,t)+'%'}
/* landing motion */
function countUp(el,ms=1300){const m=el.textContent.match(/^([\d.]+)(.*)$/);if(!m)return;const to=parseFloat(m[1]),dec=(m[1].split('.')[1]||'').length,suf=m[2];if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=performance.now();const tick=n=>{const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=(to*e).toFixed(dec)+suf;if(k<1)requestAnimationFrame(tick)};el.textContent=(0).toFixed(dec)+suf;requestAnimationFrame(tick)}
function initHome(){const sel='.sec h2,.cols>div,.steps>div,.bento>.cell,.road>div,.facts>div,.cta,.foot';const els=[...document.querySelectorAll(sel)];
 els.forEach(e=>{e.classList.add('rv');const sib=[...e.parentElement.children].indexOf(e);e.style.setProperty('--d',(sib%4*.09)+'s')});
 const show=e=>{e.classList.add('in');e.querySelectorAll('.facts b,.big').forEach(b=>countUp(b))};
 if(!('IntersectionObserver'in window)){els.forEach(show);return}
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){show(x.target);io.unobserve(x.target)}}),{threshold:.15});els.forEach(e=>io.observe(e));
 document.querySelectorAll('.win .kpi b').forEach(b=>countUp(b,1400));
 const w=$('.win');if(w&&matchMedia('(hover:hover)').matches)document.querySelector('.hero').addEventListener('mousemove',e=>{const r=w.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;w.style.transform=`perspective(1000px) rotateY(${x*5}deg) rotateX(${-y*4}deg)`});
 document.querySelector('.hero').addEventListener('mouseleave',()=>{if(w)w.style.transform=''})}
/* shell + routing */
const brand=`<button class="brand" data-go="home"><span class="mk">S</span>Sidhi</button>`;
const nav=v=>[['subjects','Subjects',IC.grid],['scale','Grade scale',IC.sl]].map(([k,n,i])=>`<button class="ni ${k===v||(k==='subjects'&&v==='subject')?'on':''}" data-go="${k}">${i}${n}</button>`).join('');
function syncTheme(){const t=document.documentElement.dataset.theme;document.querySelectorAll('.tg button').forEach(b=>b.classList.toggle('on',b.dataset.id===t))}
function route(keep){let v=location.hash.slice(1)||'home';if(!['home','subjects','scale','subject'].includes(v))v='home';if(v==='subject'&&!find(cur))v='subjects';if(v!=='scale')draft=null;document.body.dataset.v=v;
 $('#side').innerHTML=brand+nav(v)+`<div class="tg">${SEG}</div>`;$('#appbar').innerHTML=brand+`<div class="tg">${SEG}</div>`;$('#tab').innerHTML=nav(v);document.querySelector('#top .tg').innerHTML=SEG;
 $('#app').innerHTML={home:vHome,subjects:vSubjects,scale:vScale,subject:vSubject}[v]();syncTheme();if(!keep)scrollTo(0,0);if(v==='home')initHome();if(v==='subject'&&tab==='grading')paintTotal()}
const go=n=>{if(location.hash==='#'+n)route();else location.hash=n};
addEventListener('hashchange',()=>route());
/* actions */
const ACT={
 open(id){cur=id;tab='grading';selCat=null;go('subject')},
 tab(_,b){tab=b.dataset.t;route(1)},
 goCat(id){const c=cat(find(cur),id);if(!c)return;tab=c.type==='Attendance'?'attendance':'records';selCat=id;route(1)},
 newSub(){$('#sn').value='';$('#su').value='3';$('#dlg').showModal();$('#sn').focus()},
 closeDlg(){$('#dlg').close()},
 makeSub(){const n=$('#sn').value.trim(),u=parseFloat($('#su').value);if(!n)return toast('Give your subject a name.',1);if(!(u>0))return toast('Units must be more than 0.',1);const s={id:uid(),name:n,units:u,target:90,cats:[]};S.subjects.push(s);save();$('#dlg').close();ACT.open(s.id)},
 delSub(_,b){sure(b,()=>{S.subjects=S.subjects.filter(s=>s.id!==cur);cur=null;save();go('subjects')})},
 addCat(){const s=find(cur),t=$('#ctype').value,w=$('#cwn').value.trim()===''?0:parseFloat($('#cwn').value);if(isNaN(w)||w<0||w>100)return toast('Weight must be 0 to 100.',1);
  if(totalW(s)+w>100.0001)return toast(`That would make the total ${fmt(r2(totalW(s)+w))}%, which is over 100%.`,1);
  const n=s.cats.filter(c=>c.type===t).length;s.cats.push({id:uid(),name:n?`${t} ${n+1}`:t,type:t,w,tasks:[]});save();route(1)},
 delCat(id,b){sure(b,()=>{const s=find(cur);s.cats=s.cats.filter(c=>c.id!==id);save();route(1)})},
 newRec(){const s=find(cur),c=cat(s,selCat);if(!c)return;const att=c.type==='Attendance';
  $('#rt1').textContent=(att?'Add attendance: ':'Add score: ')+c.name;
  $('#rbody').innerHTML=att?`<label>Date<input id="rd" type="date" value="${today()}"></label><label>Status<select id="rs"><option value="1">Present</option><option value="0.5">Late</option><option value="0">Absent</option></select></label>`:`<label>Name<input id="rn" maxlength="80" value="${esc(c.name+' '+(c.tasks.length+1))}"></label><div style="display:flex;gap:10px"><label style="flex:1">My score<input id="rsc" type="number" step="any" inputmode="decimal"></label><label style="flex:1">Total items<input id="rt" type="number" step="any" inputmode="decimal"></label></div>`;
  $('#rerr').textContent='';$('#rdlg').showModal();($('#rsc')||$('#rd')).focus()},
 closeRdlg(){$('#rdlg').close()},
 addRec(){const s=find(cur),c=cat(s,selCat);if(!c)return;let k;const err=m=>{$('#rerr').textContent=m};
  if(c.type==='Attendance'){const d=$('#rd').value;if(!d)return err('Pick a date.');k={n:d,s:+$('#rs').value,t:1}}
  else{const n=$('#rn').value.trim(),sc=parseFloat($('#rsc').value),t=parseFloat($('#rt').value);if(!n)return err('Give the record a name.');if(!(t>0))return err('Total must be more than 0.');if(isNaN(sc)||sc<0||sc>t)return err(`Score must be between 0 and ${fmt(t)}.`);k={n,s:sc,t}}
  c.tasks.push(k);save();$('#rdlg').close();route(1)},
 delRec(i){cat(find(cur),selCat).tasks.splice(+i,1);save();route(1)},
 scaleAdd(){draft.push(['','']);route(1)},scaleDel(i){draft.splice(+i,1);route(1)},
 scaleReset(){draft=DEF();route(1);toast('Default restored. Press Save scale to keep it.')},
 scaleSave(){const r=[];for(const[a,b]of draft){const m=parseFloat(a),g=parseFloat(b);if(isNaN(m)||isNaN(g)||m<0||m>100)return toast('Each row needs a minimum % (0 to 100) and a grade.',1);r.push([m,g])}
  if(!r.length)return toast('Keep at least one row.',1);r.sort((x,y)=>y[0]-x[0]);S.scale=r;draft=null;save();route(1);toast('Scale saved')},
 dupSub(){const s=find(cur),n=JSON.parse(JSON.stringify(s));n.id=uid();n.name=(s.name+' copy').slice(0,40);n.cats.forEach(c=>c.id=uid());S.subjects.push(n);save();toast('Subject duplicated');ACT.open(n.id)},
 balance(){const s=find(cur),t=totalW(s);if(!t)return toast('Add some weights first.',1);s.cats.forEach(c=>c.w=r2(c.w/t*100));const d=r2(100-totalW(s));s.cats[s.cats.length-1].w=r2(s.cats[s.cats.length-1].w+d);save();route(1);toast('Weights scaled to total 100%')},
 async exportData(){if(!S.subjects.length)return toast('Nothing to export yet. Add a subject first.',1);const name='sidhi-backup-'+today()+'.json';
  const ok=await ask({title:'Export backup?',body:`<p>This downloads <b>${esc(name)}</b> with ${plural(S.subjects.length,'subject')} and ${plural(nRec(S),'record')}.</p><p class="mut sm2">The file contains your grades in plain text. Keep it somewhere private.</p>`,ok:'Download'});if(!ok)return;
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1e4);toast('Backup downloaded')},
 importData(){$('#imp').click()},
 resetAll(_,b){sure(b,()=>{S={subjects:[],scale:DEF()};cur=null;save();route(1);toast('All data cleared')})},
 saveGrading(){const s=find(cur),t=r2(totalW(s));if(!s.cats.length)return toast('Add at least one category first.',1);if(t!==100)return toast(`Weights total ${fmt(t)}%. They must add up to 100% before you save.`,1);save();go('subjects');toast('Grading system saved. Open the subject to add scores.')},
 print(){window.print()},
 scroll(id){const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth'})},
 theme(id){const h=document.documentElement;if(h.dataset.theme===id)return;h.classList.add('nt');h.dataset.theme=id;try{localStorage.setItem('sidhi.theme',id)}catch(e){}syncTheme();void h.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.remove('nt')))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-go]');if(!b)return;if(b.dataset.go)return go(b.dataset.go);ACT[b.dataset.act]&&ACT[b.dataset.act](b.dataset.id,b)});
document.addEventListener('change',e=>{const el=e.target,f=el.dataset.f;if(!f)return;const s=find(cur);
 if(f==='imp'){const file=el.files[0];el.value='';if(!file)return;if(file.size>5e6)return toast('That file is too large to be a Sidhi backup.',1);const rd=new FileReader();rd.onerror=()=>toast('Couldn’t read that file.',1);
  rd.onload=async()=>{let D=null;try{D=clean(JSON.parse(rd.result))}catch(x){}if(!D)return toast('That file isn’t a valid Sidhi backup.',1);
   const had=S.subjects.length;const ok=await ask({title:'Import backup?',danger:had>0,ok:'Replace my data',body:`<p><b>${esc(file.name)}</b> contains ${plural(D.subjects.length,'subject')} and ${plural(nRec(D),'record')}.</p>${had?`<p class="er">This replaces your current ${plural(had,'subject')} and ${plural(nRec(S),'record')}. It can’t be undone. Export a backup first if you might want them back.</p>`:'<p class="mut sm2">You have no data yet, so nothing will be overwritten.</p>'}`});
   if(!ok)return;S=D;cur=null;save();route(1);toast('Backup restored')};rd.readAsText(file);return}
 if(f==='preset')return applyPreset(s,el.value);
 if(f==='sort'){sortBy=el.value;return route(1)}
 if(f==='sname'){const v=el.value.trim();if(!v){route(1);return toast('Name can’t be empty.',1)}s.name=v;save();route(1)}
 if(f==='sunits'){const u=parseFloat(el.value);if(!(u>0)){route(1);return toast('Units must be more than 0.',1)}s.units=u;save();route(1)}
 if(f==='rsc'||f==='rtt'){const c=cat(s,selCat),k=c.tasks[+el.dataset.i],v=parseFloat(el.value),nt=f==='rtt'?v:k.t,ns=f==='rsc'?v:k.s;if(isNaN(v)||!(nt>0)||ns<0||ns>nt){route(1);return toast('Score must be between 0 and the total.',1)}k.s=ns;k.t=nt;save();route(1)}
 if(f==='ratt'){cat(s,selCat).tasks[+el.dataset.i].s=+el.value;save();route(1)}
 if(f==='cname'){const v=el.value.trim();if(!v){route(1);return toast('Name can’t be empty.',1)}cat(s,el.dataset.id).name=v;save()}
 if(f==='cw'){const c=cat(s,el.dataset.id),w=parseFloat(el.value);if(isNaN(w)||w<0||w>100){el.value=c.w;return toast('Weight must be 0 to 100.',1)}c.w=w;save();paintTotal()}
 if(f==='selcat'){selCat=el.value;route(1)}
 if(f==='tgt'){if(el.value==='c')s.tm='c';else{s.tm=null;s.target=+el.value}save();route(1);if(el.value==='c'){const i=$('[data-f=tgtc]');if(i){i.focus();i.select()}}}
 if(f==='tgtc'){const v=parseFloat(el.value);if(isNaN(v)||v<0||v>100)return toast('Target must be 0 to 100.',1);s.target=v;s.tm='c';save();route(1)}});
document.addEventListener('input',e=>{const t=e.target,f=t.dataset.f;if(t.dataset.sr!=null&&draft)draft[+t.dataset.sr][+t.dataset.sc]=t.value;
 if(f==='q'){q=t.value;route(1);const i=$('#qs');i.focus();i.setSelectionRange(q.length,q.length)}
 if(f==='conv'){const v=parseFloat(t.value);$('#cv').textContent=isNaN(v)?'--':toScale(v).toFixed(2)}});
route();

$('#rdlg').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();ACT.addRec()}});
