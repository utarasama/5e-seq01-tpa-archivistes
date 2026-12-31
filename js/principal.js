/* Les clics et le démarrage. */
document.addEventListener("click", e => {
  if (ignorerClic) return;
  const b = e.target.closest("button, [data-depot], [data-ligne]");
  if (!b) return;
  const d = b.dataset;
  const place = choisie && e.target.closest("[data-depot]");
  if (place) deposer(choisie, place.dataset.depot);
  else if ("fermer" in d) fermerPopup();
  else if ("jouer" in d) { oublier(); partie = neuve(); popupBut("C’est parti !", () => { aller("jeu"); popupMission(); }); }
  else if ("continuer" in d) {
    partie = sauvegarde() || neuve();
    aller("jeu");
    if (avancement() === 1) popupReussite(); else popupMission(false);
  }
  else if ("aideGenerale" in d) popupBut("J’ai compris", null);
  else if ("aide" in d) popupMission(false);
  else if ("menu" in d) aller("menu");
  else if ("bonus" in d) entrerBonus();
  else if ("fin" in d) aller("fin");
  else if (d.ouvrir) { if (partie.ouverte && CONSOLES.every(complete)) return; partie.ouverte = d.ouvrir; message = null; afficher(); montrerFiche(); }
  else if (d.ligne) { if (ecran === "bonus") prouver(d.ligne); else montrerLigne(d.ligne); }
  else if (d.choisir) choisirReponse(d.choisir);
  else if (d.ouvrirPreuve) ouvrirPreuve(d.ouvrirPreuve);
  else if (d.repondre) repondre(d.repondre, d.valeur);
  else if (d.carte && ecran === "jeu" && partie.mission === 3) monter(d.carte);
  else if (d.carte) { choisie = choisie === d.carte ? null : d.carte; message = null; afficher(); }
  else if (d.fiche) { message = null; popupFiche(PAR_ID[d.fiche]); }
  else if (b.classList.contains("trou")) deposer(null, d.depot);
  else if (d.depot === "manette") { if (atelier.etat === "montage") { message = { type: "erreur", texte: "Cliquez d’abord sur une pièce : elle se monte dans la manette." }; afficher(); } }
  else if (d.depot && !(partie.mission === 2 && placees(2).length === 8)) { message = { type: "erreur", texte: partie.mission === 4 ? "Cliquez d’abord sur un mot, puis sur sa carte." : "Cliquez d’abord sur une console, puis sur sa place." }; afficher(); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("div[data-depot], div[data-ligne]")) e.target.click();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("popup").open) { e.preventDefault(); fermerPopup(); } });
$("popup").addEventListener("cancel", e => { e.preventDefault(); fermerPopup(); });

/* Raccourci du professeur : #mission-3 à la fin de l'adresse ouvre directement la mission 3 (ou #fin). */
function raccourci() {
  const m = /^#mission-([1-5])$/.exec(location.hash);
  if (location.hash !== "#fin" && !m) return false;
  partie = neuve();
  if (!m) { aller("fin"); return true; }
  partie.mission = Number(m[1]) - 1;
  aller("jeu");
  popupMission();
  return true;
}
$("heros").innerHTML = dessin("heros") + dessin("pas1") + dessin("pas2");
$("drapeau").innerHTML = dessin("drapeau");
addEventListener("hashchange", raccourci);
if (!raccourci()) afficher();
