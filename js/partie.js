/* La partie en cours, et les questions qu'on peut lui poser.
   Elle est gardée sur le poste pour « Continuer », pendant 2 heures au plus.
   « Jouer » repart de zéro ; finir le TP efface la partie. Aucun nom n'est demandé. */
const CLE = "archivistes-partie-4", DUREE = 2 * 60 * 60 * 1000;
const neuve = () => ({ mission: 0, essais: {}, places: { 1: [], 2: [], 4: [] }, ouverte: null, relire: {}, atelier: null, quiz: null, tour: 0, date: Date.now() });
let partie = neuve();
let ecran = "menu";      // menu, jeu, fin ou bonus
let message = null;      // { type: "erreur" ou "juste", texte, ligne }
let choisie = null;      // carte prise au clic, en attente d'une case
let attente = null;      // question réussie, montrée en vert un instant avant la suite
let nouvelle = null;     // carte ou fiche qui vient d'être réussie : elle s'anime une fois
let minuteur = 0;

function sauvegarde() {
  try {
    const p = JSON.parse(localStorage.getItem(CLE));
    return p && Date.now() - p.date < DUREE ? p : null;
  } catch { return null; }
}
function garder() {
  partie.date = Date.now();
  try { localStorage.setItem(CLE, JSON.stringify(partie)); } catch { /* stockage bloqué : le TP marche, sans « Continuer » */ }
}
function oublier() { try { localStorage.removeItem(CLE); } catch { /* idem */ } }

const essais = id => partie.essais[id] || [];
const trouve = (id, bonne) => essais(id).includes(bonne);
const complete = c => trouve(c.id + "-annee", c.annee) && trouve(c.id + "-support", c.support);
const placees = m => partie.places[m];
const reussie = q => trouve(q.id, q.bonne);
const suivante = liste => liste.find(q => !reussie(q) || q.id === attente);
const nbTrouves = liste => liste.filter(reussie).length;

// Part de la mission déjà faite, de 0 à 1 : c'est elle qui fait avancer le héros.
function avancement() {
  if (partie.mission === 0) return CONSOLES.filter(complete).length / 8;
  if (partie.mission === 1) return placees(1).length / 8;
  if (partie.mission === 2) return (placees(2).length + nbTrouves(QUESTIONS_LIGNEES)) / (8 + QUESTIONS_LIGNEES.length);
  if (partie.mission === 3) return partie.atelier ? partie.atelier.faits / partie.atelier.ordre.length : 0;
  return placees(4).length / MOTS.length;
}

// Une copie de la liste, dans un ordre tiré au hasard.
function melanger(liste) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

function juger(id, valeur, bonne, aide, ligne) {
  partie.essais[id] = [...essais(id), valeur];
  message = valeur === bonne ? null : { type: "erreur", texte: aide, ligne };
  return valeur === bonne;
}

function verifierFin() { if (ecran === "jeu" && avancement() === 1) plusTard(1100, popupReussite); }
function missionSuivante() {
  if (partie.mission === MISSIONS.length - 1) { oublier(); aller("fin"); return; }
  partie.mission++;
  aller("jeu");
  popupMission();
}
