import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { henTai, duongAnh } from './tai-anh.js'
import { taoBia } from './bia.js'
gsap.registerPlugin(ScrollTrigger, SplitText)
const goc = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
goc.classList.add('co-js'); if (__MOT_FILE__) goc.classList.add('mot-file')
const giam = matchMedia('(prefers-reduced-motion:reduce)').matches, nhe = matchMedia('(pointer:coarse)').matches || innerWidth < 820, rong = matchMedia('(min-width:1000px)'), ngang = matchMedia('(min-width:1000px) and (min-height:600px)')
history.scrollRestoration = 'manual'

// ---- Ảnh: tải từng tấm khi sắp cuộn tới
henTai(ngang)

// ---- Cuộn mượt
let lenis = null
if (!giam && !nhe) { lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0) }
const cuonToi = (y, ngay) => lenis ? (lenis.resize(), lenis).scrollTo(y, { duration: 1.6, immediate: ngay, force: true }) : scrollTo({ top: y, behavior: giam || ngay ? 'auto' : 'smooth' })

// ---- Hành lang ngang
const hanh = $('.hanh'), ray = $('.hanh-ray'), the = $$('.k-hanh'); let quang = 0
function doHanh() { if (!ngang.matches) { hanh.style.height = ''; ray.style.transform = ''; the.forEach(t => t.style.transform = ''); quang = 0; return } quang = Math.max(0, ray.scrollWidth - innerWidth); hanh.style.height = quang + innerHeight * 1.1 + 'px' }
doHanh()
ScrollTrigger.create({ trigger: hanh, start: 'top top', end: 'bottom bottom', onUpdate: s => chayHanh(s.progress), onRefreshInit: doHanh, onRefresh: s => chayHanh(s.progress) })
function chayHanh(p) { if (!quang) return; const x = -p * quang; ray.style.transform = `translate3d(${x}px,0,0)`
  if (!giam) for (const t of the) { const d = (t.offsetLeft + t.offsetWidth / 2 + x - innerWidth / 2) / innerWidth; const k = Math.max(-1.2, Math.min(1.2, d)); const v = Math.sign(k) * Math.max(0, Math.abs(k) - .3); t.style.transform = `translateZ(${-Math.abs(v) * 240}px) rotateY(${-v * 24}deg)` } }

// ---- Vị trí của từng dấu ấn (kể cả trong hành lang ngang và cảnh ghim)
const dau = $$('[data-dau]').sort((a, b) => a.dataset.dau - b.dataset.dau); let moc = []
const dinhTrang = el => { let y = el.getBoundingClientRect().top + scrollY; return y }
function doMoc() { moc = dau.map(el => { if (quang && el.classList.contains('k-hanh')) { const t = Math.min(quang, Math.max(0, el.offsetLeft - (innerWidth - el.offsetWidth) / 2)); return dinhTrang(hanh) + t / quang * (hanh.offsetHeight - innerHeight) } return dinhTrang(el) }) }
function toi(id, ngay) { const m = /^dau-(\d+)$/.exec(id); const el = document.getElementById(id); if (!el) return; doMoc(); const ghim = el.matches('.gpu,.chuyen') && getComputedStyle(el.firstElementChild).position === 'sticky'; const chua = ghim ? innerHeight * .45 : quang && el.matches('.k-hanh') ? 0 : -26; cuonToi(m ? moc[m[1] - 1] + chua : dinhTrang(el), ngay) }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.getAttribute('href').slice(1); if (muc.open) { muc.close(); lenis?.start() } toi(id); history.replaceState(null, '', '#' + id); const h = document.getElementById(id); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) } })
document.addEventListener('focusin', e => { const t = e.target.closest('.k-hanh'); if (t && quang && e.target.matches(':focus-visible') && e.target !== t) { doMoc(); $('.hanh-dinh').scrollLeft = 0; cuonToi(moc[t.dataset.dau - 1]) } })

// ---- Thước, tên chương, mục lục
const vach = $$('.thuoc a'), chay = $('.thuoc-chay'), tenDinh = $('.dinh-ten'), chuong = $$('.chuong').map(el => ({ el, ten: $('h2', el).textContent })); let nay = -2
function capThuoc() { const p = scrollY + innerHeight * .5; let i = -1; while (i < 25 && p >= moc[i + 1]) i++
  const f = i < 0 ? 0 : i + (i < 25 ? Math.min(1, (p - moc[i]) / (moc[i + 1] - moc[i])) : 0); chay.style.setProperty('--di', Math.min(1, f / 25))
  if (i !== nay) { nay = i; vach.forEach((v, j) => { v.classList.toggle('qua', j < i); v.classList.toggle('nay', j === i); j === i ? v.setAttribute('aria-current', 'true') : v.removeAttribute('aria-current') }) }
  const c = chuong.find(({ el }) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .5 }); tenDinh.textContent = c?.ten ?? tenDinh.textContent; tenDinh.classList.toggle('co', !!c); goc.classList.toggle('o-bia', scrollY < innerHeight * .9); goc.classList.toggle('ban-ngay', c?.el.classList.contains('c3') ?? false) }
