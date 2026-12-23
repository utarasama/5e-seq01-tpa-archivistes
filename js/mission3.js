/* Mission 3, Regrouper : former les lignées, puis répondre à 3 questions. */
// Mission 3 : les questions posées quand les deux lignées sont formées.
const QUESTIONS_LIGNEES = [
  { id: "l-intrus", titre: "Quelle console récente utilise encore une cartouche ?", bonne: "switch",
    choix: [["xbox360", "Xbox 360"], ["switch", "Switch"], ["gameboy", "Game Boy"]],
    aide: "Regardez la lignée à cartouche : quelle console a la date la plus récente ?" },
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
