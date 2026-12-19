/* ==========================================================
 * groups.js — nhóm nhạc nam / nữ (2–24 thành viên), Unit, vai trò
 * Unit: tối đa một nửa số thành viên; nhóm 2–4 người không lập Unit.
 * ========================================================== */
AG.Groups = (() => {
  const U = AG.U, D = AG.D;
  const S = () => AG.S.get();

  const list = () => S().groups || [];
  const get = (gid) => list().find((g) => g.id === gid) || null;
  const of = (aid) => list().find((g) => g.members.includes(aid)) || null;
  const members = (g) => g.members.map((id) => AG.S.artist(id)).filter(Boolean);
  const unitsOf = (aid) => { const g = of(aid); return g ? g.units.filter((u) => u.members.includes(aid)) : []; };
  const canUnit = (g) => g.members.length >= 5;
  const unitMax = (g) => Math.floor(g.members.length / 2);
  const typeName = (t) => (t === 'boy' ? 'Nhóm nam' : 'Nhóm nữ');

  function validate({ name, type, aids, gid }) {
    if (!name || !name.trim()) return 'Đặt tên nhóm trước đã';
    if (aids.length < D.GROUP_MIN) return `Nhóm cần ít nhất ${D.GROUP_MIN} thành viên`;
    if (aids.length > D.GROUP_MAX) return `Nhóm tối đa ${D.GROUP_MAX} thành viên`;
    const g = type === 'boy' ? 'M' : 'F';
    for (const id of aids) {
      const a = AG.S.artist(id);
      if (!a) return 'Thành viên không tồn tại';
      if (a.gender !== g) return `${AG.Artist.displayName(a)} không hợp với ${typeName(type).toLowerCase()}`;
      const other = of(id);
      if (other && other.id !== gid) return `${AG.Artist.displayName(a)} đã thuộc nhóm ${other.name}`;
    }
    if (list().some((x) => x.id !== gid && x.name.trim().toLowerCase() === name.trim().toLowerCase())) return 'Tên nhóm này đã có rồi';
    return null;
  }

  function create({ name, type, aids }) {
    const arts = aids.map((id) => AG.S.artist(id));
    const fans = Math.round(arts.reduce((s, a) => s + a.fans, 0) * 0.25);
    const g = {
      id: U.uid(), name: name.trim(), type, members: aids.slice(), roles: {}, units: [],
      fans, fanH: Math.round(fans * 0.1), anti: 0, loyalty: 30, fandom: null, debutDay: null, createdDay: S().day,
    };
    autoRoles(g);
    S().groups.push(g);
    arts.forEach((a) => AG.Artist.diary(a, `👯 Trở thành thành viên nhóm ${g.name}!`));
    return g;
  }

  /** Phân vai tự động theo chỉ số */
  function autoRoles(g) {
    const arts = members(g);
    const n = arts.length;
    const roles = {};
    arts.forEach((a) => (roles[a.id] = []));
    const rank = (key) => arts.slice().sort((x, y) => key(y) - key(x));
    const lead = Math.max(1, Math.round(n * 0.25));
    rank((a) => a.stats.vocals).forEach((a, i) => roles[a.id].push(i === 0 ? 'Main Vocal' : i <= lead ? 'Lead Vocal' : 'Sub Vocal'));
    rank((a) => a.stats.dance).forEach((a, i) => roles[a.id].push(i === 0 ? 'Main Dancer' : i <= lead ? 'Lead Dancer' : 'Sub Dancer'));
    const vis = rank((a) => a.stats.visuals);
    roles[vis[0].id].push('Visual');
    const center = rank((a) => (a.stats.visuals + a.stats.dance + a.stats.vocals) / 3 + a.rep / 4)[0];
    roles[center.id].push('Center');
    g.roles = roles;
  }
  /** Đổi một vai: cat = 'vocal' | 'dance' (value: tên vai hoặc ''), 'Visual' / 'Center' bật tắt */
  function setRole(g, aid, cat, value) {
    const r = (g.roles[aid] = g.roles[aid] || []);
    if (cat === 'vocal' || cat === 'dance') {
      const opts = D.ROLES[cat];
      g.roles[aid] = r.filter((x) => !opts.includes(x));
      if (value) g.roles[aid].unshift(value);
    } else {
      // Visual / Center: mỗi nhóm chỉ một người
      const on = r.includes(cat);
      Object.keys(g.roles).forEach((id) => (g.roles[id] = g.roles[id].filter((x) => x !== cat)));
      if (!on) g.roles[aid].push(cat);
    }
  }
  const rolesOf = (g, aid) => (g.roles[aid] || []).slice().sort((a, b) => order(a) - order(b));
  const order = (r) => ['Center', 'Main Vocal', 'Lead Vocal', 'Sub Vocal', 'Main Dancer', 'Lead Dancer', 'Sub Dancer', 'Visual'].indexOf(r);

  function createUnit(g, { name, aids }) {
    if (!canUnit(g)) return 'Nhóm 2–4 thành viên không thể lập Unit';
    if (!name || !name.trim()) return 'Đặt tên Unit trước đã';
    if (aids.length < 2) return 'Unit cần ít nhất 2 thành viên';
    if (aids.length > unitMax(g)) return `Unit tối đa ${unitMax(g)} người (một nửa nhóm)`;
    const u = { id: U.uid(), name: name.trim(), members: aids.slice() };
    g.units.push(u);
    return u;
  }
  function removeUnit(g, uid) { g.units = g.units.filter((u) => u.id !== uid); }

  function disband(g) {
    const st = S();
    st.groups = st.groups.filter((x) => x.id !== g.id);
    st.staff.forEach((p) => { if (p.gid === g.id) p.gid = null; });
    members(g).forEach((a) => AG.Artist.diary(a, `💔 Nhóm ${g.name} chính thức tan rã.`));
    if (g.debutDay != null) AG.News.add({ tag: 'Sốc', hot: 82, title: `${g.name} tuyên bố tan rã!`, body: `${st.ceo.company} xác nhận nhóm sẽ dừng hoạt động. Người hâm mộ bàng hoàng.` });
  }

  /** Nghệ sĩ rời công ty → rời nhóm, nhóm dưới 2 người tự giải tán */
  function removeArtist(aid) {
    list().slice().forEach((g) => {
      if (!g.members.includes(aid)) return;
      g.members = g.members.filter((x) => x !== aid);
      delete g.roles[aid];
      g.units = g.units.map((u) => ({ ...u, members: u.members.filter((x) => x !== aid) })).filter((u) => u.members.length >= 2 && u.members.length <= unitMax(g));
      if (g.members.length < D.GROUP_MIN) disband(g);
    });
  }

  return { list, get, of, members, unitsOf, canUnit, unitMax, typeName, validate, create, autoRoles, setRole, rolesOf, createUnit, removeUnit, disband, removeArtist };
})();