const thuoc = $('.thuoc'), khoaThuoc = () => { thuoc.inert = !rong.matches }; khoaThuoc(); rong.addEventListener('change', khoaThuoc) // thước thu nhỏ chỉ để xem
const muc = $('#muc-luc'), nut = $('.nut-muc'); nut.addEventListener('click', () => { muc.showModal(); nut.setAttribute('aria-expanded', 'true'); lenis?.stop() }); muc.addEventListener('close', () => { nut.setAttribute('aria-expanded', 'false'); if (lenis?.isStopped) lenis.start() }); muc.addEventListener('click', e => e.target === muc && muc.close())
// Nút chia sẻ: máy tính mở cửa sổ nhỏ cho khỏi rời bài; điện thoại để liên kết tự mở ứng dụng Facebook
document.addEventListener('click', e => { const a = e.target.closest('.chia-se'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !matchMedia('(hover:hover)').matches) return; const w = open(a.href, 'chia-se', `width=640,height=720,left=${Math.max(0, (screen.availWidth - 640) / 2)},top=60`); if (w) { w.opener = null; e.preventDefault() } })
const phong = $('#phong'); document.addEventListener('click', async e => { const b = e.target.closest('[data-phong]'); if (!b) return; const u = await duongAnh(b.dataset.phong); if (!u || phong.open) return; const im = $('img', phong), g = $('img', b); im.removeAttribute('src'); for (const k of ['width', 'height']) g?.hasAttribute(k) && im.setAttribute(k, g.getAttribute(k)); im.src = u; im.alt = $('img', b)?.alt ?? ''; $('p', phong).textContent = im.alt; phong.showModal(); lenis?.stop() })
phong.addEventListener('click', e => (e.target === phong || e.target.tagName === 'IMG') && phong.close()); phong.addEventListener('close', () => lenis?.start())
addEventListener('keydown', e => { if (muc.open || phong.open || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = Math.min(25, Math.max(0, nay + (e.key === 'ArrowRight' ? 1 : -1))); toi('dau-' + String(n + 1).padStart(2, '0')) } })

