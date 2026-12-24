/* Les manettes ouvertes de la mission « Restaurer » : mêmes dessins que la fiche élève 2.
   manetteOuverte() dessine, animerManette() fait bouger les pièces en direct. */
const TRAIT = 'stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const EPAIS = TRAIT.replace('"6"', '"11"');
const FONCE = "#3b3b3b", MOYEN = "#8d8d8d", PALE = "#d9d9d9";
const PIVOT = { x: 310, y: 268 };
const polaire = (angle, r) => [PIVOT.x + r * Math.sin(angle * Math.PI / 180), PIVOT.y + r * Math.cos(angle * Math.PI / 180)]; // 0 = vers le bas
const trace = points => "M" + points.map(p => p.map(n => n.toFixed(1)).join(" ")).join(" L");
const zigzag = (x0, x1, y) => trace([[x0, y], [x0 + 8, y], ...Array.from({ length: 6 }, (_, i) => [x0 + 8 + (x1 - x0 - 16) * (i + .5) / 6, y + (i % 2 ? 20 : -20)]), [x1 - 8, y], [x1, y]]);

/* ---------- Les trois pièces ---------- */
const lame = (cx, haut) => `M${cx - 72} 444 C${cx - 66} 410 ${cx - 40} ${haut} ${cx} ${haut} C${cx + 40} ${haut} ${cx + 66} 410 ${cx + 72} 444`;
const PIECES = {
  contact: { nom: "Contact", role: "Il se ferme : 0 ou&nbsp;100&nbsp;%.",
    fixe: `<path d="M74 458H546V474H74Z" fill="${MOYEN}" ${TRAIT}/><path d="M100 474h20v66h-20zM500 474h20v66h-20z" fill="#111"/>
      ${[164, 456].map((cx, i) => `<path id="plot${i}" d="M${cx - 24} 458V402H${cx + 24}V458Z" fill="${MOYEN}" ${TRAIT}/><path id="lame${i}" d="${lame(cx, 384)}" fill="none" stroke="#111" stroke-width="12" stroke-linecap="round"/>`).join("")}`,
    mobile: `<path d="M296 268H324V340H296Z" fill="#fff" ${TRAIT}/><path d="M150 332H470V356H150Z" fill="#fff" ${TRAIT}/><path d="M146 354H184L178 378H152ZM436 354H474L468 378H442Z" fill="#fff" ${TRAIT}/>`,
    icone: `<svg viewBox="70 365 188 118" aria-hidden="true"><path d="M74 458H254V474H74Z" fill="${MOYEN}" ${TRAIT}/><path d="M140 458V416H188V458Z" fill="${MOYEN}" ${TRAIT}/><path d="${lame(164, 384)}" fill="none" stroke="#111" stroke-width="12" stroke-linecap="round"/></svg>` },
  resistance: (() => {
    const angles = Array.from({ length: 27 }, (_, i) => -52 + 4 * i);
    const arc = `<path d="${trace([...angles.map(a => polaire(a, 192)), ...angles.reverse().map(a => polaire(a, 244))])}Z" fill="${PALE}" ${TRAIT}/><path d="${trace(Array.from({ length: 27 }, (_, i) => polaire(-49 + 98 * i / 26, 218 + (i % 26 ? 15 * (-1) ** i : 0))))}" fill="none" ${TRAIT}/>`;
    return { nom: "Résistance", role: "Elle varie : de 0 à&nbsp;100&nbsp;%.",
      fixe: arc + [-52, 52].map(a => { const [x, y] = polaire(a, 218), s = Math.sign(a); return `<path d="M${x} ${y}L${x + 26 * s} ${y + 6}V540" fill="none" stroke="#111" stroke-width="9" stroke-linejoin="round"/>`; }).join(""),
      mobile: `<path d="M292 268H328L324 424H296Z" fill="#fff" ${TRAIT}/><path d="M288 420H332L310 474Z" fill="#111"/>`,
      icone: `<svg viewBox="95 372 430 150" aria-hidden="true">${arc}</svg>` };
  })(),
  capteur: (() => {
    const cadre = `<path fill-rule="evenodd" d="M166 330H454V510H166ZM184 348V492H436V348Z" fill="url(#hachures)" ${TRAIT}/>`;
    const masse = `<g id="masse"><path d="M252 376H368V464H252Z" fill="${FONCE}" ${TRAIT}/><text x="310" y="430" text-anchor="middle" fill="#fff" font-size="30" font-weight="700">masse</text></g>`;
    const ressorts = `<path id="ressort0" d="${zigzag(186, 250, 420)}" fill="none" ${TRAIT}/><path id="ressort1" d="${zigzag(370, 434, 420)}" fill="none" ${TRAIT}/>`;
    return { nom: "Capteur de mouvement", role: "Il sent la manette bouger.", fixe: `<path d="M184 348H436V492H184Z" fill="#fff"/>${cadre}${ressorts}${masse}`, mobile: "",
      icone: `<svg viewBox="160 324 300 192" aria-hidden="true">${`<path d="M184 348H436V492H184Z" fill="#fff"/>${cadre}${ressorts}${masse}`.replace(/ id="[^"]*"/g, "")}</svg>` };
  })(),
};

