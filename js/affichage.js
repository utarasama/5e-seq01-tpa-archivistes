/* Affichage : les morceaux d'écran communs et la mise à jour de la page. */
const $ = id => document.getElementById(id);

/* Chaque écran est décrit par une fonction qui renvoie du HTML.
   mettreAJour() compare ce HTML à la page et ne modifie que ce qui a changé. */
function mettreAJour(element, html) {
  const modele = document.createElement("template");
  modele.innerHTML = html;
  accorderEnfants(element, modele.content);
}
function accorderEnfants(ancien, nouveau) {
  // data-cle reconnaît un élément même s'il a changé de place.
  const parCle = new Map([...ancien.children].filter(e => e.dataset.cle).map(e => [e.dataset.cle, e]));
  let place = ancien.firstChild;
  for (const n of [...nouveau.childNodes]) {
    const cle = n.dataset && n.dataset.cle;
    const a = cle ? parCle.get(cle) : place;
    if (a && a.nodeName === n.nodeName && (cle || !(a.dataset && a.dataset.cle))) {
      if (a !== place) ancien.insertBefore(a, place);
      if (!a.isEqualNode(n)) accorder(a, n);
      place = a.nextSibling;
    } else ancien.insertBefore(n, place);
  }
  while (place) { const suivant = place.nextSibling; place.remove(); place = suivant; }
}
function accorder(ancien, nouveau) {
  if (ancien.nodeType !== Node.ELEMENT_NODE) { ancien.data = nouveau.data; return; }
  for (const { name } of [...ancien.attributes]) if (!nouveau.hasAttribute(name)) ancien.removeAttribute(name);
  for (const { name, value } of nouveau.attributes) if (ancien.getAttribute(name) !== value) ancien.setAttribute(name, value);
  accorderEnfants(ancien, nouveau);
}

/* ---------- Morceaux d'écran ---------- */
const picto = (nom, classe = "") => `<span class="${classe}">${dessin(nom)}</span>`;
const badgeSouris = () => `<span class="souris">${dessin("souris")}Élève ${partie.tour % 2 + 1}</span>`;
// Cachée, la console est une ombre avec un point d'interrogation, partout où elle apparaît.
const image = (c, cachee) => `<img src="images/${c.id}.webp" alt="" draggable="false" ${cachee ? 'class="ombre"' : ""}>${cachee ? `<b class="secret">?</b>` : ""}`;

function consigne(texte, dessinNom = "loupe", { compteur = "", fin = "" } = {}) {
  const m = message;
  return `<div class="consigne ${m ? m.type : ""}" role="status">${dessin(m && m.type === "erreur" ? "non" : m && m.type === "juste" ? "oui" : dessinNom)}
    <span>${m ? m.texte : texte}</span>${compteur ? `<b class="compteur">${compteur}</b>` : ""}${badgeSouris()}${fin}</div>`;
}

function boutons(q, choix, bloque) {
  const faits = essais(q.id), ok = trouve(q.id, q.bonne);
  return `<div class="choix">` + choix.map(([valeur, texte, img]) => {
    const essaye = faits.includes(valeur), bon = valeur === q.bonne;
    return `<button data-repondre="${q.id}" data-valeur="${valeur}" ${essaye || ok || bloque ? "disabled" : ""} class="${essaye ? (bon ? "bon" : "faux") : ""}">
      ${img ? picto(img, "dessin") : ""}<span class="texte">${texte}</span>${essaye ? picto(bon ? "oui" : "non", "marque") : ""}</button>`;
  }).join("") + "</div>";
}
const question = (q, choix, numero, bloque) => `<fieldset data-cle="${q.id}" class="${q.id === attente ? "gagnee" : ""} ${bloque ? "bloquee" : ""}"><h3>${numero ? `<span class="num">${numero}</span>` : ""}${q.titre}</h3>${boutons(q, choix, bloque)}</fieldset>`;

// Les lignes de la fiche. En mission 1 (cliquable), l'élève montre celle qui donne la réponse après une erreur.
const LIGNES = [["fabricant", "Fabricant"], ["annee", "Première sortie"], ["europe", "En Europe"], ["support", "Le jeu"]];
function donneesFiche(c, cliquable, etats = {}) {
  const textes = { fabricant: c.fabricant, annee: c.sortie, europe: c.europe, support: c.jeu };
  return `<dl class="${cliquable ? "a-relire" : ""}">` + LIGNES.map(([cle, titre]) => `<div class="${message && message.ligne === cle ? "indice" : etats[cle] || ""}"
    ${cliquable ? `data-ligne="${cle}" role="button" tabindex="0"` : ""}><dt>${titre}</dt><dd>${textes[cle]}</dd>${etats[cle] ? picto(etats[cle] === "prouvee" ? "oui" : "non", "marque") : ""}</div>`).join("") + `</dl>`;
}

const carteFixe = c => `<button data-cle="${c.id}" class="carte posee ${nouvelle === c.id ? "neuve" : ""}" data-fiche="${c.id}" aria-label="${c.nom}, ${c.annee}, relire la fiche">
  <span class="photo">${image(c)}</span><span class="nom">${c.nom}</span><span class="an">${c.annee}</span></button>`;
const carteMobile = (id, nom, an, cachee) => `<button data-cle="mobile-${id}" class="carte mobile" data-carte="${id}" aria-pressed="${choisie === id}">
  <span class="photo">${image(PAR_ID[id], cachee)}</span><span class="nom">${nom}</span><span class="an">${an}</span></button>`;

/* ---------- Afficher, changer d'écran ---------- */
let vueAffichee = null;
function afficher() {
  document.body.dataset.ecran = ecran;
  const jeu = ecran === "jeu";
  document.body.dataset.mission = jeu ? partie.mission + 1 : "";
  const vue = jeu ? [mission1, mission2, mission3, mission4, mission5][partie.mission] : { menu, fin, bonus }[ecran];
  if (vue !== vueAffichee) $("scene").innerHTML = vue(); else mettreAJour($("scene"), vue());
  vueAffichee = vue;
  if (jeu) {
    mettreAJour($("picto-mission"), dessin(MISSIONS[partie.mission].picto));
    mettreAJour($("missions"), MISSIONS.map((m, i) => `<li class="${i < partie.mission ? "faite" : ""}" ${i === partie.mission ? 'aria-current="step"' : ""}>${i < partie.mission ? dessin("oui") : ""}${i + 1}. ${m.nom}</li>`).join(""));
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
  ecran = nouvelEcran; vueAffichee = null; message = choisie = attente = nouvelle = null;
  if (ecran === "jeu" && partie.mission === 3) ouvrirAtelier();
  afficher();
  scrollTo(0, 0);
  if (ecran === "fin") {
    document.querySelectorAll("body > .paillettes").forEach(x => x.remove());
    const devant = document.createElement("canvas");
    devant.className = "paillettes devant";
    document.body.append(devant);
    lancerPaillettes(devant, { eclat: 160, duree: 2600 });
    lancerPaillettes($("pluie"), { pluie: 45 });
  }
}
function plusTard(ms, suite) { clearTimeout(minuteur); minuteur = setTimeout(suite, ms); }
