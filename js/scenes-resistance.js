/* Les scènes qui demandent une résistance : il faut avancer doucement. */
/* ---------- Le dragon dort ---------- */
// etat : "dort", "regarde" ou "souffle". Le museau est en x, posé sur le sol.
function dragon(e, x, sol, temps, etat) {
  const s = etat === "dort" && clignote(temps, .9) ? 1 : 0, y = sol - 20, leve = etat === "souffle" ? 6 : etat === "regarde" ? 2 : 0;
  e.r(x + 42, sol - 6, 12, 6, "d"); e.r(x + 51, sol - 10, 5, 7, "d"); e.r(x + 53, sol - 14, 4, 5, "e"); e.r(x + 52, sol - 16, 6, 2, "r"); // queue
  e.r(x + 17, y + 6 - s, 27, 14 + s, "e"); e.r(x + 20, y + 3 - s, 20, 4, "e"); e.r(x + 14, y + 10 - s, 32, 10 + s, "e"); // corps
  for (let i = 0; i < 5; i++) { e.r(x + 19 + i * 5, y + 1 - s + (i % 4 ? 0 : 2), 3, 3, "t"); e.r(x + 20 + i * 5, y - 1 - s + (i % 4 ? 0 : 2), 1, 2, "t"); } // crête
  e.r(x + 25, y + 7 - s, 12, 7, "d"); e.r(x + 27, y + 14 - s, 8, 2, "d"); e.r(x + 17, sol - 3, 24, 3, "i"); // aile, ventre
  e.r(x + 14, sol - 3, 7, 3, "d"); e.r(x + 37, sol - 3, 8, 3, "d");
  const t = sol - 11 - leve;
  if (leve) e.r(x + 11, t + 5, 8, 8, "e");
  e.r(x + 4, t, 13, 11, "e"); e.r(x, t + 4, 6, 7, "e"); e.r(x + 13, t - 4, 2, 4, "i"); e.r(x + 9, t - 3, 2, 3, "i"); // tête, cornes
  e.r(x + 1, t + 5, 1, 1, "n");
  if (etat === "souffle") { e.r(x, t + 8, 10, 4, "#5a1424"); e.r(x + 3, t + 11, 13, 3, "e"); e.r(x + 1, t + 8, 1, 2, "i"); e.r(x + 5, t + 8, 1, 1, "i"); e.r(x + 4, t + 10, 1, 1, "i"); } // gueule ouverte
  else e.r(x + 1, t + 9, 8, 1, "d");
  if (etat === "dort") e.r(x + 6, t + 4, 4, 1, "n"); else { e.r(x + 6, t + 2, 5, 4, "y"); e.r(x + 7, t + 3, 2, 2, "n"); }
  if (etat === "dort") for (let i = 0; i < 2; i++) { const a = (temps * .5 + i * .5) % 1; e.lutin("dodo", x + 3 - a * 5 + i * 2, t - 5 - a * 13); }
}

// Le feu : de gros blocs qui partent du fond de la gueule et s'élargissent. age = secondes depuis le début, sur une seconde.
// Chaque nombre est la demi-hauteur d'un bloc, de la gueule vers le héros. Deux dessins alternent pour que le feu vacille.
const FEU = [
  { r: [1, 2, 2, 3, 4, 6, 6, 4], t: [1, 1, 1, 2, 3, 4, 4], y: [0, 1, 1, 1, 2, 2] },
  { r: [1, 2, 2, 3, 5, 6, 5, 3], t: [1, 1, 1, 2, 3, 4, 3], y: [0, 1, 1, 2, 2, 1] },
];
function feu(e, x, y, age) {
  const BLOC = 4, fin = Math.min(8, Math.floor(age * 28)), debut = Math.floor(Math.max(0, age - .75) * 35), dessin = FEU[clignote(age, .1) ? 0 : 1];
  ["r", "t", "y"].forEach((c, retrait) => dessin[c].forEach((h, i) => {
    if (i < debut || i >= Math.max(1, fin - retrait) || !h) return;
    if (i === debut && debut) h = Math.max(1, h - 2); // la queue du feu, quand il quitte la gueule
    e.r(x - BLOC * (i + 1), y - h, BLOC, 2 * h, c);
  }));
  // Deux braises s'échappent au bout.
  if (fin === 8) for (const [c, haut, retard] of [["t", -7, 0], ["r", 3, .2]]) { const a = (age * 2.5 + retard) % .4 / .4; e.r(x - 34 - a * 8, y + haut - a * 3, 3, 3, c); }
}

