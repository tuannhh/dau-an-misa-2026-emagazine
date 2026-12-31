# 06. Kiến trúc giao diện

## Cách tổ chức
| Tệp | Việc |
|---|---|
| `src/trang/dung-trang.js` | Dựng HTML lúc đóng gói. Danh sách `GHEP` giữ từ ghép không bị ngắt dòng |
| `src/giao-dien/trang.css` | Toàn bộ giao diện; chương 3 đổi biến màu sang ban ngày |
| `src/bia.js` | Tương tác ở bìa: rê, bấm, kéo, chạm, tự sáng lần lượt |
| `src/main.js` | Cuộn, thước 26 vạch, mục lục, hành lang ngang, phóng ảnh, đếm số, nối WebGL |
| `src/tai-anh.js` | Tải từng ảnh khi sắp cuộn tới, chọn định dạng và cỡ |
| `src/gl/chang.js` | **Kịch bản nền**: mỗi `data-chang` trên trang ứng với một hình, vị trí, độ đậm, màu |
| `src/gl/the-gioi.js` | Một canvas, 96.000 hạt (điện thoại 34.000) biến hình giữa các chặng; tự hạ chất lượng nếu máy chậm |
| `src/gl/hinh-vi-mach.js` | Chip AI và đường mạch, chương 1 |
| `src/gl/dau-ai.js`, `dau-ai.webp` | Đầu người và bộ não AI bằng hạt (mở chương 2), vòng quang quanh hình SaaS, AIaaS, AaaS |
| `src/gl/hinh-diem.js` | Mạng lưới, con đường |
| `src/gl/so26.js`, `manh-26.js` | Số 26 bằng kính, bên trong là 26 mảnh ứng với 26 dấu ấn; `manh-26.js` do `cong-cu/lam-manh-26.mjs` sinh ra |
| `src/gl/ban-do.js`, `viet-nam.js` | Bản đồ Việt Nam bằng ánh sáng ở mở chương 1; `viet-nam.js` do `cong-cu/lam-ban-do.mjs` sinh ra |
| `src/gl/mach-nen.js` | Nền mạch sống: tấm đường mạch vẽ sẵn, lặp liền mép, và hàm GLSL cho tín hiệu chạy |
| `src/gl/no-sang.js` | Vụ nổ sáng ở câu mở năm 2027 |
| `src/gl/duong-chu.js` | Nét chữ để hạt ghép thành 26 và 2027 |
| `src/gl/gpu-b300.js` | Mô hình GPU B300 bung lớp, mục 17. Nắp dựng theo ảnh thật `b300_gpu.jpg`: mặt bọt kim loại, khung vàng nhạt, logo NVIDIA nhỏ ở góc |

## Hệ thống chữ và khoảng cách
- Theo mẫu chủ dự án đưa (`media-goc/ve/mau/`). `Khoi` (Chakra Petch Bold): số, tên chương, câu lớn, in hoa nghiêng. `Viet` (MTD Attention Script): cụm đầu của tên chương, màu vàng. `Inter`: tiêu đề mục (in hoa, xanh ngọc) và thân bài.
- Lưới 12 cột. Khoảng cách chỉ dùng sáu nấc `--k1` đến `--k6`; cỡ chữ chỉ dùng `--c-lon`, `--c-tieu`, `--c-sapo`, `--c-than`, `--c-nho`. Không đặt số lẻ mới.
- Thứ bậc trong mọi mục: số và ngày trên một đường mạch, tiêu đề, câu dẫn, thân bài, nguồn.
- Khuôn: `k-doi` (ảnh 7 cột, chữ 5 cột, thêm `dao` để đổi bên), `k-lon` (đầu bài ngang, ảnh hết bề ngang, thân bài hai cột), `k-hanh` (hành lang). `hang()` xếp nhiều ảnh cao bằng nhau.

## Bìa
- Bố cục theo mẫu: sân khấu xanh (ảnh `san-khau` vẽ trong shader nền), số 26 kính đứng trên bục, bốn tấm sáng hai bên mang tên bốn chương, cụm chữ "Dấu ấn Hành trình Agentic AI" (`cum-chu`, cắt từ mẫu) dưới bục.
- `xepBia()` trong `the-gioi.js` tính cỡ và chỗ đứng, trả về CSS qua biến `--bia-day`, `--don`, `--skx`, `--sky`, `--skw`, `--skh`, `--chan-bia`. Chữ, linh vật và tên chương đều bám vào các biến này; đừng đặt số px riêng.
- Người và linh vật khai báo ở `LINH_VAT` (`dung-trang.js`) theo đơn vị của số 26. Cuối danh sách có cờ `san`: đứng trên sàn thì không nghiêng theo cụm số.
- Cảnh mở chương là ảnh ngang phủ kín màn: trên màn dọc chỉ còn thấy khoảng 1/4 bề ngang. Vì vậy trên màn dọc ảnh chỉ cao 62% màn, phần dưới tan vào màu nền của khung, để thấy được khoảng 40-50% bề ngang. Thay ảnh thì chọn lại chỗ cắt (`#chuong-2`, `#chuong-3`, `#chuong-4` trong `trang.css`), rồi chụp ở 390x844 để chắc không mất mặt nhân vật.
- Vẽ lại một linh vật: đính kèm hình cũ và ảnh áo mẫu, yêu cầu giữ nguyên dáng, chỉ đổi trang phục, nền magenta phẳng; lưu vào `media-goc/ve/tho/<mã>.png`, chạy `python cong-cu/tach-nen.py <mã>`. Hình phát sáng (`mo-saas`, `mo-aiaas`) vẽ trên nền đen, tách bằng `tach-nen-den.py`; hình có người thật (`mo-aaas`) vẽ trên nền magenta, vì nền đen làm tóc và quần áo tối bị trong suốt.
- Rê lên một mảnh: ảnh thật hiện ra, thẻ dấu ấn đứng trên mảnh. Bấm: tới bài. Kéo: xoay. Rê vào linh vật hoặc tên chương: sáng các mảnh của chương đó. Để yên: các mảnh lần lượt sáng. Cuộn: vỡ thành 26 mảnh.
- Điện thoại: chạm mảnh để xem thẻ, chạm thẻ để đọc.
- Chữ HTML `.bia-khoi` hiện ngay từ đầu và nhường chỗ khi có lớp `co-gl`.

