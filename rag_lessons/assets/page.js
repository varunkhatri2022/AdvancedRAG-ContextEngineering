// Tabs shared by every page. Open a tab directly with a link like page.html#t2
function showTab(id) {
  const target = document.getElementById(id);
  if (!target || !target.classList.contains("tab")) return;
  for (const x of document.querySelectorAll(".tabs button")) {
    x.classList.toggle("on", x.dataset.tab === id);
  }
  for (const x of document.querySelectorAll(".tab")) {
    x.classList.toggle("on", x.id === id);
  }
}
for (const b of document.querySelectorAll(".tabs button")) {
  b.onclick = function () {
    showTab(b.dataset.tab);
    history.replaceState(null, "", "#" + b.dataset.tab);
  };
}
if (location.hash) showTab(location.hash.slice(1));

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
