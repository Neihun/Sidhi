/* State, storage, helpers and icons */

const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const DEF = () => [[99, 1], [96, 1.25], [93, 1.5], [90, 1.75], [87, 2], [84, 2.25], [81, 2.5], [78, 2.75], [75, 3]];
const T = ["Attendance", "Written Work", "Performance Task", "Midterm Exam", "Final Exam"];
let S = { subjects: [], scale: DEF() }, cur = null, tab = "grading", selCat = null, draft = null, tt, q = "", sortBy = "name";
try {
  const d = JSON.parse(localStorage.getItem("sidhi.v1") || localStorage.getItem("hash.v1"));
  if (d && d.subjects) S = d;
} catch (e) {
}
const save = () => {
  try {
    localStorage.setItem("sidhi.v1", JSON.stringify(S));
  } catch (e) {
  }
};
const uid = () => Math.random().toString(36).slice(2, 9), fmt = (n) => Number.isInteger(n) ? n : +n.toFixed(2), r2 = (n) => +n.toFixed(2);
const find = (id) => S.subjects.find((s) => s.id === id), cat = (s, id) => s.cats.find((c) => c.id === id), totalW = (s) => s.cats.reduce((a, c) => a + c.w, 0);
const today = () => new Date(Date.now() - (/* @__PURE__ */ new Date()).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const toScale = (p) => {
  for (const [m, g] of S.scale) if (p >= m) return g;
  return 5;
};
const SK = { "ON TRACK": "ok", "TARGET SECURED": "ok", "TARGET MET": "ok", "AT RISK": "wn", "NO DATA YET": "no" }, stc = (s) => "s-" + (SK[s] || "er"), lb = (s) => s[0] + s.slice(1).toLowerCase();
const ic = (d) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { grid: ic('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'), sl: ic('<path d="M4 6h8M20 6h-2M4 12h2M20 12h-8M4 18h10M20 18h-2"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>'), sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'), moon: ic('<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>') };
const SEG = `<button data-act="theme" data-id="light">${IC.sun}<span>Light</span></button><button data-act="theme" data-id="dark">${IC.moon}<span>Dark</span></button>`;
