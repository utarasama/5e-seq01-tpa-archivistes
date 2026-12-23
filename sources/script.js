const $ = id => document.getElementById(id);
const PAR_ID = Object.fromEntries([...CONSOLES, ...MYSTERES].map(c => [c.id, c]));
const PAR_DATE = [...CONSOLES].sort((a, b) => a.annee - b.annee);
const SUPPORTS = { cartouche: "Cartouche", disque: "Disque" };
const TOURS = 4; // la souris change de main toutes les 4 cartes
const VRAI_FAUX = [["vrai", "Vrai"], ["faux", "Faux"]];
// Les 4 questions d'une console mystère, dans l'ordre des indices.
for (const m of MYSTERES) m.questions = [
  { id: m.id + "-lignee", indice: m.lignee[0], aide: m.lignee[1], titre: "Quelle est sa lignée ?", bonne: m.support,
    choix: [["cartouche", "À cartouche", "cartouche"], ["disque", "À disque", "disque"]] },
  { id: m.id + "-place", indice: m.place[0], aide: m.place[1], titre: "Où va-t-elle sur la frise ?", bonne: PAR_DATE.filter(c => c.annee < m.annee).length },
  { id: m.id + "-date", indice: m.date[0], aide: m.date[1], titre: "En quelle année est-elle sortie ?", bonne: m.annee, choix: m.date[2].map(a => [a, a]) },
  { id: m.id + "-marque", indice: m.marque[0], aide: m.marque[1], titre: "Qui l’a fabriquée ?", bonne: m.marque[2], choix: m.marque[3].map(n => [n, n]) },
];
const LIGNEES = { cartouche: "une puce mémoire", disque: "lu par un laser" };

/* ================= Partie en cours =================
   Gardée sur le poste pour « Continuer », pendant 2 heures au plus.
   « Jouer » repart de zéro ; finir le TP efface la partie. Aucun nom n'est demandé. */
const CLE = "archivistes-partie-2", DUREE = 2 * 60 * 60 * 1000;
const neuve = () => ({ mission: 0, essais: {}, places: { 1: [], 2: [] }, ouverte: null, relire: {}, tour: 0, date: Date.now() });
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
  return nbTrouves(MYSTERES[0].questions) / 4;
}

/* ================= Morceaux d'écran ================= */
const picto = (nom, classe = "") => `<span class="${classe}">${dessin(nom)}</span>`;
const badgeSouris = () => `<span class="souris">${dessin("souris")}Élève ${partie.tour % 2 + 1}</span>`;
const image = (c, cachee) => `<img src="${IMAGES[c.id]}" alt="" draggable="false" ${cachee ? 'class="ombre"' : ""}>`;

function consigne(texte, dessinNom = "loupe", { compteur = "", souris = true } = {}) {
  const m = message;
  return `<div class="consigne ${m ? m.type : ""}" role="status">${dessin(m ? (m.type === "erreur" ? "non" : "oui") : dessinNom)}
    <span>${m ? m.texte : texte}</span>${compteur ? `<b class="compteur">${compteur}</b>` : ""}${souris ? badgeSouris() : ""}</div>`;
}

function boutons(q, choix, bloque) {
  const faits = essais(q.id), ok = trouve(q.id, q.bonne);
  return `<div class="choix">` + choix.map(([valeur, texte, img]) => {
    const essaye = faits.includes(valeur), bon = valeur === q.bonne;
    return `<button data-repondre="${q.id}" data-valeur="${valeur}" ${essaye || ok || bloque ? "disabled" : ""} class="${essaye ? (bon ? "bon" : "faux") : ""}">
      ${img ? picto(img, "dessin") : ""}<span class="texte">${texte}</span>${essaye ? picto(bon ? "oui" : "non", "marque") : ""}</button>`;
  }).join("") + "</div>";
}
const question = (q, choix, numero, bloque) => `<fieldset class="${q.id === attente ? "gagnee" : ""} ${bloque ? "bloquee" : ""}"><h3>${numero ? `<span class="num">${numero}</span>` : ""}${q.titre}</h3>${boutons(q, choix, bloque)}</fieldset>`;

