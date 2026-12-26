# 02. Công nghệ và kiến trúc

## Kiến trúc tổng thể
```
media-goc/ (ảnh gốc) ──nen-media.mjs──► src/media/cong/anh/* + tep.json, meta.json ─┐
src/noi-dung/bai.js ──dung-trang.js──► HTML đầy đủ chữ (dựng lúc đóng gói) ───────┼─► Vite ─► nginx
src/gl/*, src/main.js, src/giao-dien/trang.css ─────────────────────────────────┘
```
Trang tĩnh hoàn toàn. Không có backend, cơ sở dữ liệu hay dịch vụ ngoài lúc chạy.

## Thành phần
| Thành phần | Phiên bản | Việc |
|---|---|---|
| Vite | 8.4.5 | Đóng gói; chế độ `motfile` ra một tệp HTML |
| three.js | 0.188.0 | Nền 3D, hạt, số 26, GPU |
| GSAP (ScrollTrigger, SplitText) | 3.15.1 | Chuyển động theo cuộn, chữ |
| Lenis | 1.3.32 | Cuộn mượt trên máy tính |
| sharp | 0.35.6 | Nén AVIF/WebP lúc đóng gói |
| nginx-unprivileged | stable-alpine | Phục vụ tệp |

## Vì sao chọn?
- Nội dung cố định nên trang tĩnh nhanh nhất, ít rủi ro nhất.
- Chữ nằm sẵn trong HTML: đọc được khi tắt JavaScript hoặc WebGL, máy tìm kiếm đọc được.
- Ảnh và phông là tệp riêng, tải từng tấm khi sắp cuộn tới (chủ dự án đồng ý bỏ base64 ngày 26/12/2026 vì tải lâu). Chỉ bản một tệp ở `/tai-ve/` còn nhúng base64 để mở không cần mạng.

## Lưu trữ
Ảnh gốc ở `media-goc/`. `src/media/` là sản phẩm sinh ra, không sửa tay. Kho git ở `D:\_git\dau-an-misa-2026-emagazine.git` (ngoài vùng Google Drive), nhánh `main`.
