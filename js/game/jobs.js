/* ==========================================================
 * jobs.js — việc từ 12 đối tác ở 3 khu phố: đàm phán & lời mời.
 * Mỗi việc có yêu cầu Danh tiếng, Fan và Kỹ năng.
 * Lịch làm việc được ghi vào lịch trình (act 'gig', kèm sc.gig).
 * ========================================================== */
AG.Jobs = (() => {
  const U = AG.U, D = AG.D, A = AG.Artist;
  const S = () => AG.S.get();

  const partner = (pid) => D.PARTNERS.find((p) => p.id === pid);
  const find = (jid) => { for (const p of D.PARTNERS) { const j = p.jobs.find((x) => x.id === jid); if (j) return { p, j }; } return null; };
  const partnersIn = (d) => D.PARTNERS.filter((p) => p.d === d);

  /** Danh sách yêu cầu kèm trạng thái đạt / chưa đạt */
  function reqs(a, j) {
    const list = [
      { label: `Danh tiếng ≥ ${j.rep}`, ok: !!a && a.rep >= j.rep },
      { label: `Fan ≥ ${j.fans.toLocaleString('vi-VN')}`, ok: !!a && a.fans >= j.fans },
    ];
    Object.entries(j.skill).forEach(([k, v]) => list.push({ label: `${D.STAT_NAMES[k]} ≥ ${v}`, ok: !!a && a.stats[k] >= v }));
    return list;
  }
  /** Lý do chưa nhận được việc (null = được) */
  function blockReason(a, j, start = S().day + 1) {
    if (a.status !== 'debuted') return 'Chỉ nghệ sĩ đã ra mắt mới nhận việc đối tác';
    if (A.isHosp(a)) return 'Đang nằm viện';
    if (reqs(a, j).some((r) => !r.ok)) return 'Chưa đạt yêu cầu';
    const b = AG.Sched.busy(a.id, start, start + j.days - 1);
    if (b) return `Kín lịch: ${b}`;
    return null;
  }
  const coolKey = (a, j) => `${a.id}:${j.id}`;
  const cooling = (a, j) => (S().jobs.cool[coolKey(a, j)] || -1) > S().day;

  /** Tỉ lệ đàm phán thành công */
  function chance(a, j, nego) {
    const N = D.NEGO.find((x) => x.k === nego);
    let p = N.p + (a.rep - j.rep) / 150 + (a.stats.improv - 50) / 400 + (AG.Staff.managerOf(a) ? 0.08 : 0) + (AG.Fan.power(a) / 500);
    return U.clamp(p, 0.05, 0.97);
  }
  /** Đàm phán: trả về { ok, pay } */
  function negotiate(a, j, nego) {
    const N = D.NEGO.find((x) => x.k === nego);
    const ok = U.chance(chance(a, j, nego));
    const pay = Math.round((j.pay * N.mul) / 100000) * 100000;
    if (!ok) {
      S().jobs.cool[coolKey(a, j)] = S().day + 3;
      A.diary(a, `🤝 Đàm phán “${j.title}” không thành, đối tác muốn hẹn lại sau.`);
    }
    return { ok, pay };
  }

  /** Chốt lịch làm việc: bắt đầu từ ngày mai */
  function book(a, j, pay, invited) {
    const { p } = find(j.id);
    const start = S().day + 1, end = start + j.days - 1;
    const gig = { kind: 'job', ref: U.uid(), jid: j.id, pid: p.id, title: j.title, short: 'Đối tác', icon: p.icon,
      where: `${p.name} · ${D.DISTRICTS[p.d].name}`, district: p.d, pay, repGain: j.repGain, fanGain: j.fanGain, stat: j.stat, invited: !!invited };
    AG.Sched.add(a.id, 'gig', start, end, { gig });
    A.diary(a, `📋 Nhận việc “${j.title}” của ${p.name} (${j.days} ngày, cát-xê ${U.moneyShort(pay)}).`);
    if (j.kind === 'invite' || invited) AG.News.add({ tag: 'Độc quyền', hot: 40 + j.rep / 2, title: `${A.displayName(a)} nhận lời ${p.name}: ${j.title}`, body: `Hợp đồng kéo dài ${j.days} ngày, khởi động từ ${U.fmtDate(start)}.` });
    return { start, end };
  }

  /** Hoàn thành việc (gọi lúc 22:00 ngày cuối) */
  function finish(sc, a) {
    const g = sc.gig;
    const share = a.contract ? a.contract.share / 100 : 0.7;
    const q = U.clamp((a.stats[g.stat] || 50) / 70, 0.6, 1.3);
    AG.S.earn(`Cát-xê: ${g.title}`, Math.round((g.pay * share) / 1000) * 1000);
    a.rep = U.clamp(a.rep + Math.round(g.repGain * q), 0, 100);
    const f = AG.Fan.add(a, Math.round(g.fanGain * q * U.randf(0.8, 1.2)), 0.06);
    AG.Fan.loyal(a, 1);
    if (a.dayLog) a.dayLog.fans += f;
    A.diary(a, `✨ Hoàn thành “${g.title}”. Danh tiếng +${Math.round(g.repGain * q)}, +${f} fan.`);
    AG.News.add({ tag: D.DISTRICTS[g.district].name, hot: 25 + g.repGain * 5 + (g.invited ? 10 : 0), title: `${A.displayName(a)} gây ấn tượng trong “${g.title}”`, body: `Đối tác ${g.where.split(' · ')[0]} khen ngợi sự chuyên nghiệp của ${A.displayName(a)}.` });
  }

  /** Mỗi sáng: có thể có lời mời (Trưởng phòng quản lý nghệ sĩ báo cáo) */
  function dailyInvites() {
    const st = S();
    const cands = [];
    st.artists.forEach((a) => D.PARTNERS.forEach((p) => p.jobs.forEach((j) => {
      if (blockReason(a, j)) return;
      if ((st.jobs.inv[coolKey(a, j)] || -1) > st.day) return;
      cands.push({ a, j, w: j.kind === 'invite' ? 0.14 : 0.03 });
    })));
    if (!cands.length) return;
    const total = cands.reduce((s, c) => s + c.w, 0);
    if (!U.chance(Math.min(0.45, total))) return;
    let r = Math.random() * total, c = cands[0];
    for (const x of cands) { r -= x.w; if (r <= 0) { c = x; break; } }
    st.jobs.inv[coolKey(c.a, c.j)] = st.day + 20;
    const pay = Math.round((c.j.pay * (c.j.kind === 'invite' ? 1 : 1.15)) / 100000) * 100000;
    st.events.push({ type: 'invite', aid: c.a.id, jid: c.j.id, pay });
  }

  return { partner, find, partnersIn, reqs, blockReason, cooling, chance, negotiate, book, finish, dailyInvites };
})();
