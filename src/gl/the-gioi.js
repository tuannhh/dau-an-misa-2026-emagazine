// Thế giới 3D nền: một canvas cố định, một đám hạt biến hình theo vị trí cuộn trang.
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { HINH as HINH_GOC } from './hinh-diem.js'
import { viMach } from './hinh-vi-mach.js'
import { taoSo26, diemChu } from './so26.js'
import { taoGPU } from './gpu-b300.js'
import { CHANG } from './chang.js'
import { NHIEU } from './nhieu.glsl.js'

const HINH = { viMach, ...HINH_GOC }

const SO = ['x','y','z','s','rx','ry','rz','lac','xoay','xoayY','mo','so26','gpu','ngay','bloom'], MAU = ['toi','sang','c0','c1','c2']
const muot = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const noi = (a, b, t) => a + (b - a) * t

export function taoTheGioi(canvas, { nhe, giam }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })
  renderer.toneMapping = THREE.NeutralToneMapping
  let dpr = Math.min(devicePixelRatio || 1, nhe ? 1.5 : 1.6); renderer.setPixelRatio(dpr)
  const N = nhe ? 34000 : 96000
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 80); camera.position.z = 14
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: nhe ? 0 : 4 }))
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .4, .55, .42)
  composer.addPass(new RenderPass(scene, camera)); if (!nhe) composer.addPass(bloom); composer.addPass(new OutputPass())

  // Nền chuyển màu
  const uNen = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, tam: { value: new THREE.Vector2(.5, .5) }, ti: { value: 1 }, ngay: { value: 0 }, t: { value: 0 } }
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uNen,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `varying vec2 u; uniform vec3 a,b; uniform vec2 tam; uniform float ti,ngay,t; ${NHIEU}
      void main(){ vec2 p=(u-tam)*vec2(ti,1.); float d=length(p); float g=exp(-d*d*mix(3.2,1.7,ngay)); g*=.8+.35*nhieu(vec3(p*1.8,t*.05)); float n=(bam(vec3(gl_FragCoord.xy,1.))-.5)/190.;
        vec3 c=mix(a,b,clamp(g*mix(.62,.95,ngay),0.,1.));
        // Bù phần nén sáng của NeutralToneMapping để nền ban ngày trắng thật
        float d1=min(max(c.r,max(c.g,c.b)),.985); float d2=d1<.76?d1:.0576/(1.-d1)+.52; c=c*mix(1.,d2/max(d1,1e-3),ngay)+.04*ngay;
        gl_FragColor=vec4(c+n,1.); }` })); nen.frustumCulled = false; nen.renderOrder = -10; scene.add(nen)

  // Đám hạt
  const geo = new THREE.BufferGeometry(), rnd = new Float32Array(N * 4); for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random(); geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4))
  const u = { uT: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uMo: { value: 1 }, uNgay: { value: 0 }, uChuot: { value: new THREE.Vector3(99, 99, 0) }, uLuc: { value: 0 }, c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }
  const hat = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`attribute vec3 vB; attribute float sA,sB; attribute vec4 rnd; uniform float uT,uTime,uPx,uLuc,uNgay; uniform vec3 uChuot; varying float vS,vM; ${NHIEU}
      void main(){ float t=smoothstep(rnd.x*.42,.58+rnd.x*.42,uT); vec3 p=mix(position,vB,t); float bay=sin(t*3.14159);
        vec3 h=nhieu3(p*.42+vec3(0.,uTime*.12,rnd.y)); p+=bay*(h*2.3+vec3(-p.y,p.x,0.)*.28*(rnd.z-.2));
        p+=h*.018*(1.+rnd.w); vec3 tu=p-uChuot; float l=length(tu.xy); p+=normalize(tu+1e-4)*uLuc*exp(-l*l*1.3)*(.35+rnd.y*.5);
        vS=mix(sA,sB,t); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m;
        float lap=.75+.25*sin(uTime*(1.+rnd.z*2.)+rnd.w*40.); vM=lap*(1.+bay*.5); gl_PointSize=clamp(uPx*(.5+1.5*vS*vS+rnd.y*.5)*mix(1.,1.15,uNgay)/-m.z,1.,26.); }`,
    fragmentShader: /* glsl */`uniform vec3 c0,c1,c2; uniform float uMo,uNgay; varying float vS,vM;
      void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.08,d); vec3 c=vS<.5?mix(c0,c1,vS*2.):mix(c1,c2,vS*2.-1.);
        a*=uMo*vM*mix(.22+.62*vS,.42+.5*vS,uNgay); gl_FragColor=vec4(c*a*mix(1.15,1.,uNgay),a*uNgay); }` }))
  hat.frustumCulled = false; const nhom = new THREE.Group(); nhom.add(hat); scene.add(nhom)
  // Bụi sáng xa gần tạo chiều sâu
  { const n = nhe ? 500 : 1500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i*3] = (Math.random()-.5)*34; p[i*3+1] = (Math.random()-.5)*20; p[i*3+2] = -14 + Math.random()*22 }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: u.uTime, uPx: u.uPx, c1: u.c1, uNgay: u.uNgay },
      vertexShader: 'uniform float uTime,uPx; varying float v; void main(){ vec3 p=position; p.y=mod(p.y+uTime*.14+p.x,20.)-10.; p.x+=sin(uTime*.1+p.z)*.5; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; v=.25+.75*fract(position.x*7.3); gl_PointSize=clamp(uPx*1.5*v/-m.z,1.,9.); }',
      fragmentShader: 'uniform vec3 c1; uniform float uNgay; varying float v; void main(){ float a=smoothstep(.5,.0,length(gl_PointCoord-.5))*v*.42; gl_FragColor=vec4(c1*a,a*uNgay); }' })); m.frustumCulled = false; scene.add(m) }

  // Kho hình: sinh dần lúc rảnh, xáo trộn thứ tự để các hạt bay đan nhau
  const kho = {}; const hoanVi = new Uint32Array(N); for (let i = 0; i < N; i++) hoanVi[i] = i; for (let i = N - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; const t = hoanVi[i]; hoanVi[i] = hoanVi[j]; hoanVi[j] = t }
  function layHinh(ten) {
    if (kho[ten]) return kho[ten]
    const { viTri, sac } = HINH[ten] ? HINH[ten](N) : diemChu(ten, N, ten === '26' ? 5 : 4.2); const p = new Float32Array(N * 3), s = new Float32Array(N)
    for (let i = 0; i < N; i++) { const j = hoanVi[i]; p[i*3] = viTri[j*3]; p[i*3+1] = viTri[j*3+1]; p[i*3+2] = viTri[j*3+2]; s[i] = sac[j] }
    return (kho[ten] = { p: new THREE.BufferAttribute(p, 3), s: new THREE.BufferAttribute(s, 1) })
  }
  const so26 = taoSo26({ nhe }); scene.add(so26.group)
  const moiTruong = () => { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .42; pm.dispose() }
  let gpu = null; const moiGPU = () => { if (gpu) return gpu; moiTruong()
    gpu = taoGPU({ chatLuong: nhe ? 'thap' : 'cao' }); const l1 = new THREE.DirectionalLight(0xcfe6ff, 1.1); l1.position.set(4, 7, 6); const l2 = new THREE.PointLight(0x7a5cff, 60, 30); l2.position.set(-6, 1, 3); gpu.den = new THREE.Group(); gpu.den.add(l1, l2); scene.add(gpu.den, gpu.group); renderer.compile(scene, camera); return gpu }

  // Bảng chặng
  let cho = [], vh = 1, dung = null
  const S = {}, mA = {}, mB = {}
  const thongSo = (ten) => { const k = CHANG[ten]; return dung && k.dt ? { ...k, ...k.dt } : k }
  const mauCache = new Map(), mau = h => mauCache.get(h) ?? (mauCache.set(h, new THREE.Color(h)), mauCache.get(h))
  function do_() {
    vh = innerHeight; dung = innerWidth / innerHeight < .85
    cho = [...document.querySelectorAll('[data-chang]')].map(el => { const r = el.getBoundingClientRect(); return { ten: el.dataset.chang, tren: r.top + scrollY, duoi: r.bottom + scrollY, el } }).sort((a, b) => a.tren - b.tren)
  }
  function kichCo() { const w = innerWidth, h = canvas.clientHeight || innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); u.uPx.value = h * dpr / 41; uNen.ti.value = w / h; do_() }

  const chuot = { x: 0, y: 0, mx: 0, my: 0, luc: 0 }
  if (!nhe) addEventListener('pointermove', e => { chuot.mx = e.clientX / innerWidth * 2 - 1; chuot.my = 1 - e.clientY / innerHeight * 2; chuot.luc = 1 }, { passive: true })
  const nghe = new Set(); let dau = performance.now(), giay = 0, truoc = 0, chay = false, id = 0, cham = 0, khung = 0, bac = 0, bungMuot = 0
  const v3 = new THREE.Vector3(), im = new THREE.Matrix4()
  let hA = '', hB = ''
  function tinhChang() {
    const p = scrollY + vh * .5; let i = 0; while (i < cho.length - 1 && p > cho[i].duoi) i++
    // i: chặng đang ở hoặc sắp tới; vùng biến hình nằm quanh ranh giới giữa hai chặng
    let a = i, b = i, t = 0; const nua = vh * .34
    if (i > 0) { const giua = (cho[i-1].duoi + cho[i].tren) / 2, k = Math.max(nua, (cho[i].tren - cho[i-1].duoi) / 2); if (p < giua + k) { a = i - 1; t = (p - giua + k) / (2 * k) } }
    if (a === b && i < cho.length - 1) { const giua = (cho[i].duoi + cho[i+1].tren) / 2, k = Math.max(nua, (cho[i+1].tren - cho[i].duoi) / 2); if (p > giua - k) { b = i + 1; t = (p - giua + k) / (2 * k) } }
    return { a: cho[a], b: cho[b], t: Math.min(1, Math.max(0, t)) }
  }
  function ve(now) {
    if (!chay) return; id = requestAnimationFrame(ve); const dt = Math.min(.05, (now - truoc) / 1000); truoc = now; if (!giam) giay += dt
    if (!cho.length) return
    // Tự hạ chất lượng nếu máy yếu
    if (khung++ > 50 && dt > 0 && document.hasFocus()) { cham = cham * .95 + dt * .05; if (cham > .03 && khung > 160 && bac < 3) { bac++; khung = 0; cham = 0; if (bac === 1) { dpr = Math.min(dpr, 1); kichCo() } else if (bac === 2) bloom.enabled = false; else geo.setDrawRange(0, N * .5 | 0) } }
    const { a, b, t } = tinhChang(); const A = thongSo(a.ten), B = thongSo(b.ten); const tm = giam ? (t > .5 ? 1 : 0) : t, e = muot(0, 1, tm)
    for (const k of SO) S[k] = noi(A[k] ?? 0, B[k] ?? 0, e)
    for (const k of MAU) (mA[k] ??= new THREE.Color()).lerpColors(mau(A[k]), mau(B[k]), e)
    if (hA !== A.hinh) { const h = layHinh(hA = A.hinh); geo.setAttribute('position', h.p); geo.setAttribute('sA', h.s) }
    if (hB !== B.hinh) { const h = layHinh(hB = B.hinh); geo.setAttribute('vB', h.p); geo.setAttribute('sB', h.s) }
    const kChuot = 1 - Math.exp(-dt * 4); chuot.x += (chuot.mx - chuot.x) * kChuot; chuot.y += (chuot.my - chuot.y) * kChuot; chuot.luc *= .985
    camera.position.x = chuot.x * .55; camera.position.y = chuot.y * .32; camera.lookAt(0, 0, 0)
    // Màn dọc: hình có 'cuon' trôi theo trang để không bao giờ nằm sau chữ
    const px = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z / vh, troi = (k, z) => k.cuon ? (scrollY - z.tren) * px : 0
    nhom.position.set(S.x, S.y + noi(troi(A, a), troi(B, b), e), S.z); nhom.scale.setScalar(S.s); nhom.rotation.set(S.rx + Math.sin(giay * .23) * S.lac * .4 - chuot.y * .1, S.ry + Math.sin(giay * .31) * S.lac + (A.xoayY || B.xoayY ? giay * noi(A.xoayY || B.xoayY || 0, B.xoayY || A.xoayY || 0, e) : 0) + chuot.x * .14, S.rz + giay * noi(A.xoay || 0, B.xoay || 0, e))
    u.uT.value = A.hinh === B.hinh ? 0 : tm; u.uTime.value = giay; u.uMo.value = S.mo; u.uNgay.value = S.ngay
    u.c0.value.copy(mA.c0); u.c1.value.copy(mA.c1); u.c2.value.copy(mA.c2)
    nhom.updateMatrixWorld(); v3.set(chuot.mx, chuot.my, .5).unproject(camera).sub(camera.position).normalize(); const kc = (S.z - camera.position.z) / v3.z; v3.multiplyScalar(kc).add(camera.position).applyMatrix4(im.copy(nhom.matrixWorld).invert()); u.uChuot.value.copy(v3); u.uLuc.value = chuot.luc * .9
    uNen.a.value.copy(mA.toi); uNen.b.value.copy(mA.sang); uNen.ngay.value = S.ngay; uNen.t.value = giay; v3.set(S.x, S.y, 0).project(camera); uNen.tam.value.set(v3.x * .5 + .5, v3.y * .5 + .5)
    // Số 26: xoay nhẹ, tan ra khi rời bìa
    const bia = thongSo('bia'); so26.group.position.set(bia.x, bia.y, 0); so26.group.scale.setScalar(bia.s); so26.group.rotation.set(-chuot.y * .1 + .02, Math.sin(giay * .35) * .16 + chuot.x * .28, 0)
    const tan = 1 - S.so26; so26.capNhat(giay, giam ? 0 : muot(.02, .8, tan), giam ? S.so26 : 1 - muot(.6, .95, tan), camera); if (S.so26 > .01) { u.uMo.value = Math.max(S.mo, muot(.05, .5, tan) * .95 * (1 - muot(.8, 1, tan)) + S.mo) ; if (A.hinh === B.hinh) { nhom.rotation.y = noi(so26.group.rotation.y, nhom.rotation.y, muot(.2, 1, tan)) } }
    // GPU B300
    const cg = cho.find(k => k.ten === 'gpu')
    if (cg && S.gpu > .001) { const g = moiGPU(); const tl = muot(cg.tren + vh * .35, cg.duoi - vh * .95, scrollY + vh * .5) ; bungMuot += (tl - bungMuot) * (giam ? 1 : 1 - Math.exp(-dt * 7)); g.group.visible = g.den.visible = true
      g.capNhat(bungMuot, giay); const co = (dung ? .45 : 1) * noi(1.12, .98, bungMuot) * (.7 + .3 * S.gpu); g.group.scale.setScalar(co); g.group.position.set(dung ? -.5 : 2.2, (dung ? (vh < 700 ? 1.7 : 1.2) : -.1) - (1 - S.gpu) * 6, 0); g.group.rotation.set(.52 - bungMuot * .2, -.6 + bungMuot * 1.15 + Math.sin(giay * .3) * .05 + chuot.x * .16, 0)
    } else if (gpu) gpu.group.visible = gpu.den.visible = false
    bloom.strength = S.bloom; bloom.enabled = bac < 2 && S.bloom > .02
    for (const f of nghe) f({ S, gpu, camera, bung: bungMuot, giay, chang: t < .5 ? a.ten : b.ten })
    composer.render(dt)
  }
  let matCanh = false
  const api = {
    batDau() { if (chay || matCanh) return; chay = true; truoc = performance.now(); id = requestAnimationFrame(ve) }, dungLai() { chay = false; cancelAnimationFrame(id) },
    doLai: do_, nghe: f => nghe.add(f), tim: () => ({ bac, dpr, N, info: renderer.info.render, cham })
  }
  kichCo(); let hen; addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(kichCo, 120) })
  document.addEventListener('visibilitychange', () => document.hidden ? api.dungLai() : api.batDau())
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); matCanh = true; api.dungLai(); document.documentElement.classList.add('khong-gl') })
  canvas.addEventListener('webglcontextrestored', () => { matCanh = false; if (gpu) moiTruong(); document.documentElement.classList.remove('khong-gl'); kichCo(); api.batDau() })
  layHinh('26')
  const con = Object.keys(HINH).concat('2027'); const ranh = window.requestIdleCallback ?? (f => setTimeout(f, 60)); const nua = () => { const k = con.shift(); if (k) { layHinh(k); ranh(nua, { timeout: 1500 }) } else ranh(() => { if (gpu) return; moiGPU(); gpu.group.visible = gpu.den.visible = false }) }
  api.napDan = () => ranh(nua, { timeout: 800 })
  return api
}
