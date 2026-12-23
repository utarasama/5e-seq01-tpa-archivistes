/* Page d'essai de la mission « Restaurer », à part du TP. Sera supprimée quand la mission sera dans le TP. */
const TOUTES = ["pont", "dragon", "chauves"];
afficher = function () {
  mettreAJour($("scene"), missionRestaurer());
  mettreAJour($("missions"), TOUTES.map((id, i) => `<li ${atelier.ordre[atelier.rang] === id ? 'aria-current="step"' : ""}><button data-scene="${i}">${i + 1}. ${SCENES[id].titre}</button></li>`).join(""));
  nouvelle = null;
}
function deposer(carte) { monter(carte); }
const popupRestaurer = depart => tuto("Mission 4 : Restaurer", RESTAURER.but, RESTAURER.etapes, EXEMPLES.length - 1, depart ? "Commencer" : "Reprendre");
function popupRestaurees() {
  feter(`<h2>Mission réussie !</h2><p class="intro">Les 3 manettes sont restaurées et archivées. Même fonction : détecter l’action du joueur. Le principe technique change.</p>
    <ol class="bilan-pieces">${TOUTES.map(id => { const s = SCENES[id]; return `<li><img src="images/manette-${s.manette}.svg" alt=""><b>${s.nomManette}</b><span>${PIECES[s.bonne].nom}</span></li>`; }).join("")}</ol>${valider("Rejouer")}`,
  () => { commencerAtelier(TOUTES); afficher(); popupRestaurer(true); });
}
document.addEventListener("click", e => {
  if (ignorerClic) return;
  const b = e.target.closest("button");
  if (!b) return;
  if ("fermer" in b.dataset) fermerPopup();
  else if ("aide" in b.dataset) popupRestaurer(false);
  else if (b.dataset.carte) monter(b.dataset.carte);
  else if (b.dataset.scene) { clearTimeout(minuteur); message = null; atelier.rang = Number(b.dataset.scene); preparerManette(); afficher(); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("popup").open) { e.preventDefault(); fermerPopup(); } });
$("popup").addEventListener("cancel", e => { e.preventDefault(); fermerPopup(); });
$("picto-mission").innerHTML = dessin("restaurer");
commencerAtelier(TOUTES);
afficher();
popupRestaurer(true);
