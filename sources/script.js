const $ = id => document.getElementById(id);
const PAR_ID = Object.fromEntries([...CONSOLES, MYSTERE].map(c => [c.id, c]));
const PAR_DATE = [...CONSOLES].sort((a, b) => a.annee - b.annee);
const SUPPORTS = { cartouche: "Cartouche", disque: "Disque" };
const LIGNEES = { cartouche: "une puce mémoire", disque: "lu par un laser" };

/* ================= Partie en cours =================
   Gardée sur le poste pour « Continuer », pendant 2 heures au plus.
   « Jouer » repart de zéro ; finir le TP efface la partie. Aucun nom n'est demandé. */
const CLE = "archivistes-partie", DUREE = 2 * 60 * 60 * 1000;
const neuve = () => ({ mission: 0, essais: {}, places: { 1: [], 2: [] }, ouverte: CONSOLES[0].id, tour: 0, date: Date.now() });
let partie = neuve();
let ecran = "menu";      // menu, jeu, fin ou bonus
let message = null;      // { type: "erreur" ou "juste", texte, ligne }
let choisie = null;      // carte prise au clic, en attente d'une case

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
const indiceActuel = () => MYSTERE.indices.findIndex(q => !indiceTrouve(q));
const indiceTrouve = q => q.id === "m-place" ? trouve("m-place", true) : trouve(q.id, q.bonne);
const nbTrouves = liste => liste.filter(q => trouve(q.id, q.bonne)).length;

// Part de la mission déjà faite, de 0 à 1 : c'est elle qui fait avancer le héros.
function avancement() {
  if (partie.mission === 0) return CONSOLES.filter(complete).length / 8;
  if (partie.mission === 1) return placees(1).length / 8;
  if (partie.mission === 2) return (placees(2).length + nbTrouves(QUESTIONS_LIGNEES)) / (8 + QUESTIONS_LIGNEES.length);
  return MYSTERE.indices.filter(indiceTrouve).length / MYSTERE.indices.length;
}

/* ================= Morceaux d'écran ================= */
const picto = (nom, classe = "") => `<span class="${classe}">${dessin(nom)}</span>`;
const badgeSouris = () => `<span class="souris">${dessin("souris")}Élève ${partie.tour % 2 + 1}</span>`;
const image = (c, cachee) => `<img src="${IMAGES[c.id]}" alt="" draggable="false" ${cachee ? 'class="ombre"' : ""}>`;

function consigne(texte, dessinNom = "loupe", action = "") {
  const m = message;
  return `<div class="consigne ${m ? m.type : ""}" role="status">${dessin(m ? (m.type === "erreur" ? "non" : "oui") : dessinNom)}
    <span>${m ? m.texte : texte}</span>${action || badgeSouris()}</div>`;
}

function boutons(q, choix) {
  const faits = essais(q.id), ok = trouve(q.id, q.bonne);
  return `<div class="choix">` + choix.map(([valeur, texte, img]) => {
    const essaye = faits.includes(valeur), bon = valeur === q.bonne;
    return `<button data-repondre="${q.id}" data-valeur="${valeur}" ${essaye || ok ? "disabled" : ""} class="${essaye ? (bon ? "bon" : "faux") : ""}">
      ${img ? picto(img, "dessin") : ""}<span class="texte">${texte}</span>${essaye ? picto(bon ? "oui" : "non", "marque") : ""}</button>`;
  }).join("") + "</div>";
}
const question = (q, choix, numero) => `<fieldset><h3>${numero ? `<span class="num">${numero}</span>` : ""}${q.titre}</h3>${boutons(q, choix)}</fieldset>`;

function donneesFiche(c) {
  const ligne = (titre, texte, cle) => `<div class="${message && message.ligne === cle && cle ? "indice" : ""}"><dt>${titre}</dt><dd>${texte}</dd></div>`;
  return `<dl>${ligne("Fabricant", c.fabricant)}${ligne("Première sortie", c.sortie, "annee")}${ligne("En Europe", c.europe)}${ligne("Le jeu", c.jeu, "support")}</dl>`;
}

const carteFixe = c => `<button class="carte posee" data-fiche="${c.id}" aria-label="${c.nom}, ${c.annee}, relire la fiche">
  <span class="photo">${image(c)}</span><span class="nom">${c.nom}</span><span class="an">${c.annee}</span></button>`;
const carteMobile = (id, nom, an, cachee) => `<button class="carte mobile" data-carte="${id}" aria-pressed="${choisie === id}">
  <span class="photo">${image(PAR_ID[id], cachee)}</span><span class="nom">${nom}</span><span class="an">${an}</span></button>`;