// Les lignes de la fiche. En mission 1 (cliquable), l'élève montre celle qui donne la réponse après une erreur.
const LIGNES = [["fabricant", "Fabricant"], ["annee", "Première sortie"], ["europe", "En Europe"], ["support", "Le jeu"]];
function donneesFiche(c, cliquable) {
  const textes = { fabricant: c.fabricant, annee: c.sortie, europe: c.europe, support: c.jeu };
  return `<dl class="${cliquable ? "a-relire" : ""}">` + LIGNES.map(([cle, titre]) => `<div class="${message && message.ligne === cle ? "indice" : ""}"
    ${cliquable ? `data-ligne="${cle}" role="button" tabindex="0"` : ""}><dt>${titre}</dt><dd>${textes[cle]}</dd></div>`).join("") + `</dl>`;
}

const carteFixe = c => `<button class="carte posee ${nouvelle === c.id ? "bravo" : ""}" data-fiche="${c.id}" aria-label="${c.nom}, ${c.annee}, relire la fiche">
  <span class="photo">${image(c)}</span><span class="nom">${c.nom}</span><span class="an">${c.annee}</span></button>`;
const carteMobile = (id, nom, an, cachee) => `<button class="carte mobile" data-carte="${id}" aria-pressed="${choisie === id}">
  <span class="photo">${image(PAR_ID[id], cachee)}</span><span class="nom">${nom}</span><span class="an">${an}</span></button>`;
const reserve = m => `<div class="reserve">${CONSOLES.map(c => placees(m).includes(c.id) ? "<span></span>" : carteMobile(c.id, c.nom, c.annee)).join("")}</div>`;

/* ================= Les 4 missions ================= */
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

function mission2() {
  const frise = PERIODES.map(([debut, fin]) => {
    const dedans = PAR_DATE.filter(c => c.annee >= debut && c.annee <= fin);
    return `<div class="periode" style="--n:${dedans.length}"><div class="cases">` + dedans.map(c => placees(1).includes(c.id) ? carteFixe(c)
      : `<button class="depot" data-depot="${c.id}" aria-label="Case vide, de ${debut} à ${fin}"></button>`).join("") + `</div><p>${debut} à ${fin}</p></div>`;
  }).join("");
  return `<section class="fiche plein">${consigne("Glissez chaque console dans sa case, de la plus ancienne à la plus récente.", "main", { compteur: `${placees(1).length}/8` })}
    ${reserve(1)}<div class="frise">${frise}</div><p class="sens"><span>la plus ancienne</span><span>la plus récente</span></p></section>`;
}

function mission3() {
  const tout = placees(2).length === 8, q = suivante(QUESTIONS_LIGNEES);
  const boites = Object.keys(SUPPORTS).map(s => `<div class="lignee depot-large" data-depot="${s}" ${tout ? "" : 'role="button" tabindex="0"'} aria-label="Lignée à ${s}">
    <h3>${picto(s, "dessin")}<span>Lignée à ${s} <small>${LIGNEES[s]}</small></span></h3>
    <div class="cases">${PAR_DATE.filter(c => c.support === s && placees(2).includes(c.id)).map(carteFixe).join("")}</div></div>`).join("");
  const haut = !tout ? reserve(2) : q ? question(q, q.choix, QUESTIONS_LIGNEES.indexOf(q) + 1) : "";
  return `<section class="fiche plein">${consigne(tout ? "Observez les deux lignées, puis répondez." : "Cartouche ou disque ? Glissez chaque console dans sa lignée.", tout ? "loupe" : "main", { compteur: tout ? "" : `${placees(2).length}/8` })}
    ${haut}<div class="lignees">${boites}</div></section>`;
}

