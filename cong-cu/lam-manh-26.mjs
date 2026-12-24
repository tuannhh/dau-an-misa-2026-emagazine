// Cắt số "26" thành đúng 26 mảnh pha lê (13 mảnh mỗi chữ số, đánh số dọc theo nét viết) và tách chữ "DẤU ẤN MISA" thành từng khối.
// Chỉ chạy lại khi đổi phông hoặc đổi chữ. Cần opentype.js và polygon-clipping (cài tạm, xem memory-bank/07):
//   NODE_PATH=<thư mục cài tạm>/node_modules node cong-cu/lam-manh-26.mjs
import fs from 'node:fs'; import { createRequire } from 'node:module'
const can = createRequire((process.env.NODE_PATH ?? '.').replace(/\\/g, '/') + '/x.js')
const op = can('opentype.js'), pcM = can('polygon-clipping'), pc = pcM.default ?? pcM
const b = fs.readFileSync('media-goc/font/days.otf'), f = op.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
const RONG = 8.8, KHE = .05
let hat = 26; const rnd = () => (hat = (Math.imul(hat, 1664525) + 1013904223) >>> 0) / 4294967296
function vong(p, n = 16) { const ra = []; let v = [], x = 0, y = 0
  for (const c of p.commands) { if (c.type === 'M') { v = [[c.x, -c.y]]; ra.push(v) } else if (c.type === 'L') v.push([c.x, -c.y])
    else if (c.type === 'C') for (let i = 1; i <= n; i++) { const t = i / n, s = 1 - t; v.push([s*s*s*x + 3*s*s*t*c.x1 + 3*s*t*t*c.x2 + t*t*t*c.x, -(s*s*s*y + 3*s*s*t*c.y1 + 3*s*t*t*c.y2 + t*t*t*c.y)]) }
    else if (c.type === 'Q') for (let i = 1; i <= n; i++) { const t = i / n, s = 1 - t; v.push([s*s*x + 2*s*t*c.x1 + t*t*c.x, -(s*s*y + 2*s*t*c.y1 + t*t*c.y)]) }
    if (c.x !== undefined) { x = c.x; y = c.y } }
  return ra.filter(v => v.length > 3) }
const trong = (p, d) => { let c = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > p[1]) !== (d[j][1] > p[1]) && p[0] < (d[j][0] - d[i][0]) * (p[1] - d[i][1]) / (d[j][1] - d[i][1]) + d[i][0]) c = !c; return c }
const dt = d => { let s = 0; for (let i = 0, j = d.length - 1; i < d.length; j = i++) s += (d[j][0] * d[i][1] - d[i][0] * d[j][1]) / 2; return Math.abs(s) }
// Viền ngoài và lỗ theo quan hệ chứa nhau (phông vẽ chồng nét nên hợp lại trước).
const khoi = p => { const v = vong(p), ng = v.filter(a => !v.some(o => o !== a && dt(o) > dt(a) && trong(a[0], o))); return pc.union(...ng.map(n => [[n, ...v.filter(a => a !== n && !ng.includes(a) && trong(a[0], n))]])) }
const kep = (d, a, b2, c) => { const r = []; for (let i = 0; i < d.length; i++) { const p = d[i], q = d[(i + 1) % d.length], u = a*p[0] + b2*p[1] - c, w = a*q[0] + b2*q[1] - c; if (u <= 0) r.push(p); if ((u < 0 && w > 0) || (u > 0 && w < 0)) { const t = u / (u - w); r.push([p[0] + (q[0]-p[0])*t, p[1] + (q[1]-p[1])*t]) } } return r }
const hopCua = mp => { const h = [1e9, 1e9, -1e9, -1e9]; for (const pl of mp) for (const [x, y] of pl[0]) { h[0] = Math.min(h[0], x); h[1] = Math.min(h[1], y); h[2] = Math.max(h[2], x); h[3] = Math.max(h[3], y) } return h }
const doi = (mp, k, dx, dy) => mp.map(pl => pl.map(v => v.map(([x, y]) => [x*k + dx, y*k + dy])))
// Khép kín vòng của polygon-clipping lặp lại điểm đầu; bỏ điểm trùng và điểm quá sát để đùn khối không lỗi.
const gon = v => { const r = []; for (const p of v) if (!r.length || Math.hypot(p[0] - r.at(-1)[0], p[1] - r.at(-1)[1]) > .012) r.push(p); while (r.length > 3 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) <= .012) r.pop(); return r }

