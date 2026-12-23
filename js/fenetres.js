/* Les fenêtres : explications, réussites et fiches des consoles. */
// Un petit exemple animé par mission, puis ceux des deux défis du bonus.
const EXEMPLES = [
  `<div class="ex ex1"><span class="ligne">Première sortie : mai <b>1975</b></span><span class="rep">1972</span><span class="rep bonne">1975</span><i>${dessin("main")}</i></div>`,
  `<div class="ex ex2"><span class="rep">1970</span><span class="rep creux"></span><span class="rep">1980</span><i><span class="rep">1975</span>${dessin("main")}</i></div>`,
  `<div class="ex ex3"><span class="boite">${dessin("cartouche")}</span><span class="boite">${dessin("disque")}</span><i><span class="rep">${dessin("disque")}</span>${dessin("main")}</i></div>`,
  `<div class="ex ex7"><span class="ligne">On pousse : le jouet <b>avance</b></span><span class="boite trou-mot"></span><i><span class="rep">Moteur</span>${dessin("main")}</i></div>`,
  `<div class="ex ex6"><span class="ligne trou-mot"></span><span class="ligne">Un objet pour jouer</span><i><span class="rep">Jouet</span>${dessin("main")}</i></div>`,
  `<div class="ex ex5"><span class="ligne">Cette console sort en 1980.</span><span class="rep">Vrai</span><span class="rep choisie">Faux</span><span class="ligne bonne">Première sortie : <b>1975</b></span><i>${dessin("main")}</i></div>`,
  `<div class="ex ex4"><span class="ligne">Elle sort 2 ans avant 1977.</span><span class="rep">1979</span><span class="rep bonne">1975</span><i>${dessin("main")}</i></div>`,
];
const LECTURE = 1000; // temps de lecture imposé au début de chaque mission, en millisecondes
let apresPopup = null, lecture = 0;
function popup(contenu, { classe = "", action = null } = {}) {
  apresPopup = action;
  const d = $("popup");
  d.className = classe;
  d.innerHTML = contenu;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  // Au début d'une mission, le bouton reste gris un instant : un double-clic ne fait pas sauter la consigne.
  clearTimeout(lecture);
  const b = d.querySelector("[data-lecture]");
  if (b) lecture = setTimeout(() => { b.disabled = false; b.focus(); }, LECTURE);
}
// Fermer (bouton, Echap) fait toujours la suite prévue : aucun élève ne reste bloqué.
function fermerPopup() {
  if ($("popup").querySelector("[data-lecture]:disabled")) return;
  const suite = apresPopup;
  apresPopup = null;
  $("popup").close();
  if (suite) suite();
}
const valider = texte => `<button class="action grande" data-fermer autofocus>${texte}</button>`;
const validerConsigne = texte => `<button class="action grande" data-fermer data-lecture disabled>${texte}</button>`;

function popupBut(texteBouton, action) {
  popup(`<p class="surtitre">Votre mission</p><h2>Rangez les archives du jeu vidéo&nbsp;!</h2>
    <p class="intro">Retrouvez ce qui a changé et ce qui est resté pareil dans les consoles.</p>
    <ol class="vignettes">${MISSIONS.map((m, i) => `<li>${picto(m.picto, "dessin")}<b>${i + 1}. ${m.nom}</b><span>${m.but}</span></li>`).join("")}</ol>
    <p class="astuce">${dessin("souris")}<span>Vous êtes deux : l’écran indique qui prend la souris. Il n’y a rien à écrire.</span></p>${valider(texteBouton)}`, { action });
}
function tuto(surtitre, but, etapes, exemple, bouton, { action = null, lien = "" } = {}) {
  popup(`<p class="surtitre">${surtitre}</p><h2>${but}</h2>${lien ? `<p class="lien">${lien}</p>` : ""}
    <div class="explication"><ol class="etapes">${etapes.map(([p, t]) => `<li>${picto(p, "dessin")}<span>${t}</span></li>`).join("")}</ol>
    <figure><figcaption>Exemple</figcaption>${EXEMPLES[exemple]}</figure></div>${bouton === "Commencer" ? validerConsigne(bouton) : valider(bouton)}`, { action });
}
function popupMission(depart = true) {
  const i = partie.mission, m = MISSIONS[i];
  tuto(`Mission ${i + 1} sur ${MISSIONS.length} : ${m.nom}`, m.but, m.etapes, i, depart ? "Commencer" : "Reprendre", { lien: m.lien });
}

const arrivee = `<canvas class="paillettes" id="eclat" aria-hidden="true"></canvas><div class="arrivee">${picto("victoire", "champion")}${picto("drapeau", "mat")}</div>`;
const devoilee = m => `<div class="revelation"><div class="portrait">${image(m)}</div><div><h3>C’était la ${m.nom}</h3>${donneesFiche(m)}</div></div>`;
function feter(contenu, action) {
  popup(arrivee + contenu, { classe: "reussite", action });
  lancerPaillettes($("eclat"), { eclat: 70, duree: 1000 });
}
function popupReussite() {
  const i = partie.mission, m = MISSIONS[i], dernier = i === MISSIONS.length - 1;
  feter(`<h2>Mission ${i + 1} réussie !</h2><p class="intro">${m.trouve}</p>${i === 3 ? bilanManettes() : ""}
    <ol class="etoiles" aria-label="${i + 1} missions réussies sur ${MISSIONS.length}">${MISSIONS.map((x, k) => `<li class="${k <= i ? "faite" : ""}">${dessin(x.picto)}</li>`).join("")}</ol>
    ${valider(dernier ? "Terminer le TP" : "Mission suivante")}`, missionSuivante);
}
function popupFiche(c) {
  popup(`<div class="revelation"><div class="portrait">${image(c)}</div><div><h2>${c.nom}</h2>${donneesFiche(c)}</div></div>${valider("Fermer")}`);
}
