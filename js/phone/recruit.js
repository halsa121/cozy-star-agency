/* ==========================================================
 * recruit.js — app Tuyển dụng (Chị Hằng – Trưởng phòng Nhân sự)
 *  1. Thực tập sinh  2. Nhân viên (HLV, Quản lý)  3. Nghệ sĩ (tự do / hết hợp đồng)
 * ========================================================== */
(() => {
  const { esc, money, moneyShort } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();
  let tab = 'trainee';

  function hrTip() {
    const st = S(), F = esc(AG.S.ceoFirst());
    const left = AG.Staff.capLeft();
    if (tab === 'trainee') return left > 0 ? `${F} ơi, trụ sở còn <b>${left}</b> chỗ trống. Đây là các bạn ứng tuyển tuần này nha!` : `Trụ sở hết chỗ rồi ${F}. Vào app Bất động sản để chuyển trụ sở lớn hơn nhé.`;
    if (tab === 'staff') return st.office.level < D.MANAGER.minLevel ? `HLV giúp tập hiệu quả hơn. Quản lý chỉ nhận việc ở công ty từ cấp ${D.MANAGER.minLevel} trở lên thôi ${F}.` : `Mỗi quản lý theo dõi sức khỏe & lịch trình của tối đa ${D.MANAGER.maxSolo} nghệ sĩ solo/diễn viên, hoặc 1 nhóm nhạc.`;
    return `Các nghệ sĩ này đã có fan sẵn. Người càng nổi thì càng kén công ty đó ${F}!`;
  }

  /* ---------- Tab 1: thực tập sinh ---------- */
  function trainees(body, ctx) {
    const r = S().recruit;
    body.innerHTML = `<div class="grid grid-cols-2 gap-2">${r.trainees.map((a) => {
      const best = ['vocals', 'dance', 'acting', 'improv'].sort((x, y) => a.stats[y] - a.stats[x])[0];
      return `<button class="cand card" data-id="${a.id}"><div class="ava ava-md mx-auto">${AG.Avatar.forArtist(a)}</div>
        <b class="block text-[13px] truncate mt-1">${esc(a.realName)}</b><small class="block opacity-75">${a.flag} ${A.age(a)} tuổi · ${a.gender === 'F' ? 'Nữ' : 'Nam'}</small>
        <small class="block">${D.STAT_ICONS[best]} ${D.STAT_NAMES[best]} <b>${a.stats[best]}</b></small></button>`;
    }).join('') || '<div class="empty col-span-2">Hết ứng viên, đợi tuần sau nha.</div>'}</div>
      <button class="btn btn-butter w-full mt-2" id="rc-refresh">📢 Đăng tin tuyển mới (${moneyShort(2000000)})</button>`;
    body.querySelectorAll('[data-id]').forEach((b) => (b.onclick = () => {
      const a = r.trainees.find((x) => x.id === b.dataset.id);
      const can = AG.Staff.capLeft() > 0;
      AG.Profile.openCandidate(a, {
        selected: false, canSelect: can, okText: '🌱 Tuyển làm thực tập sinh', fullText: 'Trụ sở đã hết chỗ',
        onToggle() {
          r.trainees = r.trainees.filter((x) => x.id !== a.id);
          AG.Staff.join(a, `Chính thức trở thành thực tập sinh của ${S().ceo.company}! 🌱`);
          AG.S.save(); AG.bus.emit('changed');
          AG.UI.toast(`Chào mừng ${esc(a.realName)} gia nhập công ty! 🌱`, 'ok');
          ctx.rerender();
        },
      });
    }));
    body.querySelector('#rc-refresh').onclick = () => {
      if (S().money < 2000000) return AG.UI.toast('Không đủ tiền đăng tin 😢', 'error');
      AG.S.spend('Đăng tin tuyển dụng', 2000000);
      AG.Staff.refreshPools(true);
      AG.S.save(); ctx.rerender();
    };
  }

  /* ---------- Tab 2: nhân viên ---------- */
  function staffRow(p, actions) {
    const look = p.look || (p.type === 'assistant' ? AG.Avatar.npcLook('mai') : p.type === 'hr' ? AG.Avatar.npcLook('hr') : p.type === 'head' ? AG.Avatar.npcLook('head') : null);
    return `<div class="staff-row"><div class="ava ava-xs">${look ? AG.Avatar.svg(look) : ''}</div>
      <div class="flex-1 min-w-0"><b class="block truncate">${esc(p.name)}</b><small class="block opacity-75">${esc(p.role)} · ${moneyShort(p.salary)}/tháng</small>
      ${p.type === 'manager' ? `<small class="block mgr-of">👀 Phụ trách: ${esc(AG.Staff.managedText(p)) || '<i>chưa ai</i>'}</small>` : ''}
      ${p.type === 'trainer' ? `<small class="block opacity-75">${D.STAT_ICONS[p.spec]} Tăng ${Math.round(p.boost * 100)}% hiệu quả tập ${D.TRAINER_SPEC[p.spec].toLowerCase()}</small>` : ''}</div>${actions || ''}</div>`;
  }
  function staff(body, ctx) {
    const st = S(), r = st.recruit;
    const lockM = st.office.level < D.MANAGER.minLevel;
    body.innerHTML = `<div class="sec-label">Nhân sự hiện tại (${st.staff.length})</div>
      <div class="space-y-1.5">${st.staff.map((p) => staffRow(p,
        p.type === 'manager' ? `<div class="flex flex-col gap-1"><button class="btn btn-sm btn-lav" data-asg="${p.id}">Phân công</button><button class="btn btn-sm btn-ghost" data-fire="${p.id}">Cho nghỉ</button></div>`
        : p.type === 'trainer' ? `<button class="btn btn-sm btn-ghost" data-fire="${p.id}">Cho nghỉ</button>` : '')).join('')}</div>
      <div class="sec-label mt-3">Ứng viên tuần này</div>
      <div class="space-y-1.5">${r.staff.map((p) => {
        const locked = p.type === 'manager' && lockM;
        return staffRow(p, `<button class="btn btn-sm ${locked ? 'btn-ghost opacity-60' : 'btn-mint'}" data-hire="${p.id}">${locked ? `🔒 Cấp ${D.MANAGER.minLevel}` : 'Tuyển'}</button>`);
      }).join('') || '<div class="empty">Hết ứng viên, tuần sau sẽ có người mới.</div>'}</div>`;
    body.querySelectorAll('[data-hire]').forEach((b) => (b.onclick = () => {
      const p = r.staff.find((x) => x.id === b.dataset.hire);
      const err = AG.Staff.hireStaff(p);
      if (err) return AG.UI.toast(err, 'warn');
      AG.S.save(); AG.UI.toast(`Đã tuyển ${esc(p.name)} (${esc(p.role)}) ✨`, 'ok'); ctx.rerender();
    }));
    body.querySelectorAll('[data-fire]').forEach((b) => (b.onclick = async () => {
      const p = st.staff.find((x) => x.id === b.dataset.fire);
      if (!(await AG.UI.confirm({ title: 'Cho nghỉ việc?', text: `${esc(p.name)} sẽ rời công ty.`, ok: 'Cho nghỉ', danger: true }))) return;
      AG.Staff.fireStaff(p); AG.S.save(); ctx.rerender();
    }));
    body.querySelectorAll('[data-asg]').forEach((b) => (b.onclick = () => assign(st.staff.find((x) => x.id === b.dataset.asg), ctx)));
  }
  /** Phân công quản lý: tối đa 2 nghệ sĩ solo/diễn viên hoặc 1 nhóm */
  function assign(m, ctx) {
    const st = S();
    AG.UI.modal({
      title: `👀 Phân công ${esc(m.name)}`, cls: 'max-w-[380px]',
      html: '<div id="asg"></div>',
      onMount(body) {
        const draw = () => {
          const solos = st.artists.filter((a) => !AG.Groups.of(a.id));
          body.querySelector('#asg').innerHTML = `<p class="text-[12px] opacity-75 mb-2">Mỗi quản lý: tối đa <b>${D.MANAGER.maxSolo} nghệ sĩ solo / diễn viên</b> <u>hoặc</u> <b>1 nhóm nhạc</b>.</p>
            <div class="sec-label">Nghệ sĩ solo / diễn viên</div>
            <div class="space-y-1.5">${solos.map((a) => {
              const on = (m.aids || []).includes(a.id), other = AG.Staff.managerOf(a);
              return `<button class="pick-line ${on ? 'on' : ''}" data-a="${a.id}"><div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div><div class="flex-1 text-left"><b>${esc(A.displayName(a))}</b>${other && !on ? `<small class="block opacity-70">Đang do ${esc(other.name)} phụ trách</small>` : ''}</div><span>${on ? '✓' : ''}</span></button>`;
            }).join('') || '<div class="empty">Không có nghệ sĩ solo</div>'}</div>
            <div class="sec-label mt-2">Nhóm nhạc</div>
            <div class="space-y-1.5">${st.groups.map((g) => `<button class="pick-line ${m.gid === g.id ? 'on' : ''}" data-g="${g.id}"><span class="text-lg">👯</span><div class="flex-1 text-left"><b>${esc(g.name)}</b><small class="block opacity-70">${g.members.length} thành viên</small></div><span>${m.gid === g.id ? '✓' : ''}</span></button>`).join('') || '<div class="empty">Chưa có nhóm nào</div>'}</div>`;
          body.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => {
            const aid = b.dataset.a;
            if ((m.aids || []).includes(aid)) AG.Staff.unassign(m, { aid });
            else { const e = AG.Staff.assign(m, { aid }); if (e) return AG.UI.toast(e, 'warn'); }
            AG.S.save(); draw(); ctx.rerender();
          }));
          body.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => {
            const gid = b.dataset.g;
            if (m.gid === gid) AG.Staff.unassign(m, { gid });
            else { const e = AG.Staff.assign(m, { gid }); if (e) return AG.UI.toast(e, 'warn'); }
            AG.S.save(); draw(); ctx.rerender();
          }));
        };
        draw();
      },
    });
  }

  /* ---------- Tab 3: nghệ sĩ tự do / hết hợp đồng ---------- */
  function artists(body, ctx) {
    const st = S(), r = st.recruit;
    body.innerHTML = `<div class="space-y-2">${r.artists.map((a) => {
      const best = ['vocals', 'dance', 'acting', 'improv'].sort((x, y) => a.stats[y] - a.stats[x]).slice(0, 2);
      const lock = st.office.level < a.needLevel;
      return `<div class="co-card"><div class="flex gap-2.5 items-center"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div>
        <div class="flex-1 min-w-0"><b class="block truncate">${esc(A.displayName(a))}</b><small class="block opacity-75">${a.flag} ${A.age(a)} tuổi · ${esc(a.from)}</small>
        <small class="block">🌟 ${a.rep} · 👥 ${a.fans.toLocaleString('vi-VN')} · ${best.map((k) => `${D.STAT_ICONS[k]}${a.stats[k]}`).join(' ')}</small></div></div>
        <div class="flex gap-2 mt-2"><button class="btn btn-sm btn-ghost flex-1" data-view="${a.id}">📋 Hồ sơ</button>
        <button class="btn btn-sm ${lock ? 'btn-ghost opacity-60' : 'btn-peach'} flex-1" data-sign="${a.id}">${lock ? `🔒 Cần công ty cấp ${a.needLevel}` : `✍️ Ký (${moneyShort(a.signFee)})`}</button></div></div>`;
    }).join('') || '<div class="empty">Tuần này chưa có nghệ sĩ tự do nào.</div>'}</div>`;
    body.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => {
      const a = r.artists.find((x) => x.id === b.dataset.view);
      AG.Profile.openCandidate(a, { selected: false, canSelect: false, fullText: 'Bấm “Ký” ở danh sách để mời về', onToggle() {} });
    }));
    body.querySelectorAll('[data-sign]').forEach((b) => (b.onclick = () => {
      const a = r.artists.find((x) => x.id === b.dataset.sign);
      if (st.office.level < a.needLevel) return AG.UI.toast(`${esc(A.displayName(a))} chỉ về công ty từ cấp ${a.needLevel} trở lên`, 'warn');
      if (AG.Staff.capLeft() <= 0) return AG.UI.toast('Trụ sở đã hết chỗ!', 'warn');
      if (st.money < a.signFee) return AG.UI.toast('Không đủ tiền phí ký hợp đồng 😢', 'error');
      AG.Contract.open(a, { sign: true, onDone: () => { r.artists = r.artists.filter((x) => x.id !== a.id); AG.S.save(); ctx.rerender(); } });
    }));
  }

  AG.Phone.register('recruit', {
    title: 'Tuyển dụng',
    render(body, ctx) {
      AG.Staff.refreshPools();
      body.innerHTML = `${AG.NPC.bubble('hr', hrTip())}
        <div class="tabs tabs-sm mt-2"><button data-t="trainee">Thực tập sinh</button><button data-t="staff">Nhân viên</button><button data-t="artist">Nghệ sĩ</button></div>
        <div id="rc-body" class="mt-2"></div>`;
      body.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; ctx.rerender(); }; });
      const rb = body.querySelector('#rc-body');
      (tab === 'trainee' ? trainees : tab === 'staff' ? staff : artists)(rb, ctx);
    },
  });
})();
