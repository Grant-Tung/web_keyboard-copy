# AGENTS.md — Hướng dẫn tiếp quản dự án, Rules & Design Guidelines

> File này là nguồn sự thật (source of truth) dành cho mọi AI agent (Antigravity, Claude Code, Cursor, Codex, Copilot...) khi mở và tiếp tục phát triển dự án **Keyboard**.

---

## 1. Thông tin cửa hàng (Shop Identity — BẮT BUỘC đồng bộ)

- **Tên shop:** `Keyboard` (viết hoa: `KEYBOARD`). Không dùng lại tên cũ `MoneyKeyboard`.
- **Địa chỉ:** `Lê Cao Lãng, Thạnh Phú HCM`
- **Hotline / Zalo:** `0337 114 122` (`https://zalo.me/0337114122`)
- **TikTok:** `@_strongxxx` (`https://www.tiktok.com/@_strongxxx`)
- **Giờ hoạt động:** `09:00 – 20:00 hàng ngày`
- **Lưu ý:** Không hiển thị Instagram (`@zynxx_ori`) trong thông tin liên hệ, footer hay modal tư vấn.

---

## 2. Trạng thái hiện tại & Lịch sử thay đổi gần nhất

- **Repo GitHub:** `https://github.com/Grant-Tung/web_keyboard-copy` (nhánh chính: `main`)
- **Production URL (Vercel):** `https://webkeyboard.vercel.app/`
  - `/` → Chuyển hướng thẳng vào `demo/`
  - `/demo/` → Bản chính: landing/catalog + Trang quản trị (`demo/index.html`, `demo/admin.html`)
  - `/landing/` → Bản Landing bán qua Zalo (`landing/index.html`, `landing/landing.html`), đồng bộ phần trang khách với `demo/`
- **Những thay đổi đã hoàn thành:**
  1. **Xóa Footage Reels** trên `demo/index.html` (chỉ giữ lại 5 dãy danh sách sản phẩm: Bàn phím cơ, Switch, Keycap, Phụ kiện, Custom Build).
  2. **Đổi toàn bộ tên shop & thông tin liên hệ** sang `Keyboard` và địa chỉ mới trên 27 file thuộc `demo/`, `landing/`, `index.html`, `scripts/server.js`.
  3. **Sửa lỗi deploy Vercel 404 / `No entrypoint found`:** chuyển `server.js` vào `scripts/server.js`, cập nhật `package.json`, thêm `vercel.json` để ép Vercel deploy dạng **Static Site**.
  4. **Xóa toàn bộ sản phẩm mẫu** (`BUILTIN_CATALOG = []` trong `demo/app.js` & `landing/app.js`; `export default []` trong `demo/cms-catalog.js` & `landing/cms-catalog.js`) để chủ shop tự thêm. Thêm cờ `kb-clean-v1` trong `app.js` để tự dọn dữ liệu demo cũ trong `localStorage` một lần.
  5. **Tinh gọn `demo/admin.html`:** xóa toàn bộ phần Quản lý đơn hàng & điều phối vận chuyển, chỉ giữ lại **Quản lý Kho & Sản phẩm**.
  6. **Upload nhiều ảnh trong Admin (`demo/admin.html`):** hỗ trợ chọn nhiều ảnh cùng lúc (`multiple`) hoặc thêm từ ảnh mẫu, **tối đa 5 ảnh/sản phẩm**, có preview, đánh dấu ảnh `Chính`, nút `✕` xóa từng ảnh, tự nén JPEG 85% cạnh tối đa `640px`, lưu vào `catProd.imgs`.
  7. **Đơn giản hóa thành landing page + backend Supabase (2026-12-16):** bỏ đăng nhập/đăng ký/tra cứu của khách, giỏ hàng, checkout, coupon, chọn switch và toàn bộ soundtest; mua hàng qua nút Zalo. Chỉ admin đăng nhập Supabase Auth vào `demo/admin.html` (kiểm tra bảng `admin_users`, RLS chặn ghi ở server). Sản phẩm/màu/ảnh lưu trên Supabase (`products`, `product_colors`, bucket `product-images`); mỗi phân loại riêng là một sản phẩm riêng, màu là tag có giá + tồn kho riêng, ảnh dùng chung không theo màu. Setup: xem `docs/supabase-huong-dan.md` + `supabase/setup.sql`.

---

