// Dessins en pixels : une lettre = une couleur, un point = vide.
const COULEURS = { y: "#ffd23f", o: "#5b4636", s: "#f2b98c", k: "#22223b", b: "#3a86c8", r: "#d8402f",
  w: "#ffffff", g: "#8d99ae", l: "#c9cede", v: "#2f8a4b" };
const DESSINS = {
  heros: ["..yyyy..", ".yyyyyy.", ".osssso.", ".skssks.", ".ssssss.", "..bbbb..", ".bbbbbb.", "s.bbbb.s", "..bkkb..", "..k..k..", ".oo..oo."],
  victoire: ["s..yyyy..s", "s.yyyyyy.s", "b.osssso.b", "b.skssks.b", "bbssssssbb", ".bbbbbbbb.", "...bbbb...", "...bbbb...", "...bkkb...", "...k..k...", "..oo..oo.."],
  drapeau: ["krrrrrrr", "krrrrrrr", "krrrrr..", "krrr....", "k.......", "k.......", "k.......", "k.......", "k.......", "k......."],
  loupe: ["..kkkk....", ".kwwwwk...", "kwwwwwwk..", "kwwwwwwk..", "kwwwwwwk..", "kwwwwwwk..", ".kwwwwk...", "..kkkkkk..", "......kkk.", ".......kkk"],
  cartouche: ["kkkkkkkkkkkk", "kggggggggggk", "kgkkkkkkkkgk", "kgkyyyyyykgk", "kgkyyrryykgk", "kgkyrrrrykgk", "kgkyyrryykgk", "kgkkkkkkkkgk", "kggggggggggk", "kkgggggggkkk", ".kykykykyk..", ".kkkkkkkkk.."],
  disque: ["....kkkk....", "..kkllllkk..", ".kllllwwllk.", ".kllllwwwlk.", "klllkkkkwllk", "kllkwwwwkllk", "kllkwwwwkllk", "kllwkkkklllk", ".klwwwllllk.", ".kllwwllllk.", "..kkllllkk..", "....kkkk...."],
  souris: ["..kkkk..", ".kwkkwk.", "kwwkkwwk", "kwwkkwwk", "kwwwwwwk", "kwwwwwwk", "kwwwwwwk", "kwwwwwwk", ".kwwwwk.", "..kkkk.."],
  main: ["...kk.....", "..kwwk....", "..kwwk....", "..kwwkkk..", "..kwwkwwk.", "kkkwwwwwwk", "kwwwwwwwwk", ".kwwwwwwwk", "..kwwwwwk.", "...kkkkk.."],
  fiche: ["kkkkkkkk..", "kwwwwwwkk.", "kwkkkwwwkk", "kwwwwwwwwk", "kwkkkkkkwk", "kwwwwwwwwk", "kwkkkkkkwk", "kwwwwwwwwk", "kwkkkkwwwk", "kkkkkkkkkk"],
  frise: ["............", ".kkk....kkk.", ".kyk....kbk.", ".kkk....kkk.", "..k......k..", "kkkkkkkkkkkk", ".....kk.....", "....kkkk....", "....krrk....", "....kkkk....", "............"],
  lignees: ["kkkkk.kkkkk.", "kyyyk.kbbbk.", "kyyyk.kbbbk.", "kkkkk.kkkkk.", "............", "kkkkk.kkkkk.", "kyyyk.kbbbk.", "kyyyk.kbbbk.", "kkkkk.kkkkk."],
  restaurer: ["..gg......", ".gg....g..", ".gg...gg..", ".gggggggg.", "..ggggggg.", "....kkk...", "...kkk....", "..kkk.....", ".kkk......", ".kk......."],
  mystere: ["..kkkkkk..", ".kkrrrrkk.", ".krrkkrrk.", ".kkk.krrk.", "....krrkk.", "...krrkk..", "...krrk...", "...kkkk...", "...krrk...", "...kkkk..."],
  mot: ["...kkkkkkkkk", "..kyyyyyyyyk", ".kyyykkkkkyk", "kywyyyyyyyyk", ".kyyykkkyyyk", "..kyyyyyyyyk", "...kkkkkkkkk"],
  puce: ["..g..g..g..", "..g..g..g..", "kkkkkkkkkkk", "kwkkkkkkkkk", "kkkllllllkk", "kkkkkkkkkkk", "kkkllllkkkk", "kkkkkkkkkkk", "kkkkkkkkkkk", "..g..g..g..", "..g..g..g.."],
  laser: ["llllllllllll", "gggggggggggg", ".....rr.....", ".....rr.....", ".....rr.....", "....rrrr....", "...kkkkkk...", "..kkwwwwkk..", "..kkkkkkkk..", ".kkkkkkkkkk."],
  coeur: [".kkk.kkk.", "krrrkrrrk", "krwrrrrrk", "krrrrrrrk", ".krrrrrk.", "..krrrk..", "...krk...", "....k...."],
  coeurVide: [".ggg.ggg.", "gwwwgwwwg", "gwwwwwwwg", "gwwwwwwwg", ".gwwwwwg.", "..gwwwg..", "...gwg...", "....g...."],
  oui: [".......vv", "......vvv", "vv...vvv.", "vvv.vvv..", ".vvvvv...", "..vvv....", "...v....."],
  non: ["rr...rr", "rrr.rrr", ".rrrrr.", "..rrr..", ".rrrrr.", "rrr.rrr", "rr...rr"],
  arbre: ["...vv...", "..vvvv..", ".vvvvvv.", "vvvvvvvv", ".vvvvvv.", "...oo...", "...oo..."],
  nuage: ["....wwwww...", "..wwwwwwwww.", "wwwwwwwwwwww"],
};
// Le héros qui marche : seules les jambes et les mains changent.
DESSINS.pas1 = [...DESSINS.heros.slice(0, 8), "..bkkb..", "...kk...", "..oooo.."];
DESSINS.pas2 = [...DESSINS.heros.slice(0, 7), ".sbbbbs.", "..bkkb..", ".k....k.", "oo....oo"];
const dejaDessines = {};
const dessin = nom => dejaDessines[nom] || (dejaDessines[nom] = tracer(nom));
function tracer(nom) {
  const lignes = DESSINS[nom], rects = [];
  lignes.forEach((ligne, y) => {
    // Les points voisins de même couleur forment un seul rectangle : moins d'éléments à afficher.
    for (const bloc of ligne.matchAll(/(.)\1*/g)) if (COULEURS[bloc[1]])
      rects.push(`<rect x="${bloc.index}" y="${y}" width="${bloc[0].length + .02}" height="1.02" fill="${COULEURS[bloc[1]]}"/>`);
  });
  return `<svg class="pixels" viewBox="0 0 ${lignes[0].length} ${lignes.length}" aria-hidden="true">${rects.join("")}</svg>`;
}
