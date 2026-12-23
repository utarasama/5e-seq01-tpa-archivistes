/* Mission « Restaurer » : lire la fiche d'archive, monter la pièce qui manque, faire le geste, regarder le héros.
   Se tromper ne coûte rien : on change de pièce et on recommence. */
const RESTAURER = { nom: "Restaurer", picto: "restaurer", but: "Il manque une pièce dans chaque manette. Retrouvez-la !",
  etapes: [["fiche", "Lisez la fiche : que faisait le héros quand on jouait ?"], ["main", "Montez la pièce qui manque dans la manette."], ["heros", "Faites le geste demandé et regardez le héros."]] };
DESSINS.restaurer = ["..gg......", ".gg....g..", ".gg...gg..", ".gggggggg.", "..ggggggg.", "....kkk...", "...kkk....", "..kkk.....", ".kkk......", ".kk......."];
EXEMPLES.push(`<div class="ex ex7"><span class="ligne">On pousse : le jouet <b>avance</b></span><span class="boite trou-mot"></span><i><span class="rep">Moteur</span>${dessin("main")}</i></div>`);

const COUPS = 5; // nombre d'allers et retours de souris pour « secouer »
// etat : "montage" (choisir une pièce), "geste" (à l'élève d'agir), "scene" (le héros réagit), "rate" ou "reussi"
let atelier = null;
function commencerAtelier(ordre) { atelier = { ordre, rang: 0 }; preparerManette(); }
function preparerManette() { Object.assign(atelier, { etat: "montage", piece: null, ratees: [], depart: 0 }); lacherManette(); }
function lacherManette() { Object.assign(atelier, { angle: 0, ecart: 0, masse: 0, coups: 0, sens: 0, pris: null }); }
const sceneEnCours = () => SCENES[atelier.ordre[atelier.rang]];
const temps = () => performance.now() / 1000;

function monter(piece) {
  if (!["montage", "geste", "rate"].includes(atelier.etat)) return;
  atelier.piece = piece; atelier.etat = "geste"; atelier.depart = 0;
  message = null; choisie = null;
  lacherManette();
  afficher();
}

/* ---------- Le geste ----------
   Le manche suit la souris, mais une butée l'arrête à la bonne force : impossible de pousser trop fort.
   Le geste compte dès que la butée est touchée ; l'élève peut alors lâcher la souris. */
