/* Mission 2, Classer : ranger les 8 consoles sur la frise.
   Ce fichier contient aussi la réserve de cartes et le dépôt, partagés avec la mission 3. */
// Mission 2 : les périodes de la frise.
const PERIODES = [[1980, 1989], [1990, 1999], [2000, 2009], [2010, 2019]];

const TOURS = 4; // la souris change de main toutes les 4 cartes
const reserve = m => `<div class="reserve">${CONSOLES.map(c => placees(m).includes(c.id) ? "<span></span>" : carteMobile(c.id, c.nom, c.annee)).join("")}</div>`;

function mission2() {
  const frise = PERIODES.map(([debut, fin]) => {
    const dedans = PAR_DATE.filter(c => c.annee >= debut && c.annee <= fin);
    return `<div class="periode" style="--n:${dedans.length}"><div class="cases">` + dedans.map(c => placees(1).includes(c.id) ? carteFixe(c)
      : `<button class="depot" data-depot="${c.id}" aria-label="Case vide, de ${debut} à ${fin}"></button>`).join("") + `</div><p>${debut} à ${fin}</p></div>`;
  }).join("");
  return `<section class="fiche plein">${consigne("Glissez chaque console dans sa case, de la plus ancienne à la plus récente.", "main", { compteur: `${placees(1).length}/8` })}
    ${reserve(1)}<div class="frise">${frise}</div><p class="sens"><span>la plus ancienne</span><span>la plus récente</span></p></section>`;
}

function deposer(carte, depot) {
  choisie = null;
  const mystere = ecran === "bonus" ? mystereEnCours() : partie.mission === 3 ? MYSTERES[0] : null;
  if (mystere) { repondre(mystere.id + "-place", depot); return; }
  if (partie.mission === 4) { deposerMot(carte, depot); return; }
  const c = PAR_ID[carte], m = partie.mission;
  let juste, aide;
  if (m === 1) {
    const cible = PAR_ID[depot], periode = a => PERIODES.find(([d, f]) => a >= d && a <= f);
    const [d, f] = periode(c.annee);
    juste = c === cible;
    aide = periode(cible.annee)[0] === d ? `C’est la bonne période ! Mais la plus ancienne va à gauche.` : `${c.nom} : ${c.annee}. Cherchez la période de ${d} à ${f}.`;
  } else {
    juste = c.support === depot;
    aide = `${c.nom} : « ${c.jeu} » Cartouche ou disque ?`;
  }
  if (juste) {
    placees(m).push(c.id);
    nouvelle = c.id;
    const echange = placees(m).length % TOURS === 0;
    if (echange) partie.tour++;
    message = { type: "juste", texte: echange ? `Bravo ! Élève ${partie.tour % 2 + 1}, prenez la souris.` : "Bravo !" };
  } else message = { type: "erreur", texte: aide };
  afficher();
  if (m === 2 && placees(2).length === 8) plusTard(1100, () => { message = null; afficher(); });
  else verifierFin();
}