const mission4 = () => enquete(MYSTERES[0], "Lisez l’indice, puis répondez.");
function enquete(m, texte) {
  const q = suivante(m.questions) || m.questions[3], n = m.questions.indexOf(q), [, qPlace, qDate] = m.questions, aPlacer = q === qPlace && !reussie(q);
  const trou = i => {
    if (reussie(qPlace) && i === qPlace.bonne) return `<span class="carte posee inconnue ${qPlace.id === attente ? "bravo" : ""}"><span class="photo">${image(m, true)}</span><span class="nom">Mystère</span><span class="an">${reussie(qDate) ? m.annee : "?"}</span></span>`;
    if (!aPlacer) return `<span class="trou vide"></span>`;
    const rate = essais(qPlace.id).includes(i);
    return `<button class="trou ${rate ? "faux" : ""}" data-depot="${i}" ${rate ? "disabled" : ""} aria-label="Placer la console ici">${rate ? dessin("non") : "+"}</button>`;
  };
  const frise = trou(0) + PAR_DATE.map((c, i) => carteFixe(c) + trou(i + 1)).join("");
  return `<section class="fiche plein">${consigne(aPlacer ? "Lisez l’indice, puis cliquez sur un signe + de la frise." : texte, "mystere")}
    <div class="enquete">
      ${aPlacer ? carteMobile(m.id, "Mystère", "?", true) : `<div class="portrait">${image(m, true)}<b>?</b></div>`}
      <div class="dossier"><ol class="enveloppes">${m.questions.map((x, i) => `<li class="${reussie(x) ? "lu" : i === n ? "ouvert" : ""}">${reussie(x) ? dessin("oui") : ""}Indice ${i + 1}</li>`).join("")}</ol>
        <p class="texte-indice">${dessin("fiche")}<span>${q.indice}</span></p></div>
      ${q.choix ? question(q, q.choix) : `<fieldset class="ou ${q.id === attente ? "gagnee" : ""}"><h3>${q.titre}</h3><p><span class="plus">+</span>Cliquez sur le bon signe + de la frise.</p></fieldset>`}
    </div>
    <div class="frise-mystere ${aPlacer ? "a-placer" : ""}">${frise}</div></section>`;
}

/* ================= Menu, fin et bonus ================= */
const decor = () => `<div class="decor" aria-hidden="true">${picto("nuage", "nuage n1")}${picto("nuage", "nuage n2")}${picto("nuage", "nuage n3")}
  ${picto("arbre", "arbre a1")}${picto("arbre", "arbre a2")}${picto("drapeau", "mat")}${picto("heros", "coureur")}</div>`;

