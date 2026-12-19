# ⭐ Cozy Star Agency — Phiên bản 1 (MVP)

Game mô phỏng quản lý công ty giải trí phong cách **pastel dễ thương**, chạy hoàn toàn tĩnh
(HTML + Tailwind CSS + Vanilla JS), tự động lưu tiến trình bằng **LocalStorage**.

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
js/core/              util (ngày giờ, tiền), data (dữ liệu tĩnh), state (lưu/tải)
js/game/              avatar (nhân vật chibi SVG), artist, schedule, sim (vòng lặp thời gian)
js/ui/                office (màn chính), rooms, profile, setup, schedulePanel, summary, contract
js/phone/             phone (khung điện thoại), calendar, bank, company (+ cài đặt)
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
- **Nhân vật chibi 32×40** ghép từ nhiều lớp: `chibi-base` (thân, đầu, bóng), `chibi-shoes`, `chibi-eyes`, `chibi-mouth`,
  `chibi-hair-back`, `chibi-hair-front`, `chibi-top`, `chibi-bottom`, `chibi-acc`.
  Hiện có 13 kiểu tóc mái, 10 kiểu tóc sau, 8 kiểu mắt (mắt to có điểm sáng), 8 kiểu miệng, 10 kiểu áo (có váy liền),
  5 kiểu quần/váy, 3 kiểu giày, 10 phụ kiện (nơ, kẹp, sao, hoa, tai mèo, băng đô, kính, tai nghe, mũ lưỡi trai, mũ len).
  Mỗi frame là một kiểu; tên frame ghi trong mục *Description* (`frames: ten1,ten2,…`). Màu trong file là **màu mẫu**:
  game tự tô lại da, tóc, mắt, áo, quần, giày, phụ kiện theo từng nghệ sĩ (bảng màu mẫu ở đầu `tools/build-sprites.js`).
  Thêm kiểu mới: thêm frame + tên vào Description, rồi thêm tên vào `STYLE` trong `js/game/avatar.js`.
  Nét mặt đổi theo trạng thái: vui vẻ, mệt (thể lực ≤ 20), ốm (nằm viện).
- **Phòng 200×140** trong `art/rooms.piskel` (CEO, luyện thanh, tập nhảy, diễn xuất, ứng biến, phòng nghỉ). Nhân vật đứng
  trong phòng theo đúng tỷ lệ 1:1 điểm ảnh (rộng 32/200 khung cảnh). Sơ đồ công ty dùng chính các ảnh phòng làm hình thu nhỏ.
- **Icon 16×16** trong `art/icons.piskel` thay cho mọi emoji (bảng `EMO` trong `js/core/icons.js`).
- Đồng hồ, tiền dùng font pixel **VT323** (có dấu tiếng Việt); chữ thường vẫn là Quicksand.

## Cân bằng game (chỉnh trong `js/core/data.js`)
- 4 buổi hoạt động/ngày (08:00, 11:00, 14:00, 17:00); mỗi buổi tập tăng tối đa +1 (có tài năng phù hợp: tối đa +2).
- Sang ngày mới hồi +25 thể lực (trừ người nằm viện). Thể lực ≤ 20 cảnh báo, ≤ 5 nhập viện 30 ngày (10 triệu).
- Cuối tháng tự trừ: tiền thuê, lương nhân viên, lương nghệ sĩ, sinh hoạt phí 1,5 triệu/người, lãi vay 1,2%; cộng lãi tiết kiệm 0,5%.
- Ra mắt cần thực tập ≥ 30 ngày, phí showcase 15 triệu.
