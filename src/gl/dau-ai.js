// Đầu người AI cho cảnh mở chương 2: lấy mẫu hạt từ bản xám nhỏ của hình vẽ (cong-cu/tach-nen-den.py), nhúng thẳng vào mã.
import ANH from './dau-ai.webp'
let mau = null
export async function napDauAI() {
  const im = new Image(); im.src = ANH; await im.decode(); const w = im.width, h = im.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0)
  const d = c.getImageData(0, 0, w, h).data, luy = new Float32Array(w * h); let tong = 0; for (let i = 0; i < luy.length; i++) { const v = Math.max(0, d[i * 4] - 34) / 221; luy[i] = tong += Math.pow(v, 1.25) }
  mau = { w, h, d, luy, tong }
}
export function dauAI(n) {
  if (!mau) return null
  const { w, h, d, luy, tong } = mau, viTri = new Float32Array(n * 3), sac = new Float32Array(n), k = 6.6 / h
  for (let i = 0; i < n; i++) { const v = Math.random() * tong; let a = 0, b = luy.length - 1; while (a < b) { const m = a + b >> 1; luy[m] < v ? a = m + 1 : b = m }
    const x = a % w + Math.random(), y = (a / w | 0) + Math.random(), u = (x / w - .36) / .36, t = (y / h - .4) / .46, r = 1 - u * u - t * t   // khối đầu phồng về phía trước nên xoay nhẹ là thấy nổi
    viTri[i * 3] = (x - w * .46) * k; viTri[i * 3 + 1] = (h / 2 - y) * k; viTri[i * 3 + 2] = (r > 0 ? Math.sqrt(r) * 1.5 : 0) + (Math.random() - .5) * .06; sac[i] = .3 + .7 * d[a * 4] / 255 }
  return { viTri, sac }
}
/** Quầng hạt thưa quanh hình minh họa ba chặng SaaS, AIaaS, AaaS. */
export function quang(n) {
  const viTri = new Float32Array(n * 3), sac = new Float32Array(n)
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = i % 3, r = [3.15, 3.55, 4.1][v] + (Math.random() + Math.random() - 1) * (v === 2 ? .5 : .05); viTri[i * 3] = Math.cos(a) * r; viTri[i * 3 + 1] = Math.sin(a) * r * .98; viTri[i * 3 + 2] = -.6 + (Math.random() - .5) * .3; sac[i] = v === 2 ? Math.random() * .3 : (Math.sin(a * (v + 2)) > .2 ? .35 + Math.random() * .4 : .05) }
  return { viTri, sac }
}