/* ---------- Les manettes ---------- */
const HACHURES = `<defs><pattern id="hachures" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><rect width="4" height="12" fill="#111"/></pattern></defs>`;
const POIGNEES = {
  joystick: `<path d="M294 268H326V230H294Z" fill="#fff" ${TRAIT}/><path d="M278 60Q278 44 294 44H326Q342 44 342 60L346 236H274Z" fill="${FONCE}" ${EPAIS}/><path d="M294 68L292 214" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  analogique: `<path d="M286 250H334L330 120H290Z" fill="${FONCE}" ${TRAIT}/><path d="M222 104Q222 90 240 88Q310 74 380 88Q398 90 398 104L386 128H234Z" fill="${FONCE}" ${EPAIS}/><path d="M252 106Q310 98 368 106" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
};
const ANGLE_MAX = 45; // manche poussé à fond : signal 1
const manqueIci = (x, y, l, h) => `<path d="M${x} ${y}h${l}v${h}h${-l}Z" fill="#fff7da" stroke="#111" stroke-width="7" stroke-dasharray="20 14"/><text x="${x + l / 2}" y="${y + h / 2 + 32}" text-anchor="middle" font-size="92" font-weight="700" fill="#d8402f">?</text>`;

function manetteOuverte(manette, piece, butee) {
  const p = PIECES[piece];
  if (manette === "wii") {
    const petite = p && piece !== "capteur" ? `<g transform="translate(236 40) scale(.62)">${p.fixe}<g id="levier">${p.mobile}<path d="M294 268V190H326V268Z" fill="${FONCE}" ${TRAIT}/></g><circle cx="310" cy="268" r="22" fill="#fff" ${TRAIT}/></g>` : "";
    return `<svg viewBox="0 0 640 580">${HACHURES}<g id="manette-mobile">
      <path d="M152 270L318 122M152 312L318 402" ${TRAIT}/>
      <rect x="74" y="60" width="124" height="470" rx="24" fill="#fff" ${EPAIS}/><circle cx="98" cy="88" r="9" fill="#fff" ${TRAIT}/>
      <path d="M124 99h24v21h21v24h-21v21h-24v-21h-21v-24h21z" fill="${FONCE}" ${TRAIT}/><circle cx="136" cy="200" r="23" fill="${PALE}" ${TRAIT}/>
      <path d="M88 246Q136 228 184 246L188 300L182 348Q136 362 92 352L86 300Z" fill="#fff" ${TRAIT}/><path d="M118 272h36v36h-36z" fill="#111"/><path d="M108 280h56M108 290h56M108 300h56M94 330h42l10-8h34" ${TRAIT} fill="none"/>
      <circle cx="136" cy="422" r="14" fill="#fff" ${TRAIT}/><circle cx="136" cy="464" r="14" fill="#fff" ${TRAIT}/><path d="M108 500h8v8h-8zM126 500h8v8h-8zM144 500h8v8h-8zM162 500h8v8h-8z" fill="#111"/>
      <circle cx="428" cy="262" r="178" fill="#fff" ${EPAIS}/>
      ${piece === "capteur" ? `<g transform="translate(118 -158)">${p.fixe}</g>` : petite || manqueIci(330, 180, 196, 164)}</g></svg>`;
  }
  const [bx, by] = polaire(180 - (butee * ANGLE_MAX + (manette === "joystick" ? 12.5 : 27)), manette === "joystick" ? 190 : 178);
  return `<svg viewBox="0 0 620 580">${HACHURES}
    <rect x="70" y="250" width="480" height="295" rx="10" fill="#fff" ${EPAIS}/>
    <path d="M6 214H176L158 250H6ZM614 214H444L462 250H614Z" fill="url(#hachures)" ${TRAIT}/>
    ${p ? p.fixe : manqueIci(170, 330, 280, 180)}
    <circle cx="310" cy="268" r="${p ? 60 : 44}" fill="${MOYEN}" ${TRAIT}/>
    <g id="barre">${p ? p.mobile : ""}</g><g id="levier">${POIGNEES[manette]}</g>
    <circle cx="310" cy="268" r="24" fill="#fff" ${TRAIT}/><circle cx="310" cy="268" r="6" fill="#111"/>
    ${p ? `<g id="butee"><path d="M${bx + 14} ${by}L${bx + 60} ${by - 24}V214H${bx + 30}Z" fill="#d8402f" ${TRAIT}/></g><path id="fleche" d="M400 34h70v-22l44 36l-44 36v-22h-70z" fill="#2f8a4b" ${TRAIT}/>` : ""}</svg>`;
}

// angle : inclinaison du manche en degrés ; ecart : déplacement de la manette (Wii) ; masse : retard de la masse
function animerManette(zone, piece, { angle = 0, ecart = 0, masse = 0 }) {
  const g = (id, t) => { const e = zone.querySelector("#" + id); if (e) e.setAttribute("transform", t); };
  g("manette-mobile", `translate(${ecart} 0)`);
  g("levier", `rotate(${angle} 310 268)`);
  if (piece === "contact") {
    const a = Math.max(-9, Math.min(9, angle)), descente = Math.sin(a * Math.PI / 180) * 146; // la barre s'arrête sur le contact
    g("barre", `rotate(${a} 310 268)`);
    [-1, 1].forEach((cote, i) => {
      const haut = Math.max(384, 382 + cote * descente), ferme = cote * descente > 18, cx = 310 + cote * 146;
      const l = zone.querySelector("#lame" + i), plot = zone.querySelector("#plot" + i);
      if (l) { l.setAttribute("d", lame(cx, haut)); plot.setAttribute("fill", ferme ? "#ffd23f" : MOYEN); }
    });
  } else g("barre", `rotate(${angle} 310 268)`);
  if (piece === "capteur") {
    const d = Math.max(-34, Math.min(34, masse));
    g("masse", `translate(${d} 0)`);
    zone.querySelector("#ressort0").setAttribute("d", zigzag(186, 250 + d, 420));
    zone.querySelector("#ressort1").setAttribute("d", zigzag(370 + d, 434, 420));
  }
}