function menu() {
  const p = sauvegarde();
  const heure = p && new Date(p.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `<div class="menu">${decor()}<div class="enseigne"><p class="niveau">Niveau bonus A</p><h1>Les archivistes<br>du jeu vidéo</h1></div>
    <nav><button class="gros" id="jouer" data-jouer>Jouer</button>
      ${p ? `<button class="moyen" data-continuer>Continuer la mission ${p.mission + 1} <small>(partie de ${heure})</small></button>` : ""}
      <button class="moyen" data-aide-generale>Comment jouer ?</button></nav></div>`;
}

function lignesFinales() {
  const toutes = [...PAR_DATE, ...MYSTERES.filter((m, i) => i === 0 || nbTrouves(m.questions) === 4)].sort((a, b) => a.annee - b.annee);
  return `<div class="grille-finale" style="--n:${toutes.length}">` + Object.keys(SUPPORTS).map((s, l) => `<div class="etiquette" style="grid-row:${l + 1}">${dessin(s)}<span>Lignée à ${s}</span></div>` +
    toutes.map((c, i) => c.support === s ? `<div style="grid-row:${l + 1};grid-column:${i + 2}">${carteFixe(c)}</div>` : "").join("")).join("") + `</div>`;
}

function fin() {
  const gagne = bonusReussi();
  return `<div class="fin"><canvas id="pluie" class="paillettes" aria-hidden="true"></canvas>
    <div class="annonce">${picto("victoire", "champion")}<div><h1>TP terminé !</h1><p>${gagne ? "Et le bonus aussi !" : "Levez la main : le professeur vient voir votre écran."}</p></div>${picto("victoire", "champion")}</div>
    <section class="resultat">${lignesFinales()}
      <div class="reponses"><p><b>Ce qui est resté pareil</b>La fonction : stocker le jeu.</p><p><b>Ce qui a changé</b>Le principe technique : une puce mémoire dans la cartouche, un laser qui lit le disque.</p></div>
      <div class="suite">${gagne ? "" : `<button class="action jaune" data-bonus>Jouer le bonus</button>`}<button class="discret" data-menu>Retour au menu</button></div>
    </section></div>`;
}

const mysteresBonus = MYSTERES.slice(1);
const mystereEnCours = () => mysteresBonus.find(m => suivante(m.questions));
const bonusReussi = () => [...BONUS, ...mysteresBonus.flatMap(m => m.questions)].every(reussie);
function bonus() {
  const q = suivante(BONUS), retour = `<div class="suite"><button class="discret" data-fin>Retour à l’écran « TP terminé »</button></div>`;
  if (!q) {
    const m = mystereEnCours() || mysteresBonus[2];
    return `<div class="bonus">${enquete(m, `Console mystère ${mysteresBonus.indexOf(m) + 1} sur 3 : lisez l’indice, puis répondez.`)}${retour}</div>`;
  }
  const mini = [...PAR_DATE, MYSTERES[0]].sort((a, b) => a.annee - b.annee).map(carteFixe).join("");
  return `<div class="bonus"><section class="fiche plein">${consigne(`Vrai ou faux ? Phrase ${BONUS.indexOf(q) + 1} sur ${BONUS.length}`, "mystere")}
    <div class="quiz">${question(q, VRAI_FAUX)}</div>
    <p class="rappel">Un doute ? Cliquez sur une console pour relire sa fiche.</p><div class="mini-frise">${mini}</div></section>${retour}</div>`;
}

/* ================= Pop-ups ================= */
// Un petit exemple animé par mission, avec une console imaginaire.
const EXEMPLES = [
  `<div class="ex ex1"><span class="ligne">Première sortie : mai <b>1975</b></span><span class="rep">1972</span><span class="rep bonne">1975</span><i>${dessin("main")}</i></div>`,
  `<div class="ex ex2"><span class="rep">1970</span><span class="rep creux"></span><span class="rep">1980</span><i><span class="rep">1975</span>${dessin("main")}</i></div>`,
  `<div class="ex ex3"><span class="boite">${dessin("cartouche")}</span><span class="boite">${dessin("disque")}</span><i><span class="rep">${dessin("disque")}</span>${dessin("main")}</i></div>`,
  `<div class="ex ex4"><span class="ligne">Elle sort 2 ans avant 1977.</span><span class="rep">1979</span><span class="rep bonne">1975</span><i>${dessin("main")}</i></div>`,
  `<div class="ex ex4"><span class="ligne">1975 est plus ancien que 1980.</span><span class="rep">Faux</span><span class="rep bonne">Vrai</span><i>${dessin("main")}</i></div>`,
];
let apresPopup = null;
function popup(contenu, { classe = "", action = null } = {}) {
  apresPopup = action;
  const d = $("popup");
  d.className = classe;
  d.innerHTML = contenu;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
// Fermer (bouton, Echap) fait toujours la suite prévue : aucun élève ne reste bloqué.
function fermerPopup() {
  const suite = apresPopup;
  apresPopup = null;
  $("popup").close();
  if (suite) suite();
}
const valider = texte => `<button class="action grande" data-fermer autofocus>${texte}</button>`;

function popupBut(texteBouton, action) {
  popup(`<p class="surtitre">Votre mission</p><h2>Rangez les archives du jeu vidéo&nbsp;!</h2>
    <p class="intro">Retrouvez ce qui a changé et ce qui est resté pareil dans les consoles.</p>
    <ol class="vignettes">${MISSIONS.map((m, i) => `<li>${picto(m.picto, "dessin")}<b>${i + 1}. ${m.nom}</b><span>${m.but}</span></li>`).join("")}</ol>
    <p class="astuce">${dessin("souris")}<span>Vous êtes deux : l’écran indique qui prend la souris. Il n’y a rien à écrire.</span></p>${valider(texteBouton)}`, { action });
}
function tuto(surtitre, but, etapes, exemple, bouton, action = null) {
  popup(`<p class="surtitre">${surtitre}</p><h2>${but}</h2>
    <div class="explication"><ol class="etapes">${etapes.map(([p, t]) => `<li>${picto(p, "dessin")}<span>${t}</span></li>`).join("")}</ol>
    <figure><figcaption>Exemple</figcaption>${EXEMPLES[exemple]}</figure></div>${valider(bouton)}`, { action });
}
function popupMission(depart = true) {
  const i = partie.mission, m = MISSIONS[i];
  tuto(`Mission ${i + 1} sur 4 : ${m.nom}`, m.but, m.etapes, i, depart ? "Commencer" : "Reprendre");
}
function popupBonus(i, action = null) {
  const t = TUTO_BONUS[i];
  tuto(t.surtitre, t.but, t.etapes, i ? 3 : 4, "Commencer", action);
}
const arrivee = `<canvas class="paillettes" id="eclat" aria-hidden="true"></canvas><div class="arrivee">${picto("victoire", "champion")}${picto("drapeau", "mat")}</div>`;
const devoilee = m => `<div class="revelation"><div class="portrait">${image(m)}</div><div><h3>C’était la ${m.nom}</h3>${donneesFiche(m)}</div></div>`;
function feter(contenu, action) {
  popup(arrivee + contenu, { classe: "reussite", action });
  lancerPaillettes($("eclat"), { eclat: 70, duree: 1000 });
}
function popupReussite() {
  const i = partie.mission, m = MISSIONS[i], dernier = i === 3;
  feter(`<h2>Mission ${i + 1} réussie !</h2>${dernier ? devoilee(MYSTERES[0]) : `<p class="intro">${m.trouve}</p>`}
    <ol class="etoiles" aria-label="${i + 1} missions réussies sur 4">${MISSIONS.map((x, k) => `<li class="${k <= i ? "faite" : ""}">${dessin(x.picto)}</li>`).join("")}</ol>
    ${valider(dernier ? "Terminer le TP" : "Mission suivante")}`, missionSuivante);
}
function popupMystereTrouve(m) {
  const dernier = bonusReussi();
  feter(`<h2>${dernier ? "Bonus réussi !" : "Console trouvée !"}</h2>${devoilee(m)}${valider(dernier ? "Voir la frise complète" : "Console suivante")}`, () => aller(dernier ? "fin" : "bonus"));
}
function popupFiche(c) {
  popup(`<div class="revelation"><div class="portrait">${image(c)}</div><div><h2>${c.nom}</h2>${donneesFiche(c)}</div></div>${valider("Fermer")}`);
}

/* ================= Paillettes en gros pixels =================
   Dessinées en petit puis agrandies, à 30 images par seconde : léger même sur un vieux PC. */
const PAILLETTES = ["#ffd23f", "#ffffff", "#a8f0b8", "#7fd4ff"];
function lancerPaillettes(toile, { eclat = 0, pluie = 0, duree = Infinity }) {
  const PIXEL = 5, ctx = toile.getContext("2d"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alea = (a, b) => a + Math.random() * (b - a), couleur = () => PAILLETTES[Math.floor(Math.random() * 4)];
  let l, h, debut = 0, avant = 0;
  const mesurer = () => { l = toile.width = Math.ceil(toile.clientWidth / PIXEL); h = toile.height = Math.ceil(toile.clientHeight / PIXEL); };
  mesurer();
  // L'explosion : deux jets partent des coins du bas.
  const jets = Array.from({ length: eclat }, (_, i) => ({ x: i % 2 ? l : 0, y: h, vx: (i % 2 ? -1 : 1) * alea(.15, 1) * l * .75, vy: -alea(.6, 1.5) * h, t: alea(2, 4), c: couleur() }));
  // La pluie : quelques paillettes retombent sans fin, en scintillant.
  const gouttes = Array.from({ length: pluie }, () => ({ x: alea(0, 1), y: alea(calme ? 0 : -1, calme ? 1 : 0), v: alea(.07, .16), t: alea(2, 4), phase: alea(0, 6), c: couleur() }));
  function image(temps) {
    if (!toile.isConnected) return; // l'écran a changé
    if (!calme) requestAnimationFrame(image);
    if (temps - avant < 32) return;
    const dt = Math.min(.1, (temps - avant) / 1000);
    if (!debut) debut = temps;
    avant = temps;
    if (toile.width !== Math.ceil(toile.clientWidth / PIXEL) || toile.height !== Math.ceil(toile.clientHeight / PIXEL)) mesurer();
    ctx.clearRect(0, 0, l, h);
    if (temps - debut > duree) { toile.remove(); return; }
    for (const p of jets) {
      p.vy += h * 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > h + 5) continue;
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.t), Math.round(p.t));
    }
    for (const p of gouttes) {
      p.y += p.v * dt;
      if (p.y > 1) { p.y = -.05; p.x = alea(0, 1); }
      if (Math.sin(temps / 260 + p.phase) < -.75) continue; // scintillement
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x * l), Math.round(p.y * h), Math.round(p.t), Math.round(p.t));
    }
  }
  if (calme && !pluie) { toile.remove(); return; }
  requestAnimationFrame(image);
}

