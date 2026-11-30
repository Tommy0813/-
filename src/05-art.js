/* ===== 柴犬與飯碗插圖 ===== */
const DOG = {o: 'var(--shiba)', w: '#FFF3E2', ink: '#2A1A0F', ear: '#F4B48A', tongue: '#E9707D', blush: '#F2907E'};
function dogHead(mood) {
  const {o, w, ink, ear, tongue, blush} = DOG;
  let eyes, mouth = '';
  const eye = (x, big) => `<ellipse cx="${x}" cy="75" rx="${big ? 6.2 : 5.4}" ry="${big ? 7.4 : 6.4}" fill="${ink}"/><circle cx="${x + 2}" cy="72.2" r="${big ? 2.3 : 1.8}" fill="#fff"/>${big ? `<circle cx="${x - 2}" cy="78" r="1" fill="#fff"/>` : ''}`;
  if (mood === 'happy') eyes = [80, 120].map(x => `<path d="M${x - 6} 77 Q${x} 68.5 ${x + 6} 77" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`).join('');
  else if (mood === 'full') eyes = [80, 120].map(x => `<path d="M${x - 6} 74 Q${x} 80 ${x + 6} 74" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`).join('');
  else eyes = eye(80, mood === 'hungry') + eye(120, mood === 'hungry');
  const smile = `<path d="M100 100V104M100 104C96 110 89 109 87 104M100 104C104 110 111 109 113 104" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (mood === 'happy') mouth = `<path d="M87 104C89 117 111 117 113 104C107 108 93 108 87 104Z" fill="#7A2E22"/><path d="M94 109.5C94 118 106 118 106 109.5C102 111.5 98 111.5 94 109.5Z" fill="${tongue}"/>` + smile;
  else if (mood === 'hungry') mouth = `<path d="M95 105C94 119 106 119 105 105Z" fill="${tongue}"/>` + smile + `<path d="M115 107C113 112 117 115 117.5 111.5C117.7 110 116.5 108.5 115 107Z" fill="#9CC6F0"/>`;
  else if (mood === 'full') mouth = `<path d="M91 105Q100 112 109 105" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
  else mouth = smile;
  return `<path d="M60 62L64 20C65 14 71 13 75 17L95 40Z" fill="${o}"/><path d="M140 62L136 20C135 14 129 13 125 17L105 40Z" fill="${o}"/>
<path d="M66 54L68.5 27.5L87 42Z" fill="${ear}"/><path d="M134 54L131.5 27.5L113 42Z" fill="${ear}"/>
<path d="M52 84C50 56 72 36 100 36C128 36 150 56 148 84C146 108 126 124 100 124C74 124 54 108 52 84Z" fill="${o}"/>
<path d="M57 90C62 80 82 78 100 87C118 78 138 80 143 90C143 110 124 124 100 124C76 124 57 110 57 90Z" fill="${w}"/>
<ellipse cx="80" cy="60" rx="7" ry="4.4" fill="${w}"/><ellipse cx="120" cy="60" rx="7" ry="4.4" fill="${w}"/>
${eyes}<ellipse cx="68" cy="100" rx="7" ry="4" fill="${blush}" opacity=".55"/><ellipse cx="132" cy="100" rx="7" ry="4" fill="${blush}" opacity=".55"/>
<path d="M92 92C92 87 108 87 108 92C108 97 103 100 100 100C97 100 92 97 92 92Z" fill="${ink}"/>${mouth}`;
}
function dogBody(mood) {
  const {o, w} = DOG;
  return `<ellipse cx="100" cy="192" rx="56" ry="6" fill="#000" opacity=".1"/>
<g class="${mood === 'happy' ? 'wag' : ''}"><path d="M134 150C156 152 170 136 164 120C159 107 142 106 140 118C138 127 147 131 152 125" fill="none" stroke="${o}" stroke-width="13" stroke-linecap="round"/><path d="M151 123C156 119 157 114 153.5 112.5" fill="none" stroke="${w}" stroke-width="4.5" stroke-linecap="round"/></g>
<path d="M60 190C54 156 70 122 100 116C130 122 146 156 140 190Z" fill="${o}"/>
<path d="M82 190C80 162 88 136 100 130C112 136 120 162 118 190Z" fill="${w}"/>
<path d="M76 190V168a9 9 0 0 1 18 0V190Z" fill="${o}"/><path d="M106 190V168a9 9 0 0 1 18 0V190Z" fill="${o}"/>
<path d="M77.5 190v-7a7.5 6 0 0 1 15 0v7Z" fill="${w}"/><path d="M107.5 190v-7a7.5 6 0 0 1 15 0v7Z" fill="${w}"/>`;
}
function dogSVG(mood, cls) {
  const headCls = mood === 'wait' ? 'tilt' : mood === 'sniff' ? 'sniff' : '';
  return `<svg viewBox="0 0 200 200" class="${cls || ''}" aria-hidden="true">${dogBody(mood)}<g class="${headCls}">${dogHead(mood)}</g></svg>`;
}
function dogFace(mood) { return `<svg viewBox="48 10 104 118" aria-hidden="true">${dogHead(mood || 'normal')}</svg>`; }

