// Chỉ chạy khi địa chỉ không khớp tệp nào trong dist/. Tệp có thật do Cloudflare trả thẳng, không qua đây.
// Cần vì _headers áp cả cho lỗi 404: thiếu tệp ở anh/ hay assets/ đúng lúc đang cập nhật thì trình duyệt sẽ nhớ lỗi đó một năm.
const TRANG = '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Không tìm thấy trang</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;text-align:center;background:#03145e;color:#fff;font:600 20px/1.5 system-ui,sans-serif"><p style="margin:0">Không tìm thấy trang này.</p><a href="/" style="color:#8fe9ff">Mở 26 dấu ấn MISA 2026</a></body></html>'
export default {
  fetch: () => new Response(TRANG, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'self'" } }),
}
