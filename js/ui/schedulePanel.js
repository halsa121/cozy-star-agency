/* ==========================================================
 * schedulePanel.js — bảng "Xếp lịch nghệ sĩ" (chọn người → hoạt động → thời gian)
 * ========================================================== */
AG.SchedulePanel = (() => {
  const { esc, fmtDate, fmtDateShort, money, $, $$ } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  const toISO = (day) => { const t = AG.U.ymd(day); return `${t.y}-${AG.U.pad(t.m)}-${AG.U.pad(t.d)}`; };
  const fromISO = (iso) => { const [y, m, d] = iso.split('-').map(Number); return AG.U.dateToDay(y, m, d); };

  function open(preset = {}) {
    const st = S();
    const defStart = st.minute < D.SESSIONS[D.SESSIONS.length - 1] ? st.day : st.day + 1;
    const sel = new Set(preset.aids || (st.artists.length === 1 ? [st.artists[0].id] : []));
    let act = preset.act || null;
    let start = preset.start != null ? Math.max(preset.start, st.day) : defStart;
    let days = 7;

    AG.UI.modal({
      title: '📅 Xếp lịch nghệ sĩ',
      variant: 'sheet',
      html: `
        <div class="step-title"><span>1</span> Chọn nghệ sĩ</div>
        <div class="pick-row" id="sp-artists"></div>
        <div class="step-title"><span>2</span> Chọn hoạt động</div>
        <div id="sp-acts"></div>
        <div class="step-title"><span>3</span> Thời gian</div>
        <div class="card p-3">
          <div class="flex gap-2 items-center mb-2">
            <button class="chip-btn" data-start="${st.day}">Hôm nay</button>
            <button class="chip-btn" data-start="${st.day + 1}">Ngày mai</button>
            <input type="date" class="input input-sm flex-1" id="sp-date" min="${toISO(st.day)}">
          </div>
          <div class="flex gap-1.5 flex-wrap items-center" id="sp-days">
            ${[1, 3, 7, 14, 30].map((n) => `<button class="chip-btn" data-days="${n}">${n} ngày</button>`).join('')}
            <input type="number" min="1" max="365" class="input input-sm w-[70px]" id="sp-custom" placeholder="Số ngày">
          </div>
        </div>
        <div class="sp-summary" id="sp-sum"></div>
        <button class="btn btn-peach btn-xl w-full mt-3" id="sp-ok">✅ Xác nhận xếp lịch</button>`,
      onMount(body, close) {
        const drawArtists = () => {
          $('#sp-artists', body).innerHTML = st.artists.map((a) => {
            const hosp = A.isHosp(a);
            return `<button class="pick-ava ${sel.has(a.id) ? 'on' : ''}" data-aid="${a.id}" ${hosp ? 'disabled' : ''}>
              <div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div>
              <b>${esc(A.displayName(a))}</b><small>${hosp ? '🚑 Nằm viện' : `⚡ ${a.stats.stamina}`}</small></button>`;
          }).join('') || '<div class="empty">Chưa có nghệ sĩ</div>';
        };
        const selected = () => st.artists.filter((a) => sel.has(a.id));
        const drawActs = () => {
          const arts = selected();
          $('#sp-acts', body).innerHTML = D.ACT_GROUPS.map((g) => `
            <div class="text-[12px] font-bold opacity-70 mt-2 mb-1">${g.title}</div>
            <div class="act-grid">${g.keys.map((k) => {
              const X = D.ACTIVITIES[k];
              let lock = '';
              if (X.type === 'job' && arts.length && arts.some((a) => a.status !== 'debuted')) lock = 'Cần ra mắt';
              if (X.type === 'job' && !st.artists.some((a) => a.status === 'debuted')) lock = 'Cần ra mắt';
              if (X.minAge && arts.length && arts.some((a) => A.age(a, start) < X.minAge)) lock = `🔒 ${X.minAge}+`;
              const sub = X.type === 'care' ? `${AG.U.moneyShort(X.price)} · ${X.days} ngày` : X.type === 'train' ? `-${X.cost}⚡/buổi` : X.type === 'job' ? `-${X.cost}⚡ · có lương` : `+${X.regen}⚡/buổi`;
              return `<button class="act-btn ${act === k ? 'on' : ''}" data-act="${k}" ${lock ? 'disabled' : ''} style="--c:${X.color}">
                <span class="text-xl">${X.icon}</span><b>${X.short}</b><small>${lock || sub}</small>${X.minAge && !lock ? '<em class="age-badge">18+</em>' : ''}</button>`;
            }).join('')}</div>`).join('');
        };
        const endDay = () => (act && D.ACTIVITIES[act].type === 'care' ? start + D.ACTIVITIES[act].days - 1 : start + days - 1);
        const drawTime = () => {
          $('#sp-date', body).value = toISO(start);
          $$('[data-start]', body).forEach((b) => b.classList.toggle('on', +b.dataset.start === start));
          const care = act && D.ACTIVITIES[act].type === 'care';
          $$('[data-days]', body).forEach((b) => { b.classList.toggle('on', !care && +b.dataset.days === days); b.disabled = care; });
          $('#sp-custom', body).disabled = care;
          const arts = selected();
          let cost = '';
          if (act) {
            const X = D.ACTIVITIES[act];
            const n = endDay() - start + 1;
            if (X.type === 'care') cost = `Chi phí: <b>${money(X.price * arts.length)}</b> (trả ngay)`;
            else if (X.type === 'train') cost = `Học phí ước tính: <b>${money(X.fee * 4 * n * arts.length)}</b>`;
            else if (X.type === 'job') cost = 'Thu nhập tùy chỉ số & lượng fan';
            else cost = 'Miễn phí';
          }
          $('#sp-sum', body).innerHTML = act && arts.length
            ? `<div>${D.ACTIVITIES[act].icon} <b>${D.ACTIVITIES[act].name}</b> cho <b>${arts.map((a) => esc(A.displayName(a))).join(', ')}</b></div>
               <div>🗓️ ${AG.U.weekday(start)} ${fmtDate(start)} → ${AG.U.weekday(endDay())} ${fmtDate(endDay())} (${endDay() - start + 1} ngày)</div><div>${cost}</div>`
            : '<div class="opacity-60">Chọn nghệ sĩ và hoạt động để xem tóm tắt nha.</div>';
        };
        const drawAll = () => { drawArtists(); drawActs(); drawTime(); };

        $('#sp-artists', body).addEventListener('click', (e) => {
          const b = e.target.closest('[data-aid]'); if (!b || b.disabled) return;
          sel.has(b.dataset.aid) ? sel.delete(b.dataset.aid) : sel.add(b.dataset.aid);
          // bỏ hoạt động nếu không còn hợp lệ
          if (act) { const arts = selected(); if (arts.some((a) => A.isHosp(a) || (D.ACTIVITIES[act].type === 'job' && a.status !== 'debuted') || (D.ACTIVITIES[act].minAge && A.age(a, start) < D.ACTIVITIES[act].minAge))) act = null; }
          drawAll();
        });
        $('#sp-acts', body).addEventListener('click', (e) => {
          const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
          act = b.dataset.act; drawActs(); drawTime();
        });
        body.addEventListener('click', (e) => {
          const s = e.target.closest('[data-start]'); if (s) { start = +s.dataset.start; drawActs(); drawTime(); }
          const d = e.target.closest('[data-days]'); if (d && !d.disabled) { days = +d.dataset.days; $('#sp-custom', body).value = ''; drawTime(); }
        });
        $('#sp-date', body).onchange = (e) => { if (e.target.value) { start = Math.max(st.day, fromISO(e.target.value)); drawActs(); drawTime(); } };
        $('#sp-custom', body).oninput = (e) => { const n = parseInt(e.target.value, 10); if (n > 0) { days = Math.min(365, n); drawTime(); } };

        $('#sp-ok', body).onclick = () => {
          const arts = selected();
          if (!arts.length) return AG.UI.toast('Chọn ít nhất một nghệ sĩ nha!', 'warn');
          if (!act) return AG.UI.toast('Chọn hoạt động trước đã!', 'warn');
          const X = D.ACTIVITIES[act];
          if (X.type === 'care' && st.money < X.price * arts.length) return AG.UI.toast('Không đủ tiền cho liệu trình này 😢', 'error');
          const errs = [];
          let okCount = 0;
          arts.forEach((a) => {
            const err = AG.Sched.validateRange(a, act, start, endDay());
            if (err) { errs.push(err); return; }
            AG.Sched.add(a.id, act, start, endDay());
            okCount++;
          });
          if (okCount) {
            AG.UI.toast(`Đã xếp lịch ${X.short} cho ${okCount} người (${fmtDateShort(start)} → ${fmtDateShort(endDay())}) ✨`, 'ok');
            AG.S.save(); AG.bus.emit('changed');
          }
          errs.forEach((e) => AG.UI.toast(e, 'warn'));
          if (okCount) { close(); preset.onDone && preset.onDone(); }
        };
        drawAll();
      },
    });
  }

  return { open };
})();
