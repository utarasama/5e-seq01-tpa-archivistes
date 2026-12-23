/* Les scènes de la mission « Restaurer » : de vieux jeux en 130 × 50 gros pixels.
   Une scène = un objet de SCENES. Pour en ajouter une : ses textes, puis dessiner(e, t, piece, signal).
   t = secondes écoulées depuis le geste (0 = le héros attend). signal = ce que la pièce envoie, de 0 à 1.
   La vitesse du héros est toujours VITESSE × signal : elle a donc le même maximum avec toutes les pièces. */
const LARGEUR = 130, HAUTEUR = 50, VITESSE = 45;
const TEINTES = { ...COULEURS, n: "#14142a", t: "#ff8c1a", p: "#8e5bd0", m: "#a8653a", c: "#c57f4b", e: "#4aa564", d: "#2c6e49", i: "#fff3b0", a: "#7fd4ff", q: "#474a6b", u: "#77777f", h: "#55555f" };

const LUTINS = {
  debout: DESSINS.heros,
  pas1: [...DESSINS.heros.slice(0, 8), "..bkkb..", "...kk...", "..oooo.."],
  pas2: [...DESSINS.heros.slice(0, 7), ".sbbbbs.", "..bkkb..", ".k....k.", "oo....oo"],
  victoire: DESSINS.victoire,
  coucou1: ["...yyyy..s", "..yyyyyy.s", "..osssso.b", "..skssks.b", "..ssssssbb", "..bbbbbbb.", ".b.bbbb...", ".s.bbbb...", "...bkkb...", "...k..k...", "..oo..oo.."],
  coucou2: ["...yyyy...", "..yyyyyy..", "..osssso.s", "..skssks.s", "..ssssssbb", "..bbbbbbb.", ".b.bbbb...", ".s.bbbb...", "...bkkb...", "...k..k...", "..oo..oo.."],
  casque: ["..yyyy..", ".yyyyyy."],
  tetenue: ["........", "..oooo..", ".oooooo."],
  chauve1: ["p.......p", "pp.ppp.pp", "ppprprppp", "..ppppp..", "...p.p..."],
  chauve2: ["...p.p...", "..ppppp..", ".pprprpp.", "ppppppppp", "pp.....pp"],
  note: ["..www", "..w.w", "..w..", "www..", "www.."],
  dodo: ["www", "..w", ".w.", "w..", "www"],
  coffre: [".kkkkkkkk.", "kccccccccck".slice(0, 10), "kmmmyymmmk", "kkkkyykkkk", "kmmmmmmmmk", "kkkkkkkkkk"],
  tresor: ["..yiyyiy..", ".yyiyyyyy.", "kyyyyiyyyk", "kkkkyykkkk", "kmmmmmmmmk", "kkkkkkkkkk"],
  cristal: ["..a..", ".aia.", "aaiaa", ".aaa."],
  drapeau: DESSINS.drapeau,
};
const sansCasque = l => [...LUTINS.tetenue.slice(0, 2), LUTINS[l][2], ...LUTINS[l].slice(3)];
LUTINS.nu = sansCasque("debout");
LUTINS.nuPas = sansCasque("pas2");
// Couvert de suie : tout noir, sauf les yeux.
const suie = l => LUTINS[l].map((r, i) => i === 3 ? r.replace(/s/g, "u").replace(/k/g, "w") : r.replace(/[ysobk]/g, x => x === "s" || x === "b" ? "u" : "h"));
LUTINS.suie = suie("debout");
LUTINS.suieYeux = LUTINS.suie.map((r, i) => i === 3 ? r.replace(/w/g, "h") : r);

