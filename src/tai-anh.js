// Tải các gói ảnh base64 theo chương, đổi sang Blob URL rồi gắn vào thẻ <img data-anh>.
const kho = __MOT_FILE__ ? import.meta.glob('./media/goi-*-avif-lon.js') : import.meta.glob('./media/goi-*.js')
const url = {}, dangTai = {}
async function hoTroAvif() {
  if (__MOT_FILE__) return true
  try { const im = new Image(); im.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A='; await im.decode(); return im.width === 2 } catch { return false }
}
const nho = innerWidth * Math.min(devicePixelRatio || 1, 2) <= 1000 || navigator.connection?.saveData
const dang = hoTroAvif().then(a => a ? 'avif' : 'webp')
// fetch giải mã base64 ngoài luồng chính nên không khựng khung hình; atob là đường dự phòng.
async function sangBlob(d) { try { return URL.createObjectURL(await (await fetch(d)).blob()) } catch { /* trình duyệt chặn fetch data: */ }
   const [h, b] = [d.slice(5, d.indexOf(';')), d.slice(d.indexOf(',') + 1)]; const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: h })) }
export function taiGoi(goi) {
  return dangTai[goi] ??= dang.then(async d => {
    const f = kho[`./media/goi-${goi}-${d}-${nho && !__MOT_FILE__ ? 'nho' : 'lon'}.js`]; if (!f) return
    let v; try { v = (await f()).default } catch (e) { delete dangTai[goi]; throw e }
    for (const [ma, uri] of Object.entries(v)) { url[ma] = await sangBlob(uri)
      document.querySelectorAll(`[data-anh="${CSS.escape(ma)}"]`).forEach(im => { im.src = url[ma]; if (im.tagName === 'VIDEO') { im.classList.add('xong'); return xemVideo.observe(im) } im.decode?.().catch(() => {}).then(() => { im.classList.add('xong'); im.style.backgroundImage = '' }) }) }
    return v
  })
}
export const duongAnh = ma => url[ma]
// Video chỉ chạy khi đang trên màn hình, và đứng yên nếu người đọc chọn giảm chuyển động.
const xemVideo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: i }) => i && !matchMedia('(prefers-reduced-motion:reduce)').matches ? v.play().catch(() => {}) : v.pause()), { threshold: .3 })
/** Mỗi vùng tải gói của mình khi còn cách màn hình 2 lần chiều cao; sau đó tải dần phần còn lại lúc rảnh. */
export function henTai(ban) {
  // Chỉ thôi theo dõi khi tải xong; mạng lỗi thì thử lại tối đa 5 lần.
  const nap = (el, lan = 0) => Promise.all(el._goi.map(taiGoi)).then(() => io.unobserve(el), () => lan < 5 && setTimeout(nap, 2000 * (lan + 1), el, lan + 1))
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) nap(e.target) }), { rootMargin: '200% 0px' })
  for (const [chon, goi] of ban) { const el = document.querySelector(chon); if (el) { el._goi = goi; io.observe(el) } }
}
