// Bản đồ Việt Nam bằng ánh sáng cho cảnh mở chương 1: đất liền, Hoàng Sa, Trường Sa bằng đám hạt;
// từ Hà Nội các đường truyền tỏa tới 34 tỉnh, thành phố và hai quần đảo.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import VN from './viet-nam.js'

const trong = (x, y, d) => { let c = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > y) !== (d[j][1] > y) && x < (d[j][0] - d[i][0]) * (y - d[i][1]) / (d[j][1] - d[i][1]) + d[i][0]) c = !c; return c }
const DAY = .2   // bề dày khối đất liền
const tamCum = ds => [ds.reduce((a, p) => a + p[0], 0) / ds.length, ds.reduce((a, p) => a + p[1], 0) / ds.length]
const HS = tamCum(VN.hoangSa), TS = tamCum(VN.truongSa), HN = VN.tinh[0]
export const NEO_BAN_DO = { haNoi: [...HN, .15], hoangSa: [HS[0], HS[1] - .34, .05], truongSa: [TS[0] + .1, Math.min(...VN.truongSa.map(p => p[1])) - .16, .05] }

export function banDo(n, rng = Math.random) {
  const viTri = new Float32Array(n * 3), sac = new Float32Array(n); let k = 0
  const dat = (x, y, z, s) => { if (k >= n) return; viTri[k * 3] = x; viTri[k * 3 + 1] = y; viTri[k * 3 + 2] = z; sac[k++] = s }
  const lech = r => (rng() + rng() - 1) * r
  // Viền trên, viền dưới và vách đứng
  const canh = [], luy = []; let tong = 0
  for (const v of VN.vung) for (let i = 1; i < v.length; i++) { const d = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]); canh.push([v[i - 1], v[i]]); luy.push(tong += d) }
  const nVien = n * .3 | 0
  for (let i = 0; i < nVien; i++) {
    const v = rng() * tong; let a = 0, b = luy.length - 1; while (a < b) { const m = a + b >> 1; luy[m] < v ? a = m + 1 : b = m }
    const [p, q] = canh[a], t = rng(), x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, o = rng()
    if (o < .62) dat(x + lech(.013), y + lech(.013), DAY + lech(.01), .56 + rng() * .3); else if (o < .84) dat(x + lech(.014), y + lech(.014), 0, .3 + rng() * .1); else dat(x, y, rng() * DAY, .22 + rng() * .14)
  }
  // Mặt đất: lưới chấm đều như bản mạch
  const B = .066, cham = []; for (const v of VN.vung) { const xs = v.map(p => p[0]), ys = v.map(p => p[1]); for (let y = Math.floor(Math.min(...ys) / B) * B; y < Math.max(...ys); y += B) for (let x = Math.floor(Math.min(...xs) / B) * B; x < Math.max(...xs); x += B) if (trong(x, y, v)) cham.push([x, y]) }
  const nDat = n * .3 | 0; for (let i = 0; i < nDat; i++) { const [x, y] = cham[i % cham.length], a = rng() * 6.283, r = Math.sqrt(rng()) * .013; const h = (Math.sin(x * 91.7 + y * 53.3) * 43758.5) % 1; dat(x + Math.cos(a) * r, y + Math.sin(a) * r, DAY, .3 + Math.abs(h) * .3) }
  // Hai quần đảo: mỗi đảo một chấm sáng có vòng
  const dao = [...VN.hoangSa, ...VN.truongSa], nDao = n * .045 | 0
  for (let i = 0; i < nDao; i++) { const [x, y] = dao[i % dao.length], a = rng() * 6.283, o = rng(); const r = o < .55 ? Math.sqrt(rng()) * .026 : .062 + lech(.004); dat(x + Math.cos(a) * r, y + Math.sin(a) * r, DAY * .5, o < .55 ? .8 + rng() * .15 : .5) }
  // Mặt biển: lưới kinh vĩ mờ
  while (k < n) { const doc = rng() < .5, o = (rng() * 15 | 0) / 14, t = rng(); const x = -3.6 + 7.4 * (doc ? o : t), y = -3.9 + 7.8 * (doc ? t : o); const xa = Math.hypot(x / 3.9, y / 4.1); if (xa > 1 || rng() < xa * .8) continue; dat(x + lech(.004), y + lech(.004), -.05, .03 + (1 - xa) * .1) }
  return { viTri, sac }
}

