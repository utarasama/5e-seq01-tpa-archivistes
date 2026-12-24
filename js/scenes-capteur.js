/* Les scènes qui demandent un capteur de mouvement : il faut agiter les bras. */
/* ---------- Les chauves-souris ---------- */
function torche(e, x, y, temps, forte) {
  e.r(x, y, 1, 5, "c"); const h = clignote(temps, .12) ? 1 : 0;
  e.r(x - 1, y - 3 - h, 3, 3 + h, "t"); e.r(x, y - 2, 1, 2, "y");
  if (forte) { e.r(x - 2, y - 5 - h, 5, 5 + h, "t"); e.r(x - 1, y - 4, 3, 4, "y"); e.r(x, y - 3, 1, 2, "w"); }
}
function lueur(e, x, y, rayon) { for (let j = -rayon; j <= rayon; j += 2) { const l = Math.floor(Math.sqrt(rayon * rayon - j * j) / 2) * 2; e.r(x - l, y + j, 2 * l, 2, "rgb(255 190 90 / .16)"); } }
const chauve = (e, x, y, temps) => e.lutin(clignote(temps, .14) ? "chauve1" : "chauve2", x, y);

SCENES.chauves = {
  titre: "Les chauves-souris", ...GESTES.capteur,
  fiche: "Dans ce jeu, des chauves-souris attaquent. Quand on <b>secoue la manette</b>, le héros <b>agite sa torche</b>.",
  durees: { contact: 4, resistance: 3.8, capteur: 3 },
  phrases: { contact: "Secoué, le contact saute de 0 à 100 % : le héros avance par à-coups, comme un robot !",
    resistance: "Secouée, la résistance varie sans arrêt : le héros se balance, il danse !",
    capteur: "Bravo ! Le capteur sent la manette bouger : le héros agite sa torche." },
  dessiner(e, t, piece) {
    const sol = 43, temps = performance.now() / 1000;
    grotte(e, sol);
    const nids = [[22, 14], [88, 12], [58, 7], [104, 20]];
    const plane = (i, dx = 0) => [nids[i][0] + Math.sin(temps * 2.2 + i * 1.7) * 5 + dx, nids[i][1] + Math.cos(temps * 2.9 + i) * 3];
    if (piece === "capteur" && t) {
      const gagne = t > 1.7;
      lueur(e, 64, 28, Math.min(64, 14 + t * 30));
      if (gagne) { [[8, 30], [24, 37], [40, 24], [90, 26], [104, 37], [118, 31]].forEach(([x, y]) => e.lutin("cristal", x, y)); e.lutin("tresor", 82, sol - 6); }
      nids.forEach((n, i) => { const f = Math.max(0, t - .3 - i * .3), [x, y] = plane(i); if (f < 2) chauve(e, x + (n[0] < 60 ? -1 : 1) * f * 75, y - f * 22, temps); });
      const g = clignote(t, .16);
      if (gagne) { e.fete(t - 1.7); e.heros("victoire", 60, sol - saut(t)); torche(e, 68, sol - 14 - saut(t), t, true); }
      else {
        e.heros(g ? "victoire" : "coucou1", 60, sol); torche(e, g ? 72 : 60, sol - 14, t, true);
        for (let i = 0; i < 7; i++) e.r(59 + i * 2.2, sol - 19 - Math.sin(i / 6 * Math.PI) * 5, 2, 2, i % 2 ? "y" : "t");
      }
    } else if (piece === "contact" && t) {
      // Signal 1 pendant un quart de seconde, 0 pendant le suivant : la moitié du temps, il s'arrête net.
      const k = Math.min(t, 3.4), marche = k % .5 < .25, x = 44 + VITESSE * .5 * (Math.floor(k / .5) * .25 + Math.min(k % .5, .25)) * 2 * .5, vol = t - 1.9;
      lueur(e, x + 8, 32, 12);
      e.heros(vol > 0 ? (marche && t < 3.4 ? "nuPas" : "nu") : marche ? "pas2" : "debout", x, sol); torche(e, x + 8, sol - 8, t);
      if (marche && t < 3.4) { e.r(x - 4, sol - 7, 2, 1, "w"); e.r(x - 5, sol - 4, 3, 1, "w"); }
      [0, 1, 3].forEach(i => chauve(e, ...plane(i), temps));
      const px = vol < 0 ? 58 + (x - 58) * Math.max(0, 1 + vol) : x + vol * 24, py = vol < 0 ? 7 + (sol - 22) * Math.max(0, 1 + vol) * .75 : sol - 17 - vol * 17;
      if (vol > 0) e.lutin("casque", px, py + 5);
      chauve(e, px, py, temps);
    } else if (piece === "resistance" && t) {
      const b = Math.sin(t * 3.2), x = 58 + b * 11;
      lueur(e, x + 8, 32, 12);
      e.heros(b > .3 ? "coucou1" : b < -.3 ? "pas1" : "debout", x, sol - (Math.abs(b) > .7 ? 1 : 0)); torche(e, x + 9, sol - 12, t);
      [28, 46, 72, 92].forEach((n, i) => chauve(e, n + b * 11, 14 + i % 2 * 4 - Math.abs(b) * 3, temps));
      for (let i = 0; i < 3; i++) { const a = (t * .5 + i / 3) % 1; e.lutin("note", 38 + i * 22 + Math.sin(a * 8) * 2, 34 - a * 22); }
    } else { lueur(e, 68, 32, 12); e.heros("debout", 60, sol); torche(e, 68, sol - 8, temps); nids.forEach((n, i) => chauve(e, ...plane(i), temps)); }
  },
};

