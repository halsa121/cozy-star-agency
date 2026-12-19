/* ==========================================================
 * schedule.js — lịch trình nghệ sĩ (theo ngày, có ngày bắt đầu/kết thúc)
 * ========================================================== */
AG.Sched = (() => {
  const D = AG.D;
  const S = () => AG.S.get();

  function current(aid, day = S().day) {
    return S().schedules.find((x) => x.aid === aid && x.start <= day && x.end >= day) || null;
  }

  /** Phim đang quay / đang Cine Tour của nghệ sĩ trong ngày */
  function filmsOn(aid, day = S().day) {
    return (S().films || []).filter((f) => f.aid === aid && ((f.start <= day && f.end >= day) || (f.tour && f.tour.start <= day && f.tour.end >= day)));
  }

  /** Mã hoạt động của nghệ sĩ trong ngày (kể cả 'hospital', 'film', 'cinetour') */
  function activityOf(a, day = S().day) {
    if (a.hospitalUntil != null && day < a.hospitalUntil) return 'hospital';
    const sc = current(a.id, day);
    // lịch biểu diễn / thử vai / thu âm / đối tác vẫn được ưu tiên trong ngày đó
    if (sc && D.ACTIVITIES[sc.act].type === 'gig') return sc.act;
    const fs = filmsOn(a.id, day);
    if (fs.length) return fs.some((f) => f.start <= day && f.end >= day) ? 'film' : 'cinetour';
    return sc ? sc.act : 'idle';
  }

  /** Nhãn hiển thị của hoạt động hôm nay: { icon, name, short, color, sub } */
  function label(a, day = S().day) {
    const k = activityOf(a, day);
    if (k === 'hospital') return { key: k, icon: '🚑', name: 'Nằm viện', short: 'Nằm viện', color: '#F7C6D6', sub: '' };
    const X = D.ACTIVITIES[k];
    const sc = current(a.id, day);
    if (X.type === 'gig' && sc && sc.gig) return { key: k, icon: sc.gig.icon || X.icon, name: sc.gig.title, short: sc.gig.short || X.short, color: X.color, sub: sc.gig.where || '' };
    if (X.type === 'film') {
      const fs = filmsOn(a.id, day);
      const f = fs[0];
      return { key: k, icon: X.icon, name: `${X.short}: ${f.title}`, short: fs.length > 1 ? `${X.short} ×${fs.length}` : X.short, color: X.color, sub: f.title };
    }
    return { key: k, icon: X.icon, name: X.name, short: X.short, color: X.color, sub: '' };
  }
  /** Nhãn của một mục lịch */
  function itemLabel(x) {
    const X = D.ACTIVITIES[x.act];
    if (x.gig) return { icon: x.gig.icon || X.icon, name: x.gig.title, short: x.gig.short || X.short, color: X.color };
    return { icon: X.icon, name: X.name, short: X.short, color: X.color };
  }

  /** Nghệ sĩ có lịch đặc biệt (đối tác, phim, biểu diễn…) chạm vào khoảng ngày này không */
  function busy(aid, start, end) {
    const sc = S().schedules.find((x) => x.aid === aid && D.ACTIVITIES[x.act].type === 'gig' && x.start <= end && x.end >= start);
    if (sc) return itemLabel(sc).name;
    const f = (S().films || []).find((x) => x.aid === aid && x.start <= end && (x.tour ? x.tour.end : x.end) >= start);
    if (f) return `Phim “${f.title}”`;
    return null;
  }

  function forArtist(aid) {
    return S().schedules.filter((x) => x.aid === aid).sort((p, q) => p.start - q.start);
  }

  /** Kiểm tra trước khi xếp lịch – trả về chuỗi lỗi hoặc null */
  function validate(a, act, start) {
    const A = D.ACTIVITIES[act];
    if (!A) return 'Hoạt động không hợp lệ';
    if (a.hospitalUntil != null) return `${AG.Artist.displayName(a)} đang nằm viện`;
    if (A.type === 'job' && a.status !== 'debuted') return 'Chỉ nghệ sĩ đã ra mắt mới được đi làm';
    if (A.type === 'care' && A.minAge && AG.Artist.age(a, start) < A.minAge) return `${A.name} chỉ dành cho người từ ${A.minAge} tuổi`;
    if (start < S().day) return 'Không thể xếp lịch vào ngày đã qua';
    // không chèn đè lên một liệu trình ngoại hình đang diễn ra
    const busy = S().schedules.find((x) => x.aid === a.id && D.ACTIVITIES[x.act].type === 'care' && x.applied && x.end >= start);
    if (busy) return `${AG.Artist.displayName(a)} đang trong thời gian hồi phục sau ${D.ACTIVITIES[busy.act].name}`;
    return null;
  }
  /** Không cho xếp lịch tập / làm thêm đè lên lịch đặc biệt */
  function validateRange(a, act, start, end) {
    const err = validate(a, act, start);
    if (err) return err;
    const b = busy(a.id, start, end);
    return b ? `${AG.Artist.displayName(a)} đã kín lịch: ${b}` : null;
  }

  /** Thêm lịch – các lịch cũ bị chồng ngày sẽ được cắt bớt */
  function add(aid, act, start, end, extra) {
    const A = D.ACTIVITIES[act];
    if (A.type === 'care') end = start + A.days - 1;
    const keep = [];
    S().schedules.forEach((x) => {
      if (x.aid !== aid || x.end < start || x.start > end) { keep.push(x); return; }
      if (x.start < start) keep.push({ ...x, id: AG.U.uid(), end: start - 1 });
      if (x.end > end) keep.push({ ...x, id: AG.U.uid(), start: end + 1, applied: false });
    });
    const item = { id: AG.U.uid(), aid, act, start, end, applied: false, ...(extra || {}) };
    keep.push(item);
    S().schedules = keep;
    if (A.type === 'care') AG.S.spend(`Chi phí ${A.name}`, A.price);
    return item;
  }

  function remove(id) {
    const sc = S().schedules.find((x) => x.id === id);
    if (!sc) return;
    const today = S().day;
    // lịch đang diễn ra: chỉ cắt phần từ hôm nay trở đi
    if (sc.start < today) sc.end = today - 1;
    else S().schedules = S().schedules.filter((x) => x.id !== id);
  }

  function clearFor(aid) {
    const today = S().day;
    S().schedules = S().schedules.filter((x) => x.aid !== aid || x.end < today);
  }
  /** Xóa mọi lịch gắn với một hoạt động (bản phát hành, buổi diễn…) */
  function clearRef(ref) { S().schedules = S().schedules.filter((x) => !(x.gig && x.gig.ref === ref)); }

  /** Dọn lịch cũ (> 60 ngày trước) để file lưu gọn nhẹ */
  function prune() {
    const d = S().day;
    S().schedules = S().schedules.filter((x) => x.end >= d - 60);
  }

  return { current, activityOf, filmsOn, label, itemLabel, busy, forArtist, validate, validateRange, add, remove, clearFor, clearRef, prune };
})();
