// Ghép 26 ảnh thành một tấm 6x5 ô cho các mảnh pha lê ở bìa. Chạy lại khi đổi ảnh: docker compose exec dev node cong-cu/ghep-tam-bia.mjs
import sharp from 'sharp'
const W = 400, H = 267, a = 'media-goc/anh/', v = 'media-goc/ve/'
// [tệp, tâm ngang, tâm dọc, độ phóng] - tâm tính theo tỉ lệ 0..1
const DS = [[a+'1.jpg', .5, .72, 1.5], [a+'2.jpg', .45, .72, 1.5], [a+'sv_nhom.jpg', .5, .45, 1.5], [a+'4.3.jpg', .5, .5, 1.3], [a+'5.jpg', .5, .6, 1.4], [a+'6c.jpg', .5, .62, 1.6], [a+'7.jpg', .55, .6, 1.5], [a+'8c.jpg', .5, .6, 1.4], [a+'9c.jpg', .5, .6, 1.4], [a+'sk_nhan.jpg', .5, .55, 1.4], [v+'il11.png', .5, .5, 1.1], [v+'tho/canh2.png', .72, .55, 1.6], [v+'il13.png', .25, .65, 1.7],
  [a+'b300_gpu.jpg', .72, .5, 1.3], [a+'ms_nhom.jpg', .5, .6, 1.5], [a+'nvidiac.jpg', .7, .35, 1.6], [v+'mc-banhang.png', .5, .25, 1.15], [a+'robot.jpg', .46, .45, 1.1], [a+'4.2.jpg', .5, .5, 1.1], [a+'20.jpg', .5, .7, 1.5], [v+'il21.png', .5, .45, 1.2], [a+'22.jpg', .5, .55, 1.4], [a+'23.jpg', .5, .6, 1.5], [a+'24.jpg', .5, .55, 1.4], [a+'25.jpg', .5, .6, 1.6], [a+'26.3.jpg', .5, .55, 1.4]]
const o = await Promise.all(DS.map(async ([t, cx, cy, z], i) => { const nap = await sharp(t).rotate().flatten({ background: '#0b57d0' }).toBuffer(), { width: w, height: h } = await sharp(nap).metadata()
  let rw = Math.min(w, h * W / H) / z, rh = rw * H / W; const left = Math.round(Math.max(0, Math.min(w - rw, cx * w - rw / 2))), top = Math.round(Math.max(0, Math.min(h - rh, cy * h - rh / 2)))
  return { input: await sharp(nap).extract({ left, top, width: Math.floor(rw), height: Math.floor(rh) }).resize(W, H).toBuffer(), left: i % 6 * W, top: (i / 6 | 0) * H } }))
await sharp({ create: { width: W * 6, height: H * 5, channels: 3, background: '#0b57d0' } }).composite(o).jpeg({ quality: 90 }).toFile(a + 'bia-tam.jpg'); console.log('xong', DS.length)
