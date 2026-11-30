/* Views: home, subjects list, grade scale, subject page */

const vHome = () => `<div class="w"><section class="hero"><div class="glow"></div><div><span class="chip"><i></i>Free for students, no account needed</span><h1>Track every score. Know your grade. <span>Reach your goal.</span></h1><p class="lead">Sidhi turns your instructor’s grading rules into a live answer: where you stand, where you’re headed, and what you still need to hit your target.</p><div class="row wr"><button class="b p lg" data-go="subjects">Get started →</button><button class="b lg" data-act="scroll" data-id="how">See how it works</button></div></div>
<div class="win" aria-hidden="true"><div class="wb"><i></i><i></i><i></i><span>sidhi / subjects</span></div><div class="wc"><div class="kpis k3"><div class="kpi hl"><small>Overall GWA</small><b>1.75</b></div><div class="kpi"><small>Average</small><b>90.6%</b></div><div class="kpi"><small>Subjects</small><b>3</b></div></div>
<div class="mrow s-ok"><div><b>SMBUSCO</b><div class="pg"><i style="width:91%"></i></div></div><span>91.2%</span><span class="st">On track</span></div><div class="mrow s-wn"><div><b>CC 104</b><div class="pg"><i style="width:84%"></i></div></div><span>84.5%</span><span class="st">At risk</span></div><div class="mrow s-ok"><div><b>PF 101</b><div class="pg"><i style="width:96%"></i></div></div><span>96.0%</span><span class="st">Target secured</span></div></div><div class="fl f1 s-ok"><span class="st">On track</span><div><b>Need 93.4% on finals</b><small>to reach your 90% target</small></div></div><div class="fl f2"><div><b>GWA 1.75</b><small>Dean’s List pace</small></div></div></div></section><section class="facts"><div><b>0</b><span>accounts needed</span></div><div><b>5</b><span>category types</span></div><div><b>100%</b><span>private, in your browser</span></div></section>
<section class="sec"><h2>Your grade is a puzzle only your instructor can see</h2><div class="cols"><div><b>Every class has its own rules</b><p>Weights, dropped scores, half credit for being late. No two syllabi match.</p></div><div><b>Spreadsheets quietly break</b><p>One bad formula, or weights that never add up to 100%, and the number is wrong.</p></div><div><b>Finals arrive as a surprise</b><p>Most students learn what they needed only after it is too late to act on it.</p></div></div></section>
<section class="sec" id="how"><h2>From syllabus to answer in three steps</h2><div class="steps"><div><em>1</em><b>Enter the rules</b><p>Copy your instructor’s grading system: categories, weights, and how each is scored.</p></div><div><em>2</em><b>Log what you earn</b><p>Add quizzes, exams, tasks, and attendance as they happen.</p></div><div><em>3</em><b>See your target</b><p>Get your current grade, your projected final, and the average you still need.</p></div></div></section>
<section class="sec"><h2>Built to be trusted with your grades</h2><div class="bento"><div class="cell c4"><b>Honest projections</b><p>Tells you plainly whether your target is secured, on track, at risk, or out of reach.</p><div class="big">93.4%</div><p>Example: the average you would need on your remaining work to reach a 90.</p></div><div class="cell c2"><b>Private by default</b><p>No account. Your data stays in your browser.</p></div><div class="cell c2"><b>Your school’s scale</b><p>Edit the grade scale. GWA is weighted by units.</p></div><div class="cell c4"><b>Rules that match your class</b><p>Counts every score and gives half credit for a late, like many instructors do.</p></div></div></section>
<section class="cta"><h2>Know where you stand before it counts</h2><p>Start tracking in under a minute.</p><div class="row wr" style="justify-content:center;margin-bottom:16px"><button class="b lg" data-go="subjects">Open my grades →</button></div></section>
<p class="foot">Sidhi keeps your grades in this browser only.</p></div>`;
function vSubjects() {
  let g = 0, p = 0, u = 0;
  const all = S.subjects.map((s) => ({ s, r: analyze(s) }));
  all.forEach(({ s, r }) => {
    if (r.st === "NO DATA YET") return;
    g += toScale(r.cur) * s.units;
    p += r.cur * s.units;
    u += s.units;
  });
  const key = { name: (x) => x.s.name.toLowerCase(), grade: (x) => -(x.r.cur ?? -1), status: (x) => x.r.st };
  const L = all.filter((x) => x.s.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => {
    const A = key[sortBy](a), B = key[sortBy](b);
    return A < B ? -1 : A > B ? 1 : 0;
  });
  const cards = L.map(({ s, r }) => {
    const none = r.st === "NO DATA YET";
    return `<button class="sub ${stc(r.st)}" data-act="open" data-id="${s.id}"><div class="row sp"><span class="n">${esc(s.name)}</span><span class="mut" style="font-size:13px">${fmt(s.units)} units</span></div>${none ? '<div class="mut">No scores yet. Open to add some.</div>' : `<div class="v">${r.cur.toFixed(1)}%<small> current</small></div><div class="pg"><i style="width:${Math.min(100, r.cur)}%"></i></div><div class="mut sm2">Projected ${r.proj.toFixed(1)}% · Target ${fmt(s.target)}% · Grade ${toScale(r.cur).toFixed(2)}</div>`}<span class="st">${lb(r.st)}</span></button>`;
  }).join("");
  const bars = all.filter((x) => x.r.st !== "NO DATA YET").map(({ s, r }) => `<div class="br"><div class="row sp"><b>${esc(s.name)}</b><span>${r.cur.toFixed(1)}% <span class="mut">of ${fmt(s.target)}% target</span></span></div><div class="pg tk ${stc(r.st)}"><i style="width:${Math.min(100, r.cur)}%"></i><u style="left:${Math.min(100, s.target)}%"></u></div></div>`).join("") || '<p class="mut">Add scores to a subject to compare it with its target.</p>';
  const chips = S.scale.map(([m, v]) => `<span class="chip2"><b>${fmt(m)}%+</b> ${(+v).toFixed(2)}</span>`).join("");
  // Live version of the intro preview window, computed from the user's real subjects
  const avgPct = u ? p / u : 0;
  const rows = all.map(({ s, r }) => {
    const none = r.st === "NO DATA YET";
    return `<button class="mrow ${stc(r.st)}" data-act="open" data-id="${s.id}"><div><b>${esc(s.name)}</b><div class="pg"><i style="width:${none ? 0 : Math.min(100, r.cur)}%"></i></div></div><span>${none ? "--" : r.cur.toFixed(1) + "%"}</span><span class="st">${lb(r.st)}</span></button>`;
  }).join("");
  const need = all.filter(({ r }) => r.st !== "NO DATA YET" && r.req > 0).sort((a, b) => b.r.req - a.r.req)[0];
  const needCard = need ? `<div class="fl live ${stc(need.r.st)}"><span class="st">${lb(need.r.st)}</span><div><b>Need ${need.r.req.toFixed(1)}% on the rest</b><small>${esc(need.s.name)}, to reach your ${fmt(need.s.target)}% target</small></div></div>` : "";
  const gwaCard = u ? `<div class="fl live"><div><b>GWA ${(g / u).toFixed(2)}</b><small>${avgPct >= 90 ? "Dean’s List pace" : "Below Dean’s List pace"}</small></div></div>` : "";
  const callouts = needCard || gwaCard ? `<div class="callouts">${needCard}${gwaCard}</div>` : "";
  const win = `<div class="win live"><div class="wb"><i></i><i></i><i></i><span>sidhi / subjects</span></div><div class="wc"><div class="kpis k3"><div class="kpi hl"><small>Overall GWA</small><b>${u ? (g / u).toFixed(2) : "--"}</b></div><div class="kpi"><small>Average</small><b>${u ? avgPct.toFixed(1) + "%" : "--"}</b></div><div class="kpi"><small>Subjects</small><b>${S.subjects.length}</b></div></div>${rows}${callouts}</div></div>`;
  return `<div class="crumb noprint"><button class="b sm" data-go="home">← Back to home</button></div><div class="ph"><div><h2>Subjects</h2><p>Your grades at a glance.</p></div><div class="row noprint"><button class="b" data-act="print">Print</button><button class="b p" data-act="newSub">+ New subject</button></div></div>
${win}
${S.subjects.length ? `<div class="tool noprint"><input id="qs" data-f="q" type="search" placeholder="Search subjects" value="${esc(q)}" aria-label="Search subjects"><select data-f="sort" aria-label="Sort subjects">${[["name", "Sort: Name"], ["grade", "Sort: Highest grade"], ["status", "Sort: Status"]].map(([k, n]) => `<option value="${k}"${sortBy === k ? " selected" : ""}>${n}</option>`).join("")}</select></div>${cards ? `<div class="sg">${cards}</div>` : '<div class="card empty"><p>No subjects match your search.</p></div>'}` : '<div class="card empty"><h3>No subjects yet</h3><p>Add your first subject to start tracking your grade.</p><button class="b p" data-act="newSub">+ New subject</button></div>'}
<div class="two"><div class="card"><h3>Progress vs target</h3><p class="mut sm2" style="margin-bottom:16px">The dark marker is each subject’s target.</p>${bars}</div>
<div class="stack"><div class="card"><h3>Grade scale</h3><p class="mut sm2" style="margin-bottom:12px">Minimum percentage for each grade.</p><div class="chips">${chips}</div><button class="b sm noprint" style="margin-top:14px" data-go="scale">Edit scale</button></div>
<div class="card noprint"><h3>Your data</h3><p class="mut sm2" style="margin-bottom:12px">Everything is stored in this browser. Save a backup file to move it elsewhere.</p><div class="row wr"><button class="b sm" data-act="exportData">Export backup</button><button class="b sm" data-act="importData">Import backup</button><button class="b d sm" data-act="resetAll">Clear all</button></div></div></div></div>`;
}
function vScale() {
  if (!draft) draft = S.scale.map((r) => [r[0], r[1]]);
  const hi = S.scale[0], lo = S.scale[S.scale.length - 1];
  return `<div class="crumb noprint"><button class="b sm" data-go="subjects">← Back to subjects</button></div><div class="ph"><div><h2>Grade scale</h2><p>Set the grade for each percentage range. Anything below the lowest row is 5.00 (failed).</p></div></div><div class="two"><div class="card"><div class="sc"><table class="tbl"><tr><th>Minimum %</th><th>Grade</th><th></th></tr>${draft.map((r, i) => `<tr><td><input class="w90" type="number" step="any" data-sr="${i}" data-sc="0" value="${r[0]}"></td><td><input class="w90" type="number" step="any" data-sr="${i}" data-sc="1" value="${r[1]}"></td><td><button class="b d sm" data-act="scaleDel" data-id="${i}" aria-label="Remove row">Remove</button></td></tr>`).join("")}</table></div>
<div class="add"><button class="b" data-act="scaleAdd">+ Row</button><button class="b" data-act="scaleReset">Reset to default</button><button class="b p" data-act="scaleSave" style="margin-left:auto">Save scale</button></div></div>
<div class="stack"><div class="card"><h3>Percent to grade</h3><p class="mut sm2" style="margin-bottom:12px">Type a percentage to see its grade on your saved scale.</p><input type="number" min="0" max="100" step="any" data-f="conv" placeholder="e.g. 88.5" aria-label="Percentage"><div class="cv" id="cv">--</div></div>
<div class="card"><h3>Your saved scale</h3><p class="mut" style="margin-top:6px">Top grade: <b class="ok">${hi ? (+hi[1]).toFixed(2) : "--"}</b> at ${hi ? fmt(hi[0]) : "--"}% and above.</p><p class="mut" style="margin-top:6px">Lowest passing: <b>${lo ? (+lo[1]).toFixed(2) : "--"}</b> at ${lo ? fmt(lo[0]) : "--"}%. Below that is <b class="er">5.00</b>.</p></div></div></div>`;
}
function vSubject() {
  const s = find(cur), hasAtt = s.cats.some((x) => x.type === "Attendance"), tabs = { grading: ["Grading", tGrading], records: ["Scores", tRecords], ...hasAtt ? { attendance: ["Attendance", tAttendance] } : {}, grade: ["My grade", tGrade] };
  if (!tabs[tab]) tab = "grading";
  return `<div class="crumb noprint"><button class="b sm" data-go="subjects">← Back to subjects</button></div><div class="ph"><div><h2>${esc(s.name)}</h2><p>${fmt(s.units)} units</p></div><div class="row noprint"><button class="b" data-act="dupSub">Duplicate</button><button class="b d" data-act="delSub">Delete subject</button></div></div>
<div class="tabs" role="tablist">${Object.entries(tabs).map(([k, v]) => `<button class="tab ${tab === k ? "on" : ""}" data-act="tab" data-t="${k}" role="tab">${v[0]}</button>`).join("")}</div>${tabs[tab][1](s)}`;
}
