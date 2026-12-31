/* Les scènes de la mission « Restaurer » : de vieux jeux en 130 × 50 gros pixels.
   Ce fichier contient les outils communs. Les 9 scènes sont dans scenes-contact.js, scenes-resistance.js et scenes-capteur.js,
   rangées selon la pièce à trouver. Pour en ajouter une, ajoutez un objet à SCENES : ses textes, puis dessiner(e, t, piece, signal).
   t = secondes écoulées depuis le geste (0 = le héros attend). signal = ce que la pièce envoie, de 0 à 1.
   La vitesse du héros est toujours VITESSE × signal : elle a donc le même maximum avec toutes les pièces. */
const LARGEUR = 130, HAUTEUR = 50, VITESSE = 45;
const TEINTES = { ...COULEURS, n: "#14142a", t: "#ff8c1a", p: "#8e5bd0", m: "#a8653a", c: "#c57f4b", e: "#4aa564", d: "#2c6e49", i: "#fff3b0", a: "#7fd4ff", q: "#474a6b", u: "#77777f", h: "#55555f" };

const LUTINS = {
  debout: DESSINS.heros,
  pas1: DESSINS.pas1,
  pas2: DESSINS.pas2,
  victoire: DESSINS.victoire,
  coucou1: ["...yyyy..s", "..yyyyyy.s", "..osssso.b", "..skssks.b", "..ssssssbb", "..bbbbbbb.", ".b.bbbb...", ".s.bbbb...", "...bkkb...", "...k..k...", "..oo..oo.."],
  coucou2: ["...yyyy...", "..yyyyyy..", "..osssso.s", "..skssks.s", "..ssssssbb", "..bbbbbbb.", ".b.bbbb...", ".s.bbbb...", "...bkkb...", "...k..k...", "..oo..oo.."],
  // Un bras qui balaie l'air au-dessus de la tête (agiteG), puis sur le côté (agiteD). Entre les deux : coucou1.
  agiteG: [".......sbb..", "....yyyy.b..", "...yyyyyyb..", "...osssso.b.", "...skssks.b.", "...ssssssbb.", "...bbbbbbb..", "..b.bbbb....", "..s.bbbb....", "....bkkb....", "....k..k....", "...oo..oo..."],
  agiteD: ["....yyyy....", "...yyyyyy...", "...osssso..s", "...skssks.bb", "...ssssssbb.", "...bbbbbbb..", "..b.bbbb....", "..s.bbbb....", "....bkkb....", "....k..k....", "...oo..oo..."],
  // Les deux mains contre le tronc.
  pousse1: ["....yyyy....", "...yyyyyy...", "...osssso...", "...skssks...", "...ssssss...", "....bbbbbbs.", "....bbbbb...", "....bbbbbbs.", "....bkkb....", "....k..k....", "...oo..oo..."],
  pousse2: ["...yyyy.....", "..yyyyyy....", "..osssso....", "..skssks....", "..ssssss....", "...bbbbbbbs.", "...bbbbb....", "....bbbbbbs.", "....bkkb....", "....k..k....", "...oo..oo..."],
  casque: ["..yyyy..", ".yyyyyy."],
  chauve1: ["p.......p", "pp.ppp.pp", "ppprprppp", "..ppppp..", "...p.p..."],
  chauve2: ["...p.p...", "..ppppp..", ".pprprpp.", "ppppppppp", "pp.....pp"],
  note: ["..www", "..w.w", "..w..", "www..", "www.."],
  dodo: ["www", "..w", ".w.", "w..", "www"],
  coffre: [".kkkkkkkk.", "kccccccccck".slice(0, 10), "kmmmyymmmk", "kkkkyykkkk", "kmmmmmmmmk", "kkkkkkkkkk"],
  tresor: ["..yiyyiy..", ".yyiyyyyy.", "kyyyyiyyyk", "kkkkyykkkk", "kmmmmmmmmk", "kkkkkkkkkk"],
  cristal: ["..a..", ".aia.", "aaiaa", ".aaa."],
  drapeau: DESSINS.drapeau,
  assis: ["..yyyy..", ".yyyyyy.", ".osssso.", ".skssks.", ".ssssss.", ".bbbbbb.", "sbbbbbbs", "..kkkkoo"],
  // Yeux fermés : les paupières, au même endroit que les yeux ouverts.
  dort: ["..yyyy..", ".yyyyyy.", ".osssso.", ".smssms.", ".ssssss.", ".bbbbbb.", "sbbbbbbs", "..kkkkoo"],
  glissade: [".......yyy", "......yyyy", "oobbbbsksk", ".kkbbbssss", "...ssbb..."],
  crepe: ["...yyyyyyy....", ".yysskssksbbo.", "yysssssssbbbko"],
  cle: ["yyy", "y.y", "yyy", ".y.", ".yy", ".y.", ".yy"],
  oeuf: [".ww.", "wwww", "wwww", ".ll."],
  omelette: ["..wwwwww..", ".wwyyyyww.", "wwwyyyywww"],
  flaque: ["..wyyw..", "wwyyyyww"],
  abeille1: ["w.w..", ".wwk.", "kykyy", ".ykyk"],
  abeille2: [".....", "wwwk.", "kykyy", ".ykyk"],
  porte1: [...DESSINS.victoire],
  porte2: [...DESSINS.victoire.slice(0, 9), "....kk....", "...oooo..."],
};
const sansCasque = l => LUTINS[l].map(r => r.replace("yyyyyy", ".oooo.").replace("yyyy", "...."));
LUTINS.nu = sansCasque("debout");
LUTINS.nuPas = sansCasque("pas1");
for (const l of ["coucou1", "agiteG", "agiteD"]) LUTINS[l + "Nu"] = sansCasque(l);
// Où se trouve la main droite dans chaque dessin, à partir du bas gauche du héros. Un objet tenu se place toujours ici.
const MAIN_BAISSEE = [8, -4], MAINS = { coucou1: [8, -11], victoire: [8, -11], agiteG: [5, -12], agiteD: [9, -9] };
const main = pose => MAINS[pose] || MAIN_BAISSEE;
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
    // Des carrés qui s'envolent : poussière, fumée, éclats. Ils s'arrêtent sur le sol, s'il est donné.
    eclats(x, y, age, couleurs, n = 8, force = 14, chute = 22, sol = 99) {
      if (age < 0 || age > 1.4) return;
      for (let i = 0; i < n; i++) { const a = i * 2.4, v = force * (.5 + (i * 7 % 5) / 6); e.r(x + Math.cos(a) * v * age, Math.min(sol - (age < .8 ? 2 : 1), y - Math.abs(Math.sin(a)) * v * age * 1.4 + chute * age * age), age < .8 ? 2 : 1, age < .8 ? 2 : 1, couleurs[i % couleurs.length]); }
    },
    // La fête, réservée à la bonne pièce : paillettes sur tout l'écran.
    fete(age) {
      if (age < 0) return;
      const c = ["y", "w", "#a8f0b8", "a"];
      for (let i = 0; i < 34; i++) { const y = (i * 17 % 50) + age * (16 + i % 9) - 50 + Math.min(1, age * 2) * 24; if (y > -52) e.r((i * 37 + 9) % 130 + Math.sin(age * 3 + i) * 2, (y + 50) % 52 - 2, 2, 2, c[i % 4]); }
    },
    // Des étoiles qui tournent autour de la tête : le héros est sonné.
    etoiles(x, y, t) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; e.r(x + 4 + Math.cos(a) * 7, y + Math.sin(a) * 2, 2, 2, i % 2 ? "w" : "y"); } },
    exclame(x, y) { e.r(x, y, 2, 4, "r"); e.r(x, y + 5, 2, 2, "r"); },
  };
  return e;
}
const clignote = (t, periode) => Math.floor(t / periode) % 2 === 0;
const course = t => clignote(t, .09) ? "pas1" : "pas2";
const doucement = t => clignote(t, .28) ? "pas1" : "debout";
const saut = t => Math.abs(Math.sin(t * 6)) * 4;

