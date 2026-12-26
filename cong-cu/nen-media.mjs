// NÉN ẢNH. Đọc media-goc/, nén AVIF và WebP ở 2 cỡ, ghi vào src/media/:
//   cong/anh/<mã>-<băm>.<dạng>  tệp ảnh rời cho trang web; tep.json là danh sách tên tệp
//   goi-<chương>.js             gói base64, chỉ dùng để dựng bản một tệp chạy không cần mạng
import fs from 'node:fs/promises'; import { existsSync } from 'node:fs'; import path from 'node:path'; import os from 'node:os'
import { createHash } from 'node:crypto'; import sharp from 'sharp'; import DS from './danh-sach-media.mjs'
const GOC = 'media-goc', RA = 'src/media', DO_CL = { avif: 52, webp: 74 }
const CO = { lon: m => m.rong, nho: m => Math.min(m.rong, 900) }
const thieu = DS.filter(m => !existsSync(path.join(GOC, m.tep)))
if (thieu.length) { console.warn('CẢNH BÁO thiếu tệp:', thieu.map(m => m.tep).join(', ')); if (process.env.CHAT_CHE === '1') process.exit(1) }
// Chỉ ghi đè, không xóa gì: gói thừa của lần trước không được trang nào gọi tới nên vô hại; bản Docker luôn nén vào thư mục mới.
await fs.mkdir(RA, { recursive: true })
await fs.mkdir(`${RA}/cong/anh`, { recursive: true })
const goi = {}, meta = {}, dsTep = {}; let goc = 0
const CHO = { 'avif-lon': 1, 'avif-nho': 2, 'webp-lon': 3, 'webp-nho': 4 }
async function lam(m) {
  const tep = path.join(GOC, m.tep); const duoi = path.extname(m.tep).toLowerCase(); goc += (await fs.stat(tep)).size
  // Tên tệp mang mã băm của nội dung nên lưu bộ nhớ đệm vĩnh viễn được; hai cỡ giống nhau thì chung một tệp.
  const ghi = [], dat = (dang, co, uri) => {
    const b = Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64'), ten = `${m.ma}-${createHash('sha1').update(b).digest('hex').slice(0, 8)}.${/^data:\w+\/(\w+)/.exec(uri)[1]}`
    ;(dsTep[m.ma] ??= [m.goi])[CHO[`${dang}-${co}`]] = ten; ghi.push(fs.writeFile(`${RA}/cong/anh/${ten}`, b)); if (dang === 'avif' && co === 'lon') (goi[m.goi] ??= {})[m.ma] = uri }
  if (['.mp4', '.webm'].includes(duoi)) {   // video: nén sẵn bằng cong-cu/nen-video.sh, ở đây chỉ nhúng
    const b = await fs.readFile(tep); if (b.length > 4e6) throw Error(`${m.tep} nặng ${(b.length/1e6).toFixed(1)}MB, hãy nén dưới 4MB`)
    for (const d of ['avif', 'webp']) for (const c of ['lon', 'nho']) dat(d, c, `data:video/${duoi.slice(1)};base64,${b.toString('base64')}`)
    meta[m.ma] = { goi: m.goi, video: true, w: m.w ?? 16, h: m.h ?? 9 }; await Promise.all(ghi); return
  }
  // Ảnh không đổi thì lấy lại bản đã nén lần trước (chỉ có khi chạy máy dựng thử, bản Docker luôn nén mới)
  const dem = path.join(RA, '.dem', createHash('sha1').update(await fs.readFile(tep)).update(JSON.stringify([m, DO_CL, 'v1'])).digest('hex') + '.json')
  try { const c = JSON.parse(await fs.readFile(dem, 'utf8')); meta[m.ma] = { ...c.meta, goi: m.goi }; for (const [d, co, uri] of c.ds) dat(d, co, uri); await Promise.all(ghi); return } catch {}
  const ds = [], dat2 = (d, co, uri) => { ds.push([d, co, uri]); dat(d, co, uri) }
  const nap = await sharp(tep).rotate().toBuffer(); const i0 = await sharp(nap).metadata()
  let s = sharp(nap), W = i0.width, H = i0.height
  if (m.cat) { const [x, y, x2, y2] = m.cat; const o = { left: Math.round(x*W), top: Math.round(y*H), width: Math.round((x2-x)*W), height: Math.round((y2-y)*H) }; s = s.extract(o); W = o.width; H = o.height }
  const chuan = await s.toBuffer()
  const mo = await sharp(chuan).resize(20).webp({ quality: 30, alphaQuality: 30 }).toBuffer()
  meta[m.ma] = { goi: m.goi, w: W, h: H, ...(i0.hasAlpha ? {} : { mo: `data:image/webp;base64,${mo.toString('base64')}` }) }
  await Promise.all(Object.entries(CO).flatMap(([co, f]) => ['avif', 'webp'].map(async dang => {
    const r = sharp(chuan).resize({ width: f(m), withoutEnlargement: true })
    const b = dang === 'avif' ? await r.avif({ quality: m.khongMat ? 80 : DO_CL.avif, effort: 4 }).toBuffer() : await r.webp({ quality: m.khongMat ? 92 : DO_CL.webp, effort: 5, smartSubsample: true }).toBuffer()
    dat2(dang, co, `data:image/${dang};base64,${b.toString('base64')}`)
  })))
  await Promise.all(ghi); await fs.mkdir(path.dirname(dem), { recursive: true }); await fs.writeFile(dem, JSON.stringify({ meta: meta[m.ma], ds }))
}
const hang = DS.filter(m => !thieu.includes(m)); const t0 = Date.now()
sharp.concurrency(1)
await Promise.all(Array.from({ length: Math.max(2, Math.min(8, os.availableParallelism() - 2)) }, async () => { for (let m; (m = hang.shift());) await lam(m) }))
for (const [ten, v] of Object.entries(goi)) { const t = 'export default ' + JSON.stringify(v); await fs.writeFile(`${RA}/goi-${ten}.js`, t); console.log(ten.padEnd(14), Object.keys(v).length, 'tệp', (t.length / 1e6).toFixed(2) + 'MB') }
await fs.writeFile(`${RA}/tep.json`, JSON.stringify(dsTep)); await fs.writeFile(`${RA}/meta.json`, JSON.stringify(meta))
console.log(`Ảnh gốc ${(goc/1e6).toFixed(0)}MB, xong sau ${((Date.now()-t0)/1000).toFixed(0)}s`)
