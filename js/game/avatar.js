/* ==========================================================
 * avatar.js — nhân vật 2D phong cách anime/webtoon mảnh mai
 * Dáng cao (đầu ≈ 1/7 chiều cao), mặt thon cằm nhọn, mắt long lanh,
 * má hồng nhẹ, tóc mềm mượt, viền nâu ấm mảnh, đổ bóng cel nhẹ.
 * Có thể thay bằng ảnh thật: đặt look.img = 'assets/avatars/xxx.png'.
 * ========================================================== */
AG.Avatar = (() => {
  const L = '#5A3A31'; // lineart nâu ấm
  const SW = 2.2;
  const P = {
    skin: ['#FFE9DC', '#FCDCC6', '#F5CBAE', '#EBB592', '#D99F78'],
    hair: ['#2B2023', '#2B2023', '#3E2A24', '#5B3A29', '#7A4A2E', '#C98F5B', '#E9C47E', '#B7A3E6', '#F3A0BC'],
    eye: ['#4A2C22', '#3B2B4F', '#2F4A3A', '#5A3A1E', '#3A2420', '#6B4A8F'],
    shirt: ['#FFFFFF', '#FFFFFF', '#FFC9D9', '#BDEBD5', '#FCEBA6', '#D9CCF6', '#CDE8F6', '#FFD59E', '#F6B0B0'],
    pants: ['#2E3A5C', '#56688F', '#8C6E5A', '#3B3B48', '#7EA3C9', '#E9E4DA'],
    skirt: ['#C9B6EC', '#B9A6E8', '#F497B6', '#8FD3B6', '#2E3A5C', '#F6D76B', '#E8E0F7'],
    shoes: ['#FFFFFF', '#F6A5A5', '#5C4B51', '#FCEBA6', '#CDE8F6', '#E8D7C7'],
  };
  const HAIR_M = ['undercut', 'messy', 'sidepart'];
  const HAIR_F = ['long', 'long', 'bob', 'ponytail', 'buns', 'twintails'];
  const ACC = ['none', 'none', 'none', 'gymbag', 'shaker', 'headphones', 'glasses', 'mic', 'bow'];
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
      top: F ? pick(['tee', 'offshoulder', 'offshoulder', 'hoodie']) : pick(['tee', 'tee', 'hoodie']),
      shirt: pick(P.shirt),
      bottom: F ? pick(['skirt', 'skirt', 'pants', 'shorts']) : pick(['pants', 'pants', 'shorts']),
      pants: pick(P.pants),
      skirt: pick(P.skirt),
      stripe: Math.random() < 0.5,
      shoes: pick(P.shoes),
      pose: F ? pick(['hip', 'hip', 'relaxed']) : pick(['relaxed', 'relaxed', 'hip']),
      acc,
    };
  }

  /* Chàng trai mẫu: undercut đen, áo phông trắng, quần thể thao navy, túi gym đỏ, bình lắc. */
  function gymBoyLook() {
    return { gender: 'M', skin: '#FCDCC6', hair: '#2B2023', hairStyle: 'undercut', eye: '#4A2C22', top: 'tee', shirt: '#FFFFFF',
      bottom: 'pants', pants: '#2E3A5C', stripe: true, shoes: '#FFFFFF', pose: 'relaxed', acc: 'gymshaker',
      img: 'assets/avatars/gym-boy.png' }; // sprite PixelLab
  }

  /* Cô gái tóc dài, áo trễ vai trắng, váy xếp ly tím lavender (sprite PixelLab). */
  function lavenderGirlLook() {
    return { gender: 'F', skin: '#FCDCC6', hair: '#5B3A29', hairStyle: 'long', fringe: 'swept', eye: '#4A2C22', top: 'offshoulder', shirt: '#FFFFFF',
      bottom: 'skirt', skirt: '#C9B6EC', shoes: '#FFFFFF', pose: 'hip', acc: 'none', img: 'assets/avatars/lavender-girl.png' };
  }

  function staffLook() {
    return { gender: 'F', skin: '#FCDCC6', hair: '#5B3A29', hairStyle: 'bob', fringe: 'swept', eye: '#3B2B4F', top: 'tee', shirt: '#D9CCF6',
      bottom: 'skirt', skirt: '#2E3A5C', shoes: '#5C4B51', pose: 'relaxed', acc: 'glasses' };
  }

  /* ---------------- công cụ vẽ ---------------- */
  const s = (w = SW) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  /** Chi (tay/chân) = nét dày có viền: vẽ nét đậm màu viền rồi nét màu bên trong */
  const limb = (pts, color, w) => {
    const d = 'M' + pts.map((p) => p.join(',')).join(' L');
    return `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w + SW * 2}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  /* Khung xương theo giới tính & dáng đứng */
  function rig(lk) {
    const F = lk.gender === 'F';
    const sh = F ? [[78, 110], [122, 110]] : [[72, 112], [128, 112]];
    const armW = F ? 9 : 11;
    const left = [sh[0], [sh[0][0] - 8, 168], [sh[0][0] - 10, 222]];
    const right = lk.pose === 'hip'
      ? [sh[1], [sh[1][0] + 24, 148], [sh[1][0] - 3, 172]]
      : [sh[1], [sh[1][0] + 8, 168], [sh[1][0] + 10, 222]];
    const waist = F ? 168 : 178;
    const legX = F ? [90, 110] : [88, 112];
    return { F, sh, armW, left, right, waist, legX, legW: F ? 12 : 14 };
  }

  /* ---------------- tóc ---------------- */
  function backHair(lk) {
    const c = lk.hair;
    const cap = `<path d="M74,54 C70,14 130,14 126,54 Z" fill="${c}" ${s()}/>`;
    switch (lk.hairStyle) {
      case 'long': return `<path d="M74,46 C70,12 130,12 126,46 C128,90 136,130 134,170 Q138,190 128,206 Q122,196 116,208 Q108,196 100,206 Q92,196 84,208 Q78,196 72,206 Q62,190 66,170 C64,130 72,90 74,46 Z" fill="${c}" ${s()}/>`;
      case 'bob': return `<path d="M74,46 C70,14 130,14 126,46 C128,70 133,90 129,104 Q114,108 100,101 Q86,108 71,104 C67,90 72,70 74,46 Z" fill="${c}" ${s()}/>`;
      case 'ponytail': return `<path d="M118,32 Q156,48 146,112 Q142,150 128,174 Q132,132 124,98 Q128,70 114,46 Z" fill="${c}" ${s()}/>${cap}`;
      case 'buns': return `<circle cx="79" cy="24" r="11" fill="${c}" ${s()}/><circle cx="121" cy="24" r="11" fill="${c}" ${s()}/>${cap}`;
      case 'twintails': return `<path d="M80,38 Q56,60 60,122 Q58,162 70,184 Q74,142 78,112 Q80,82 88,56 Z" fill="${c}" ${s()}/>
        <path d="M120,38 Q144,60 140,122 Q142,162 130,184 Q126,142 122,112 Q120,82 112,56 Z" fill="${c}" ${s()}/>${cap}`;
      default: return `<path d="M75,56 C70,16 130,16 125,56 Z" fill="${c}" ${s()}/>`;
    }
  }

  function frontHair(lk) {
    const c = lk.hair;
    let d;
    switch (lk.hairStyle) {
      case 'undercut': d = 'M76,54 C72,24 90,14 102,14 C118,14 128,26 124,52 C121,40 114,34 106,32 C98,42 86,44 80,40 C78,44 77,49 76,54 Z'; break;
      case 'messy': d = 'M76,58 C72,24 90,16 100,16 C112,16 128,24 124,58 L120,46 L116,54 L112,40 L106,50 L100,38 L94,50 L88,40 L84,52 L80,44 Z'; break;
      case 'sidepart': d = 'M76,60 C72,22 92,14 104,16 C118,18 128,30 124,58 C118,44 108,38 96,40 C88,42 80,48 76,60 Z'; break;
      default:
        d = lk.fringe === 'bangs'
          ? 'M76,60 C72,26 90,18 100,18 C112,18 128,26 124,60 Q120,46 114,42 Q110,50 104,44 Q98,52 92,44 Q86,52 82,46 Q78,52 76,60 Z'
          : 'M76,62 C72,24 92,16 102,16 C118,16 128,28 124,60 C120,46 114,40 108,36 C100,48 88,50 80,44 C78,50 77,56 76,62 Z';
    }
    let out = `<path d="${d}" fill="${c}" ${s()}/>`;
    if (!HAIR_M.includes(lk.hairStyle)) {
      out += `<path d="M77,48 Q71,80 76,104 Q81,86 81,58 Z" fill="${c}" ${s()}/><path d="M123,48 Q129,80 124,104 Q119,86 119,58 Z" fill="${c}" ${s()}/>`;
    } else {
      out += `<path d="M76,50 Q75,60 77,66 M124,50 Q125,60 123,66" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    }
    out += `<path d="M86,28 Q96,21 108,23" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M113,26 Q118,28 121,33" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`;
    return out;
  }

  /* ---------------- mặt ---------------- */
  function face(lk, mood) {
    const e = lk.eye, lite = mix(e, 0.5);
    const eye = (cx, flip) => `
      <ellipse cx="${cx}" cy="63" rx="5.6" ry="7.4" fill="${e}"/>
      <ellipse cx="${cx}" cy="66.5" rx="3.8" ry="3.4" fill="${lite}" opacity=".8"/>
      <circle cx="${cx - 1.8}" cy="60" r="2.3" fill="#fff"/><circle cx="${cx + 1.6}" cy="66.5" r=".9" fill="#fff"/>
      <path d="M${cx - 7},${57.5} Q${cx},${52.5} ${cx + 7},${57.5}" fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"/>
      ${lk.gender === 'F' ? `<path d="M${cx + (flip ? -7 : 7)},57.5 l${flip ? -2.5 : 2.5},-2" stroke="${L}" stroke-width="1.6" stroke-linecap="round"/>` : ''}`;
    const closed = (cx) => `<path d="M${cx - 5},64 Q${cx},60 ${cx + 5},64" fill="none" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`;
    const eyes = mood === 'sick' ? closed(89) + closed(111) : eye(89, true) + eye(111, false);
    const brows = mood === 'tired'
      ? `<path d="M84,51 Q89,52 94,49 M106,49 Q111,52 116,51" fill="none" stroke="${L}" stroke-width="1.5" stroke-linecap="round"/>`
      : `<path d="M84,51 Q89,48 94,50 M106,50 Q111,48 116,51" fill="none" stroke="${L}" stroke-width="1.5" stroke-linecap="round"/>`;
    const blush = `<ellipse cx="83.5" cy="72" rx="4.5" ry="2.3" fill="#FF8FA8" opacity=".45"/><ellipse cx="116.5" cy="72" rx="4.5" ry="2.3" fill="#FF8FA8" opacity=".45"/>`;
    const nose = `<path d="M100,69 q1,1.6 -.4,2.4" stroke="${mix(lk.skin, 0.45, 70)}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    let mouth;
    if (mood === 'tired') mouth = `<path d="M96,79 Q98,77.5 100,79 Q102,80.5 104,79" fill="none" stroke="${L}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M126,40 Q130,47 126,50 Q122,47 126,40 Z" fill="#9FD8F2" stroke="${L}" stroke-width="1.2"/>`;
    else if (mood === 'sick') mouth = `<ellipse cx="100" cy="79" rx="2" ry="1.6" fill="#D9636F"/>`;
    else mouth = `<path d="M95.5,77.5 Q100,83 104.5,77.5 Q100,79.5 95.5,77.5 Z" fill="#E07A86" stroke="${L}" stroke-width="1.3" stroke-linejoin="round"/>`;
    return eyes + brows + blush + nose + mouth;
  }

  /* ---------------- thân dưới ---------------- */
  function lower(lk, R) {
    const [lx, rx] = R.legX, w = R.legW, y0 = R.waist;
    const skinLegs = (from) => limb([[lx, from], [lx - 1, 292], [lx - 1, 378]], lk.skin, w) + limb([[rx, from], [rx + 1, 292], [rx + 1, 378]], lk.skin, w);
    const shoes = (sandal) => `<ellipse cx="${lx - 3}" cy="386" rx="10" ry="5.5" fill="${lk.shoes}" ${s()}/><ellipse cx="${rx + 3}" cy="386" rx="10" ry="5.5" fill="${lk.shoes}" ${s()}/>
      ${sandal ? `<path d="M${lx - 7},378 L${lx + 3},378 M${rx - 3},378 L${rx + 7},378" stroke="${mix(lk.shoes, 0.3, 60)}" stroke-width="2.4" stroke-linecap="round"/>` : ''}`;
    if (lk.bottom === 'skirt') {
      const c = lk.skirt || '#C9B6EC';
      const sk = `<path d="M82,${y0 - 4} L118,${y0 - 4} L148,300 Q100,312 52,300 Z" fill="${c}" ${s()}/>
        <path d="M100,${y0 + 4} L100,306 M92,${y0 + 4} L78,303 M108,${y0 + 4} L122,303 M86,${y0 + 4} L63,300 M114,${y0 + 4} L137,300" stroke="${L}" stroke-opacity=".3" stroke-width="1.4"/>
        <path d="M100,${y0 + 4} L120,${y0 + 4} L144,298 Q128,303 112,305 Z" fill="#000" opacity=".06"/>
        <rect x="82" y="${y0 - 6}" width="36" height="9" rx="3" fill="${mix(c, 0.15, 0)}" ${s()}/>`;
      return skinLegs(290) + shoes(true) + sk;
    }
    const hip = `<path d="M${R.F ? 82 : 74},${y0 - 4} L${R.F ? 118 : 126},${y0 - 4} L${R.F ? 122 : 128},${y0 + 32} L${R.F ? 78 : 72},${y0 + 32} Z" fill="${lk.pants}" ${s()}/>`;
    if (lk.bottom === 'shorts') {
      return skinLegs(y0 + 30) + shoes(false) + hip +
        limb([[lx, y0 + 20], [lx - 1, y0 + 52]], lk.pants, w + 8) + limb([[rx, y0 + 20], [rx + 1, y0 + 52]], lk.pants, w + 8);
    }
    const stripe = lk.stripe ? `<path d="M${lx - 10},${y0 + 24} L${lx - 10},372 M${rx + 10},${y0 + 24} L${rx + 10},372" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : '';
    return shoes(false) + limb([[lx, y0 + 16], [lx - 1, 292], [lx - 1, 376]], lk.pants, w + 8) + limb([[rx, y0 + 16], [rx + 1, 292], [rx + 1, 376]], lk.pants, w + 8) +
      hip + `<path d="M100,${y0 + 6} L100,${y0 + 30}" stroke="${L}" stroke-opacity=".35" stroke-width="1.5"/>` + stripe;
  }

  /* ---------------- thân trên ---------------- */
  function torso(lk, R) {
    const c = lk.shirt;
    let out = '';
    if (R.F) {
      if (lk.top === 'offshoulder') {
        out += `<path d="M74,108 Q100,100 126,108 L124,122 L76,122 Z" fill="${lk.skin}" ${s()}/>
          <path d="M92,104 Q100,108 108,104" fill="none" stroke="${mix(lk.skin, 0.35, 60)}" stroke-width="1.2"/>
          <path d="M74,114 Q100,122 126,114 Q127,134 120,150 Q116,160 117,168 L83,168 Q84,160 80,150 Q73,134 74,114 Z" fill="${c}" ${s()}/>
          <path d="M74,114 q4,4 8,1 q4,4 8,1 q4,4 8,1 q4,4 8,1 q4,4 8,1 q4,4 8,1 q4,4 8,0" fill="none" stroke="${L}" stroke-opacity=".45" stroke-width="1.3"/>`;
      } else {
        out += `<path d="M76,106 Q100,100 124,106 Q128,130 120,150 Q116,160 117,168 L83,168 Q84,160 80,150 Q72,130 76,106 Z" fill="${c}" ${s()}/>
          <path d="M92,104 Q100,112 108,104" fill="none" stroke="${L}" stroke-width="1.6" stroke-linecap="round"/>`;
      }
      out += `<path d="M108,110 Q124,108 124,116 Q126,136 119,152 Q116,162 117,168 L106,168 Z" fill="#000" opacity=".06"/>`;
    } else {
      out += `<path d="M68,108 Q100,100 132,108 Q134,140 126,178 L74,178 Q66,140 68,108 Z" fill="${c}" ${s()}/>
        <path d="M110,106 Q130,106 132,110 Q134,140 126,178 L112,178 Z" fill="#000" opacity=".06"/>
        <path d="M91,104 Q100,113 109,104" fill="none" stroke="${L}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    if (lk.top === 'hoodie') {
      out += `<path d="M86,100 Q100,94 114,100 L110,110 Q100,106 90,110 Z" fill="${mix(c, 0.15, 0)}" ${s(1.6)}/>
        <path d="M95,108 L94,128 M105,108 L106,128" stroke="${L}" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M86,${R.waist - 30} L114,${R.waist - 30} L111,${R.waist - 12} L89,${R.waist - 12} Z" fill="none" ${s(1.4)} stroke-opacity=".6"/>`;
    }
    return out;
  }

  function arm(lk, R, pts) {
    let out = limb(pts, lk.skin, R.armW);
    if (lk.top === 'hoodie') out += limb([pts[0], pts[1], lerp(pts[1], pts[2], 0.82)], lk.shirt, R.armW + 5);
    else if (lk.top === 'offshoulder') out += limb([lerp(pts[0], pts[1], 0.08), lerp(pts[0], pts[1], 0.42)], lk.shirt, R.armW + 9);
    else out += limb([pts[0], lerp(pts[0], pts[1], 0.4)], lk.shirt, R.armW + 7);
    return out;
  }
  const hand = (p, lk) => `<circle cx="${p[0]}" cy="${p[1]}" r="5.2" fill="${lk.skin}" ${s()}/>`;

  /* ---------------- phụ kiện ---------------- */
  function accessories(lk, R) {
    const lh = R.left[2], rh = R.right[2];
    let back = '', front = '', head = '', neck = '';
    const bag = lk.acc === 'gymbag' || lk.acc === 'gymshaker';
    if (bag) {
      front += `<path d="M${lh[0] - 8},${lh[1] + 14} Q${lh[0]},${lh[1] - 8} ${lh[0] + 8},${lh[1] + 14}" fill="none" stroke="${L}" stroke-width="2.4"/>
        <rect x="${lh[0] - 24}" y="${lh[1] + 12}" width="48" height="30" rx="10" fill="#E85D5D" ${s()}/>
        <path d="M${lh[0] - 17},${lh[1] + 22} L${lh[0] + 17},${lh[1] + 22}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
        <path d="M${lh[0] - 20},${lh[1] + 34} Q${lh[0]},${lh[1] + 40} ${lh[0] + 20},${lh[1] + 32}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="5"/>`;
    }
    if ((lk.acc === 'shaker' || lk.acc === 'gymshaker') && lk.pose !== 'hip') {
      front += `<rect x="${rh[0] - 7}" y="${rh[1] - 18}" width="14" height="26" rx="3" fill="#F3FBF8" ${s()}/>
        <rect x="${rh[0] - 9}" y="${rh[1] - 24}" width="18" height="8" rx="3" fill="#8FD3B6" ${s()}/>
        <rect x="${rh[0] - 5}" y="${rh[1] - 4}" width="10" height="10" rx="2" fill="#F4C6A5" opacity=".7"/>`;
    }
    if (lk.acc === 'mic' && lk.pose !== 'hip') {
      front += `<path d="M${rh[0]},${rh[1]} L${rh[0] + 4},${rh[1] - 26}" stroke="${L}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${rh[0] + 5}" cy="${rh[1] - 31}" r="6.5" fill="#BFC4D6" ${s()}/>`;
    }
    if (lk.acc === 'headphones') {
      neck = `<path d="M86,100 Q100,114 114,100" fill="none" stroke="${L}" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="79" y="93" width="10" height="13" rx="4" fill="#F497B6" ${s(1.6)}/><rect x="111" y="93" width="10" height="13" rx="4" fill="#F497B6" ${s(1.6)}/>`;
    }
    if (lk.acc === 'glasses') {
      head = `<circle cx="89" cy="63" r="8.5" fill="#fff" fill-opacity=".12" stroke="${L}" stroke-width="1.6"/>
        <circle cx="111" cy="63" r="8.5" fill="#fff" fill-opacity=".12" stroke="${L}" stroke-width="1.6"/>
        <path d="M97.5,62 Q100,60 102.5,62" stroke="${L}" stroke-width="1.6" fill="none"/>`;
    }
    if (lk.acc === 'bow') {
      head = `<g transform="translate(118 28) rotate(18)"><path d="M0,0 L-10,-6 L-10,6 Z M0,0 L10,-6 L10,6 Z" fill="#F497B6" ${s(1.6)}/><circle r="3" fill="#F7B6CB" ${s(1.4)}/></g>`;
    }
    return { back, front, head, neck };
  }

  /** Trả về chuỗi SVG nhân vật (viewBox 200×400) */
  function svg(lk, mood = 'happy') {
    if (!lk) return '';
    if (lk.img) return `<img src="${lk.img}" alt="" class="chibi pix" draggable="false">`;
    lk = { pose: lk.gender === 'F' ? 'hip' : 'relaxed', ...lk };
    const R = rig(lk);
    const acc = accessories(lk, R);
    return `<svg viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg" class="chibi">
      <ellipse cx="100" cy="390" rx="40" ry="6" fill="#5C4B51" opacity=".14"/>
      <g transform="translate(100 96) scale(1.15) translate(-100 -96)">${backHair(lk)}</g>
      ${lower(lk, R)}
      <rect x="94" y="82" width="12" height="24" rx="5" fill="${lk.skin}" ${s()}/>
      <path d="M94,90 Q100,96 106,90 L106,96 Q100,100 94,96 Z" fill="#000" opacity=".08"/>
      ${torso(lk, R)}
      ${acc.neck}
      ${arm(lk, R, R.left)}${arm(lk, R, R.right)}
      ${acc.front}
      ${hand(R.left[2], lk)}${hand(R.right[2], lk)}
      <g transform="translate(100 96) scale(1.15) translate(-100 -96)">
      <circle cx="76.5" cy="63" r="4.5" fill="${lk.skin}" ${s()}/><circle cx="123.5" cy="63" r="4.5" fill="${lk.skin}" ${s()}/>
      <path d="M76,58 C76,34 88,26 100,26 C112,26 124,34 124,58 C124,74 114,88 100,90 C86,88 76,74 76,58 Z" fill="${lk.skin}" ${s()}/>
      <path d="M114,80 Q123,70 124,58 Q125,76 112,86 Z" fill="#000" opacity=".05"/>
      ${face(lk, mood)}
      ${frontHair(lk)}
      ${acc.head}</g>
    </svg>`;
  }

  function moodOf(a) {
    if (!a) return 'happy';
    if (a.hospitalUntil != null) return 'sick';
    if (a.stats.stamina <= 20) return 'tired';
    return 'happy';
  }
  const forArtist = (a) => svg(a.look, moodOf(a));

  return { randomLook, gymBoyLook, lavenderGirlLook, staffLook, svg, forArtist, moodOf };
})();