const horloge = () => performance.now() / 1000; // pour ce qui bouge sans arrêt : eau, sommeil, ailes

/* Ce que demande chaque manette. Une scène reprend une ligne avec ...GESTES.contact, par exemple. */
const GESTES = {
  contact: { bonne: "contact", manette: "joystick", nomManette: "Joystick", geste: "effleurer", butee: .2, consigne: "Effleurez le manche : poussez-le doucement jusqu’à la butée rouge." },
  resistance: { bonne: "resistance", manette: "analogique", nomManette: "Joystick analogique", geste: "pousser", butee: .4, consigne: "Poussez un peu le manche, jusqu’à la butée rouge." },
  capteur: { bonne: "capteur", manette: "wii", nomManette: "Manette Wii", geste: "secouer", butee: 0, consigne: "Secouez la manette : attrapez-la et bougez la souris de gauche à droite." },
};
const SCENES = {};

/* ---------- Décors et gestes communs à plusieurs scènes ---------- */
const coucou = t => clignote(t, .18) ? "coucou1" : "coucou2";
const agiter = t => ["agiteG", "coucou1", "agiteD", "coucou1"][Math.floor(t / .09) % 4]; // un seul bras, de gauche à droite
const parACoups = t => t < 3.4 && t % .5 < .25; // contact secoué : 100 % un quart de seconde, 0 le suivant
function grotte(e, sol = 41) {
  e.r(0, 0, 130, 50, "#2b2d4a");
  for (let i = 0; i < 22; i++) e.r((i * 29) % 128, (i * 13) % 34, 4, 2, "#353859");
  for (let i = 0; i < 13; i++) { const h = 3 + i * 5 % 7; e.r(i * 10, 0, 7, h - 2, "q"); e.r(i * 10 + 2, 0, 3, h + 2, "q"); }
  e.r(0, sol, 130, 50 - sol, "#5e4a6b"); e.r(0, sol, 130, 2, "#7d6590");
  for (let i = 0; i < 10; i++) e.r((i * 23 + 5) % 128, sol + 4 + i % 3 * 2, 5, 1, "#4a3a57");
}
function campagne(e, sol, colline = "#74b98a") {
  e.r(0, 0, 130, 50, "#8fd3f4"); [[14, 5], [52, 9], [92, 4]].forEach(([x, y]) => { e.r(x + 3, y, 7, 2, "w"); e.r(x, y + 2, 14, 2, "w"); });
  e.r(0, sol - 11, 34, 14, colline); e.r(6, sol - 15, 18, 4, colline); e.r(78, sol - 9, 52, 12, colline); e.r(92, sol - 14, 26, 5, colline);
  e.r(0, sol, 130, 50 - sol, "m"); e.r(0, sol, 130, 3, "v"); for (let i = 0; i < 9; i++) e.r((i * 17 + 4) % 126, sol + 4 + i % 2 * 2, 3, 1, "#6b3f22");
}