## Bố cục theo màn hình
| Màn | Luật CSS | Cách xếp |
|---|---|---|
| Dọc | `max-aspect-ratio:85/100` | Bìa: bốn chương thành lưới 2x2 ở chân; kết: chữ ba dòng |
| Hẹp dưới 1000px | `max-width:999px` | Một cột |
| Điện thoại xoay ngang | `max-height:520px` và không phải màn dọc | Ảnh một bên, chữ một bên; ảnh không cao quá `--cao-anh` |
| Vuông hoặc thấp | 1000 đến 1199px, hoặc cao dưới 820px | Chú thích số liệu GPU chuyển xuống dưới mô hình |

Ngưỡng 0,85 dùng chung với biến `dung` trong `the-gioi.js`; đổi một bên thì đổi cả hai.
Sau khi sửa bố cục, chụp thử ở 360x640, 390x844, 667x375, 844x390, 932x430, 768x1024, 1024x768, 1366x768, 1920x1080.

## Mở chương 1 và câu mở năm 2027
- Chương có `banDo` trong `bai.js` thì mở ra bản đồ thay cho ảnh. Hai chặng `c1`, `c1b`; `tia` bật đường truyền từ Hà Nội; `xr`, `vua` giữ cho Trường Sa luôn nằm trọn trong màn hình. Cụm Trường Sa được kéo lại gần đất liền và thu nhỏ một chút (`keoGan` trong `lam-ban-do.mjs`) theo yêu cầu chủ dự án; đây là bản đồ cách điệu.
- Bản đồ phải luôn có và ghi tên quần đảo Hoàng Sa, Trường Sa; `npm test` kiểm điều này. Dữ liệu gốc Natural Earth không gắn hai quần đảo vào Việt Nam nên tọa độ đảo khai báo riêng trong `lam-ban-do.mjs`.
- Kết năm 2027 (`.ket-cuoi`): số 2027, ba lời hứa và đội ngũ AI Agent nằm gọn trong một màn hình.
- Câu mở năm 2027: hai dòng trên máy tính, ba dòng trên điện thoại. Cuộn tới thì nổ, rê thì chữ nhô lên, bấm thì nổ lại.

## Nền mạch sống
- Vẽ ngay trong shader nền, không thêm lượt vẽ. Khoảng một phần bảy số đường luôn hiện và có tín hiệu chạy; phần còn lại chỉ sáng lên quanh con trỏ hoặc khi vòng sóng (bấm chuột) đi qua. Cuộn nhanh thì tín hiệu chạy nhanh theo.
- Độ rõ theo chặng: khóa `mach` trong `chang.js` (mặc định 1, điện thoại nhân 0,6). Bìa không có mạch (`mach: 0`, `sk: 1`).
- Giữ nền dịu ở giữa màn hình: người dùng từng góp ý nền lộn xộn, nên không cho mọi đường mạch cùng hiện.

## Khuôn mẫu lặp lại
- **Khung digital**: `khung()` tạo khung vát góc, nẹp sáng, mở ra từ góc khi vào màn hình, bấm để phóng to.
- **Số đóng dấu**: `.so`, chữ ký thị giác của số báo.
- **Mở chương**: cảnh ghim, hình hạt và tên chương, rồi khung nở thành toàn cảnh.
- **Nền khi đọc**: sau phần chữ tắt hẳn hạt (`mo: 0`). Hình rõ chỉ dành cho bìa, mở chương và cảnh ghim. Chặng có `cuon: 1` thì hình trôi theo trang; có `neo: [bộ chọn, 0..1]` thì hình bám theo phần tử đó.

## Các phần của trang
Bìa, mở đầu, chương 1 (1 đến 14; 7 đến 14 là hành lang ngang trên máy tính), chương 2 (15 đến 19), chương 3 (20 đến 22, nền sáng), chương 4 (23 đến 26), kết.

Icon trình duyệt: `src/icon/misa-*.png`, cắt phần chữ MISA của logo (bỏ khẩu hiệu vì ở 16px không đọc được).

## Trường hợp dự phòng
Không WebGL: lớp `khong-gl`, nền chuyển màu. Tắt JavaScript: vẫn đọc đủ chữ. `prefers-reduced-motion`: bỏ chuyển động. Bàn phím: mũi tên trái, phải để sang dấu ấn; Esc đóng hộp thoại.
