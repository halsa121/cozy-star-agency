/* ==========================================================
 * summary.js — Bảng tổng kết 22:00 + hàng đợi sự kiện (BMI, nhập viện…)
 * ========================================================== */
AG.Summary = (() => {
  const { esc, money, fmtDate, weekday } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  function open() {
    const st = S();
    const sm = st.lastSummary;
    if (!sm) return;
    const inc = Object.entries(sm.income), exp = Object.entries(sm.expense);
    const tIn = inc.reduce((s, [, v]) => s + v, 0), tOut = exp.reduce((s, [, v]) => s + v, 0);
    const lines = (arr, sign) => arr.length ? arr.map(([k, v]) => `<div class="ledger-row"><span>${esc(k)}</span><b class="${sign > 0 ? 'pos' : 'neg'}">${sign > 0 ? '+' : '-'}${money(v)}</b></div>`).join('') : '<div class="ledger-row opacity-50"><span>Không có</span></div>';
    const roster = sm.roster.map((r) => {
      const a = AG.S.artist(r.id); if (!a) return '';
      const lb = r.label || (r.act === 'hospital' ? { icon: '🚑', short: 'Nằm viện' } : D.ACTIVITIES[r.act] || D.ACTIVITIES.idle);
      const actName = `${lb.icon} ${esc(lb.short)}`;
      const gains = Object.entries(r.gains || {}).filter(([, v]) => v).map(([k, v]) => `${D.STAT_ICONS[k]}+${v}`).join(' ');
      return `<div class="rel-item">
        <div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div>
        <div class="flex-1 min-w-0"><b class="block truncate">${esc(A.displayName(a))}</b><small class="opacity-75">${actName}${gains ? ' · ' + gains : ''}</small></div>
        <b class="${r.stamina <= 20 ? 'text-[#E05858]' : ''}">⚡${r.stamina}</b></div>`;
    }).join('');

    AG.UI.modal({
      title: `🌙 Tổng kết ngày ${weekday(sm.day)}, ${fmtDate(sm.day)}`,
      closable: false,
      cls: 'summary-panel',
      html: `
        <div class="grid grid-cols-2 gap-2 mb-3">
          <div class="sum-box mint"><small>Tổng thu</small><b>+${money(tIn)}</b></div>
          <div class="sum-box peach"><small>Tổng chi</small><b>-${money(tOut)}</b></div>
        </div>
        <div class="card p-3 mb-2"><div class="sec-label">Khoản thu</div>${lines(inc, 1)}</div>
        <div class="card p-3 mb-2"><div class="sec-label">Khoản chi</div>${lines(exp, -1)}</div>
        ${sm.monthLines.length ? `<div class="card p-3 mb-2 month-box"><div class="sec-label">📆 Quyết toán cuối tháng</div>
          ${sm.monthLines.map(([k, v]) => `<div class="ledger-row"><span>${esc(k)}</span><b class="${v > 0 ? 'pos' : 'neg'}">${v > 0 ? '+' : '-'}${money(Math.abs(v))}</b></div>`).join('')}</div>` : ''}
        <div class="balance-box ${sm.balance < 0 ? 'neg' : ''}"><span>Số dư hiện tại</span><b>${money(sm.balance)}</b></div>
        ${sm.balance < 0 ? `<div class="warn-box mt-2">Công ty đang âm tiền! ${esc(AG.S.ceoFirst())} vào app Ngân hàng để vay tạm nha.</div>` : ''}
        <div class="card p-3 mt-2"><div class="sec-label">Đội hình hôm nay</div><div class="space-y-1.5">${roster || '<div class="empty">Chưa có nghệ sĩ</div>'}</div></div>
        <button class="btn btn-peach btn-xl w-full mt-3" id="btn-newday">☀️ Bắt đầu ngày mới</button>`,
      onMount(body, close) {
        body.querySelector('#btn-newday').onclick = () => {
          close();
          AG.Sim.newDay();
          processEvents(() => AG.Sim.setSpeed(S().lastSpeed || 1));
        };
      },
    });
  }

  /* ---------------- sự kiện ---------------- */
  const HANDLERS = {};
  /** Đăng ký xử lý một loại sự kiện: fn(ev, next, artist) */
  const on = (type, fn) => { HANDLERS[type] = fn; };
  function processEvents(done) {
    const st = S();
    const ev = st.events.shift();
    if (!ev) { AG.S.save(); done && done(); return; }
    st.speed = 0; AG.bus.emit('speed');
    const a = AG.S.artist(ev.aid);
    const next = () => { AG.S.save(); AG.bus.emit('changed'); processEvents(done); };
    if (HANDLERS[ev.type]) return HANDLERS[ev.type](ev, next, a);
    if (!a) return next();
    const F = AG.S.ceoFirst();
    const ava = `<div class="ava ava-lg mx-auto">${AG.Avatar.forArtist(a)}</div>`;
    const simple = (title, text, btn = 'Đã hiểu') => AG.UI.modal({
      title, closable: false, cls: 'max-w-[360px]',
      html: `${ava}<div class="speech mt-2">${text}</div><button class="btn btn-mint w-full mt-3" data-ok>${btn}</button>`,
      onMount(body, close) { body.querySelector('[data-ok]').onclick = () => { close(); next(); }; },
    });

    switch (ev.type) {
      case 'bmi': return bmiEvent(a, next);
      case 'hospital': return simple('🚑 Nhập viện', `${F} ơi... em xin lỗi, em cố quá sức nên ngất mất rồi. Bác sĩ bảo em phải nằm viện ${D.ECON.hospitalDays} ngày. Viện phí ${money(D.ECON.hospitalFee)}...`);
      case 'discharge': return simple('🌷 Xuất viện', `Em về rồi nè ${F}! Lần này em sẽ biết lượng sức mình hơn, hứa đó!`, 'Mừng em trở lại');
      case 'birthday': return simple('🎂 Sinh nhật', `Hôm nay sinh nhật em đó ${F}! Cảm ơn ${F} và mọi người đã tổ chức tiệc cho em nha 🥳${ev.billboard ? '<br><br>✨ Fandom còn thuê cả bảng quảng cáo ở ngã tư trung tâm mừng sinh nhật em nữa!' : ''}`, 'Chúc mừng sinh nhật!');
      case 'title': return simple('🏆 Danh hiệu mới', `${F} ơi!!! Em đạt được danh hiệu “${esc(ev.title)}” rồi nè! Không uổng công ngày nào cũng tập!`, 'Quá đỉnh!');
      case 'contractEnd': return contractEnd(a, next);
      default: return next();
    }
  }

  function bmiEvent(a, next) {
    const F = AG.S.ceoFirst();
    const opts = [
      { k: 'gentle', t: '🥗 Ăn uống lành mạnh', d: 'Giảm từ từ trong 20 ngày. Nhẹ nhàng, bạn ấy vui vẻ.', rate: 0.12, days: 20, stamina: 0, cost: 0, close: 2 },
      { k: 'coach', t: '🏋️ Thuê HLV dinh dưỡng', d: 'Tốn 5.000.000 ₫, giảm khá nhanh trong 15 ngày.', rate: 0.25, days: 15, stamina: 1, cost: 5000000, close: 1 },
      { k: 'crash', t: '⚡ Giảm cân cấp tốc', d: 'Giảm nhanh trong 10 ngày nhưng mất 3 thể lực mỗi ngày, bạn ấy sẽ buồn.', rate: 0.45, days: 10, stamina: 3, cost: 0, close: -6 },
    ];
    AG.UI.modal({
      title: '⚖️ Kiểm tra sức khỏe định kỳ',
      closable: false, cls: 'max-w-[380px]',
      html: `<div class="ava ava-lg mx-auto">${AG.Avatar.forArtist(a)}</div>
        <div class="speech mt-2">${F} ơi... bác sĩ nói dạo này em hơi tăng cân, chắc phải điều chỉnh chế độ rồi. ${F} chọn giúp em cách nào nha?</div>
        <p class="text-[12px] opacity-70 my-2 text-center">Bắt buộc chọn một phương án</p>
        <div class="space-y-2">${opts.map((o) => `<button class="choice-btn" data-k="${o.k}"><b>${o.t}</b><small>${o.d}</small></button>`).join('')}</div>`,
      onMount(body, close) {
        body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => {
          const o = opts.find((x) => x.k === b.dataset.k);
          if (o.cost) AG.S.spend('HLV dinh dưỡng', o.cost);
          a.diet = { rate: o.rate, days: o.days, stamina: o.stamina };
          A.addCloseness(a, o.close);
          A.diary(a, `⚖️ Bắt đầu chế độ “${o.t.replace(/^\S+\s/, '')}” (${o.days} ngày).`);
          close(); next();
        }));
      },
    });
  }

  function contractEnd(a, next) {
    const F = AG.S.ceoFirst();
    AG.UI.modal({
      title: '📄 Hợp đồng hết hạn',
      closable: false, cls: 'max-w-[360px]',
      html: `<div class="ava ava-lg mx-auto">${AG.Avatar.forArtist(a)}</div>
        <div class="speech mt-2">${F} ơi, hợp đồng của em hết hạn hôm nay rồi... ${A.hearts(a.closeness) >= 3 ? 'Em muốn ở lại với công ty lắm!' : 'Em đang phân vân không biết nên ở lại không...'}</div>
        <div class="flex gap-2 mt-3"><button class="btn btn-ghost flex-1" data-no>Chia tay</button><button class="btn btn-peach flex-1" data-yes>Gia hạn</button></div>`,
      onMount(body, close) {
        body.querySelector('[data-yes]').onclick = () => { close(); AG.Contract.open(a, { renew: true, onDone: next, onCancel: () => contractEnd(a, next) }); };
        body.querySelector('[data-no]').onclick = async () => {
          const ok = await AG.UI.confirm({ title: 'Chia tay?', text: `${esc(A.displayName(a))} sẽ rời công ty vĩnh viễn.`, ok: 'Chia tay', danger: true });
          if (!ok) return;
          const st = S();
          AG.Staff.leave(a);
          AG.UI.toast(`${esc(A.displayName(a))} đã rời công ty. Chúc bạn ấy may mắn 🍀`);
          close(); next();
        };
      },
    });
  }

  AG.bus.on('dayEnd', open);
  return { open, processEvents, on };
})();
