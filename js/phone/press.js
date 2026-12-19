/* ==========================================================
 * press.js — Báo sáng: tự bật lúc 07:00 mỗi ngày, mở lại bằng
 * nút 📰 hoặc app Báo chí. Tin nóng nhất luôn đứng đầu.
 * ========================================================== */
AG.Press = (() => {
  const { esc, fmtDate, weekday } = AG.U;
  const S = () => AG.S.get();

  function paperHTML(ed) {
    if (!ed || !ed.items.length) return '<div class="empty">Chưa có số báo nào. Báo sáng phát hành lúc 07:00 mỗi ngày.</div>';
    const [top, ...rest] = ed.items;
    const hotTag = (n) => (n.hot >= 70 ? '<span class="hot-tag">🔥 NÓNG</span>' : '');
    return `<div class="paper news-paper">
      <div class="np-mast"><b>BÁO SÁNG GIẢI TRÍ</b><small>${weekday(ed.day) === 'CN' ? 'Chủ nhật' : 'Thứ ' + (+weekday(ed.day).slice(1))}, ${fmtDate(ed.day)} · Số ${ed.day + 1}</small></div>
      <div class="np-top"><div class="np-tag">${esc(top.tag)} ${hotTag(top)}</div><h3>${esc(top.title)}</h3>${top.body ? `<p>${esc(top.body)}</p>` : ''}</div>
      ${rest.map((n, i) => `<div class="np-item"><span class="np-rank">${i + 2}</span><div class="flex-1 min-w-0"><div class="np-tag">${esc(n.tag)} ${hotTag(n)}</div><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}</div></div>`).join('')}
    </div>`;
  }

  /** Mở báo sáng (dạng tờ báo). onClose gọi khi đóng. */
  function open(onClose) {
    const ed = AG.News.latest();
    AG.UI.modal({
      title: '📰 Báo sáng nay', cls: 'press-panel', onClose,
      html: `${paperHTML(ed)}<button class="btn btn-butter w-full mt-3" data-close>Gấp báo lại</button>`,
    });
  }

  /* App Báo chí: xem lại 7 số gần nhất */
  let pick = 0;
  AG.Phone.register('press', {
    title: 'Báo chí',
    render(body, ctx) {
      const eds = S().press;
      pick = Math.min(pick, Math.max(0, eds.length - 1));
      body.innerHTML = `<div class="chip-scroll">${eds.map((e, i) => `<button class="chip-btn ${i === pick ? 'on' : ''}" data-i="${i}">${AG.U.fmtDateShort(e.day)}</button>`).join('')}</div>
        <div class="mt-2">${paperHTML(eds[pick])}</div>`;
      body.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { pick = +b.dataset.i; ctx.rerender(); }));
    },
  });

  return { open, paperHTML };
})();