function ecranPixels(toile) {
  const ctx = toile.getContext("2d");
  const e = {
    r(x, y, l, h, c) { ctx.fillStyle = TEINTES[c] || c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(h)); },
    lutin(nom, x, y, miroir = false) {
      const lignes = LUTINS[nom], L = lignes[0].length;
      x = Math.round(x); y = Math.round(y);
      lignes.forEach((ligne, j) => { for (let i = 0; i < L; i++) { const c = TEINTES[ligne[miroir ? L - 1 - i : i]]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + i, y + j, 1, 1); } } });
    },
    // Le héros est placé par le bas : y = le sol. Les dessins de 10 de large (bras levés) débordent d'un point de chaque côté.
    heros(nom, x, sol) { const l = LUTINS[nom]; e.lutin(nom, x - (l[0].length - 8) / 2, sol - l.length); },
    // Des carrés qui s'envolent : poussière, fumée, éclats.
    eclats(x, y, age, couleurs, n = 8, force = 14, chute = 22) {
      if (age < 0 || age > 1.4) return;
      for (let i = 0; i < n; i++) { const a = i * 2.4, v = force * (.5 + (i * 7 % 5) / 6); e.r(x + Math.cos(a) * v * age, y - Math.abs(Math.sin(a)) * v * age * 1.4 + chute * age * age, age < .8 ? 2 : 1, age < .8 ? 2 : 1, couleurs[i % couleurs.length]); }
    },
    // La fête, réservée à la bonne pièce : paillettes sur tout l'écran.
    fete(age) {
      if (age < 0) return;
      const c = ["y", "w", "#a8f0b8", "a"];
      for (let i = 0; i < 34; i++) { const y = (i * 17 % 50) + age * (16 + i % 9) - 50 + Math.min(1, age * 2) * 24; if (y > -52) e.r((i * 37 + 9) % 130 + Math.sin(age * 3 + i) * 2, (y + 50) % 52 - 2, 2, 2, c[i % 4]); }
    },
    exclame(x, y) { e.r(x, y, 2, 4, "r"); e.r(x, y + 5, 2, 2, "r"); },
  };
  return e;
}
const clignote = (t, periode) => Math.floor(t / periode) % 2 === 0;
const course = t => clignote(t, .09) ? "pas1" : "pas2";
const doucement = t => clignote(t, .28) ? "pas1" : "debout";
const saut = t => Math.abs(Math.sin(t * 6)) * 4;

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
    if (y < 50) { e.r(x, y, 3, 3, i % 2 ? "m" : "c"); if (age <= 0) { e.r(x, 26, 4, 1, "o"); if (i % 4 === 0) e.r(x, 26, 1, 6, "o"); } }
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
  if (y < 58) { e.heros("victoire", ici, y); return; }
  const flotte = t - debut - .9;
  e.eclats(ici + 4, 45, flotte - .55, ["w", "a", "w"], 12, 20);
  if (flotte > 1) { e.lutin("casque", ici, 43 + (clignote(t, .5) ? 1 : 0)); }
}

/* ---------- Le dragon dort ---------- */
function grotte(e, sol = 41) {
  e.r(0, 0, 130, 50, "#2b2d4a");
  for (let i = 0; i < 22; i++) e.r((i * 29) % 128, (i * 13) % 34, 4, 2, "#353859");
  for (let i = 0; i < 13; i++) { const h = 3 + i * 5 % 7; e.r(i * 10, 0, 7, h - 2, "q"); e.r(i * 10 + 2, 0, 3, h + 2, "q"); }
  e.r(0, sol, 130, 50 - sol, "#5e4a6b"); e.r(0, sol, 130, 2, "#7d6590");
  for (let i = 0; i < 10; i++) e.r((i * 23 + 5) % 128, sol + 4 + i % 3 * 2, 5, 1, "#4a3a57");
}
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
  e.r(x + 1, t + 5, 1, 1, "n"); e.r(x + 1, t + 9, etat === "souffle" ? 9 : 8, etat === "souffle" ? 2 : 1, etat === "souffle" ? "r" : "d");
  if (etat === "dort") e.r(x + 6, t + 4, 4, 1, "n"); else { e.r(x + 6, t + 2, 5, 4, "y"); e.r(x + 7, t + 3, 2, 2, "n"); }
  if (etat === "dort") for (let i = 0; i < 2; i++) { const a = (temps * .5 + i * .5) % 1; e.lutin("dodo", x + 3 - a * 5 + i * 2, t - 5 - a * 13); }
}

