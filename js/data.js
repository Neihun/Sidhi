/* Backup import validation */

const nRec = (D) => D.subjects.reduce((a, s) => a + s.cats.reduce((b, c) => b + c.tasks.length, 0), 0), plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const num = (v) => typeof v === "number" && isFinite(v);
function clean(d) {
  if (!d || !Array.isArray(d.subjects)) return null;
  const subs = [];
  for (const s of d.subjects) {
    if (!s || typeof s.name !== "string" || !s.name.trim() || !num(s.units) || !(s.units > 0) || !Array.isArray(s.cats)) return null;
    const cats = [];
    for (const c of s.cats) {
      if (!c || typeof c.name !== "string" || !T.includes(c.type) || !num(c.w) || c.w < 0 || c.w > 100 || !Array.isArray(c.tasks)) return null;
      const tasks = [];
      for (const k of c.tasks) {
        if (!k || !num(k.s) || !num(k.t) || !(k.t > 0) || k.s < 0 || k.s > k.t) return null;
        tasks.push({ n: String(k.n ?? "").slice(0, 80), s: k.s, t: k.t, ...(k.term === "m" || k.term === "f" ? { term: k.term } : {}) });
      }
      cats.push({ id: typeof c.id === "string" && c.id ? c.id : uid(), name: c.name.slice(0, 40), type: c.type, w: c.w, tasks });
    }
    const o = { id: typeof s.id === "string" && s.id ? s.id : uid(), name: s.name.trim().slice(0, 40), units: s.units, target: num(s.target) && s.target >= 0 && s.target <= 100 ? s.target : 90, cats };
    if (s.tm === "c") o.tm = "c";
    subs.push(o);
  }
  let sc = DEF();
  if (Array.isArray(d.scale) && d.scale.length && d.scale.every((r) => Array.isArray(r) && num(+r[0]) && num(+r[1]) && +r[0] >= 0 && +r[0] <= 100)) sc = d.scale.map((r) => [+r[0], +r[1]]).sort((a, b) => b[0] - a[0]);
  return { subjects: subs, scale: sc };
}