// ---- Mở chương: cửa sổ digital mở ra toàn cảnh
for (const s of $$('.mo-chuong')) {
  if (!s.matches('.co-ban-do')) {
  const cua = $('.mc-cua', s), dan = $('.mc-dan', s), ten = $('.mc-ten', s)
  ScrollTrigger.create({ trigger: s, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress: p }) => { const m = gsap.parseEase('power2.inOut')(gsap.utils.clamp(0, 1, (p - .22) / .46)); cua.classList.toggle('mo', m > .001); cua.style.setProperty('--m', m.toFixed(4)); dan.style.setProperty('--hien', gsap.utils.clamp(0, 1, (p - .68) / .1).toFixed(3)); ten.style.visibility = m > .98 ? 'hidden' : '' } })
  } else { const ten = $('.mc-ten', s), nv = $('.nv', s); ScrollTrigger.create({ trigger: s, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress: p }) => { const a = gsap.utils.clamp(0, 1, (p - .24) / .12), h = gsap.utils.clamp(0, 1, (p - .4) / .12); ten.style.cssText = `opacity:${(1 - a).toFixed(3)};transform:translateY(${(-60 * a).toFixed(1)}px);visibility:${a >= 1 ? 'hidden' : 'visible'}`; nv.style.setProperty('--hien', h.toFixed(3)) } }) }
  // Tên chương: phần viết tay hiện như đang viết, phần in hoa ráp từng chữ
  if (!giam) gsap.fromTo($('h2 .cum', s), { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -15% -40% -10%)', duration: 1.1, ease: 'power2.inOut', scrollTrigger: { trigger: s, start: 'top 50%', toggleActions: 'play none none reverse' } })
  if (!giam) SplitText.create($('h2 .cum:last-child', s), { type: 'words,chars', wordsClass: 'tu', aria: 'auto', autoSplit: true, onSplit: t => gsap.from(t.chars, { opacity: 0, filter: 'blur(14px)', scale: 1.5, stagger: { each: .018, from: 'random' }, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 45%', toggleActions: 'play none none reverse' } }) })
}

// ---- Khung ảnh mở ra, con số đóng dấu
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; io.unobserve(t); t.classList.remove('cho'); if (t.classList.contains('moc')) t.classList.add('dong-dau') }), { threshold: .08 })
if (!giam) $$('.khung,.moc').forEach(el => { el.classList.add('cho'); io.observe(el) })

// ---- Ba chặng SaaS, AIaaS, AaaS
const buoc = $$('.buoc li,.ch-hinh>div'); ScrollTrigger.create({ trigger: '.chuyen', start: 'top top', end: 'bottom bottom', onUpdate: s => { const i = Math.min(2, s.progress * 3 | 0); buoc.forEach(b => b.classList.toggle('nay', i === +b.dataset.b)) }, onRefresh: s => buoc.forEach(b => b.classList.toggle('nay', Math.min(2, s.progress * 3 | 0) === +b.dataset.b)) })
if (!giam) {
  // Bìa: linh vật và chữ rời đi khi cuộn, nhường chỗ cho 26 mảnh vỡ ra
  { const t = gsap.timeline({ scrollTrigger: { trigger: '.bia', start: 'top top', end: 'bottom bottom', scrub: .4 } }).to('.bia-cum,.bia-chuong,.cuon,.bia-cong,.bia-logo', { autoAlpha: 0, y: -50, duration: .4 }, 0)
    // Người và linh vật ở lại cho tới lúc số 26 vỡ, rồi bị hất văng ra cùng các mảnh
    for (const [lop, x, y, r] of [['nam', -170, 10, -40], ['nhansu', -60, 190, -50], ['docsach', 160, -160, 60], ['totnghiep', 40, 260, 40], ['bacsi', 190, 20, 40], ['ba', 0, 220, 8], ['bay', -190, -220, -40]]) t.to('.lv.' + lop, { xPercent: x, yPercent: y, rotation: r, scale: 1.5, autoAlpha: 0, ease: 'power2.in', duration: .42 }, .14)
    t.to({}, { duration: .4 }) }
  gsap.from('.bia-cum', { opacity: 0, scale: .82, y: 40, duration: 1, delay: 1.2, ease: 'back.out(1.5)' }); gsap.from('.bia-logo', { yPercent: -100, duration: .9, delay: .2, ease: 'power3.out' }); gsap.from('.bia-cong text', { opacity: 0, duration: .8, delay: 2 }); gsap.from('.bia-chuong a', { opacity: 0, duration: .8, stagger: .12, delay: 1.8 })
  // Câu mở năm 2027: ánh sáng gom về cổng, nổ tung và ném từng chữ lên thành hai dòng. Rê chuột thì chữ nhô lên, bấm thì nổ lại.
  { const doan = $('.ket-duong'), cau = $('p', doan); let xong = false, tl = null
    const tach = SplitText.create(cau, { type: 'words,chars', charsClass: 'kt', aria: 'auto' }), chu = tach.chars
    const tamNo = () => ({ x: innerWidth / 2, y: innerHeight * (rong.matches ? .64 : .56) })
    const lech = el => { const g = tamNo(), d = $('.kd-dinh').getBoundingClientRect(); let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e && e !== doan && !e.matches('.kd-dinh'); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } return [g.x - x - d.left, g.y - y] }
    const no = () => { xong = false; gl?.no(); tl?.kill(); const v = chu.map(lech); gsap.set(chu, { autoAlpha: 0 })
      tl = gsap.timeline({ onComplete: () => { xong = true } }).fromTo(chu, { x: i => v[i][0], y: i => v[i][1], scale: .02, rotation: () => gsap.utils.random(-120, 120), autoAlpha: 0 }, { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 1.05, ease: 'back.out(1.35)', stagger: { each: .013, from: 'center' } }, .4)
        .fromTo(chu, { filter: 'brightness(2.6)' }, { filter: 'brightness(1)', duration: .9, stagger: { each: .02, from: 'start' }, clearProps: 'filter' }, 1.25) }
    gsap.set(chu, { autoAlpha: 0 })
    ScrollTrigger.create({ trigger: doan, start: 'top 25%', end: 'bottom top', onEnter: no, onEnterBack: () => { if (!tl) no() }, onLeaveBack: () => { tl?.kill(); tl = null; xong = false; gsap.set(chu, { autoAlpha: 0 }) } })
    doan.addEventListener('click', () => { if (!xong) return; xong = false; gl?.no(); const v = chu.map(lech)
      tl = gsap.timeline({ onComplete: () => { xong = true } }).to(chu, { x: i => v[i][0] * .05, y: i => v[i][1] * .08, scale: .94, duration: .36, ease: 'power2.in' }).to(chu, { x: i => -v[i][0] * .1, y: i => -v[i][1] * .16, scale: 1.1, rotation: () => gsap.utils.random(-9, 9), duration: .16, ease: 'power2.out' }).to(chu, { x: 0, y: 0, scale: 1, rotation: 0, duration: 1.1, ease: 'elastic.out(1,.45)' }) })
    if (!nhe) { const keo = chu.map(e => [gsap.quickTo(e, 'y', { duration: .45, ease: 'power3' }), gsap.quickTo(e, 'scale', { duration: .45, ease: 'power3' })])
      doan.addEventListener('pointermove', e => { if (!xong) return; chu.forEach((el, i) => { const [a, b] = lech(el), g = tamNo(), d = Math.hypot(e.clientX - g.x + a, (e.clientY - g.y + b) * 1.2) / (innerWidth * .11), k = Math.exp(-d * d); keo[i][0](-k * innerHeight * .022); keo[i][1](1 + k * .16) }) }, { passive: true }) } }
  // Mọi con số đếm lên khi hiện ra: giữ nguyên chữ đi kèm (~, +, triệu, lần), khóa bề ngang để chữ bên cạnh không nhảy
  const chaySo = (el, giay = 1.7) => { const chu = el.textContent, m = /\d+(?:[.,]\d+)*/.exec(chu); if (!m) return
    const nghin = /^\d{1,3}(\.\d{3})+$/.test(m[0]), le = nghin ? 0 : (m[0].split(',')[1] ?? '').length, dich = +(nghin ? m[0].replaceAll('.', '') : m[0].replace(',', '.')), khong = /^0\d/.test(m[0]) ? m[0].length : 0, o = { v: 0 }
    const viet = v => chu.replace(m[0], khong ? String(Math.round(v)).padStart(khong, '0') : v.toLocaleString('vi-VN', { minimumFractionDigits: le, maximumFractionDigits: le, useGrouping: nghin }))
    if (!Number.isFinite(dich) || dich === 0) return; el.setAttribute('aria-label', chu); el.style.minWidth = el.offsetWidth + 'px'; el.textContent = viet(0)
    gsap.to(o, { v: dich, duration: giay, ease: 'power3.out', onUpdate: () => { el.textContent = viet(o.v) }, onComplete: () => { el.textContent = chu; el.style.minWidth = '' } }) }
  const ioSo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ioSo.unobserve(e.target); chaySo(e.target, e.target.matches('.so') ? .9 : 1.9) } }), { threshold: .6 }); $$('.cac-so dt,.so,[data-dem],.cot-chu b').forEach(e => ioSo.observe(e)); goc._chaySo = chaySo
  gsap.from('.cot', { scaleX: 0, duration: 1.8, ease: 'power3.inOut', scrollTrigger: { trigger: '.cot', start: 'top 88%', once: true } })
  SplitText.create('.ket h2', { type: 'chars', aria: 'auto', onSplit: t => gsap.from(t.chars, { opacity: 0, filter: 'blur(14px)', scale: 1.5, stagger: { each: .014, from: 'random' }, duration: .9, scrollTrigger: { trigger: '.ket-cuoi', start: 'top 45%' } }) })
}

