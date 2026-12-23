/* Le bonus : un vrai ou faux avec preuves et trois cœurs, puis trois autres consoles mystères. */
const TUTO_BONUS = [
  { surtitre: "Bonus, défi 1 sur 2", but: "Vrai ou faux ? Prouvez-le !",
    etapes: [["oui", "Lisez la phrase, puis choisissez « Vrai » ou « Faux »."], ["main", "Ouvrez la bonne fiche et cliquez sur la ligne qui le prouve."], ["coeur", "Une erreur coûte un cœur. Lire une fiche ne coûte rien."]] },
  { surtitre: "Bonus, défi 2 sur 2", but: "Trois autres consoles mystères !",
    etapes: [["fiche", "Lisez l’indice."], ["oui", "Répondez pour débloquer l’indice suivant."], ["mystere", "Au bout de 4 indices, la console est dévoilée."]] },
];
const VRAI_FAUX = [["vrai", "Vrai"], ["faux", "Faux"]];
const COEURS = 3, PHRASES_PAR_PARTIE = 6;
const mysteresBonus = MYSTERES.slice(1);
const mystereEnCours = () => mysteresBonus.find(m => suivante(m.questions));
const quizReussi = () => Boolean(partie.quiz && partie.quiz.gagne);
const bonusReussi = () => quizReussi() && mysteresBonus.every(m => m.questions.every(reussie));

/* ---------- Le tirage ---------- */
function melanger(liste) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
// Partage tout le stock en paquets de 6 : autant de vraies que de fausses, dans un ordre mélangé.
// Aucune phrase ne revient donc avant que le stock soit épuisé.
function distribuer() {
  const moitie = PHRASES_PAR_PARTIE / 2;
  const vraies = melanger(PHRASES.filter(p => p.bonne === "vrai")), fausses = melanger(PHRASES.filter(p => p.bonne === "faux"));
  const paquets = [];
  while (vraies.length >= moitie && fausses.length >= moitie)
    paquets.push(melanger([...vraies.splice(0, moitie), ...fausses.splice(0, moitie)]).map(p => p.id));
  return paquets;
}
function nouveauTirage() {
  const z = partie.quiz || (partie.quiz = { paquets: [], gagne: false });
  if (!z.paquets.length) z.paquets = distribuer();
  z.tirage = z.paquets.pop();
  z.rang = 0;
  z.coeurs = COEURS;
  nouvellePhrase();
}
function nouvellePhrase() { Object.assign(partie.quiz, { choix: null, juge: null, fiche: null, trouvees: [], ratees: [] }); }
const phraseEnCours = () => PHRASES.find(p => p.id === partie.quiz.tirage[partie.quiz.rang]);

/* ---------- Les preuves ---------- */
const lignesAcceptees = preuve => [].concat(preuve);
const prouvee = preuve => lignesAcceptees(preuve).some(l => partie.quiz.trouvees.includes(l));
const nbPreuves = p => p.preuves.filter(prouvee).length;

let coeurPerdu = false; // vrai le temps d'un affichage : le cœur perdu clignote
function perdreCoeur(texte) {
  partie.quiz.coeurs--;
  coeurPerdu = true;
  message = { type: "erreur", texte };
  if (partie.quiz.coeurs === 0) attente = "plus-de-coeurs"; // plus aucun clic ne compte
  afficher();
  coeurPerdu = false;
  if (partie.quiz.coeurs === 0) plusTard(1500, popupPlusDeCoeurs);
}
// Tant que la preuve n'est pas donnée, changer d'avis est gratuit et rien n'indique si la réponse est juste.
function choisirReponse(valeur) {
  const z = partie.quiz;
  if (attente || z.choix === valeur || z.juge === valeur) return;
  z.choix = valeur;
  message = null;
  if (nbPreuves(phraseEnCours()) === phraseEnCours().preuves.length) verdict(); else afficher();
}
function ouvrirPreuve(id) {
  if (attente) return;
  partie.quiz.fiche = id;
  message = null;
  afficher();
}
function prouver(ligne) {
  const z = partie.quiz, p = phraseEnCours(), cle = `${z.fiche}-${ligne}`;
  if (attente || z.trouvees.includes(cle) || z.ratees.includes(cle)) return;
  if (!z.choix) { message = { type: "info", texte: "Choisissez d’abord « Vrai » ou « Faux »." }; afficher(); return; }
  const preuve = p.preuves.find(x => lignesAcceptees(x).includes(cle));
  if (!preuve) {
    z.ratees.push(cle);
    perdreCoeur(z.choix === p.bonne ? "Cette ligne ne le prouve pas, cherchez encore." : `Pas tout à fait. Indice : ${p.aide}`);
    return;
  }
  if (prouvee(preuve)) return;
  z.trouvees.push(cle);
  const n = nbPreuves(p);
  if (n === p.preuves.length) { verdict(); return; }
  message = { type: "info", texte: `Preuve ${n} sur ${p.preuves.length}. Cherchez la suivante.` };
  afficher();
}
function verdict() {
  const z = partie.quiz, p = phraseEnCours();
  z.juge = z.choix;
  if (z.choix !== p.bonne) {
    z.choix = null;
    perdreCoeur(p.preuves.length > 1 ? "Ce sont les bonnes lignes, mais relisez-les bien." : "C’est la bonne ligne, mais relisez-la bien.");
    return;
  }
  attente = p.id;
  message = { type: "juste", texte: "Bravo !" };
  afficher();
  plusTard(1500, () => {
    attente = message = null;
    phraseSuivante();
    if (z.gagne) popupQuizReussi(); else afficher();
  });
}
function phraseSuivante() {
  const z = partie.quiz;
  partie.tour++;
  if (z.rang === PHRASES_PAR_PARTIE - 1) { z.gagne = true; return; }
  z.rang++;
  nouvellePhrase();
}

