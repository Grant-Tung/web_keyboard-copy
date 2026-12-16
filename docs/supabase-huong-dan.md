# Backend Supabase — hướng dẫn setup & vận hành

Website là **landing page thuần** (xem sản phẩm, liên hệ Zalo). Sản phẩm, tag màu,
ảnh và tài khoản admin nằm trên **Supabase**; sửa trong admin xong khách thấy ngay.

## Setup lần đầu (làm 1 lần)

1. Tạo project Supabase riêng cho shop (region Singapore), ghi nhớ **database password**
   (không gửi cho ai, không commit vào repo).
2. **Authentication > Users > Add user**: tạo tài khoản admin bằng email + mật khẩu.
3. **Authentication > Sign In / Providers > Email**: tắt **Allow new users to sign up**
   để khách không tự đăng ký được. Website không có form đăng ký.
4. Mở `supabase/setup.sql`, thay `THAY-EMAIL-ADMIN-CUA-BAN@example.com` ở câu insert
   cuối file bằng email admin vừa tạo.
5. **SQL Editor**: dán toàn bộ `supabase/setup.sql` và chạy. File tạo bảng `products`,
   `product_colors`, `admin_users`, hàm `is_admin()`, RLS và bucket ảnh `product-images`.
   Chạy lại nhiều lần vẫn an toàn (idempotent).
6. Mở `demo/admin.html`, đăng nhập bằng tài khoản admin ở bước 2 và thêm sản phẩm.

Project URL + publishable key đã nằm trong `demo/supabase.js` / `landing/supabase.js`.
Publishable key là khóa công khai cho frontend; quyền đọc/ghi do RLS quyết định:
khách chỉ đọc sản phẩm đã publish, chỉ user có trong `admin_users` mới ghi được.
**Không bao giờ** đưa secret/service-role key hay database password vào code/chat.

## Thêm admin thứ hai

Tạo user trong Authentication > Users, rồi chạy trong SQL Editor:

```sql
insert into public.admin_users (user_id, email)
select id, email from auth.users where email = 'email-admin-moi@example.com'
on conflict (user_id) do update set email = excluded.email;
```

Thu hồi quyền: xóa dòng tương ứng trong `admin_users` (user vẫn đăng nhập được
nhưng không vào được trang quản trị và RLS chặn mọi thao tác ghi).

## Mô hình dữ liệu

- Mỗi **phân loại riêng là một sản phẩm riêng** (khác switch/layout thì đăng riêng).
- **Màu là tag** trong `product_colors`: tên màu + mã màu + **giá riêng** + tồn kho riêng.
  Khách chọn màu thì giá đổi theo màu; **ảnh không đổi theo màu** (ảnh dùng chung
  ở `products.images`, tối đa 5 ảnh, lưu trong bucket `product-images`).
- Thẻ sản phẩm hiện `Từ <giá thấp nhất>` khi các màu khác giá nhau.
- `is_published = false` là bản nháp/ẩn: khách không thấy, admin vẫn sửa được.
- Danh mục/phân loại con (`category`/`subcategory`) chỉ để lọc ở trang danh sách.

## Khi chưa setup / Supabase lỗi

Trang khách tự fallback về `cms-catalog.js` (hiện rỗng) nên không trắng trang;
trang admin báo rõ cần chạy `supabase/setup.sql`. Gói Free có thể bị pause sau
khoảng 1 tuần không hoạt động — vào dashboard bấm restore, hoặc nâng Pro nếu shop
chạy thật.

## Cơ chế cũ đã thay thế

Admin `localStorage` cũ và CMS `cms.weeblab.net` (đồng bộ theo giờ qua GitHub
Actions) không còn là nguồn dữ liệu. `cms-catalog.js` chỉ còn vai trò dự phòng
khi Supabase không truy cập được. Xem `docs/cms-huong-dan.md` (đã superseded).