/* ---------- La clé dans l'arbre ---------- */
SCENES.arbre = {
  titre: "La clé", ...GESTES.capteur,
  fiche: "Dans ce jeu, une clé est coincée dans un arbre. Quand on <b>secoue la manette</b>, le héros <b>secoue l’arbre</b>.",
  durees: { contact: 3.8, resistance: 4, capteur: 3.4 },
  phrases: { contact: "Secoué, le contact saute de 0 à 100 % : le héros se cogne au tronc, encore et encore !",
    resistance: "Secouée, la résistance varie sans arrêt : le héros se balance… et s’endort !",
    capteur: "Bravo ! Le capteur sent la manette bouger : le héros secoue l’arbre, la clé tombe." },
  dessiner(e, t, piece) {
    const sol = 42, tronc = 66, chute = 1.4, gagne = piece === "capteur" && t > 2.1;
    const secoue = piece === "capteur" && t && t < chute + .3 ? Math.round(Math.sin(t * 26) * 2) : piece === "contact" && t && t < 3.4 && t % .5 > .16 && t % .5 < .24 ? 1 : 0;
    campagne(e, sol);
    e.lutin(gagne ? "tresor" : "coffre", 108, sol - 6);
    e.r(tronc, 22, 8, sol - 22, "o"); e.r(tronc + 2, 22, 2, sol - 22, "m"); e.r(tronc - 2, sol - 2, 12, 2, "o");
    const f = secoue; e.r(tronc - 16 + f, 11, 40, 12, "v"); e.r(tronc - 11 + f, 5, 30, 8, "v"); e.r(tronc - 4 + f, 1, 17, 5, "v"); e.r(tronc - 12 + f, 12, 9, 4, "e"); e.r(tronc + 6 + f, 7, 9, 4, "e"); e.r(tronc + 12 + f, 16, 7, 3, "e");
    const feuilles = n => { for (let i = 0; i < n; i++) { const a = (t * .7 + i * .27) % 1; e.r(tronc - 14 + i * 37 % 36 + Math.sin(a * 9) * 3, 23 + a * 18, 2, 1, i % 2 ? "e" : "v"); } };
    if (piece === "capteur" && t) {
      const c = t - chute, y = c < 0 ? 17 + (clignote(t, .1) ? 1 : 0) : Math.min(sol - 7, 17 + 90 * c * c);
      feuilles(9);
      if (!gagne) { e.lutin("cle", tronc - 9 + f, y); e.heros(clignote(t, .1) ? "coucou1" : "victoire", tronc - 11 + (c < 0 ? secoue : 0), sol); }
      else { const s = saut(t); e.heros("victoire", tronc - 14, sol - s); e.lutin("cle", tronc - 12, sol - 20 - s); e.fete(t - 2.1); }
      return;
    }
    e.lutin("cle", tronc - 9 + f, 17); if (clignote(horloge(), .6)) e.r(tronc - 6, 16, 1, 1, "w");
    if (!t) e.heros("debout", tronc - 20, sol);
    else if (piece === "contact") {
      const k = t % .5, fini = t > 3.4, avance = fini ? 0 : k < .2 ? k / .2 : Math.max(0, 1 - (k - .2) / .2);
      e.heros(parACoups(t) ? "pas2" : "debout", tronc - 18 + avance * 10, sol);
      if (!fini && k > .16 && k < .32) { e.r(tronc - 3, sol - 12, 2, 2, "y"); e.r(tronc - 1, sol - 9, 2, 2, "w"); }
      if (t > 1) { feuilles(3); e.etoiles(tronc - 18 + avance * 10, sol - 14, t); }
    } else {
      const dort = t > 2, b = Math.sin(t * 3.2), x = dort ? tronc - 9 : tronc - 13 + b * 4;
      e.heros(dort ? "dort" : b > .3 ? "pas1" : "debout", x, sol);
      if (dort) for (let i = 0; i < 2; i++) { const a = (t * .5 + i * .5) % 1; e.lutin("dodo", x - 4 - a * 5, sol - 14 - a * 13); }
    }
  },
};