/* ---------- Les chauves-souris ---------- */
function torche(e, x, y, temps, forte) {
  e.r(x, y, 1, 5, "c"); const h = clignote(temps, .12) ? 1 : 0;
  e.r(x - 1, y - 3 - h, 3, 3 + h, "t"); e.r(x, y - 2, 1, 2, "y");
  if (forte) { e.r(x - 2, y - 5 - h, 5, 5 + h, "t"); e.r(x - 1, y - 4, 3, 4, "y"); e.r(x, y - 3, 1, 2, "w"); }
}
function lueur(e, x, y, rayon) { for (let j = -rayon; j <= rayon; j += 2) { const l = Math.floor(Math.sqrt(rayon * rayon - j * j) / 2) * 2; e.r(x - l, y + j, 2 * l, 2, "rgb(255 190 90 / .16)"); } }
const chauve = (e, x, y, temps) => e.lutin(clignote(temps, .14) ? "chauve1" : "chauve2", x, y);

const SCENES = {
  pont: {
    titre: "Le pont", manette: "joystick", nomManette: "Joystick", geste: "effleurer", butee: .2, bonne: "contact",
    fiche: "Dans ce jeu, un pont s’écroule. Dès qu’on <b>effleure le manche</b>, le héros <b>court à fond</b>.",
    consigne: "Effleurez le manche : poussez-le doucement jusqu’à la butée rouge.",
    durees: { contact: 2.6, resistance: 3.6, capteur: 3.4 },
    phrases: { contact: "Bravo ! Le contact envoie 1 dès qu’il se ferme : le héros court à fond.",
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
  },
  dragon: {
    titre: "Le dragon", manette: "analogique", nomManette: "Joystick analogique", geste: "pousser", butee: .4, bonne: "resistance",
    fiche: "Dans ce jeu, un dragon dort. Quand on <b>pousse un peu le manche</b>, le héros <b>marche sans bruit</b>.",
    consigne: "Poussez un peu le manche, jusqu’à la butée rouge.",
    durees: { contact: 4, resistance: 5.8, capteur: 4 },
    phrases: { contact: "Le contact ne connaît que 0 ou 1 : le héros court à fond et réveille le dragon !",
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
        else if (t < 1.8) { e.heros(t > 1.4 ? "victoire" : "debout", x, sol); e.eclats(x + 6, sol - 1, t - .5, ["#b9a6c9", "w"], 6, 12); if (t > .7) e.exclame(x + 3, 21); }
        else { e.heros(clignote(t, .35) ? "suie" : "suieYeux", x, sol); for (let i = 0; i < 3; i++) { const a = (t * .8 + i / 3) % 1; e.r(x + 2 + i * 2, sol - 13 - a * 14, 2, 2, "g"); } }
        if (etat === "souffle") for (let i = 0; i < 13; i++) { const f = (t * 3 + i * .37) % 1, l = 3 + f * 6; if (f < (t - 1.5) * 3) e.r(nez - 2 - f * 26, sol - 11 + Math.sin(i * 2 + t * 20) * (1 + f * 3) - l / 2, l, l, ["r", "t", "y"][i % 3]); }
      } else {
        const etat = t < 1.1 ? "dort" : t < 3.6 ? "regarde" : "dort", vol = t - 2.5;
        dragon(e, nez, sol, temps, etat);
        e.heros(t > 2.5 ? "nu" : clignote(t, .2) ? "victoire" : clignote(t, .4) ? "coucou1" : "coucou2", 14, sol);
        if (t > 1.9 && t < 3) for (let i = 0; i < 6; i++) { const f = (t - 1.9) * 1.3 - i * .06; if (f > 0 && f < 1) e.r(nez - 4 - f * 36, sol - 9 - i % 3 * 3 - f * 3, 4, 3, i % 2 ? "l" : "w"); }
        if (vol > 0) e.lutin("casque", Math.max(1, 14 - vol * 22), Math.min(sol - 2, sol - 11 - vol * 26 + vol * vol * 60));
      }
    },
  },
  chauves: {
    titre: "Les chauves-souris", manette: "wii", nomManette: "Manette Wii", geste: "secouer", butee: 0, bonne: "capteur",
    fiche: "Dans ce jeu, des chauves-souris attaquent. Quand on <b>secoue la manette</b>, le héros <b>agite sa torche</b>.",
    consigne: "Secouez la manette : attrapez-la et bougez la souris de gauche à droite.",
    durees: { contact: 4, resistance: 3.8, capteur: 3 },
    phrases: { contact: "Secoué, le contact fait 0, 1, 0, 1 : le héros avance par à-coups, comme un robot !",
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
  },
};
