/* ==========================================================
 * estate.js — app Bất động sản (5 cấp trụ sở, thuê hoặc mua đứt)
 *          + app Ký túc xá (chất lượng & xếp phòng)
 * ========================================================== */
(() => {
  const { esc, money, moneyShort } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  /* ---------------- Bất động sản ---------------- */
  AG.Phone.register('estate', {
    title: 'Bất động sản',
    render(body, ctx) {
      const st = S(), o = st.office;
      body.innerHTML = `
        <div class="estate-now"><small>Trụ sở hiện tại</small><b>${esc(o.name)}</b>
          <div class="flex gap-1.5 flex-wrap mt-1"><span class="tag tag-butter">Cấp ${o.level}/5</span><span class="tag ${o.owned ? 'tag-mint' : 'tag-pink'}">${o.owned ? '🔑 Sở hữu' : 'Đang thuê'}</span>
          <span class="tag tag-lav">${st.artists.length}/${o.cap} nghệ sĩ</span></div>
          <small class="block mt-1">${o.owned ? 'Không còn tiền thuê hằng tháng 🎉' : `Tiền thuê: ${money(o.rent)}/tháng`}</small></div>
        <p class="text-[11px] opacity-70 my-2">Thuê: đặt cọc 2 tháng, trả tiền thuê cuối mỗi tháng. Mua đứt: sở hữu vĩnh viễn, không còn tiền thuê.</p>
        <div class="space-y-2">${D.OFFICE_LEVELS.map((L) => {
          const cur = L.level === o.level;
          const tooSmall = st.artists.length > L.cap;
          const rentBtn = cur && !o.owned ? '<span class="tag tag-pink">Đang thuê</span>'
            : cur && o.owned ? '' : `<button class="btn btn-sm btn-mint flex-1" data-rent="${L.level}" ${tooSmall ? 'disabled' : ''}>Thuê · cọc ${moneyShort(L.rent * 2)}</button>`;
          const buyBtn = !L.buy ? '' : cur && o.owned ? '<span class="tag tag-mint">🔑 Đã sở hữu</span>'
            : `<button class="btn btn-sm btn-butter flex-1" data-buy="${L.level}" ${tooSmall ? 'disabled' : ''}>Mua đứt · ${moneyShort(L.buy)}</button>`;
          return `<div class="estate-card ${cur ? 'cur' : ''}">
            <div class="flex items-center gap-2"><span class="lv-badge">${L.level}</span><div class="flex-1 min-w-0"><b class="block truncate">${esc(L.name)}</b>
              <small class="opacity-75">Sức chứa ${L.cap} nghệ sĩ · thuê ${moneyShort(L.rent)}/tháng</small></div></div>
            ${L.buy ? `<small class="block mt-1 opacity-75">🏢 Bán: ${esc(L.buyName)}</small>` : ''}
            ${tooSmall ? `<small class="block text-[#C05050]">Không đủ chỗ cho ${st.artists.length} nghệ sĩ hiện tại</small>` : ''}
            <div class="flex gap-2 mt-2 items-center">${rentBtn}${buyBtn}</div></div>`;
        }).join('')}</div>`;
      const go = async (lv, buy) => {
        const L = D.OFFICE_LEVELS.find((x) => x.level === lv);
        const ok = await AG.UI.confirm({ title: buy ? 'Mua đứt tòa nhà?' : 'Chuyển trụ sở?',
          text: buy ? `Mua <b>${esc(L.buyName)}</b> với giá <b>${money(L.buy)}</b>. Từ nay không còn tiền thuê hằng tháng.`
            : `Thuê <b>${esc(L.name)}</b>: đặt cọc <b>${money(L.rent * 2)}</b>, tiền thuê <b>${money(L.rent)}</b>/tháng.${o.owned ? '<br><br>⚠️ Tòa nhà đang sở hữu sẽ được giữ làm tài sản nhưng công ty chuyển sang thuê.' : ''}`,
          ok: buy ? 'Mua luôn' : 'Chuyển tới' });
        if (!ok) return;
        const err = AG.Staff.moveOffice(lv, buy);
        if (err) return AG.UI.toast(err, 'error');
        AG.S.save(); AG.bus.emit('changed');
        AG.UI.toast(`Chào mừng tới trụ sở mới: ${esc(S().office.name)} 🏢`, 'ok');
        AG.Office.render(); ctx.rerender();
      };
      body.querySelectorAll('[data-rent]').forEach((b) => (b.onclick = () => go(+b.dataset.rent, false)));
      body.querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => go(+b.dataset.buy, true)));
    },
  });

  /* ---------------- Ký túc xá ---------------- */
  AG.Phone.register('dorm', {
    title: 'Ký túc xá',
    render(body, ctx) {
      AG.Dorm.sync();
      const st = S(), I = AG.Dorm.info();
      body.innerHTML = `
        <div class="estate-now"><small>Ký túc xá hiện tại</small><b>🛏️ ${esc(I.name)}</b>
          <small class="block">${esc(I.desc)}</small>
          <div class="flex gap-1.5 flex-wrap mt-1"><span class="tag tag-mint">+${I.bonus} thể lực mỗi đêm</span><span class="tag tag-lav">${I.roomSize} người/phòng</span><span class="tag tag-butter">${I.cost ? moneyShort(I.cost) + '/tháng' : 'Miễn phí'}</span></div></div>
        <div class="sec-label mt-3">Xếp phòng <small class="opacity-60 font-normal">(chạm vào bạn để đổi phòng · cùng phòng sẽ thân nhau hơn)</small></div>
        <div class="dorm-grid">${st.dorm.rooms.map((r, i) => `<div class="dorm-room"><b>Phòng ${i + 1}</b>
          <div class="dorm-beds">${Array.from({ length: I.roomSize }, (_, k) => {
            const a = r[k] && AG.S.artist(r[k]);
            return a ? `<button class="bed on" data-aid="${a.id}"><div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div><small>${esc(A.firstName(a))}</small></button>` : '<div class="bed">🛏️<small>Trống</small></div>';
          }).join('')}</div></div>`).join('')}</div>
        <div class="sec-label mt-3">Nâng cấp ký túc xá</div>
        <div class="space-y-1.5">${D.DORM_LEVELS.map((L) => `<div class="estate-card ${L.level === st.dorm.level ? 'cur' : ''}"><div class="flex items-center gap-2">
          <span class="lv-badge">${L.level}</span><div class="flex-1 min-w-0"><b class="block">${esc(L.name)}</b><small class="opacity-75">+${L.bonus} thể lực/đêm · ${L.roomSize} người/phòng · ${L.cost ? moneyShort(L.cost) + '/tháng' : 'miễn phí'}</small></div>
          ${L.level === st.dorm.level ? '<span class="tag tag-mint">Đang ở</span>' : `<button class="btn btn-sm btn-mint" data-dl="${L.level}">${L.price ? moneyShort(L.price) : 'Chuyển'}</button>`}</div></div>`).join('')}</div>`;
      body.querySelectorAll('[data-aid]').forEach((b) => (b.onclick = () => {
        const a = AG.S.artist(b.dataset.aid);
        AG.UI.modal({
          title: `🛏️ Đổi phòng cho ${esc(A.displayName(a))}`, cls: 'max-w-[340px]',
          html: `<div class="space-y-1.5">${st.dorm.rooms.map((r, i) => {
            const full = r.length >= I.roomSize && !r.includes(a.id);
            const mixed = r.some((id) => AG.S.artist(id) && AG.S.artist(id).gender !== a.gender);
            return `<button class="pick-line ${r.includes(a.id) ? 'on' : ''}" data-room="${i}" ${full || mixed ? 'disabled' : ''}><b class="flex-1 text-left">Phòng ${i + 1}</b><small>${r.length}/${I.roomSize}${mixed ? ' · khác giới' : full ? ' · đủ người' : ''}</small></button>`;
          }).join('')}</div>`,
          onMount(mb, close) {
            mb.querySelectorAll('[data-room]').forEach((x) => (x.onclick = () => {
              const err = AG.Dorm.move(a.id, +x.dataset.room);
              if (err) return AG.UI.toast(err, 'warn');
              AG.S.save(); close(); ctx.rerender();
            }));
          },
        });
      }));
      body.querySelectorAll('[data-dl]').forEach((b) => (b.onclick = async () => {
        const L = D.DORM_LEVELS[+b.dataset.dl - 1];
        if (!(await AG.UI.confirm({ title: 'Chuyển ký túc xá?', text: `Chuyển tới <b>${esc(L.name)}</b>${L.price ? ` với chi phí <b>${money(L.price)}</b>` : ''}, sinh hoạt ${L.cost ? money(L.cost) + '/tháng' : 'miễn phí'}.`, ok: 'Chuyển' }))) return;
        const err = AG.Dorm.upgrade(L.level);
        if (err) return AG.UI.toast(err, 'error');
        AG.S.save(); AG.UI.toast(`Đã chuyển tới ${esc(L.name)} 🛏️`, 'ok'); ctx.rerender();
      }));
    },
  });
})();
