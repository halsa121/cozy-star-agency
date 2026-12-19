/* ==========================================================
 * npc.js — hộp thoại NPC (Trợ lý Mai, Trưởng phòng quản lý nghệ sĩ,
 * Trưởng phòng Nhân sự) + xử lý các sự kiện mới của phiên bản 2:
 * lời mời công việc, kết quả thử vai, phát hành, biểu diễn, báo sáng.
 * NPC chỉ là đồng nghiệp: không có tình cảm yêu đương với người chơi.
 * ========================================================== */
AG.NPC = (() => {
  const { esc, money, fmtDate, moneyShort } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  const who = (k) => (k === 'head' ? D.HEAD_NPC : k === 'hr' ? D.HR_NPC : { name: 'Mai', role: 'Trợ lý' });

  /** Khung NPC: avatar + tên + lời thoại */
  function bubble(k, text) {
    const p = who(k);
    return `<div class="npc-talk">
      <div class="npc-ava">${AG.Avatar.svg(AG.Avatar.npcLook(k))}</div>
      <div class="flex-1 min-w-0"><div class="npc-name"><b>${esc(p.name)}</b> · ${esc(p.role)}</div><div class="speech">${text}</div></div></div>`;
  }

  /* -------- Lời mời công việc (Trưởng phòng quản lý nghệ sĩ báo cáo) -------- */
  function invite(ev, next, a) {
    const hit = AG.Jobs.find(ev.jid);
    if (!a || !hit) return next();
    const { p, j } = hit;
    const F = AG.S.ceoFirst();
    const start = S().day + 1, end = start + j.days - 1;
    const row = (k, v) => `<div class="info-row"><span>${k}</span><b>${v}</b></div>`;
    AG.UI.modal({
      title: '📋 Có lời mời công việc!', closable: false, cls: 'max-w-[380px]',
      html: `${bubble('head', `${esc(F)} ơi, <b>${esc(p.name)}</b> vừa gửi lời mời ${j.kind === 'invite' ? '<b>độc quyền</b> ' : ''}cho <b>${esc(A.displayName(a))}</b>. Em báo cáo chi tiết để ${esc(F)} quyết nha!`)}
        <div class="flex items-center gap-2.5 mt-3"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div>
          <div class="min-w-0"><b class="block">${esc(j.title)}</b><small class="opacity-70">${p.icon} ${esc(p.name)} · ${D.DISTRICTS[p.d].icon} ${esc(D.DISTRICTS[p.d].name)}</small></div></div>
        <div class="info-card mt-2">
          ${row('Cát-xê', `<span class="pos">${money(ev.pay)}</span>`)}
          ${row('Thời gian', `${j.days} ngày (${fmtDate(start)} → ${fmtDate(end)})`)}
          ${row('Danh tiếng', `+${j.repGain} (hiện tại ${a.rep})`)}
          ${row('Fan', `khoảng +${j.fanGain.toLocaleString('vi-VN')} (hiện có ${a.fans.toLocaleString('vi-VN')})`)}
          ${row('Công ty hưởng', `${a.contract ? a.contract.share : 70}% cát-xê`)}
        </div>
        ${AG.Sched.busy(a.id, start, end) ? `<div class="warn-box mt-2">⚠️ Trùng lịch: ${esc(AG.Sched.busy(a.id, start, end))}. Không thể nhận.</div>` : ''}
        <div class="flex gap-2 mt-3"><button class="btn btn-ghost flex-1" data-no>Từ chối</button><button class="btn btn-mint flex-1" data-yes>Nhận lời</button></div>`,
      onMount(body, close) {
        const busy = AG.Sched.busy(a.id, start, end);
        if (busy) body.querySelector('[data-yes]').disabled = true;
        body.querySelector('[data-yes]').onclick = () => {
          AG.Jobs.book(a, j, ev.pay, true);
          A.addCloseness(a, 1);
          AG.UI.toast(`Đã nhận lời ${esc(p.name)} cho ${esc(A.displayName(a))} ✨`, 'ok');
          close(); next();
        };
        body.querySelector('[data-no]').onclick = () => {
          A.diary(a, `📝 Công ty từ chối lời mời “${j.title}” của ${p.name}.`);
          close(); next();
        };
      },
    });
  }

  /* -------- Kết quả thử vai -------- */
  function castOffer(ev, next, a) {
    const c = AG.Acting.call(ev.cid);
    if (!a || !c) return next();
    const K = D.CAST_KINDS[c.kind];
    const start = S().day + c.startIn;
    const others = AG.S.get().films.filter((f) => f.aid === a.id && f.start <= start + c.days - 1 && (f.tour ? f.tour.end : f.end) >= start);
    const row = (k, v) => `<div class="info-row"><span>${k}</span><b>${v}</b></div>`;
    AG.UI.modal({
      title: '🎬 Đậu thử vai!', closable: false, cls: 'max-w-[380px]',
      html: `${bubble('head', `Tin vui nè ${esc(AG.S.ceoFirst())}! <b>${esc(A.displayName(a))}</b> đã đậu ${esc(c.role.toLowerCase())} trong ${esc(K.name.toLowerCase())} <b>“${esc(c.title)}”</b>. Mình có nhận vai không ạ?`)}
        <div class="info-card mt-3">
          ${row('Loại', `${K.icon} ${esc(K.name)}${c.eps ? ` · ${c.eps} tập` : c.months ? ` · ${c.months} tháng` : ''}`)}
          ${row('Vai', esc(c.role))}
          ${row('Cát-xê', `<span class="pos">${money(c.pay)}</span>`)}
          ${row('Lịch quay', `${fmtDate(start)} → ${fmtDate(start + c.days - 1)} (${c.days} ngày)`)}
          ${c.kind === 'movie' ? row('Sau đóng máy', '🎫 Cine Tour 7 ngày') : ''}
        </div>
        ${others.length ? `<div class="warn-box mt-2">⚠️ ${esc(A.displayName(a))} đang có ${others.length} phim khác trùng lịch. Nhận thêm sẽ bị chê “ôm đồm”: Danh tiếng giảm, antifan tăng.</div>` : ''}
        <div class="flex gap-2 mt-3"><button class="btn btn-ghost flex-1" data-no>Từ chối</button><button class="btn btn-peach flex-1" data-yes>Nhận vai</button></div>`,
      onMount(body, close) {
        body.querySelector('[data-yes]').onclick = () => {
          const r = AG.Acting.accept(a, c);
          AG.UI.toast(r.overlap ? `Đã nhận vai, nhưng báo chí chỉ trích ${esc(A.displayName(a))} ôm đồm 😢` : `Đã nhận vai trong “${esc(c.title)}” 🎬`, r.overlap ? 'warn' : 'ok');
          close(); next();
        };
        body.querySelector('[data-no]').onclick = () => { AG.Acting.decline(a, c); close(); next(); };
      },
    });
  }
  function castFail(ev, next, a) {
    const c = AG.Acting.call(ev.cid);
    if (!a || !c) return next();
    AG.UI.modal({
      title: '🎬 Kết quả thử vai', closable: false, cls: 'max-w-[360px]',
      html: `<div class="ava ava-lg mx-auto">${AG.Avatar.forArtist(a)}</div>
        <div class="speech mt-2">${esc(AG.S.ceoFirst())} ơi... em trượt vai trong “${esc(c.title)}” rồi 😢 Em sẽ tập diễn chăm hơn để lần sau đậu!</div>
        <button class="btn btn-mint w-full mt-3" data-ok>Không sao, cố lên!</button>`,
      onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { A.addCloseness(a, 1); close(); next(); }; },
    });
  }

  /* -------- Phát hành & biểu diễn -------- */
  function releaseDone(ev, next) {
    const r = S().releases.find((x) => x.id === ev.rid);
    if (!r || !r.result) return next();
    const R = D.RELEASES[r.type], res = r.result;
    const arts = AG.Music.performers(r.spec);
    AG.UI.modal({
      title: `💿 Phát hành ${R.name}!`, closable: false, cls: 'max-w-[380px] celebrate',
      html: `<div class="flex justify-center -space-x-3">${arts.slice(0, 5).map((a) => `<div class="ava ava-md">${AG.Avatar.forArtist(a)}</div>`).join('')}</div>
        <div class="text-center mt-1"><b>${esc(AG.Music.specName(r.spec))}</b>${r.name ? `<div class="text-[13px]">“${esc(r.name)}”</div>` : ''}</div>
        <div class="grid grid-cols-2 gap-2 mt-3">
          <div class="sum-box mint"><small>Chất lượng</small><b>${res.quality}/100</b></div>
          <div class="sum-box peach"><small>Bảng xếp hạng</small><b>#${res.rank}</b></div>
          <div class="sum-box mint"><small>Album bán ra</small><b>${res.albums.toLocaleString('vi-VN')}</b></div>
          <div class="sum-box peach"><small>Fan mới</small><b>+${res.fanGain.toLocaleString('vi-VN')}</b></div>
        </div>
        <div class="balance-box mt-2"><span>Doanh thu</span><b>${money(res.gross)}</b></div>
        ${r.teased ? '<p class="text-[12px] text-center opacity-70 mt-1">📢 Teaser trên Phở bò giúp tăng 15% doanh số tuần đầu.</p>' : ''}
        <button class="btn btn-peach w-full mt-3" data-ok>Tuyệt vời!</button>`,
      onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); next(); }; },
    });
  }
  function showDone(ev, next) {
    const sh = S().shows.find((x) => x.id === ev.sid);
    if (!sh || !sh.result) return next();
    const K = D.SHOWS[sh.kind], res = sh.result;
    AG.UI.modal({
      title: `${K.icon} ${esc(K.name)}`, closable: false, cls: 'max-w-[370px]',
      html: `<div class="text-center"><b>${esc(AG.Music.specName(sh.spec))}</b></div>
        ${res.cap ? `<div class="fill-meter mt-3"><i style="width:${Math.round(res.rate * 100)}%"></i><span>${res.sold.toLocaleString('vi-VN')} / ${res.cap.toLocaleString('vi-VN')} vé (${Math.round(res.rate * 100)}%)</span></div>
          ${res.rate >= 0.99 ? '<div class="text-center font-bold mt-1">🔥 CHÁY VÉ!</div>' : ''}` : ''}
        <div class="grid grid-cols-2 gap-2 mt-3">
          <div class="sum-box mint"><small>${res.cap ? 'Doanh thu vé' : 'Cát-xê'}</small><b>${moneyShort(res.revenue)}</b></div>
          <div class="sum-box peach"><small>Fan mới</small><b>+${res.fanGain.toLocaleString('vi-VN')}</b></div>
        </div>
        <button class="btn btn-mint w-full mt-3" data-ok>Đã hiểu</button>`,
      onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); next(); }; },
    });
  }

  AG.Summary.on('invite', invite);
  AG.Summary.on('castOffer', castOffer);
  AG.Summary.on('castFail', castFail);
  AG.Summary.on('release', releaseDone);
  AG.Summary.on('show', showDone);
  AG.Summary.on('press', (ev, next) => AG.Press.open(next));

  return { bubble, who };
})();
