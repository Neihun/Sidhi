/* Landing page motion */

function countUp(el, ms = 1300) {
  const m = el.textContent.match(/^([\d.]+)(.*)$/);
  if (!m) return;
  const to = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, suf = m[2];
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const t0 = performance.now();
  const tick = (n) => {
    const k = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = (to * e).toFixed(dec) + suf;
    if (k < 1) requestAnimationFrame(tick);
  };
  el.textContent = 0 .toFixed(dec) + suf;
  requestAnimationFrame(tick);
}
function initHome() {
  tiltHero();
  const sel = ".sec h2,.cols>div,.steps>div,.bento>.cell,.road>div,.facts>div,.cta,.foot";
  const els = [...document.querySelectorAll(sel)];
  els.forEach((e) => {
    e.classList.add("rv");
    const sib = [...e.parentElement.children].indexOf(e);
    e.style.setProperty("--d", sib % 4 * 0.09 + "s");
  });
  const show = (e) => {
    e.classList.add("in");
    e.querySelectorAll(".facts b,.big").forEach((b) => countUp(b));
  };
  if (!("IntersectionObserver" in window)) {
    els.forEach(show);
    return;
  }
  const io = new IntersectionObserver((es) => es.forEach((x) => {
    if (x.isIntersecting) {
      show(x.target);
      io.unobserve(x.target);
    }
  }), { threshold: 0.15 });
  els.forEach((e) => io.observe(e));
  document.querySelectorAll(".win .kpi b").forEach((b) => countUp(b, 1400));
}

// Tilts the hero preview window toward the cursor.
// Listens on the whole page (not just .hero) so there are no dead zones, measures from the
// window's untilted layout position (no feedback jitter), and caps the angle.
let tiltOff = null;
function tiltHero() {
  if (tiltOff) tiltOff();
  const w = $(".win"), hero = $(".hero");
  if (!w || !hero) return;
  if (!matchMedia("(hover:hover)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const MAX = 0.8, RY = 5, RX = 4;
  const clamp = (n) => Math.max(-MAX, Math.min(MAX, n));
  let raf = 0, ex = 0, ey = 0;
  const apply = () => {
    raf = 0;
    if (!w.isConnected) return off();
    const h = hero.getBoundingClientRect();
    const cx = h.left + w.offsetLeft + w.offsetWidth / 2, cy = h.top + w.offsetTop + w.offsetHeight / 2;
    if (cy + w.offsetHeight < 0 || cy - w.offsetHeight > innerHeight) return;
    const x = clamp((ex - cx) / w.offsetWidth), y = clamp((ey - cy) / w.offsetHeight);
    w.style.transform = `perspective(1000px) rotateY(${x * RY}deg) rotateX(${-y * RX}deg)`;
  };
  const move = (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    ex = e.clientX;
    ey = e.clientY;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  const reset = () => {
    if (w.isConnected) w.style.transform = "";
  };
  const out = (e) => {
    if (!e.relatedTarget) reset();
  };
  function off() {
    document.removeEventListener("pointermove", move);
    document.documentElement.removeEventListener("mouseleave", reset);
    removeEventListener("blur", reset);
    document.removeEventListener("mouseout", out);
    tiltOff = null;
  }
  document.addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("mouseleave", reset);
  document.addEventListener("mouseout", out);
  addEventListener("blur", reset);
  tiltOff = off;
}
