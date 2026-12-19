/* ==========================================================
 * avatar.js — tạo nhân vật chibi 2D (SVG) phong cách sticker
 * Tỉ lệ đầu:thân ≈ 1:3, viền nâu ấm dày, cel-shading nhẹ,
 * mắt to long lanh, má hồng. Có thể thay bằng ảnh PixelLab
 * thật bằng cách đặt look.img = 'assets/avatars/xxx.png'.
 * ========================================================== */
AG.Avatar = (() => {
  const L = '#5A3A31'; // lineart nâu ấm
  const SW = 3.2;
  const P = {
    skin: ['#FFE6D5', '#FCD7BF', '#F5C7A6', '#EBB28D', '#D99C74'],
    hair: ['#2B2023', '#2B2023', '#3E2A24', '#5B3A29', '#7A4A2E', '#C98F5B', '#E9C47E', '#B7A3E6', '#F3A0BC'],
    eye: ['#4A2C22', '#3B2B4F', '#2F4A3A', '#5A3A1E', '#3A2420'],
    shirt: ['#FFFFFF', '#FFC9D9', '#BDEBD5', '#FCEBA6', '#D9CCF6', '#CDE8F6', '#FFD59E', '#F6B0B0'],
    pants: ['#2E3A5C', '#56688F', '#8C6E5A', '#3B3B48', '#7EA3C9', '#E9E4DA'],
    skirt: ['#F497B6', '#B9A6E8', '#8FD3B6', '#2E3A5C', '#F6D76B'],
    shoes: ['#FFFFFF', '#F6A5A5', '#5C4B51', '#FCEBA6', '#CDE8F6'],
  };
  const HAIR_M = ['undercut', 'messy', 'sidepart'];
  const HAIR_F = ['bob', 'long', 'ponytail', 'buns', 'twintails'];
  const ACC = ['none', 'none', 'gymbag', 'shaker', 'headphones', 'glasses', 'mic', 'bow'];

  const { pick } = AG.U;

  function mix(hex, t = 0.45, to = 255) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const m = (c) => Math.round(c + (to - c) * t);
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }

  function randomLook(gender) {
    const F = gender === 'F';
    let acc = pick(ACC);
    if (acc === 'bow' && !F) acc = 'none';
    return {
      gender,
      skin: pick(P.skin),
      hair: pick(P.hair),
      hairStyle: pick(F ? HAIR_F : HAIR_M),
      fringe: F ? pick(['bangs', 'swept']) : null,
      eye: pick(P.eye),
      top: pick(['tee', 'tee', 'hoodie']),
      shirt: pick(P.shirt),
      bottom: F ? pick(['skirt', 'pants', 'shorts']) : pick(['pants', 'pants', 'shorts']),
      pants: pick(P.pants),
      skirt: pick(P.skirt),
      stripe: Math.random() < 0.5,
      shoes: pick(P.shoes),
      acc,
    };
  }

  /* Nhân vật mẫu theo mô tả: chàng trai châu Á, undercut đen, áo phông trắng,
     quần thể thao navy, túi gym đỏ, cầm bình lắc. */
  function gymBoyLook() {
    return { gender: 'M', skin: '#FCD7BF', hair: '#2B2023', hairStyle: 'undercut', eye: '#4A2C22', top: 'tee', shirt: '#FFFFFF',
      bottom: 'pants', pants: '#2E3A5C', stripe: true, shoes: '#FFFFFF', acc: 'gymshaker' };
  }

  function staffLook() {
    return { gender: 'F', skin: '#FCD7BF', hair: '#5B3A29', hairStyle: 'bob', fringe: 'swept', eye: '#3B2B4F', top: 'tee', shirt: '#D9CCF6',
      bottom: 'skirt', skirt: '#2E3A5C', shoes: '#5C4B51', acc: 'glasses' };
  }

  /* ---------------- các phần cơ thể ---------------- */
  const s = (extra = '') => `stroke="${L}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}`;

  function backHair(lk) {
    const c = lk.hair;
    const cap = `<path d="M46,70 C40,22 72,10 100,10 C128,10 160,22 154,70 Z" fill="${c}" ${s()}/>`;
    switch (lk.hairStyle) {
      case 'bob': return `<path d="M44,64 C40,18 72,10 100,10 C128,10 160,18 156,64 L160,114 Q150,124 138,112 L62,112 Q50,124 40,114 Z" fill="${c}" ${s()}/>`;
      case 'long': return `<path d="M44,64 C40,18 72,10 100,10 C128,10 160,18 156,64 L166,176 Q152,188 136,176 L64,176 Q48,188 34,176 Z" fill="${c}" ${s()}/>`;
      case 'ponytail': return `<path d="M138,36 Q190,52 176,128 Q168,150 156,124 Q166,84 132,58 Z" fill="${c}" ${s()}/>${cap}`;
      case 'buns': return `<circle cx="56" cy="30" r="17" fill="${c}" ${s()}/><circle cx="144" cy="30" r="17" fill="${c}" ${s()}/>${cap}`;
      case 'twintails': return `<path d="M52,48 Q20,70 26,138 Q32,152 44,140 Q40,96 62,62 Z" fill="${c}" ${s()}/><path d="M148,48 Q180,70 174,138 Q168,152 156,140 Q160,96 138,62 Z" fill="${c}" ${s()}/>${cap}`;
      default: return cap;
    }
  }

  function frontHair(lk) {
    const c = lk.hair;
    const hl = `<path d="M72,30 Q86,22 102,24" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3.5" stroke-linecap="round"/>`;
    let d;
    switch (lk.hairStyle) {
      case 'undercut': d = 'M50,70 C46,28 70,14 100,14 C132,14 156,28 150,66 C145,50 138,42 126,36 C114,48 90,52 68,48 C60,54 54,62 50,70 Z'; break;
      case 'messy': d = 'M50,68 C46,26 70,14 100,14 C130,14 154,26 150,68 L142,50 L134,62 L126,44 L114,58 L104,42 L92,58 L82,44 L74,60 L64,48 Z'; break;
      case 'sidepart': d = 'M50,72 C44,28 70,12 102,14 C134,16 156,32 150,70 C140,50 120,40 96,44 C80,48 64,56 50,72 Z'; break;
      default:
        d = lk.fringe === 'bangs'
          ? 'M50,72 C48,24 72,14 100,14 C128,14 152,24 150,72 Q146,56 136,52 Q128,60 118,50 Q108,60 100,50 Q90,60 82,50 Q72,60 64,52 Q54,56 50,72 Z'
          : 'M50,76 C46,26 72,12 100,12 C130,12 154,26 150,74 C146,56 140,48 132,42 C116,60 86,58 66,46 C58,54 52,64 50,76 Z';
    }
    let out = `<path d="${d}" fill="${c}" ${s()}/>`;
    if (lk.hairStyle === 'undercut') out += `<path d="M120,22 Q132,30 136,40" fill="none" stroke="${L}" stroke-width="2" stroke-opacity=".5" stroke-linecap="round"/>`;
    if (['bob', 'long', 'ponytail', 'buns', 'twintails'].includes(lk.hairStyle)) {
      out += `<path d="M50,62 Q44,96 54,118 Q60,100 60,72 Z" fill="${c}" ${s()}/><path d="M150,62 Q156,96 146,118 Q140,100 140,72 Z" fill="${c}" ${s()}/>`;
    }
    return out + hl;
  }

  function face(lk, mood) {
    const e = lk.eye, irisLite = mix(e, 0.45);
    const eye = (cx) => `
      <ellipse cx="${cx}" cy="74" rx="9.5" ry="12" fill="${e}" stroke="${L}" stroke-width="2.4"/>
      <ellipse cx="${cx}" cy="79" rx="6" ry="5.5" fill="${irisLite}" opacity=".7"/>
      <circle cx="${cx - 3.5}" cy="69" r="4.2" fill="#fff"/><circle cx="${cx + 3.5}" cy="80" r="2" fill="#fff"/>`;
    const closedEye = (cx) => `<path d="M${cx - 9},76 Q${cx},70 ${cx + 9},76" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
    let eyes = mood === 'sick' ? closedEye(80) + closedEye(120) : eye(80) + eye(120);
    if (lk.gender === 'F' && mood !== 'sick') eyes += `<path d="M70,66 L66,62 M130,66 L134,62" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>`;
    const brows = mood === 'tired'
      ? `<path d="M70,58 Q78,60 86,56 M114,56 Q122,60 130,58" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>`
      : `<path d="M70,57 Q78,52 86,56 M114,56 Q122,52 130,57" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>`;
    const blush = `<ellipse cx="67" cy="90" rx="10" ry="5.5" fill="#FF8FA8" opacity=".5"/><ellipse cx="133" cy="90" rx="10" ry="5.5" fill="#FF8FA8" opacity=".5"/>`;
    let mouth;
    if (mood === 'tired') mouth = `<path d="M92,95 Q96,91 100,95 Q104,99 108,95" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M144,44 Q150,54 144,58 Q138,54 144,44 Z" fill="#9FD8F2" stroke="${L}" stroke-width="1.8"/>`;
    else if (mood === 'sick') mouth = `<ellipse cx="100" cy="95" rx="3.5" ry="3" fill="#D9636F" stroke="${L}" stroke-width="2"/>`;
    else mouth = `<path d="M91,90 Q100,102 109,90 Q100,94 91,90 Z" fill="#D9636F" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/>`;
    const nose = `<path d="M99,84 Q101,85 100,86" stroke="${mix(lk.skin, 0.4, 80)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    return eyes + brows + blush + nose + mouth;
  }

  function lower(lk) {
    const shoes = `<ellipse cx="85" cy="266" rx="17" ry="10" fill="${lk.shoes}" ${s()}/><ellipse cx="115" cy="266" rx="17" ry="10" fill="${lk.shoes}" ${s()}/>`;
    const skinLegs = (y) => `<rect x="76" y="${y}" width="19" height="${262 - y}" rx="9" fill="${lk.skin}" ${s()}/><rect x="105" y="${y}" width="19" height="${262 - y}" rx="9" fill="${lk.skin}" ${s()}/>`;
    if (lk.bottom === 'skirt') {
      return skinLegs(196) + shoes +
        `<path d="M66,176 L134,176 L148,218 Q100,230 52,218 Z" fill="${lk.skirt}" ${s()}/>
         <path d="M84,182 L78,220 M100,182 L100,224 M116,182 L122,220" stroke="${L}" stroke-opacity=".35" stroke-width="2"/>`;
    }
    if (lk.bottom === 'shorts') {
      return skinLegs(200) + shoes +
        `<rect x="68" y="178" width="64" height="22" rx="8" fill="${lk.pants}" ${s()}/>
         <rect x="70" y="190" width="28" height="24" rx="8" fill="${lk.pants}" ${s()}/><rect x="102" y="190" width="28" height="24" rx="8" fill="${lk.pants}" ${s()}/>`;
    }
    const stripe = lk.stripe ? `<path d="M74,192 L74,256 M126,192 L126,256" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` : '';
    return `<rect x="70" y="184" width="28" height="78" rx="11" fill="${lk.pants}" ${s()}/>
      <rect x="102" y="184" width="28" height="78" rx="11" fill="${lk.pants}" ${s()}/>
      <rect x="68" y="176" width="64" height="24" rx="9" fill="${lk.pants}" ${s()}/>
      <path d="M100,186 L100,206" stroke="${L}" stroke-opacity=".4" stroke-width="2"/>
      <path d="M106,190 L128,190 L128,256 L114,258 Z" fill="#000" opacity=".08"/>` + stripe + shoes;
  }

  function arm(lk, side) {
    const left = side === 'L';
    const x = left ? 58 : 124, ang = left ? 14 : -14, px = left ? 68 : 132;
    const long = lk.top === 'hoodie';
    return `<g transform="rotate(${ang} ${px} 128)">
      <rect x="${x}" y="124" width="18" height="60" rx="9" fill="${lk.skin}" ${s()}/>
      <rect x="${x - 2}" y="121" width="22" height="${long ? 58 : 28}" rx="10" fill="${lk.shirt}" ${s()}/>
    </g>`;
  }
  const hand = (x, y, lk) => `<circle cx="${x}" cy="${y}" r="9" fill="${lk.skin}" ${s()}/>`;

  function torso(lk) {
    const c = lk.shirt;
    let out = '';
    if (lk.top === 'hoodie') out += `<path d="M74,118 Q100,104 126,118 L120,132 Q100,124 80,132 Z" fill="${mix(c, 0.15, 0)}" ${s()}/>`;
    out += `<path d="M66,124 Q100,112 134,124 L140,186 Q100,195 60,186 Z" fill="${c}" ${s()}/>
      <path d="M112,118 Q130,120 134,124 L140,186 Q126,190 114,191 Z" fill="#000" opacity=".07"/>`;
    if (lk.top === 'hoodie') {
      out += `<path d="M80,160 L120,160 L116,180 L84,180 Z" fill="none" ${s('stroke-opacity=".6"')}/>
        <path d="M94,124 L92,146 M106,124 L108,146" stroke="${L}" stroke-width="2.2" stroke-linecap="round"/>`;
    } else {
      out += `<path d="M88,118 Q100,128 112,118" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return out;
  }

  function accBack(lk) {
    if (lk.acc === 'gymbag' || lk.acc === 'gymshaker') {
      return `<path d="M120,122 L52,196" stroke="#B9383F" stroke-width="5" stroke-linecap="round"/>`;
    }
    return '';
  }

  function accFront(lk) {
    let out = '';
    if (lk.acc === 'gymbag' || lk.acc === 'gymshaker') {
      out += `<g><rect x="18" y="184" width="50" height="34" rx="12" fill="#E85D5D" ${s()}/>
        <path d="M26,196 L60,196" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M30,186 Q43,170 56,186" fill="none" stroke="${L}" stroke-width="3"/>
        <path d="M22,208 Q40,214 64,206" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="6"/></g>`;
    }
    if (lk.acc === 'shaker' || lk.acc === 'gymshaker') {
      out += `<rect x="139" y="160" width="17" height="30" rx="4" fill="#F3FBF8" ${s()}/>
        <rect x="137" y="154" width="21" height="9" rx="3" fill="#8FD3B6" ${s()}/>
        <rect x="141" y="174" width="13" height="14" rx="2" fill="#F4C6A5" opacity=".7"/>`;
    }
    if (lk.acc === 'mic') {
      out += `<path d="M147,186 L152,156" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="153" cy="150" r="9" fill="#BFC4D6" ${s()}/>`;
    }
    return out;
  }

  function accHead(lk) {
    if (lk.acc === 'glasses') {
      return `<circle cx="80" cy="75" r="14" fill="#fff" fill-opacity=".15" stroke="${L}" stroke-width="2.6"/>
        <circle cx="120" cy="75" r="14" fill="#fff" fill-opacity=".15" stroke="${L}" stroke-width="2.6"/>
        <path d="M94,74 Q100,70 106,74" stroke="${L}" stroke-width="2.6" fill="none"/>`;
    }
    if (lk.acc === 'bow') {
      return `<g transform="translate(136 30) rotate(18)"><path d="M0,0 L-16,-10 L-16,10 Z M0,0 L16,-10 L16,10 Z" fill="#F497B6" ${s()}/>
        <circle cx="0" cy="0" r="5" fill="#F7B6CB" ${s()}/></g>`;
    }
    return '';
  }

  function neckAcc(lk) {
    if (lk.acc !== 'headphones') return '';
    return `<path d="M74,118 Q100,138 126,118" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
      <rect x="64" y="108" width="16" height="20" rx="7" fill="#F497B6" ${s()}/><rect x="120" y="108" width="16" height="20" rx="7" fill="#F497B6" ${s()}/>`;
  }

  /** Trả về chuỗi SVG nhân vật */
  function svg(lk, mood = 'happy') {
    if (!lk) return '';
    if (lk.img) return `<img src="${lk.img}" alt="" class="w-full h-full object-contain" draggable="false">`;
    return `<svg viewBox="0 0 200 290" xmlns="http://www.w3.org/2000/svg" class="chibi">
      <ellipse cx="100" cy="276" rx="52" ry="8" fill="#5C4B51" opacity=".14"/>
      ${backHair(lk)}
      ${lower(lk)}
      ${arm(lk, 'L')}${arm(lk, 'R')}
      ${torso(lk)}
      ${accBack(lk)}
      ${accFront(lk)}
      ${hand(53, 186, lk)}${hand(147, 186, lk)}
      <rect x="91" y="102" width="18" height="18" rx="5" fill="${lk.skin}" ${s()}/>
      ${neckAcc(lk)}
      <circle cx="52" cy="74" r="8.5" fill="${lk.skin}" ${s()}/><circle cx="148" cy="74" r="8.5" fill="${lk.skin}" ${s()}/>
      <path d="M50,66 C50,30 75,20 100,20 C125,20 150,30 150,66 C150,96 128,112 100,112 C72,112 50,96 50,66 Z" fill="${lk.skin}" ${s()}/>
      <path d="M128,98 Q146,86 149,66 Q150,92 128,104 Z" fill="#000" opacity=".05"/>
      ${face(lk, mood)}
      ${frontHair(lk)}
      ${accHead(lk)}
    </svg>`;
  }

  /** Chọn biểu cảm theo trạng thái nghệ sĩ */
  function moodOf(a) {
    if (!a) return 'happy';
    if (a.hospitalUntil != null) return 'sick';
    if (a.stats.stamina <= 20) return 'tired';
    return 'happy';
  }

  const forArtist = (a) => svg(a.look, moodOf(a));

  return { randomLook, gymBoyLook, staffLook, svg, forArtist, moodOf };
})();
