/* ==========================================================
 * data-v2.js — dữ liệu phiên bản 2: khu phố & đối tác, fandom,
 * nhân sự, ký túc xá, phát hành nhạc, biểu diễn, casting, báo chí.
 * Mọi tên công ty / tạp chí / thương hiệu đều là hư cấu.
 * ========================================================== */
Object.assign(AG.D, {
  FAN_FANDOM_MIN: 5000, // đủ fan để lập fandom chính thức

  /* ---------- Ra ngoài: 3 khu phố ---------- */
  DISTRICTS: {
    press: { name: 'Phố Báo chí', icon: '📰', desc: 'Tòa soạn báo và tạp chí. Phỏng vấn, chụp ảnh, lên bìa.' },
    fashion: { name: 'Phố Thời trang', icon: '👗', desc: 'Các nhãn hàng thời trang tìm người mẫu và đại sứ.' },
    brands: { name: 'Đại lộ Thương hiệu', icon: '🛍️', desc: 'Thương hiệu tiêu dùng cần gương mặt quảng cáo.' },
  },

  /* 12 đối tác. Mỗi việc: rep / fans / skill là yêu cầu tối thiểu,
   * kind: 'nego' (tự đàm phán) | 'invite' (chỉ nhận qua lời mời) */
  PARTNERS: [
    { id: 'tuoitre', d: 'press', name: 'Báo Tuổi Trẻ Sáng', icon: '📰', rep: 5, jobs: [
      { id: 'tt1', title: 'Phỏng vấn chân dung', kind: 'nego', rep: 5, fans: 0, skill: { improv: 20 }, pay: 3000000, days: 1, repGain: 2, fanGain: 40, stat: 'improv' },
      { id: 'tt2', title: 'Chuyên mục “Gương mặt trẻ”', kind: 'nego', rep: 8, fans: 200, skill: { visuals: 35 }, pay: 6000000, days: 2, repGain: 3, fanGain: 120, stat: 'visuals' }] },
    { id: 'nhipsong', d: 'press', name: 'Tạp chí Nhịp Sống', icon: '📰', rep: 20, jobs: [
      { id: 'ns1', title: 'Bộ ảnh lifestyle', kind: 'nego', rep: 20, fans: 800, skill: { visuals: 45 }, pay: 15000000, days: 2, repGain: 3, fanGain: 300, stat: 'visuals' },
      { id: 'ns2', title: 'Phỏng vấn độc quyền', kind: 'nego', rep: 25, fans: 1500, skill: { improv: 40 }, pay: 20000000, days: 1, repGain: 4, fanGain: 400, stat: 'improv' }] },
    { id: 'guongmat', d: 'press', name: 'Tạp chí Gương Mặt Mới', icon: '📰', rep: 40, jobs: [
      { id: 'gm1', title: 'Chụp bìa phụ số tháng', kind: 'nego', rep: 40, fans: 4000, skill: { visuals: 60 }, pay: 45000000, days: 3, repGain: 5, fanGain: 900, stat: 'visuals' },
      { id: 'gm2', title: 'Talkshow “Người mới nổi”', kind: 'nego', rep: 45, fans: 6000, skill: { improv: 50 }, pay: 35000000, days: 1, repGain: 4, fanGain: 700, stat: 'improv' }] },
    { id: 'anhsao', d: 'press', name: 'Tạp chí Ánh Sao', icon: '⭐', rep: 70, jobs: [
      { id: 'as1', title: 'Bìa chính số đặc biệt', kind: 'invite', rep: 70, fans: 25000, skill: { visuals: 75 }, pay: 180000000, days: 3, repGain: 8, fanGain: 4000, stat: 'visuals' }] },

    { id: 'maytrang', d: 'fashion', name: 'Local Brand Mây Trắng', icon: '👕', rep: 10, jobs: [
      { id: 'mt1', title: 'Người mẫu lookbook', kind: 'nego', rep: 10, fans: 300, skill: { visuals: 35 }, pay: 8000000, days: 2, repGain: 2, fanGain: 150, stat: 'visuals' },
      { id: 'mt2', title: 'Livestream bán hàng', kind: 'nego', rep: 12, fans: 500, skill: { improv: 30 }, pay: 9000000, days: 1, repGain: 1, fanGain: 180, stat: 'improv' }] },
    { id: 'luaviet', d: 'fashion', name: 'Thời trang Lụa Việt', icon: '👗', rep: 30, jobs: [
      { id: 'lv1', title: 'Catwalk bộ sưu tập áo dài', kind: 'nego', rep: 30, fans: 2000, skill: { visuals: 50, dance: 30 }, pay: 30000000, days: 3, repGain: 4, fanGain: 500, stat: 'visuals' },
      { id: 'lv2', title: 'Gương mặt đại diện mùa', kind: 'nego', rep: 35, fans: 3500, skill: { visuals: 55 }, pay: 60000000, days: 7, repGain: 5, fanGain: 900, stat: 'visuals' }] },
    { id: 'lumiere', d: 'fashion', name: 'Hãng Túi Xách Lumière', icon: '👜', rep: 55, jobs: [
      { id: 'lu1', title: 'Đại sứ bộ sưu tập mới', kind: 'nego', rep: 55, fans: 10000, skill: { visuals: 65 }, pay: 120000000, days: 5, repGain: 6, fanGain: 2000, stat: 'visuals' }] },
    { id: 'haute', d: 'fashion', name: 'Nhà mốt Haute Étoile', icon: '👑', rep: 80, jobs: [
      { id: 'he1', title: 'Đại sứ toàn cầu', kind: 'invite', rep: 80, fans: 50000, skill: { visuals: 80 }, pay: 600000000, days: 14, repGain: 10, fanGain: 10000, stat: 'visuals' }] },

    { id: 'meou', d: 'brands', name: 'Trà Sữa Mèo Ú', icon: '🧋', rep: 8, jobs: [
      { id: 'mu1', title: 'Quay clip quảng cáo', kind: 'nego', rep: 8, fans: 150, skill: { acting: 25 }, pay: 6000000, days: 1, repGain: 2, fanGain: 100, stat: 'acting' },
      { id: 'mu2', title: 'Diễn khai trương chi nhánh', kind: 'nego', rep: 10, fans: 300, skill: { dance: 30 }, pay: 7000000, days: 1, repGain: 1, fanGain: 140, stat: 'dance' }] },
    { id: 'haovi', d: 'brands', name: 'Mì Gói Hảo Vị', icon: '🍜', rep: 25, jobs: [
      { id: 'hv1', title: 'TVC truyền hình', kind: 'nego', rep: 25, fans: 1500, skill: { acting: 40 }, pay: 35000000, days: 3, repGain: 4, fanGain: 600, stat: 'acting' },
      { id: 'hv2', title: 'Hát jingle quảng cáo', kind: 'nego', rep: 28, fans: 2000, skill: { vocals: 45 }, pay: 25000000, days: 2, repGain: 3, fanGain: 500, stat: 'vocals' }] },
    { id: 'thaomoc', d: 'brands', name: 'Mỹ phẩm Thảo Mộc Xanh', icon: '🌿', rep: 50, jobs: [
      { id: 'tm1', title: 'Gương mặt thương hiệu', kind: 'nego', rep: 50, fans: 8000, skill: { visuals: 60 }, pay: 100000000, days: 5, repGain: 6, fanGain: 1800, stat: 'visuals' }] },
    { id: 'novatech', d: 'brands', name: 'Điện thoại NovaTech', icon: '📱', rep: 75, jobs: [
      { id: 'nt1', title: 'Đại sứ ra mắt flagship', kind: 'invite', rep: 75, fans: 30000, skill: { visuals: 70, improv: 50 }, pay: 350000000, days: 7, repGain: 8, fanGain: 6000, stat: 'visuals' }] },
  ],
  /* Mức đề xuất khi đàm phán: hệ số cát-xê và tỉ lệ thành công gốc */
  NEGO: [
    { k: 'base', name: 'Giữ giá đối tác đưa', mul: 1, p: 0.92 },
    { k: 'up20', name: 'Đề xuất +20%', mul: 1.2, p: 0.62 },
    { k: 'up50', name: 'Đề xuất +50%', mul: 1.5, p: 0.3 },
  ],

  /* ---------- Fandom ---------- */
  FANDOM_COLORS: [
    { c: '#F7A8C0', n: 'Hồng đào' }, { c: '#C9B6EC', n: 'Tím oải hương' }, { c: '#9FDCC2', n: 'Xanh bạc hà' }, { c: '#FBE08A', n: 'Vàng bơ' },
    { c: '#A9D6F2', n: 'Xanh trời' }, { c: '#F28B8B', n: 'Đỏ san hô' }, { c: '#FFB677', n: 'Cam hoàng hôn' }, { c: '#FFFFFF', n: 'Trắng ngọc trai' },
  ],
  STICKS: { star: 'Ngôi sao', heart: 'Trái tim', moon: 'Mặt trăng', crown: 'Vương miện', bunny: 'Tai thỏ', orb: 'Quả cầu' },

  /* ---------- Nhân sự ---------- */
  HR_NPC: { name: 'Chị Hằng', role: 'Trưởng phòng Nhân sự', salary: 9000000 },
  HEAD_NPC: { name: 'Anh Khải', role: 'Trưởng phòng quản lý nghệ sĩ', salary: 12000000 },
  TRAINER_SPEC: { vocals: 'Thanh nhạc', dance: 'Vũ đạo', acting: 'Diễn xuất', improv: 'Ứng biến' },
  TRAINER_TIERS: [
    { k: 1, name: 'HLV trẻ', salary: 12000000, boost: 0.25 },
    { k: 2, name: 'HLV kỳ cựu', salary: 30000000, boost: 0.5 },
    { k: 3, name: 'HLV ngôi sao', salary: 60000000, boost: 0.8 },
  ],
  MANAGER: { salary: 18000000, minLevel: 3, maxSolo: 2, maxGroup: 1 },
  STAFF_NAMES: ['Thầy Tuấn', 'Cô Ngân', 'Anh Phong', 'Chị Thư', 'Anh Bảo', 'Chị Diệp', 'Thầy Hưng', 'Cô Lan', 'Anh Vỹ', 'Chị Quyên', 'Anh Tùng', 'Chị Nhàn', 'Anh Lộc', 'Chị Uyên'],
  OTHER_AGENCIES: ['Sao Mai Ent.', 'Blue Whale Media', 'Hoa Sen Records', 'Starlight VN', 'Mầm Xanh Ent.', 'Nova Music'],

  /* ---------- Ký túc xá ---------- */
  DORM_LEVELS: [
    { level: 1, name: 'Phòng trọ thuê chung', cost: 0, price: 0, roomSize: 4, bonus: 0, desc: 'Chật chội, ngủ tạm được.' },
    { level: 2, name: 'Ký túc xá tiêu chuẩn', cost: 15000000, price: 60000000, roomSize: 3, bonus: 4, desc: 'Giường tầng, có máy giặt chung.' },
    { level: 3, name: 'Căn hộ tiện nghi', cost: 40000000, price: 250000000, roomSize: 2, bonus: 8, desc: 'Phòng đôi, bếp riêng, phòng gym mini.' },
    { level: 4, name: 'Biệt thự ký túc xá', cost: 100000000, price: 900000000, roomSize: 2, bonus: 12, desc: 'Hồ bơi, phòng xông hơi, đầu bếp riêng.' },
  ],

  /* ---------- Nhóm nhạc ---------- */
  GROUP_MIN: 2, GROUP_MAX: 24,
  ROLES: {
    vocal: ['Main Vocal', 'Lead Vocal', 'Sub Vocal'],
    dance: ['Main Dancer', 'Lead Dancer', 'Sub Dancer'],
    extra: ['Visual', 'Center'],
  },

  /* ---------- Âm nhạc ---------- */
  RELEASES: {
    ep: { name: 'EP', tracks: 3, days: 10, mul: 0.7, maxTitle: 2 },
    mini: { name: 'Mini Album', tracks: 5, days: 14, mul: 1, maxTitle: 2 },
    full: { name: 'Full Album', tracks: 10, days: 28, mul: 1.6, maxTitle: 3 },
    collab: { name: 'Collab', tracks: 1, days: 5, mul: 0.6, maxTitle: 1, ext: true },
    feat: { name: 'Feat', tracks: 1, days: 4, mul: 0.5, maxTitle: 1, ext: true },
    ost: { name: 'OST', tracks: 1, days: 4, mul: 0.6, maxTitle: 1, drama: true },
  },
  SONGWRITERS: [
    { k: 'self', name: 'Nghệ sĩ tự sáng tác', cost: 0, q: 0, self: true },
    { k: 'rookie', name: 'Nhạc sĩ trẻ', cost: 8000000, q: 12 },
    { k: 'pro', name: 'Nhạc sĩ chuyên nghiệp', cost: 30000000, q: 25 },
    { k: 'hit', name: 'Hit-maker hàng đầu', cost: 100000000, q: 40 },
  ],
  ARRANGERS: [
    { k: 'none', name: 'Tự phối (nghệ sĩ)', cost: 0, q: 0, self: true },
    { k: 'basic', name: 'Phối khí cơ bản', cost: 5000000, q: 6 },
    { k: 'pro', name: 'Nhà sản xuất chuyên nghiệp', cost: 20000000, q: 14 },
    { k: 'top', name: 'Producer hàng đầu', cost: 70000000, q: 24 },
  ],
  DIRECTORS: [
    { k: 'indie', name: 'Đạo diễn indie', cost: 15000000, q: 6 },
    { k: 'pro', name: 'Đạo diễn MV chuyên nghiệp', cost: 60000000, q: 14 },
    { k: 'star', name: 'Đạo diễn MV triệu view', cost: 200000000, q: 24 },
  ],
  EXT_ARTISTS: ['Rapper Lửa Hạ', 'Ca sĩ Nắng Mai', 'Ban nhạc Gió Bấc', 'DJ Mây Chiều', 'Diva Ngọc Lan Châu', 'Producer Tí Hon'],
  DRAMAS: ['Thanh Xuân Ở Phố Cổ', 'Mùa Hoa Sữa Năm Ấy', 'Hẹn Em Dưới Mưa Sài Gòn', 'Bác Sĩ Tập Sự', 'Cô Nàng Bánh Mì', 'Trạm Xe Buýt Số 7'],

  /* Biểu diễn trực tiếp */
  SHOWS: {
    lounge: { name: 'Đêm nhạc acoustic phòng trà', icon: '☕', fans: 100, cap: 120, price: 350000, venue: 8000000, rep: 1 },
    event: { name: 'Diễn sự kiện thương hiệu', icon: '🎉', fans: 300, fee: 12000000, rep: 1 },
    festival: { name: 'Lễ hội âm nhạc', icon: '🎶', fans: 2000, fee: 40000000, rep: 3 },
    fanmeeting: { name: 'Fanmeeting', icon: '💌', fans: 1000, cap: 500, price: 800000, venue: 80000000, rep: 2 },
    fancon: { name: 'Fancon', icon: '🎁', fans: 5000, cap: 2000, price: 1200000, venue: 600000000, rep: 3 },
    concert: { name: 'Concert', icon: '🎤', fans: 10000, cap: 8000, price: 1500000, venue: 2500000000, rep: 5, days: 2 },
  },

  /* ---------- Diễn xuất ---------- */
  CAST_KINDS: {
    cameo: { name: 'Cameo', icon: '⭐', note: '1 ngày quay' },
    drama: { name: 'Phim truyền hình', icon: '📺', note: '12 tập = 1 tháng quay' },
    movie: { name: 'Phim điện ảnh', icon: '🎬', note: '3 tháng – 3 năm, kèm Cine Tour' },
  },
  CAST_TITLES: {
    cameo: ['Gia Đình Là Số Một', 'Quán Cà Phê Góc Phố', 'Lớp Học Vui Nhộn', 'Chuyện Nhà Hàng Xóm', 'Đội Bóng Phường'],
    drama: ['Thanh Xuân Ở Phố Cổ', 'Mùa Hoa Sữa Năm Ấy', 'Hẹn Em Dưới Mưa Sài Gòn', 'Bác Sĩ Tập Sự', 'Cô Nàng Bánh Mì', 'Trạm Xe Buýt Số 7', 'Ngôi Nhà Có Giàn Hoa Giấy'],
    movie: ['Hành Trình Về Phương Nam', 'Bí Mật Đảo Ngọc', 'Tuổi Mười Bảy', 'Người Giữ Hải Đăng', 'Mắt Bão Sài Gòn', 'Chuyến Tàu Đêm Cuối'],
  },
  CAST_ROLES: ['Vai chính', 'Vai thứ chính', 'Vai phụ'],

  /* ---------- Báo chí & mạng xã hội ---------- */
  NEWS_FILLER: [
    ['Thời tiết', 'Hà Nội se lạnh, giới trẻ rủ nhau đi uống cà phê muối'],
    ['Giải trí', 'Một nhóm nhạc indie bất ngờ lọt top thịnh hành nhờ bài hát về mèo'],
    ['Giải trí', 'Các công ty giải trí đua nhau mở thử giọng mùa hè'],
    ['Đời sống', 'Phở bò lại được bình chọn là món sáng được yêu thích nhất'],
    ['Thị trường', 'Giá thuê văn phòng ở trung tâm tăng nhẹ trong quý này'],
    ['Giải trí', 'Liên hoan phim sinh viên công bố danh sách đề cử'],
    ['Công nghệ', 'Mạng xã hội Phở bò ra mắt tính năng đăng ảnh “bát phở đôi”'],
    ['Đời sống', 'Trà sữa topping kem trứng nướng gây sốt giới học sinh'],
    ['Âm nhạc', 'Bảng xếp hạng tuần: nhạc ballad lên ngôi trở lại'],
  ],
  COMMENTS: {
    fan: ['Dễ thương xỉu luôn 😭', 'Ủng hộ hết mình nha!', 'Bé ơi cố lên!', 'Ai mà đáng yêu vậy trời', 'Chờ ngày ra mắt quá đi!', 'Visual đỉnh thật sự ✨', 'Đã follow, mong có thêm ảnh!', 'Thương quá à 💖'],
    loyal: ['Fandom mình luôn ở đây! 💖', 'Mãi đồng hành cùng nhau nha', 'Ảnh này phải in ra treo phòng mới được', 'Lightstick sẵn sàng rồi!'],
    anti: ['Cũng bình thường thôi mà…', 'Lại PR à?', 'Hát còn yếu lắm', 'Không hiểu sao nổi được 🙄'],
  },
  HANDLES: ['meomeo_99', 'trasua.ngot', 'bupbe.hong', 'sao.bang', 'cuc.bong', 'lananh2k', 'gaucon', 'nangxuan', 'minhthu.fan', 'bapcai', 'chanh.day', 'mochi_mochi', 'mua.ha', 'kemdau'],
});