SCENES.dragon = {
  titre: "Le dragon", ...GESTES.resistance,
  fiche: "Dans ce jeu, un dragon dort. Quand on <b>pousse un peu le manche</b>, le héros <b>marche sans bruit</b>.",
  durees: { contact: 4, resistance: 5.8, capteur: 4 },
  phrases: { contact: "Le contact ne connaît que 0 ou 100 % : le héros court à fond et réveille le dragon !",
    resistance: "Bravo ! Manche un peu poussé, petite valeur : le héros marche sans bruit.",
    capteur: "Le capteur sent la manette bouger, pas le manche. Le héros agite les bras !" },
  dessiner(e, t, piece, signal) {
    const sol = 41, temps = performance.now() / 1000, nez = 52;
    grotte(e, sol);
    const arrivee = 94 / (VITESSE * signal || 1), gagne = piece === "resistance" && t > arrivee;
    e.lutin(gagne ? "tresor" : "coffre", 118, sol - 6);
    if (!t) { dragon(e, nez, sol, temps, "dort"); e.heros("debout", 14, sol); }
    else if (piece === "resistance") {
      dragon(e, nez, sol, temps, "dort");
      if (gagne) { e.fete(t - arrivee); e.heros("victoire", 107, sol - saut(t)); } else e.heros(doucement(t), 14 + VITESSE * signal * t, sol);
    } else if (piece === "contact") {
      const x = Math.min(36, 14 + VITESSE * signal * t), etat = t < .6 ? "dort" : t < 1.5 ? "regarde" : t < 2.5 ? "souffle" : t < 3.4 ? "regarde" : "dort";
      dragon(e, nez, sol, temps, etat);
      if (t < .5) e.heros(course(t), x, sol);
      else if (t < 1.8) { e.heros(t > 1.4 ? "victoire" : "debout", x, sol); e.eclats(x + 6, sol - 1, t - .5, ["#b9a6c9", "w"], 6, 12, 22, sol); if (t > .7) e.exclame(x + 3, 21); }
      else { e.heros(clignote(t, .35) ? "suie" : "suieYeux", x, sol); for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3) % 1; e.r(x + 2 + i * 2, sol - 13 - a * 14, 2, 2, "g"); } }
      if (etat === "souffle") feu(e, nez + 6, sol - 7, t - 1.5);
    } else {
      const etat = t < 1.1 ? "dort" : t < 3.6 ? "regarde" : "dort", vol = t - 2.5;
      dragon(e, nez, sol, temps, etat);
      e.heros(t > 2.5 ? "nu" : clignote(t, .2) ? "victoire" : clignote(t, .4) ? "coucou1" : "coucou2", 14, sol);
      if (t > 1.9 && t < 3) for (let i = 0; i < 6; i++) { const f = (t - 1.9) * 1.3 - i * .06; if (f > 0 && f < 1) e.r(nez - 4 - f * 36, sol - 9 - f * (i % 3 * 5 - 2), 2 + f * 2, 2 + f,  i % 2 ? "l" : "w"); }
      if (vol > 0) e.lutin("casque", Math.max(1, 14 - vol * 22), Math.min(sol - 2, sol - 11 - vol * 26 + vol * vol * 60));
    }
  },
};

