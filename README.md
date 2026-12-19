# ⭐ Cozy Star Agency — Phiên bản 2

Game mô phỏng quản lý công ty giải trí phong cách **pastel dễ thương**, chạy hoàn toàn tĩnh
(HTML + Tailwind CSS + Vanilla JS), tự động lưu tiến trình bằng **LocalStorage**.

## Có gì mới ở Phiên bản 2
Save cũ (khóa `cozyAgency.save.v1`) vẫn dùng được: lúc tải game, `AG.S.upgrade()` tự bổ sung dữ liệu mới.
- **Ra phố**: nút Di chuyển có thêm tab *Ra ngoài phố* với 3 khu (Báo chí & Tạp chí, Thời trang, Hàng tiêu dùng) và 12 đối tác.
  - Mỗi việc yêu cầu danh tiếng, số fan và kỹ năng. Có hai loại việc:
    - **Việc đàm phán**: thử ở 3 mức giá; thất bại thì phải chờ 3 ngày.
    - **Việc được mời**: Anh Khải (Trưởng phòng quản lý nghệ sĩ) báo kèm Nhận/Từ chối.
- **Fan**:
  - Có fan thường, fan cứng và antifan; fan tăng chậm.
  - Đủ 5.000 fan thì lập fandom: đặt tên, chọn màu và lightstick, mở khóa tiền merch.
  - Độ trung thành của fandom ảnh hưởng doanh số, vé và tương tác.
  - Fandom tự làm dự án: xe cà phê và billboard sinh nhật.
- **Ứng dụng mới**:
  - **Phở bò**: mạng xã hội. Thực tập sinh phải được công khai ở đây mới có fan.
  - **Báo sáng**: tự bật lúc 07:00.
  - **Tuyển dụng** (Chị Hằng), có 3 tab:
    - Thực tập sinh.
    - Nhân viên: HLV và quản lý. Quản lý mở từ cấp 3 và phụ trách tối đa 2 nghệ sĩ hoặc 1 nhóm.
    - Nghệ sĩ tự do.
  - **Bất động sản**: 5 cấp trụ sở (2/5/8/11/15 người), thuê hoặc mua đứt.
  - **Ký túc xá**: xếp phòng; ký túc xá tốt hơn thì hồi thể lực nhiều hơn.
- **Nhóm nhạc**:
  - Nhóm nam hoặc nữ, 2–24 thành viên, có vai trò và có nút giải tán.
  - Nhóm từ 5 người được lập unit (tối đa nửa nhóm).
- **Âm nhạc**:
  - Phát hành EP, Mini, Full Album, Collab, Feat hoặc OST (OST chọn được từng thành viên).
  - Chọn số bài chủ đề và số MV.
  - Thuê nhạc sĩ, hòa âm, đạo diễn MV, hoặc để nghệ sĩ tự sáng tác.
  - Biểu diễn: lounge, sự kiện, lễ hội, fanmeeting, fancon, concert.
- **Diễn xuất**:
  - Có vai dành cho diễn viên nhí (<18 tuổi) và người lớn.
  - Loại tác phẩm: cameo, phim truyền hình (12 tập = 1 tháng), phim điện ảnh (3 tháng – 3 năm, kèm Cine Tour).
  - Thử vai mất 1 ngày; nhận vai thì được từ chối.
  - Nhận nhiều phim cùng lúc sẽ bị mất danh tiếng và tăng antifan.
- **NPC không thể yêu người chơi**: mức thân thiết cao nhất là *Tri kỷ*, tức tình thân chứ không phải tình yêu.

## Chạy thử
```bash
npm run serve        # hoặc: python3 -m http.server 8080
```
Mở http://localhost:8080. (Mở trực tiếp file `index.html` cũng chạy được.)

## Đưa lên GitHub Pages
1. Đẩy toàn bộ thư mục này lên một repo GitHub (giữ cả `css/tailwind.css` đã build sẵn và file `.nojekyll`).
2. Vào **Settings → Pages → Build and deployment**, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.

Không cần bước build trên server. Chỉ khi bạn sửa class Tailwind trong HTML/JS mới cần build lại CSS:
```bash
npm install && npm run build:css
```

