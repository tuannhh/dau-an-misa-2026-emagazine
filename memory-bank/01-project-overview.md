# 01. Tổng quan dự án

## Dự án là gì?
Trang tạp chí điện tử một trang, nhìn lại 26 dấu ấn năm 2026 của Tập đoàn MISA, chia bốn chương. Có nền 3D (WebGL) biến hình theo cuộn trang, ảnh thật, linh vật và nguồn dẫn dưới từng dấu ấn.

Dự án anh em: bộ 12 ảnh Facebook ở `D:\MISA-project\dau-an-misa-2026`.

## Người phụ trách
Người đặt yêu cầu và duyệt: chủ dự án phía MISA. Dựng: Claude (chính, điều phối), Codex (vẽ cảnh và linh vật, mô hình GPU, tra cứu, soát), Antigravity (các hình bằng hạt), AMIS OneAI (linh vật mặc đồng phục).

## Môi trường
| Môi trường | Địa chỉ | Đặc điểm |
|---|---|---|
| Phát triển | http://127.0.0.1:8151 | Vite, sửa là thấy, chỉ mở trong máy |
| Bản chạy thử (Docker) | http://localhost:8150 | nginx, tệp tĩnh đã nén |
| Công khai | https://dau-an-misa-2026.vercel.app | Vercel, bản để trình lãnh đạo; chỉ đưa lên khi chủ dự án yêu cầu |

## Đối tượng sử dụng
Khách hàng, đối tác, báo chí và người MISA. Đọc trên máy tính lẫn điện thoại, không đăng nhập.

## Quy trình làm việc điển hình
Sửa chữ hoặc ảnh, xem ở 8151, chạy kiểm thử, đóng gói lại ở 8150, cập nhật memory bank.
