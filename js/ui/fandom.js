/* ==========================================================
 * fandom.js — giao diện fan & fandom: phân loại fan, đặt tên fandom,
 * chọn màu chính thức và kiểu lightstick (vẽ pixel theo màu).
 * ========================================================== */
AG.Fandom = (() => {
  const { esc, $ } = AG.U;
  const D = AG.D, F = () => AG.Fan;

  /* Đầu lightstick 12×11 (X = màu fandom, w = ánh sáng, o = viền) */
  const HEADS = {
    star: ['.....oo.....', '....oXXo....', '....oXXo....', 'oooooXXooooo', 'oXXXXXXXXXXo', '.oXwXXXXXXo.', '..oXXXXXXo..', '..oXXXXXXo..', '.oXXXooXXXo.', '.oXXo..oXXo.', '.ooo....ooo.'],
    heart: ['............', '.ooo....ooo.', 'oXXXo..oXXXo', 'oXwXXooXXXXo', 'oXwXXXXXXXXo', 'oXXXXXXXXXXo', '.oXXXXXXXXo.', '..oXXXXXXo..', '...oXXXXo...', '....oXXo....', '.....oo.....'],
    moon: ['....oooo....', '..ooXXXXo...', '.oXXXoo.....', '.oXwo.......', 'oXXo........', 'oXXo........', 'oXXo........', '.oXXo.......', '.oXXXoo.....', '..ooXXXXo...', '....oooo....'],
    crown: ['............', 'o....oo....o', 'oo..oXXo..oo', 'oXo.oXXo.oXo', 'oXXoXXXXoXXo', 'oXXXXwXXXXXo', 'oXXXXXXXXXXo', 'oXXXXXXXXXXo', 'oooooooooooo', '.oXXXXXXXXo.', '.oooooooooo.'],
    bunny: ['..oo....oo..', '.oXXo..oXXo.', '.oXwo..oXXo.', '.oXXo..oXXo.', '..oXXooXXo..', '.oXXXXXXXXo.', 'oXXwXXXXXXXo', 'oXXXXXXXXXXo', 'oXXXXXXXXXXo', '.oXXXXXXXXo.', '..oooooooo..'],
    orb: ['...oooooo...', '..oXXXXXXo..', '.oXwwXXXXXo.', 'oXXwXXXXXXXo', 'oXXXXXXXXXXo', 'oXXXXXXXXXXo', 'oXXXXXXXXXXo', 'oXXXXXXXXXXo', '.oXXXXXXXXo.', '..oXXXXXXo..', '...oooooo...'],
  };
  const HANDLE = ['....oooo....', '....oYYo....', '....oggo....', '....oggo....', '....oGgo....', '....oggo....', '....oggo....', '....oGgo....', '....oggo....', '....oggo....', '....oooo....'];
  const shade = (h, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');

  /** Lightstick pixel (SVG) */
  function stick(color, shape = 'star', px = 44) {
    const rows = (HEADS[shape] || HEADS.star).concat(HANDLE);
    const pal = { o: '#5C4B51', X: color, w: '#FFFFFF', Y: shade(color, 0.25), g: '#E9E4DA', G: '#CBC2B6' };
    let r = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`; }));
    return `<svg class="stick-svg" width="${(px * 12) / 22}" height="${px}" viewBox="0 0 12 22" shape-rendering="crispEdges">${r}</svg>`;
  }

  /** Phân loại fan + sức mạnh fandom */
  function breakdownHTML(e) {
    const pw = F().power(e);
    return `<div class="fan-split">
        <div><small>Fan thường</small><b>${F().casual(e).toLocaleString('vi-VN')}</b></div>
        <div><small>Fan cứng</small><b>${e.fanH.toLocaleString('vi-VN')}</b></div>
        <div class="anti"><small>Antifan</small><b>${e.anti.toLocaleString('vi-VN')}</b></div>
      </div>
      <div class="stat-row"><span class="stat-ico">🔥</span><span class="stat-name">Sức mạnh</span><div class="bar"><i style="width:${pw}%;background:#F7A072"></i></div><b class="stat-val">${pw}</b></div>
      <div class="stat-row"><span class="stat-ico">💖</span><span class="stat-name">Trung thành</span><div class="bar"><i style="width:${Math.round(e.loyalty)}%;background:#F7A8C0"></i></div><b class="stat-val">${Math.round(e.loyalty)}</b></div>`;
  }

  /** Thẻ fandom (đã lập / có thể lập / chưa đủ fan) */
  function cardHTML(e) {
    if (e.fandom) {
      const fd = e.fandom, col = D.FANDOM_COLORS.find((c) => c.c === fd.color);
      return `<div class="fandom-card" style="--fc:${fd.color}">
        <div class="fandom-stick">${stick(fd.color, fd.stick, 56)}</div>
        <div class="flex-1 min-w-0"><small class="opacity-70">Fandom chính thức</small><b class="block text-[16px] truncate">${esc(fd.name)}</b>
          <small class="block">🎨 ${esc(col ? col.n : fd.color)} · 🪄 ${esc(D.STICKS[fd.stick])}</small>
          <small class="block opacity-75">Đã bán ${(fd.sold || 0).toLocaleString('vi-VN')} lightstick</small></div></div>`;
    }
    if (F().canCreate(e)) return `<button class="btn btn-peach w-full" data-fandom>🪄 Đặt tên fandom & lightstick</button>`;
    return `<div class="fandom-lock">🔒 Đạt ${D.FAN_FANDOM_MIN.toLocaleString('vi-VN')} fan để lập fandom chính thức (còn ${(D.FAN_FANDOM_MIN - e.fans).toLocaleString('vi-VN')})</div>`;
  }

  /** Gắn nút lập fandom trong một vùng HTML */
  function bind(root, e, onDone) {
    const b = root.querySelector('[data-fandom]');
    if (b) b.onclick = () => open(e, onDone);
  }

  function open(e, onDone) {
    let color = D.FANDOM_COLORS[0].c, shape = 'star';
    AG.UI.modal({
      title: '🪄 Lập fandom chính thức', cls: 'max-w-[380px]',
      html: `<p class="text-[13px] opacity-75 mb-2">${esc(F().nameOf(e))} đã có ${e.fans.toLocaleString('vi-VN')} fan! Đặt tên fandom, màu chính thức và kiểu lightstick để mở bán merch.</p>
        <label class="lbl">Tên fandom</label>
        <input class="input" id="fd-name" maxlength="20" placeholder="VD: Mây Hồng, Sao Nhỏ…">
        <label class="lbl mt-3">Màu chính thức</label>
        <div class="swatches" id="fd-colors">${D.FANDOM_COLORS.map((c) => `<button class="swatch" data-c="${c.c}" style="background:${c.c}" title="${c.n}"></button>`).join('')}</div>
        <label class="lbl mt-3">Kiểu lightstick</label>
        <div class="stick-row" id="fd-sticks"></div>
        <button class="btn btn-peach w-full mt-3" id="fd-ok">🎉 Công bố fandom</button>`,
      onMount(body, close) {
        const draw = () => {
          body.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === color));
          $('#fd-sticks', body).innerHTML = Object.entries(D.STICKS).map(([k, n]) => `<button class="stick-opt ${k === shape ? 'on' : ''}" data-s="${k}">${stick(color, k, 50)}<small>${n}</small></button>`).join('');
        };
        $('#fd-colors', body).onclick = (ev) => { const b = ev.target.closest('[data-c]'); if (b) { color = b.dataset.c; draw(); } };
        $('#fd-sticks', body).onclick = (ev) => { const b = ev.target.closest('[data-s]'); if (b) { shape = b.dataset.s; draw(); } };
        $('#fd-ok', body).onclick = () => {
          const name = $('#fd-name', body).value.trim();
          if (!name) return AG.UI.toast('Đặt tên fandom trước nha!', 'warn');
          F().create(e, { name, color, stick: shape });
          AG.News.add({ tag: 'Fandom', hot: 70, title: `${F().nameOf(e)} công bố tên fandom chính thức: “${name}”`, body: `Lightstick hình ${D.STICKS[shape].toLowerCase()} màu ${(D.FANDOM_COLORS.find((c) => c.c === color) || {}).n || ''} chính thức mở bán.` });
          AG.S.save(); AG.bus.emit('changed');
          AG.UI.toast(`Fandom “${esc(name)}” ra đời! Lightstick & merch bắt đầu bán 🎉`, 'ok');
          close(); onDone && onDone();
        };
        draw();
      },
    });
  }

  return { stick, breakdownHTML, cardHTML, bind, open };
})();
