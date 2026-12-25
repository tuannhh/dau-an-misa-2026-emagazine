// Sinh src/gl/viet-nam.js: đường biên Việt Nam (gồm Phú Quốc, Côn Đảo và các đảo ven bờ), quần đảo Hoàng Sa, Trường Sa và 34 tỉnh, thành phố.
// Chạy: node cong-cu/lam-ban-do.mjs <đường dẫn countries-10m.json của gói world-atlas (Natural Earth, giấy phép ISC)>
import fs from 'node:fs'
const t = JSON.parse(fs.readFileSync(process.argv[2])), g = t.objects.countries.geometries.find(k => k.properties.name === 'Vietnam')
const { scale: s, translate: r } = t.transform
const cung = i => { let x = 0, y = 0; const p = t.arcs[i < 0 ? ~i : i].map(([a, b]) => [(x += a) * s[0] + r[0], (y += b) * s[1] + r[1]]); return i < 0 ? p.reverse() : p }
const K = .47, L0 = 108.7, V0 = 15.55, C = Math.cos(16 * Math.PI / 180)   // đơn vị cảnh 3D cho mỗi độ, tâm hình
const chieu = ([l, v]) => [+((l - L0) * C * K).toFixed(3), +((v - V0) * K).toFixed(3)]
// Rút gọn đường Douglas-Peucker
const gon = (p, e) => { if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const h = d < 1e-6 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / d; if (h > m) { m = h; k = i } } return m > e ? [...gon(p.slice(0, k + 1), e).slice(0, -1), ...gon(p.slice(k), e)] : [a, b] }
const vung = g.arcs.map(p => { const v = p[0].flatMap((i, k) => cung(i).slice(k ? 1 : 0)).map(chieu); const n = v.length >> 1; return [...gon(v.slice(0, n + 1), .004).slice(0, -1), ...gon(v.slice(n), .004)] })
const HOANG_SA = [[112.333, 16.833], [112.733, 16.667], [112.27, 16.98], [112.31, 16.96], [112.33, 16.94], [111.608, 16.535], [111.587, 16.505], [111.508, 16.447], [111.70, 16.45], [111.74, 16.465], [111.2, 15.783], [112.52, 16.05], [111.5, 17.1]]
const TRUONG_SA = [[114.33, 11.43], [114.355, 11.455], [114.30, 11.39], [114.28, 11.05], [115.02, 11.08], [114.42, 10.67], [115.8, 10.73], [114.59, 10.41], [114.48, 10.375], [114.366, 10.376], [114.37, 10.18], [113.85, 10.06], [114.33, 9.886], [114.56, 9.9], [114.25, 9.77], [114.37, 9.78], [113.69, 8.97], [114.655, 8.855], [113.98, 8.81], [114.18, 8.71], [111.92, 8.644], [112.35, 8.93], [112.23, 8.86], [111.67, 8.67], [113.3, 8.18], [112.92, 7.89]]
// Trung tâm hành chính của 34 tỉnh, thành phố từ 1/7/2025; Hà Nội đứng đầu
const TINH = [[105.85, 21.03], [106.26, 22.67], [106.76, 21.85], [103.46, 22.39], [103.02, 21.39], [103.91, 21.33], [105.21, 21.82], [104.87, 21.70], [105.84, 21.59], [105.40, 21.32], [106.20, 21.27], [107.08, 20.95], [106.68, 20.86], [106.06, 20.65], [105.97, 20.25], [105.78, 19.81], [105.69, 18.67], [105.90, 18.34], [106.62, 17.47], [107.58, 16.46], [108.21, 16.06], [108.80, 15.12], [109.22, 13.77], [108.04, 12.67], [109.19, 12.24], [108.44, 11.94], [106.70, 10.78], [106.82, 10.95], [106.41, 10.54], [106.36, 10.36], [105.97, 10.25], [105.78, 10.03], [105.08, 10.01], [105.15, 9.18]]
// Bản đồ cách điệu: kéo cụm Trường Sa lại gần đất liền và thu nhỏ một chút (vẫn ở phía đông nam) để cả nước nằm gọn một khung hình
const keoGan = ds => { const cx = ds.reduce((a, p) => a + p[0], 0) / ds.length, cy = ds.reduce((a, p) => a + p[1], 0) / ds.length; return ds.map(([x, y]) => [+(1.56 + (x - cx) * .74).toFixed(3), +(-2.3 + (y - cy) * .74).toFixed(3)]) }
const ra = { vung, hoangSa: HOANG_SA.map(chieu), truongSa: keoGan(TRUONG_SA.map(chieu)), tinh: TINH.map(chieu) }
if (TINH.length !== 34) throw new Error('Phải đủ 34 tỉnh, thành phố')
fs.writeFileSync('src/gl/viet-nam.js', '// Sinh bởi cong-cu/lam-ban-do.mjs, không sửa tay.\nexport default ' + JSON.stringify(ra) + '\n')
console.log(vung.length, 'vùng,', vung.reduce((a, v) => a + v.length, 0), 'điểm')
