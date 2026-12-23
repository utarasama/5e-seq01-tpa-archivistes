/* ================= Paillettes en gros pixels =================
   Dessinées en petit puis agrandies, à 30 images par seconde : léger même sur un vieux PC. */
const PAILLETTES = ["#ffd23f", "#ffffff", "#a8f0b8", "#7fd4ff"];
function lancerPaillettes(toile, { eclat = 0, pluie = 0, duree = Infinity }) {
  const PIXEL = 5, ctx = toile.getContext("2d"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const alea = (a, b) => a + Math.random() * (b - a), couleur = () => PAILLETTES[Math.floor(Math.random() * 4)];
  let l, h, debut = 0, avant = 0;
  const mesurer = () => { l = toile.width = Math.ceil(toile.clientWidth / PIXEL); h = toile.height = Math.ceil(toile.clientHeight / PIXEL); };
  mesurer();
  // L'explosion : deux jets partent des coins du bas.
  const jets = Array.from({ length: eclat }, (_, i) => ({ x: i % 2 ? l : 0, y: h, vx: (i % 2 ? -1 : 1) * alea(.15, 1) * l * .75, vy: -alea(.6, 1.5) * h, t: alea(2, 4), c: couleur() }));
  // La pluie : quelques paillettes retombent sans fin, en scintillant.
  const gouttes = Array.from({ length: pluie }, () => ({ x: alea(0, 1), y: alea(calme ? 0 : -1, calme ? 1 : 0), v: alea(.07, .16), t: alea(2, 4), phase: alea(0, 6), c: couleur() }));
  function image(temps) {
    if (!toile.isConnected) return; // l'écran a changé
    if (!calme) requestAnimationFrame(image);
    if (temps - avant < 32) return;
    const dt = Math.min(.1, (temps - avant) / 1000);
    if (!debut) debut = temps;
    avant = temps;
    if (toile.width !== Math.ceil(toile.clientWidth / PIXEL) || toile.height !== Math.ceil(toile.clientHeight / PIXEL)) mesurer();
    ctx.clearRect(0, 0, l, h);
    if (temps - debut > duree) { toile.remove(); return; }
    for (const p of jets) {
      p.vy += h * 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > h + 5) continue;
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.t), Math.round(p.t));
    }
    for (const p of gouttes) {
      p.y += p.v * dt;
      if (p.y > 1) { p.y = -.05; p.x = alea(0, 1); }
      if (Math.sin(temps / 260 + p.phase) < -.75) continue; // scintillement
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x * l), Math.round(p.y * h), Math.round(p.t), Math.round(p.t));
    }
  }
  if (calme && !pluie) { toile.remove(); return; }
  requestAnimationFrame(image);
}
