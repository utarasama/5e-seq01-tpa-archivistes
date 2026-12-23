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
  mystere: ["..kkkkkk..", ".kkrrrrkk.", ".krrkkrrk.", ".kkk.krrk.", "....krrkk.", "...krrkk..", "...krrk...", "...kkkk...", "...krrk...", "...kkkk..."],
  oui: [".......vv", "......vvv", "vv...vvv.", "vvv.vvv..", ".vvvvv...", "..vvv....", "...v....."],
  non: ["rr...rr", "rrr.rrr", ".rrrrr.", "..rrr..", ".rrrrr.", "rrr.rrr", "rr...rr"],
  arbre: ["...vv...", "..vvvv..", ".vvvvvv.", "vvvvvvvv", ".vvvvvv.", "...oo...", "...oo..."],
  nuage: ["....wwwww...", "..wwwwwwwww.", "wwwwwwwwwwww"],
};
const dessin = nom => {
  const d = DESSINS[nom];
  return `<svg class="pixels" viewBox="0 0 ${d[0].length} ${d.length}" aria-hidden="true">` + d.map((ligne, y) =>
    [...ligne].map((c, x) => COULEURS[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${COULEURS[c]}"/>` : "").join("")).join("") + "</svg>";
};
