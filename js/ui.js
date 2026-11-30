/* Small UI helpers: toast, tap-to-confirm, confirm dialog */

function toast(m, bad) {
  const t = $("#toast");
  t.textContent = m;
  t.className = "toast show" + (bad ? " bad" : "");
  clearTimeout(tt);
  tt = setTimeout(() => t.className = "toast", 2800);
}
function sure(b, fn) {
  if (b.dataset.arm) {
    fn();
    return;
  }
  b.dataset.arm = 1;
  const o = b.textContent;
  b.textContent = "Tap to confirm";
  setTimeout(() => {
    delete b.dataset.arm;
    b.textContent = o;
  }, 2500);
}
function ask({ title, body, ok = "Confirm", danger }) {
  return new Promise((res) => {
    const d = $("#cf"), y = $("#cfy"), n = $("#cfn");
    let v = false;
    $("#cft").textContent = title;
    $("#cfb").innerHTML = body;
    y.textContent = ok;
    y.className = "b " + (danger ? "d" : "p");
    const yes = () => {
      v = true;
      d.close();
    }, no = () => d.close(), done = () => {
      y.removeEventListener("click", yes);
      n.removeEventListener("click", no);
      d.removeEventListener("close", done);
      res(v);
    };
    y.addEventListener("click", yes);
    n.addEventListener("click", no);
    d.addEventListener("close", done);
    d.showModal();
    n.focus();
  });
}