/** Đường truyền, vòng sáng và cột sáng. Gắn làm con của nhóm hạt nên xoay, dịch theo bản đồ. */
export function taoTruyen({ nhe = false } = {}) {
  const u = { uTime: { value: 0 }, uDi: { value: 0 }, uMo: { value: 0 } }, group = new THREE.Group(); group.visible = false
  const dich = [...VN.tinh.slice(1).map(p => [...p, 0]), [...HS, 1], [...TS, 1]]
  const cong = dich.map(([x, y, dao], i) => {
    const d = Math.hypot(x - HN[0], y - HN[1]), cao = .16 + d * .2, dong = Math.max(0, Math.min(1, (HN[1] - y - 1.2) / 2.5)) * (dao ? 0 : 1.05)   // đường vào miền Nam cong ra phía biển, chạy theo dáng chữ S
    const c = new THREE.CubicBezierCurve3(new THREE.Vector3(HN[0], HN[1], DAY), new THREE.Vector3(HN[0] + (x - HN[0]) * .22 + dong * .55, HN[1] + (y - HN[1]) * .22, DAY + cao), new THREE.Vector3(HN[0] + (x - HN[0]) * .78 + dong, HN[1] + (y - HN[1]) * .78, DAY + cao), new THREE.Vector3(x, y, dao ? DAY * .5 : DAY))
    const g = new THREE.TubeGeometry(c, nhe ? 26 : 48, dao ? .013 : .008, 4), m = g.attributes.position.count, a = new Float32Array(m * 3); for (let k = 0; k < m; k++) a.set([d / 6, (i * .618) % 1, dao], k * 3)
    g.setAttribute('a', new THREE.BufferAttribute(a, 3)); return g })
  const chung = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: u, side: THREE.DoubleSide }
  // a: x = khoảng cách từ Hà Nội (gần tới trước), y = lệch pha, z = 1 nếu là quần đảo
  const day = new THREE.Mesh(mergeGeometries(cong), new THREE.ShaderMaterial({ ...chung, vertexShader: 'attribute vec3 a; varying vec3 vA; varying float vX; void main(){ vA=a; vX=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uTime,uDi,uMo; varying vec3 vA; varying float vX;
      void main(){ float toi=clamp((uDi-vA.x*.55)/.4,0.,1.); if(vX>toi) discard; float dau=exp(-(toi-vX)*26.)*(1.-step(1.,toi));
        float x=fract(vX-uTime*(.16+vA.y*.1)-vA.y); float hat=pow(x,26.)*step(1.,toi);
        vec3 c=vec3(.16,.55,1.)*(.34+vA.z*.3)+vec3(1.,.82,.3)*(hat*1.7+dau*2.2); gl_FragColor=vec4(c*uMo,1.); }` }))
  // Vòng sáng ở mỗi nơi nhận, vòng lớn ở Hà Nội
  const vong = [[...HN, 0, .5, 2], ...dich.map(([x, y, dao]) => [x, y, Math.hypot(x - HN[0], y - HN[1]) / 6, dao ? .62 : .15, dao])].map(([x, y, d, r, loai], i) => { const g = new THREE.PlaneGeometry(r * 2, r * 2); g.translate(x, y, DAY + .01); const a = new Float32Array(12); for (let k = 0; k < 4; k++) a.set([d, (i * .37) % 1, loai], k * 3); g.setAttribute('a', new THREE.BufferAttribute(a, 3)); return g })
  const tron = new THREE.Mesh(mergeGeometries(vong), new THREE.ShaderMaterial({ ...chung, vertexShader: 'attribute vec3 a; varying vec3 vA; varying vec2 vU; void main(){ vA=a; vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float uTime,uDi,uMo; varying vec3 vA; varying vec2 vU;
      void main(){ float den=vA.z>1.5?smoothstep(0.,.05,uDi):smoothstep(.36,.46,uDi-vA.x*.55); float r=length(vU); float p=fract(uTime*(vA.z>.5?.34:.5)+vA.y);
        float song=exp(-pow((r-p)*(vA.z>.5?26.:12.),2.))*(1.-p); float loi=vA.z>.5&&vA.z<1.5?0.:exp(-r*r*(vA.z>1.5?90.:26.));
        vec3 c=mix(vec3(.35,.85,1.),vec3(1.,.84,.35),vA.z>1.5?1.:0.); gl_FragColor=vec4(c*(song*.9+loi*1.6)*den*uMo*step(r,1.),1.); }` }))
  // Cột sáng ở Hà Nội
  const cot = new THREE.Mesh(mergeGeometries([0, Math.PI / 2].map(g => { const p = new THREE.PlaneGeometry(.3, 1.7); p.rotateX(Math.PI / 2); p.rotateZ(g); p.translate(HN[0], HN[1], DAY + .85); return p })), new THREE.ShaderMaterial({ ...chung, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float uDi,uMo; varying vec2 vU; void main(){ float x=abs(vU.x-.5)*2.; float a=(exp(-x*x*40.)+exp(-x*x*6.)*.22)*pow(max(0.,1.-vU.y),1.6)*smoothstep(0.,.06,uDi); gl_FragColor=vec4(vec3(1.,.86,.5)*a*uMo*.9,1.); }' }))
  group.add(day, tron, cot); group.children.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 5 + i })
  return { group, capNhat(giay, di, mo) { u.uTime.value = giay; u.uDi.value = di; u.uMo.value = mo; group.visible = mo > .01 } }
}
