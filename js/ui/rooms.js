/* ==========================================================
 * rooms.js — nền các phòng (pixel art 200×140, vẽ trong
 * art/rooms.piskel). Cấp 1: Tầng hầm – ống nước trên trần,
 * cửa sổ nhỏ sát mặt đất.
 * ========================================================== */
AG.Rooms = (() => {
  /** Thẻ <img> nền phòng (tên svg() giữ cho tương thích) */
  function svg(key, cls = 'room-img') {
    const src = AG.SPR.rooms[key] || AG.SPR.rooms.ceo;
    return `<img class="${cls} pix" src="${src}" alt="" draggable="false">`;
  }

  /** Lớp phủ màu theo giờ trong ngày */
  function tint(minute) {
    const h = minute / 60;
    if (h < 9) return 'rgba(255,214,170,.18)';
    if (h < 16) return 'rgba(255,255,255,0)';
    if (h < 18.5) return 'rgba(255,170,120,.18)';
    return 'rgba(60,60,130,.28)';
  }

  return { svg, tint };
})();
