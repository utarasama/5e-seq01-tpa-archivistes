/* Les scènes qui demandent un contact : il faut partir à fond tout de suite. */
/* ---------- Le pont s'écroule ---------- */
const PONT = { debut: 24, sol: 32, recul: 26 }; // recul : vitesse à laquelle le pont tombe, entre la marche et la course
const chuteDePlanche = i => .35 + i * 4 / PONT.recul;
function decorPont(e, t) {
  e.r(0, 0, 130, 50, "#8fd3f4"); e.r(104, 4, 8, 8, "y"); e.r(106, 2, 4, 12, "y"); e.r(102, 6, 12, 4, "y");
  [[12, 6], [48, 3], [78, 10]].forEach(([x, y]) => { e.r(x + 3, y, 7, 2, "w"); e.r(x, y + 2, 14, 2, "w"); });
  e.r(20, 26, 30, 20, "#74b98a"); e.r(27, 21, 16, 5, "#74b98a"); e.r(66, 24, 34, 22, "#74b98a"); e.r(76, 19, 14, 5, "#74b98a");
  e.r(0, 45, 130, 5, "b"); for (let i = 0; i < 9; i++) e.r((i * 16 + Math.floor(performance.now() / 250)) % 134 - 4, 46 + i % 2 * 2, 5, 1, "a");
  for (const [x, l] of [[0, 24], [104, 26]]) { e.r(x, 32, l, 18, "m"); e.r(x, 32, l, 3, "v"); for (let i = 0; i < 6; i++) e.r(x + (i * 11 + 3) % (l - 3), 37 + i * 2, 3, 1, "#6b3f22"); }
  e.r(23, 23, 2, 9, "o"); e.r(103, 23, 2, 9, "o"); e.lutin("drapeau", 119, 22);
  for (let i = 0; i < 20; i++) {
    const age = t - chuteDePlanche(i), x = PONT.debut + i * 4, y = PONT.sol + (age > 0 ? 70 * age * age : t === 0 && i < 4 && clignote(performance.now() / 1000 + i * .2, .4) ? 1 : 0);
    if (y < 46) { e.r(x, y, 3, 3, i % 2 ? "m" : "c"); if (age <= 0) { e.r(x, 26, 4, 1, "o"); if (i % 4 === 0) e.r(x, 26, 1, 6, "o"); } }
    if (y >= 44) e.eclats(x, 45, age - .42, ["w", "a"], 3, 8);
  }
}
// Le héros tient en l'air un instant, comme dans les dessins animés, puis tombe.
function tomberDuPont(e, t, x, pose) {
  const vide = chuteDePlanche(Math.floor((x(t) + 4 - PONT.debut) / 4));
  let debut = vide;
  for (let k = 0; k < t; k += .02) if (k > chuteDePlanche(Math.floor((x(k) + 4 - PONT.debut) / 4))) { debut = k; break; }
  if (t < debut) { e.heros(pose(t), x(t), PONT.sol); return; }
  const ici = x(debut), chute = t - debut - .9, y = PONT.sol + (chute > 0 ? 75 * chute * chute : 0);
  if (chute <= 0) { e.heros(pose(t), ici, PONT.sol); e.exclame(ici + 3, 11); return; }
  if (y < 58) { e.heros("victoire", ici, y); if (y > 45) e.r(ici - 2, 45, 12, 5, "b"); return; } // l'eau le recouvre
  const flotte = t - debut - .9;
  e.eclats(ici + 4, 45, flotte - .55, ["w", "a", "w"], 12, 20);
  if (flotte > 1) { e.lutin("casque", ici, 43 + (clignote(t, .5) ? 1 : 0)); }
}

