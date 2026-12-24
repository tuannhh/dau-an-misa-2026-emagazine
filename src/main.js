import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { taiGoi, henTai, duongAnh } from './tai-anh.js'
import { taoBia } from './bia.js'
gsap.registerPlugin(ScrollTrigger, SplitText)
const goc = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
goc.classList.add('co-js'); if (__MOT_FILE__) goc.classList.add('mot-file')
const giam = matchMedia('(prefers-reduced-motion:reduce)').matches, nhe = matchMedia('(pointer:coarse)').matches || innerWidth < 820, rong = matchMedia('(min-width:1000px)'), ngang = matchMedia('(min-width:1000px) and (min-height:600px)')
history.scrollRestoration = 'manual'

// ---- Ảnh base64
taiGoi('mo'); henTai([['.c1', ['c1a']], ['.hanh', ['c1b']], ['.c2', ['c2']], ['.c3', ['c3']], ['.c4', ['c4']], ['#ket', ['ket']]])
addEventListener('load', () => setTimeout(async () => { if (navigator.connection?.saveData) return; for (const g of ['c1a', 'c1b', 'c2', 'c3', 'c4', 'ket']) await taiGoi(g)?.catch(() => {}) }, 2500))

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
function toi(id, ngay) { const m = /^dau-(\d+)$/.exec(id); const el = document.getElementById(id); if (!el) return; doMoc(); const ghim = el.matches('.gpu,.ava,.chuyen') && getComputedStyle(el.firstElementChild).position === 'sticky'; cuonToi(m ? moc[m[1] - 1] + (ghim ? innerHeight * .45 : 0) : dinhTrang(el), ngay) }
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
const phong = $('#phong'); document.addEventListener('click', e => { const b = e.target.closest('[data-phong]'); if (!b) return; const u = duongAnh(b.dataset.phong); if (!u) return; const im = $('img', phong); im.src = u; im.alt = $('img', b)?.alt ?? ''; $('p', phong).textContent = im.alt; phong.showModal(); lenis?.stop() })
phong.addEventListener('click', e => (e.target === phong || e.target.tagName === 'IMG') && phong.close()); phong.addEventListener('close', () => lenis?.start())
addEventListener('keydown', e => { if (muc.open || phong.open || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = Math.min(25, Math.max(0, nay + (e.key === 'ArrowRight' ? 1 : -1))); toi('dau-' + String(n + 1).padStart(2, '0')) } })

// ---- Mở chương: cửa sổ digital mở ra toàn cảnh
for (const s of $$('.mo-chuong')) {
  const cua = $('.mc-cua', s), dan = $('.mc-dan', s), ten = $('.mc-ten', s)
  ScrollTrigger.create({ trigger: s, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress: p }) => { const m = gsap.parseEase('power2.inOut')(gsap.utils.clamp(0, 1, (p - .22) / .46)); cua.classList.toggle('mo', m > .001); cua.style.setProperty('--m', m.toFixed(4)); dan.style.setProperty('--hien', gsap.utils.clamp(0, 1, (p - .68) / .1).toFixed(3)); ten.style.visibility = m > .98 ? 'hidden' : '' } })
  if (!giam) SplitText.create($('h2', s), { type: 'words,chars', wordsClass: 'tu', aria: 'auto', autoSplit: true, onSplit: t => gsap.from(t.chars, { opacity: 0, filter: 'blur(14px)', scale: 1.5, stagger: { each: .018, from: 'random' }, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 45%', toggleActions: 'play none none reverse' } }) })
}

// ---- Khung ảnh mở ra, con số đóng dấu
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; io.unobserve(t); t.classList.remove('cho'); if (t.classList.contains('moc')) t.classList.add('dong-dau') }), { threshold: .08 })
if (!giam) $$('.khung,.moc').forEach(el => { el.classList.add('cho'); io.observe(el) })
$$('.ma-nguon i').forEach((i, n) => i.style.setProperty('--n', n))

