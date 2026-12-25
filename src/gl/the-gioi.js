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
import { banDo, taoTruyen, NEO_BAN_DO } from './ban-do.js'
import { taoNo } from './no-sang.js'
import { dauAI, quang, napDauAI } from './dau-ai.js'
import { CHANG } from './chang.js'
import { tamMach, MACH } from './mach-nen.js'
import { NHIEU } from './nhieu.glsl.js'

const HINH = { viMach, banDo, dauAI, quang, ...HINH_GOC }

const SO = ['x','y','z','s','rx','ry','rz','lac','xoay','xoayY','mo','so26','gpu','ngay','bloom','tia','no','mach','sk'], MAU = ['toi','sang','c0','c1','c2']
const muot = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const noi = (a, b, t) => a + (b - a) * t

export function taoTheGioi(canvas, { nhe, giam }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })
  renderer.toneMapping = THREE.NeutralToneMapping
  let dpr = Math.min(devicePixelRatio || 1, nhe ? 1.5 : 1.6); renderer.setPixelRatio(dpr)
  const N = nhe ? 34000 : 96000
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 80); camera.position.z = 14
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }))
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .4, .55, .42)
  composer.addPass(new RenderPass(scene, camera)); if (!nhe) composer.addPass(bloom); composer.addPass(new OutputPass())

  // Nền chuyển màu
  const uNen = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, tam: { value: new THREE.Vector2(.5, .5) }, ti: { value: 1 }, ngay: { value: 0 }, t: { value: 0 }, uMach: { value: tamMach(renderer, { nhe }) }, gio: { value: 0 }, troi: { value: new THREE.Vector2() }, chuot: { value: new THREE.Vector3(.5, .5, 0) }, song: { value: new THREE.Vector3(.5, .5, 9) }, mach_: { value: 0 }, sk: { value: 0 }, skO: { value: new THREE.Vector4(0, 0, 1, 1) }, skF: { value: 0 }, uSk: { value: new THREE.DataTexture(new Uint8Array([10, 60, 200, 255]), 1, 1) }, m1: { value: new THREE.Color() }, m2: { value: new THREE.Color() } }
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uNen,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `varying vec2 u; uniform vec3 a,b; uniform vec2 tam; uniform float ti,ngay,t,gio,mach_,sk,skF; uniform vec4 skO; uniform sampler2D uSk; uniform vec2 troi; uniform vec3 chuot,song,m1,m2; ${NHIEU} ${MACH}
      void main(){ vec2 p=(u-tam)*vec2(ti,1.); float d=length(p); float g=exp(-d*d*mix(3.2,1.7,ngay)); g*=.8+.35*nhieu(vec3(p*1.8,t*.05)); float n=(bam(vec3(gl_FragCoord.xy,1.))-.5)/190.;
        vec3 c=mix(a,b,clamp(g*mix(.62,.95,ngay),0.,1.));
        // Mạch sống: đường mạch chìm, sáng lên quanh con trỏ và theo vòng sóng khi bấm; tín hiệu luôn chạy
        vec2 q=vec2((u.x-.5)*ti,u.y-.5);
        // Dải sáng mềm trôi chậm
        { float w=nhieu(vec3(q.x*.9+t*.03,q.y*1.6-t*.02+troi.y*.6,t*.035)), w2=nhieu(vec3(q.x*1.7-t*.02,q.y*.8+troi.y*.4+4.,t*.03+7.)); float dai=smoothstep(.05,.75,w)*.5+smoothstep(.1,.8,w2)*.5; c=mix(c+mix(m1,vec3(.05,.22,1.),.8)*dai*.055,mix(c,m1,dai*.05),ngay); }
        if(mach_>.01){ float dc=length((u-chuot.xy)*vec2(ti,1.)), gan=chuot.z*exp(-dc*dc*26.);
          float rs=length((u-song.xy)*vec2(ti,1.)); float vong=exp(-pow((rs-song.z*.95)*8.,2.))*exp(-song.z*1.4);
          float mep=smoothstep(.2,.7,length(q*vec2(.62,1.)));   // giữa màn hình dịu hơn mép để chữ dễ đọc
          vec3 gn=mach(q*.8+troi,gio); float yen=.3+.7*mep;
          float net=gn.y*.055*yen+gn.x*(gan*.16+vong*.5); float chay=gn.z*(.5*yen+gan*.7);
          vec3 l=m1*net+mix(m1,m2,.6)*chay;
          c=mix(c+l*mach_,mix(c,m1,clamp((net*.8+chay*.5)*mach_,0.,.8)),ngay);
        }
        // Tấm sáng cong hai bên như trong mẫu, rất mờ, trôi chậm theo trang
        { float bx=abs(q.x)/ti, m=smoothstep(.2,.5,bx); for(int i=0;i<2;i++){ float f=float(i); float y=fract(.5+q.y*.5+troi.y*.35+f*.47)*2.-1.; float d2=y-(.12+.5*bx*bx)*(q.x>0.?1.:.8)+f*.1; float vien=exp(-abs(d2)*190.)+exp(-abs(d2-.17)*190.); float trong_=smoothstep(0.,.01,d2)*smoothstep(.18,.17,d2);
            vec3 l=vec3(.08,.36,1.)*(vien*.26+trong_*.035)*m*(1.-smoothstep(.75,.98,abs(y))); c=mix(c+l,mix(c,m1,(vien*.1+trong_*.02)*m),ngay); } }
        // Sân khấu ở bìa: ảnh nền đặt sao cho mặt bục nằm ngay dưới chân số 26
        if(sk>.004){ vec2 s=(u-skO.xy)*skO.zw; float f=mix(1.,smoothstep(.0,.22,s.y)*smoothstep(1.,.72,s.y),skF); c=mix(c,texture2D(uSk,clamp(s,.002,.998)).rgb,sk*f); }
        // Bù phần nén sáng của NeutralToneMapping để nền ban ngày trắng thật
        float d1=min(max(c.r,max(c.g,c.b)),.985); float d2=d1<.76?d1:.0576/(1.-d1)+.52; c=c*mix(1.,d2/max(d1,1e-3),ngay)+.04*ngay;
        gl_FragColor=vec4(c+n,1.); }` })); nen.frustumCulled = false; nen.renderOrder = -10; scene.add(nen)

  // Đám hạt
  const geo = new THREE.BufferGeometry(), rnd = new Float32Array(N * 4); for (let i = 0; i < rnd.length; i++) rnd[i] = Math.random(); geo.setAttribute('rnd', new THREE.BufferAttribute(rnd, 4))
  const u = { uT: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uMo: { value: 1 }, uNgay: { value: 0 }, uChuot: { value: new THREE.Vector3(99, 99, 0) }, uLuc: { value: 0 }, uNo: { value: 0 }, c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } }
  const hat = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`attribute vec3 vB; attribute float sA,sB; attribute vec4 rnd; uniform float uT,uTime,uPx,uLuc,uNgay,uNo; uniform vec3 uChuot; varying float vS,vM; ${NHIEU}
      void main(){ float t=smoothstep(rnd.x*.42,.58+rnd.x*.42,uT); vec3 p=mix(position,vB,t); float bay=sin(t*3.14159);
        vec3 h=nhieu3(p*.42+vec3(0.,uTime*.12,rnd.y)); p+=bay*(h*2.3+vec3(-p.y,p.x,0.)*.28*(rnd.z-.2));
        p+=h*.018*(1.+rnd.w); vec3 tu=p-uChuot; float l=length(tu.xy); p+=normalize(tu+1e-4)*uLuc*exp(-l*l*1.3)*(.35+rnd.y*.5);
        { vec3 xa=p-vec3(0.,-.1,-3.6); float dx=length(xa); p+=(xa/(dx+.2)+h*.35)*uNo*(1.2+rnd.w*3.4)*exp(-dx*.12); }
        vS=mix(sA,sB,t); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m;
        float lap=.75+.25*sin(uTime*(1.+rnd.z*2.)+rnd.w*40.); vM=lap*(1.+bay*.5); gl_PointSize=clamp(uPx*(.5+1.5*vS*vS+rnd.y*.5)*mix(1.,1.15,uNgay)/-m.z,1.,26.); }`,
    fragmentShader: /* glsl */`uniform vec3 c0,c1,c2; uniform float uMo,uNgay; varying float vS,vM;
      void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.08,d); vec3 c=vS<.5?mix(c0,c1,vS*2.):mix(c1,c2,vS*2.-1.);
        a*=uMo*vM*mix(.22+.62*vS,.42+.5*vS,uNgay); gl_FragColor=vec4(c*a*mix(1.15,1.,uNgay),a*uNgay); }` }))
  hat.frustumCulled = false; const nhom = new THREE.Group(); const truyen = taoTruyen({ nhe }), no = taoNo(); nhom.add(hat, truyen.group, no.group); scene.add(nhom)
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
    const ket = HINH[ten] ? HINH[ten](N) : diemChu(ten, N, ten === '26' ? 5 : 4.2); if (!ket) return layHinh('mangLuoi'); const { viTri, sac } = ket, p = new Float32Array(N * 3), s = new Float32Array(N)
    for (let i = 0; i < N; i++) { const j = hoanVi[i]; p[i*3] = viTri[j*3]; p[i*3+1] = viTri[j*3+1]; p[i*3+2] = viTri[j*3+2]; s[i] = sac[j] }
    return (kho[ten] = { p: new THREE.BufferAttribute(p, 3), s: new THREE.BufferAttribute(s, 1) })
  }
  const so26 = taoSo26({ nhe }); scene.add(so26.group)
  const moiTruong = () => { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .42; pm.dispose() }
  let gpu = null; const moiGPU = () => { if (gpu) return gpu; moiTruong()
    gpu = taoGPU({ chatLuong: nhe ? 'thap' : 'cao' }); const l1 = new THREE.DirectionalLight(0xcfe6ff, 1.1); l1.position.set(4, 7, 6); const l2 = new THREE.PointLight(0x7a5cff, 60, 30); l2.position.set(-6, 1, 3); gpu.den = new THREE.Group(); gpu.den.add(l1, l2); scene.add(gpu.den, gpu.group); renderer.compile(scene, camera); return gpu }

  // Bảng chặng
  let cho = [], vh = 1, dung = null
  const S = {}, mA = {}, mB = {}; let coSk = 0
  // Cụm chữ ở bìa tự tính cỡ và chỗ đứng theo màn hình; trang nhận lại vị trí qua biến --bia-day, --bia-rong để xếp chữ bên dưới.
  const bia = { s: 1, y: .5, rx: 0, ry: 0, mx: 0, my: 0, vao: giam ? 2 : 0, cho: false }
  const SK = { x: 0, y: 0, w: 1, h: 1 }   // khung ảnh sân khấu trên màn hình, px
  function xepBia(w, h) { const c = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z, px = c / h, doc = w / h < .85, thap = h < 520
    // Màn dọc: số, cụm chữ và bốn chương chia nhau chiều cao; chỗ dư dồn bớt lên trên cho cân
    const tiLe = so26.cao / so26.rong, chan = w > 600 ? 300 : 200, t0 = Math.max(116, h * .19), caoDoc = Math.min(w * .76 * tiLe, 580 * tiLe, (h - t0 - chan) / 1.8), du = Math.max(0, h - t0 - chan - caoDoc * 1.8)
    const tren = doc ? t0 + du * .45 : thap ? h * .2 : Math.max(118, h * .178), caoSo = doc ? caoDoc : Math.min(h * (thap ? .4 : .405), w * .4 * tiLe)
    bia.s = caoSo * px / so26.cao; bia.y = c / 2 - (tren + caoSo / 2) * px
    const day = tren + caoSo, rongSo = caoSo * so26.rong / so26.cao
    SK.w = doc ? Math.max(w * 1.9, rongSo * 2.6) : Math.max(w, rongSo * 2.35, day / .6 * 1.5, (h - day) / .4 * 1.5); SK.h = SK.w / 1.5; SK.x = (w - SK.w) / 2; SK.y = day - SK.h * .605
    uNen.skO.value.set(SK.x / w, 1 - (SK.y + SK.h) / h, w / SK.w, h / SK.h); uNen.skF.value = doc ? 1 : 0
    const g = document.documentElement.style; for (const [k, v] of Object.entries({ '--bia-tren': tren, '--bia-day': day, '--bia-rong': rongSo, '--don': caoSo / so26.cao, '--chan-bia': chan + 10, '--skx': SK.x, '--sky': SK.y, '--skw': SK.w, '--skh': SK.h })) g.setProperty(k, v.toFixed(2) + 'px') }
  const thongSo = (ten) => { const k = CHANG[ten]; if (ten === 'bia') return { ...k, x: 0, y: bia.y, s: bia.s * so26.cao / 5 }; let o = dung && k.dt ? { ...k, ...k.dt } : k; if (ten === 'ava' && !dung && vh < 520) o = { ...o, xr: .457, s: .74, vua: .1, neo: k.dt.neo }; else if (!dung && camera.aspect < 1.6 && ten !== 'ava' && o.xr == null && o.x > 2 && o.mo > 0) { const g = camera.aspect / 1.6; o = { ...o, x: o.x * g, s: o.s * g } }   // máy xoay ngang: đồng hồ đứng sau linh vật
    if (o.xr == null) return o; const nua = Math.tan(camera.fov * Math.PI / 360) * camera.position.z * camera.aspect, x = o.xr * nua; const thap = dung && vh < 700; return { ...o, x, y: o.y + (thap ? .75 : 0), s: Math.min(o.s, (nua * .98 - x) / o.vua) * (thap ? .8 : 1) } }
  const mauCache = new Map(), mau = h => mauCache.get(h) ?? (mauCache.set(h, new THREE.Color(h)), mauCache.get(h))
  // Chặng có 'neo' [bộ chọn, 0 mép trên .. 1 mép dưới]: hình đi theo phần tử đó, y là khoảng lệch lên trên
  const mocNeo = ten => { const n = thongSo(ten).neo, el = n && document.querySelector(n[0]); if (!el) return null; const r = el.getBoundingClientRect(); return r.top + scrollY + r.height * n[1] }
  function do_() {
    vh = innerHeight; dung = innerWidth / innerHeight < .85
    cho = [...document.querySelectorAll('[data-chang]')].map(el => { const r = el.getBoundingClientRect(); return { ten: el.dataset.chang, tren: r.top + scrollY, duoi: r.bottom + scrollY, neo: mocNeo(el.dataset.chang), el } }).sort((a, b) => a.tren - b.tren)
  }
  function kichCo() { const w = innerWidth, h = canvas.clientHeight || innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2); u.uPx.value = h * dpr / 41; uNen.ti.value = w / h; xepBia(w, h); do_() }

  const chuot = { x: 0, y: 0, mx: 0, my: 0, luc: 0 }
  if (!nhe && !giam) addEventListener('pointermove', e => { chuot.mx = e.clientX / innerWidth * 2 - 1; chuot.my = 1 - e.clientY / innerHeight * 2; chuot.luc = 1; chuot.co = true }, { passive: true }); if (!giam) addEventListener('pointerdown', e => { uNen.song.value.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight, 0) }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { chuot.co = false })
  const nghe = new Set(); let dau = performance.now(), giay = 0, truoc = 0, chay = false, id = 0, cham = 0, khung = 0, bac = 0, bungMuot = 0, diTia = 0, tuNo = 99, cuonCu = scrollY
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
    // Hình có 'neo' hoặc 'cuon' trôi theo trang để không bao giờ nằm sau chữ
    const px = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z / vh, troi = (k, z) => z.neo != null ? (scrollY + vh / 2 - z.neo) * px : k.cuon ? (scrollY - z.tren) * px : 0
    nhom.position.set(S.x, S.y + noi(troi(A, a), troi(B, b), e), S.z); nhom.scale.setScalar(S.s); nhom.rotation.set(S.rx + Math.sin(giay * .23) * S.lac * .4 - chuot.y * .1, S.ry + Math.sin(giay * .31) * S.lac + (A.xoayY || B.xoayY ? giay * noi(A.xoayY || B.xoayY || 0, B.xoayY || A.xoayY || 0, e) : 0) + chuot.x * .14, S.rz + giay * noi(A.xoay || 0, B.xoay || 0, e))
    u.uT.value = A.hinh === B.hinh ? 0 : tm; u.uTime.value = giay; u.uMo.value = S.mo; u.uNgay.value = S.ngay
    u.c0.value.copy(mA.c0); u.c1.value.copy(mA.c1); u.c2.value.copy(mA.c2)
    nhom.updateMatrixWorld(); v3.set(chuot.mx, chuot.my, .5).unproject(camera).sub(camera.position).normalize(); const kc = (S.z - camera.position.z) / v3.z; v3.multiplyScalar(kc).add(camera.position).applyMatrix4(im.copy(nhom.matrixWorld).invert()); u.uChuot.value.copy(v3); u.uLuc.value = chuot.luc * .9
    uNen.a.value.copy(mA.toi); uNen.b.value.copy(mA.sang); uNen.ngay.value = S.ngay; uNen.t.value = giay; v3.set(S.x, S.y, 0).project(camera); uNen.tam.value.set(v3.x * .5 + .5, v3.y * .5 + .5)
    // Nền mạch: trôi chậm hơn trang, cuộn nhanh thì tín hiệu chạy nhanh theo
    { const dc = Math.min(400, Math.abs(scrollY - cuonCu)); cuonCu = scrollY; if (!giam) uNen.gio.value += dt + dc / vh * .55; uNen.troi.value.set(chuot.x * .012, -scrollY / vh * .3 + chuot.y * .012); uNen.mach_.value = S.mach * (dung ? .6 : 1); uNen.sk.value = coSk * S.sk * (1 - muot(.3, 1, scrollY / vh)); coSk = Math.min(1, coSk + (uNen.uSk.value.image.width > 1 ? dt * 1.8 : 0)); uNen.m1.value.copy(mA.c1); uNen.m2.value.copy(mA.c2); uNen.song.value.z += dt
      const l = uNen.chuot.value; l.x += (chuot.mx * .5 + .5 - l.x) * kChuot * 1.6; l.y += (chuot.my * .5 + .5 - l.y) * kChuot * 1.6; l.z += ((chuot.co ? 1 : 0) - l.z) * kChuot }
    // Bìa: cụm chữ nghiêng theo chuột, kéo ngang để xoay, vỡ thành 26 mảnh khi cuộn đi
    const tan = S.so26 > .01 ? Math.max(1 - S.so26, muot(.12, .98, scrollY / vh)) : 1, tanH = giam ? 0 : muot(.02, 1, tan); if (bia.cho) bia.vao = Math.min(2, bia.vao + dt * .62)
    { const l = 1 - Math.exp(-dt * 5); bia.ry += (bia.my - bia.ry) * l; bia.rx += (bia.mx - bia.rx) * l; if (!bia.giu) { bia.my *= Math.exp(-dt * 1.6); bia.mx *= Math.exp(-dt * 1.6) } }
    so26.group.position.set(0, bia.y, 0); so26.group.scale.setScalar(bia.s); so26.group.rotation.set(-chuot.y * .08 + bia.rx, Math.sin(giay * .35) * .035 + chuot.x * .16 + bia.ry, 0)
    if (S.so26 > .01) { so26.group.updateMatrixWorld(); const c = nhe ? { x: 99, y: 99 } : so26.tia(chuot.mx, chuot.my, camera); so26.capNhat(giay, dt, { tan: tanH, mo: giam ? S.so26 : 1, vao: bia.vao, chuot: c, luc: giam || nhe || !chuot.co ? 0 : 1, tinh: giam })
      u.uMo.value = Math.max(S.mo, muot(.1, .6, tan) * .9 * (1 - muot(.8, 1, tan)) + S.mo); if (A.hinh === B.hinh) nhom.rotation.y = noi(so26.group.rotation.y, nhom.rotation.y, muot(.2, 1, tan)) } else so26.group.visible = false
    // Bản đồ mở chương 1 và vụ nổ sáng ở đoạn kết
    if (S.tia > .01) { diTia = giam ? 1.4 : Math.min(1.6, diTia + dt * (S.tia > .3 ? .5 : -.9)); diTia = Math.max(0, diTia) } else diTia = 0
    truyen.capNhat(giay, diTia, S.tia > .01 ? Math.min(1, S.tia * 1.3) : 0)
    tuNo += dt; u.uNo.value = giam ? 0 : no.capNhat(giay, tuNo, muot(.7, 1, S.no))
    // GPU B300
    const cg = cho.find(k => k.ten === 'gpu')
    if (cg && S.gpu > .001) { const g = moiGPU(); const tl = muot(cg.tren + vh * .35, cg.duoi - vh * .95, scrollY + vh * .5) ; bungMuot += (tl - bungMuot) * (giam ? 1 : 1 - Math.exp(-dt * 7)); g.group.visible = g.den.visible = true
      const ra = (scrollY - (cg.duoi - vh)) * px   // hết cảnh ghim thì khối GPU trôi lên cùng trang
      g.capNhat(bungMuot, giay); const hepNgang = dung ? 1 : Math.min(1, camera.aspect / 1.6); const co = (dung ? .45 : .94 * hepNgang ** 1.6) * noi(1.08, .98, bungMuot) * (.7 + .3 * S.gpu); g.group.scale.setScalar(co); g.group.position.set(dung ? -.1 - .62 * bungMuot : 2.4 * hepNgang ** 2 - (vh < 520 ? .35 : 0), (dung ? (vh < 700 ? 1.4 : 1.2) : -.1) + (ra > 0 ? ra : (S.gpu - 1) * 6), 0); g.group.rotation.set(.62 - bungMuot * .22 - chuot.y * .1, -.5 + bungMuot * .95 + Math.sin(giay * .3) * .05 + chuot.x * .34, 0)
    } else if (gpu) gpu.group.visible = gpu.den.visible = false
    bloom.strength = S.bloom; bloom.enabled = bac < 2 && S.bloom > .02
    for (const f of nghe) f({ S, gpu, camera, nhom, bung: bungMuot, giay, chang: t < .5 ? a.ten : b.ten })
    composer.render(dt)
  }
  let matCanh = false
  const api = {
    batDau() { if (chay || matCanh) return; chay = true; truoc = performance.now(); id = requestAnimationFrame(ve) }, dungLai() { chay = false; cancelAnimationFrame(id) },
    /** Điều khiển cụm chữ ở bìa. */
    bia: { mo: () => { bia.cho = true }, anh: url => new THREE.TextureLoader().load(url, t => so26.datAnh(t)), chon: so26.chon, sangKhoang: so26.sangKhoang, song: so26.song,
      tia: (x, y) => so26.tia(x / innerWidth * 2 - 1, 1 - y / (canvas.clientHeight || innerHeight) * 2, camera), sanKhau: url => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.SRGBColorSpace; uNen.uSk.value = t }), banSau: url => new THREE.TextureLoader().load(url, so26.datSau),
      // dung: đứng trên sàn, không nghiêng theo cụm số
      diem: (x, y, z = 0, dung = false) => { v3.set(x, y, z); dung ? v3.multiplyScalar(bia.s).setY(v3.y + bia.y) : v3.applyMatrix4(so26.group.matrixWorld); v3.project(camera); return { x: (v3.x * .5 + .5) * innerWidth, y: (.5 - v3.y * .5) * (canvas.clientHeight || innerHeight) } }, tamManh: so26.tamManh, vao: () => bia.vao,
      xoay: (dx, dy, giu) => { bia.giu = giu; bia.my = Math.max(-1.1, Math.min(1.1, bia.my + dx)); bia.mx = Math.max(-.5, Math.min(.5, bia.mx + dy)) }, tha: () => { bia.giu = false } },
    /** Vụ nổ sáng ở cổng 2027. */
    no: () => { tuNo = 0 },
    /** Neo trên bản đồ (haNoi, hoangSa, truongSa) ra điểm trên màn hình. */
    neoBanDo: ten => { v3.set(...NEO_BAN_DO[ten]).applyMatrix4(nhom.matrixWorld).project(camera); return { x: (v3.x * .5 + .5) * innerWidth, y: (.5 - v3.y * .5) * (canvas.clientHeight || innerHeight) } },
    doLai: do_, nghe: f => nghe.add(f), tim: () => ({ bac, dpr, N, info: renderer.info.render, cham })
  }
  kichCo(); let hen; addEventListener('resize', () => { clearTimeout(hen); hen = setTimeout(kichCo, 120) })
  document.addEventListener('visibilitychange', () => document.hidden ? api.dungLai() : api.batDau())
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); matCanh = true; api.dungLai(); document.documentElement.classList.add('khong-gl') })
  canvas.addEventListener('webglcontextrestored', () => { matCanh = false; if (gpu) moiTruong(); document.documentElement.classList.remove('khong-gl'); kichCo(); api.batDau() })
  layHinh('26')
  napDauAI().then(() => { hA = hB = '' }, () => {}); const con = [...new Set(Object.values(CHANG).map(k => k.hinh))].filter(k => k !== 'dauAI' && k !== '26'); const ranh = window.requestIdleCallback ?? (f => setTimeout(f, 60)); const nua = () => { const k = con.shift(); if (k) { layHinh(k); ranh(nua, { timeout: 1500 }) } else ranh(() => { if (gpu) return; moiGPU(); gpu.group.visible = gpu.den.visible = false }) }
  api.napDan = () => ranh(nua, { timeout: 800 })
  return api
}
