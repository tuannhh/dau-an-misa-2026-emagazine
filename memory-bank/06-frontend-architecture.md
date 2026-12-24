# 06. Kiến trúc giao diện

## Cách tổ chức
| Tệp | Việc |
|---|---|
| `src/trang/dung-trang.js` | Dựng HTML lúc đóng gói. Danh sách `GHEP` giữ từ ghép không bị ngắt dòng |
| `src/giao-dien/trang.css` | Toàn bộ giao diện; chương 3 đổi biến màu sang ban ngày |
| `src/bia.js` | Tương tác ở bìa: rê, bấm, kéo, chạm, tự sáng lần lượt |
| `src/main.js` | Cuộn, thước 26 vạch, mục lục, hành lang ngang, phóng ảnh, đếm số, nối WebGL |
| `src/tai-anh.js` | Tải gói base64 |
| `src/gl/chang.js` | **Kịch bản nền**: mỗi `data-chang` trên trang ứng với một hình, vị trí, độ đậm, màu |
| `src/gl/the-gioi.js` | Một canvas, 96.000 hạt (điện thoại 34.000) biến hình giữa các chặng; tự hạ chất lượng nếu máy chậm |
| `src/gl/hinh-vi-mach.js` | Chip AI và đường mạch, chương 1 |
| `src/gl/hinh-diem.js` | Phần mềm, bộ não, bầy agent, phố chợ, đồng hồ, mạng lưới, con đường |
| `src/gl/so26.js`, `manh-26.js` | Cụm "DẤU ẤN MISA 26": 26 mảnh, mỗi mảnh một dấu ấn; `manh-26.js` do `cong-cu/lam-manh-26.mjs` sinh ra |
| `src/gl/duong-chu.js` | Nét chữ để hạt ghép thành 26 và 2027 |
| `src/gl/gpu-b300.js` | Mô hình GPU bung lớp, mục 14; logo NVIDIA vẽ từ đường nét gốc lên nắp tản nhiệt |

## Hệ thống chữ và khoảng cách
- Lưới 12 cột. Khoảng cách chỉ dùng sáu nấc `--k1` đến `--k6`; cỡ chữ chỉ dùng `--c-lon`, `--c-tieu`, `--c-sapo`, `--c-than`, `--c-nho`. Không đặt số lẻ mới.
- Thứ bậc trong mọi mục: số và ngày trên một đường mạch, tiêu đề, câu dẫn, thân bài, nguồn.
- Khuôn: `k-doi` (ảnh 7 cột, chữ 5 cột, thêm `dao` để đổi bên), `k-lon` (đầu bài ngang, ảnh hết bề ngang, thân bài hai cột), `k-hanh` (hành lang). `hang()` xếp nhiều ảnh cao bằng nhau.

## Bìa
- Rê chuột lên một mảnh: ảnh thật hiện màu, thẻ tên dấu ấn hiện bên cạnh. Bấm: gợn sóng rồi tới bài. Kéo: xoay cả cụm. Rê vào linh vật hoặc tên chương: sáng các mảnh của chương đó. Để yên: các mảnh lần lượt sáng 1 đến 26. Cuộn: vỡ thành 26 mảnh.
- Điện thoại: chạm mảnh để xem thẻ, chạm thẻ để đọc, vuốt ngang để xoay.
- Chữ HTML `.bia-khoi` hiện ngay từ đầu và nhường chỗ khi có lớp `co-gl`, nên máy yếu không thấy khoảng trống.

## Khuôn mẫu lặp lại
- **Khung digital**: `khung()` tạo khung vát góc, nẹp sáng, mở ra từ góc khi vào màn hình, bấm để phóng to.
- **Số đóng dấu**: `.so`, chữ ký thị giác của số báo.
- **Mở chương**: cảnh ghim, hình hạt và tên chương, rồi khung nở thành toàn cảnh.
- **Nền khi đọc**: sau phần chữ tắt hẳn hạt (`mo: 0`). Hình rõ chỉ dành cho bìa, mở chương và cảnh ghim. Chặng có `cuon: 1` thì hình trôi theo trang; có `neo: [bộ chọn, 0..1]` thì hình bám theo phần tử đó.

## Các phần của trang
Bìa, mở đầu, chương 1 (1 đến 11; 5 đến 11 là hành lang ngang trên máy tính), chương 2 (12 đến 16), chương 3 (17 đến 22, nền sáng), chương 4 (23 đến 26), kết.

## Trường hợp dự phòng
Không WebGL: lớp `khong-gl`, nền chuyển màu. Tắt JavaScript: vẫn đọc đủ chữ. `prefers-reduced-motion`: bỏ chuyển động. Bàn phím: mũi tên trái, phải để sang dấu ấn; Esc đóng hộp thoại.
