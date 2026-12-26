# 08. Bảo mật và phân quyền

## Xác thực, phân quyền
Không áp dụng: trang công khai, không nhận dữ liệu người dùng, không cookie, không theo dõi.

## Lớp bảo vệ
- CSP chỉ cho script từ chính trang (`nginx/bao-mat.conf`), chặn nhúng khung từ nơi khác, `nosniff`.
- Container: người dùng không phải root, hệ tệp chỉ đọc, bỏ mọi capability, `no-new-privileges`, giới hạn 128MB.
- Phiên bản thư viện khóa trong `package-lock.json`.

## Quyết định có chủ đích
- `style-src 'unsafe-inline'`: cần cho tỉ lệ khung và chuyển động đặt bằng thuộc tính style.
- `img-src data: blob:`: ảnh mờ chờ tải nằm sẵn trong HTML, cảnh 3D dùng blob. `connect-src data:` để dành cho đường nạp base64 của bản một tệp.
- `/tai-ve/` luôn gửi dạng tải về, vì bản một tệp có script nội tuyến, không nới CSP cho nó.

## Thông tin nhạy cảm
Ảnh là ảnh sự kiện do chủ dự án cung cấp. Không dùng ảnh 8.2. Không chỉnh sửa khuôn mặt, cơ thể người thật; ảnh thật chỉ được cắt khung.
