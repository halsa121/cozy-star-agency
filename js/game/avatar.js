/* ==========================================================
 * avatar.js — nhân vật chibi pixel art (32×48), ghép từ các bộ
 * phận vẽ sẵn (art/chibi-*.piskel → js/core/sprites.js).
 * Mỗi nghệ sĩ có bảng màu riêng (da, tóc, mắt, áo, quần, giày,
 * phụ kiện). Từ mỗi màu, game tự tạo 4 tông: sáng / nền / bóng /
 * viền, nên nét viền mềm theo màu chất liệu thay vì một màu đen.
 * Nét mặt đổi theo trạng thái (vui, mệt, ốm).
 * Ảnh ghép được vẽ lên canvas một lần rồi lưu đệm (data URL).
 * ========================================================== */
AG.Avatar = (() => {
  const { pick } = AG.U;
  const OUTLINE = '#4A3038';
  const P = {
    skin: ['#FFEADF', '#FFE1D2', '#F8D3BC', '#EEBD9C', '#DDA582'],
    hair: ['#3A2C33', '#3A2C33', '#5A3D33', '#7A4E36', '#A8714A', '#E6BF7A', '#F6DFA0', '#B9A5EA', '#F5A9C4', '#8CCFE0'],
    eye: ['#6B4A3A', '#5C4A8C', '#3E7A6A', '#8A5A2B', '#C0587A', '#3D6FA8'],
    top: ['#FFFFFF', '#FFD3E0', '#C7EEDD', '#FDF0B0', '#E1D6FA', '#D2ECFA', '#FFDDB5', '#9FDCC2', '#F7A8C0', '#D8B48E'],
    accent: ['#F28B8B', '#C9B6EC', '#5B6C9E', '#F7A8C0', '#9FDCC2', '#FBE08A', '#C8464C'],
    pants: ['#5B6C9E', '#7E95C7', '#A98C78', '#6E6A80', '#9CC3E6', '#F2EDE4'],
    skirt: ['#C9B6EC', '#F7A8C0', '#9FDCC2', '#FBE08A', '#A9D6F2', '#F2B8A0', '#5B6C9E', '#8A5E4A'],
    shoes: ['#FFFFFF', '#F7A8C0', '#8C6E73', '#FBE08A', '#A9D6F2', '#C9B6EC', '#6A4032'],
    acc: ['#F7A8C0', '#FBE08A', '#9FDCC2', '#C9B6EC', '#A9D6F2', '#F28B8B'],
  };
  const STYLE = {
    F: { front: ['bangs', 'bangs', 'swept', 'center', 'wispy', 'hime', 'sidebang'],
      back: ['long', 'long', 'wavy', 'bob', 'ponytail', 'sidetail', 'twintails', 'buns', 'braids'],
      top: ['tee', 'offshoulder', 'hoodie', 'sailor', 'shirt', 'sweater', 'cardigan', 'cardigan', 'jacket', 'dress', 'dress', 'overalls'],
      bottom: ['skirt', 'skirt', 'longskirt', 'pants', 'jeans', 'shorts'],
      shoes: ['sneakers', 'sneakers', 'boots', 'sandals', 'loafers', 'loafers'],
      eyes: ['round', 'sparkle', 'sparkle', 'gentle', 'droopy'],
      acc: ['none', 'none', 'bow', 'clip', 'star', 'flower', 'catears', 'headband', 'glasses', 'headphones', 'cap', 'beanie'] },
    M: { front: ['short', 'messy', 'side', 'fluffy', 'buzz', 'curtain', 'curly'], back: ['short', 'short', 'wolf'],
      top: ['tee', 'tee', 'hoodie', 'shirt', 'sweater', 'cardigan', 'jacket', 'vest', 'overalls'],
      bottom: ['pants', 'pants', 'jeans', 'shorts'],
      shoes: ['sneakers', 'sneakers', 'boots'],
      eyes: ['round', 'gentle', 'sharp', 'sharp', 'droopy'],
      acc: ['none', 'none', 'none', 'none', 'glasses', 'headphones', 'cap', 'beanie'] },
  };
  const SMILES = ['happy', 'smile', 'open', 'cat', 'grin', 'pout'];
  const HATS = ['cap', 'beanie', 'catears', 'headband', 'headphones'];

  /* ---------------- màu ---------------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v * (1 - t) + B[i] * t)); };
  const lum = (h) => { const [r, g, b] = hex(h); return (0.3 * r + 0.59 * g + 0.11 * b) / 255; };
  /** 4 tông cho một chất liệu: sáng (ngả kem ấm) / nền / bóng (ngả tím hồng) / viền (nâu đậm cùng màu) */
  function ramp(c) {
    const L = lum(c);
    return [mix(c, '#FFF6EA', L < 0.4 ? 0.45 : 0.35), c, mix(c, '#7A4A6A', L > 0.75 ? 0.3 : 0.26), mix(c, '#3A2228', L > 0.55 ? 0.62 : 0.55)];
  }
  const MAT = [['hair', 'lhHq'], ['topColor', 'utTV'], ['accent', 'iaAj'], ['bottomColor', 'rpPy'], ['shoes', 'gfFd'], ['accColor', 'ncCD']];
  function palette(lk) {
    const s = lk.skin, p = {};
    [mix(s, '#FFFFFF', 0.45), s, mix(s, '#D27C78', 0.28), mix(s, '#7A3A38', 0.62)].forEach((c, i) => { p['ksSZ'[i]] = c; });
    for (const [key, letters] of MAT) ramp(lk[key] || '#CCCCCC').forEach((c, i) => { p[letters[i]] = c; });
    Object.assign(p, {
      e: lk.eye, v: mix(lk.eye, '#FFFFFF', 0.35), E: mix(lk.eye, '#24141C', 0.78), w: '#FFFFFF', W: '#E4DCE0',
      m: '#D85F6E', M: mix(s, '#8A3A44', 0.62), b: mix(s, '#FF7F86', 0.42), o: OUTLINE,
    });
    return p;
  }

  /* ---------------- ngoại hình ---------------- */
  function randomLook(gender) {
    const g = gender === 'F' ? 'F' : 'M', st = STYLE[g];
    const bottom = pick(st.bottom), front = pick(st.front);
    let acc = pick(st.acc);
    // tóc dựng / xoăn bồng không đội mũ được
    if (HATS.includes(acc) && ['messy', 'curly'].includes(front)) acc = 'glasses';
    return {
      v: 4, gender: g,
      skin: pick(P.skin), hair: pick(P.hair), eye: pick(P.eye),
      front, back: pick(st.back), eyes: pick(st.eyes), smile: pick(SMILES),
      top: pick(st.top), topColor: pick(P.top), accent: pick(P.accent),
      bottom, bottomColor: pick(['skirt', 'longskirt'].includes(bottom) ? P.skirt : P.pants),
      shoeStyle: pick(st.shoes), shoes: pick(P.shoes), acc, accColor: pick(P.acc),
    };
  }

  /* Trợ lý Mai */
  function staffLook() {
    return { v: 4, gender: 'F', skin: '#FFE1D2', hair: '#5A3D33', eye: '#5C4A8C', front: 'bangs', back: 'bob', eyes: 'round', smile: 'happy', shoeStyle: 'sneakers',
      top: 'shirt', topColor: '#E1D6FA', accent: '#F7A8C0', bottom: 'skirt', bottomColor: '#5B6C9E', shoes: '#8C6E73', acc: 'glasses', accColor: OUTLINE };
  }

  /* NPC cố định: Trưởng phòng quản lý nghệ sĩ & Trưởng phòng Nhân sự */
  const NPC = {
    head: { v: 4, gender: 'M', skin: '#F8D3BC', hair: '#3A2C33', eye: '#3E7A6A', front: 'side', back: 'short', eyes: 'gentle', smile: 'smile', shoeStyle: 'boots',
      top: 'jacket', topColor: '#5B6C9E', accent: '#FFFFFF', bottom: 'pants', bottomColor: '#6E6A80', shoes: '#8C6E73', acc: 'glasses', accColor: OUTLINE },
    hr: { v: 4, gender: 'F', skin: '#FFE1D2', hair: '#7A4E36', eye: '#8A5A2B', front: 'swept', back: 'buns', eyes: 'gentle', smile: 'happy', shoeStyle: 'sneakers',
      top: 'sweater', topColor: '#C7EEDD', accent: '#9FDCC2', bottom: 'longskirt', bottomColor: '#F2B8A0', shoes: '#FFFFFF', acc: 'clip', accColor: '#FBE08A' },
  };
  const npcLook = (k) => (k === 'mai' ? staffLook() : NPC[k]);

  /** Chuyển ngoại hình từ bản lưu cũ (SVG) sang bộ phận pixel */
  const EYES_V3 = { open: 'round', big: 'sparkle', soft: 'gentle' };
  function normalize(lk) {
    if (lk.v === 4) return lk;
    if (lk.v === 3) return { ...lk, v: 4, eyes: EYES_V3[lk.eyes] || 'round', shoeStyle: 'sneakers' };
    const g = lk.gender === 'F' ? 'F' : 'M', st = STYLE[g];
    const seed = [...JSON.stringify(lk)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
    const at = (arr, k) => arr[(seed >>> k) % arr.length];
    const frontF = { swept: 'swept', bangs: 'bangs' };
    const backF = { long: 'long', bob: 'bob', ponytail: 'ponytail', buns: 'buns', twintails: 'twintails' };
    const frontM = { undercut: 'side', messy: 'messy', sidepart: 'side', fluffy: 'fluffy' };
    const out = {
      v: 4, gender: g, skin: lk.skin || P.skin[1], hair: lk.hair || P.hair[0], eye: lk.eye || P.eye[0],
      front: g === 'F' ? (frontF[lk.fringe] || at(st.front, 1)) : (frontM[lk.hairStyle] || at(st.front, 1)),
      back: g === 'F' ? (backF[lk.hairStyle] || 'long') : 'short',
      eyes: at(st.eyes, 3), smile: at(SMILES, 5), shoeStyle: 'sneakers',
      top: st.top.includes(lk.top) ? lk.top : at(st.top, 7), topColor: lk.shirt || P.top[0], accent: lk.stripe || at(P.accent, 9),
      bottom: st.bottom.includes(lk.bottom) ? lk.bottom : at(st.bottom, 11),
      shoes: lk.shoes || P.shoes[0], acc: st.acc.includes(lk.acc) ? lk.acc : 'none', accColor: lk.accColor || P.acc[0],
    };
    out.bottomColor = out.bottom === 'skirt' ? (lk.skirt || P.skirt[0]) : (lk.pants || P.pants[0]);
    return out;
  }

  /* ---------------- ghép & vẽ ---------------- */
  const MOOD = {
    happy: (lk) => [lk.eyes, lk.smile],
    tired: () => ['tired', 'wavy'],
    sick: () => ['sick', 'sad'],
  };
  function layers(lk, mood) {
    const C = AG.SPR.chibi;
    const [eyes, mouth] = (MOOD[mood] || MOOD.happy)(lk);
    return [
      C.hairBack[lk.back], C.base.body, C.shoes[lk.shoeStyle] || C.shoes.sneakers, lk.top !== 'dress' && C.bottom[lk.bottom], C.top[lk.top],
      C.base.head, C.eyes[eyes] || C.eyes.round, C.mouth[mouth] || C.mouth.happy, C.hairFront[lk.front], lk.acc !== 'none' && C.acc[lk.acc],
    ].filter(Boolean);
  }

  const cache = new Map();
  /** Ảnh PNG (data URL) của nhân vật */
  function dataURL(lk, mood = 'happy') {
    lk = normalize(lk);
    const key = JSON.stringify(lk) + mood;
    if (cache.has(key)) return cache.get(key);
    const [W, H] = AG.SPR.size;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const paint = (g, part, colorOf) => part.r.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.') continue;
        g.fillStyle = colorOf(ch);
        g.fillRect(part.x + i, part.y + j, 1, 1);
      }
    });
    // 1) nhân vật
    const fig = mk(), fg = fig.getContext('2d');
    const pal = palette(lk);
    for (const part of layers(lk, mood)) paint(fg, part, (ch) => pal[ch] || OUTLINE);
    // 2) bóng đổ mềm: bóng dưới chân + bóng cả dáng người lệch xuống phải 1 điểm ảnh
    const cv = mk(), g = cv.getContext('2d');
    paint(g, AG.SPR.chibi.base.shadow, () => 'rgba(110,70,60,.16)');
    const sil = mk(), sg = sil.getContext('2d');
    sg.drawImage(fig, 0, 0);
    sg.globalCompositeOperation = 'source-in';
    sg.fillStyle = 'rgba(110,70,60,.2)';
    sg.fillRect(0, 0, W, H);
    g.drawImage(sil, 1, 1);
    g.drawImage(fig, 0, 0);
    const url = cv.toDataURL('image/png');
    cache.set(key, url);
    return url;
  }

  /** Thẻ <img> nhân vật (giữ tên svg() để các màn hình cũ dùng được) */
  function svg(lk, mood = 'happy') {
    if (!lk) return '';
    return `<img src="${dataURL(lk, mood)}" alt="" class="chibi pix" draggable="false">`;
  }

  function moodOf(a) {
    if (!a) return 'happy';
    if (a.hospitalUntil != null) return 'sick';
    if (a.stats.stamina <= 20) return 'tired';
    return 'happy';
  }
  const forArtist = (a) => svg(a.look, moodOf(a));

  return { randomLook, staffLook, npcLook, normalize, svg, dataURL, forArtist, moodOf };
})();