SCENES.pont = {
  titre: "Le pont", ...GESTES.contact,
  fiche: "Dans ce jeu, un pont s’écroule. Dès qu’on <b>effleure le manche</b>, le héros <b>court à fond</b>.",
  durees: { contact: 2.6, resistance: 3.6, capteur: 3.4 },
  phrases: { contact: "Bravo ! Le contact envoie 100 % dès qu’il se ferme : le héros court à fond.",
    resistance: "Manche peu poussé, petite valeur : la résistance fait marcher le héros trop doucement.",
    capteur: "Le capteur sent la manette bouger, pas le manche. Le héros fait coucou !" },
  dessiner(e, t, piece, signal) {
    const x = k => 30 + VITESSE * signal * k;
    decorPont(e, t);
    if (!t) e.heros("debout", 30, 32);
    else if (piece === "contact") {
      const arrivee = 78 / VITESSE;
      if (t < arrivee) { e.heros(course(t), x(t), 32); for (let i = 0; i < 3; i++) e.r(x(t) - 3 - i * 4, 30 - (i + Math.floor(t * 20)) % 3, 2, 2, "w"); }
      else { e.fete(t - arrivee); e.heros("victoire", 108, 32 - saut(t)); }
    } else if (piece === "resistance") tomberDuPont(e, t, x, doucement);
    else tomberDuPont(e, t, () => 30, k => clignote(k, .18) ? "coucou1" : "coucou2");
  },
};

/* ---------- Le rocher roule ---------- */
function rocher(e, x, y, tour) {
  for (let j = -8; j <= 8; j++) { const l = Math.round(Math.sqrt(70 - j * j)); e.r(x - l, y + j, 2 * l, 1, j < -3 ? "l" : j > 4 ? "#6d7086" : "g"); }
  for (let i = 0; i < 4; i++) { const a = tour + i * 1.57; e.r(x - 1 + Math.cos(a) * 5, y - 1 + Math.sin(a) * 5, 3, 2, "#6d7086"); }
}
SCENES.rocher = {
  titre: "Le rocher", ...GESTES.contact,
  fiche: "Dans ce jeu, un gros rocher roule vers le héros. Dès qu’on <b>effleure le manche</b>, il <b>s’enfuit à fond</b>.",
  durees: { contact: 3.6, resistance: 3.6, capteur: 3.4 },
  phrases: { contact: "Bravo ! Le contact envoie 100 % dès qu’il se ferme : le héros s’enfuit à fond.",
    resistance: "Manche peu poussé, petite valeur : le héros se promène, et le rocher le rattrape !",
    capteur: "Le capteur sent la manette bouger, pas le manche. Le héros salue le rocher !" },
  dessiner(e, t, piece, signal) {
    const sol = 38, x0 = 40, tremble = !t && clignote(horloge(), .3) ? 1 : 0, roule = Math.max(0, t - .3) * 34;
    campagne(e, sol); e.r(93, sol, 18, 50 - sol, "n"); e.lutin("drapeau", 121, sol - 10);
    const xr = Math.min(102, 10 + roule), tombe = roule > 92 ? (roule - 92) / 34 : 0, yr = sol - 8 + tombe * tombe * 90;
    const marche = k => x0 + (piece === "capteur" ? 0 : VITESSE * signal * k);
    let choc = 99; if (piece !== "contact") for (let k = 0; k < 4; k += .02) if (18 + Math.max(0, k - .3) * 34 > marche(k) + 2) { choc = k; break; }
    if (!t) e.heros("debout", x0, sol);
    else if (piece === "contact") {
      const x = Math.min(112, marche(t)), vol = (x - 84) / 28;
      if (x < 112) { e.heros(course(t), x, sol - (vol > 0 ? Math.sin(vol * Math.PI) * 9 : 0)); if (vol <= 0) for (let i = 0; i < 3; i++) e.r(x - 3 - i * 4, sol - 2 - (i + Math.floor(t * 20)) % 3, 2, 2, "w"); }
      else e.heros("victoire", 111, sol - saut(t));
    } else if (t < choc) e.heros(piece === "resistance" ? doucement(t) : coucou(t), marche(t), sol);
    else {
      // Aplati, puis il se décolle du sol en se dandinant.
      const x = marche(choc), age = t - choc;
      e.lutin("crepe", x - 3, sol - 3 - (age > 1.1 && clignote(age, .16) ? 1 : 0)); if (age > 1.1) e.etoiles(x, sol - 8, t);
    }
    if (yr < 60) rocher(e, xr, yr - tremble, roule / 8);
    if (piece === "contact" && t > 1.6) e.fete(t - 1.6);
  },
};

