/* Boot */

route();
$("#rdlg").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.tagName === "INPUT") {
    e.preventDefault();
    ACT.addRec();
  }
});