/* ================= Affichage ================= */
const VUES = [mission1, mission2, mission3, mission4];
function afficher() {
  document.body.dataset.ecran = ecran;
  const jeu = ecran === "jeu";
  $("scene").innerHTML = jeu ? VUES[partie.mission]() : { menu, fin, bonus }[ecran]();
  if (jeu) {
    $("picto-mission").innerHTML = dessin(MISSIONS[partie.mission].picto);
    $("missions").innerHTML = MISSIONS.map((m, i) => `<li class="${i < partie.mission ? "faite" : ""}" ${i === partie.mission ? 'aria-current="step"' : ""}>${i < partie.mission ? dessin("oui") : ""}${i + 1}. ${m.nom}</li>`).join("");
    const h = $("heros"), avance = String(avancement());
    if (h.style.getPropertyValue("--avance") !== avance) {
      h.style.setProperty("--avance", avance);
      h.classList.remove("marche"); void h.offsetWidth; h.classList.add("marche");
    }
    garder();
  }
  nouvelle = null;
}
function aller(nouvelEcran) {
  clearTimeout(minuteur);
  ecran = nouvelEcran; message = choisie = attente = nouvelle = null;
  afficher();
  scrollTo(0, 0);
  if (ecran === "fin") {
    document.querySelectorAll("body > .paillettes").forEach(x => x.remove());
    const devant = document.createElement("canvas");
    devant.className = "paillettes devant";
    document.body.append(devant);
    lancerPaillettes(devant, { eclat: 160, duree: 2600 });
    lancerPaillettes($("pluie"), { pluie: 70 });
  }
}
function plusTard(ms, suite) { clearTimeout(minuteur); minuteur = setTimeout(suite, ms); }

