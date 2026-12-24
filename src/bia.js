// Tương tác ở bìa: rê chuột lên số 26 để mở từng dấu ấn, bấm để đọc, kéo để xoay,
// rê vào linh vật hoặc tên chương để thấy chương đó chiếm những mảnh nào.
import gsap from 'gsap'
import { taiGoi, duongAnh } from './tai-anh.js'
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
const COT = 6, HANG = 5   // lưới ảnh trong bia-tam.jpg

/** gl: api của the-gioi.js; den: hàm cuộn tới một mục theo id */
export async function taoBia(gl, { giam, nhe, den }) {
  const b = gl.bia, dinh = $('.bia-dinh'), the = $('.bia-the'), oAnh = $('i', the), oSo = $('b', the), oTen = $('em', the)
  const dau = $$('[data-dau]').sort((x, y) => x.dataset.dau - y.dataset.dau)
  const ten = dau.map(d => [...$('h3', d).querySelectorAll('.cum')].map(k => k.textContent).join(' ')), tenId = dau.map(d => d.id)
  let nay = -1, khoang = 0, cuoiCung = performance.now(), tuDong = -1, gio = null, coAnh = false, henDi = 0
  const oBia = () => scrollY < innerHeight * .35

  function hienThe(i) {
    if (i < 0) { the.classList.remove('co'); return }
    the.href = '#' + tenId[i]; oSo.textContent = String(i + 1).padStart(2, '0'); oTen.textContent = ten[i]
    if (coAnh) oAnh.style.backgroundPosition = `${i % COT / (COT - 1) * 100}% ${(i / COT | 0) / (HANG - 1) * 100}%`
    the.classList.add('co'); if (innerWidth < 1000) return
    // Thẻ đứng ngoài cụm chữ, cùng bên với chữ số đang chọn
    const w = the.offsetWidth, h = the.offsetHeight, nua = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bia-rong')) / 2
    const x = Math.max(20, Math.min(innerWidth - w - 20, i < 13 ? innerWidth / 2 - nua - w - 14 : innerWidth / 2 + nua + 14)), y = Math.max(84, innerHeight - h - 150)   // đứng thấp để không che mặt linh vật
    the.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
  }
  function chon(i) { if (khoang) return; const moi = i !== nay || tuDong >= 0; tuDong = -1; if (moi) { nay = i; b.chon(i); hienThe(i) } dinh.classList.toggle('tro', i >= 0) }

  // ---- Chuột và chạm
  const boKeo = () => { gio = null; dinh.classList.remove('keo'); b.tha() }
  const huyDi = () => clearTimeout(henDi); addEventListener('wheel', huyDi, { passive: true }); addEventListener('keydown', huyDi); addEventListener('blur', () => gio && boKeo())
  dinh.addEventListener('pointermove', e => {
    const cham = e.pointerType === 'touch'
    if (gio && (e.pointerId !== gio.id || !e.buttons)) { if (e.pointerId === gio.id) boKeo(); else return }   // thả chuột ngoài cửa sổ, hoặc ngón tay thứ hai
    if (gio) {
      const dx = e.clientX - gio.x, dy = e.clientY - gio.y; gio.di += Math.abs(dx) + Math.abs(dy); gio.x = e.clientX; gio.y = e.clientY
      if (gio.di > 8) { dinh.classList.add('keo'); if (!cham) chon(-1); b.xoay(dx * .005, cham ? 0 : dy * .003, true) }
      return
    }
    if (cham) return
    cuoiCung = performance.now(); chon(e.target.closest('a') || !oBia() ? -1 : b.tia(e.clientX, e.clientY).i)
  })
  dinh.addEventListener('pointerdown', e => { cuoiCung = performance.now(); huyDi(); if (!gio && !e.button && !e.target.closest('a')) gio = { id: e.pointerId, x: e.clientX, y: e.clientY, di: 0 } })
  const tha = e => {
    if (!gio || e.pointerId !== gio.id) return
    const { di } = gio; boKeo(); if (di > 8 || e.type === 'pointercancel' || !oBia()) return
    const t = b.tia(e.clientX, e.clientY); b.song(t.x, t.y); if (t.i < 0) return chon(-1)
    if (e.pointerType === 'touch') return chon(t.i)   // chạm lần đầu để xem, chạm vào thẻ để đọc
    henDi = setTimeout(() => den(tenId[t.i]), giam ? 0 : 420)
  }
  addEventListener('pointerup', tha); addEventListener('pointercancel', tha)
  dinh.addEventListener('pointerleave', e => e.pointerType !== 'touch' && chon(-1))   // ngón tay nhấc lên cũng phát pointerleave
  addEventListener('scroll', () => { if (!oBia() && (nay >= 0 || khoang)) { sang(0); chon(-1) } }, { passive: true })

  // ---- Linh vật và tên chương
  const nhomChuong = $$('[data-khoang]', dinh)
  function sang(k) {
    if (k === khoang) return
    khoang = k; nay = -1; tuDong = -1; hienThe(-1); nhomChuong.forEach(a => a.classList.toggle('sang', a.dataset.khoang === String(k)))
    const a = k && $(`.bia-chuong [data-khoang="${k}"]`); a ? b.sangKhoang(+a.dataset.tu, +a.dataset.den) : b.sangKhoang(0)
  }
  nhomChuong.forEach(a => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; cuoiCung = performance.now(); sang(+a.dataset.khoang)
      if (!giam && a.classList.contains('lv')) gsap.fromTo(a.firstElementChild, { y: 0 }, { y: -20, duration: .24, yoyo: true, repeat: 1, ease: 'power2.out' }) })
    a.addEventListener('pointerleave', () => { cuoiCung = performance.now(); sang(0) })
    a.addEventListener('focus', () => a.matches(':focus-visible') && sang(+a.dataset.khoang)); a.addEventListener('blur', () => sang(0))
  })
  // Linh vật dịch theo chuột, xa gần khác nhau
  if (!giam && !nhe) {
    const dich = (s, truc) => gsap.quickTo(s, truc, { duration: .9, ease: 'power3' })
    const lop = [['.m1', 34], ['.m2', 16], ['.m3', 18], ['.m4', 40]].map(([s, k]) => [dich(s, 'x'), dich(s, 'y'), k])
    addEventListener('pointermove', e => { if (scrollY > innerHeight) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; for (const [fx, fy, k] of lop) { fx(-x * k); fy(-y * k * .6) } }, { passive: true })
  }

  // ---- Khi không ai chạm vào, các mảnh lần lượt tự sáng theo thứ tự 1 đến 26
  if (!giam) setInterval(() => {
    if (document.hidden || gio || khoang || !coAnh || !oBia() || performance.now() - cuoiCung < 3200 || (nay >= 0 && tuDong < 0)) return
    tuDong = (tuDong + 1) % 26; nay = tuDong; b.chon(tuDong)
  }, 1100)

  b.mo(); document.documentElement.classList.add('co-gl'); await taiGoi('mo'); const u = duongAnh('bia-tam'); if (u) { b.anh(u); oAnh.style.backgroundImage = `url(${u})`; coAnh = true }
}