const reserve = m => `<div class="reserve">${CONSOLES.filter(c => !placees(m).includes(c.id)).map(c => carteMobile(c.id, c.nom, c.annee)).join("")}</div>`;

/* ================= Les 4 missions ================= */
const questionAnnee = c => ({ id: c.id + "-annee", titre: "Année de la première sortie", bonne: c.annee });
const questionSupport = c => ({ id: c.id + "-support", titre: "Support du jeu", bonne: c.support });

function mission1() {
  const c = PAR_ID[partie.ouverte], fini = complete(c), reste = CONSOLES.some(x => !complete(x));
  const etageres = CONSOLES.map(x => {
    const ok = complete(x);
    return `<button class="case" data-ouvrir="${x.id}" aria-pressed="${x === c}"><span class="photo">${image(x)}</span>${ok ? picto("oui", "tampon") : ""}
      <span class="planche"><span>${x.nom}</span>${ok ? `<span class="bilan">${x.annee} ${dessin(x.support)}</span>` : `<span class="inconnu">à enquêter</span>`}</span></button>`;
  }).join("");
  const bandeau = fini
    ? consigne("", "oui", `<button class="action" id="suivant" data-suivant>${reste ? "Fiche suivante" : "Terminer"}</button>`)
    : consigne(trouve(c.id + "-annee", c.annee) ? "Cherchez le support du jeu : cartouche ou disque ?" : "Cherchez l’année de la première sortie.");
  return `<div class="duo"><section class="meuble" aria-label="Les étagères des archives">${etageres}</section>
    <section class="fiche" id="fiche" aria-label="La fiche ouverte">${bandeau}
      <div class="haut"><div class="portrait">${image(c)}</div><div><h2>${c.nom}</h2>${donneesFiche(c)}</div></div>
      <div class="questions">
        ${question(questionAnnee(c), c.choix.map(a => [a, a]), 1)}
        ${question(questionSupport(c), Object.keys(SUPPORTS).map(s => [s, SUPPORTS[s], s]), 2)}
      </div></section></div>`;
}

function mission2() {
  const frise = PERIODES.map(([debut, fin]) => {
    const dedans = PAR_DATE.filter(c => c.annee >= debut && c.annee <= fin);
    return `<div class="periode" style="--n:${dedans.length}"><div class="cases">` + dedans.map(c => placees(1).includes(c.id) ? carteFixe(c)
      : `<button class="depot" data-depot="${c.id}" aria-label="Case vide, de ${debut} à ${fin}"></button>`).join("") + `</div><p>${debut} à ${fin}</p></div>`;
  }).join("");
  return `<section class="fiche plein">${consigne("Glissez chaque console dans sa case, de la plus ancienne à la plus récente.", "main")}
    ${reserve(1)}<div class="frise">${frise}</div><p class="sens"><span>la plus ancienne</span><span>la plus récente</span></p></section>`;
}

function mission3() {
  const tout = placees(2).length === 8, q = QUESTIONS_LIGNEES.find(x => !trouve(x.id, x.bonne));
  const boites = Object.keys(SUPPORTS).map(s => `<div class="lignee depot-large" data-depot="${s}" ${tout ? "" : 'role="button" tabindex="0"'} aria-label="Lignée à ${s}">
    <h3>${picto(s, "dessin")}<span>Lignée à ${s} <small>${LIGNEES[s]}</small></span></h3>
    <div class="cases">${PAR_DATE.filter(c => c.support === s && placees(2).includes(c.id)).map(carteFixe).join("")}</div></div>`).join("");
  const haut = !tout ? reserve(2) : q ? question(q, q.choix, QUESTIONS_LIGNEES.indexOf(q) + 1) : "";
  return `<section class="fiche plein">${consigne(tout ? "Observez les deux lignées, puis répondez." : "Cartouche ou disque ? Glissez chaque console dans sa lignée.", tout ? "loupe" : "main")}
    ${haut}<div class="lignees">${boites}</div></section>`;
}

