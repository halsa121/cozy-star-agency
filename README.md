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

## Nhân vật PixelLab
`assets/avatars/` chứa sprite pixel art tạo bằng PixelLab (64×128, nền trong suốt): `gym-boy.png` và `lavender-girl.png`.
Mỗi lần chọn đội hình ban đầu luôn có 2 ứng viên dùng hai sprite này.

## Thay avatar bằng ảnh PixelLab thật
Avatar hiện được vẽ bằng SVG theo phong cách anime/webtoon dáng cao mảnh mai (mặt thon, mắt long lanh,
má hồng, tóc mềm, váy xếp ly, tư thế chống hông), viền nâu ấm và viền trắng kiểu sticker.
Ở danh sách nhỏ, avatar hiển thị dạng huy hiệu chân dung tròn.
Để dùng ảnh PNG từ PixelLab, đặt ảnh vào `assets/avatars/` và gán `look.img = 'assets/avatars/ten-anh.png'`
cho nghệ sĩ — `AG.Avatar.svg()` sẽ tự hiển thị ảnh thay cho SVG.

## Cân bằng game (chỉnh trong `js/core/data.js`)
- 4 buổi hoạt động/ngày (08:00, 11:00, 14:00, 17:00); mỗi buổi tập tăng tối đa +1 (có tài năng phù hợp: tối đa +2).
- Sang ngày mới hồi +25 thể lực (trừ người nằm viện). Thể lực ≤ 20 cảnh báo, ≤ 5 nhập viện 30 ngày (10 triệu).
- Cuối tháng tự trừ: tiền thuê, lương nhân viên, lương nghệ sĩ, sinh hoạt phí 1,5 triệu/người, lãi vay 1,2%; cộng lãi tiết kiệm 0,5%.
- Ra mắt cần thực tập ≥ 30 ngày, phí showcase 15 triệu.