/* 飯碗：ratio = 已吃熱量 / 目標熱量 */
function bowlSVG(ratio) {
  const r = clamp(ratio || 0, 0, 1.25);
  const h = r > 0 ? 6 + 38 * Math.min(r, 1.15) : 0;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let kib = '';
  if (h > 0) {
    const n = Math.round(10 + h * 1.4);
    for (let i = 0; i < n; i++) {
      const x = (rnd() * 2 - 1) * 48; const top = 168 - h * (1 - (x / 52) ** 2) * 0.92;
      const y = top + rnd() * (168 - top); const rr = 3.2 + rnd() * 2;
      kib += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rr.toFixed(1)}" ry="${(rr * 0.8).toFixed(1)}" fill="var(--kibble2)" opacity=".75"/>`;
    }
  }
  let spill = '';
  if (r > 1.05) [[-70, 219], [-80, 222], [68, 220], [76, 222.5]].forEach(([x, y]) => { spill += `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="3.2" fill="var(--kibble)"/>`; });
  return `<g transform="translate(262 0)">
<ellipse cx="0" cy="224" rx="64" ry="6" fill="#000" opacity=".1"/>
<ellipse cx="0" cy="168" rx="58" ry="8.5" fill="#E8D6C2"/>
${h > 0 ? `<path d="M-54 169C-46 ${(168 - h).toFixed(1)} 46 ${(168 - h).toFixed(1)} 54 169Z" fill="var(--kibble)"/>${kib}` : ''}
<clipPath id="bowlClip"><path d="M-60 168H60C58 200 36 222 0 222C-36 222-58 200-60 168Z"/></clipPath>
<path d="M-60 168H60C58 200 36 222 0 222C-36 222-58 200-60 168Z" fill="var(--bowl)"/>
<g clip-path="url(#bowlClip)"><rect x="-62" y="183" width="124" height="20" fill="var(--indigo)"/><rect x="-62" y="183" width="124" height="20" fill="url(#sgh)"/></g>
<path d="M-60 168H60C58 200 36 222 0 222C-36 222-58 200-60 168Z" fill="none" stroke="#2A1A0F" stroke-opacity=".18" stroke-width="1.5"/>
<ellipse cx="0" cy="168" rx="60" ry="9" fill="none" stroke="var(--indigo)" stroke-width="3"/>${spill}</g>`;
}
function sceneSVG(mood, ratio) {
  return `<svg viewBox="0 0 330 230" preserveAspectRatio="xMidYMax meet" role="img" aria-label="柴犬和今天的飯碗">
<defs><pattern id="sgh" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 10a7 7 0 0 1 14 0M3.5 10a3.5 3.5 0 0 1 7 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3"/></pattern></defs>
<g transform="translate(2 28)">${dogBody(mood)}<g class="${mood === 'wait' ? 'tilt' : ''}">${dogHead(mood)}</g></g>${bowlSVG(ratio)}${mood === 'full' ? '<text x="150" y="44" style="font:800 22px var(--num);fill:var(--shibadeep);stroke:none">z</text><text x="164" y="30" style="font:800 16px var(--num);fill:var(--shibadeep);stroke:none">z</text>' : ''}</svg>`;
}

/* 骨頭量表：蛋白質 */
function drawBone(box, val, min, tgt) {
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return;
    const cy = 44, r = 12, bar = 17;
    const max = Math.max(tgt * 1.12, val * 1.02, 1);
    const x0 = 2, x1 = W - 2, X = v => x0 + (v / max) * (x1 - x0);
    const shape = `<circle cx="${r + 2}" cy="${cy - 9}" r="${r}"/><circle cx="${r + 2}" cy="${cy + 9}" r="${r}"/><circle cx="${W - r - 2}" cy="${cy - 9}" r="${r}"/><circle cx="${W - r - 2}" cy="${cy + 9}" r="${r}"/><rect x="${r + 2}" y="${cy - bar / 2}" width="${W - 2 * r - 4}" height="${bar}" rx="4"/>`;
    const xm = X(min), xt = X(tgt), close = xt - xm < 78;
    const lab = (x, y, t, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
    const anchorFor = x => x > W - 40 ? 'end' : x < 40 ? 'start' : 'middle';
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">
<clipPath id="boneClip">${shape}</clipPath>
<g style="fill:color-mix(in srgb,var(--shiba) 13%,var(--paper))">${shape}</g>
<rect x="0" y="0" width="${Math.max(0, X(val))}" height="${H}" fill="var(--shiba)" clip-path="url(#boneClip)"/>
<line x1="${xm}" x2="${xm}" y1="${close ? 26 : 18}" y2="${close ? 74 : 66}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="3 3"/>
<line x1="${xt}" x2="${xt}" y1="18" y2="66" stroke="var(--ink)" stroke-width="2"/>
${lab(xt, 12, '目標 ' + f0(tgt), anchorFor(xt))}${close ? lab(xm, 86, '最低 ' + f0(min), anchorFor(xm)) : lab(xm, 12, '最低 ' + f0(min), anchorFor(xm))}
</svg>`;
  };
  draw();
  if (box._ro) box._ro.disconnect();
  const ro = new ResizeObserver(draw); ro.observe(box); box._ro = ro;
}
function cupSVG(full) {
  return `<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M4 3h16l-2 22H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${full ? '<path d="M5.1 9.5h13.8l-1.4 14.3H6.5z" fill="currentColor" opacity=".85"/>' : ''}</svg>`;
}
function pawSVG(kind) {
  if (kind === 'full') return `<svg viewBox="0 0 24 24" style="color:var(--stamp);transform:rotate(-12deg)"><use href="#i-paw"/></svg>`;
  if (kind === 'half') return `<svg viewBox="0 0 24 24" style="color:var(--stamp);opacity:.35;transform:rotate(8deg)"><use href="#i-paw"/></svg>`;
  return '';
}
