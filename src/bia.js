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
    const x = Math.max(20, Math.min(innerWidth - w - 20, i < 13 ? innerWidth / 2 - nua - w - 14 : innerWidth / 2 + nua + 14)), y = 92   // đứng cao, phía trên đầu linh vật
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
  // ---- Linh vật bám vào chữ: một bạn đẩy số 2, một bạn vịn số 6, OneAI ngồi trong vòng số 6, AVA bay tới chỉ vào mảnh đang sáng.
  // Điểm bám tính lại mỗi khung hình nên khi cụm chữ nghiêng, xoay thì linh vật đi theo.
  const mc = $('.bia-mc'), dat = s => { const e = $(s); return { e, img: $$('img', e), x: gsap.quickSetter(e, 'x', 'px'), y: gsap.quickSetter(e, 'y', 'px') } }
  const day = dat('.m2'), vin = dat('.m3'), ngoi = dat('.m1'), bay = dat('.m4'); let ax = null, ay = 0, truoc = performance.now(), co = {}
  const doCo = () => { for (const [k, o] of Object.entries({ day, vin, ngoi, bay })) co[k] = [o.e.offsetWidth, o.e.offsetHeight] }
  mc.classList.add('neo'); addEventListener('resize', () => setTimeout(doCo, 200)); mc.querySelectorAll('img').forEach(i => i.addEventListener('load', doCo)); doCo()
  gl.nghe(() => {
    if (scrollY > innerHeight * 1.2) return
    const rong = innerWidth >= 1000, now = performance.now(), dt = Math.min(.05, (now - truoc) / 1000); truoc = now
    if (rong) { const a = b.diem(-4.3, -1.15), c = b.diem(4.36, -.25); day.x(a.x - co.day[0] + 5); day.y(a.y - co.day[1] * .26); vin.x(c.x - 5); vin.y(c.y - co.vin[1] * .2) }
    const n = b.diem(2.14, -1.24, .5); ngoi.x(n.x - co.ngoi[0] / 2); ngoi.y(n.y - co.ngoi[1] * .75)
    // AVA: đầu ngón tay ở khoảng (10%, 19%) của ảnh
    const m = nay >= 0 && !khoang ? b.tamManh(nay) : null, t = m ? b.diem(m[0] + .32, m[1] - .3, .9) : b.diem(rong ? 4.65 : 3.9, rong ? 2.75 : 2.5), k = giam ? 1 : 1 - Math.exp(-dt * 5.5)
    const tx = Math.min(innerWidth - co.bay[0] * .8, t.x - co.bay[0] * .1), ty = t.y - co.bay[1] * .19; if (ax === null) { ax = tx; ay = ty }
    const vx = (tx - ax) * k; ax += vx; ay += (ty - ay) * k; bay.x(ax); bay.y(ay + (giam ? 0 : Math.sin(now / 520) * 4)); bay.img[0].style.transform = `rotate(${Math.max(-16, Math.min(16, vx * 1.6)).toFixed(2)}deg)`
  })
  // Chạm tới là có phản ứng: đẩy, kéo cả cụm chữ, hoặc nhún một cái cho sóng lan ra
  const daySo = (luc = .5) => { if (giam) return; gsap.timeline({ overwrite: true }).to(day.img, { x: -14, rotation: -3, duration: .22, ease: 'power2.out' }).to(day.img, { x: 0, rotation: 0, duration: .5, ease: 'elastic.out(1,.5)' }); gsap.delayedCall(.24, () => { b.xoay(luc, 0); b.song(-4.3, -1.1) }) }
  const keoSo = (luc = .5) => { if (giam) return; gsap.timeline({ overwrite: true }).to(vin.img, { x: 12, rotation: 3, duration: .3, ease: 'power2.out' }).to(vin.img, { x: 0, rotation: 0, duration: .7, ease: 'elastic.out(1,.5)' }); b.xoay(-luc, 0); b.song(4.3, -.3) }
  const nhun = () => { if (giam) return; gsap.timeline({ overwrite: true }).to(ngoi.img, { y: -26, scaleY: 1.06, duration: .24, ease: 'power2.out' }).to(ngoi.img, { y: 0, scaleY: 1, duration: .24, ease: 'power2.in', onComplete: () => b.song(2.1, -1.2) }).fromTo(ngoi.img, { scaleY: .88 }, { scaleY: 1, duration: .5, ease: 'elastic.out(1,.4)' }) }
  gsap.set([...day.img, ...vin.img], { transformOrigin: '50% 100%' }); gsap.set(ngoi.img, { transformOrigin: '50% 75%' })
  for (const [o, f] of [[day, daySo], [vin, keoSo], [ngoi, nhun]]) o.e.addEventListener('pointerenter', e => e.pointerType !== 'touch' && f())
  if (!giam) {
    // Vào cảnh sau khi 26 mảnh ghép xong
    gsap.fromTo(day.img, { xPercent: -130, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .8, delay: 1.5, ease: 'power3.in', onComplete: () => daySo(.55) }); gsap.fromTo(vin.img, { xPercent: 120, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1, delay: 1.7, ease: 'power3.out' })
    gsap.fromTo(ngoi.img, { yPercent: -260, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, delay: 2.1, ease: 'bounce.out', onComplete: () => b.song(2.1, -1.2) }); gsap.fromTo(bay.img, { opacity: 0 }, { opacity: 1, duration: .6, delay: 2.3 })
    let luot = 0; setInterval(() => { if (document.hidden || gio || khoang || !oBia() || innerWidth < 1000 || performance.now() - cuoiCung < 5000) return; [daySo, nhun, keoSo][luot++ % 3](.32) }, 5200)
  }

  // ---- Khi không ai chạm vào, các mảnh lần lượt tự sáng theo thứ tự 1 đến 26
  if (!giam) setInterval(() => {
    if (document.hidden || gio || khoang || !coAnh || !oBia() || performance.now() - cuoiCung < 3200 || (nay >= 0 && tuDong < 0)) return
    tuDong = (tuDong + 1) % 26; nay = tuDong; b.chon(tuDong)
  }, 1100)

  b.mo(); document.documentElement.classList.add('co-gl'); await taiGoi('mo'); const u = duongAnh('bia-tam'); if (u) { b.anh(u); oAnh.style.backgroundImage = `url(${u})`; coAnh = true }
}