// ---- Số 26
const so = ['2', '6'].map((c, i) => khoi(f.getPath(c, i ? f.getAdvanceWidth('2', 100) + 3 : 0, 0, 100)))
const hAll = hopCua(so.flat()), k = RONG / (hAll[2] - hAll[0]), dx = -(hAll[0] + hAll[2]) / 2 * k, dy = -(hAll[1] + hAll[3]) / 2 * k
const so2 = so.map(s => doi(s, k, dx, dy)), cao = (hAll[3] - hAll[1]) * k
const dau = [[-9, 1.2], [9, 1.4]]   // nơi đặt bút của số 2 và số 6
const manh = []
so2.forEach((mp, s) => { const h = hopCua(mp), diem = []; const o = p => mp.some(pl => trong(p, pl[0]) && !pl.slice(1).some(v => trong(p, v)))
  for (let x = h[0]; x < h[2]; x += .05) for (let y = h[1]; y < h[3]; y += .05) if (o([x, y])) diem.push([x, y])
  let tot = null
  for (let lan = 0; lan < 160; lan++) { let g = Array.from({ length: 13 }, () => [...diem[rnd() * diem.length | 0]])
    for (let v = 0; v < 14; v++) { const t = g.map(() => [0, 0, 0]); for (const p of diem) { let m = 0, d = 1e9; for (let i = 0; i < 13; i++) { const q = (p[0]-g[i][0])**2 + (p[1]-g[i][1])**2; if (q < d) { d = q; m = i } } t[m][0] += p[0]; t[m][1] += p[1]; t[m][2]++ } g = g.map((q, i) => t[i][2] ? [t[i][0]/t[i][2], t[i][1]/t[i][2]] : q) }
    const o2 = g.map((a, i) => { let d = [[-20,-20],[20,-20],[20,20],[-20,20]]; g.forEach((q, j) => { if (i === j) return; const nx = q[0]-a[0], ny = q[1]-a[1], l = Math.hypot(nx, ny); d = kep(d, nx/l, ny/l, (nx/l)*(a[0]+q[0])/2 + (ny/l)*(a[1]+q[1])/2 - KHE/2) }); return pc.intersection(mp, [d]) })
    const dts = o2.map(m => m.reduce((q, pl) => q + dt(pl[0]) - pl.slice(1).reduce((a, v) => a + dt(v), 0), 0)); const diemXau = o2.reduce((q, m) => q + (m.length - 1) * 3 + m.reduce((a, pl) => a + pl.length - 1, 0) * 2, 0) + Math.max(...dts) / Math.min(...dts)
    if (!tot || diemXau < tot.x) tot = { x: diemXau, o2, g, dts } }
  // Đánh số dọc nét: từ nơi đặt bút, luôn sang mảnh kề gần nhất
  const con = tot.g.map((_, i) => i), thu = []; let nay = dau[s]; while (con.length) { con.sort((a, b3) => Math.hypot(tot.g[a][0]-nay[0], (tot.g[a][1]-nay[1])*(thu.length ? 1 : 3)) - Math.hypot(tot.g[b3][0]-nay[0], (tot.g[b3][1]-nay[1])*(thu.length ? 1 : 3))); const i = con.shift(); thu.push(i); nay = tot.g[i] }
  console.log('số', s ? 6 : 2, 'điểm xấu', tot.x.toFixed(2), 'mảnh', tot.o2.map(m => m.length).join(''))
  for (const i of thu) manh.push({ t: tot.g[i], d: tot.o2[i] }) })
// ---- Dòng chữ, cùng bề ngang với số 26
const DONG = 'DẤU ẤN MISA'; let x0 = 0; const tho = []; for (const c of DONG) { if (c === ' ') { x0 += 30; continue } tho.push(khoi(f.getPath(c, x0, 0, 100))); x0 += f.getAdvanceWidth(c, 100) + 3 }
const hc = hopCua(tho.flat()), kc = RONG / (hc[2] - hc[0]), hM = hopCua(tho.at(-4)); const chu = tho.map(m => { const d = doi(m, kc, -(hc[0] + hc[2]) / 2 * kc, 0), h = hopCua(d); return { t: [(h[0]+h[2])/2, hM[3]*kc/2], d } })
const tron = o => ({ t: o.t.map(v => +v.toFixed(3)), d: o.d.map(pl => pl.map(v => gon(v).map(p => p.map(q => +q.toFixed(3))))) })
const ra = { rong: RONG, cao: +cao.toFixed(3), hoa: +(hM[3]*kc).toFixed(3), tren: +(hc[3]*kc).toFixed(3), manh: manh.map(tron), chu: chu.map(tron) }
fs.writeFileSync('src/gl/manh-26.js', '// Tự sinh bởi cong-cu/lam-manh-26.mjs. Không sửa tay.\nexport default ' + JSON.stringify(ra) + '\n')
console.log('cao số', ra.cao, 'cao chữ hoa', ra.hoa, 'kể cả dấu', ra.tren, (JSON.stringify(ra).length/1024).toFixed(0) + 'KB')
// Ảnh xem thử
const W = 1200, q = (mp) => mp.map(pl => pl.map(v => 'M' + v.map(([x, y]) => `${(x*110+W/2).toFixed(1)} ${(420-y*110).toFixed(1)}`).join('L') + 'Z').join('')).join('')
if (process.env.XEM) fs.writeFileSync(process.env.XEM, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="760"><rect width="100%" height="100%" fill="#020a2c"/>${ra.manh.map((m, i) => `<path fill-rule="evenodd" fill="hsl(${200+i*4} 80% ${45+i%3*10}%)" d="${q(m.d)}"/><text x="${m.t[0]*110+W/2}" y="${420-m.t[1]*110}" fill="#fff" font-size="22">${i+1}</text>`).join('')}<g transform="translate(0 -290)" fill="#fff" fill-rule="evenodd">${ra.chu.map(m => `<path d="${q(m.d)}"/>`).join('')}</g></svg>`)