/* ---------- Affichage ---------- */
const coeurs = () => `<span class="coeurs" role="img" aria-label="${partie.quiz.coeurs} cœurs sur ${COEURS}">` + Array.from({ length: COEURS }, (_, i) =>
  picto(i < partie.quiz.coeurs ? "coeur" : "coeurVide", coeurPerdu && i === partie.quiz.coeurs ? "perdu" : "")).join("") + `</span>`;

function quiz() {
  const z = partie.quiz, p = phraseEnCours(), total = p.preuves.length, c = PAR_ID[z.fiche];
  const texte = !z.choix ? (z.juge ? "Changez votre réponse." : "Lisez la phrase, puis choisissez « Vrai » ou « Faux ».")
    : c ? "Cliquez sur la ligne qui le prouve, ou ouvrez une autre fiche." : "Prouvez-le ! Ouvrez la bonne fiche et cliquez sur la ligne qui le montre.";
  const reponses = VRAI_FAUX.map(([valeur, mot]) => {
    const juge = z.juge === valeur, bon = valeur === p.bonne;
    return `<button data-choisir="${valeur}" aria-pressed="${z.choix === valeur}" ${juge ? "disabled" : ""} class="${juge ? (bon ? "bon" : "faux") : ""}"><span class="texte">${mot}</span>${juge ? picto(bon ? "oui" : "non", "marque") : ""}</button>`;
  }).join("");
  const etats = {};
  if (c) for (const [ligne] of LIGNES) etats[ligne] = z.trouvees.includes(`${c.id}-${ligne}`) ? "prouvee" : z.ratees.includes(`${c.id}-${ligne}`) ? "ratee" : "";
  const mini = [...PAR_DATE, MYSTERES[0]].sort((a, b) => a.annee - b.annee).map(x => `<button data-cle="${x.id}" class="carte" data-ouvrir-preuve="${x.id}" aria-pressed="${x === c}" aria-label="${x.nom}, ouvrir la fiche">
    <span class="photo">${image(x)}</span><span class="nom">${x.nom}</span><span class="an">${x.annee}</span></button>`).join("");
  return `<section class="fiche plein">${consigne(texte, "mystere", { compteur: `Phrase ${z.rang + 1} sur ${PHRASES_PAR_PARTIE}`, fin: coeurs() })}
    <div class="quiz ${c ? "avec-fiche" : ""}">
      <fieldset data-cle="${p.id}" class="${attente === p.id ? "gagnee" : ""}"><h3>${p.texte}</h3><div class="choix">${reponses}</div>
        <p class="preuves ${z.choix || nbPreuves(p) ? "" : "cachees"}">Preuve${total > 1 ? "s" : ""} : ${nbPreuves(p)} sur ${total}</p></fieldset>
      ${c ? `<div class="preuve" data-cle="fiche-${c.id}"><div class="entete"><span class="vignette">${image(c)}</span><h2>${c.nom}</h2></div>${donneesFiche(c, true, etats)}</div>` : ""}
    </div>
    <p class="rappel">${c ? "Vous pouvez ouvrir une autre fiche." : "Cliquez sur une console pour ouvrir sa fiche."}</p><div class="mini-frise">${mini}</div></section>`;
}
function bonus() {
  const m = mystereEnCours() || mysteresBonus[mysteresBonus.length - 1];
  return `<div class="bonus">${quizReussi() ? enquete(m, `Console mystère ${mysteresBonus.indexOf(m) + 1} sur 3 : lisez l’indice, puis répondez.`) : quiz()}
    <div class="suite"><button class="discret" data-fin>Retour à l’écran « TP terminé »</button></div></div>`;
}

/* ---------- Fenêtres du bonus ---------- */
function popupBonus(i, action = null) {
  const t = TUTO_BONUS[i];
  tuto(t.surtitre, t.but, t.etapes, i ? 3 : 5, "Commencer", action);
}
function entrerBonus() {
  // L'élève a pu quitter le bonus pendant le « Bravo ! » : sa phrase est déjà gagnée.
  if (partie.quiz && !partie.quiz.gagne && partie.quiz.juge === phraseEnCours().bonne) phraseSuivante();
  popupBonus(quizReussi() ? 1 : 0, () => {
    if (!quizReussi() && !(partie.quiz && partie.quiz.coeurs)) nouveauTirage();
    aller("bonus");
  });
}
function popupPlusDeCoeurs() {
  popup(`<div class="grands-coeurs">${coeurs()}</div><h2>Plus de cœurs ! On retente ?</h2>
    <p class="intro">Vous repartez avec 3 cœurs et 6 nouvelles phrases. Relisez bien les fiches !</p>${valider("Rejouer")}`,
  { action: () => { nouveauTirage(); aller("bonus"); } });
}
function popupQuizReussi() {
  const n = partie.quiz.coeurs;
  feter(`<h2>Vrai ou faux réussi !</h2><div class="grands-coeurs">${coeurs()}</div>
    <p class="intro">${n === COEURS ? "Sans perdre un seul cœur !" : `Il vous reste ${n} cœur${n > 1 ? "s" : ""}.`}</p>${valider("Défi suivant")}`,
  () => { aller("bonus"); popupBonus(1); });
}
function popupMystereTrouve(m) {
  const dernier = bonusReussi();
  feter(`<h2>${dernier ? "Bonus réussi !" : "Console trouvée !"}</h2>${devoilee(m)}${valider(dernier ? "Voir la frise complète" : "Console suivante")}`, () => aller(dernier ? "fin" : "bonus"));
}