/* ---------- La glace fine ---------- */
SCENES.glace = {
  titre: "La glace", ...GESTES.resistance,
  fiche: "Dans ce jeu, la glace du lac est très fine. Quand on <b>pousse un peu le manche</b>, le héros <b>avance doucement</b>.",
  durees: { contact: 3.8, resistance: 5.4, capteur: 3.2 },
  phrases: { contact: "Le contact ne connaît que 0 ou 100 % : le héros fonce, et la glace craque !",
    resistance: "Bravo ! Manche un peu poussé, petite valeur : le héros traverse sans casser la glace.",
    capteur: "Le capteur sent la manette bouger, pas le manche. Le héros gesticule et glisse !" },
  dessiner(e, t, piece, signal) {
    const sol = 38, x0 = 26, casse = 1, x = x0 + VITESSE * signal * t;
    e.r(0, 0, 130, 50, "#bfe3f7"); e.r(8, 22, 30, 16, "w"); e.r(14, 16, 16, 6, "w"); e.r(60, 20, 40, 18, "#dff1fb"); e.r(70, 13, 18, 7, "#dff1fb");
    for (const a of [4, 112]) { e.r(a + 5, 30, 3, 8, "o"); e.r(a, 24, 13, 6, "e"); e.r(a + 2, 18, 9, 6, "e"); e.r(a + 2, 18, 9, 2, "w"); e.r(a, 24, 13, 2, "w"); }
    e.r(0, sol, 130, 12, "b"); e.r(0, sol, 22, 12, "w"); e.r(108, sol, 22, 12, "w"); e.r(22, sol, 86, 3, "#e8f8ff"); e.r(22, sol + 3, 86, 1, "a");
    for (let i = 0; i < 14; i++) e.r((i * 31 + Math.sin(horloge() + i) * 3) % 130, (i * 11 + horloge() * 9) % 38, 1, 1, "w");
    e.lutin("drapeau", 121, sol - 10);
    if (!t) e.heros("debout", x0, sol);
    else if (piece === "resistance") {
      const arrivee = 85 / (VITESSE * signal);
      if (t < arrivee) { e.heros(clignote(t, .4) ? "debout" : "pas1", x, sol); if (clignote(t, .8)) e.r(x - 5, sol - 1, 3, 1, "a"); } else { e.heros("victoire", 110, sol - saut(t)); e.fete(t - arrivee); }
    } else if (piece === "contact") {
      const xc = x0 + VITESSE * signal * casse, fente = Math.min(t, casse) * VITESSE;
      for (let i = 0; i < fente / 6; i++) { e.r(x0 + i * 6, sol + i % 2, 4, 1, "b"); e.r(x0 + 3 + i * 6, sol + 1, 1, 2, "b"); }
      if (t < casse) e.heros(course(t), x, sol);
      else {
        const age = t - casse;
        e.r(xc - 6, sol, 22, 4, "b"); e.r(xc - 8, sol - 1, 3, 2, "#e8f8ff"); e.r(xc + 15, sol - 1, 3, 2, "#e8f8ff");
        if (age < .35) { e.heros("victoire", xc, sol + age * 40); e.r(xc - 6, sol, 22, 12, "b"); } // il s'enfonce : l'eau le recouvre
        e.eclats(xc + 4, sol, age - .15, ["w", "a", "#e8f8ff"], 12, 20);
        if (age > 1.2) { // le glaçon remonte
          const y = sol + 9 - Math.min(9, (age - 1.2) * 30) + (clignote(t, .5) ? 1 : 0);
          e.r(xc - 3, y - 9, 14, 14, "#d6f3ff"); e.heros("debout", xc, y + 4); e.r(xc - 3, y - 9, 14, 14, "rgb(127 212 255 / .55)"); e.r(xc - 2, y - 8, 2, 4, "w"); e.r(xc, y - 8, 2, 1, "w"); e.r(xc - 3, sol, 14, y + 5 - sol, "rgb(58 134 200 / .7)");
        }
      }
    } else {
      const chute = t - 1.3;
      if (chute < 0) e.heros(clignote(t, .15) ? "victoire" : "coucou1", x0 + Math.sin(t * 14) * 1.5, sol);
      else { const g = x0 + 16 * (1 - Math.exp(-chute * 2)); e.heros("assis", g, sol - (chute < .2 ? 3 : 0)); e.etoiles(g, sol - 11, t); e.eclats(x0 + 4, sol, chute, ["w", "#e8f8ff"], 6, 9, 22, sol); }
    }
  },
};

