// Đóng gói trang vào dist/ cho Cloudflare Workers: nén ảnh, chạy kiểm thử, dựng bản web và bản một tệp.
// Chạy được trên máy dựng của Cloudflare (Linux) và trên máy cá nhân: npm run build:cloudflare
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'
const chay = (lenh, env = {}) => { console.log('\n> ' + lenh); execSync(lenh, { stdio: 'inherit', env: { ...process.env, ...env } }) }
// Ảnh nén lần trước mang mã băm khác, để lại thì bị đưa lên thừa. Ảnh gốc ở media-goc/ không đụng tới.
fs.rmSync('src/media/cong', { recursive: true, force: true })
chay('node cong-cu/nen-media.mjs', { CHAT_CHE: '1' })
chay('npm test'); chay('npx vite build'); chay('npx vite build --mode motfile')
fs.mkdirSync('dist/tai-ve', { recursive: true }); fs.copyFileSync('dist-mot-file/index.html', 'dist/tai-ve/dau-an-misa-2026.html')
for (const t of ['_headers', '.assetsignore']) fs.copyFileSync(path.join('cloudflare', t), path.join('dist', t))
// Giới hạn của Cloudflare: 25 MiB mỗi tệp.
let so = 0, tong = 0; for (const t of fs.readdirSync('dist', { recursive: true, withFileTypes: true })) { if (!t.isFile()) continue; const n = fs.statSync(path.join(t.parentPath, t.name)).size; if (n > 25 * 1048576) throw Error(`${t.name} vượt 25 MiB`); so++; tong += n }
console.log(`\nXong: ${so} tệp, ${(tong / 1e6).toFixed(1)} MB trong dist/`)