function mission4() {
  const n = indiceActuel(), q = MYSTERE.indices[n] || MYSTERE.indices[3], place = trouve("m-place", true);
  const trou = i => i === 3 && place ? `<span class="carte posee inconnue"><span class="photo">${image(MYSTERE, true)}</span><span class="nom">Mystère</span><span class="an">${trouve("m-annee", 1994) ? 1994 : "?"}</span></span>`
    : q.id === "m-place" ? `<button class="trou" data-depot="${i}" aria-label="Placer ici">+</button>` : `<span class="trou vide"></span>`;
  const frise = trou(0) + PAR_DATE.map((c, i) => carteFixe(c) + trou(i + 1)).join("");
  return `<section class="fiche plein">${consigne("Lisez l’indice, puis répondez.", "mystere")}
    <div class="enquete">
      ${q.id === "m-place" ? carteMobile("mystere", "Mystère", "?", true) : `<div class="portrait">${image(MYSTERE, true)}<b>?</b></div>`}
      <div class="dossier"><ol class="enveloppes">${MYSTERE.indices.map((x, i) => `<li class="${i < n ? "lu" : i === n ? "ouvert" : ""}">${i < n ? dessin("oui") : ""}Indice ${i + 1}</li>`).join("")}</ol>
        <p class="texte-indice">${dessin("fiche")}<span>${q.indice}</span></p></div>
      ${q.choix ? question(q, q.choix) : `<fieldset><h3>${q.titre}</h3></fieldset>`}
    </div>
    <div class="frise-mystere">${frise}</div></section>`;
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
  const toutes = [...PAR_DATE, MYSTERE].sort((a, b) => a.annee - b.annee);
  return `<div class="grille-finale">` + Object.keys(SUPPORTS).map((s, l) => `<div class="etiquette" style="grid-row:${l + 1}">${dessin(s)}<span>Lignée à ${s}</span></div>` +
    toutes.map((c, i) => c.support === s ? `<div style="grid-row:${l + 1};grid-column:${i + 2}">${carteFixe(c)}</div>` : "").join("")).join("") + `</div>`;
}

function fin() {
  return `<div class="fin">
    <div class="annonce">${picto("victoire", "champion")}<div><h1>TP terminé !</h1><p>Levez la main : le professeur vient voir votre écran.</p></div>${picto("victoire", "champion")}</div>
    <section class="resultat">${lignesFinales()}
      <div class="reponses"><p><b>Ce qui est resté pareil</b>La fonction : stocker le jeu.</p><p><b>Ce qui a changé</b>Le principe technique : une puce mémoire dans la cartouche, un laser qui lit le disque.</p></div>
      <div class="suite"><button class="action" data-bonus>Bonus : vrai ou faux ?</button><button class="discret" data-menu>Retour au menu</button></div>
    </section></div>`;
}

function bonus() {
  const q = BONUS.find(x => !trouve(x.id, x.bonne)), n = nbTrouves(BONUS);
  return `<div class="bonus"><section class="fiche plein">
    ${q ? consigne(`Bonus ${n + 1} sur ${BONUS.length} : vrai ou faux ?`, "mystere") : `<div class="consigne juste" role="status">${dessin("oui")}<span>Bonus réussi ! Vous connaissez vos archives par cœur.</span></div>`}
    ${q ? question(q, [["vrai", "Vrai"], ["faux", "Faux"]]) : ""}
    <p class="rappel">Cliquez sur une console pour relire sa fiche.</p>${lignesFinales()}
    <div class="suite"><button class="discret" data-fin>Retour à l’écran « TP terminé »</button></div></section></div>`;
}

