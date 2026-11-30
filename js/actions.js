/* Click actions (data-act handlers) */

let lastTerm = "m";
const ACT = {
  open(id) {
    cur = id;
    tab = "grading";
    selCat = null;
    go("subject");
  },
  tab(_, b) {
    tab = b.dataset.t;
    route(1);
  },
  goCat(id) {
    const c = cat(find(cur), id);
    if (!c) return;
    tab = c.type === "Attendance" ? "attendance" : "records";
    selCat = id;
    route(1);
  },
  newSub() {
    $("#sn").value = "";
    $("#su").value = "3";
    $("#dlg").showModal();
    $("#sn").focus();
  },
  closeDlg() {
    $("#dlg").close();
  },
  makeSub() {
    const n = $("#sn").value.trim(), u = parseFloat($("#su").value);
    if (!n) return toast("Give your subject a name.", 1);
    if (!(u > 0)) return toast("Units must be more than 0.", 1);
    const s = { id: uid(), name: n, units: u, target: 90, cats: [] };
    S.subjects.push(s);
    save();
    $("#dlg").close();
    ACT.open(s.id);
  },
  delSub(_, b) {
    sure(b, () => {
      S.subjects = S.subjects.filter((s) => s.id !== cur);
      cur = null;
      save();
      go("subjects");
    });
  },
  addCat() {
    const s = find(cur), t = $("#ctype").value, w = $("#cwn").value.trim() === "" ? 0 : parseFloat($("#cwn").value);
    if (isNaN(w) || w < 0 || w > 100) return toast("Weight must be 0 to 100.", 1);
    if (totalW(s) + w > 100.0001) return toast(`That would make the total ${fmt(r2(totalW(s) + w))}%, which is over 100%.`, 1);
    const n = s.cats.filter((c) => c.type === t).length;
    s.cats.push({ id: uid(), name: n ? `${t} ${n + 1}` : t, type: t, w, tasks: [] });
    save();
    route(1);
  },
  delCat(id, b) {
    sure(b, () => {
      const s = find(cur);
      s.cats = s.cats.filter((c) => c.id !== id);
      save();
      route(1);
    });
  },
  newRec() {
    const s = find(cur), c = cat(s, selCat);
    if (!c) return;
    const att = c.type === "Attendance";
    const lock = EXAM_TERM[c.type];
    const termSel = "";
    $("#rt1").textContent = (att ? "Add attendance: " : "Add score: ") + c.name + " (" + TERMS[EXAM_TERM[c.type] || recTerm] + ")";
    $("#rbody").innerHTML = att ? `<label>Date<input id="rd" type="date" value="${today()}"></label><label>Status<select id="rs"><option value="1">Present</option><option value="0.5">Late</option><option value="0">Absent</option></select></label>${termSel}` : `<label>Name<input id="rn" maxlength="80" value="${esc(c.name + " " + (c.tasks.length + 1))}"></label><div style="display:flex;gap:10px"><label style="flex:1">My score<input id="rsc" type="number" step="any" inputmode="decimal"></label><label style="flex:1">Total items<input id="rt" type="number" step="any" inputmode="decimal"></label></div>${termSel}`;
    $("#rerr").textContent = "";
    $("#rdlg").showModal();
    ($("#rsc") || $("#rd")).focus();
  },
  recTerm(id) {
    recTerm = id;
    route(1);
  },
  closeRdlg() {
    $("#rdlg").close();
  },
  addRec() {
    const s = find(cur), c = cat(s, selCat);
    if (!c) return;
    let k;
    const err = (m) => {
      $("#rerr").textContent = m;
    };
    if (c.type === "Attendance") {
      const d = $("#rd").value;
      if (!d) return err("Pick a date.");
      if (c.tasks.some((x) => x.n === d)) return err(`You already added attendance for ${d}. Change its status in the table instead.`);
      k = { n: d, s: +$("#rs").value, t: 1 };
    } else {
      const n = $("#rn").value.trim(), sc = parseFloat($("#rsc").value), t = parseFloat($("#rt").value);
      if (!n) return err("Give the record a name.");
      if (!(t > 0)) return err("Total must be more than 0.");
      if (isNaN(sc) || sc < 0 || sc > t) return err(`Score must be between 0 and ${fmt(t)}.`);
      k = { n, s: sc, t };
    }
    k.term = EXAM_TERM[c.type] || recTerm;
    lastTerm = k.term;
    c.tasks.push(k);
    save();
    $("#rdlg").close();
    route(1);
  },
  delRec(i) {
    cat(find(cur), selCat).tasks.splice(+i, 1);
    save();
    route(1);
  },
  scaleAdd() {
    draft.push(["", ""]);
    route(1);
  },
  scaleDel(i) {
    draft.splice(+i, 1);
    route(1);
  },
  scaleReset() {
    draft = DEF();
    route(1);
    toast("Default restored. Press Save scale to keep it.");
  },
  scaleSave() {
    const r = [];
    for (const [a, b] of draft) {
      const m = parseFloat(a), g = parseFloat(b);
      if (isNaN(m) || isNaN(g) || m < 0 || m > 100) return toast("Each row needs a minimum % (0 to 100) and a grade.", 1);
      r.push([m, g]);
    }
    if (!r.length) return toast("Keep at least one row.", 1);
    r.sort((x, y) => y[0] - x[0]);
    S.scale = r;
    draft = null;
    save();
    route(1);
    toast("Scale saved");
  },
  dupSub() {
    const s = find(cur), n = JSON.parse(JSON.stringify(s));
    n.id = uid();
    n.name = (s.name + " copy").slice(0, 40);
    n.cats.forEach((c) => c.id = uid());
    S.subjects.push(n);
    save();
    toast("Subject duplicated");
    ACT.open(n.id);
  },
  balance() {
    const s = find(cur), t = totalW(s);
    if (!t) return toast("Add some weights first.", 1);
    s.cats.forEach((c) => c.w = r2(c.w / t * 100));
    const d = r2(100 - totalW(s));
    s.cats[s.cats.length - 1].w = r2(s.cats[s.cats.length - 1].w + d);
    save();
    route(1);
    toast("Weights scaled to total 100%");
  },
  async exportData() {
    if (!S.subjects.length) return toast("Nothing to export yet. Add a subject first.", 1);
    const name = "sidhi-backup-" + today() + ".json";
    const ok = await ask({ title: "Export backup?", body: `<p>This downloads <b>${esc(name)}</b> with ${plural(S.subjects.length, "subject")} and ${plural(nRec(S), "record")}.</p><p class="mut sm2">The file contains your grades in plain text. Keep it somewhere private.</p>`, ok: "Download" });
    if (!ok) return;
    const a = document.createElement("a"), u = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: "application/json" }));
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 1e4);
    toast("Backup downloaded");
  },
  importData() {
    $("#imp").click();
  },
  resetAll(_, b) {
    sure(b, () => {
      S = { subjects: [], scale: DEF() };
      cur = null;
      save();
      route(1);
      toast("All data cleared");
    });
  },
  saveGrading() {
    const s = find(cur), t = r2(totalW(s));
    if (!s.cats.length) return toast("Add at least one category first.", 1);
    if (t !== 100) return toast(`Weights total ${fmt(t)}%. They must add up to 100% before you save.`, 1);
    save();
    go("subjects");
    toast("Grading system saved. Open the subject to add scores.");
  },
  print() {
    window.print();
  },
  scroll(id) {
    const e = document.getElementById(id);
    if (e) e.scrollIntoView({ behavior: "smooth" });
  },
  theme(id) {
    const h = document.documentElement;
    if (h.dataset.theme === id) return;
    h.classList.add("nt");
    h.dataset.theme = id;
    try {
      localStorage.setItem("sidhi.theme", id);
    } catch (e) {
    }
    syncTheme();
    void h.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.remove("nt")));
  }
};
