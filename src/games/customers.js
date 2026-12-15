// Class Barber: the customers. Six ridiculous faces, drawn in code in the same units as the head they replace (a head
// 100 wide and 92 tall around 0,0; eyes at +-37,-4; mouth about 60 down). The parts the game animates carry the same
// data- names every time (data-bumps, data-lid, data-lid2, data-pupil, data-brow, data-mouth, data-yell, data-vein,
// data-tear, data-flush, data-shake), so the face can twitch, squint, yell and steam whoever is in the chair.
// Skins are made-up colours (peach, lilac, sunburn, pea green, baby pink, ice blue), never a real complexion.

// A small repeatable scatter of dots inside the lower or upper face (a seeded generator: the same dots every time).
function scatter(count, seed, top, bottom, draw) {
    let state = seed;
    const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
    let out = '';
    for (let made = 0, tries = 0; made < count && tries < count * 40; tries++) {
        const x = (next() - 0.5) * 170;
        const y = top + next() * (bottom - top);
        if ((x * x) / (88 * 88) + (y * y) / (80 * 80) > 1) continue;
        out += draw(x, y, next());
        made++;
    }
    return out;
}

const wrinkle = (d, color, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="0.6"/>`;
const both = make => [-1, 1].map(make).join('');

export const CUSTOMERS = [
    {
        name: 'Grandpa Gus', who: 'old man',
        skin: ['#fbe0c3', '#e9b98f', '#a9714f'], cape: ['#3a6ea5', '#1d3a5c'], eyes: [1, 1], sclera: '#fffbe6',
        parts: c => ({
            ears: both(side => `<g transform="translate(${side * 106} 6)"><ellipse rx="22" ry="34" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/><ellipse rx="11" ry="21" fill="${c.lo}" opacity="0.35"/><path d="M${side * 20} -8 l${side * 12} -5 M${side * 21} 2 l${side * 13} 0 M${side * 20} 12 l${side * 12} 6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`),
            onHead: `<ellipse cx="-34" cy="-76" rx="17" ry="7" fill="#fff" opacity="0.55" transform="rotate(-18 -34 -76)"/>`,
            face: wrinkle('M-50 -50 Q0 -62 50 -50', c.lo) + wrinkle('M-44 -40 Q0 -50 44 -40', c.lo) + wrinkle('M-62 6 l-12 -6 M-62 14 l-13 2 M62 6 l12 -6 M62 14 l13 2', c.lo, 2.5)
                + [[-66, -42, 5], [52, -56, 4], [-24, -62, 3.4], [70, -30, 4.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9a6a3c" opacity="0.7"/>`).join('')
                + both(side => `<ellipse cx="${side * 37}" cy="24" rx="23" ry="8" fill="#b97d86" opacity="0.5"/>`),
            brow: { w: 66, h: 22, x: -33, y: -12, fill: '#f6f6f6', stroke: '#9a9a9a' },
            nose: `<ellipse cx="2" cy="28" rx="15" ry="21" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/><circle cx="2" cy="42" r="11" fill="#e5766f"/><path d="M-6 46 q-3 5 -1 9 M10 46 q3 5 1 9" stroke="#3a2a22" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="-2" cy="38" rx="3" ry="2" fill="#fff" opacity="0.35"/>`,
            over: both(side => `<circle cx="${side * 37}" cy="-4" r="28" fill="rgba(190,225,255,0.2)" stroke="#5a4632" stroke-width="3.2"/>`) + `<path d="M-10 -6 Q0 -12 10 -6 M-66 -8 L-98 -14 M66 -8 L98 -14" fill="none" stroke="#5a4632" stroke-width="3"/>`,
            mouth: { color: '#7a3e32', width: 6 },
            beard: `<path d="M-28 60 Q0 74 28 60" fill="none" stroke="#e9e9e9" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 6"/>`,
            teeth: ''
        })
    },
    {
        name: 'Mrs. Bunion', who: 'old woman',
        skin: ['#f3e8ff', '#cdb2ec', '#8a6bb3'], cape: ['#d65f9a', '#7a2a56'], eyes: [1.05, 1.05], sclera: '#fff',
        parts: c => ({
            ears: both(side => `<g transform="translate(${side * 101} 8)"><ellipse rx="12" ry="18" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/></g><path d="M${side * 104} 22 L${side * 104} 34" stroke="#b8860b" stroke-width="2"/><circle cx="${side * 104}" cy="42" r="9" fill="#ffd24a" stroke="#a87a00" stroke-width="2"/><circle cx="${side * 101}" cy="39" r="2.6" fill="#fff" opacity="0.7"/>`),
            onHead: both(side => `<g transform="translate(${side * 84} -64) rotate(${side * 30})"><rect x="-17" y="-10" width="34" height="20" rx="10" fill="#ff8fc4" stroke="#8c2a5c" stroke-width="2.4"/><path d="M-11 -10 v20 M0 -10 v20 M11 -10 v20" stroke="#c0568d" stroke-width="2"/></g>`),
            face: both(side => `<ellipse cx="${side * 62}" cy="30" rx="23" ry="16" fill="#ff4f8f" opacity="0.5"/>`)
                + wrinkle('M-50 28 q-9 16 -3 36 M50 28 q9 16 3 36', c.lo) + wrinkle('M-44 -48 Q0 -58 44 -48', c.lo) + wrinkle('M-38 -38 Q0 -46 38 -38', c.lo, 2.4)
                + `<circle cx="24" cy="76" r="6.5" fill="#5a3320"/><path d="M22 71 l-3 -9 M25 70 l1 -10 M27 72 l6 -8" stroke="#2a1a10" stroke-width="2" stroke-linecap="round"/>`,
            brow: { w: 50, h: 6, x: -25, y: -8, fill: '#3b1f4d', stroke: 'none' },
            nose: `<ellipse cx="0" cy="25" rx="11" ry="8" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/><ellipse cx="-4" cy="28" rx="2.6" ry="2" fill="${c.lo}"/><ellipse cx="4" cy="28" rx="2.6" ry="2" fill="${c.lo}"/>`,
            over: both(side => `<path d="M${side * 8} -18 L${side * 70} -28 L${side * 68} 6 Q${side * 40} 30 ${side * 12} 12 Z" fill="rgba(255,255,255,0.14)" stroke="#ff4fd8" stroke-width="4.5" stroke-linejoin="round"/><circle cx="${side * 66}" cy="-27" r="3.6" fill="#fff"/><circle cx="${side * 66}" cy="-27" r="1.6" fill="#7df"/>`)
                + both(side => [0, 1, 2, 3].map(i => `<path d="M${side * (24 + i * 9)} ${-24 - i * 2} l${side * 3} -9" stroke="#1a0a22" stroke-width="2.6" stroke-linecap="round"/>`).join(''))
                + Array.from({ length: 11 }, (_, i) => `<circle cx="${(i - 5) * 12}" cy="${100 + (i - 5) * (i - 5) * 0.55}" r="5.5" fill="#fffaf0" stroke="#c9b99a" stroke-width="1"/>`).join(''),
            mouth: { color: '#d4144a', width: 9 },
            beard: `<path d="M30 60 q16 -6 20 -22" fill="none" stroke="#d4144a" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`,
            teeth: ''
        })
    },
    {
        name: 'Bruiser Bob', who: 'big man',
        skin: ['#ffd0a8', '#f08c5a', '#a8452a'], cape: ['#454545', '#111'], eyes: [0.9, 1], sclera: '#ffe9e1',
        parts: c => ({
            jaw: `<ellipse cx="0" cy="44" rx="113" ry="62" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/>`,
            ears: both(side => `<g transform="translate(${side * 106} 0)">${[[0, -14, 12], [3, 2, 14], [-1, 17, 11]].map(([x, y, r]) => `<circle cx="${x * side}" cy="${y}" r="${r}" fill="#f3714f" stroke="#a8452a" stroke-width="2"/>`).join('')}</g>`),
            face: scatter(80, 7, 22, 84, (x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + r).toFixed(1)}" fill="#5a2a1a" opacity="0.55"/>`)
                + `<ellipse cx="37" cy="-4" rx="30" ry="27" fill="#4b1f7a" opacity="0.6"/><path d="M-74 6 l26 24" stroke="#7a2a22" stroke-width="4" stroke-linecap="round"/><path d="M-68 8 l-6 8 M-62 14 l-6 8 M-56 20 l-6 8 M-50 26 l-6 8" stroke="#f4e9d2" stroke-width="2"/>`
                + wrinkle('M-50 -48 Q0 -58 50 -48', c.lo),
            brow: { w: 62, h: 17, x: -31, y: -13, fill: '#1f1510', stroke: 'none' },
            nose: `<g transform="rotate(14 4 26)"><ellipse cx="4" cy="28" rx="19" ry="15" fill="#e8744d" stroke="#a8452a" stroke-width="2"/></g><rect x="-3" y="14" width="22" height="9" rx="2" fill="#f4e9d2" stroke="#b8a888" transform="rotate(24 8 18)"/><path d="M4 16 l8 12" stroke="#b8a888" stroke-width="1.6"/>`,
            over: `<rect x="-22" y="-32" width="44" height="14" rx="7" fill="#1f1510"/>`,
            mouth: { color: '#4a1a10', width: 7 },
            beard: '',
            teeth: `<rect x="-30" y="52" width="60" height="16" rx="4" fill="#3b0d12"/>${[-28, -15, 12, 25].map(x => `<rect x="${x}" y="52" width="12" height="14" rx="2" fill="#f1e6a8" stroke="#b8a95f" stroke-width="1"/>`).join('')}`
        })
    },
    {
        name: 'Tiffani, 15', who: 'teen girl',
        skin: ['#eaffd8', '#b6e48a', '#6a9a42'], cape: ['#8a4be8', '#3a1b78'], eyes: [1.18, 1.18], sclera: '#fff',
        parts: c => ({
            ears: both(side => `<ellipse cx="${side * 100}" cy="6" rx="12" ry="19" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/>`),
            onHead: `<g transform="translate(-94 -48) rotate(-24)"><path d="M0 0 L-30 -18 L-30 18 Z M0 0 L30 -18 L30 18 Z" fill="#ff4fb0" stroke="#a01a70" stroke-width="2.4" stroke-linejoin="round"/><circle r="8" fill="#ff8fd0" stroke="#a01a70" stroke-width="2.4"/></g>`,
            face: scatter(15, 21, -52, 74, (x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.2 + r * 2.2).toFixed(1)}" fill="#e8605a" stroke="#b83a3a" stroke-width="1"/><circle cx="${x.toFixed(1)}" cy="${(y - 0.8).toFixed(1)}" r="0.9" fill="#fff"/>`)
                + `<circle cx="-34" cy="60" r="10" fill="#e8605a" stroke="#a02a2a" stroke-width="2"/><circle cx="-34" cy="58" r="3.6" fill="#fff6c9"/>`,
            brow: { w: 44, h: 5, x: -22, y: -7, fill: '#5b3a22', stroke: 'none' },
            nose: `<ellipse cx="0" cy="24" rx="9" ry="7" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/><circle cx="6" cy="27" r="3.6" fill="none" stroke="#c9d1e6" stroke-width="1.8"/>`,
            over: both(side => [0, 1, 2, 3, 4].map(i => `<path d="M${side * (20 + i * 9)} ${-22 - Math.abs(i - 2) * -1.5 - 3} l${side * 4} -10" stroke="#111" stroke-width="3" stroke-linecap="round"/>`).join('')),
            mouth: { color: '#8a2a4a', width: 6 },
            beard: '',
            teeth: `<rect x="-27" y="51" width="54" height="14" rx="3" fill="#fff" stroke="#9aa2b8" stroke-width="1.4"/>${[-18, -9, 0, 9, 18].map(x => `<path d="M${x} 51 v14" stroke="#c4cad8" stroke-width="1"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<rect x="${-26 + i * 9.3}" y="54.5" width="6" height="6" rx="1" fill="#aeb7cc" stroke="#6c7690" stroke-width="0.8"/>`).join('')}<path d="M-27 57.5 H27" stroke="#6c7690" stroke-width="1.8"/>`
        })
    },
    {
        name: 'Little Lulu, 4', who: 'toddler',
        skin: ['#fff1e8', '#ffc7b8', '#d98b82'], cape: ['#ffd34d', '#e08a00'], eyes: [1.3, 0.85], sclera: '#fff',
        parts: c => ({
            ears: both(side => `<ellipse cx="${side * 100}" cy="8" rx="11" ry="15" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/>`),
            face: both(side => `<ellipse cx="${side * 74}" cy="40" rx="36" ry="30" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="1.6" opacity="0.98"/><ellipse cx="${side * 70}" cy="44" rx="17" ry="12" fill="#ff6b6b" opacity="0.38"/>`)
                + `<path d="M-30 70 q12 16 36 8" fill="none" stroke="#f59e0b" stroke-width="11" stroke-linecap="round" opacity="0.7"/><circle cx="26" cy="-52" r="5" fill="#7bc043"/>`,
            brow: { w: 30, h: 5, x: -15, y: -6, fill: '#e2a99d', stroke: 'none' },
            nose: `<ellipse cx="0" cy="26" rx="9" ry="7" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/><path d="M-3 32 q-1 14 2 22" stroke="#c9ecff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.85"/>`,
            over: `<circle cx="-14" cy="36" r="12" fill="rgba(200,238,255,0.6)" stroke="#7fb6d9" stroke-width="1.8"/><ellipse cx="-18" cy="31" rx="4" ry="2.6" fill="#fff" opacity="0.85"/>`,
            mouth: { color: '#a8453a', width: 6 },
            beard: '',
            teeth: `<rect x="-7" y="52" width="15" height="19" rx="3" fill="#fff" stroke="#c9b8b0" stroke-width="1.4"/><path d="M30 60 q5 22 0 34" fill="none" stroke="#bfe8ff" stroke-width="5" stroke-linecap="round" opacity="0.9"/><ellipse cx="30" cy="96" rx="6.5" ry="8" fill="#bfe8ff" opacity="0.9"/>`
        })
    },
    {
        name: 'Mad Maurice', who: 'moustache man',
        skin: ['#e4f6ff', '#9fcfe8', '#5a8fae'], cape: ['#c0392b', '#6e1b12'], eyes: [0.78, 1.2], sclera: '#fff',
        parts: c => ({
            ears: both(side => `<ellipse cx="${side * 107}" cy="-6" rx="17" ry="27" fill="url(#pk-sk)" stroke="${c.lo}" stroke-width="2"/><ellipse cx="${side * 107}" cy="-6" rx="8" ry="16" fill="${c.lo}" opacity="0.3"/>`),
            onHead: `<path d="M-6 -90 Q26 -122 78 -92 Q70 -66 10 -72 Q-8 -76 -6 -90 Z" fill="#6b3b1f" stroke="#2a1608" stroke-width="2.4"/><path d="M14 -88 q4 8 2 14 M34 -92 q4 8 2 16 M54 -90 q4 8 2 18" stroke="#2a1608" stroke-width="2" fill="none"/><ellipse cx="-44" cy="-74" rx="14" ry="6" fill="#fff" opacity="0.55" transform="rotate(-14 -44 -74)"/>`,
            face: wrinkle('M-56 -46 Q-30 -54 -10 -46', c.lo) + `<path d="M-4 30 q-2 14 -3 26" stroke="${c.lo}" stroke-width="2" fill="none" opacity="0.5"/>`,
            brow: { w: 58, h: 13, x: -29, y: -9, fill: '#2a1608', stroke: 'none' },
            nose: `<ellipse cx="0" cy="30" rx="20" ry="17" fill="#e86a5a" stroke="#a83a2e" stroke-width="2"/><path d="M-10 24 q6 -4 10 2 M4 36 q6 -2 10 4 M-6 38 q4 4 8 2" stroke="#b83a8a" stroke-width="1.8" fill="none" opacity="0.8"/><ellipse cx="-6" cy="24" rx="4" ry="2.6" fill="#fff" opacity="0.45"/>`,
            over: `<circle cx="37" cy="-4" r="30" fill="rgba(255,255,255,0.12)" stroke="#c9a227" stroke-width="4"/><path d="M62 18 Q78 60 64 96" fill="none" stroke="#c9a227" stroke-width="2.4"/>`,
            mouth: { color: '#3a1208', width: 5 },
            beard: `<path d="M0 46 Q-30 34 -56 46 Q-84 60 -72 26" fill="none" stroke="#2a1608" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 46 Q30 34 56 46 Q84 60 72 26" fill="none" stroke="#2a1608" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-72" cy="24" r="6" fill="none" stroke="#2a1608" stroke-width="4"/><circle cx="72" cy="24" r="6" fill="none" stroke="#2a1608" stroke-width="4"/>`,
            teeth: `<rect x="-14" y="54" width="13" height="26" rx="3" fill="#fff" stroke="#b9b9b9" stroke-width="1.4"/><rect x="1" y="54" width="13" height="24" rx="3" fill="#fff" stroke="#b9b9b9" stroke-width="1.4"/>`
        })
    }
];