/* ================= Pop-ups ================= */
// Un petit exemple animé par mission, avec une console imaginaire.
const EXEMPLES = [
  `<div class="ex ex1"><span class="ligne">Première sortie : mai <b>1975</b></span><span class="rep">1972</span><span class="rep bonne">1975</span><i>${dessin("main")}</i></div>`,
  `<div class="ex ex2"><span class="rep">1970</span><span class="rep creux"></span><span class="rep">1980</span><i><span class="rep">1975</span>${dessin("main")}</i></div>`,
  `<div class="ex ex3"><span class="boite">${dessin("cartouche")}</span><span class="boite">${dessin("disque")}</span><i><span class="rep">${dessin("disque")}</span>${dessin("main")}</i></div>`,
  `<div class="ex ex4"><span class="ligne">Elle sort 2 ans avant 1977.</span><span class="rep">1979</span><span class="rep bonne">1975</span><i>${dessin("main")}</i></div>`,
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
function popupMission(depart = true) {
  const i = partie.mission, m = MISSIONS[i];
  popup(`<p class="surtitre">Mission ${i + 1} sur 4 : ${m.nom}</p><h2>${m.but}</h2>
    <div class="explication"><ol class="etapes">${m.etapes.map(([p, t]) => `<li>${picto(p, "dessin")}<span>${t}</span></li>`).join("")}</ol>
    <figure><figcaption>Exemple</figcaption>${EXEMPLES[i]}</figure></div>${valider(depart ? "Commencer" : "Reprendre")}`);
}
function popupReussite() {
  const i = partie.mission, m = MISSIONS[i], dernier = i === 3;
  const corps = dernier
    ? `<div class="revelation"><div class="portrait">${image(MYSTERE)}</div><div><h3>C’était la Saturn de Sega</h3>${donneesFiche(MYSTERE)}</div></div>`
    : `<p class="intro">${m.trouve}</p>`;
  popup(`<div class="arrivee">${picto("victoire", "champion")}${picto("drapeau", "mat")}</div><h2>Mission ${i + 1} réussie !</h2>${corps}
    <ol class="etoiles" aria-label="${i + 1} missions réussies sur 4">${MISSIONS.map((x, k) => `<li class="${k <= i ? "faite" : ""}">${dessin(x.picto)}</li>`).join("")}</ol>
    ${valider(dernier ? "Terminer le TP" : "Mission suivante")}`, { classe: "reussite", action: missionSuivante });
}
function popupFiche(c) {
  popup(`<div class="revelation"><div class="portrait">${image(c)}</div><div><h2>${c.nom}</h2>${donneesFiche(c)}</div></div>${valider("Fermer")}`);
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
}
function aller(nouvelEcran) { ecran = nouvelEcran; message = choisie = null; afficher(); scrollTo(0, 0); }

/* ================= Règles du jeu ================= */
function verifierFin() { if (avancement() === 1) setTimeout(() => { if (ecran === "jeu" && avancement() === 1) popupReussite(); }, 700); }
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
function repondre(id, texte) {
  if (ecran === "bonus") {
    const q = BONUS.find(x => x.id === id);
    if (juger(id, texte, q.bonne, q.aide)) partie.tour++;
    return afficher();
  }
  if (partie.mission === 0) {
    const c = PAR_ID[partie.ouverte], annee = id.endsWith("-annee");
    juger(id, annee ? Number(texte) : texte, annee ? c.annee : c.support,
      `Pas tout à fait. Relisez la ligne « ${annee ? "Première sortie" : "Le jeu"} ».`, annee ? "annee" : "support");
    if (complete(c)) message = { type: "juste", texte: "Bravo, la fiche est complète !" };
    afficher();
    if (complete(c)) $("suivant").focus({ preventScroll: true });
    return;
  }
  const q = [...QUESTIONS_LIGNEES, ...MYSTERE.indices].find(x => x.id === id);
  if (juger(id, typeof q.bonne === "number" ? Number(texte) : texte, q.bonne, q.aide)) partie.tour++;
  afficher();
  verifierFin();
}
function ficheSuivante() {
  partie.tour++;
  message = null;
  const i = CONSOLES.findIndex(c => c.id === partie.ouverte);
  const prochaine = [...CONSOLES.slice(i + 1), ...CONSOLES.slice(0, i)].find(c => !complete(c));
  if (prochaine) partie.ouverte = prochaine.id;
  afficher();
  if (!prochaine) popupReussite();
  else montrerFiche();
}
function montrerFiche() { if (matchMedia("(max-width: 899px)").matches) $("fiche").scrollIntoView({ block: "start" }); }

function deposer(carte, depot) {
  choisie = null;
  if (partie.mission === 3) {
    if (juger("m-place", Number(depot) === 3, true, MYSTERE.indices[1].aide)) partie.tour++;
    return afficher();
  }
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
  if (juste) { placees(m).push(c.id); partie.tour++; message = null; } else message = { type: "erreur", texte: aide };
  afficher();
  verifierFin();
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
  const b = e.target.closest("button, [data-depot]");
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
  else if ("bonus" in d) { BONUS.forEach(q => delete partie.essais[q.id]); aller("bonus"); }
  else if ("fin" in d) aller("fin");
  else if (d.ouvrir) { partie.ouverte = d.ouvrir; message = null; afficher(); montrerFiche(); }
  else if ("suivant" in d) ficheSuivante();
  else if (d.repondre) repondre(d.repondre, d.valeur);
  else if (d.carte) { choisie = choisie === d.carte ? null : d.carte; message = null; afficher(); }
  else if (d.fiche) { message = null; popupFiche(PAR_ID[d.fiche]); }
  else if (d.depot && !(partie.mission === 2 && placees(2).length === 8)) { message = { type: "erreur", texte: "Cliquez d’abord sur une console, puis sur sa place." }; afficher(); }
});
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches("div[data-depot]")) e.target.click();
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
