/* Mission 3, Regrouper : former les lignées, puis répondre à 6 questions. */
// Mission 3 : les questions posées quand les deux lignées sont formées.
// Elles parlent toutes des 8 consoles du TP : d'autres consoles à cartouche existent (la Nintendo DS, par exemple).
const QUESTIONS_LIGNEES = [
  { id: "l-domine", titre: "Dans vos archives, quelle lignée domine de 1998 à 2005 ?", bonne: "disque",
    choix: [["cartouche", "La cartouche"], ["disque", "Le disque"], ["egalite", "Aucune des deux"]],
    aide: "Lisez les dates : comptez les consoles de 1998 à 2005 dans chaque lignée." },
  { id: "l-toujours", titre: "Une console plus récente a-t-elle toujours un disque ?", bonne: "non",
    choix: [["oui", "Oui, toujours"], ["non", "Non, pas toujours"], ["jamais", "Non, jamais"]],
    aide: "Cherchez la console la plus récente de vos archives. Dans quelle lignée est-elle ?" },
  { id: "l-intrus", titre: "Quelle console récente utilise encore une cartouche ?", bonne: "switch",
    choix: [["xbox360", "Xbox 360"], ["switch", "Switch"], ["gameboy", "Game Boy"]],
    aide: "Regardez la lignée à cartouche : quelle console a la date la plus récente ?" },
  { id: "l-ecart", titre: "La Mega Drive et la Switch ont 29 ans d’écart. Qu’est-ce que cela montre ?", bonne: "sert",
    choix: [["disparu", "La cartouche a disparu"], ["sert", "La cartouche sert encore"], ["disque", "Le disque a tout remplacé"]],
    aide: "La Mega Drive et la Switch sont dans la même lignée. Laquelle ?" },
  { id: "l-fonction", titre: "Cartouche et disque ont la même fonction. Laquelle ?", bonne: "stocker",
    choix: [["image", "Afficher l’image"], ["stocker", "Stocker le jeu"], ["commander", "Commander le héros"]],
    aide: "Pensez à ce qu’on met dans la console avant de jouer." },
  { id: "l-principe", titre: "Qu’est-ce qui change d’une lignée à l’autre ?", bonne: "principe",
    choix: [["principe", "La façon de stocker le jeu"], ["but", "On ne joue plus"], ["fabricant", "Le pays de fabrication"]],
    aide: "Une cartouche contient une puce mémoire. Un disque est lu par un laser." },
];

const LIGNEES = { cartouche: "une puce mémoire", disque: "lu par un laser" };

function mission3() {
  const tout = placees(2).length === 8, q = suivante(QUESTIONS_LIGNEES);
  const boites = Object.keys(SUPPORTS).map(s => `<div class="lignee depot-large" data-depot="${s}" ${tout ? "" : 'role="button" tabindex="0"'} aria-label="Lignée à ${s}">
    <h3>${picto(s, "dessin")}<span>Lignée à ${s} <small>${LIGNEES[s]}</small></span></h3>
    <div class="cases">${PAR_DATE.filter(c => c.support === s && placees(2).includes(c.id)).map(carteFixe).join("")}</div></div>`).join("");
  const haut = !tout ? reserve(2) : q ? question(q, q.choix, QUESTIONS_LIGNEES.indexOf(q) + 1) : "";
  return `<section class="fiche plein">${consigne(tout ? "Observez les deux lignées, puis répondez." : "Cartouche ou disque ? Glissez chaque console dans sa lignée.", tout ? "loupe" : "main", { compteur: tout ? "" : `${placees(2).length}/8` })}
    ${haut}<div class="lignees">${boites}</div></section>`;
}

/* ---------- Répondre à une question : missions 1 et 3, consoles mystères du bonus ---------- */
// Une bonne réponse reste verte un instant, puis la suite arrive toute seule.
function gagner(q) {
  attente = q.id;
  message = { type: "juste", texte: "Bravo !" };
  afficher();
  plusTard(1100, () => {
    attente = message = null;
    partie.tour++;
    if (ecran === "bonus") {
      const m = MYSTERES.find(x => x.questions.includes(q));
      if (nbTrouves(m.questions) === 4) { attente = q.id; popupMystereTrouve(m); return; }
      afficher();
      return;
    }
    if (avancement() === 1) popupReussite(); else afficher();
  });
}
function repondre(id, texte) {
  if (attente) return;
  if (ecran === "jeu" && partie.mission === 0) { repondreFiche(id, texte); return; }
  const q = [...QUESTIONS_LIGNEES, ...MYSTERES.flatMap(m => m.questions)].find(x => x.id === id);
  if (juger(id, typeof q.bonne === "number" ? Number(texte) : texte, q.bonne, q.aide)) gagner(q);
  else afficher();
}
