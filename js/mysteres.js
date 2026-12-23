/* Les consoles mystères du bonus : situer une console sans nom ni date grâce à 4 indices. */
// Les 4 questions d'une console mystère, dans l'ordre des indices.
for (const m of MYSTERES) m.questions = [
  { id: m.id + "-lignee", indice: m.lignee[0], aide: m.lignee[1], titre: "Quelle est sa lignée ?", bonne: m.support,
    choix: [["cartouche", "À cartouche", "cartouche"], ["disque", "À disque", "disque"]] },
  { id: m.id + "-place", indice: m.place[0], aide: m.place[1], titre: "Où va-t-elle sur la frise ?", bonne: PAR_DATE.filter(c => c.annee < m.annee).length },
  { id: m.id + "-date", indice: m.date[0], aide: m.date[1], titre: "En quelle année est-elle sortie ?", bonne: m.annee, choix: m.date[2].map(a => [a, a]) },
  { id: m.id + "-marque", indice: m.marque[0], aide: m.marque[1], titre: "Qui l’a fabriquée ?", bonne: m.marque[2], choix: m.marque[3].map(n => [n, n]) },
];

function enquete(m, texte) {
  const q = suivante(m.questions) || m.questions[3], n = m.questions.indexOf(q), [, qPlace, qDate] = m.questions, aPlacer = q === qPlace && !reussie(q);
  const trou = i => {
    if (reussie(qPlace) && i === qPlace.bonne) return `<span class="carte posee inconnue ${qPlace.id === attente ? "neuve" : ""}"><span class="photo">${image(m, true)}</span><span class="nom">Mystère</span><span class="an">${reussie(qDate) ? m.annee : "?"}</span></span>`;
    if (!aPlacer) return `<span class="trou vide"></span>`;
    const rate = essais(qPlace.id).includes(i);
    return `<button class="trou ${rate ? "faux" : ""}" data-depot="${i}" ${rate ? "disabled" : ""} aria-label="Placer la console ici">${rate ? dessin("non") : "+"}</button>`;
  };
  const frise = trou(0) + PAR_DATE.map((c, i) => carteFixe(c) + trou(i + 1)).join("");
  return `<section class="fiche plein">${consigne(aPlacer ? "Lisez l’indice, puis cliquez sur un signe + de la frise." : texte, "mystere")}
    <div class="enquete">
      ${aPlacer ? carteMobile(m.id, "Mystère", "?", true) : `<div class="portrait" data-cle="portrait-${m.id}">${image(m, true)}</div>`}
      <div class="dossier"><ol class="enveloppes">${m.questions.map((x, i) => `<li class="${reussie(x) ? "lu" : i === n ? "ouvert" : ""}">${reussie(x) ? dessin("oui") : ""}Indice ${i + 1}</li>`).join("")}</ol>
        <p class="texte-indice">${dessin("fiche")}<span>${q.indice}</span></p></div>
      ${q.choix ? question(q, q.choix) : `<fieldset class="ou ${q.id === attente ? "gagnee" : ""}"><h3>${q.titre}</h3><p><span class="plus">+</span>Cliquez sur le bon signe + de la frise.</p></fieldset>`}
    </div>
    <div class="frise-mystere ${aPlacer ? "a-placer" : ""}">${frise}</div></section>`;
}
