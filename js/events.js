/* Global event listeners: click, change, input */

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act],[data-go]");
  if (!b) return;
  if (b.dataset.go) return go(b.dataset.go);
  ACT[b.dataset.act] && ACT[b.dataset.act](b.dataset.id, b);
});
document.addEventListener("change", (e) => {
  const el = e.target, f = el.dataset.f;
  if (!f) return;
  const s = find(cur);
  if (f === "imp") {
    const file = el.files[0];
    el.value = "";
    if (!file) return;
    if (file.size > 5e6) return toast("That file is too large to be a Sidhi backup.", 1);
    const rd = new FileReader();
    rd.onerror = () => toast("Couldn’t read that file.", 1);
    rd.onload = async () => {
      let D = null;
      try {
        D = clean(JSON.parse(rd.result));
      } catch (x) {
      }
      if (!D) return toast("That file isn’t a valid Sidhi backup.", 1);
      const had = S.subjects.length;
      const ok = await ask({ title: "Import backup?", danger: had > 0, ok: "Replace my data", body: `<p><b>${esc(file.name)}</b> contains ${plural(D.subjects.length, "subject")} and ${plural(nRec(D), "record")}.</p>${had ? `<p class="er">This replaces your current ${plural(had, "subject")} and ${plural(nRec(S), "record")}. It can’t be undone. Export a backup first if you might want them back.</p>` : '<p class="mut sm2">You have no data yet, so nothing will be overwritten.</p>'}` });
      if (!ok) return;
      S = D;
      cur = null;
      save();
      route(1);
      toast("Backup restored");
    };
    rd.readAsText(file);
    return;
  }
  if (f === "preset") return applyPreset(s, el.value);
  if (f === "sort") {
    sortBy = el.value;
    return route(1);
  }
  if (f === "sname") {
    const v = el.value.trim();
    if (!v) {
      route(1);
      return toast("Name can’t be empty.", 1);
    }
    s.name = v;
    save();
    route(1);
  }
  if (f === "sunits") {
    const u = parseFloat(el.value);
    if (!(u > 0)) {
      route(1);
      return toast("Units must be more than 0.", 1);
    }
    s.units = u;
    save();
    route(1);
  }
  if (f === "rsc" || f === "rtt") {
    const c = cat(s, selCat), k = c.tasks[+el.dataset.i], v = parseFloat(el.value), nt = f === "rtt" ? v : k.t, ns = f === "rsc" ? v : k.s;
    if (isNaN(v) || !(nt > 0) || ns < 0 || ns > nt) {
      route(1);
      return toast("Score must be between 0 and the total.", 1);
    }
    k.s = ns;
    k.t = nt;
    save();
    route(1);
  }
  if (f === "rterm") {
    cat(s, selCat).tasks[+el.dataset.i].term = el.value;
    save();
    route(1);
  }
  if (f === "ratt") {
    cat(s, selCat).tasks[+el.dataset.i].s = +el.value;
    save();
    route(1);
  }
  if (f === "cname") {
    const v = el.value.trim();
    if (!v) {
      route(1);
      return toast("Name can’t be empty.", 1);
    }
    cat(s, el.dataset.id).name = v;
    save();
  }
  if (f === "cw") {
    const c = cat(s, el.dataset.id), w = parseFloat(el.value);
    if (isNaN(w) || w < 0 || w > 100) {
      el.value = c.w;
      return toast("Weight must be 0 to 100.", 1);
    }
    c.w = w;
    save();
    paintTotal();
  }
  if (f === "selcat") {
    selCat = el.value;
    route(1);
  }
  if (f === "tgt") {
    if (el.value === "c") s.tm = "c";
    else {
      s.tm = null;
      s.target = +el.value;
    }
    save();
    route(1);
    if (el.value === "c") {
      const i = $("[data-f=tgtc]");
      if (i) {
        i.focus();
        i.select();
      }
    }
  }
  if (f === "tgtc") {
    const v = parseFloat(el.value);
    if (isNaN(v) || v < 0 || v > 100) return toast("Target must be 0 to 100.", 1);
    s.target = v;
    s.tm = "c";
    save();
    route(1);
  }
});
document.addEventListener("input", (e) => {
  const t = e.target, f = t.dataset.f;
  if (t.dataset.sr != null && draft) draft[+t.dataset.sr][+t.dataset.sc] = t.value;
  if (f === "q") {
    q = t.value;
    route(1);
    const i = $("#qs");
    i.focus();
    i.setSelectionRange(q.length, q.length);
  }
  if (f === "conv") {
    const v = parseFloat(t.value);
    $("#cv").textContent = isNaN(v) ? "--" : toScale(v).toFixed(2);
  }
});
