# Hợp đồng mô-đun: src/gl/gpu-b300.js  (Codex phụ trách)
E-magazine "26 dấu ấn năm 2026" của Tập đoàn MISA, mục 14 "MISA nhập siêu chip NVIDIA GPU B300 vào nhà máy AI". Khi cuộn, một mô-đun GPU 3D bung thành từng lớp.
Viết ES module, chỉ `import * as THREE from 'three'` (r188), dựng HOÀN TOÀN bằng hình học thủ tục + CanvasTexture tự vẽ, không tải file ngoài.
`export function taoGPU({ chatLuong = 'cao' | 'thap' } = {})` trả:
{ group: THREE.Group,             // tâm ở gốc, vừa trong hộp 6x6x6, mặt trên +Y khi chưa bung
  capNhat(bung, giay),            // bung 0..1: 0 = lắp kín, 1 = các lớp tách rời theo trục Y, so le thời điểm; giay = thời gian cho xung sáng
  neo: { tanNhiet, chipLet, boNho, bangMach, dauNoi },  // Object3D để gắn chú thích, đi theo lớp
  huy() }
Các lớp từ trên xuống, tham chiếu ảnh thật đính kèm (mô-đun GPU kiểu SXM, khối tản nhiệt kim loại vàng champagne vân kim cương/lưới mịn, NVIDIA khắc cạnh; bạn KHÔNG vẽ logo hay chữ NVIDIA): nắp/khối tản nhiệt champagne có vân lưới; tấm tiếp xúc nhiệt; gói chip gồm 2 die tính toán lớn cạnh nhau và 8 chồng bộ nhớ HBM (4 mỗi bên); đế gói; bảng mạch xanh đen rất nhiều linh kiện (tụ, cuộn cảm, VRM dày đặc bằng InstancedMesh), đường mạch phát sáng xanh có xung chạy; khung đỡ và các đầu nối mật độ cao ở mặt dưới.
Chất lượng: bevel (RoundedBox tự dựng hoặc ExtrudeGeometry bevel), MeshPhysicalMaterial/Standard hợp lý, đọc tốt với RoomEnvironment-like env map do trang chính cấp (scene.environment), nhấn emissive xanh #2d8bff và tím #7a5cff. Dưới 120 draw call, dưới 350k tam giác ('thap' dưới 120k). Trông như ảnh sản phẩm cao cấp, không như đồ chơi.
Kiểm chứng BẮT BUỘC: tạo thu/xem-gpu.html (importmap "three" -> ./vendor/three.module.js, tự làm env đơn giản bằng PMREMGenerator từ một scene đèn), tham số ?bung=0..1; chạy `python -m http.server 8792 --bind 127.0.0.1` ở gốc dự án, chụp bằng Chrome headless (--headless=new --use-angle=d3d11 --window-size=1200,900 --virtual-time-budget=5000 --screenshot=...) ở bung=0, 0.5, 1 vào thu/anh/gpu-*.png, MỞ ẢNH XEM, tự chê và nâng cấp ít nhất 2 vòng. Tắt server khi xong. Chỉ được tạo/sửa: src/gl/gpu-b300.js, thu/xem-gpu.html, thu/anh/gpu-*.
