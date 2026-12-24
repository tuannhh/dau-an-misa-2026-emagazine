# 07. Triển khai và hạ tầng

## Biến môi trường
Không có biến bí mật. `CHAT_CHE=1` chỉ dùng trong Dockerfile để dừng đóng gói khi thiếu ảnh.

## Chạy bản Docker (cổng 8150)
```
docker compose up -d --build web
```
Các tầng: thư viện, nén ảnh (khoảng 100 giây, chỉ chạy lại khi ảnh hoặc `package.json` đổi), đóng gói (kiểm thử, hai lần build, gzip), nginx. Lần sau chỉ sửa chữ hoặc mã thì mất khoảng 10 giây.

## Sửa trực tiếp (cổng 8151)
```
docker compose --profile dev up -d dev
```
Lần đầu tự nén ảnh vào volume `media`. Đổi ảnh thì chạy `docker compose exec dev npm run media`.

Khi đổi ảnh, tệp cũ trong volume được ghi đè, không bị xóa.

## Kiểm thử
`npm test` (chạy tự động khi đóng gói). Kiểm bằng trình duyệt thật: `node thu/kiem.mjs <kịch bản>` với `bia`, `biadt`, `tuongtac`, `tocdo`, `dtdd`, `motfile`, `khonggl`, `itcd`, `webp`. Đặt `GOC=http://localhost:8151/` để kiểm bản dev.

## Làm lại hình ở bìa
- Đổi ảnh trong 26 mảnh: `node cong-cu/ghep-tam-bia.mjs` rồi nén lại ảnh.
- Đổi cách cắt mảnh hoặc chữ: `cong-cu/lam-manh-26.mjs`, cần `opentype.js` và `polygon-clipping` (không nằm trong `package.json` vì chỉ dùng khi sinh lại).

## Triển khai lên môi trường thật
Chưa có. Ảnh Docker chạy được ở bất kỳ máy chủ nào; đặt HTTPS ở lớp phía trước.

## Việc còn treo
- Chưa có tên miền, HTTPS, thẻ `og:image` (cần địa chỉ tuyệt đối).
- Cổng 8150 mở ra mạng nội bộ của máy. Muốn chỉ dùng trong máy thì đổi thành `127.0.0.1:8150:8080`.
- Kho git mới có trên máy, chưa đẩy lên GitHub; `D:\_git` không được Drive sao lưu nên lịch sử chỉ có một bản.
- Chưa thử trên điện thoại thật và Safari.
- Các điểm nội dung chờ xác nhận: xem bảng ở 05.