## Cấu trúc
```
index.html            khung trang + thứ tự nạp script
css/style.css         toàn bộ style pastel (nút 3D, thẻ, điện thoại…)
css/tailwind.css      tiện ích Tailwind đã build (từ src/input.css)
js/core/              util (ngày giờ, tiền), data + data-v2 (dữ liệu tĩnh), state (lưu/tải + nâng cấp save)
js/game/              avatar, artist, schedule, sim (vòng lặp thời gian), fans, news (báo + Phở bò),
                      groups, staff (nhân sự + ký túc xá), jobs (đối tác), music, acting
js/ui/                office (màn chính), rooms, profile, setup, schedulePanel, summary, contract,
                      npc (popup NPC), fandom, outside (bản đồ phố + đàm phán)
js/phone/             phone, calendar, bank, company, pho (Phở bò), press, recruit, estate (+ ký túc xá),
                      groups, studio (âm nhạc), casting (diễn xuất)
```
Mọi module dùng chung namespace `window.AG`, giao tiếp qua `AG.bus` (tick, session, dayEnd, dayStart, changed).

## Đồ họa (pixel art vẽ bằng Piskel)
Toàn bộ hình ảnh (nhân vật, phòng, icon) là pixel art cùng một tỷ lệ điểm ảnh, lưu dạng file Piskel trong `art/`.
Mở bằng https://www.piskelapp.com (Create Sprite → Import → chọn file `.piskel`), sửa xong Export → Save `.piskel`
đè lên file cũ, rồi chạy:
```bash
npm install
npm run build:sprites   # art/*.piskel → js/core/sprites.js
```
- **Nhân vật chibi 32×48**, nét mềm: mỗi chất liệu (da, tóc, áo, màu nhấn, quần/váy, giày, phụ kiện) có 4 tông
  sáng / nền / bóng / viền. Viền là tông đậm của chính màu đó chứ không phải một màu đen chung. Nhân vật có thêm bóng đổ
  nhạt lệch xuống phải. Ghép từ nhiều lớp: `chibi-base` (thân, đầu, bóng), `chibi-shoes`, `chibi-eyes`, `chibi-mouth`,
  `chibi-hair-back`, `chibi-hair-front`, `chibi-top`, `chibi-bottom`, `chibi-acc`.
  Hiện có 13 kiểu tóc mái, 10 kiểu tóc sau, 8 kiểu mắt (mắt to có điểm sáng), 8 kiểu miệng, 11 kiểu áo (có váy liền,
  áo cardigan cổ nơ), 5 kiểu quần/váy, 4 kiểu giày (có giày búp bê + tất sọc), 10 phụ kiện (nơ, kẹp, sao, hoa, tai mèo,
  băng đô, kính, tai nghe, mũ lưỡi trai, mũ len).
  Mỗi frame là một kiểu; tên frame ghi trong mục *Description* (`frames: ten1,ten2,…`). Màu trong file là **màu mẫu**:
  game tự tô lại da, tóc, mắt, áo, quần, giày, phụ kiện theo từng nghệ sĩ (bảng màu mẫu ở đầu `tools/build-sprites.js`).
  Thêm kiểu mới: thêm frame + tên vào Description, rồi thêm tên vào `STYLE` trong `js/game/avatar.js`.
  Nét mặt đổi theo trạng thái: vui vẻ, mệt (thể lực ≤ 20), ốm (nằm viện).
- **Phòng 200×140** trong `art/rooms.piskel` (CEO, luyện thanh, tập nhảy, diễn xuất, ứng biến, phòng nghỉ). Nhân vật đứng
  trong phòng theo đúng tỷ lệ 1:1 điểm ảnh (rộng 32/200 khung cảnh). Sơ đồ công ty dùng chính các ảnh phòng làm hình thu nhỏ.
- **Icon 16×16** trong `art/icons.piskel` thay cho mọi emoji (bảng `EMO` trong `js/core/icons.js`).
- Icon và nền phòng giữ màu như trong file Piskel, riêng nét viền màu mực `#5C4B51` được `build:sprites` đổi thành
  tông đậm của mảng màu bên cạnh, cho mềm giống nhân vật.
- Ảnh nhân vật hiện ở khung là bội số nguyên của 32×48 (64×96, 96×144, 128×192) để điểm ảnh đều nhau.
- Đồng hồ, tiền dùng font pixel **VT323** (có dấu tiếng Việt); chữ thường vẫn là Quicksand.

## Cân bằng game (chỉnh trong `js/core/data.js`)
- 4 buổi hoạt động/ngày (08:00, 11:00, 14:00, 17:00); mỗi buổi tập tăng tối đa +1 (có tài năng phù hợp: tối đa +2).
- Sang ngày mới hồi +25 thể lực (trừ người nằm viện). Thể lực ≤ 20 cảnh báo, ≤ 5 nhập viện 30 ngày (10 triệu).
- Cuối tháng tự trừ: tiền thuê, lương nhân viên, lương nghệ sĩ, sinh hoạt phí 1,5 triệu/người, lãi vay 1,2%; cộng lãi tiết kiệm 0,5%.
- Ra mắt cần thực tập ≥ 30 ngày, phí showcase 15 triệu.
