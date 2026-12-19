/* ==========================================================
 * pho.js — app mạng xã hội “Phở bò”: bảng tin, đăng bài, tài khoản.
 * Công khai thực tập sinh được thực hiện ở đây.
 * Lúc chưa ai biết tới, bài đăng có thể 0 like, 0 share, 0 bình luận.
 * ========================================================== */
(() => {
  const { esc, fmtTime } = AG.U;
  const D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();
  let tab = 'feed';
  let draft = { by: 'co', kind: 'notice', about: null, text: '' };

  const handle = (by) => '@' + AG.Social.nameOf(by).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 16);
  function avatarOf(by) {
    if (by === 'co') return '<div class="pho-ava co">⭐</div>';
    const e = AG.Social.entityOf(by);
    if (!e) return '<div class="pho-ava co">?</div>';
    const a = e.members ? AG.S.artist(e.members[0]) : e;
    return `<div class="pho-ava">${a ? AG.Avatar.forArtist(a) : ''}</div>`;
  }
  const ago = (p) => {
    const d = S().day - p.day;
    if (d === 0) { const m = S().minute - p.min; return m < 60 ? `${Math.max(1, m)} phút` : `${Math.floor(m / 60)} giờ`; }
    return d === 1 ? 'Hôm qua' : `${d} ngày`;
  };
  const fmtN = (n) => (n >= 10000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : n.toLocaleString('vi-VN'));

  function postHTML(p) {
    const K = AG.Social.KINDS[p.kind];
    const about = p.about && AG.S.artist(p.about);
    const pic = about || (p.by !== 'co' && AG.Social.entityOf(p.by));
    const picArts = pic ? (pic.members ? AG.Groups.members(pic).slice(0, 4) : [pic]) : [];
    return `<article class="pho-post">
      <header>${avatarOf(p.by)}<div class="flex-1 min-w-0"><b class="block truncate">${esc(AG.Social.nameOf(p.by))}</b><small>${esc(handle(p.by))} · ${ago(p)}</small></div><span class="pho-kind">${K.icon}</span></header>
      <p>${esc(p.text)}</p>
      ${picArts.length ? `<div class="pho-pic k-${p.kind}">${picArts.map((a) => `<div class="ava ava-md">${AG.Avatar.forArtist(a)}</div>`).join('')}<span>${K.icon} ${esc(K.name)}</span></div>` : ''}
      <footer><span class="${p.likes ? 'on' : ''}">♥ ${fmtN(p.likes)}</span><span>🔁 ${fmtN(p.shares)}</span><span>💬 ${fmtN(p.comments)}</span></footer>
      ${p.list.length ? `<div class="pho-comments">${p.list.map((c) => `<div class="${c.anti ? 'anti' : ''}"><b>@${esc(c.u)}</b> ${esc(c.t)}</div>`).join('')}${p.comments > p.list.length ? `<small>Xem thêm ${fmtN(p.comments - p.list.length)} bình luận</small>` : ''}</div>`
        : p.comments === 0 && p.likes === 0 && S().day - p.day >= 1 ? '<div class="pho-empty">Chưa có ai tương tác… cứ kiên nhẫn nha!</div>' : ''}
    </article>`;
  }

  function feed() {
    const posts = S().social.posts;
    return posts.length ? posts.map(postHTML).join('') : '<div class="empty">Bảng tin trống. Đăng bài đầu tiên đi sếp!</div>';
  }

  /* ---------- soạn bài ---------- */
  function accounts() {
    const st = S();
    const list = [{ by: 'co', name: st.ceo.company, sub: `${fmtN(st.social.followers)} người theo dõi` }];
    st.artists.filter((a) => a.status === 'debuted' || a.publicized).forEach((a) => list.push({ by: a.id, name: A.displayName(a), sub: `${fmtN(a.fans)} fan` }));
    (st.groups || []).filter((g) => g.debutDay != null).forEach((g) => list.push({ by: g.id, name: g.name, sub: `${fmtN(g.fans)} fan` }));
    return list;
  }
  function kindsFor(by) {
    if (by === 'co') return ['publicize', 'notice'];
    return ['daily', 'thanks', 'teaser'];
  }
  function upcoming(by) {
    const st = S();
    return st.releases.filter((r) => r.status === 'prod' && !r.teased && (r.spec.aid === by || r.spec.gid === by));
  }
  function defaultText(d) {
    const st = S();
    const a = d.about && AG.S.artist(d.about);
    switch (d.kind) {
      case 'publicize': return a ? `Chào mọi người! Đây là ${A.displayName(a)}, thực tập sinh mới của ${st.ceo.company}. Hãy dõi theo hành trình của bạn ấy nhé! 🌱` : '';
      case 'notice': return `${st.ceo.company} cảm ơn mọi người đã luôn ủng hộ. Nhiều điều thú vị sắp tới! ✨`;
      case 'daily': return AG.U.pick(['Hôm nay tập luyện vui ghê, mọi người ăn sáng chưa nè? 🍜', 'Một ngày nắng đẹp ☀️', 'Gửi mọi người một tấm ảnh tự sướng nha 📸']);
      case 'thanks': return 'Cảm ơn mọi người đã luôn ở bên! Thương nhiều 💖';
      case 'teaser': { const r = st.releases.find((x) => x.id === d.about); return r ? `Sắp có ${D.RELEASES[r.type].name}${r.name ? ` “${r.name}”` : ''}… ngày ${AG.U.fmtDateShort(r.end + 1)} hẹn mọi người nha! 💿` : ''; }
      default: return '';
    }
  }
  function compose(body, ctx) {
    const st = S();
    const accs = accounts();
    if (!accs.some((x) => x.by === draft.by)) draft.by = 'co';
    if (!kindsFor(draft.by).includes(draft.kind)) draft.kind = kindsFor(draft.by)[0];
    const trainees = st.artists.filter((a) => a.status === 'trainee' && !a.publicized);
    const rels = upcoming(draft.by);
    if (draft.kind === 'publicize' && !trainees.some((a) => a.id === draft.about)) draft.about = trainees[0] ? trainees[0].id : null;
    if (draft.kind === 'teaser' && !rels.some((r) => r.id === draft.about)) draft.about = rels[0] ? rels[0].id : null;
    if (!['publicize', 'teaser'].includes(draft.kind)) draft.about = null;
    const posted = AG.Social.postedToday(draft.by);
    body.innerHTML = `
      <div class="lbl">Đăng với tài khoản</div>
      <div class="chip-scroll">${accs.map((x) => `<button class="chip-btn ${x.by === draft.by ? 'on' : ''}" data-by="${x.by}">${esc(x.name)}<small> · ${x.sub}</small></button>`).join('')}</div>
      <div class="lbl mt-2">Loại bài</div>
      <div class="flex flex-wrap gap-1.5">${kindsFor(draft.by).map((k) => `<button class="chip-btn ${k === draft.kind ? 'on' : ''}" data-k="${k}">${AG.Social.KINDS[k].icon} ${AG.Social.KINDS[k].name}</button>`).join('')}</div>
      ${draft.kind === 'publicize' ? `<div class="lbl mt-2">Thực tập sinh sẽ công khai</div>
        ${trainees.length ? `<div class="pick-row">${trainees.map((a) => `<button class="pick-ava ${a.id === draft.about ? 'on' : ''}" data-ab="${a.id}"><div class="ava ava-sm">${AG.Avatar.forArtist(a)}</div><b>${esc(A.displayName(a))}</b></button>`).join('')}</div>`
          : '<div class="empty">Không còn thực tập sinh nào chưa công khai.</div>'}
        <p class="text-[11px] opacity-70 mt-1">Chỉ sau khi đăng bài, thực tập sinh mới chuyển sang trạng thái <b>Đã công khai</b> và bắt đầu có fan.</p>` : ''}
      ${draft.kind === 'teaser' ? (rels.length ? `<div class="lbl mt-2">Sản phẩm sắp phát hành</div><div class="flex flex-wrap gap-1.5">${rels.map((r) => `<button class="chip-btn ${r.id === draft.about ? 'on' : ''}" data-ab="${r.id}">💿 ${D.RELEASES[r.type].name}${r.name ? ` “${esc(r.name)}”` : ''}</button>`).join('')}</div>`
        : '<div class="empty">Chưa có sản phẩm nào đang sản xuất (hoặc đã đăng teaser rồi).</div>') : ''}
      <div class="lbl mt-2">Nội dung</div>
      <textarea class="input pho-text" id="pho-text" maxlength="200" rows="3">${esc(draft.text || defaultText(draft))}</textarea>
      <button class="btn btn-peach w-full mt-2" id="pho-post" ${posted ? 'disabled' : ''}>${posted ? 'Tài khoản này đã đăng hôm nay' : '🍜 Đăng lên Phở bò'}</button>
      <p class="text-[11px] opacity-60 mt-1 text-center">Mỗi tài khoản đăng 1 bài/ngày. Tương tác tăng dần trong 1–2 ngày.</p>`;
    body.querySelectorAll('[data-by]').forEach((b) => (b.onclick = () => { draft = { by: b.dataset.by, kind: kindsFor(b.dataset.by)[0], about: null, text: '' }; ctx.rerender(); }));
    body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { draft.kind = b.dataset.k; draft.about = null; draft.text = ''; ctx.rerender(); }));
    body.querySelectorAll('[data-ab]').forEach((b) => (b.onclick = () => { draft.about = b.dataset.ab; draft.text = ''; ctx.rerender(); }));
    body.querySelector('#pho-text').oninput = (e) => { draft.text = e.target.value; };
    body.querySelector('#pho-post').onclick = () => {
      if ((draft.kind === 'publicize' || draft.kind === 'teaser') && !draft.about) return AG.UI.toast('Chọn nội dung cho bài đăng trước nha!', 'warn');
      const text = (body.querySelector('#pho-text').value || '').trim() || defaultText(draft);
      const r = AG.Social.post({ ...draft, text });
      if (typeof r === 'string') return AG.UI.toast(r, 'warn');
      AG.S.save(); AG.bus.emit('changed');
      AG.UI.toast(draft.kind === 'publicize' ? 'Đã công khai thực tập sinh trên Phở bò! 📢' : 'Đã đăng bài 🍜', 'ok');
      draft = { by: draft.by, kind: draft.kind, about: null, text: '' };
      tab = 'feed'; ctx.rerender();
    };
  }

  function accountsTab() {
    const st = S();
    const ents = AG.Fan.entities().filter((e) => (e.members ? e.debutDay != null : e.status === 'debuted' || e.publicized));
    return `<div class="pho-acc"><div class="pho-ava co">⭐</div><div class="flex-1"><b>${esc(st.ceo.company)}</b><small class="block">${fmtN(st.social.followers)} người theo dõi</small></div></div>
      ${ents.map((e) => `<div class="pho-acc">${avatarOf(e.id)}<div class="flex-1 min-w-0"><b class="block truncate">${esc(AG.Fan.nameOf(e))}${e.fandom ? ` <small class="fd-dot" style="background:${e.fandom.color}"></small>` : ''}</b>
        <small class="block">${fmtN(e.fans)} fan · ${fmtN(e.fanH)} fan cứng · ${fmtN(e.anti)} anti</small></div></div>`).join('') || '<div class="empty">Chưa có nghệ sĩ nào được công khai.</div>'}`;
  }

  AG.Phone.register('social', {
    title: 'Phở bò',
    render(body, ctx) {
      body.innerHTML = `<div class="tabs tabs-sm pho-tabs"><button data-t="feed">Bảng tin</button><button data-t="post">Đăng bài</button><button data-t="acc">Tài khoản</button></div><div id="pho-body" class="pho"></div>`;
      body.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => { tab = b.dataset.t; ctx.rerender(); }; });
      const pb = body.querySelector('#pho-body');
      if (tab === 'feed') pb.innerHTML = feed();
      else if (tab === 'post') compose(pb, ctx);
      else pb.innerHTML = accountsTab();
    },
  });
})();