// One customer's whole body, ready to drop into the board's creature group. look: the colours the scalp bumps borrow.
export function customerSvg(index) {
    const person = CUSTOMERS[index % CUSTOMERS.length];
    const [hi, mid, lo] = person.skin;
    const c = { hi, mid, lo };
    const part = person.parts(c);
    const brow = part.brow;
    const eye = (side, scale) => `
  <g transform="translate(${side * 37} -4) scale(${scale})">
    <ellipse rx="26" ry="24" fill="#0a3f47"/>
    <ellipse rx="24" ry="22" fill="${person.sclera}"/>
    <g clip-path="url(#pk-eye)">
      <g data-pupil><circle r="11" fill="#141428"/><circle r="5" fill="#000"/><circle cx="-4" cy="-4" r="3.4" fill="#fff"/></g>
      <rect data-lid x="-26" y="-26" width="52" height="12" fill="${mid}"/>
      <rect data-lid2 x="-26" y="26" width="52" height="0" fill="${mid}"/>
    </g>
    <rect data-brow="${side}" x="${brow.x}" y="${brow.y}" width="${brow.w}" height="${brow.h}" rx="${Math.min(brow.h / 2, 8)}" fill="${brow.fill}"${brow.stroke !== 'none' ? ` stroke="${brow.stroke}" stroke-width="1.6"` : ''}/>
  </g>`;
    const svg = `
<g data-shake>
  <defs>
    <radialGradient id="pk-sk" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="${hi}"/><stop offset="0.5" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient>
    <linearGradient id="pk-cape" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${person.cape[0]}"/><stop offset="1" stop-color="${person.cape[1]}"/></linearGradient>
  </defs>
  <ellipse cx="0" cy="168" rx="168" ry="84" fill="url(#pk-cape)"/>
  <ellipse cx="0" cy="98" rx="66" ry="14" fill="#f5f2ea" stroke="rgba(0,0,0,0.25)" stroke-width="1.5"/>
  ${part.ears || ''}
  ${part.jaw || ''}
  <ellipse cx="0" cy="0" rx="100" ry="92" fill="url(#pk-sk)"/>
  <ellipse data-flush cx="0" cy="0" rx="100" ry="92" fill="#ff2148" opacity="0"/>
  <ellipse cx="0" cy="0" rx="98" ry="90" fill="none" stroke="url(#pk-rim)" stroke-width="5" opacity="0.9"/>
  <ellipse cx="-34" cy="-60" rx="40" ry="15" fill="#fff" opacity="0.2" transform="rotate(-20 -34 -60)"/>
  ${part.onHead || ''}
  <g data-bumps></g>
  ${part.face || ''}
  ${eye(-1, person.eyes[0])}
  ${eye(1, person.eyes[1])}
  ${part.nose || ''}
  ${part.over || ''}
  ${part.beard || ''}
  <path data-mouth d="" fill="none" stroke="${part.mouth.color}" stroke-width="${part.mouth.width}" stroke-linecap="round"/>
  ${part.teeth || ''}
  <g data-yell opacity="0"><ellipse cx="0" cy="56" rx="26" ry="20" fill="#2a0716" stroke="#062a31" stroke-width="4"/><ellipse cx="0" cy="68" rx="14" ry="7" fill="#ff5c8a"/><rect x="-13" y="37" width="11" height="8" rx="2" fill="#fff"/><rect x="2" y="37" width="11" height="8" rx="2" fill="#fff"/></g>
  <path data-vein d="M58 -58 l9 -9 l-2 11 l11 -5 l-9 11" fill="none" stroke="#ff3156" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  <path data-tear d="M-37 26 q-7 12 0 17 q7 -5 0 -17" fill="#9be9ff" opacity="0"/>
</g>`;
    return { svg, name: person.name, who: person.who, bump: mid, edge: lo };
}
