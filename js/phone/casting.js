/* ==========================================================
 * casting.js — app Diễn xuất: thông báo casting (Cameo, phim truyền
 * hình, điện ảnh; vai diễn viên nhí < 18 và người lớn ≥ 18), đăng ký
 * thử vai 1 ngày, theo dõi phim đang quay / Cine Tour.
 * ========================================================== */
(() => {
  const { esc, money, moneyShort, fmtDate, fmtDateShort } = AG.U;
  const D = AG.D, A = AG.Artist, C = () => AG.Acting;
  const S = () => AG.S.get();
  let tab = 'calls';
  const TRIED = { pending: '⏳ Chờ kết quả', pass: '🎉 Đậu', fail: '😢 Trượt', accepted: '🎬 Đã nhận vai', declined: '📝 Đã từ chối' };

  function calls(body, ctx) {
    const st = S();
    C().refresh();
    const list = st.casting.calls.filter((c) => c.deadline >= st.day);
    body.innerHTML = `<p class="text-[11px] opacity-70 mb-2">Thử vai mất 1 ngày, có thể đậu hoặc trượt. Một người được thử nhiều vai và có quyền từ chối khi đậu. Danh sách làm mới mỗi tuần.</p>
      <div class="space-y-2">${list.map((c) => {
        const K = D.CAST_KINDS[c.kind];
        const tried = Object.entries(st.casting.tried).filter(([k]) => k.endsWith(':' + c.id)).map(([k, v]) => { const a = AG.S.artist(k.split(':')[0]); return a ? `<small class="block">${esc(A.displayName(a))}: ${TRIED[v] || v}</small>` : ''; }).join('');
        return `<div class="job-card"><div class="flex items-start justify-between gap-2"><b>${K.icon} “${esc(c.title)}”</b><span class="tag ${c.child ? 'tag-butter' : 'tag-lav'}">${c.child ? 'Diễn viên nhí <18' : 'Người lớn 18+'}</span></div>
          <div class="job-meta"><span>${esc(K.name)}</span><span>${esc(c.role)}</span><span>💰 ${moneyShort(c.pay)}</span><span>📅 ${c.eps ? `${c.eps} tập · ` : ''}${c.days} ngày quay</span></div>
          <small class="block opacity-75">🎭 Độ khó vai: diễn xuất ~${c.req} · hạn thử vai ${fmtDateShort(c.deadline)}${c.kind === 'movie' ? ' · kèm Cine Tour 7 ngày' : ''}</small>
          ${tried}<button class="btn btn-sm btn-lav w-full mt-2" data-aud="${c.id}">🎬 Đăng ký thử vai</button></div>`;
      }).join('') || '<div class="empty">Chưa có casting mới, tuần sau quay lại nha.</div>'}</div>`;
    body.querySelectorAll('[data-aud]').forEach((b) => (b.onclick = () => audition(C().call(b.dataset.aud), ctx)));
  }

  function audition(c, ctx) {
    const st = S();
    let aid = null, day = st.day + 1;
    AG.UI.modal({
      title: `🎬 Thử vai “${esc(c.title)}”`, variant: 'sheet',
      html: '<div id="au"></div>',
      onMount(body, close) {
        const draw = () => {
          const a = aid && AG.S.artist(aid);
          body.querySelector('#au').innerHTML = `
            <div class="step-title"><span>1</span> Ai đi thử vai?</div>
            <div class="space-y-1.5">${st.artists.map((x) => {
              const why = C().blockReason(x, c, day);
              return `<button class="pick-line ${aid === x.id ? 'on' : ''}" data-aid="${x.id}" ${why ? 'disabled' : ''}><div class="ava ava-xs">${AG.Avatar.forArtist(x)}</div>
                <div class="flex-1 text-left min-w-0"><b class="block truncate">${esc(A.displayName(x))} <small class="font-normal opacity-70">${A.age(x)} tuổi · 🎭${x.stats.acting}</small></b>
                ${why ? `<small class="text-[#C05050]">${esc(why)}</small>` : `<small class="opacity-75">Khả năng đậu ~${Math.round(C().passChance(x, c) * 100)}%</small>`}</div></button>`;
            }).join('')}</div>
            <div class="step-title"><span>2</span> Ngày thử vai</div>
            <div class="flex gap-1.5 flex-wrap">${[1, 2, 3, 5].filter((n) => st.day + n <= c.deadline).map((n) => `<button class="chip-btn ${day === st.day + n ? 'on' : ''}" data-d="${st.day + n}">${fmtDateShort(st.day + n)}</button>`).join('')}</div>
            ${a && C().activeFilms(a.id).length ? '<div class="warn-box mt-2">⚠️ Người này đang quay phim khác. Nếu đậu và nhận thêm vai trùng lịch sẽ bị chê “ôm đồm”.</div>' : ''}
            <button class="btn btn-peach btn-xl w-full mt-3" id="au-ok">✅ Đăng ký thử vai</button>`;
          body.querySelectorAll('[data-aid]').forEach((b) => (b.onclick = () => { aid = b.dataset.aid; draw(); }));
          body.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { day = +b.dataset.d; if (aid && C().blockReason(AG.S.artist(aid), c, day)) aid = null; draw(); }));
          body.querySelector('#au-ok').onclick = () => {
            if (!aid) return AG.UI.toast('Chọn người đi thử vai nha!', 'warn');
            const err = C().audition(AG.S.artist(aid), c, day);
            if (err) return AG.UI.toast(err, 'warn');
            AG.S.save(); AG.bus.emit('changed');
            AG.UI.toast(`Đã đăng ký thử vai ngày ${fmtDate(day)} 🎬`, 'ok');
            close(); ctx.rerender();
          };
        };
        draw();
      },
    });
  }

  function films(body) {
    const st = S();
    const fs = st.films.slice().sort((a, b) => b.start - a.start);
    const status = (f) => (f.status === 'done' ? '✅ Hoàn thành' : f.status === 'tour' ? '🎫 Cine Tour' : f.start > st.day ? '⏳ Sắp quay' : '🎬 Đang quay');
    body.innerHTML = fs.map((f) => {
      const a = AG.S.artist(f.aid); if (!a) return '';
      const n = C().activeFilms(a.id).length;
      const pct = f.status === 'shoot' && f.start <= st.day ? Math.round(((st.day - f.start + 1) / (f.end - f.start + 1)) * 100) : f.status === 'shoot' ? 0 : 100;
      return `<div class="prod-row"><div class="ava ava-xs">${AG.Avatar.forArtist(a)}</div><div class="flex-1 min-w-0">
        <b class="block truncate">“${esc(f.title)}” · ${esc(A.displayName(a))}</b>
        <small class="block">${D.CAST_KINDS[f.kind].icon} ${esc(D.CAST_KINDS[f.kind].name)} · ${esc(f.role)} · ${status(f)}</small>
        <small class="block opacity-75">${fmtDate(f.start)} → ${fmtDate(f.end)}${f.tour ? ` · Cine Tour tới ${fmtDateShort(f.tour.end)}` : ''} · ${moneyShort(f.pay)}</small>
        ${f.status !== 'done' ? `<div class="mini-bar"><i style="width:${pct}%"></i></div>` : f.result ? `<small class="block">+${f.result.fans.toLocaleString('vi-VN')} fan · DT +${f.result.rep}${f.result.box ? ` · phòng vé ${moneyShort(f.result.box)}` : ''}</small>` : ''}
        ${n > 1 && f.status === 'shoot' ? '<small class="block text-[#C05050]">⚠️ Đang quay song song nhiều phim: tốn thể lực gấp rưỡi, danh tiếng giảm dần</small>' : ''}</div></div>`;
    }).join('') || '<div class="empty">Chưa có phim nào. Vào tab Casting để thử vai nha.</div>';
  }

  AG.Phone.register('casting', {
    title: 'Diễn xuất',
    render(body, ctx) {
      body.innerHTML = `<div class="tabs tabs-sm"><button data-t="calls">Casting</button><button data-t="films">Phim của công ty</button></div><div id="cs-body" class="mt-2"></div>`;
      body.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; ctx.rerender(); }; });
      (tab === 'calls' ? calls : films)(body.querySelector('#cs-body'), ctx);
    },
  });
})();
