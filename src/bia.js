// Tương tác ở bìa: rê chuột lên số 26 để mở từng dấu ấn, bấm để đọc, kéo để xoay,
// rê vào người, linh vật hoặc tên chương để thấy chương đó chiếm những mảnh nào.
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
    // Thẻ đứng ngay trên mảnh đang chọn
    const w = the.offsetWidth, h = the.offsetHeight, m = b.tamManh(i), p = b.diem(m[0], m[1] + .75)
    const x = Math.max(20, Math.min(innerWidth - w - 20, p.x - w / 2)), y = Math.max(12, p.y - h)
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
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; cuoiCung = performance.now(); sang(+a.dataset.khoang) })
    a.addEventListener('pointerleave', () => { cuoiCung = performance.now(); sang(0) })
    a.addEventListener('focus', () => a.matches(':focus-visible') && sang(+a.dataset.khoang)); a.addEventListener('blur', () => sang(0))
  })
  // ---- Người và linh vật bám vào số 26: vị trí ghi ở data-dat (dung-trang.js), tính lại mỗi khung hình nên cụm số nghiêng thì linh vật đi theo.
  const mc = $('.bia-mc'), nhom = $$('.lv', mc).map(e => { const [x, y, ax, ay, san] = e.dataset.dat.split(',').map(Number); return { e, img: $('img', e), x, y, ax, ay, san, w: 0, h: 0, X: gsap.quickSetter(e, 'x', 'px'), Y: gsap.quickSetter(e, 'y', 'px') } }), ban = Object.fromEntries(nhom.map(o => [o.e.classList[1], o]))
  let bx = null, by = 0, truoc = performance.now()
  const doCo = () => { for (const o of nhom) { o.w = o.e.offsetWidth; o.h = o.e.offsetHeight } }
  mc.classList.add('neo'); addEventListener('resize', () => setTimeout(doCo, 200)); nhom.forEach(o => o.img.addEventListener('load', doCo)); doCo()
  gl.nghe(() => {
    if (scrollY > innerHeight * 1.2) return
    const doc = innerWidth / innerHeight < .85, now = performance.now(), dt = Math.min(.05, (now - truoc) / 1000); truoc = now
    for (const o of nhom) { if (o === ban.bay) continue; const p = b.diem(doc && o.san ? o.x * .93 : o.x, o.y, o.san ? 0 : .25, !!o.san); o.X(p.x - o.w * o.ax); o.Y(p.y - o.h * o.ay) }
    // AVA bay tới mảnh đang sáng rồi về chỗ cũ
    const o = ban.bay, m = nay >= 0 && tuDong < 0 && !khoang ? b.tamManh(nay) : null, t = m ? b.diem(m[0] - 1.5, m[1] + .5, .9) : b.diem(o.x, o.y, .3), k = giam ? 1 : 1 - Math.exp(-dt * 5)
    const tx = t.x - o.w / 2, ty = t.y - o.h / 2; if (bx === null) { bx = tx; by = ty }
    const vx = (tx - bx) * k; bx += vx; by += (ty - by) * k; o.X(bx); o.Y(by + (giam ? 0 : Math.sin(now / 620) * 5)); o.img.style.transform = `rotate(${Math.max(-14, Math.min(14, vx * 1.4)).toFixed(2)}deg)`
  })
  // Chạm tới là có phản ứng: nhún một cái, sóng lan ra trong khối kính
  const nhay = (o, luc = 1) => { if (giam || o._ban) return; o._ban = true; gsap.timeline({ onComplete: () => { o._ban = false } }).to(o.img, { y: -o.h * .07 * luc, scaleY: 1.03, duration: .22, ease: 'power2.out' }).to(o.img, { y: 0, scaleY: 1, duration: .2, ease: 'power2.in', onComplete: () => b.song(o.x, o.y + (o.san ? 1 : .4)) }).fromTo(o.img, { scaleY: .95 }, { scaleY: 1, duration: .5, ease: 'elastic.out(1,.4)' }) }
  for (const o of nhom) if (o !== ban.bay) { gsap.set(o.img, { transformOrigin: '50% 100%' }); o.e.addEventListener('pointerenter', e => e.pointerType !== 'touch' && nhay(o)) }
  if (!giam) {
    // Vào cảnh sau khi 26 mảnh ghép xong
    const vao = { nam: { xPercent: -120 }, nhansu: { yPercent: -60 }, docsach: { yPercent: -90 }, totnghiep: { yPercent: 40, scale: .5 }, bacsi: { xPercent: 130 }, ba: { yPercent: 30 }, bay: { scale: 0 } }
    nhom.forEach((o, i) => gsap.fromTo(o.img, { ...vao[o.e.classList[1]], opacity: 0 }, { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: .9, delay: 1.5 + i * .11, ease: 'power3.out' }))
    let luot = 0; setInterval(() => { if (document.hidden || gio || khoang || !oBia() || performance.now() - cuoiCung < 5000) return; const ds = [ban.docsach, ban.nam, ban.totnghiep, ban.bacsi, ban.nhansu]; nhay(ds[luot++ % ds.length], .6) }, 4600)
  } else nhom.forEach(o => gsap.set(o.img, { opacity: 1 }))

  // ---- Khi không ai chạm vào, các mảnh lần lượt tự sáng theo thứ tự 1 đến 26
  if (!giam) setInterval(() => {
    if (document.hidden || gio || khoang || !coAnh || !oBia() || performance.now() - cuoiCung < 3200 || (nay >= 0 && tuDong < 0)) return
    tuDong = (tuDong + 1) % 26; nay = tuDong; b.chon(tuDong)
  }, 2000)

  b.mo(); document.documentElement.classList.add('co-gl'); await taiGoi('mo'); for (const [ma, f] of [['san-khau', b.sanKhau], ['kv-cskh', b.banSau]]) { const v = duongAnh(ma); if (v) f(v) } const u = duongAnh('bia-tam'); if (u) { b.anh(u); oAnh.style.backgroundImage = `url(${u})`; coAnh = true }
}
