# Hợp đồng mô-đun: src/gl/hinh-diem.js  (Antigravity phụ trách)
E-magazine "26 dấu ấn năm 2026" của Tập đoàn MISA. Nền là MỘT đám điểm sáng GPU (30k-110k điểm) biến hình theo từng chương khi cuộn trang. Bạn viết các hàm sinh toạ độ điểm. Ánh sáng, shader, camera do bên khác làm.
Yêu cầu chung cho mỗi hàm `ten(n, rng = Math.random)`:
- JavaScript ES module THUẦN, không import gì. Trả `{ viTri: Float32Array(n*3), sac: Float32Array(n) }`. `sac` 0..1: 0 = điểm nền mờ, 0.5 = xanh, 1 = điểm nhấn sáng nhất. Đúng n điểm, không NaN.
- Vật thể nằm gọn trong hình cầu bán kính ~5 quanh gốc, mặt chính hướng +Z, trục Y lên trên. Camera ở z=14, fov 40. Nhìn từ camera đó phải NHẬN RA NGAY vật thể, nét sắc, mật độ có chủ đích (viền đậm, mặt thưa), có chiều sâu Z thật, không phẳng.
- Dưới 60ms cho n=110000. Không vẽ bản đồ, không quốc kỳ, không chữ.
Các hàm cần export:
1. `trongDong` : mặt trống đồng Đông Sơn: ngôi sao 14 cánh giữa, các vành đồng tâm có hoa văn răng cưa, vòng tròn tiếp tuyến, vành chim Lạc bay ngược chiều kim đồng hồ (18 con, dáng rõ: mỏ dài, đuôi dài, cánh), gờ nổi theo Z. Đây là hình quan trọng nhất, phải đẹp và chính xác.
2. `phanMem` : chồng 5 tấm cửa sổ phần mềm bán trong suốt xếp lớp theo chiều sâu, nhìn chéo, có thanh tiêu đề và các dòng/cột dữ liệu.
3. `boNao` : bộ não AI nhìn nghiêng 3/4, nếp cuộn rõ, một nửa là nếp cuộn hữu cơ, nửa kia là đường mạch vuông góc.
4. `bayAgent` : 1 lõi sáng ở giữa, 26 cụm tác nhân nhỏ trên 3 quỹ đạo nghiêng, có tia nối về lõi.
5. `phoCho` : dãy phố chợ Việt Nam: 7-9 nhà ống cao thấp, mái hiên/bạt che sọc, biển hiệu trống, cổng chợ vòm ở giữa, người gánh hàng cách điệu, mặt đường có đường phối cảnh chạy về phía camera.
6. `dongHo` : mặt đồng hồ 24 vạch dạng vòng, có vòng xoáy điểm chảy quanh (24/7).
7. `mangLuoi` : khối cầu 100 nút sáng, cung nối nút cong lên khỏi mặt cầu, các điểm rải trên cung.
8. `conDuong` : con đường ánh sáng chạy từ sát camera ra đường chân trời, hai bên có cột mốc (26 cột), mặt trời bán nguyệt mọc ở cuối đường.
Ngoài ra export `const HINH = { trongDong, phanMem, boNao, bayAgent, phoCho, dongHo, mangLuoi, conDuong }`.
CÁCH LÀM: chỉ dùng công cụ đọc/ghi file, KHÔNG chạy lệnh nào (không có quyền). Suy luận toạ độ thật cẩn thận trong đầu, tự rà NaN, chia hết n điểm, tỉ lệ phân bổ điểm. Người điều phối sẽ chạy thử, chụp hình và gửi nhận xét để bạn sửa.
Chỉ được tạo/sửa: src/gl/hinh-diem.js
