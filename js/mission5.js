/* Mission 5, Retenir : placer les 4 mots-clés sur leur définition. L'écran de fin réaffiche les cartes complètes.
   Les définitions sont celles des fiches élèves 1 et 2.
   lien : ajouté quand le mot est placé, car il cite un autre mot-clé et tromperait l'élève avant. */
const photos = ids => ids.map(id => `<span class="photo">${image(PAR_ID[id])}</span>`).join("");
const MOTS = [
  { id: "famille", mot: "Famille", definition: "Des objets qui servent à la même chose.", exemple: "Toutes les consoles servent à jouer.", lien: "Même fonction d’usage.",
    dessins: () => photos(["megadrive", "gameboy", "gamecube", "switch"]),
    aide: "« Famille » : cherchez la carte qui parle de toutes les consoles ensemble." },
  { id: "lignee", mot: "Lignée", definition: "Des objets d’une famille qui marchent de la même façon.", exemple: "Les consoles à cartouche, les consoles à disque.", lien: "Même principe technique.",
    dessins: () => `<span class="groupe">${dessin("cartouche")}${photos(["megadrive", "switch"])}</span><span class="groupe">${dessin("disque")}${photos(["ps2", "gamecube"])}</span>`,
    aide: "« Lignée » : cherchez la carte où les consoles sont séparées en deux groupes." },
  { id: "fonction", mot: "Fonction technique", definition: "Ce que l’objet doit faire.", exemple: "Stocker le jeu, détecter l’action du joueur.",
    dessins: () => dessin("cartouche") + dessin("disque"),
    aide: "« Fonction technique » : cherchez la carte qui dit quoi faire, pas comment." },
  { id: "principe", mot: "Principe technique", definition: "Comment il le fait.", exemple: "Avec une puce mémoire ou avec un laser.",
    dessins: () => dessin("puce") + dessin("laser"),
    aide: "« Principe technique » : cherchez la carte qui répond à la question « comment ? »." },
];
const ORDRE_ETIQUETTES = ["principe", "famille", "fonction", "lignee"];

// Une carte à retenir. Sans son mot, elle attend l'étiquette.
function carteMot(m, complete) {
  return `<div data-cle="mot-${m.id}" class="memo ${complete ? "complete" : ""} ${nouvelle === m.id ? "neuve" : ""}" ${complete ? "" : `data-depot="${m.id}" role="button" tabindex="0" aria-label="Carte sans mot : ${m.definition}"`}>
    <h3>${complete ? m.mot : "?"}</h3><div class="illustration">${m.dessins()}</div>
    <div class="sens-mot"><p class="definition">${m.definition}</p><p class="exemple">${m.exemple}</p>${complete && m.lien ? `<p class="lien-mot">${m.lien}</p>` : ""}</div></div>`;
}

function mission5() {
  const places = placees(4);
  const etiquettes = ORDRE_ETIQUETTES.map(id => MOTS.find(m => m.id === id)).map(m => places.includes(m.id) ? `<span data-cle="place-${m.id}"></span>`
    : `<button data-cle="mobile-${m.id}" class="carte mobile mot" data-carte="${m.id}" aria-pressed="${choisie === m.id}">${m.mot}</button>`).join("");
  return `<section class="fiche plein">${consigne("Lisez les cartes, puis glissez chaque mot sur la bonne carte.", "main", { compteur: `${places.length}/${MOTS.length}` })}
    <div class="etiquettes">${etiquettes}</div><div class="memos">${MOTS.map(m => carteMot(m, places.includes(m.id))).join("")}</div></section>`;
}

function deposerMot(id, depot) {
  if (id !== depot) message = { type: "erreur", texte: MOTS.find(m => m.id === id).aide };
  else {
    placees(4).push(id);
    nouvelle = id;
    const echange = placees(4).length === MOTS.length / 2;
    if (echange) partie.tour++;
    message = { type: "juste", texte: echange ? `Bravo ! Élève ${partie.tour % 2 + 1}, prenez la souris.` : "Bravo !" };
  }
  afficher();
  verifierFin();
}
