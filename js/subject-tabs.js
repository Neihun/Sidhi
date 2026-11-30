/* Subject page tabs: grading, scores, attendance, my grade */

const PRE = { std: ["Standard: 10 / 30 / 30 / 15 / 15", [["Attendance", 10], ["Written Work", 30], ["Performance Task", 30], ["Midterm Exam", 15], ["Final Exam", 15]]], quiz: ["Quizzes and exams: 40 / 30 / 30", [["Written Work", 40], ["Midterm Exam", 30], ["Final Exam", 30]]], exam: ["Exam heavy: 5 / 20 / 25 / 20 / 30", [["Attendance", 5], ["Written Work", 20], ["Performance Task", 25], ["Midterm Exam", 20], ["Final Exam", 30]]] };
const preOf = (s) => Object.keys(PRE).find((k) => PRE[k][1].length === s.cats.length && PRE[k][1].every(([n, w], i) => s.cats[i].name === n && s.cats[i].w === w)) || "";
async function applyPreset(s, k) {
  const had = nRec({ subjects: [s] });
  if (k === preOf(s)) return route(1);
  if (!k && !s.cats.length) return route(1);
  if (had) {
    const ok = await ask({ title: k ? "Switch template?" : "Clear categories?", danger: true, ok: k ? "Switch template" : "Clear", body: `<p>This replaces this subject’s categories and removes the ${plural(had, "record")} you entered. It can’t be undone.</p>` });
    if (!ok) return route(1);
  }
  s.cats = k ? PRE[k][1].map(([n, w]) => ({ id: uid(), name: n, type: n, w, tasks: [] })) : [];
  selCat = null;
  save();
  route(1);
  toast(k ? "Template applied" : "Cleared. Build your own system below.");
}
const tGrading = (s) => `<div class="card"><div class="row wr" style="margin-bottom:16px"><label class="inl grow"><span>Subject</span><input data-f="sname" value="${esc(s.name)}" maxlength="40" aria-label="Subject name"></label><label class="inl"><span>Units</span><input class="w90" type="number" min="0" step="any" data-f="sunits" value="${fmt(s.units)}" aria-label="Units"></label></div>
<p class="mut" style="margin-bottom:12px">Enter your instructor’s grading system. The weights should add up to exactly 100%.</p>
<div class="row wr noprint" style="margin-bottom:12px"><select id="preset" data-f="preset" aria-label="Grading template" style="width:auto;flex:1 1 220px"><option value="">Custom</option>${Object.entries(PRE).map(([k, v]) => `<option value="${k}"${k === preOf(s) ? " selected" : ""}>${v[0]}</option>`).join("")}</select><button class="b" data-act="balance">Balance to 100%</button></div>
<div class="sc"><table class="tbl"><tr><th>Category</th><th>Type</th><th>Weight %</th><th></th></tr>${s.cats.map((c) => `<tr><td><input data-f="cname" data-id="${c.id}" value="${esc(c.name)}" aria-label="Category name"></td><td>${c.type}</td><td><input class="w90" type="number" min="0" max="100" step="any" data-f="cw" data-id="${c.id}" value="${c.w}" aria-label="Weight"></td><td><button class="b d sm" data-act="delCat" data-id="${c.id}">Remove</button></td></tr>`).join("") || '<tr><td colspan="4" class="mut">No categories yet. Pick a template above or add your first one below.</td></tr>'}</table></div>
<div class="tot"><b id="tl"></b><div class="pg s-ok" id="tp"><i id="tm"></i></div></div>
<div class="add"><select id="ctype" aria-label="Category type">${T.map((t) => `<option>${t}</option>`).join("")}</select><input id="cwn" type="number" min="0" max="100" step="any" placeholder="Weight %"><button class="b p" data-act="addCat">+ Add category</button></div>
<div class="savebar noprint"><span class="mut sm2">Your edits are stored on this device. Press save when your grading system is done.</span><button class="b p" data-act="saveGrading">Save</button></div></div>`;
let recTerm = "m";
const termSwitch = () => `<div class="tm noprint" role="group" aria-label="Term">${[["m", "Midterm"], ["f", "Finals"]].map(([k, v]) => `<button data-act="recTerm" data-id="${k}" class="${recTerm === k ? "on" : ""}" aria-pressed="${recTerm === k}">${v}</button>`).join("")}</div>`;