/* ================= Règles du jeu ================= */
function verifierFin() { if (ecran === "jeu" && avancement() === 1) plusTard(1100, popupReussite); }
function missionSuivante() {
  if (partie.mission === 3) { oublier(); aller("fin"); return; }
  partie.mission++;
  aller("jeu");
  popupMission();
}

function juger(id, valeur, bonne, aide, ligne) {
  partie.essais[id] = [...essais(id), valeur];
  message = valeur === bonne ? null : { type: "erreur", texte: aide, ligne };
  return valeur === bonne;
}
// Une bonne réponse reste verte un instant, puis la suite arrive toute seule.
function gagner(q) {
  attente = q.id;
  message = { type: "juste", texte: "Bravo !" };
  afficher();
  plusTard(1100, () => {
    attente = message = null;
    partie.tour++;
    if (ecran === "bonus") {
      const m = mysteresBonus.find(x => x.questions.includes(q));
      if (m && nbTrouves(m.questions) === 4) { attente = q.id; popupMystereTrouve(m); return; }
      afficher();
      if (q === BONUS[BONUS.length - 1]) popupBonus(1);
      return;
    }
    if (avancement() === 1) popupReussite(); else afficher();
  });
}
function repondre(id, texte) {
  if (attente) return;
  if (ecran === "jeu" && partie.mission === 0) { repondreFiche(id, texte); return; }
  const q = [...QUESTIONS_LIGNEES, ...BONUS, ...MYSTERES.flatMap(m => m.questions)].find(x => x.id === id);
  if (juger(id, typeof q.bonne === "number" ? Number(texte) : texte, q.bonne, q.aide)) gagner(q);
  else afficher();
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
  } else message = { type: "erreur", texte: `Pas celle-ci. Cliquez sur la ligne « ${LIGNES.find(l => l[0] === attendue)[1]} ».` };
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