// ---- Thế giới 3D (tải sau chữ để màn đầu hiện ngay)
let gl = null
async function moGL() {
  try {
    const { taoTheGioi } = await import('./gl/the-gioi.js'); gl = taoTheGioi($('#nen'), { nhe, giam }); window.__gl = gl
    const day = $('.gpu-day'), nhan = $$('.gpu-nhan li'); nhan.forEach(() => { day.insertAdjacentHTML('beforeend', '<line/><circle r="4"/>') }); const net = $$('line', day), cham = $$('circle', day); let v
    gl.nghe(({ S, gpu, camera, bung }) => { const hien = S.gpu > .9 && gpu ? gsap.utils.clamp(0, 1, (bung - .55) / .25) * gsap.utils.clamp(0, 1, 1 - Math.abs(day.getBoundingClientRect().top) / 60) : 0; if (!hien && !day._h) return; day._h = hien
      const W = innerWidth, H = day.clientHeight || innerHeight, hep = W < 1000
      const vt = nhan.map(li => { const ob = gpu?.neo[li.dataset.neo]; if (!ob) return null; v ??= camera.position.clone(); ob.getWorldPosition(v).project(camera); return { x: (v.x * .5 + .5) * W, y: (.5 - v.y * .5) * H } })
      // Nhãn xếp dọc theo đúng thứ tự các lớp, cao bao nhiêu tính bấy nhiêu nên không bao giờ đè nhau; hết chỗ bên dưới thì đẩy dần lên
      const th = vt.map((p, i) => i).sort((a, b) => (vt[a]?.y ?? 0) - (vt[b]?.y ?? 0)), caoN = nhan.map(l => l.offsetHeight + (hep ? 6 : 14)), chu = $('.gpu .chu').getBoundingClientRect(), dinh = day.getBoundingClientRect().top
      const day_ = hep && W < H ? chu.top - dinh - 4 : H - (hep ? 26 : 56), yN = []; let yy = hep ? 50 : 76
      for (const i of th) { yN[i] = Math.max((vt[i]?.y ?? 0) - caoN[i] / 2, yy); yy = yN[i] + caoN[i] } yy = day_
      for (const i of [...th].reverse()) { yN[i] = Math.min(yN[i], yy - caoN[i]); yy = yN[i] }
      for (const i of th) { const p = vt[i]; if (!p) continue; const x = hep ? W - nhan[i].offsetWidth - 10 : W - Math.max(236, W * .165), y = yN[i] + caoN[i] / 2; nhan[i].style.cssText = `opacity:${hien};transform:translate(${x}px,${y}px) translateY(-50%)`
        for (const [k, z] of [['x1', p.x], ['y1', p.y], ['x2', x - 12], ['y2', y]]) net[i].setAttribute(k, z.toFixed(1)); cham[i].setAttribute('cx', p.x); cham[i].setAttribute('cy', p.y) } day.style.opacity = hien })
    // Con số lợi ích trên mô hình GPU chạy mỗi lần các lớp tách ra
    if (!giam) { let da = false; gl.nghe(({ S, bung }) => { const mo = S.gpu > .9 && bung > .6; if (mo && !da) $$('.gpu-nhan b').forEach(e => goc._chaySo(e, 1.6)); if (mo !== da && (mo || bung < .3)) da = mo }) }
    const nhanBD = $$('.bd-nhan li'); let coBD = false
    gl.nghe(({ S }) => { const h = gsap.utils.clamp(0, 1, (S.tia - .05) * 6) * gsap.utils.clamp(0, 1, S.mo * 3 - .6); if (!h && !coBD) return; coBD = h > 0; for (const li of nhanBD) { const p = gl.neoBanDo(li.dataset.neo); li.style.cssText = `opacity:${h.toFixed(3)};transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)` } })
    ScrollTrigger.addEventListener('refresh', () => gl.doLai()); gl.batDau(); taoBia(gl, { giam, nhe, den: toi }); gl.napDan()
  } catch (e) { console.error('Không mở được WebGL', e); goc.classList.add('khong-gl') }
}
const lam = () => { doMoc(); capThuoc() }
ScrollTrigger.addEventListener('refresh', lam); addEventListener('scroll', capThuoc, { passive: true })
document.fonts.ready.then(() => { ScrollTrigger.refresh(); lam()
  // Tải lại hoặc quay lại thì về đúng chỗ đang đọc; mở liên kết #dau-xx thì tới mục đó
  let cu = null; try { cu = sessionStorage.getItem('cho-doc') } catch {}
  if (cu && performance.getEntriesByType('navigation')[0]?.type !== 'navigate') cuonToi(+cu, true); else if (location.hash.length > 1) toi(location.hash.slice(1), true) })
// Trang đổi chiều cao vì bất cứ lý do gì (ảnh, phông tải chậm) thì đo lại mọi mốc, nếu không hình nền và chữ lệch chỗ nhau
{ let cao = 0, hen = 0; new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - cao) < 3) return; const dauTien = !cao; cao = h; if (dauTien) return; clearTimeout(hen); hen = setTimeout(() => { ScrollTrigger.refresh(); cao = document.body.offsetHeight }, 250) }).observe(document.body) }
history.scrollRestoration = 'manual'
addEventListener('pagehide', () => { try { sessionStorage.setItem('cho-doc', Math.round(scrollY)) } catch {} })
addEventListener('hashchange', () => toi(location.hash.slice(1), true)); moGL()
