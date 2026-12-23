/* Mission 1, Enquêter : ouvrir les fiches, trouver l'année et le support. */
const questionAnnee = c => ({ id: c.id + "-annee", titre: "Année de la première sortie", bonne: c.annee });
const questionSupport = c => ({ id: c.id + "-support", titre: "Support du jeu", bonne: c.support });

function mission1() {
  const c = PAR_ID[partie.ouverte], archivees = CONSOLES.filter(complete).length;
  const etageres = CONSOLES.map(x => {
    const ok = complete(x);
    return `<button class="case ${ok ? "archivee" : ""} ${nouvelle === x.id ? "bravo" : ""}" data-ouvrir="${x.id}" aria-pressed="${x === c}"><span class="photo">${image(x)}</span>${ok ? `<span class="tampon">Archivée&nbsp;!</span>` : ""}
      <span class="planche"><span>${x.nom}</span>${ok ? `<span class="bilan">${x.annee} ${dessin(x.support)}</span>` : `<span class="inconnu">à enquêter</span>`}</span></button>`;
  }).join("");
  return `<div class="duo"><section class="meuble ${c ? "" : "invite"}" aria-label="Les étagères des archives">${etageres}</section>
    <section class="fiche" id="fiche" aria-label="La fiche ouverte">${c ? ficheOuverte(c, `${archivees}/8`) : `${consigne("Choisissez une console.", "main", { compteur: "0/8" })}
      <div class="accueil"><span class="doigt">${dessin("main")}</span><h2>Cliquez sur une console pour ouvrir sa fiche.</h2><p>Commencez par celle que vous voulez.</p></div>`}</section></div>`;
}
function ficheOuverte(c, compteur) {
  const annee = questionAnnee(c), support = questionSupport(c), aRelire = partie.relire[c.id];
  return `${consigne(complete(c) ? "Cette fiche est archivée. Choisissez une autre console." : reussie(annee) ? "Cherchez le support du jeu : cartouche ou disque ?" : "Cherchez l’année de la première sortie.", complete(c) ? "oui" : "loupe", { compteur })}
    <div class="haut"><div class="portrait">${image(c)}${complete(c) ? `<span class="tampon ${nouvelle === c.id ? "pose" : ""}">Archivée&nbsp;!</span>` : ""}</div><div><h2>${c.nom}</h2>${donneesFiche(c, Boolean(aRelire))}</div></div>
    <div class="questions">
      ${question(annee, c.choix.map(a => [a, a]), 1, aRelire === "annee")}
      ${question(support, Object.keys(SUPPORTS).map(s => [s, SUPPORTS[s], s]), 2, aRelire === "support")}
    </div>`;
}

// Mission 1. Après une erreur, la question est bloquée tant que l'élève n'a pas montré la bonne ligne de la fiche.
function repondreFiche(id, texte) {
  const c = PAR_ID[partie.ouverte], cle = id.endsWith("-annee") ? "annee" : "support";
  if (juger(id, cle === "annee" ? Number(texte) : texte, c[cle], "Cliquez sur la ligne qui donne la réponse.")) {
    if (complete(c)) { archiver(c); return; }
    message = { type: "juste", texte: `Bravo ! ${cle === "annee" ? "Cherchez maintenant le support du jeu." : "Cherchez maintenant l’année de la première sortie."}` };
  } else partie.relire[c.id] = cle;
  afficher();
}
function montrerLigne(cle) {
  const c = PAR_ID[partie.ouverte], attendue = partie.relire[c.id];
  if (!attendue) return;
  if (cle === attendue) {
    delete partie.relire[c.id];
    message = { type: "juste", texte: "C’est la bonne ligne ! Relisez-la, puis répondez.", ligne: cle };
  } else message = { type: "erreur", texte: `Pas celle-ci. Cliquez sur la ligne « ${LIGNES.find(l => l[0] === attendue)[1]} ».` };
  afficher();
}
function archiver(c) {
  partie.tour++;
  nouvelle = c.id;
  const fini = CONSOLES.every(complete);
  message = { type: "juste", texte: fini ? "Bravo, les 8 consoles sont archivées !" : `Bravo ! Élève ${partie.tour % 2 + 1}, choisissez une autre console.` };
  afficher();
  verifierFin();
}
function montrerFiche() { if (matchMedia("(max-width: 899px)").matches) $("fiche").scrollIntoView({ block: "start" }); }