## 3. Kiến trúc & Quy tắc kỹ thuật (Architecture & Constraints)

- **Tech stack:** Pure Vanilla **HTML5 / CSS3 / JavaScript ES Modules** (`<script type="module">`).
- **Cấm tuyệt đối:** Không cài React, Vue, Angular, Tailwind CSS, jQuery hoặc bundler phức tạp. Dự án phải chạy **Zero Build Step**.
- **Chạy local:** `npm run dev` (chạy `node scripts/server.js`, tự động fallback cổng `3000 → 3001...`).
- **Cấu trúc file trọng yếu:**
  - `index.html` — Trang chọn gói ở root.
  - `vercel.json` — Cấu hình Static Site cho Vercel (`framework: null`, `buildCommand: ""`, `outputDirectory: "."`).
  - `scripts/server.js` — Local static server (KHÔNG được đưa ra thư mục gốc, nếu đặt `server.js` ở root Vercel sẽ nhận nhầm là Node.js Serverless Function và gây lỗi 404).
  - `demo/app.js` & `landing/app.js` — Core landing (`CATALOG` tải từ Supabase bằng top-level await, fallback `cms-catalog.js`; `priceLabel`, search, mega menu, nút Zalo nổi).
  - `demo/supabase.js` & `landing/supabase.js` — Client Supabase qua fetch thuần (REST/Auth/Storage). Chỉ chứa Project URL + publishable key công khai; **cấm** đưa secret/service-role key vào code.
  - `demo/app.css` & `demo/assets/system.css` — Design tokens & toàn bộ style hệ thống.
  - `demo/admin.html` — Trang quản trị: đăng nhập Supabase Auth, CRUD sản phẩm/tag màu/ảnh qua REST + Storage. Không còn dữ liệu `localStorage`.
  - `supabase/setup.sql` — Schema + RLS + bucket; chạy 1 lần trong SQL Editor (xem `docs/supabase-huong-dan.md`).
  - `demo/cms-catalog.js` & `landing/cms-catalog.js` — Catalog dự phòng khi Supabase lỗi (hiện rỗng `[]`); cơ chế CMS cũ đã superseded.
- **Ảnh sản phẩm:** Admin tự nén ảnh trước khi upload lên Supabase Storage (cạnh dài nhất `1200px`, WebP `0.82`, fallback JPEG `0.85`), tối đa 5 ảnh/sản phẩm, bucket giới hạn 2MB/file. `localStorage` chỉ còn giữ phiên đăng nhập admin.

---

## 4. Rules làm việc cho AI (AI Operating Rules)

Mọi AI tiếp quản dự án này **PHẢI tuân thủ** các quy tắc sau:

1. **Ponytail Mode (Full — mặc định):**
   - Luôn chọn **thay đổi nhỏ nhất nhưng hoàn chỉnh** để giải quyết trọn vẹn yêu cầu.
   - Không viết thêm tính năng, abstraction, wrapper, config hay code "để dành sau" mà người dùng không yêu cầu.
   - Ưu tiên xóa/tái sử dụng code và CSS có sẵn trong repo thay vì viết mới từ đầu.
   - Kết thúc mỗi câu trả lời bằng 1–2 dòng **Chưa kiểm tra / lưu ý** (nêu rõ phần chưa test và rủi ro nếu có).
2. **Dựa hoàn toàn trên dữ kiện:**
   - Đọc trực tiếp file/lệnh trước khi kết luận hoặc sửa. Nghiêm cấm đoán mò tên biến, cấu trúc DOM hay trạng thái deploy.
   - Nếu yêu cầu chưa rõ hoặc thiếu thông tin: **hỏi lại ngắn gọn để xác nhận** trước khi làm.
3. **Ngôn ngữ & Trình bày:**
   - Luôn trả lời bằng **tiếng Việt**, giữ nguyên thuật ngữ kỹ thuật tiếng Anh (`localStorage`, `Static Site`, `ES Modules`, `responsive`, `modal`...).
   - Hướng dẫn từng bước rõ ràng, cụ thể, không nói chung chung.
4. **An toàn & Kiểm chứng:**
   - Bắt buộc **hỏi xác nhận** trước các thao tác rủi ro: xóa dữ liệu thật, `git reset --hard`, `git push --force`, sửa `.env` / file chứa secret.
   - Sau khi sửa JS hoặc `<script type="module">` trong HTML, luôn chạy kiểm tra syntax (`node --check`) và grep rà soát các tham chiếu/caller bị ảnh hưởng.
   - Khi sửa ở `demo/`, kiểm tra xem thay đổi đó có cần đồng bộ sang `landing/` không (tên shop, liên hệ, catalog thì đồng bộ; tính năng admin chỉ có ở `demo/`).

