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
Toàn bộ hình nhân vật và icon là pixel art, lưu ở dạng file Piskel trong `art/`. Mở bằng https://www.piskelapp.com
(Create Sprite → Import → chọn file `.piskel`), sửa xong thì Export → Save `.piskel` đè lên file cũ, rồi chạy:
```bash
npm install
npm run build:sprites   # art/*.piskel → js/core/sprites.js
```
- **Nhân vật chibi 32×44** ghép từ nhiều lớp: `chibi-base` (thân, đầu, giày, bóng), `chibi-eyes`, `chibi-mouth`,
  `chibi-hair-back`, `chibi-hair-front`, `chibi-top`, `chibi-bottom`, `chibi-acc`. Mỗi frame là một kiểu; tên các frame
  ghi trong mục *Description* của file (`frames: ten1,ten2,…`). Màu trong file là **màu mẫu**: game tự tô lại da, tóc,
  mắt, áo, quần, giày, phụ kiện theo từng nghệ sĩ (bảng màu mẫu ở đầu `tools/build-sprites.js`). Muốn thêm kiểu mới:
  thêm frame, thêm tên vào Description, rồi thêm tên đó vào `STYLE` trong `js/game/avatar.js`.
  Nét mặt đổi theo trạng thái: vui vẻ, mệt (thể lực ≤ 20), ốm (nằm viện).
- **Icon 16×16** trong `art/icons.piskel` thay cho mọi emoji: emoji nào xuất hiện trong giao diện sẽ tự đổi sang
  icon tương ứng (bảng `EMO` trong `js/core/icons.js`).

## Cân bằng game (chỉnh trong `js/core/data.js`)
- 4 buổi hoạt động/ngày (08:00, 11:00, 14:00, 17:00); mỗi buổi tập tăng tối đa +1 (có tài năng phù hợp: tối đa +2).
- Sang ngày mới hồi +25 thể lực (trừ người nằm viện). Thể lực ≤ 20 cảnh báo, ≤ 5 nhập viện 30 ngày (10 triệu).
- Cuối tháng tự trừ: tiền thuê, lương nhân viên, lương nghệ sĩ, sinh hoạt phí 1,5 triệu/người, lãi vay 1,2%; cộng lãi tiết kiệm 0,5%.
- Ra mắt cần thực tập ≥ 30 ngày, phí showcase 15 triệu.
