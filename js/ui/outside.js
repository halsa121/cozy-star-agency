/* ==========================================================
 * outside.js — rời công ty ra 3 khu phố, xem đối tác & đàm phán việc
 * ========================================================== */
AG.Outside = (() => {
  const { esc, money, moneyShort, fmtDate, $ } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  const isDistrict = (k) => !!D.DISTRICTS[k];

  /** Ai đang làm việc ở khu phố này hôm nay */
  function whoIn(d) {
    return S().artists.filter((a) => {
      if (AG.Sched.activityOf(a) !== 'gig') return false;
      const sc = AG.Sched.current(a.id);
      return sc && sc.gig && sc.gig.district === d;
    });
  }
  const bestRep = () => S().artists.reduce((m, a) => Math.max(m, a.status === 'debuted' ? a.rep : 0), 0);

  /** Danh sách đối tác bên dưới cảnh khu phố */
  function panelHTML(d) {
    const best = bestRep();
    return `<div class="flex items-center justify-between px-1 mb-1.5 mt-3"><h2 class="section-title">${D.DISTRICTS[d].icon} Đối tác ở ${esc(D.DISTRICTS[d].name)}</h2>
        <span class="text-[11px] opacity-70">DT cao nhất: ${best}</span></div>
      <div class="partner-list">${AG.Jobs.partnersIn(d).map((p) => {
        const lock = best < p.rep;
        const inv = p.jobs.every((j) => j.kind === 'invite');
        return `<button class="partner-card card ${lock ? 'locked' : ''}" data-pid="${p.id}">
          <span class="partner-ico">${p.icon}</span>
          <div class="flex-1 min-w-0 text-left"><b class="block truncate">${esc(p.name)}</b>
            <small class="opacity-75">${lock ? `🔒 Cần danh tiếng ≥ ${p.rep}` : `Danh tiếng ≥ ${p.rep}`} · ${p.jobs.length} việc${inv ? ' · chỉ nhận lời mời' : ''}</small></div>
          <span class="opacity-50">›</span></button>`;
      }).join('')}</div>`;
  }
  function bindPanel(root) {
    root.querySelectorAll('[data-pid]').forEach((b) => (b.onclick = () => openPartner(b.dataset.pid)));
  }

  function jobCard(j) {
    const sk = Object.entries(j.skill).map(([k, v]) => `${D.STAT_ICONS[k]} ${D.STAT_NAMES[k]} ≥ ${v}`).join(' · ');
    return `<div class="job-card">
      <div class="flex items-start justify-between gap-2"><b>${esc(j.title)}</b>
        <span class="tag ${j.kind === 'invite' ? 'tag-pink' : 'tag-mint'}">${j.kind === 'invite' ? 'Lời mời' : 'Đàm phán'}</span></div>
      <div class="job-meta"><span>💰 ${moneyShort(j.pay)}</span><span>📅 ${j.days} ngày</span><span>🌟 +${j.repGain}</span><span>👥 +${j.fanGain.toLocaleString('vi-VN')}</span></div>
      <small class="block opacity-75">Yêu cầu: 🌟 Danh tiếng ≥ ${j.rep} · 👥 Fan ≥ ${j.fans.toLocaleString('vi-VN')} · ${sk}</small>
      ${j.kind === 'invite' ? '<small class="block mt-1 opacity-70">💌 Việc này chỉ nhận khi đối tác chủ động gửi lời mời. Trưởng phòng sẽ báo khi có.</small>'
        : `<button class="btn btn-sm btn-mint w-full mt-2" data-nego="${j.id}">🤝 Đàm phán</button>`}
    </div>`;
  }

  function openPartner(pid) {
    const p = AG.Jobs.partner(pid);
    AG.UI.modal({
      title: `${p.icon} ${esc(p.name)}`, cls: 'max-w-[400px]',
      html: `<p class="text-[12px] opacity-70 mb-2">${D.DISTRICTS[p.d].icon} ${esc(D.DISTRICTS[p.d].name)} · Hợp tác với nghệ sĩ có danh tiếng từ ${p.rep}</p>
        <div class="space-y-2">${p.jobs.map(jobCard).join('')}</div>`,
      onMount(body) {
        body.querySelectorAll('[data-nego]').forEach((b) => (b.onclick = () => negotiate(p, p.jobs.find((j) => j.id === b.dataset.nego))));
      },
    });
  }

  /** Bước đàm phán: chọn nghệ sĩ → chọn mức đề xuất → kết quả */
  function negotiate(p, j) {
    const st = S();
    let aid = null, nego = 'base';
    AG.UI.modal({
      title: `🤝 Đàm phán: ${esc(j.title)}`, variant: 'sheet',
      html: `${AG.NPC.bubble('head', `${esc(AG.S.ceoFirst())} chọn nghệ sĩ và mức cát-xê muốn đề xuất nha. Đòi cao quá thì đối tác dễ từ chối lắm đó!`)}
        <div class="step-title mt-3"><span>1</span> Chọn nghệ sĩ</div><div id="ng-arts" class="space-y-1.5"></div>
        <div class="step-title"><span>2</span> Mức đề xuất</div><div id="ng-levels" class="space-y-1.5"></div>
        <button class="btn btn-peach btn-xl w-full mt-3" id="ng-ok">💌 Gửi đề xuất</button>`,
      onMount(body, close) {
        const draw = () => {
          $('#ng-arts', body).innerHTML = st.artists.map((a) => {
            const why = AG.Jobs.blockReason(a, j) || (AG.Jobs.cooling(a, j) ? 'Đối tác hẹn lại sau vài ngày' : null);
            const rq = AG.Jobs.reqs(a, j).map((r) => `<span class="req ${r.ok ? 'ok' : 'no'}">${r.ok ? '✓' : '✗'} ${esc(r.label)}</span>`).join('');
            return `<button class="pick-line ${aid === a.id ? 'on' : ''}" data-aid="${a.id}" ${why ? 'disabled' : ''}>
              <div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div>
              <div class="flex-1 min-w-0 text-left"><b class="block truncate">${esc(A.displayName(a))}</b><div class="req-row">${rq}</div>${why ? `<small class="text-[#C05050]">${esc(why)}</small>` : ''}</div></button>`;
          }).join('') || '<div class="empty">Chưa có nghệ sĩ</div>';
          const a = aid && AG.S.artist(aid);
          $('#ng-levels', body).innerHTML = D.NEGO.map((n) => `<button class="choice-btn ${nego === n.k ? 'on' : ''}" data-n="${n.k}">
            <b>${n.name} · ${money(Math.round((j.pay * n.mul) / 100000) * 100000)}</b>
            <small>${a ? `Tỉ lệ thành công ước tính: ${Math.round(AG.Jobs.chance(a, j, n.k) * 100)}%` : 'Chọn nghệ sĩ để xem tỉ lệ'}</small></button>`).join('');
        };
        $('#ng-arts', body).onclick = (e) => { const b = e.target.closest('[data-aid]'); if (b && !b.disabled) { aid = b.dataset.aid; draw(); } };
        $('#ng-levels', body).onclick = (e) => { const b = e.target.closest('[data-n]'); if (b) { nego = b.dataset.n; draw(); } };
        $('#ng-ok', body).onclick = () => {
          const a = aid && AG.S.artist(aid);
          if (!a) return AG.UI.toast('Chọn nghệ sĩ trước nha!', 'warn');
          const r = AG.Jobs.negotiate(a, j, nego);
          close();
          if (r.ok) {
            const { start, end } = AG.Jobs.book(a, j, r.pay, false);
            AG.S.save(); AG.bus.emit('changed');
            result(true, `${esc(p.name)} đồng ý! <b>${esc(A.displayName(a))}</b> sẽ làm “${esc(j.title)}” từ ${fmtDate(start)} đến ${fmtDate(end)} với cát-xê <b>${money(r.pay)}</b>.`);
          } else {
            AG.S.save();
            result(false, `${esc(p.name)} chưa đồng ý mức giá này. Họ hẹn bàn lại sau 3 ngày nữa ${esc(AG.S.ceoFirst())} ạ.`);
          }
        };
        draw();
      },
    });
  }
  function result(ok, text) {
    AG.UI.modal({
      title: ok ? '🎉 Đàm phán thành công' : '😢 Đàm phán thất bại', cls: 'max-w-[360px]',
      html: `${AG.NPC.bubble('head', text)}<button class="btn ${ok ? 'btn-peach' : 'btn-ghost'} w-full mt-3" data-close>Đã hiểu</button>`,
    });
  }

  /* -------- Bản đồ: trong công ty / ra ngoài -------- */
  function openMap(onPick) {
    const st = S();
    let tab = isDistrict(st.room) ? 'out' : 'in';
    AG.UI.modal({
      title: '🗺️ Di chuyển',
      html: `<div class="tabs tabs-sm"><button data-t="in">🏢 Trong công ty</button><button data-t="out">🚪 Ra ngoài phố</button></div><div id="map-body"></div>`,
      onMount(body, close) {
        const draw = () => {
          body.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
          const mb = $('#map-body', body);
          if (tab === 'in') {
            mb.innerHTML = `<p class="text-[13px] opacity-70 mb-2">${esc(st.office.name)} · cấp ${st.office.level}</p>
              <div class="map-grid">${Object.entries(D.ROOMS).map(([k, r]) => {
                const n = AG.Office.whoInRoom(k).length;
                return `<button class="map-room ${st.room === k ? 'on' : ''}" data-room="${k}">
                  <span class="map-thumb">${AG.Rooms.svg(k, 'map-img')}</span><b>${r.icon} ${r.name}</b>
                  <small>${k === 'ceo' ? 'Trợ lý Mai' : n ? `${n} người` : 'Trống'}</small></button>`;
              }).join('')}</div>`;
          } else {
            mb.innerHTML = `<p class="text-[13px] opacity-70 mb-2">Ra phố gặp đối tác, xem việc và đàm phán cho nghệ sĩ.</p>
              <div class="space-y-2">${Object.entries(D.DISTRICTS).map(([k, d]) => {
                const n = whoIn(k).length;
                return `<button class="map-room district ${st.room === k ? 'on' : ''}" data-room="${k}">
                  <span class="map-thumb">${AG.Rooms.svg(k, 'map-img')}</span>
                  <div class="text-left"><b>${d.icon} ${d.name}</b><small class="block">${esc(d.desc)}</small>
                  <small class="block opacity-70">${AG.Jobs.partnersIn(k).length} đối tác${n ? ` · ${n} nghệ sĩ đang làm việc` : ''}</small></div></button>`;
              }).join('')}</div>`;
          }
          mb.querySelectorAll('[data-room]').forEach((b) => (b.onclick = () => { st.room = b.dataset.room; close(); AG.S.save(); onPick && onPick(); }));
        };
        body.querySelector('.tabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); } };
        draw();
      },
    });
  }

  return { isDistrict, whoIn, panelHTML, bindPanel, openPartner, openMap };
})();