---

## 5. Kỹ năng & Quy chuẩn Design UI/UX (Design System & Skills)

Khi thiết kế mới hoặc chỉnh sửa giao diện, AI phải giữ đúng DNA thiết kế của dự án:

### 5.1. Ngôn ngữ thị giác: Clean Apple Light Aesthetic
- **Bảng màu (tái sử dụng CSS variables trong `demo/assets/system.css` & `demo/app.css`, không hardcode lung tung):**
  - Nền chính: `--p-bg: #ffffff`
  - Nền phụ / card surface: `--p-surface: #f5f5f7`
  - Chữ chính: `--p-ink: #1d1d1f`
  - Chữ phụ / mô tả: `--p-muted: #6d6d71`
  - Màu nhấn / CTA chính: `--p-action: #0071e3` (Apple Blue)
  - Cảnh báo / hết hàng / xóa: `#d70015`
  - Khung ảnh sản phẩm: nền tối `#0b0b0d` để nổi bật đèn LED RGB và keycap.
- **Typography:** Font `Inter` (Vietnamese subset), hierarchy rõ ràng (`letter-spacing` âm nhẹ cho heading lớn, `line-height: 1.5–1.6` cho đoạn văn).
- **Bo góc & Hình khối:**
  - Card / panel lớn: `border-radius: 16px – 20px`, viền mảnh `rgb(0 0 0 / .08 – .12)`.
  - Nút hành động (`.btn`, `.btn--primary`, `.btn--secondary`, `.channel-pill`): bo tròn pill hoặc `10px–12px` nhất quán với component xung quanh.
  - Không dùng gradient lòe loẹt, không dùng box-shadow nặng nề kiểu cũ.

### 5.2. Nguyên tắc UX bắt buộc
- **Zero Wasted Space:** Không thêm banner/hero marketing dài dòng không cần thiết. Người dùng mở trang phải thấy ngay danh sách sản phẩm hoặc công cụ quản trị.
- **Tái sử dụng component có sẵn:** Dùng lại hệ thống `.btn`, `.panelbox`, `.modal`, `.fl` (floating label input), `.toast` có sẵn trong `app.css` và `app.js`.
- **Phản hồi tức thì (Immediate Feedback):** Mọi thao tác thêm/sửa/xóa/upload/lỗi đều phải có `toast(...)` ngắn gọn, rõ ràng; nút upload/chọn ảnh hiển thị tiến độ và số lượng (`2/5`), tự động `disabled` khi đạt giới hạn.
- **Responsive & Mobile-first:**
  - Dùng CSS Grid/Flexbox có `flex-wrap: wrap` và `min-width` hợp lý để không bị tràn ngang trên màn hình 360px–430px.
  - Bảng dữ liệu rộng phải bọc trong container `overflow-x: auto; -webkit-overflow-scrolling: touch`.
  - Touch target tối thiểu `38px – 44px` cho nút bấm và ô nhập liệu.
  - Dùng `100svh` thay vì `100vh` cố định.
- **Accessibility cơ bản:** Luôn có `aria-label` cho nút chỉ có icon (`✕`, `+`, `−`), `alt` cho mọi `<img>`, và `esc(...)` mọi chuỗi người dùng nhập trước khi đưa vào `innerHTML` để tránh XSS.

---

## 6. Checklist nhanh cho AI trước khi hoàn tất & push

1. Đã kiểm tra không có file `server.js` / `index.js` ở thư mục gốc và `vercel.json` vẫn giữ nguyên.
2. Đã kiểm tra không còn tên cũ `MoneyKeyboard` hay địa chỉ/Instagram cũ ở các file vừa chạm.
3. Đã kiểm tra syntax JS (`node --check`) cho file `.js` và inline `<script>` đã sửa.
4. Nếu người dùng yêu cầu push: `git add` các file liên quan → `git commit` ngắn gọn, rõ ý → `git push origin main` (không dùng `--force`).
5. Báo cáo kết quả ngắn gọn bằng tiếng Việt kèm danh sách file đã sửa và mục **Chưa kiểm tra / lưu ý**.
