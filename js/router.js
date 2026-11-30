/* App shell and hash routing */

const brand = `<button class="brand" data-go="home"><span class="mk">S</span>Sidhi</button>`;
const nav = (v) => [["subjects", "Subjects", IC.grid], ["scale", "Grade scale", IC.sl]].map(([k, n, i]) => `<button class="ni ${k === v || k === "subjects" && v === "subject" ? "on" : ""}" data-go="${k}">${i}${n}</button>`).join("");
function syncTheme() {
  const t = document.documentElement.dataset.theme;
  document.querySelectorAll(".tg button").forEach((b) => b.classList.toggle("on", b.dataset.id === t));
}
function route(keep) {
  let v = location.hash.slice(1) || "home";
  if (!["home", "subjects", "scale", "subject"].includes(v)) v = "home";
  if (v === "subject" && !find(cur)) v = "subjects";
  if (v !== "scale") draft = null;
  document.body.dataset.v = v;
  $("#side").innerHTML = brand + nav(v) + `<div class="tg">${SEG}</div>`;
  $("#appbar").innerHTML = brand + `<div class="tg">${SEG}</div>`;
  $("#tab").innerHTML = nav(v);
  document.querySelector("#top .tg").innerHTML = SEG;
  $("#app").innerHTML = { home: vHome, subjects: vSubjects, scale: vScale, subject: vSubject }[v]();
  syncTheme();
  if (!keep) scrollTo(0, 0);
  if (v === "home") initHome();
  if (v === "subject" && tab === "grading") paintTotal();
}
const go = (n) => {
  if (location.hash === "#" + n) route();
  else location.hash = n;
};
addEventListener("hashchange", () => route());
