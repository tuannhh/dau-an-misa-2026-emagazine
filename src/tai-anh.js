// Ảnh là tệp riêng trong thư mục anh/, tải từng tấm khi sắp cuộn tới và chọn cỡ theo bề ngang thật trên màn hình.
// Riêng bản một tệp (__MOT_FILE__) vẫn nhúng base64 để chạy không cần mạng: lấy từ các gói goi-*.js.
import TEP from './media/tep.json'   // mã ảnh -> [gói, avif lớn, avif nhỏ, webp lớn, webp nhỏ]
const goi = __MOT_FILE__ ? import.meta.glob('./media/goi-*.js') : {}, nhung = {}
async function hoTroAvif() {
  try { const im = new Image(); im.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A='; await im.decode(); return im.width === 2 } catch { return false }
}
const dang = __MOT_FILE__ ? null : hoTroAvif().then(a => a ? 1 : 3), tietKiem = navigator.connection?.saveData, diem = () => Math.min(devicePixelRatio || 1, 2)
const manNho = () => innerWidth * diem() <= 1000 || !!tietKiem
// fetch giải mã base64 ngoài luồng chính nên không khựng khung hình; atob là đường dự phòng.
async function sangBlob(d) { try { return URL.createObjectURL(await (await fetch(d)).blob()) } catch { /* trình duyệt chặn fetch data: */ }
   const [h, b] = [d.slice(5, d.indexOf(';')), d.slice(d.indexOf(',') + 1)]; const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: h })) }
/** Đường dẫn của một ảnh, theo định dạng máy đọc được. nho: lấy bản 900px. */
export async function duongAnh(ma, nho = manNho()) {
  const t = TEP[ma]; if (!t) return
  if (__MOT_FILE__) return nhung[ma] ??= goi[`./media/goi-${t[0]}.js`]().then(m => sangBlob(m.default[ma]))
  return './anh/' + t[await dang + (nho ? 1 : 0)]
}
// Ảnh phủ kín khung nên phải tính cả chiều cao; ảnh ẩn (.an) là chất liệu cho cảnh 3D, lấy theo màn hình.
const duNho = im => { if (manNho()) return true; if (im.classList.contains('an')) return false; const w = im.clientWidth, h = im.clientHeight; if (!w) return false; return Math.max(w, h * im.getAttribute('width') / im.getAttribute('height')) * diem() <= 990 }
const ngu = t => new Promise(r => setTimeout(r, t))
/** Gắn hình vào thẻ. Mạng lỗi thì thử lại tối đa 5 lần. */
function gan(im, uuTien) {
  return im._tai ??= (async () => {
    const u = await duongAnh(im.dataset.anh, duNho(im)); if (!u) return
    if (im.tagName === 'VIDEO') { im.src = u; im.classList.add('xong'); return xemVideo.observe(im) }
    if (uuTien) im.fetchPriority = uuTien
    for (let lan = 0; lan < 6; lan++) { if (lan) await ngu(2000 * lan); const duoc = await new Promise(r => { im.onload = () => r(true); im.onerror = () => r(false); im.src = u }); if (duoc) { await im.decode?.().catch(() => {}); im.classList.add('xong'); im.style.backgroundImage = ''; return } }
    im._tai = null
  })()
}
// Video chỉ chạy khi đang trên màn hình, và đứng yên nếu người đọc chọn giảm chuyển động.
const xemVideo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: i }) => i && !matchMedia('(prefers-reduced-motion:reduce)').matches ? v.play().catch(() => {}) : v.pause()), { threshold: .3 })
/** Ảnh bìa tải ngay; ảnh khác tải khi còn cách màn hình khoảng 2 màn. ngang: hành lang đang ở dạng cuộn ngang. */
export function henTai(ngang) {
  const ds = [...document.querySelectorAll('[data-anh]')], cho = new Map()
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || (e.target.matches('.hanh') && !ngang.matches)) return; io.unobserve(e.target); cho.get(e.target).forEach(im => gan(im)) }), { rootMargin: '200% 0px' })
  const hen = (el, im) => { cho.has(el) ? cho.get(el).push(im) : cho.set(el, [im]); io.observe(el) }
  for (const im of ds) {
    if (TEP[im.dataset.anh]?.[0] === 'mo') { gan(im, 'high'); continue }
    // Ảnh trong khung bị cắt (cửa sổ mở chương, hành lang ngang, cảnh ghim) không tự báo được, phải theo dõi cả vùng chứa nó.
    const vung = im.closest('.mo-chuong,.chuyen'); hen(vung ?? im.closest('.khung') ?? im.parentElement, im)
    const hanh = im.closest('.hanh'); if (hanh) hen(hanh, im)
  }
  // Máy tính có mạng tốt: lúc rảnh tải nốt phần còn lại, mỗi lần 2 tấm, để cuộn nhanh không phải chờ. Điện thoại thì chỉ tải khi cần.
  const mang = navigator.connection?.effectiveType
  if (manNho() || matchMedia('(pointer:coarse)').matches || (mang && mang !== '4g')) return
  addEventListener('load', async () => { await ngu(3500); const con = ds.filter(im => !im._tai); for (let k = 0; k < 2; k++) (async () => { for (let im; (im = con.shift());) await gan(im, 'low') })() })
}
