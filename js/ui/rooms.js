/* ==========================================================
 * rooms.js — hình nền minh họa các phòng (SVG vẽ tay đơn giản)
 * Cấp 1: Tầng hầm chật chội – ống nước trên trần, cửa sổ nhỏ.
 * ========================================================== */
AG.Rooms = (() => {
  const L = '#5C4B51';
  const st = (w = 2.5) => `stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  function shell(wall, floor, accent) {
    return `
      <rect width="400" height="260" fill="${wall}"/>
      <path d="M0,0 H400 V18 H0 Z" fill="${accent}" opacity=".5"/>
      <rect x="0" y="14" width="400" height="8" fill="#CBB8A9" ${st(2)}/>
      <circle cx="60" cy="18" r="6" fill="#B8A293" ${st(2)}/><circle cx="250" cy="18" r="6" fill="#B8A293" ${st(2)}/>
      <path d="M330,22 V40 Q330,46 336,46 H400" fill="none" stroke="#CBB8A9" stroke-width="7"/>
      <rect x="0" y="176" width="400" height="84" fill="${floor}"/>
      <path d="M0,176 H400" ${st(3)}/>
      <rect x="0" y="170" width="400" height="8" fill="#fff" opacity=".6"/>
      ${[40, 120, 200, 280, 360].map((x) => `<path d="M${x},178 L${x - 30},260" stroke="${L}" stroke-opacity=".08" stroke-width="2"/>`).join('')}`;
  }
  const smallWindow = (x) => `
      <rect x="${x}" y="30" width="70" height="34" rx="6" fill="#BFE6F5" ${st()}/>
      <path d="M${x + 35},30 V64" ${st(2)}/>
      <path d="M${x + 6},58 L${x + 20},40 M${x + 44},58 L${x + 56},42" stroke="#fff" stroke-width="3" opacity=".7"/>
      <rect x="${x - 4}" y="62" width="78" height="6" rx="3" fill="#E8D5C4" ${st(2)}/>
      <ellipse cx="${x + 35}" cy="140" rx="60" ry="80" fill="#FFF6D6" opacity=".25"/>`;
  const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0,0 C-18,-20 -14,-40 -2,-46 C0,-30 4,-18 0,0 Z" fill="#8FD3B6" ${st(2)}/>
      <path d="M0,0 C18,-16 22,-36 10,-44 C6,-28 2,-16 0,0 Z" fill="#A7E0C6" ${st(2)}/>
      <path d="M-14,0 H14 L10,24 H-10 Z" fill="#F6B89A" ${st(2)}/></g>`;

  const ROOMS = {
    ceo: () => shell('#FBE9DC', '#E3C9AE', '#F5D3C0') + smallWindow(30) + `
      <rect x="150" y="40" width="70" height="50" rx="4" fill="#FFF8EC" ${st()}/>
      <text x="185" y="62" font-size="9" text-anchor="middle" fill="${L}" font-weight="700">GIẤY PHÉP</text>
      <text x="185" y="74" font-size="8" text-anchor="middle" fill="${L}">KINH DOANH</text>
      <circle cx="205" cy="82" r="5" fill="#F497B6"/>
      <rect x="250" y="44" width="62" height="48" rx="4" fill="#E8C9A6" ${st()}/>
      <rect x="258" y="52" width="16" height="14" fill="#FCEBA6" transform="rotate(-6 266 59)"/>
      <rect x="282" y="54" width="18" height="12" fill="#BDEBD5" transform="rotate(5 291 60)"/>
      <rect x="262" y="72" width="22" height="12" fill="#FFC9D9"/>
      <rect x="230" y="128" width="150" height="16" rx="4" fill="#C99A72" ${st()}/>
      <rect x="240" y="144" width="12" height="44" fill="#B58560" ${st(2)}/><rect x="358" y="144" width="12" height="44" fill="#B58560" ${st(2)}/>
      <rect x="290" y="100" width="44" height="28" rx="3" fill="#E9E4DA" ${st()}/><rect x="294" y="104" width="36" height="20" fill="#CDE8F6"/>
      <path d="M284,128 H340" ${st(3)}/>
      <rect x="250" y="112" width="24" height="16" fill="#FFF" ${st(2)}/><rect x="252" y="106" width="22" height="8" fill="#FCEBA6" ${st(2)}/>
      <circle cx="352" cy="118" r="8" fill="#fff" ${st(2)}/><path d="M360,116 q6,2 0,6" fill="none" ${st(2)}/>
      ${plant(370, 158, 1)}
      <rect x="40" y="140" width="50" height="40" rx="4" fill="#D9B38C" ${st()}/><path d="M40,152 H90" ${st(2)}/>
      <rect x="48" y="118" width="36" height="24" rx="3" fill="#E3C29E" ${st()}/>`,

    vocal: () => shell('#FDE3EA', '#D8C2D9', '#F7C6D6') + `
      ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((c) => `<path d="M${30 + c * 26},${36 + r * 24} l13,-10 l13,10 l-13,10 Z" fill="${(r + c) % 2 ? '#F2B8CB' : '#EAA7BE'}" ${st(1.5)}/>`).join('')).join('')}
      <rect x="230" y="90" width="130" height="80" rx="6" fill="#6E5560" ${st()}/>
      <rect x="236" y="96" width="118" height="22" rx="3" fill="#86697A"/>
      <rect x="236" y="128" width="118" height="18" fill="#fff" ${st(2)}/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${245 + i * 9.5},128 V146" stroke="${L}" stroke-width="1.5"/>`).join('')}
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${246 + i * 13}" y="128" width="5" height="10" fill="${L}"/>`).join('')}
      <rect x="236" y="170" width="10" height="20" fill="#6E5560" ${st(2)}/><rect x="344" y="170" width="10" height="20" fill="#6E5560" ${st(2)}/>
      <path d="M200,186 L200,110" stroke="${L}" stroke-width="4"/><path d="M186,190 L214,190" ${st(4)}/>
      <ellipse cx="200" cy="104" rx="9" ry="12" fill="#BFC4D6" ${st()}/>
      <text x="80" y="150" font-size="22" fill="#F497B6">♪</text><text x="300" y="70" font-size="18" fill="#B9A6E8">♫</text>`,

    dance: () => shell('#E6F6EE', '#E8CFA8', '#C6EBD8') + `
      <rect x="40" y="34" width="250" height="132" rx="6" fill="#DFF3FA" ${st(3)}/>
      <path d="M70,150 L120,50 M110,150 L160,50 M200,150 L240,70" stroke="#fff" stroke-width="8" opacity=".55"/>
      <path d="M30,120 H300" stroke="#B58560" stroke-width="6" stroke-linecap="round"/>
      <path d="M50,120 V176 M280,120 V176" stroke="#B58560" stroke-width="4"/>
      <rect x="320" y="110" width="44" height="68" rx="6" fill="#5C4B51" ${st()}/>
      <circle cx="342" cy="130" r="10" fill="#8C7A80" ${st(2)}/><circle cx="342" cy="160" r="13" fill="#8C7A80" ${st(2)}/>
      <circle cx="342" cy="34" r="12" fill="#E6E6F2" ${st(2)}/><path d="M342,22 V14" ${st(2)}/>
      ${[0, 1, 2, 3].map((i) => `<path d="M${20 + i * 100},${200} L${60 + i * 100},${200}" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>`).join('')}`,

    acting: () => shell('#EEE7FB', '#C9B39A', '#D9CCF6') + `
      <path d="M0,22 Q40,60 30,176 H0 Z" fill="#E2687E" ${st()}/><path d="M400,22 Q360,60 370,176 H400 Z" fill="#E2687E" ${st()}/>
      <path d="M0,22 H400 V44 Q370,56 340,44 Q310,56 280,44 Q250,56 220,44 Q190,56 160,44 Q130,56 100,44 Q70,56 40,44 Q20,52 0,44 Z" fill="#F08A9C" ${st()}/>
      <rect x="70" y="150" width="260" height="26" rx="4" fill="#B58560" ${st()}/>
      <path d="M120,30 L70,150 H250 L200,30 Z" fill="#FFF6C9" opacity=".45"/>
      <rect x="310" y="112" width="40" height="40" fill="#F6D76B" ${st()}/><path d="M314,152 L306,190 M346,152 L354,190" ${st(3)}/>
      <rect x="306" y="96" width="48" height="18" fill="#5C4B51" ${st(2)}/>
      <text x="330" y="109" font-size="8" text-anchor="middle" fill="#fff" font-weight="700">ĐẠO DIỄN</text>
      <rect x="40" y="196" width="40" height="28" fill="#fff" ${st(2)} transform="rotate(-8 60 210)"/>`,

    improv: () => shell('#FFF6DA', '#D9C8B2', '#FCEBA6') + smallWindow(300) + `
      <rect x="40" y="40" width="190" height="100" rx="6" fill="#fff" ${st(3)}/>
      <path d="M60,70 Q90,50 120,70 T180,70" fill="none" stroke="#86C5F0" stroke-width="3"/>
      <circle cx="80" cy="105" r="14" fill="none" stroke="#F497B6" stroke-width="3"/>
      <text x="110" y="112" font-size="14" fill="${L}" font-weight="700">Ý TƯỞNG!</text>
      <rect x="240" y="60" width="22" height="22" fill="#FCEBA6" ${st(1.5)} transform="rotate(6 251 71)"/>
      <rect x="250" y="94" width="22" height="22" fill="#FFC9D9" ${st(1.5)} transform="rotate(-8 261 105)"/>
      <path d="M60,140 V180 M210,140 V180" ${st(3)}/>
      <ellipse cx="290" cy="184" rx="40" ry="20" fill="#B9A6E8" ${st()}/><ellipse cx="290" cy="172" rx="24" ry="10" fill="#C9BAEE"/>
      <ellipse cx="360" cy="190" rx="32" ry="16" fill="#8FD3B6" ${st()}/>`,

    lounge: () => shell('#E3F1FA', '#E6CFB3', '#CDE8F6') + smallWindow(160) + `
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${20 + i * 45}" cy="${30 + (i % 2) * 6}" r="4" fill="${['#F6D76B', '#F497B6', '#8FD3B6'][i % 3]}"/>`).join('')}
      <path d="M0,28 Q45,40 90,30 T180,30 T270,30 T360,30 T400,30" fill="none" stroke="${L}" stroke-width="1.5"/>
      <ellipse cx="160" cy="214" rx="110" ry="22" fill="#F7C6D6" ${st()}/>
      <rect x="60" y="120" width="180" height="56" rx="18" fill="#F2A7A0" ${st()}/>
      <rect x="74" y="104" width="152" height="40" rx="14" fill="#F6BAB4" ${st()}/>
      <rect x="48" y="132" width="26" height="46" rx="12" fill="#F2A7A0" ${st()}/><rect x="226" y="132" width="26" height="46" rx="12" fill="#F2A7A0" ${st()}/>
      <rect x="300" y="110" width="80" height="66" rx="4" fill="#C99A72" ${st()}/>
      <rect x="312" y="86" width="26" height="26" rx="4" fill="#5C4B51" ${st(2)}/><rect x="318" y="96" width="14" height="12" fill="#fff"/>
      <circle cx="360" cy="102" r="8" fill="#fff" ${st(2)}/>
      ${plant(30, 156, 0.9)}`,
  };

  function svg(key) {
    return `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" class="room-svg" xmlns="http://www.w3.org/2000/svg" font-family="Quicksand, sans-serif">${(ROOMS[key] || ROOMS.ceo)()}</svg>`;
  }

  /** Lớp phủ màu theo giờ trong ngày */
  function tint(minute) {
    const h = minute / 60;
    if (h < 9) return 'rgba(255,214,170,.18)';
    if (h < 16) return 'rgba(255,255,255,0)';
    if (h < 18.5) return 'rgba(255,170,120,.18)';
    return 'rgba(60,60,130,.28)';
  }

  return { svg, tint };
})();
