/* ==========================================================
 * calendar.js — app Lịch: dòng thời gian cuộn ngang, xếp lịch trực tiếp
 * ========================================================== */
(() => {
  const { esc, fmtDate, fmtDateShort, weekday, ymd } = AG.U;
  const D = AG.D, A = AG.Artist;
  const W = 42; // px mỗi ngày
  const BEFORE = 3, SPAN = 63;

  function render(body, ctx) {
    const st = AG.S.get();
    const from = Math.max(0, st.day - BEFORE);
    const to = from + SPAN;
    const days = Array.from({ length: to - from }, (_, i) => from + i);

    const header = days.map((d) => {
      const t = ymd(d), wd = weekday(d);
      return `<div class="tl-day ${d === st.day ? 'today' : ''} ${wd === 'CN' || wd === 'T7' ? 'wkend' : ''}" style="width:${W}px">
        ${t.d === 1 || d === from ? `<span class="tl-month">Th${t.m}</span>` : ''}<small>${wd}</small><b>${t.d}</b></div>`;
    }).join('');

    const rows = st.artists.map((a) => {
      const films = (st.films || []).filter((f) => f.aid === a.id).flatMap((f) => [{ start: f.start, end: f.end, t: f.title, icon: '🎬', c: '#D9CCF6' }].concat(f.tour ? [{ start: f.tour.start, end: f.tour.end, t: 'Cine Tour', icon: '🎫', c: '#FCEBA6' }] : []))
        .filter((x) => x.end >= from && x.start < to).map((x) => {
          const s0 = Math.max(x.start, from), e0 = Math.min(x.end, to - 1), w = (e0 - s0 + 1) * W - 4;
          return `<div class="tl-bar tl-film" style="left:${(s0 - from) * W + 2}px;width:${w}px;background:${x.c}"><span>${x.icon}</span>${w > 70 ? `<b>${esc(x.t)}</b>` : ''}</div>`;
        }).join('');
      const bars = films + AG.Sched.forArtist(a.id).filter((x) => x.end >= from && x.start < to).map((x) => {
        const X = AG.Sched.itemLabel(x);
        const s0 = Math.max(x.start, from), e0 = Math.min(x.end, to - 1);
        const w = (e0 - s0 + 1) * W - 4;
        return `<button class="tl-bar" data-sid="${x.id}" style="left:${(s0 - from) * W + 2}px;width:${w}px;background:${X.color}">
          <span>${X.icon}</span>${w > 70 ? `<b>${esc(X.short)}</b>` : ''}${w > 150 ? `<small>${fmtDateShort(x.start)}→${fmtDateShort(x.end)}</small>` : ''}</button>`;
      }).join('');
      const hosp = a.hospitalUntil != null
        ? `<div class="tl-bar hosp" style="left:${(Math.max(st.day, from) - from) * W + 2}px;width:${(Math.min(a.hospitalUntil, to) - Math.max(st.day, from)) * W - 4}px"><span>🚑</span><b>Nằm viện</b></div>` : '';
      return `<div class="tl-row" data-aid="${a.id}" style="width:${days.length * W}px">${days.map((d) => `<div class="tl-cell ${d < st.day ? 'past' : ''} ${d === st.day ? 'today' : ''}" data-day="${d}" style="left:${(d - from) * W}px;width:${W}px"></div>`).join('')}${bars}${hosp}</div>`;
    }).join('');

    const upcoming = st.schedules.filter((x) => x.end >= st.day).sort((p, q) => p.start - q.start);

    body.innerHTML = `
      <div class="flex gap-2 mb-2">
        <button class="btn btn-sm btn-ghost" id="cal-today">📍 Hôm nay</button>
        <button class="btn btn-sm btn-peach flex-1" id="cal-add">＋ Xếp lịch mới</button>
      </div>
      <p class="text-[11px] opacity-60 mb-1.5">Chạm vào ô trống để xếp lịch bắt đầu từ ngày đó · chạm vào thanh màu để xem chi tiết.</p>
      <div class="timeline">
        <div class="tl-names">
          <div class="tl-corner">${ymd(st.day).m}/${ymd(st.day).y}</div>
          ${st.artists.map((a) => `<div class="tl-name"><div class="ava ava-xxs">${AG.Avatar.forArtist(a)}</div><small>${esc(A.displayName(a))}</small></div>`).join('')}
        </div>
        <div class="tl-scroll" id="tl-scroll">
          <div class="tl-head" style="width:${days.length * W}px">${header}</div>
          ${rows || '<div class="empty p-4">Chưa có nghệ sĩ</div>'}
        </div>
      </div>
      <div class="sec-label mt-3 mb-1">Lịch sắp tới</div>
      <div class="space-y-1.5">${upcoming.length ? upcoming.map((x) => {
        const a = AG.S.artist(x.aid); if (!a) return '';
        const X = AG.Sched.itemLabel(x);
        return `<button class="up-item" data-sid="${x.id}" style="--c:${X.color}">
          <span class="text-lg">${X.icon}</span>
          <div class="flex-1 min-w-0 text-left"><b class="block truncate">${esc(X.name)}</b><small>${esc(A.displayName(a))}</small></div>
          <div class="text-right text-[11px] leading-tight"><b>${fmtDateShort(x.start)}</b><br>→ ${fmtDateShort(x.end)}</div></button>`;
      }).join('') : '<div class="empty">Chưa có lịch nào. Xếp lịch đi sếp ơi!</div>'}</div>`;

    const sc = body.querySelector('#tl-scroll');
    const goToday = (smooth) => sc.scrollTo({ left: Math.max(0, (st.day - from) * W - W), behavior: smooth ? 'smooth' : 'auto' });
    requestAnimationFrame(() => goToday(false));
    body.querySelector('#cal-today').onclick = () => goToday(true);
    body.querySelector('#cal-add').onclick = () => AG.SchedulePanel.open({ onDone: ctx.rerender });

    body.querySelectorAll('.tl-cell').forEach((c) => (c.onclick = () => {
      const d = +c.dataset.day;
      if (d < st.day) return AG.UI.toast('Ngày này qua rồi nha~');
      const aid = c.closest('.tl-row').dataset.aid;
      AG.SchedulePanel.open({ aids: [aid], start: d, onDone: ctx.rerender });
    }));
    body.querySelectorAll('[data-sid]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); detail(b.dataset.sid, ctx); }));
  }

  function detail(sid, ctx) {
    const st = AG.S.get();
    const x = st.schedules.find((s) => s.id === sid); if (!x) return;
    const a = AG.S.artist(x.aid), X = { ...D.ACTIVITIES[x.act], ...AG.Sched.itemLabel(x) };
    const running = x.start <= st.day;
    const lockedCare = (X.type === 'care' && x.applied) || X.type === 'gig';
    AG.UI.modal({
      title: `${X.icon} ${esc(X.name)}`, cls: 'max-w-[340px]',
      html: `<div class="flex items-center gap-3 mb-3"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div><b>${esc(A.displayName(a))}</b></div>
        <div class="info-card">
          <div class="info-row"><span>Bắt đầu</span><b>${weekday(x.start)}, ${fmtDate(x.start)}</b></div>
          <div class="info-row"><span>Kết thúc</span><b>${weekday(x.end)}, ${fmtDate(x.end)}</b></div>
          <div class="info-row"><span>Số ngày</span><b>${x.end - x.start + 1} ngày</b></div>
          <div class="info-row"><span>Trạng thái</span><b>${x.end < st.day ? 'Đã xong' : running ? 'Đang diễn ra' : 'Sắp tới'}</b></div>
        </div>
        ${x.gig && x.gig.where ? `<p class="text-[12px] opacity-75 mt-2">📍 ${esc(x.gig.where)}</p>` : ''}
        ${lockedCare ? `<p class="text-[12px] opacity-70 mt-2">${X.type === 'gig' ? 'Lịch đã chốt với đối tác / ê-kíp nên không hủy được.' : 'Liệu trình đã thực hiện, đang trong thời gian hồi phục nên không hủy được.'}</p>`
          : x.end >= st.day ? `<button class="btn btn-ghost w-full mt-3" id="del">🗑️ ${running ? 'Dừng lịch từ hôm nay' : 'Hủy lịch này'}</button>` : ''}
        ${X.type === 'care' && !x.applied ? '<p class="text-[11px] opacity-60 mt-1 text-center">Chi phí liệu trình đã trả sẽ không được hoàn lại.</p>' : ''}`,
      onMount(body, close) {
        const del = body.querySelector('#del');
        if (del) del.onclick = () => { AG.Sched.remove(x.id); AG.S.save(); close(); ctx.rerender(); AG.UI.toast('Đã hủy lịch'); };
      },
    });
  }

  AG.Phone.register('calendar', { title: 'Lịch', render });
})();