/* ---------- L'abeille ---------- */
SCENES.abeille = {
  titre: "L’abeille", ...GESTES.capteur,
  fiche: "Dans ce jeu, une abeille embête le héros. Quand on <b>secoue la manette</b>, il <b>agite son casque</b> pour la chasser.",
  durees: { contact: 4, resistance: 3.8, capteur: 3 },
  phrases: { contact: "Secoué, le contact saute de 0 à 100 % : le héros bouge comme un robot, et l’abeille le pique !",
    resistance: "Secouée, la résistance varie sans arrêt : le héros se balance, l’abeille danse avec lui !",
    capteur: "Bravo ! Le capteur sent la manette bouger : le héros agite son casque, l’abeille s’en va." },
  dessiner(e, t, piece) {
    const sol = 42, x0 = 60, h = horloge();
    campagne(e, sol);
    const gagne = piece === "capteur" && t > 1.6;
    [[8, "r"], [22, "y"], [38, "p"], [86, "r"], [100, "p"], [118, "y"]].forEach(([x, c], i) => { const g = gagne ? 3 : 0, y = sol - 6 - i % 2 * 2 - g; e.r(x + 1, y + 3, 1, sol - y - 3, "v"); e.r(x, y, 3, 3, c); e.r(x + 1, y + 1, 1, 1, "w"); if (g) { e.r(x - 1, y + 1, 5, 1, c); e.r(x + 1, y - 1, 1, 5, c); } });
    const abeille = (x, y, m) => e.lutin(clignote(h, .06) ? "abeille1" : "abeille2", x, y, m);
    if (!t) { e.heros("debout", x0, sol); abeille(x0 + 2 + Math.cos(h * 3) * 14, sol - 15 + Math.sin(h * 6) * 3, Math.sin(h * 3) > 0); }
    else if (piece === "capteur") {
      const g = clignote(t, .15), fuite = Math.max(0, t - .7), s = gagne ? saut(t) : 0;
      if (gagne) e.heros("debout", x0, sol - s); else {
        e.heros("nu", x0, sol);
        const cx = g ? x0 + 9 : x0 - 8, haut = sol - 13; e.r(g ? x0 + 8 : x0 - 1, sol - 9, 1, 4, "s"); e.lutin("casque", cx - 1, haut);
        for (let i = 0; i < 6; i++) e.r(x0 - 5 + i * 3.4, sol - 17 - Math.sin(i / 5 * Math.PI) * 4, 2, 1, "w");
      }
      if (fuite < 2) abeille(x0 + 14 + fuite * 40, sol - 17 - fuite * 12 + Math.sin(t * 16) * 4, true);
      if (gagne) { e.heros("victoire", x0, sol - s); e.fete(t - 1.6); }
    } else if (piece === "contact") {
      const fini = t > 3.4, k = Math.floor(t / .25) % 4, x = fini ? x0 : x0 + [6, 6, -6, -6][k], pose = 1.6, vol = Math.max(0, 1 - t / pose);
      e.heros(parACoups(t) ? "pas2" : "debout", x, sol);
      if (t < 2.9) abeille(x + 2 + vol * 16 * Math.cos(t * 5), sol - 9 - vol * 12, false);
      else { e.r(x + 2, sol - 8, 4, 4, "r"); e.r(x + 3, sol - 7, 1, 1, "w"); abeille(x + 4 + (t - 2.9) * 30, sol - 14 - (t - 2.9) * 12, true); }
      if (t > 2.9 && t < 3.7) e.exclame(x + 3, sol - 20);
    } else {
      const b = Math.sin(t * 3.2), x = x0 + b * 11;
      e.heros(b > .3 ? "coucou1" : b < -.3 ? "pas1" : "debout", x, sol - (Math.abs(b) > .7 ? 1 : 0));
      abeille(x0 + 2 + b * 11, sol - 20 - Math.abs(b) * 3, b > 0);
      for (let i = 0; i < 3; i++) { const a = (t * .5 + i / 3) % 1; e.lutin("note", 38 + i * 22 + Math.sin(a * 8) * 2, 34 - a * 22); }
    }
  },
};
