/* ==========================================================
 * music.js — sản xuất âm nhạc (Mini Album, EP, Full Album, Collab,
 * Feat, OST) và biểu diễn trực tiếp (concert, fanmeeting, fancon,
 * phòng trà acoustic, lễ hội âm nhạc, sự kiện).
 * Người biểu diễn (spec):
 *   { type:'solo', aid } | { type:'group', gid } | { type:'unit', gid, uid } | { type:'members', gid, aids }
 * ========================================================== */
AG.Music = (() => {
  const U = AG.U, D = AG.D, A = AG.Artist, F = () => AG.Fan;
  const S = () => AG.S.get();

  /* ---------------- người biểu diễn ---------------- */
  function performers(spec) {
    if (spec.type === 'solo') return [AG.S.artist(spec.aid)].filter(Boolean);
    const g = AG.Groups.get(spec.gid); if (!g) return [];
    if (spec.type === 'group') return AG.Groups.members(g);
    if (spec.type === 'unit') { const u = g.units.find((x) => x.id === spec.uid); return u ? u.members.map(AG.S.artist).filter(Boolean) : []; }
    return spec.aids.map(AG.S.artist).filter(Boolean);
  }
  /** Thực thể nhận fan: nghệ sĩ solo hoặc cả nhóm */
  const entity = (spec) => (spec.type === 'solo' ? AG.S.artist(spec.aid) : AG.Groups.get(spec.gid));
  function specName(spec) {
    if (spec.type === 'solo') { const a = AG.S.artist(spec.aid); return a ? A.displayName(a) : '?'; }
    const g = AG.Groups.get(spec.gid); if (!g) return '?';
    if (spec.type === 'group') return g.name;
    if (spec.type === 'unit') { const u = g.units.find((x) => x.id === spec.uid); return u ? `${g.name} – ${u.name}` : g.name; }
    return `${g.name} (${performers(spec).map((a) => A.displayName(a)).join(', ')})`;
  }
  const shareOf = (arts) => (arts.length ? arts.reduce((s, a) => s + (a.contract ? a.contract.share : 70), 0) / arts.length / 100 : 0.7);

  /** Lý do không thực hiện được (null = được) */
  function blockReason(spec, start, end) {
    const arts = performers(spec);
    if (!arts.length) return 'Chưa chọn người biểu diễn';
    for (const a of arts) {
      if (a.status !== 'debuted') return `${A.displayName(a)} chưa ra mắt (ký hợp đồng ra mắt trước)`;
      if (A.isHosp(a)) return `${A.displayName(a)} đang nằm viện`;
      const b = AG.Sched.busy(a.id, start, end);
      if (b) return `${A.displayName(a)} đã kín lịch: ${b}`;
    }
    return null;
  }

  /* ---------------- phát hành ---------------- */
  function plan(p) {
    const R = D.RELEASES[p.type];
    const sw = D.SONGWRITERS.find((x) => x.k === p.sw), ar = D.ARRANGERS.find((x) => x.k === p.ar), dir = D.DIRECTORS.find((x) => x.k === p.dir);
    const cost = sw.cost * p.titles + ar.cost + (p.mvs ? dir.cost * p.mvs : 0);
    return { R, sw, ar, dir, cost, days: R.days };
  }
  function produce(p) {
    const st = S();
    const { R, cost, days } = plan(p);
    const start = st.day + 1, end = start + days - 1;
    const err = blockReason(p.spec, start, end);
    if (err) return err;
    if (st.money < cost) return 'Không đủ tiền sản xuất';
    if (p.spec.type === 'members' && p.type !== 'ost') return 'Chỉ OST mới chọn riêng từng thành viên';
    const r = { id: U.uid(), spec: p.spec, type: p.type, titles: p.titles, mvs: p.mvs, sw: p.sw, ar: p.ar, dir: p.dir, ext: p.ext || '', name: p.name || '',
      start, end, cost, status: 'prod', teased: false, result: null };
    if (cost) AG.S.spend(`Sản xuất ${R.name}`, cost);
    st.releases.unshift(r);
    performers(p.spec).forEach((a) => {
      AG.Sched.add(a.id, 'record', start, end, { gig: { kind: 'record', ref: r.id, title: `Thu âm ${R.name}${r.name ? ` “${r.name}”` : ''}`, short: 'Thu âm', icon: '🎧', where: 'Phòng thu của công ty' } });
      A.diary(a, `🎧 Bắt đầu thu âm ${R.name}${r.name ? ` “${r.name}”` : ''} (${days} ngày).`);
    });
    return r;
  }

  /** Phát hành (22:00 ngày cuối sản xuất) */
  function release(r) {
    const st = S();
    const R = D.RELEASES[r.type];
    const arts = performers(r.spec);
    const E = entity(r.spec);
    if (!arts.length || !E) { r.status = 'cancel'; return; }
    const { sw, ar, dir } = plan(r);
    const avg = (f) => arts.reduce((s, a) => s + f(a), 0) / arts.length;
    const skill = avg((a) => a.stats.vocals * 0.5 + a.stats.dance * 0.3 + a.stats.visuals * 0.2);
    const qSw = sw.self ? avg((a) => (a.stats.vocals + a.stats.improv) / 2) / 4 : sw.q;
    const qAr = ar.self ? avg((a) => a.stats.improv) / 8 : ar.q;
    const qMv = r.mvs ? dir.q + (r.mvs - 1) * 3 : 0;
    const quality = Math.round(U.clamp(skill * 0.45 + qSw + qAr * 0.6 + qMv * 0.6 + r.titles * 2 + U.rand(-8, 8), 5, 100));
    const qf = quality / 60, lm = F().loyaltyMul(E), boost = r.teased ? 1.15 : 1;
    const albums = Math.round((E.fanH * 0.9 * lm + F().casual(E) * 0.03) * qf * R.mul * boost);
    const streams = Math.round(E.fans * (quality / 100) * 1500 * R.mul * boost);
    const gross = albums * 180000 + streams;
    const share = shareOf(arts);
    AG.S.earn(`Doanh thu ${R.name}`, Math.round(gross * share));
    let fanGain = Math.round((50 + E.fans * 0.04) * qf * R.mul * (1 + r.mvs * 0.3) * (R.ext ? 1.3 : 1) * (R.drama ? 1.2 : 1));
    fanGain = F().add(E, fanGain, 0.08);
    F().loyal(E, 3 + r.mvs * 2);
    if (quality < 30) F().addAnti(E, E.fans * 0.01 + 5);
    const repGain = quality >= 70 ? 3 : quality >= 50 ? 1 : 0;
    arts.forEach((a) => {
      a.rep = Math.min(100, a.rep + repGain);
      if (E !== a) F().add(a, Math.round(fanGain * 0.15), 0.05);
      A.diary(a, `💿 Phát hành ${R.name}${r.name ? ` “${r.name}”` : ''}! Chất lượng ${quality}/100.`);
    });
    if (E.members && E.debutDay == null) E.debutDay = st.day;
    const rank = U.clamp(Math.round(100 - quality * 0.7 - Math.log10(E.fans + 1) * 6), 1, 100);
    r.status = 'out';
    r.result = { quality, albums, streams, gross, fanGain, rank, day: st.day };
    const who = specName(r.spec);
    AG.News.add({ tag: 'Âm nhạc', hot: 30 + quality / 2 + (rank <= 10 ? 20 : 0), title: `${who} phát hành ${R.name}${r.name ? ` “${r.name}”` : ''}${rank <= 10 ? ` – hạng ${rank} BXH!` : ''}`,
      body: `Bán ${albums.toLocaleString('vi-VN')} bản, ${Math.round(streams / 1500).toLocaleString('vi-VN')} lượt nghe. ${r.ext ? `Kết hợp cùng ${r.ext}.` : ''}` });
    st.events.push({ type: 'release', rid: r.id });
  }

  /* ---------------- biểu diễn ---------------- */
  function bookShow(spec, kind, day) {
    const st = S(), K = D.SHOWS[kind];
    const E = entity(spec);
    if (!E) return 'Chưa chọn người biểu diễn';
    if (E.fans < K.fans) return `Cần ít nhất ${K.fans.toLocaleString('vi-VN')} fan`;
    const end = day + (K.days || 1) - 1;
    const err = blockReason(spec, day, end);
    if (err) return err;
    if (K.venue && st.money < K.venue) return 'Không đủ tiền thuê địa điểm';
    if (K.venue) AG.S.spend(`Thuê địa điểm ${K.name}`, K.venue);
    const sh = { id: U.uid(), spec, kind, day, end, status: 'plan', result: null };
    st.shows.unshift(sh);
    st.shows = st.shows.slice(0, 40);
    performers(spec).forEach((a) => AG.Sched.add(a.id, 'show', day, end, { gig: { kind: 'show', ref: sh.id, title: K.name, short: K.name.split(' ')[0], icon: K.icon, where: 'Sân khấu', district: null } }));
    return sh;
  }
  /** Ước tính tỉ lệ lấp đầy */
  function demand(E, K) {
    if (!K.cap) return 1;
    const d = (E.fanH * 1.2 + F().casual(E) * 0.08) * F().loyaltyMul(E);
    return U.clamp(d / K.cap, 0.03, 1);
  }
  function finishShow(sh) {
    const K = D.SHOWS[sh.kind];
    const arts = performers(sh.spec), E = entity(sh.spec);
    if (!arts.length || !E) { sh.status = 'cancel'; return; }
    const skill = arts.reduce((s, a) => s + (a.stats.vocals + a.stats.dance) / 2, 0) / arts.length;
    let revenue, sold = 0, rate = 1;
    if (K.cap) {
      rate = U.clamp(demand(E, K) * U.randf(0.85, 1.1), 0.03, 1);
      sold = Math.round(K.cap * rate);
      revenue = sold * K.price;
      AG.S.earn(`Bán vé ${K.name}`, Math.round(revenue * shareOf(arts)));
    } else {
      revenue = Math.round(K.fee * (1 + E.fans / 20000) * (0.7 + skill / 100));
      AG.S.earn(`Cát-xê ${K.name}`, Math.round(revenue * shareOf(arts)));
    }
    const fanGain = F().add(E, Math.round((sold * 0.12 + 20 + (K.cap ? 0 : E.fans * 0.01)) * (0.6 + skill / 100)), 0.15);
    F().loyal(E, rate >= 0.95 ? 5 : 2);
    if (rate >= 0.6) arts.forEach((a) => (a.rep = Math.min(100, a.rep + K.rep)));
    arts.forEach((a) => { if (E !== a) F().add(a, Math.round(fanGain * 0.15), 0.1); A.diary(a, `${K.icon} Diễn ${K.name}${K.cap ? ` – bán ${sold}/${K.cap} vé` : ''}.`); });
    sh.status = 'done';
    sh.result = { sold, cap: K.cap || 0, rate, revenue, fanGain };
    const who = specName(sh.spec);
    if (K.cap) AG.News.add({ tag: 'Sân khấu', hot: rate >= 0.99 ? 80 : 30 + rate * 30, title: rate >= 0.99 ? `${K.name} của ${who} cháy vé!` : `${K.name} của ${who} lấp đầy ${Math.round(rate * 100)}% khán phòng`, body: `${sold.toLocaleString('vi-VN')} khán giả đã có mặt.` });
    else AG.News.add({ tag: 'Sân khấu', hot: 25 + K.rep * 6, title: `${who} khuấy động ${K.name}`, body: 'Màn trình diễn được khán giả khen ngợi.' });
    S().events.push({ type: 'show', sid: sh.id });
  }

  /** 22:00 mỗi ngày: phát hành / tổng kết biểu diễn tới hạn */
  function endOfDay() {
    const st = S();
    st.releases.forEach((r) => { if (r.status === 'prod' && r.end <= st.day) release(r); });
    st.shows.forEach((sh) => { if (sh.status === 'plan' && sh.end <= st.day) finishShow(sh); });
  }

  return { performers, entity, specName, blockReason, plan, produce, release, bookShow, demand, finishShow, endOfDay };
})();