const tRecords = (s) => recs(s, false), tAttendance = (s) => recs(s, true);
function recs(s, att) {
  if (!s.cats.length) return '<div class="card mut">Set up your grading system first in the Grading tab.</div>';
  const L = s.cats.filter((x) => x.type === "Attendance" === att && (!EXAM_TERM[x.type] || EXAM_TERM[x.type] === recTerm));
  if (!L.length) return `${termSwitch(s)}<div class="card mut">${att ? "This subject has no attendance category." : `This subject has no ${TERMS[recTerm]} score categories. Attendance is on its own tab.`}</div>`;
  const c = L.find((x) => x.id === selCat) || L[0];
  selCat = c.id;
  const vis = c.tasks.map((k, i) => ({ k, i })).filter(({ k }) => termOf(c, k) === recTerm), vt = vis.map((x) => x.k), vc = { ...c, tasks: vt}, rows = vis.map(({ k, i }) => `<tr><td>${esc(k.n)}</td><td>${att ? `<select data-f="ratt" data-i="${i}" aria-label="Status"><option value="1"${k.s >= 1 ? " selected" : ""}>Present</option><option value="0.5"${k.s > 0 && k.s < 1 ? " selected" : ""}>Late</option><option value="0"${k.s <= 0 ? " selected" : ""}>Absent</option></select>` : `<div class="row"><input class="w70" type="number" step="any" data-f="rsc" data-i="${i}" value="${k.s}" aria-label="Score"><span class="mut">/</span><input class="w70" type="number" step="any" data-f="rtt" data-i="${i}" value="${k.t}" aria-label="Total"></div>`}</td><td>${pc(k).toFixed(att ? 0 : 1)}%</td><td><button class="b d sm" data-act="delRec" data-id="${i}" aria-label="Remove record">Remove</button></td></tr>`).join("");
  const stats = !vt.length ? "" : att ? [["Present", vt.filter((k) => k.s >= 1).length], ["Late", vt.filter((k) => k.s > 0 && k.s < 1).length], ["Absent", vt.filter((k) => k.s <= 0).length]] : [["Records", vt.length], ["Highest", Math.max(...vt.map(pc)).toFixed(1) + "%"], ["Lowest", Math.min(...vt.map(pc)).toFixed(1) + "%"]];
  const tl = TERMS[recTerm] + " ";
  return `${termSwitch(s)}<div class="card cmp"><div class="row sp wr">${L.length > 1 ? `<label class="inl"><span>Category</span><select data-f="selcat">${L.map((x) => `<option value="${x.id}"${x.id === c.id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : `<b>${esc(c.name)}</b>`}<b>${vt.length ? `${tl}${att ? "attendance" : "category average"}: ${catPct(vc).toFixed(1)}%` : "No records yet"}</b></div>
<p class="mut" style="font-size:14px;margin-top:8px">${TERMS[recTerm]} records only. Switch the term above to see the other one.</p>
${stats ? `<div class="kpis k3" style="margin:12px 0 0">${stats.map(([a, b]) => `<div class="kpi"><small>${a}</small><b>${b}</b></div>`).join("")}</div>` : ""}
<div class="sc" style="margin-top:12px"><table class="tbl"><tr><th>${att ? "Date" : "Name"}</th><th>${att ? "Status" : "Score"}</th><th>Percent</th><th></th></tr>${rows || `<tr><td colspan="4" class="mut">Nothing recorded for ${TERMS[recTerm]} yet.</td></tr>`}</table></div>
<div class="add"><button class="b p" data-act="newRec">+ Add ${att ? "attendance" : "score"}</button></div></div>`;
}
const termTable = (s) => {
  if (!s.cats.length) return "";
  const cell = (c, tm) => {
    if (EXAM_TERM[c.type] && EXAM_TERM[c.type] !== tm) return '<span class="mut">-</span>';
    const l = c.tasks.filter((k) => termOf(c, k) === tm);
    return l.length ? `${catPct({ ...c, tasks: l }).toFixed(1)}%` : '<span class="mut">-</span>';
  };
  const g = finalGrade(s), tot = (p) => p === null ? "--" : `${p.toFixed(1)}%`;
  return `<div class="sc" style="margin-top:14px"><table class="tbl"><tr><th>Category</th><th>Weight</th><th>Midterm</th><th>Finals</th></tr>${s.cats.map((c) => `<tr><td>${esc(c.name)}</td><td>${fmt(c.w)}%</td><td>${cell(c, "m")}</td><td>${cell(c, "f")}</td></tr>`).join("")}<tr><td><b>Term grade</b></td><td></td><td><b>${tot(g.m)}</b></td><td><b>${tot(g.f)}</b></td></tr></table></div>`;
};
const termCards = (s) => {
  const g = finalGrade(s);
  const grade = (p) => p === null ? "No scores yet" : `Grade ${toScale(+p.toFixed(1)).toFixed(2)}`;
  const card = (label, p, sub, extra = "") => `<div class="kpi${extra}"><small>${label}</small><b>${p === null ? "--" : p.toFixed(1) + "%"}</b><em>${sub}</em></div>`;
  let fsub;
  if (g.final !== null) fsub = grade(g.final);
  else if (g.needF !== null) fsub = g.needF <= 0 ? "Waiting for Finals. Target already secured" : g.needF > 100 ? "Waiting for Finals. Target is out of reach" : `Waiting for Finals. Need ${g.needF.toFixed(1)}% to reach ${fmt(s.target)}%`;
  else fsub = g.f !== null ? "Waiting for Midterm" : "No scores yet";
  return `<div class="card" style="margin-bottom:16px"><h3>Term grades</h3><p class="mut sm2" style="margin:4px 0 12px">Your final grade is the average of your Midterm and Finals grades.</p><div class="kpis k3" style="margin:0">${card("Midterm", g.m, grade(g.m))}${card("Finals", g.f, grade(g.f))}${card("Final grade", g.final, fsub, " fin")}</div>${termTable(s)}</div>`;
};
function tGrade(s) {
  const r = analyze(s), none = r.st === "NO DATA YET", t = r2(totalW(s)), pr = s.tm === "c" ? "c" : s.target === 90 ? "90" : s.target === 75 ? "75" : "c";
  return `${termCards(s)}<h3>Overall by weight</h3><p class="mut sm2" style="margin:4px 0 14px">Counts every category across the whole semester using your grading weights. It can differ slightly from the term average above.</p><div class="row sp wr"><div class="row wr"><label class="inl">My target <select data-f="tgt"><option value="90"${pr === "90" ? " selected" : ""}>Dean’s List (90%)</option><option value="75"${pr === "75" ? " selected" : ""}>Passing (75%)</option><option value="c"${pr === "c" ? " selected" : ""}>Custom</option></select></label>${pr === "c" ? `<label class="inl"><input class="w90" type="number" min="0" max="100" step="any" data-f="tgtc" value="${fmt(s.target)}" aria-label="Custom target percent"> %</label>` : ""}</div><button class="b noprint" data-act="print">Print report</button></div>
${t !== 100 ? `<p class="er" style="margin-top:14px;font-weight:600">Your grading system totals ${fmt(t)}%, not 100%. Fix it in the Grading tab.</p>` : ""}
${none ? '<div class="card mut" style="margin-top:16px;text-align:center">Add scores or attendance to see your grade.</div>' : `<div class="gl ${stc(r.st)}"><div class="card ctr"><div class="ring" style="--p:${Math.min(100, r.cur)}"><div><b>${r.cur.toFixed(1)}%</b><span>Grade ${toScale(r.cur).toFixed(2)}</span></div></div><span class="st">${lb(r.st)}</span></div><div><div class="kpis k3" style="margin:0 0 14px"><div class="kpi"><small>Projected final</small><b>${r.proj.toFixed(1)}%</b><em>Grade ${toScale(r.proj).toFixed(2)}</em></div><div class="kpi"><small>Needed on remaining</small><b>${r.req < 0 ? "--" : Math.max(0, r.req).toFixed(1) + "%"}</b><em>${r.req < 0 ? "All categories have records" : "Average to hit your target"}</em></div><div class="kpi"><small>Target</small><b>${fmt(s.target)}%</b><em>Secured so far: ${r.sec.toFixed(1)}% of 100%</em></div></div>${bd(s, r)}</div></div>${addCard(s)}`}`;
}
const addCard = (s) => {
  const open = s.cats.filter((c) => !c.tasks.length);
  if (!open.length) return "";
  return `<div class="card noprint"><h3>Still to add</h3><p class="mut sm2" style="margin:4px 0 12px">Tap a category to add its first score.</p><div class="row wr">${open.map((c) => `<button class="b" data-act="goCat" data-id="${c.id}">+ ${c.type === "Attendance" ? "Attendance" : esc(c.name) + " score"}</button>`).join("")}</div></div>`;
};
const bd = (s, r) => `<div class="card sc"><table class="tbl"><tr><th>Category</th><th>Weight</th><th>Score</th><th>Counts toward final</th></tr>${s.cats.map((c) => {
  const has = c.tasks.length, p = has ? catPct(c) : 0;
  return `<tr><td>${esc(c.name)}</td><td>${fmt(c.w)}%</td><td>${has ? `${p.toFixed(1)}%<div class="pg mini"><i style="width:${Math.min(100, p)}%"></i></div>` : r.req >= 0 && c.w > 0 ? `<span class="mut">needs ${Math.max(0, r.req).toFixed(1)}%</span>` : "-"}</td><td>${has ? `${(p / 100 * c.w).toFixed(2)}% of ${fmt(c.w)}%` : "-"}</td></tr>`;
}).join("")}</table></div>`;
function paintTotal() {
  const l = $("#tl");
  if (!l) return;
  const t = r2(totalW(find(cur)));
  l.textContent = t === 100 ? "Total 100%, complete" : t > 100 ? `Total ${fmt(t)}%, over by ${fmt(r2(t - 100))}%` : `Total ${fmt(t)}%, ${fmt(r2(100 - t))}% to go`;
  l.className = t === 100 ? "ok" : t > 100 ? "er" : "wn";
  $("#tp").className = "pg " + (t === 100 ? "s-ok" : t > 100 ? "s-er" : "s-wn");
  $("#tm").style.width = Math.min(100, t) + "%";
}
