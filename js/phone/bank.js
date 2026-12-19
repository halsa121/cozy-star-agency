/* ==========================================================
 * bank.js — app Ngân hàng: số dư, vay (1,2%/tháng), trả nợ,
 *            gửi tiết kiệm (0,5%/tháng), rút tiền
 * ========================================================== */
(() => {
  const { esc, money, fmtDateShort, fmtTime } = AG.U;
  const E = AG.D.ECON;

  function render(body, ctx) {
    const st = AG.S.get();
    const b = st.bank;
    body.innerHTML = `
      <div class="bank-card">
        <div class="flex justify-between text-[11px] opacity-90"><b>COZY BANK</b><span>Tài khoản thanh toán</span></div>
        <div class="text-[11px] opacity-80 mt-3">Số dư khả dụng</div>
        <div class="text-[24px] font-bold leading-tight">${money(st.money)}</div>
        <div class="flex justify-between items-end mt-3">
          <div><div class="text-[10px] opacity-80">CHỦ TÀI KHOẢN</div><b class="text-[13px] tracking-wide">${esc(AG.S.ceoFull().toUpperCase())}</b></div>
          <span class="text-[12px] tracking-widest">${b.acct}</span>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <div class="bank-stat peach"><small>Dư nợ vay</small><b>${money(b.loan)}</b><em>Lãi 1,2%/tháng</em></div>
        <div class="bank-stat mint"><small>Sổ tiết kiệm</small><b>${money(b.savings)}</b><em>Lãi 0,5%/tháng</em></div>
      </div>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <button class="bank-act" data-op="loan">💸<b>Vay tiền</b></button>
        <button class="bank-act" data-op="repay">🧾<b>Trả nợ</b></button>
        <button class="bank-act" data-op="save">🐷<b>Gửi tiết kiệm</b></button>
        <button class="bank-act" data-op="withdraw">🏧<b>Rút tiết kiệm</b></button>
      </div>
      <p class="text-[11px] opacity-60 mt-2">Lãi được tính vào ngày cuối mỗi tháng. Hạn mức vay tối đa ${money(E.loanLimit)}.</p>
      <div class="sec-label mt-3 mb-1">Lịch sử giao dịch</div>
      <div class="bank-tx">${b.tx.length ? b.tx.map((t) => `<div class="ledger-row"><span>${esc(t.text)}<br><small class="opacity-60">${fmtDateShort(t.day)} ${fmtTime(t.min)}</small></span><b class="${t.amt >= 0 ? 'pos' : 'neg'}">${t.amt >= 0 ? '+' : ''}${money(t.amt)}</b></div>`).join('') : '<div class="empty">Chưa có giao dịch nào</div>'}</div>`;

    body.querySelectorAll('[data-op]').forEach((btn) => (btn.onclick = () => op(btn.dataset.op, ctx)));
  }

  function op(kind, ctx) {
    const st = AG.S.get(), b = st.bank;
    const cfg = {
      loan: { title: '💸 Vay tiền', max: E.loanLimit - b.loan, hint: `Có thể vay thêm tối đa ${money(E.loanLimit - b.loan)}. Lãi 1,2%/tháng trừ vào cuối tháng.` },
      repay: { title: '🧾 Trả nợ', max: Math.min(b.loan, Math.max(0, st.money)), hint: `Dư nợ hiện tại: ${money(b.loan)}` },
      save: { title: '🐷 Gửi tiết kiệm', max: Math.max(0, st.money), hint: 'Lãi 0,5%/tháng, tự cộng vào sổ cuối tháng.' },
      withdraw: { title: '🏧 Rút tiết kiệm', max: b.savings, hint: `Sổ tiết kiệm: ${money(b.savings)}` },
    }[kind];
    if (cfg.max <= 0) return AG.UI.toast(kind === 'repay' ? 'Không có khoản nợ nào (hoặc không đủ tiền) để trả' : 'Không có số tiền khả dụng', 'warn');
    const quick = [5e6, 10e6, 20e6, 50e6, 100e6].filter((v) => v <= cfg.max);
    AG.UI.modal({
      title: cfg.title, cls: 'max-w-[340px]',
      html: `<p class="text-[13px] opacity-75 mb-2">${cfg.hint}</p>
        <input class="input text-right font-bold" id="amt" inputmode="numeric" placeholder="Nhập số tiền">
        <div class="flex flex-wrap gap-1.5 mt-2">${quick.map((v) => `<button class="chip-btn" data-v="${v}">${AG.U.moneyShort(v)}</button>`).join('')}<button class="chip-btn" data-v="${cfg.max}">Tối đa</button></div>
        <button class="btn btn-mint w-full mt-3" id="go">Xác nhận</button>`,
      onMount(body, close) {
        const inp = body.querySelector('#amt');
        const fmt = () => { const n = parseInt(inp.value.replace(/\D/g, ''), 10) || 0; inp.value = n ? n.toLocaleString('vi-VN') : ''; };
        inp.oninput = fmt;
        body.querySelectorAll('[data-v]').forEach((c) => (c.onclick = () => { inp.value = String(c.dataset.v); fmt(); }));
        body.querySelector('#go').onclick = () => {
          const n = parseInt(inp.value.replace(/\D/g, ''), 10) || 0;
          if (n <= 0) return AG.UI.toast('Nhập số tiền hợp lệ nha', 'warn');
          if (n > cfg.max) return AG.UI.toast(`Tối đa ${money(cfg.max)} thôi`, 'warn');
          if (kind === 'loan') { b.loan += n; st.money += n; AG.S.bankTx('Giải ngân khoản vay', n); }
          if (kind === 'repay') { b.loan -= n; st.money -= n; AG.S.bankTx('Trả nợ gốc', -n); }
          if (kind === 'save') { b.savings += n; st.money -= n; AG.S.bankTx('Chuyển vào sổ tiết kiệm', -n); }
          if (kind === 'withdraw') { b.savings -= n; st.money += n; AG.S.bankTx('Rút từ sổ tiết kiệm', n); }
          AG.S.save(); AG.bus.emit('tick');
          AG.UI.toast('Giao dịch thành công ✅', 'ok');
          close(); ctx.rerender();
        };
      },
    });
  }

  AG.Phone.register('bank', { title: 'Ngân hàng', render });
})();