// ---- Ba chặng SaaS, AIaaS, AaaS
const buoc = $$('.buoc li'); ScrollTrigger.create({ trigger: '.chuyen', start: 'top top', end: 'bottom bottom', onUpdate: s => { const i = Math.min(2, s.progress * 3 | 0); buoc.forEach((b, j) => b.classList.toggle('nay', i === j)) }, onRefresh: s => buoc.forEach((b, j) => b.classList.toggle('nay', Math.min(2, s.progress * 3 | 0) === j)) })
if (!giam) {
  // Bìa: linh vật và chữ rời đi khi cuộn, nhường chỗ cho 26 mảnh vỡ ra
  gsap.timeline({ scrollTrigger: { trigger: '.bia', start: 'top top', end: 'bottom bottom', scrub: .4 } }).to('.m1,.m2', { xPercent: -190, ease: 'power1.in', duration: .7 }, 0).to('.m3,.m4', { xPercent: 190, ease: 'power1.in', duration: .7 }, 0).to('.bia-chu,.bia-chuong,.cuon', { autoAlpha: 0, y: -50, duration: .4 }, 0).to({}, { duration: .3 })
  $$('.m1 img,.m4 img').forEach((m, i) => gsap.to(m, { yPercent: i ? 8 : -9, rotation: i ? 3 : -4, duration: 2.6 + i * .7, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
  gsap.from('.bia-nam,.bia-phu', { opacity: 0, y: 26, duration: .9, stagger: .12, delay: 1.1, ease: 'power3.out' })
  // 40.090 đếm lên
  const dem = $('[data-dem]'), o = { v: 0 }; gsap.to(o, { v: 40090, duration: 2.2, ease: 'power3.out', onUpdate: () => dem.textContent = Math.round(o.v).toLocaleString('vi-VN'), scrollTrigger: { trigger: dem, start: 'top 82%', once: true } })
  gsap.from('.cot', { scaleX: 0, duration: 1.8, ease: 'power3.inOut', scrollTrigger: { trigger: '.cot', start: 'top 88%', once: true } })
  gsap.fromTo('.viec li', { '--v': 0 }, { '--v': 1, stagger: .12, ease: 'back.out(1.8)', duration: .5, scrollTrigger: { trigger: '.ava-hinh', start: 'top 65%', toggleActions: 'play none none reverse' } })
  SplitText.create('.ket h2', { type: 'chars', aria: 'auto', onSplit: t => gsap.from(t.chars, { opacity: 0, filter: 'blur(14px)', scale: 1.5, stagger: { each: .014, from: 'random' }, duration: .9, scrollTrigger: { trigger: '.ket h2', start: 'top 80%' } }) })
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
      const th = vt.map((p, i) => i).sort((a, b) => (vt[a]?.y ?? 0) - (vt[b]?.y ?? 0)); const cao = hep ? (H < 700 ? 50 : 53) : 62; let yy = -99
      for (const i of th) { const p = vt[i]; if (!p) continue; const x = hep ? W - 112 : W - Math.max(200, W * .13), y = Math.max(p.y, yy + cao); yy = y; nhan[i].style.cssText = `opacity:${hien};transform:translate(${x}px,${y}px) translateY(-50%)`
        for (const [k, z] of [['x1', p.x], ['y1', p.y], ['x2', x - 12], ['y2', y]]) net[i].setAttribute(k, z.toFixed(1)); cham[i].setAttribute('cx', p.x); cham[i].setAttribute('cy', p.y) } day.style.opacity = hien })
    ScrollTrigger.addEventListener('refresh', () => gl.doLai()); gl.batDau(); taoBia(gl, { giam, nhe, den: toi }); gl.napDan()
  } catch (e) { console.error('Không mở được WebGL', e); goc.classList.add('khong-gl') }
}
const lam = () => { doMoc(); capThuoc() }
ScrollTrigger.addEventListener('refresh', lam); addEventListener('scroll', capThuoc, { passive: true })
document.fonts.ready.then(() => { ScrollTrigger.refresh(); lam()
  // Tải lại hoặc quay lại thì về đúng chỗ đang đọc; mở liên kết #dau-xx thì tới mục đó
  let cu = null; try { cu = sessionStorage.getItem('cho-doc') } catch {}
  if (cu && performance.getEntriesByType('navigation')[0]?.type !== 'navigate') cuonToi(+cu, true); else if (location.hash.length > 1) toi(location.hash.slice(1), true) })
history.scrollRestoration = 'manual'
addEventListener('pagehide', () => { try { sessionStorage.setItem('cho-doc', Math.round(scrollY)) } catch {} })
addEventListener('hashchange', () => toi(location.hash.slice(1), true)); moGL()
