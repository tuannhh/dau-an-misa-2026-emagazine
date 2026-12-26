# 04. Tham chiếu đường dẫn

Không có API nghiệp vụ. nginx phục vụ bốn nhóm đường dẫn (`nginx/default.conf`):

| Đường dẫn | Trả về | Bộ nhớ đệm |
|---|---|---|
| `GET /` | Trang e-magazine | `no-cache` |
| `GET /assets/*`, `GET /anh/*` | JS, CSS, phông; ảnh AVIF/WebP (tên có mã băm) | 1 năm, immutable |
| `GET /tai-ve/dau-an-misa-2026.html` | Bản một tệp, đọc không cần mạng, luôn tải về | `no-cache` |
| `GET /healthz` | `ok`, cho Docker kiểm tra sống | không |

Đường dẫn khác trả 404. Neo trong trang: `#chuong-1..4`, `#dau-01..26`, `#ket`.
