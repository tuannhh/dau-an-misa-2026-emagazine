# 06. Kiến trúc giao diện

## Cách tổ chức
| Tệp | Việc |
|---|---|
| `src/trang/dung-trang.js` | Dựng HTML lúc đóng gói. Danh sách `GHEP` giữ từ ghép không bị ngắt dòng |
| `src/giao-dien/trang.css` | Toàn bộ giao diện; chương 3 đổi biến màu sang ban ngày |
| `src/main.js` | Cuộn, thước 26 vạch, mục lục, hành lang ngang, phóng ảnh, đếm số, nối WebGL |
| `src/tai-anh.js` | Tải gói base64 |
| `src/gl/chang.js` | **Kịch bản nền**: mỗi `data-chang` trên trang ứng với một hình, vị trí, độ đậm, màu |
| `src/gl/the-gioi.js` | Một canvas, 96.000 hạt (điện thoại 34.000) biến hình giữa các chặng; tự hạ chất lượng nếu máy chậm |
| `src/gl/hinh-vi-mach.js` | Chip AI và đường mạch, chương 1 |
| `src/gl/hinh-diem.js` | Phần mềm, bộ não, bầy agent, phố chợ, đồng hồ, mạng lưới, con đường |
| `src/gl/so26.js`, `duong-chu.js` | Số 26 pha lê và chữ bằng hạt |
| `src/gl/gpu-b300.js` | Mô hình GPU bung lớp, mục 14 |

## Khuôn mẫu lặp lại
- **Khung digital**: `khung()` tạo khung vát góc, nẹp sáng, mở ra từ góc khi vào màn hình, bấm để phóng to.
- **Số đóng dấu**: `.so`, chữ ký thị giác của số báo.
- **Mở chương**: cảnh ghim, hình hạt và tên chương, rồi khung nở thành toàn cảnh.
- **Nền khi đọc**: hạt sau phần chữ phải rất mờ (`mo` ≤ 0,05) và lệch ra mép; điện thoại tắt hẳn. Chặng có `cuon: 1` (chỉ màn dọc) thì hình trôi theo trang để không nằm sau chữ. Hình rõ chỉ dành cho cảnh mở chương và cảnh ghim.

## Các phần của trang
Bìa, mở đầu, chương 1 (1 đến 11; 5 đến 11 là hành lang ngang trên máy tính), chương 2 (12 đến 16), chương 3 (17 đến 22, nền sáng), chương 4 (23 đến 26), kết.

## Trường hợp dự phòng
Không WebGL: lớp `khong-gl`, nền chuyển màu. Tắt JavaScript: vẫn đọc đủ chữ. `prefers-reduced-motion`: bỏ chuyển động. Bàn phím: mũi tên trái, phải để sang dấu ấn; Esc đóng hộp thoại.
