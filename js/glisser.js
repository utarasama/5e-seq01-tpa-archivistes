/* ================= Glisser-déposer (souris, doigt), ou clic sur la carte puis sur la case ================= */
let prise = null, ignorerClic = false;
const depotSous = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest("[data-depot]"); };
document.addEventListener("pointerdown", e => {
  const carte = e.target.closest("[data-carte]");
  if (carte && e.button === 0) prise = { carte, x: e.clientX, y: e.clientY, fantome: null };
});
document.addEventListener("pointermove", e => {
  if (!prise) return;
  if (!prise.fantome) {
    if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 6) return;
    const r = prise.carte.getBoundingClientRect(), f = prise.carte.cloneNode(true);
    f.className = "carte mobile fantome";
    f.removeAttribute("data-carte");
    f.style.width = r.width + "px"; f.style.height = r.height + "px";
    prise.dx = prise.x - r.left; prise.dy = prise.y - r.top;
    prise.carte.classList.add("partie");
    document.body.append(f);
    prise.fantome = f;
  }
  prise.fantome.style.transform = `translate(${e.clientX - prise.dx}px, ${e.clientY - prise.dy}px) rotate(-3deg)`;
  const cible = depotSous(e);
  document.querySelectorAll(".survol").forEach(x => x !== cible && x.classList.remove("survol"));
  if (cible) cible.classList.add("survol");
});
function lacher(e) {
  if (!prise) return;
  const { carte, fantome } = prise;
  prise = null;
  if (!fantome) return;
  fantome.remove();
  carte.classList.remove("partie");
  document.querySelectorAll(".survol").forEach(x => x.classList.remove("survol"));
  ignorerClic = true; setTimeout(() => { ignorerClic = false; }, 0);
  const cible = e.type === "pointerup" && depotSous(e);
  if (cible) deposer(carte.dataset.carte, cible.dataset.depot);
}
document.addEventListener("pointerup", lacher);
document.addEventListener("pointercancel", lacher);