function prendreManette(e) {
  if (!e.target.closest("[data-geste]") || atelier.etat !== "geste") return;
  e.preventDefault();
  atelier.pris = { x: e.clientX, y: e.clientY, dernier: 0, angle: atelier.angle, echelle: $("banc").getBoundingClientRect().height / 580 };
}
function bougerManette(e) {
  const a = atelier, p = a && a.pris;
  if (!p || a.etat !== "geste") return;
  const s = sceneEnCours(), dx = (e.clientX - p.x) / p.echelle;
  if (s.geste === "secouer") {
    // De gauche à droite ou de haut en bas : les deux comptent.
    const dy = (e.clientY - p.y) / p.echelle, position = Math.abs(dx) > Math.abs(dy) ? dx * p.echelle : dy * p.echelle, pas = position - p.dernier;
    a.ecart = Math.max(-40, Math.min(40, position / p.echelle * .6));
    // Un coup = un changement de sens après au moins 14 pixels.
    if (Math.abs(pas) > 14) { const sens = Math.sign(pas); if (sens !== a.sens) { a.sens = sens; a.coups++; } p.dernier = position; }
    else if (Math.sign(pas) === a.sens) p.dernier = position;
    if (a.coups > COUPS) lancerScene();
  } else pousser(Math.atan2(dx, 190) * 180 / Math.PI);
}
function pousser(angle) {
  const limite = sceneEnCours().butee * ANGLE_MAX;
  atelier.angle = Math.max(0, Math.min(limite, angle));
  if (atelier.angle >= limite) lancerScene();
}
function relacher() {
  if (!atelier || !atelier.pris) return;
  atelier.pris = null;
  if (atelier.etat !== "geste") return;
  // Lâché trop tôt : la manette revient au repos et la consigne se précise.
  message = { type: "info", texte: sceneEnCours().geste === "secouer" ? "Gardez le bouton de la souris appuyé et secouez encore." : "Gardez le bouton de la souris appuyé et poussez vers la droite, jusqu’à la butée rouge." };
  lacherManette();
  afficher();
}
// Au clavier : les flèches gauche et droite.
function gesteClavier(e) {
  if (!atelier || atelier.etat !== "geste" || !e.target.closest("[data-geste]") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  const sens = e.key === "ArrowRight" ? 1 : -1;
  if (sceneEnCours().geste !== "secouer") { pousser(atelier.angle + 3 * sens); return; }
  atelier.ecart = 30 * sens;
  if (sens !== atelier.sens) { atelier.sens = sens; if (++atelier.coups > COUPS) lancerScene(); }
}

/* ---------- Ce que la pièce envoie à la console ---------- */
function signalEnvoye(t) {
  const { piece, etat, angle, coups } = atelier, s = sceneEnCours(), agit = etat === "scene" || etat === "reussi" || etat === "rate";
  if (!piece) return 0;
  if (s.geste === "secouer") {
    if (!agit && !coups || etat === "rate") return 0;
    if (piece === "contact") return t % .5 < .25 ? 1 : 0;
    return piece === "resistance" ? .5 + Math.sin(t * 3.2) * .45 : .55 + Math.sin(t * 14) * .4;
  }
  if (!agit && !angle) return 0;
  if (piece === "contact") return angle >= 8 ? 1 : 0;
  return piece === "resistance" ? angle / ANGLE_MAX : .12 + Math.sin(t * 9) * .06; // la main bouge à peine
}

function lancerScene() {
  atelier.etat = "scene"; atelier.depart = temps(); atelier.pris = null;
  message = { type: "info", texte: "Regardez le héros !" };
  afficher();
  plusTard(sceneEnCours().durees[atelier.piece] * 1000, finirScene);
}
function finirScene() {
  const s = sceneEnCours(), { piece } = atelier, juste = piece === s.bonne;
  atelier.etat = juste ? "reussi" : "rate";
  message = { type: juste ? "juste" : "erreur", texte: s.phrases[piece] };
  if (!juste && !atelier.ratees.includes(piece)) atelier.ratees.push(piece);
  nouvelle = juste ? "tampon" : null;
  afficher();
  if (juste) plusTard(5000, manetteSuivante);
}
function manetteSuivante() {
  message = null;
  partie.tour++;
  if (atelier.rang === atelier.ordre.length - 1) { popupRestaurees(); return; }
  atelier.rang++;
  preparerManette();
  afficher();
}

/* ---------- Affichage ---------- */
function missionRestaurer() {
  const s = sceneEnCours(), { etat, piece, ratees, rang, ordre } = atelier, bloque = etat === "scene" || etat === "reussi";
  const texte = etat === "montage" ? "Lisez la fiche, puis montez la pièce qui manque." : etat === "rate" ? "Montez une autre pièce." : s.consigne;
  const pieces = Object.entries(PIECES).map(([id, p]) => {
    const rate = ratees.includes(id), bon = etat === "reussi" && id === piece;
    return `<button data-cle="piece-${id}" class="piece ${rate ? "faux" : ""} ${bon ? "bon" : ""}" data-carte="${id}" aria-pressed="${id === piece}" ${bloque ? "disabled" : ""}>
      <span class="dessin-piece">${p.icone}</span><span><b>${p.nom}</b><small>${p.role}</small></span>${rate || bon ? picto(bon ? "oui" : "non", "marque") : ""}</button>`;
  }).join("");
  return `<section class="fiche plein restaurer">${consigne(texte, etat === "geste" ? "main" : "fiche", { compteur: `Manette ${rang + 1} sur ${ordre.length}` })}
    <div class="atelier"><div class="cote">
      <article class="archive" data-cle="archive-${ordre[rang]}"><span class="exterieur"><img src="images/manette-${s.manette}.svg" alt=""></span>
        <div><h2>${s.nomManette}</h2><p>${s.fiche}</p></div>${etat === "reussi" ? `<span class="tampon ${nouvelle === "tampon" ? "pose" : ""}">Archivée&nbsp;!</span>` : ""}</article>
      <div class="etabli"><div class="banc ${etat}" id="banc" data-cle="banc-${ordre[rang]}-${piece}" data-depot="manette" ${etat === "geste" ? 'data-geste tabindex="0"' : ""} aria-label="La manette ouverte">${manetteOuverte(s.manette, piece, s.butee)}</div>
        <div class="signal"><b>Signal envoyé</b><div class="jauge"><span>1</span><div class="tube"><i id="niveau"></i></div><span>0</span></div><output id="valeur">0</output></div></div>
    </div><div class="cote">
      <div class="televiseur"><canvas id="jeu" width="${LARGEUR}" height="${HAUTEUR}" role="img" aria-label="${s.titre}"></canvas></div>
      <div class="pieces">${pieces}</div></div></div></section>`;
}

/* ---------- L'animation, à 30 images par seconde ---------- */
let avantImage = 0;
function animerAtelier(maintenant) {
  requestAnimationFrame(animerAtelier);
  const toile = $("jeu"), banc = $("banc");
  if (!toile || !atelier || maintenant - avantImage < 31) return;
  avantImage = maintenant;
  const a = atelier, s = sceneEnCours(), t = a.depart ? temps() - a.depart : 0, signal = signalEnvoye(t || temps() % 100);
  // Une fois le geste réussi, la manette continue seule : l'élève peut regarder l'écran.
  const joue = a.depart > 0, secoue = s.geste === "secouer";
  const onde = Math.sin(t * (a.piece === "resistance" ? 3.2 : 4 * Math.PI)) * (joue && secoue ? Math.max(0, Math.min(1, s.durees[a.piece] + 1 - t)) : 0);
  if (joue && secoue) a.ecart = onde * 34;
  a.masse = a.piece !== "capteur" ? 0 : secoue ? a.masse * .4 - a.ecart * .6 : joue || a.pris ? Math.sin(t * 9) * 7 : 0;
  animerManette(banc, a.piece, { angle: secoue ? a.ecart * (a.piece === "contact" ? .5 : .9) : a.angle, ecart: secoue ? a.ecart : 0, masse: a.masse });
  $("niveau").style.transform = `scaleY(${signal.toFixed(2)})`;
  const v = Math.round(signal * 10) / 10, texteV = String(v).replace(".", ",");
  if ($("valeur").textContent !== texteV) $("valeur").textContent = texteV;
  s.dessiner(a.ecran && a.ecran.toile === toile ? a.ecran.e : (a.ecran = { toile, e: ecranPixels(toile) }).e, t, a.piece, joue ? secoue ? signal : signal : 0);
}
document.addEventListener("pointerdown", e => { if (atelier) prendreManette(e); });
document.addEventListener("pointermove", bougerManette);
document.addEventListener("pointerup", relacher);
document.addEventListener("pointercancel", relacher);
document.addEventListener("keydown", gesteClavier);
requestAnimationFrame(animerAtelier);