/* ---------- La pile d'œufs ---------- */
SCENES.oeufs = {
  titre: "Les œufs", ...GESTES.resistance,
  fiche: "Dans ce jeu, le héros porte une pile d’œufs. Quand on <b>pousse un peu le manche</b>, il <b>marche tout doucement</b>.",
  durees: { contact: 3.4, resistance: 5.6, capteur: 4 },
  phrases: { contact: "Le contact ne connaît que 0 ou 100 % : le héros démarre trop vite. Omelette !",
    resistance: "Bravo ! Manche un peu poussé, petite valeur : le héros marche sans casser un œuf.",
    capteur: "Le capteur sent la manette bouger, pas le manche. Le héros jongle avec les œufs… et les rate !" },
  dessiner(e, t, piece, signal) {
    const sol = 41, x0 = 18, nid = 112, x = x0 + VITESSE * signal * t, N = 4;
    campagne(e, sol, "#8cc98a");
    e.r(44, sol - 17, 24, 17, "r"); e.r(42, sol - 20, 28, 4, "#a53022"); e.r(47, sol - 23, 18, 3, "#a53022"); e.r(52, sol - 10, 8, 10, "w"); e.r(53, sol - 9, 6, 9, "o"); // la ferme
    for (let i = 0; i < 5; i++) { e.r(76 + i * 7, sol - 6, 2, 6, "c"); e.r(74 + i * 7, sol - 5, 7, 1, "c"); }
    const panier = plein => { if (plein) for (let i = 0; i < N; i++) e.lutin("oeuf", nid + 1 + i * 3, sol - 8 - i % 2); e.r(nid, sol - 5, 15, 5, "c"); for (let i = 0; i < 5; i++) e.r(nid + i * 3, sol - 4 + i % 2 * 2, 2, 1, "m"); };
    const pile = (px, y, tangue) => { for (let i = 0; i < N; i++) e.lutin("oeuf", px + 2 + Math.sin(t * 4) * tangue * (i + 1) * .8, y - 4 - i * 4); };
    if (!t) { panier(false); e.heros("victoire", x0, sol); pile(x0, sol - 11, 0); }
    else if (piece === "resistance") {
      const arrivee = 82 / (VITESSE * signal);
      panier(t > arrivee);
      if (t < arrivee) { e.heros(clignote(t, .28) ? "porte1" : "porte2", x, sol); pile(x, sol - 11, 1); } else { e.heros("victoire", 100, sol - saut(t)); e.fete(t - arrivee); }
    } else if (piece === "contact") {
      panier(false);
      const stop = .5, choc = .85, xa = x0 + VITESSE * signal * Math.min(t, stop);
      e.heros(t < stop ? course(t) : t < choc + .3 ? "victoire" : "debout", xa, sol);
      // Le héros part d'un coup : les trois œufs du haut tombent là où ils étaient, sans le suivre.
      for (let i = 1; i < N; i++) {
        const haut = sol - 15 - i * 4, sous = sol - 4, age = Math.max(0, t - .12), fin = Math.sqrt((sous - haut) / 85), cote = [0, 1, -9, 10][i];
        if (age < fin) e.lutin("oeuf", x0 + 2 + cote * age / fin, haut + 85 * age * age);
        else { e.lutin("flaque", x0 + cote, sol - 2); e.eclats(x0 + 4 + cote, sol - 2, age - fin, ["w", "y"], 5, 10, 22, sol); }
      }
      // Celui du bas reste sur sa tête, saute quand il freine, et se casse.
      if (t < choc) { const f = Math.max(0, (t - stop) / (choc - stop)); e.lutin("oeuf", xa + 2, sol - 15 - Math.sin(f * Math.PI) * 7); }
      else { e.lutin("omelette", xa - 1, sol - 13); e.eclats(xa + 4, sol - 11, t - choc, ["w", "y"], 5, 10, 22, sol); const c = Math.min(6, (t - choc) * 3); e.r(xa, sol - 10, 1, c, "w"); e.r(xa + 7, sol - 10, 1, c * .7, "w"); e.r(xa + 3, sol - 10, 2, Math.min(2, c * .5), "y"); }
    } else {
      panier(false);
      e.heros(t > 2.9 ? "debout" : clignote(t, .16) ? "coucou1" : "victoire", x0, sol);
      for (let i = 0; i < N; i++) {
        const fin = 1.5 + i * .4, cible = [x0 - 14, x0 + 14, x0 - 6, x0 + 1][i];
        const tour = (Math.min(t, fin) * 1.1 + i / N) % 1, ox = x0 - 6 + tour * 16, oy = sol - 12 - Math.sin(tour * Math.PI) * 18; // sa place quand le héros jongle
        if (t < fin) e.lutin("oeuf", ox, oy);
        else if (t < fin + .35) { const f = (t - fin) / .35; e.lutin("oeuf", ox + (cible + 2 - ox) * f, oy + ((i < 3 ? sol - 4 : sol - 13) - oy) * f * f); }
        else if (i < 3) { e.lutin("flaque", cible, sol - 2); e.eclats(cible + 4, sol - 2, t - fin - .35, ["w", "y"], 6, 9, 22, sol); }
        else { e.lutin("omelette", x0 - 1, sol - 13); e.eclats(x0 + 4, sol - 11, t - fin - .35, ["w", "y"], 6, 9, 22, sol); }
      }
    }
  },
};
