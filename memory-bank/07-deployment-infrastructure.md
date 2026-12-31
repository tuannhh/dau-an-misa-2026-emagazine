# 07. Triển khai và hạ tầng

## Biến môi trường
Không có biến bí mật. `CHAT_CHE=1` chỉ dùng trong Dockerfile để dừng đóng gói khi thiếu ảnh.

## Chạy bản Docker (cổng 8150)
```
docker compose up -d --build web
```
Các tầng: thư viện, nén ảnh (khoảng 100 giây, chỉ chạy lại khi ảnh hoặc `package.json` đổi), đóng gói (kiểm thử, hai lần build, gzip), nginx. Lần sau chỉ sửa chữ hoặc mã thì mất khoảng 10 giây.

## Sửa trực tiếp (cổng 8151)
```
docker compose --profile dev up -d dev
```
Lần đầu tự nén ảnh vào volume `media`. Đổi ảnh thì chạy `docker compose exec dev npm run media` (có bộ nhớ đệm nên chỉ nén ảnh mới).

Khi đổi ảnh, tệp cũ trong volume được ghi đè, không bị xóa.

## Kiểm thử
`npm test` (chạy tự động khi đóng gói). Kiểm bằng trình duyệt thật: `node thu/kiem.mjs <kịch bản>` với `bia`, `biadt`, `tuongtac`, `tocdo`, `dtdd`, `motfile`, `khonggl`, `itcd`, `webp`. Đặt `GOC=http://localhost:8151/` để kiểm bản dev. Đo tốc độ tải khi mạng có hạn: `node thu/tai.mjs <url> <mt|dt> <Mbps>`. Chụp nhanh: `node thu/chup.mjs 8151 <tiền tố ảnh> 844x390m "0,#dau-12+1.2"` (chữ `m` là giả lập điện thoại; số sau `+` là số màn hình cuộn thêm).

## Làm lại hình ở bìa
- Vẽ nhân vật mới: `python cong-cu/ve-codex.py <mã>`, tách nền `python cong-cu/tach-nen.py <mã>` (nền hồng) hoặc `tach-nen-den.py` (nền đen), khai báo ở `cong-cu/danh-sach-media.mjs`. Cụm chữ bìa: `cong-cu/tach-cum-chu.py`.
- Đổi ảnh trong 26 mảnh: `node cong-cu/ghep-tam-bia.mjs` rồi nén lại ảnh.
- Đổi cách cắt mảnh hoặc chữ: `cong-cu/lam-manh-26.mjs`, cần `opentype.js` và `polygon-clipping` (không nằm trong `package.json` vì chỉ dùng khi sinh lại).

## Triển khai lên môi trường thật
Chưa có. Ảnh Docker chạy được ở bất kỳ máy chủ nào; đặt HTTPS ở lớp phía trước.

## Việc còn treo
- Chưa có tên miền riêng. Địa chỉ công khai nằm ở `DIA_CHI` trong `src/noi-dung/bai.js`: đổi tên miền thì sửa ở đó rồi đóng gói lại, nút chia sẻ và thẻ og đổi theo.
- Cổng 8150 mở ra mạng nội bộ của máy. Muốn chỉ dùng trong máy thì đổi thành `127.0.0.1:8150:8080`.
- GitHub: https://github.com/tuannhh/dau-an-misa-2026-emagazine (riêng tư), có cả ảnh gốc và bộ 12 ảnh Facebook ở `bo-anh-facebook/`. `D:\_git` không được Drive sao lưu nên nhớ đẩy sau khi commit.
- Chưa thử trên điện thoại thật và Safari.
- Các điểm nội dung chờ xác nhận: xem bảng ở 05.

## Vercel (công khai trên internet)
- Địa chỉ: https://dau-an-misa-2026.vercel.app, dự án `dau-an-misa-2026`, gói Hobby. Deploy bằng CLI, không nối với GitHub.
- Chỉ đưa lên bản đã đóng gói lấy từ container `web`, không đưa mã nguồn. `vercel.json` lặp lại các header của `nginx/`; sửa một bên thì sửa cả bên kia.
- Deploy lại (Git Bash), sau khi đã `docker compose up -d --build web`:
```
S=<thư mục trống tên dau-an-misa-2026, ngoài dự án>
MSYS_NO_PATHCONV=1 docker compose exec -T web tar -C /usr/share/nginx/html --exclude='*.gz' --exclude=50x.html -cf - . | tar -C "$S" -xf -
cp vercel.json "$S/"; cd "$S"; printf '.env*\n.gitignore\n' > .vercelignore
vercel link --yes --project dau-an-misa-2026; rm -f .env.local
ls index.html assets && vercel deploy --prod --yes
```
- Thiếu `MSYS_NO_PATHCONV=1` thì Git Bash đổi sai đường dẫn, `tar` không chép gì và Vercel nhận trang trống. `vercel link` tự tạo `.env.local` chứa mã truy cập, phải xóa.
- Kiểm sau khi deploy: `GOC=https://dau-an-misa-2026.vercel.app/ node thu/kiem.mjs bia` (và `biadt`, `tuongtac`, `tocdo`).

## Cloudflare Workers (chỉ có ở nhánh `cloudflare`)
Dùng Static Assets: Cloudflare trả tệp thẳng từ biên, yêu cầu tệp tĩnh không tính vào hạn mức Workers. `cloudflare/worker.js` chỉ chạy khi không có tệp khớp, trả lỗi 404 kèm `no-store` (vì `_headers` áp cả cho lỗi 404, trình duyệt sẽ nhớ lỗi một năm).
- `wrangler.jsonc`: tên Worker `dau-an-misa-2026`, thư mục đưa lên `dist/`.
- `cloudflare/_headers`: tiêu đề bảo mật và bộ nhớ đệm, lặp lại `nginx/` và `vercel.json`; sửa một nơi thì sửa cả ba.
- `cong-cu/dong-goi-cloudflare.mjs`: nén ảnh, kiểm thử, dựng bản web và bản một tệp, không cần Docker.

**Cách 1, nối GitHub (nên dùng):** Cloudflare > Workers & Pages > Create > Import a repository, chọn kho này, nhánh `cloudflare`.
- Build command: `npm run build:cloudflare`. Deploy command: `npx wrangler deploy`.
- Build variable `DIA_CHI`: địa chỉ công khai của trang trên Cloudflare, có `https://` và dấu `/` ở cuối. Bỏ trống thì thẻ og và nút chia sẻ vẫn trỏ về bản Vercel.
- Cần Node từ 22.19 (`NODE_VERSION`).

**Cách 2, đưa lên từ máy:** `npm ci`, `npx wrangler login`, rồi `npm run deploy:cloudflare`. Xem thử trước ở http://localhost:8152: `npm run build:cloudflare` rồi `npm run xem:cloudflare`.

Lưu ý: `workerd` không chạy trên Alpine nên Dockerfile của nhánh này dùng `node:24-bookworm-slim`. Cloudflare bỏ đuôi `.html` trên địa chỉ (chuyển hướng 307), nên tên bản tải về ghi rõ trong `_headers`.
