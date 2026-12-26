import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'
import { BAI } from '../src/noi-dung/bai.js'; import { dungTrang } from '../src/trang/dung-trang.js'; import DS from '../cong-cu/danh-sach-media.mjs'; import { CHANG } from '../src/gl/chang.js'
const html = dungTrang()
test('đủ 26 dấu ấn, đúng thứ tự trên trang', () => { const a = [...html.matchAll(/data-dau="(\d+)"/g)].map(m => +m[1]); assert.deepEqual(a, Array.from({ length: 26 }, (_, i) => i + 1)) })
test('bốn chương phủ kín 1-26 không chồng nhau', () => { let k = 1; for (const c of BAI.chuong) { assert.equal(c.tu, k); k = c.den + 1 } assert.equal(k, 27) })
test('mọi ảnh trên trang đều có trong danh sách media', () => { const co = new Set(DS.map(m => m.ma)); for (const m of html.matchAll(/data-(?:anh|phong)="([^"]+)"/g)) assert.ok(co.has(m[1]), m[1]) })
test("mọi ảnh khai báo đều được dùng", () => assert.deepEqual(DS.map(m => m.ma).filter(ma => !html.includes(`data-anh="${ma}"`)), []))
test('mọi dấu ấn trừ 11 đều có nguồn https', () => { for (const [n, d] of Object.entries(BAI.dau)) { if (n === '11') continue; assert.ok(d.nguon.length, n); for (const g of d.nguon) assert.match(g.url, /^https:\/\//) } })
test('mọi chặng ánh sáng đều có kịch bản', () => { for (const m of html.matchAll(/data-chang="([^"]+)"/g)) assert.ok(CHANG[m[1]], m[1]) })
test('liên kết nội bộ đều có đích', () => { for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${m[1]}"`), m[1]) })
test('không còn chữ undefined', () => assert.ok(!/undefined|NaN/.test(html)))
test('mỗi ảnh có đủ 2 định dạng, 2 cỡ', () => { if (!fs.existsSync('src/media/tep.json')) return; const T = JSON.parse(fs.readFileSync('src/media/tep.json', 'utf8')); for (const m of DS) { assert.equal(T[m.ma]?.length, 5, m.ma); for (const f of T[m.ma].slice(1)) assert.ok(fs.existsSync(`src/media/cong/anh/${f}`), f) } })
test('bản đồ chương 1 có đủ Hoàng Sa, Trường Sa và 34 tỉnh, thành phố', async () => { const VN = (await import('../src/gl/viet-nam.js')).default; assert.equal(VN.tinh.length, 34); assert.ok(VN.hoangSa.length >= 10); assert.ok(VN.truongSa.length >= 20); assert.match(html, /Quần đảo<br>Hoàng Sa/); assert.match(html, /Quần đảo<br>Trường Sa/) })
