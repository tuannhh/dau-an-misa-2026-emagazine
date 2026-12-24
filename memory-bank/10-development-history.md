# 10. Lịch sử phát triển

### 1. Dựng e-magazine lần đầu (23 và 24/12/2026)
**Yêu cầu:** biến bộ ảnh 26 dấu ấn thành e-magazine hoành tráng, có 3D; tự tìm thông tin viết bài; Codex và Antigravity cùng làm; chạy Docker trước.
**Đã làm:** tra cứu và đối chiếu nguồn cho 25/26 mục; nền WebGL một canvas biến hình theo chặng; mô hình GPU bung lớp; hành lang ngang; bản đọc offline một tệp.
**Why:** một đám hạt đi xuyên suốt số báo giữ đồng nhất concept và nhẹ hơn nhiều cảnh 3D rời.

### 2. Nhúng base64 và nén ảnh (24/12/2026)
**Yêu cầu:** chủ dự án muốn ảnh, video nhúng base64, có cơ chế nén để tải nhanh.
**Đã làm:** nén AVIF/WebP hai cỡ, chia gói theo chương, giải mã ngoài luồng chính.
**Why:** base64 nặng hơn tệp gốc khoảng một phần ba, nên phải nén mạnh, chia gói và gzip để bù.

### 3. Bỏ trống đồng, dùng vi mạch AI (24/12/2026)
**Yêu cầu:** chủ dự án thấy nền lộn xộn, muốn bớt trống đồng, thay bằng vi mạch, AI.
**Đã làm:** `hinh-vi-mach.js` thay hình trống đồng (đã xóa khỏi `hinh-diem.js`); Codex vẽ lại cảnh mở chương 1; hạt sau phần chữ ở mọi chương giảm mạnh, điện thoại tắt hẳn.
**Why:** hình nhiều chi tiết nằm sau chữ làm khó đọc; vi mạch đúng chủ đề Agentic AI hơn.
**Tài liệu kèm theo:** 06.

### 4. Soát chéo trước bàn giao (24/12/2026)
**Yêu cầu:** Codex và Antigravity soát độc lập, Claude kiểm chứng rồi sửa.
**Đã làm:** sửa 19/20 điểm Codex nêu (giữ "lần thứ 10" ở mục 6 vì phông nền trong ảnh ghi rõ), gồm mốc nhận nhiệm vụ quốc gia (cuối 2025, không phải đầu 2026), ngày công bố B300 và AVA, số liệu xấp xỉ, tải lại gói ảnh khi mạng lỗi, mục lục cuộn được bằng chuột, bố cục màn thấp, khôi phục WebGL. Theo Antigravity: tách rõ các mục ở hành lang, đẩy hình khỏi tên chương, bỏ vạch góc khi ảnh tràn màn.
**Why:** hai bên soát hai mặt khác nhau; số liệu sai mốc là rủi ro lớn nhất của một ấn phẩm công bố.
**Tài liệu kèm theo:** 06, 09.

### 5. Tạo kho git (24/12/2026)
**Yêu cầu:** chủ dự án muốn lưu bản hiện tại bằng git trên máy, chưa đẩy lên GitHub.
**Đã làm:** dữ liệu git đặt ở `D:\_git`; không đưa vào kho: `node_modules`, `src/media`, nhật ký, ảnh chụp thử và ảnh 8.2.
**Why:** Google Drive chèn `desktop.ini` làm hỏng `.git` trong vùng đồng bộ; ảnh 8.2 có thông tin của doanh nghiệp khác.
**Tài liệu kèm theo:** 02, 07.

### 6. Làm lại chữ, bố cục và bìa (24/12/2026)
**Yêu cầu:** chủ dự án thấy ngắt chữ, bố cục còn lộn xộn; cần phân cấp chính phụ, khoảng trống cân đối; thêm logo NVIDIA lên hình GPU B300; bìa và cụm "Dấu ấn MISA 26 (MISA trong năm 2026)" phải ấn tượng và nhiều tương tác hơn.
**Đã làm:** lưới 12 cột, sáu nấc khoảng cách, tiêu đề chỉ xuống dòng giữa cụm, thêm câu dẫn cho 26 mục (chia lại chữ cũ, không thêm dữ kiện); số 26 ghép từ 26 mảnh chứa ảnh thật; logo NVIDIA trên nắp tản nhiệt kèm ghi chú nhãn hiệu; tắt hạt sau phần chữ. Codex soát mã, Antigravity soát hình.
**Why:** 26 mảnh ứng với 26 dấu ấn nên bìa vừa là hình chính vừa là mục lục, tương tác có nghĩa chứ không chỉ trang trí.
**Tài liệu kèm theo:** 05, 06, 07, 09.
