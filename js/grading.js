/* Grading logic: category percentages and subject analysis */

const pc = (k) => k.s / k.t * 100, pts = (l) => {
  let s = 0, t = 0;
  l.forEach((k) => {
    s += k.s;
    t += k.t;
  });
  return t ? s / t * 100 : 0;
}, avg = (l) => l.length ? l.reduce((a, k) => a + pc(k), 0) / l.length : 0;
function catPct(c) {
  let l = c.tasks;
  return c.type === "Written Work" || c.type === "Performance Task" ? pts(l) : avg(l);
}
function analyze(s) {
  let sec = 0, done = 0;
  s.cats.forEach((c) => {
    if (!c.tasks.length) return;
    sec += catPct(c) / 100 * c.w;
    done += c.w;
  });
  if (!done) return { st: "NO DATA YET" };
  const left = Math.max(0, 100 - done), cur = sec / done * 100, proj = sec + cur / 100 * left, req = left > 1e-4 ? (s.target - sec) / left * 100 : -1;
  let st;
  if (left <= 1e-4) st = sec >= s.target ? "TARGET MET" : "TARGET MISSED";
  else if (sec >= s.target) st = "TARGET SECURED";
  else if (req > 100) st = "NOT REACHABLE";
  else if (proj >= s.target) st = "ON TRACK";
  else st = "AT RISK";
  return { sec, cur, proj, req, st };
}

/* Term grades: Midterm, Finals, and the combined final grade */
const TERMS = { m: "Midterm", f: "Finals" };
const EXAM_TERM = { "Midterm Exam": "m", "Final Exam": "f" };
// Exam categories belong to their own term; other records use their saved term (older records default to Midterm).
const termOf = (c, k) => EXAM_TERM[c.type] || k.term || "m";
function termGrade(s, term) {
  let sec = 0, w = 0;
  s.cats.forEach((c) => {
    if (EXAM_TERM[c.type] && EXAM_TERM[c.type] !== term) return;
    const tasks = c.tasks.filter((k) => termOf(c, k) === term);
    if (!tasks.length) return;
    sec += catPct({ ...c, tasks }) / 100 * c.w;
    w += c.w;
  });
  return w > 0 ? sec / w * 100 : null;
}
// Final grade = average of the Midterm and Finals grades.
function finalGrade(s) {
  const m = termGrade(s, "m"), f = termGrade(s, "f");
  return {
    m,
    f,
    final: m !== null && f !== null ? (m + f) / 2 : null,
    needF: m !== null && f === null ? 2 * s.target - m : null
  };
}
