# 11. Quy tắc riêng của dự án

1. **Không thêm số liệu, câu trích khi chưa có nguồn.** Ghi URL vào `nguon`.
2. **Ảnh thật chỉ được cắt khung**, không chỉnh mặt, cơ thể, chữ trên phông nền sự kiện.
3. **Linh vật** do AI vẽ theo mẫu của MISA, áo polo vàng đúng mẫu; hình minh họa phải ghi "minh họa".
4. **Không đặt hình chi tiết sau phần chữ** (xem 06). Không dùng lại trống đồng.
5. **Ảnh, video chỉ vào trang qua `danh-sach-media.mjs`**, không gắn tệp lẻ.
6. Mọi hiệu ứng phải có đường cho `prefers-reduced-motion`, điện thoại và máy không WebGL.
7. Giữ canvas duy nhất; hình mới thêm vào `HINH` với hàm `(n, rng)` trả `{viTri, sac}`, bán kính khoảng 5.

## Checklist trước khi báo xong
- [ ] `npm test` đạt; `docker compose up -d --build web` chạy, `/healthz` trả `ok`.
- [ ] Xem đủ bốn chương ở 1600×900 và 390×844, không lỗi console.
- [ ] Bấm mục lục, thước, mũi tên, phóng ảnh đều đúng.
- [ ] Mở bản một tệp khi không có mạng.
- [ ] Cập nhật memory bank, thêm mục vào 10.
