/* ==========================================================
 * contract.js — hợp đồng ra mắt (giao diện giấy thật + ô ký tay canvas)
 * ========================================================== */
AG.Contract = (() => {
  const { esc, money, fmtDate, $, rand } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  function canDebut(a) {
    const st = S();
    const days = st.day - a.joinDay + 1;
    if (a.status !== 'trainee') return 'Đã ra mắt rồi';
    if (A.isHosp(a)) return 'Đang nằm viện';
    if (days < D.ECON.debutMinDays) return `Cần thực tập ít nhất ${D.ECON.debutMinDays} ngày (còn ${D.ECON.debutMinDays - days} ngày)`;
    return null;
  }

  /** Bảng ký tay: trả về { isEmpty(), clear(), toDataURL() } */
  function signaturePad(canvas) {
    const ctx = canvas.getContext('2d');
    const ratio = window.devicePixelRatio || 1;
    const fit = () => {
      canvas.width = canvas.offsetWidth * ratio; canvas.height = canvas.offsetHeight * ratio;
      ctx.scale(ratio, ratio);
      ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1E3A8A';
    };
    fit();
    let drawing = false, empty = true, last = null;
    const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y);
      ctx.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2);
      ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
      if (empty) { empty = false; canvas.dispatchEvent(new Event('signed')); }
      e.preventDefault();
    });
    const end = () => { drawing = false; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    return {
      isEmpty: () => empty,
      clear: () => { ctx.clearRect(0, 0, canvas.width, canvas.height); empty = true; canvas.dispatchEvent(new Event('cleared')); },
      toDataURL: () => canvas.toDataURL('image/png'),
    };
  }

  function open(a, opts = {}) {
    const st = S();
    const renew = !!opts.renew || !!opts.sign; // ký mới nghệ sĩ tự do: không tốn showcase
    const minor = A.age(a) < 18;
    let years = 2, salary = 5000000, share = 70;
    const no = String(st.artists.indexOf(a) + 1).padStart(3, '0');
    const ceoName = AG.S.ceoFull().toUpperCase();
    let done = false;
    const sel = (id, arr, cur, fmt) => `<select class="c-select" id="${id}">${arr.map((v) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${fmt(v)}</option>`).join('')}</select>`;

    AG.UI.modal({
      title: opts.sign ? '📄 Hợp đồng ký mới' : renew ? '📄 Gia hạn hợp đồng' : '📄 Hợp đồng ra mắt',
      variant: 'full',
      closable: true,
      onClose: () => { if (!done && opts.onCancel) opts.onCancel(); },
      html: `
      <div class="paper">
        <div class="text-center leading-snug">
          <div class="font-bold text-[13px]">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
          <div class="text-[12px] underline underline-offset-4">Độc lập – Tự do – Hạnh phúc</div>
          <div class="text-[11px] italic mt-2 text-right">Hà Nội, ngày ${fmtDate(st.day)}</div>
          <h3 class="paper-title">HỢP ĐỒNG ĐỘC QUYỀN NGHỆ SĨ</h3>
          <div class="text-[11px]">Số: ${no}/${AG.U.ymd(st.day).y}/HĐNS-${esc(st.ceo.company.split(' ').map((w) => w[0]).join('').toUpperCase())}</div>
        </div>
        <div class="paper-sec"><b>BÊN A:</b> ${esc(st.ceo.company.toUpperCase())}<br>
          Đại diện: <b>${esc(ceoName)}</b> – Chức vụ: Giám đốc điều hành</div>
        <div class="paper-sec"><b>BÊN B:</b> ${esc(a.realName.toUpperCase())}<br>
          Sinh ngày: ${String(a.dob.d).padStart(2, '0')}/${String(a.dob.m).padStart(2, '0')}/${a.dob.y} – Quốc tịch: ${esc(a.nationality)}<br>
          Quê quán: ${esc(a.hometown)}<br>
          Nghệ danh: <input class="c-input" id="c-stage" maxlength="24" placeholder="(để trống = dùng tên thật)" value="${esc(a.stageName)}">
          ${minor ? '<br><i class="text-[11px]">* Bên B chưa đủ 18 tuổi, người giám hộ hợp pháp đã đọc và đồng ý toàn bộ nội dung hợp đồng.</i>' : ''}</div>
        <div class="paper-sec"><b>Điều 1. Thời hạn hợp đồng:</b> ${sel('c-years', [1, 2, 3, 5, 7], years, (v) => `${v} năm`)}
          <span id="c-range"></span></div>
        <div class="paper-sec"><b>Điều 2. Lương cứng hằng tháng:</b> ${sel('c-salary', [3000000, 5000000, 8000000, 12000000], salary, (v) => money(v))}</div>
        <div class="paper-sec"><b>Điều 3. Phân chia doanh thu:</b> Bên A hưởng ${sel('c-share', [60, 70, 80], share, (v) => `${v}%`)} – Bên B hưởng <span id="c-shareb">${100 - share}%</span> doanh thu từ các hoạt động nghệ thuật.</div>
        <div class="paper-sec"><b>Điều 4. Trách nhiệm:</b> Bên A lo chi phí đào tạo, chỗ ở, sinh hoạt phí và bảo vệ sức khỏe của Bên B. Bên B tham gia đầy đủ lịch trình, giữ gìn hình ảnh và không ký hợp đồng độc quyền với đơn vị khác trong thời hạn trên.</div>
        <div class="grid grid-cols-2 gap-3 mt-4 text-center">
          <div><div class="font-bold text-[12px]">ĐẠI DIỆN BÊN A</div><div class="text-[10px] italic opacity-70">(Ký, ghi rõ họ tên)</div>
            <div class="sign-box"><canvas id="c-pad"></canvas><span class="sign-hint" id="c-hint">Ký vào đây ✍️</span></div>
            <button class="link-btn text-[12px]" id="c-clear">↺ Ký lại</button>
            <div class="text-[11px] font-bold mt-1">${esc(ceoName)}</div></div>
          <div><div class="font-bold text-[12px]">BÊN B</div><div class="text-[10px] italic opacity-70">(Đã ký)</div>
            <div class="sign-box signed"><span class="hand-sign">${esc(a.realName)}</span></div>
            <div class="text-[11px] font-bold mt-1" style="margin-top:22px">${esc(a.realName.toUpperCase())}</div></div>
        </div>
      </div>
      <div class="sticky-actions">
        ${opts.sign ? `<div class="text-[12px] text-center opacity-75 mb-1.5">Phí ký hợp đồng: <b>${money(a.signFee || 0)}</b></div>` : renew ? '' : `<div class="text-[12px] text-center opacity-75 mb-1.5">Chi phí showcase ra mắt: <b>${money(D.ECON.debutFee)}</b></div>`}
        <button class="btn btn-peach btn-xl w-full" id="c-ok" disabled>✍️ Ký hợp đồng${renew ? '' : ' & Ra mắt'}</button>
      </div>`,
      onMount(body, close) {
        const pad = signaturePad($('#c-pad', body));
        const okBtn = $('#c-ok', body);
        const range = () => { $('#c-range', body).innerHTML = `<br>Từ ngày <b>${fmtDate(st.day)}</b> đến ngày <b>${fmtDate(st.day + years * 365)}</b>.`; };
        range();
        $('#c-years', body).onchange = (e) => { years = +e.target.value; range(); };
        $('#c-salary', body).onchange = (e) => { salary = +e.target.value; };
        $('#c-share', body).onchange = (e) => { share = +e.target.value; $('#c-shareb', body).textContent = `${100 - share}%`; };
        $('#c-pad', body).addEventListener('signed', () => { okBtn.disabled = false; $('#c-hint', body).style.display = 'none'; });
        $('#c-pad', body).addEventListener('cleared', () => { okBtn.disabled = true; $('#c-hint', body).style.display = ''; });
        $('#c-clear', body).onclick = () => pad.clear();
        okBtn.onclick = () => {
          if (pad.isEmpty()) return AG.UI.toast('Sếp chưa ký kìa!', 'warn');
          if (!renew && st.money < D.ECON.debutFee) return AG.UI.toast('Không đủ tiền tổ chức showcase ra mắt 😢', 'error');
          a.stageName = $('#c-stage', body).value.trim();
          a.contract = { start: st.day, end: st.day + years * 365, years, salary, share, signature: pad.toDataURL() };
          if (opts.sign) {
            if (st.money < (a.signFee || 0)) return AG.UI.toast('Không đủ tiền phí ký hợp đồng 😢', 'error');
            if (a.signFee) AG.S.spend(`Phí ký hợp đồng ${A.displayName(a)}`, a.signFee);
            AG.Staff.join(a, `📄 Ký hợp đồng độc quyền ${years} năm với ${st.ceo.company}! Bắt đầu chặng đường mới.`);
            AG.News.add({ tag: 'Chuyển nhà', hot: 45 + Math.min(30, a.rep / 2), title: `${A.displayName(a)} chính thức gia nhập ${st.ceo.company}`, body: a.from || '' });
            A.addCloseness(a, 3);
          } else if (renew) {
            A.diary(a, `📄 Gia hạn hợp đồng thêm ${years} năm. Mừng quá!`);
            A.addCloseness(a, 4);
          } else {
            a.status = 'debuted';
            a.debutDay = st.day;
            AG.S.spend('Showcase ra mắt', D.ECON.debutFee);
            const fans = rand(60, 160) + a.stats.visuals * 3 + a.rep * 5;
            a.fans += fans;
            a.rep = Math.min(100, a.rep + 8);
            A.addCloseness(a, 6);
            a.publicized = true;
            AG.Fan.add(a, 0, 0);
            a.fanH = Math.min(a.fans, a.fanH + Math.round(fans * 0.1));
            A.diary(a, `🎉 Chính thức ra mắt với nghệ danh “${A.displayName(a)}”! Có ngay ${fans} người hâm mộ đầu tiên.`);
            AG.News.add({ tag: 'Ra mắt', hot: 62, title: `${A.displayName(a)} chính thức ra mắt dưới trướng ${st.ceo.company}`, body: `Showcase ra mắt thu hút ${fans} người hâm mộ đầu tiên.` });
          }
          done = true;
          AG.S.save(); AG.bus.emit('changed');
          close();
          celebrate(a, renew, opts.onDone);
        };
      },
    });
  }

  function celebrate(a, renew, onDone) {
    AG.UI.modal({
      title: renew ? '🤝 Ký hợp đồng thành công' : '🎉 Ra mắt thành công!',
      closable: false, cls: 'max-w-[360px] celebrate',
      html: `<div class="confetti">🎊✨🎉💖⭐🎊</div><div class="ava ava-lg mx-auto">${AG.Avatar.forArtist(a)}</div>
        <div class="speech mt-2">${renew ? `Cảm ơn ${AG.S.ceoFirst()} đã tiếp tục tin tưởng em! Mình cùng cố gắng thêm nha!` : `${AG.S.ceoFirst()} ơi, em ra mắt rồi!!! Từ giờ hãy gọi em là “${esc(A.displayName(a))}” nha! 💖`}</div>
        <button class="btn btn-peach w-full mt-3" data-ok>Tuyệt vời!</button>`,
      onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); onDone && onDone(); }; },
    });
  }

  return { open, canDebut };
})();
