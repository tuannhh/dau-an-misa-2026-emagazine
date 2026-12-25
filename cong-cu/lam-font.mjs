// Cắt gọn phông (Latin + tiếng Việt) thành woff2 và xuất đường nét "26", "2027" cho WebGL.
// Chỉ cần chạy lại khi đổi phông. Lệnh: xem memory-bank/07.
import fs from 'node:fs'; import { createRequire } from 'node:module'
const can = createRequire((process.env.NODE_PATH ?? '.').replace(/\\/g, '/') + '/x.js'), subsetFont = can('subset-font'), op = can('opentype.js')
const opentype = op.default ?? op
let ky = ''; const them = (a, b) => { for (let i = a; i <= b; i++) ky += String.fromCodePoint(i) }
them(0x20, 0x7e); them(0xa0, 0xff); them(0x102, 0x103); them(0x110, 0x111); them(0x128, 0x129); them(0x168, 0x169); them(0x1a0, 0x1a1); them(0x1af, 0x1b0); them(0x1ea0, 0x1ef9)
ky += '–—‘’“”…•→←↑↓₫×'
// khoi: chữ công nghệ in hoa (Chakra Petch), viet: chữ viết tay vàng, i5..i8: chữ thân (Inter)
for (const [vao, ra] of [['khoi.ttf','khoi'],['viet.otf','viet'],['i500.ttf','i500'],['i600.ttf','i600'],['i700.ttf','i700'],['i800.ttf','i800']]) {
  const w = await subsetFont(fs.readFileSync(`media-goc/font/${vao}`), ky, { targetFormat: 'woff2' })
  fs.writeFileSync(`src/font/${ra}.woff2`, w); console.log(ra, (w.length/1024).toFixed(0) + 'KB')
}
const b = fs.readFileSync('media-goc/font/gHeavy.otf'); const f = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
const net = {}
for (const chu of ['26', '2027']) {
  const p = f.getPath(chu, 0, 0, 100, { letterSpacing: .01 }); const bb = p.getBoundingBox()
  net[chu] = { lenh: p.commands.map(c => [c.type, ...['x1','y1','x2','y2','x','y'].filter(k => k in c).map(k => +c[k].toFixed(2))]), hop: [bb.x1, bb.y1, bb.x2, bb.y2].map(v => +v.toFixed(2)) }
}
fs.writeFileSync('src/gl/duong-chu.js', '// Tự sinh bởi cong-cu/lam-font.mjs. Không sửa tay.\nexport default ' + JSON.stringify(net) + '\n'); console.log(net['26'].hop, net['26'].lenh.length)
