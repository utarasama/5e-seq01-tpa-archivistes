/* Le menu principal et l'écran de fin. */
const decor = () => `<div class="decor" aria-hidden="true">${picto("nuage", "nuage n1")}${picto("nuage", "nuage n2")}${picto("nuage", "nuage n3")}
  ${picto("arbre", "arbre a1")}${picto("arbre", "arbre a2")}${picto("drapeau", "mat")}<span class="coureur"><span class="jambes">${dessin("pas1")}${dessin("pas2")}</span>${picto("victoire", "arrive")}</span></div>`;

function menu() {
  const p = sauvegarde();
  const heure = p && new Date(p.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `<div class="menu">${decor()}<div class="enseigne"><p class="niveau">Quête secondaire A</p><h1>Les archivistes<br>du jeu vidéo</h1></div>
    <nav><button class="gros" id="jouer" data-jouer>Jouer</button>
      ${p ? `<button class="moyen" data-continuer>Continuer la mission ${p.mission + 1} <small>(partie de ${heure})</small></button>` : ""}
      <button class="moyen" data-aide-generale>Comment jouer ?</button></nav></div>`;
}

function lignesFinales() {
  const toutes = [...PAR_DATE, ...MYSTERES.filter(m => nbTrouves(m.questions) === 4)].sort((a, b) => a.annee - b.annee);
  return `<div class="grille-finale" style="--n:${toutes.length}">` + Object.keys(SUPPORTS).map((s, l) => `<div class="etiquette" style="grid-row:${l + 1}">${dessin(s)}<span>Lignée à ${s}</span></div>` +
    toutes.map((c, i) => c.support === s ? `<div style="grid-row:${l + 1};grid-column:${i + 2}">${carteFixe(c)}</div>` : "").join("")).join("") + `</div>`;
}

function fin() {
  const gagne = bonusReussi();
  return `<div class="fin">
    <div class="annonce"><canvas id="pluie" class="paillettes" aria-hidden="true"></canvas>${picto("victoire", "champion")}<div><h1>TP terminé !</h1><p>${gagne ? "Et la mission spéciale aussi !" : "Levez la main : le professeur vient voir votre écran."}</p></div>${picto("victoire", "champion")}</div>
    <section class="resultat">${lignesFinales()}
      <div class="memos">${MOTS.map(m => carteMot(m, true)).join("")}</div>
      <div class="suite">${gagne ? "" : `<button class="action jaune" data-bonus>Lancer la mission spéciale</button>`}<button class="discret" data-menu>Retourner au menu</button></div>
    </section></div>`;
}