function deposer(carte, depot) {
  choisie = null;
  const mystere = ecran === "bonus" ? mystereEnCours() : partie.mission === 3 ? MYSTERES[0] : null;
  if (mystere) { repondre(mystere.id + "-place", depot); return; }
  const c = PAR_ID[carte], m = partie.mission;
  let juste, aide;
  if (m === 1) {
    const cible = PAR_ID[depot], periode = a => PERIODES.find(([d, f]) => a >= d && a <= f);
    const [d, f] = periode(c.annee);
    juste = c === cible;
    aide = periode(cible.annee)[0] === d ? `C’est la bonne période ! Mais la plus ancienne va à gauche.` : `${c.nom} : ${c.annee}. Cherchez la période de ${d} à ${f}.`;
  } else {
    juste = c.support === depot;
    aide = `${c.nom} : « ${c.jeu} » Cartouche ou disque ?`;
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

/* ================= Glisser-déposer (souris, doigt), ou clic sur la carte puis sur la case ================= */
let prise = null, ignorerClic = false;
const depotSous = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest("[data-depot]"); };
document.addEventListener("pointerdown", e => {
  const carte = e.target.closest("[data-carte]");
  if (carte && e.button === 0) prise = { carte, x: e.clientX, y: e.clientY, fantome: null };
});
document.addEventListener("pointermove", e => {
  if (!prise) return;
  if (!prise.fantome) {
    if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 6) return;
    const r = prise.carte.getBoundingClientRect(), f = prise.carte.cloneNode(true);
    f.className = "carte mobile fantome";
    f.removeAttribute("data-carte");
    f.style.width = r.width + "px"; f.style.height = r.height + "px";
    prise.dx = prise.x - r.left; prise.dy = prise.y - r.top;
    prise.carte.classList.add("partie");
    document.body.append(f);
    prise.fantome = f;
  }
  prise.fantome.style.transform = `translate(${e.clientX - prise.dx}px, ${e.clientY - prise.dy}px) rotate(-3deg)`;
  const cible = depotSous(e);
  document.querySelectorAll(".survol").forEach(x => x !== cible && x.classList.remove("survol"));
  if (cible) cible.classList.add("survol");
});
function lacher(e) {
  if (!prise) return;
  const { carte, fantome } = prise;
  prise = null;
  if (!fantome) return;
  fantome.remove();
  carte.classList.remove("partie");
  document.querySelectorAll(".survol").forEach(x => x.classList.remove("survol"));
  ignorerClic = true; setTimeout(() => { ignorerClic = false; }, 0);
  const cible = e.type === "pointerup" && depotSous(e);
  if (cible) deposer(carte.dataset.carte, cible.dataset.depot);
}
document.addEventListener("pointerup", lacher);
document.addEventListener("pointercancel", lacher);

/* ================= Clics ================= */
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
  else if ("bonus" in d) popupBonus(suivante(BONUS) ? 0 : 1, () => aller("bonus"));
  else if ("fin" in d) aller("fin");
  else if (d.ouvrir) { if (partie.ouverte && CONSOLES.every(complete)) return; partie.ouverte = d.ouvrir; message = null; afficher(); montrerFiche(); }
  else if (d.ligne) montrerLigne(d.ligne);
  else if (d.repondre) repondre(d.repondre, d.valeur);
  else if (d.carte) { choisie = choisie === d.carte ? null : d.carte; message = null; afficher(); }
  else if (d.fiche) { message = null; popupFiche(PAR_ID[d.fiche]); }
  else if (b.classList.contains("trou")) deposer(null, d.depot);
  else if (d.depot && !(partie.mission === 2 && placees(2).length === 8)) { message = { type: "erreur", texte: "Cliquez d’abord sur une console, puis sur sa place." }; afficher(); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("div[data-depot], div[data-ligne]")) e.target.click();
});
$("popup").addEventListener("cancel", e => { e.preventDefault(); fermerPopup(); });

/* Raccourci du professeur : #mission-3 à la fin de l'adresse ouvre directement la mission 3 (ou #fin). */
function raccourci() {
  const m = /^#mission-([1-4])$/.exec(location.hash);
  if (location.hash !== "#fin" && !m) return false;
  partie = neuve();
  if (!m) { aller("fin"); return true; }
  partie.mission = Number(m[1]) - 1;
  aller("jeu");
  popupMission();
  return true;
}
$("heros").innerHTML = dessin("heros");
$("drapeau").innerHTML = dessin("drapeau");
addEventListener("hashchange", raccourci);
if (!raccourci()) afficher();