/* ---------- La porte se ferme ---------- */
SCENES.porte = {
  titre: "La porte", ...GESTES.contact,
  fiche: "Dans ce jeu, la porte du château se ferme. Dès qu’on <b>effleure le manche</b>, le héros <b>fonce à fond</b>.",
  durees: { contact: 2.4, resistance: 4.4, capteur: 3.2 },
  phrases: { contact: "Bravo ! Le contact envoie 100 % dès qu’il se ferme : le héros passe à temps.",
    resistance: "Manche peu poussé, petite valeur : le héros arrive trop tard et se cogne le nez !",
    capteur: "Le capteur sent la manette bouger, pas le manche. Le héros dit au revoir à la porte !" },
  dessiner(e, t, piece, signal) {
    const sol = 42, x0 = 62, ferme = 1.35, bas = t ? Math.min(sol, 13 + (sol - 13) * t / ferme) : 13 + (clignote(horloge(), .5) ? 1 : 0);
    e.r(0, 0, 130, 50, "#7c8099"); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) e.r(i * 16 - j % 2 * 8, j * 6, 15, 5, "#8d92ab");
    e.r(100, 8, 30, 34, "#ffe9a8"); e.r(0, sol, 130, 8, "o"); e.r(0, sol, 130, 2, "m"); e.lutin("tresor", 120, sol - 6);
    for (const x of [16, 48]) { e.r(x, 14, 8, 12, "r"); e.r(x + 3, 17, 2, 5, "y"); e.r(x, 26, 3, 2, "r"); e.r(x + 5, 26, 3, 2, "r"); }
    const x = x0 + (piece === "capteur" || !t ? 0 : VITESSE * signal * t), devant = piece === "contact" && x > 84;
    const grille = () => {
      for (let i = 0; i < 4; i++) e.r(97 + i * 3, 6, 2, bas - 7, "k");
      for (let y = bas - 5; y > 6; y -= 6) e.r(96, y, 13, 2, "k");
      for (let i = 0; i < 4; i++) e.r(97 + i * 3, bas - 1, 1, 1, "k");
      e.r(93, 4, 19, 5, "#5b6079"); e.r(93, 4, 3, sol - 4, "#5b6079"); if (!devant) e.r(109, 4, 3, sol - 4, "#5b6079");
    };
    grille();
    if (!t) e.heros("debout", x0, sol);
    else if (piece === "contact") {
      if (x < 84) e.heros(course(t), x, sol);
      else if (x < 112) { e.heros("glissade", x, sol); e.r(x - 5, sol - 2, 3, 2, "w"); e.r(x - 9, sol - 3, 2, 2, "l"); }
      else { e.heros("victoire", 111, sol - saut(t)); e.fete(t - 50 / VITESSE); }
    } else if (piece === "resistance") {
      const arrivee = 24 / (VITESSE * signal);
      if (t < arrivee) e.heros(doucement(t), x, sol); else { const xn = Math.round(86 - Math.min(3, (t - arrivee) * 20)); e.heros("debout", xn, sol); e.r(xn + 3, sol - 7, 2, 2, "r"); e.etoiles(xn, sol - 14, t); }
    } else { e.heros(coucou(t), x0, sol); const g = clignote(t, .18); e.r(x0 + 8, sol - (g ? 14 : 11), 4, 3, "w"); if (t > 2) for (let i = 0; i < 3; i++) if (t > 2 + i * .3) e.r(x0 + 2 + i * 3, sol - 18, 2, 2, "w"); }
    if (t > ferme) e.eclats(102, sol, t - ferme, ["w", "l"], 8, 12, 22, sol);
  },
};
