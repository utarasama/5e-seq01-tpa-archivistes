{
  // ---------- Dessins en pixels : une lettre = une couleur ----------
  const COULEURS = { y: "#ffd23f", o: "#5b4636", s: "#f2b98c", k: "#22223b", b: "#3a86c8", r: "#d8402f",
    w: "#ffffff", g: "#8d99ae", l: "#c9cede", v: "#2f8a4b" };
  const DESSINS = {
    heros: ["..yyyy..", ".yyyyyy.", ".osssso.", ".skssks.", ".ssssss.", "..bbbb..", ".bbbbbb.", "s.bbbb.s", "..bkkb..", "..k..k..", ".oo..oo."],
    drapeau: ["krrrrrrr", "krrrrrrr", "krrrrr..", "krrr....", "k.......", "k.......", "k.......", "k.......", "k.......", "k......."],
    loupe: ["..kkkk....", ".kwwwwk...", "kwwwwwwk..", "kwwwwwwk..", "kwwwwwwk..", "kwwwwwwk..", ".kwwwwk...", "..kkkkkk..", "......kkk.", ".......kkk"],
    cartouche: ["kkkkkkkkkkkk", "kggggggggggk", "kgkkkkkkkkgk", "kgkyyyyyykgk", "kgkyyrryykgk", "kgkyrrrrykgk", "kgkyyrryykgk", "kgkkkkkkkkgk", "kggggggggggk", "kkgggggggkkk", ".kykykykyk..", ".kkkkkkkkk.."],
    disque: ["....kkkk....", "..kkllllkk..", ".kllllwwllk.", ".kllllwwwlk.", "klllkkkkwllk", "kllkwwwwkllk", "kllkwwwwkllk", "kllwkkkklllk", ".klwwwllllk.", ".kllwwllllk.", "..kkllllkk..", "....kkkk...."],
    souris: ["..kkkk..", ".kwkkwk.", "kwwkkwwk", "kwwkkwwk", "kwwwwwwk", "kwwwwwwk", "kwwwwwwk", "kwwwwwwk", ".kwwwwk.", "..kkkk.."],
    oui: [".......vv", "......vvv", "vv...vvv.", "vvv.vvv..", ".vvvvv...", "..vvv....", "...v....."],
    non: ["rr...rr", "rrr.rrr", ".rrrrr.", "..rrr..", ".rrrrr.", "rrr.rrr", "rr...rr"],
  };
  const dessin = nom => {
    const d = DESSINS[nom];
    return `<svg class="pixels" viewBox="0 0 ${d[0].length} ${d.length}" aria-hidden="true">` + d.map((ligne, y) =>
      [...ligne].map((c, x) => COULEURS[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${COULEURS[c]}"/>` : "").join("")).join("") + "</svg>";
  };

  const $ = id => document.getElementById(id);
  const MISSIONS = ["Enquêter", "Classer", "Regrouper", "Mystère"];
  const SUPPORTS = { cartouche: "Cartouche", disque: "Disque" };
  const QUESTIONS = {
    annee: { consigne: "Cherchez l’année de la première sortie.", aide: "Pas tout à fait. Relisez la ligne « Première sortie »." },
    support: { consigne: "Cherchez le support du jeu : cartouche ou disque ?", aide: "Pas tout à fait. Relisez la ligne « Le jeu »." },
  };

  // ---------- Etat, gardé si la page est rechargée par erreur, effacé à la fermeture ----------
  const CLE = "archivistes-mission-1";
  const neuf = () => ({ ouverte: CONSOLES[0].id, essais: {}, tour: 0 });
  let etat = neuf();
  try { etat = JSON.parse(sessionStorage.getItem(CLE)) || etat; } catch { /* stockage indisponible : on continue sans */ }
  const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* idem */ } };

  let erreur = null; // la question qui vient d'être ratée
  const essais = (id, question) => etat.essais[id + "-" + question] || [];
  const trouve = (c, question) => essais(c.id, question).includes(c[question]);
  const complete = c => trouve(c, "annee") && trouve(c, "support");
  const reste = () => CONSOLES.filter(c => !complete(c));

  // ---------- Affichage ----------
  function dessinerEtageres() {
    $("etageres").innerHTML = CONSOLES.map(c => {
      const fini = complete(c);
      return `<button class="case" id="case-${c.id}" data-ouvrir="${c.id}" aria-pressed="${etat.ouverte === c.id}">
        <span class="photo"><img src="${IMAGES[c.id]}" alt=""></span>
        ${fini ? `<span class="tampon">${dessin("oui")}</span>` : ""}
        <span class="planche"><span>${c.nom}</span>
          ${fini ? `<span class="bilan">${c.annee} ${dessin(c.support)}</span>` : `<span class="inconnu">à enquêter</span>`}</span>
      </button>`;
    }).join("");
  }

  function question(c, cle, numero, titre, choix) {
    const faits = essais(c.id, cle), ok = trouve(c, cle);
    return `<fieldset><h3><span class="num">${numero}</span>${titre}</h3><div class="choix">` + choix.map(({ valeur, texte, image }) => {
      const essaye = faits.includes(valeur), bon = valeur === c[cle];
      return `<button id="${cle}-${valeur}" data-question="${cle}" data-valeur="${valeur}" ${essaye || ok ? "disabled" : ""} class="${essaye ? (bon ? "bon" : "faux") : ""}">
        ${image ? `<span class="dessin">${dessin(image)}</span>` : ""}<span class="texte">${texte}</span>
        ${essaye ? `<span class="marque">${dessin(bon ? "oui" : "non")}</span>` : ""}</button>`;
    }).join("") + "</div></fieldset>";
  }

  function consigne(c) {
    if (complete(c)) return `<div class="consigne juste" role="status">${dessin("oui")}<span>Bravo, la fiche est complète !</span>
      <button class="action" id="suivant" data-suivant>${reste().length ? "Fiche suivante" : "Terminer"}</button></div>`;
    if (erreur) return `<div class="consigne erreur" role="status">${dessin("non")}<span>${QUESTIONS[erreur].aide}</span></div>`;
    const cle = trouve(c, "annee") ? "support" : "annee";
    return `<div class="consigne" role="status">${dessin("loupe")}<span>${QUESTIONS[cle].consigne}</span></div>`;
  }

  function dessinerFiche() {
    const c = CONSOLES.find(x => x.id === etat.ouverte);
    if (!c) {
      $("fiche").innerHTML = `<div class="fin"><div class="scene">${dessin("drapeau")}</div><h2>Mission 1 réussie !</h2>
        <p>Vos 8 fiches sont complètes. Regardez les étagères : quelles consoles ont le même support ?</p>
        <button class="action" id="recommencer" data-recommencer>Recommencer la mission</button></div>`;
      return;
    }
    const ligne = (titre, texte, cle) => `<div class="${cle && erreur === cle ? "indice" : ""}"><dt>${titre}</dt><dd>${texte}</dd></div>`;
    $("fiche").innerHTML = consigne(c) + `
      <div class="haut">
        <div class="portrait"><img src="${IMAGES[c.id]}" alt="Photo de la console ${c.nom}"></div>
        <div>
          <div class="entete"><h2>${c.nom}</h2><span class="souris">${dessin("souris")}Élève ${etat.tour % 2 + 1}</span></div>
          <dl>${ligne("Fabricant", c.fabricant)}${ligne("Première sortie", c.sortie, "annee")}${ligne("En Europe", c.europe)}${ligne("Le jeu", c.jeu, "support")}</dl>
        </div>
      </div>
      <div class="questions">
        ${question(c, "annee", 1, "Année de la première sortie", c.choix.map(a => ({ valeur: a, texte: a })))}
        ${question(c, "support", 2, "Support du jeu", Object.keys(SUPPORTS).map(s => ({ valeur: s, texte: SUPPORTS[s], image: s })))}
      </div>`;
  }

  function avancerHeros() {
    const h = $("heros"), avance = String((CONSOLES.length - reste().length) / CONSOLES.length);
    if (h.style.getPropertyValue("--avance") === avance) return;
    h.style.setProperty("--avance", avance);
    h.classList.remove("marche"); void h.offsetWidth; h.classList.add("marche");
  }

  function afficher(focus) {
    dessinerEtageres(); dessinerFiche(); avancerHeros(); garder();
    if (focus && $(focus)) $(focus).focus({ preventScroll: true });
  }

  // ---------- Actions des élèves ----------
  function ouvrir(id) {
    etat.ouverte = id; erreur = null;
    afficher("case-" + id);
    if (matchMedia("(max-width: 899px)").matches) $("fiche").scrollIntoView({ block: "start" });
  }
  function repondre(cle, texte) {
    const c = CONSOLES.find(x => x.id === etat.ouverte), valeur = cle === "annee" ? Number(texte) : texte;
    etat.essais[c.id + "-" + cle] = [...essais(c.id, cle), valeur];
    erreur = valeur === c[cle] ? null : cle;
    afficher(complete(c) ? "suivant" : null);
  }
  function suivant() {
    // La souris change de main à chaque fiche terminée.
    etat.tour++;
    const i = CONSOLES.findIndex(c => c.id === etat.ouverte);
    const prochaine = [...CONSOLES.slice(i + 1), ...CONSOLES.slice(0, i)].find(c => !complete(c));
    ouvrir(prochaine ? prochaine.id : "fin");
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.ouvrir) ouvrir(b.dataset.ouvrir);
    else if (b.dataset.question) repondre(b.dataset.question, b.dataset.valeur);
    else if ("suivant" in b.dataset) suivant();
    else if ("recommencer" in b.dataset) { etat = neuf(); erreur = null; afficher(); }
  });

  $("picto-mission").innerHTML = dessin("loupe");
  $("missions").innerHTML = MISSIONS.map((m, i) => `<li ${i ? "" : 'aria-current="step"'}>${i + 1}. ${m}</li>`).join("");
  $("heros").innerHTML = dessin("heros");
  $("drapeau").innerHTML = dessin("drapeau");
  afficher();
}
