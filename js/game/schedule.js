/* ==========================================================
 * schedule.js — lịch trình nghệ sĩ (theo ngày, có ngày bắt đầu/kết thúc)
 * ========================================================== */
AG.Sched = (() => {
  const D = AG.D;
  const S = () => AG.S.get();

  function current(aid, day = S().day) {
    return S().schedules.find((x) => x.aid === aid && x.start <= day && x.end >= day) || null;
  }

  /** Mã hoạt động của nghệ sĩ trong ngày (kể cả 'hospital') */
  function activityOf(a, day = S().day) {
    if (a.hospitalUntil != null && day < a.hospitalUntil) return 'hospital';
    const sc = current(a.id, day);
    return sc ? sc.act : 'idle';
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

  /** Thêm lịch – các lịch cũ bị chồng ngày sẽ được cắt bớt */
  function add(aid, act, start, end) {
    const A = D.ACTIVITIES[act];
    if (A.type === 'care') end = start + A.days - 1;
    const keep = [];
    S().schedules.forEach((x) => {
      if (x.aid !== aid || x.end < start || x.start > end) { keep.push(x); return; }
      if (x.start < start) keep.push({ ...x, id: AG.U.uid(), end: start - 1 });
      if (x.end > end) keep.push({ ...x, id: AG.U.uid(), start: end + 1, applied: false });
    });
    const item = { id: AG.U.uid(), aid, act, start, end, applied: false };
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

  /** Dọn lịch cũ (> 60 ngày trước) để file lưu gọn nhẹ */
  function prune() {
    const d = S().day;
    S().schedules = S().schedules.filter((x) => x.end >= d - 60);
  }

  return { current, activityOf, forArtist, validate, add, remove, clearFor, prune };
})();
