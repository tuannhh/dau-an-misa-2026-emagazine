// Số "26" pha lê: khối đùn từ đường nét phông SVN-Days, mạch dữ liệu chảy bên trong, tan thành hạt khi cuộn.
import * as THREE from 'three'
import NET from './duong-chu.js'
import { NHIEU } from './nhieu.glsl.js'

function hinhChu(chu) {
  const sp = new THREE.ShapePath(); const { lenh, hop } = NET[chu]
  for (const [k, ...v] of lenh) {
    if (k === 'M') sp.moveTo(v[0], -v[1]); else if (k === 'L') sp.lineTo(v[0], -v[1])
    else if (k === 'C') sp.bezierCurveTo(v[0], -v[1], v[2], -v[3], v[4], -v[5]); else if (k === 'Q') sp.quadraticCurveTo(v[0], -v[1], v[2], -v[3])
  }
  // Tự gom viền ngoài và lỗ theo quan hệ chứa nhau, không phụ thuộc chiều vẽ của phông.
  const vong = sp.subPaths.map(p => ({ p, d: p.getPoints(24) })).filter(o => o.d.length > 3)
  const chua = (a, b) => THREE.ShapeUtils && trong(b.d[0], a.d)
  const ngoai = vong.filter(v => !vong.some(o => o !== v && chua(o, v)))
  return { hop, hinh: ngoai.map(n => { const s = new THREE.Shape(n.d); s.holes = vong.filter(v => v !== n && chua(n, v)).map(v => new THREE.Path(v.d)); return s }) }
}
function trong(p, d) { let c = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i].y > p.y) !== (d[j].y > p.y) && p.x < (d[j].x - d[i].x) * (p.y - d[i].y) / (d[j].y - d[i].y) + d[i].x) c = !c; return c }

const V = /* glsl */`varying vec3 vP,vN,vC; varying float vY; uniform vec3 uCam;
void main(){ vP=position; vN=normal; vC=uCam; vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`
const F = /* glsl */`precision highp float; varying vec3 vP,vN,vC; varying float vY; uniform float uTime,uTan,uMo,uPhan; uniform int uBuoc;
${NHIEU}
float gan(vec3 q){ float a=1.-abs(2.*nhieu(q*1.55+vec3(0,0,uTime*.05))-1.); float b=1.-abs(2.*nhieu(q*1.9+11.3)-1.); return pow(a*b,11.); }
void main(){
  float r=nhieu(vP*1.7+3.)*.62+nhieu(vP*6.)*.38; if(r<uTan*1.15) discard;
  vec3 N=normalize(vN); vec3 V=normalize(vC-vP); if(!gl_FrontFacing) N=-N;
  float fr=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.4);
  vec3 R=refract(-V,N,1./1.34); vec3 q=vP; vec3 noi=vec3(0.); float w=1.;
  vec3 lam=vec3(.05,.42,1.), xanh=vec3(.22,.9,1.), tim=vec3(.46,.28,1.);
  for(int i=0;i<9;i++){ if(i>=uBuoc) break; q+=R*.13; float g=gan(q);
    float xung=.35+1.5*pow(.5+.5*sin(q.x*2.1+q.y*3.4-uTime*1.9),6.);
    noi+=mix(lam,xanh,clamp(g*1.4,0.,1.))*g*xung*w*1.35; noi+=mix(lam,tim,nhieu(q*.8+5.))*.026*w; w*=.86; }
  vec3 P=reflect(-V,N); float dai=smoothstep(.55,.62,P.y)*smoothstep(.86,.7,P.y)+.6*smoothstep(.1,.13,P.x)*smoothstep(.3,.2,P.x)*smoothstep(-.05,.3,P.y);
  vec3 c=noi+fr*mix(xanh,tim,.5+.5*sin(vP.x*1.1+vP.y))*1.05+dai*vec3(.5,.8,1.)*.2+vec3(.004,.02,.09);
  float mep=smoothstep(uTan*1.15+.07,uTan*1.15,r)*step(.001,uTan); c+=mep*vec3(.7,1.8,2.4);
  float a=uMo; if(uPhan>.5) a*=.16*smoothstep(.2,-2.5,vY);
  gl_FragColor=vec4(c*a,a*(.30+.35*fr)); }`

export function taoSo26({ nhe = false } = {}) {
  const { hinh, hop } = hinhChu('26'); const k = 5 / (hop[3] - hop[1])
  const g = new THREE.ExtrudeGeometry(hinh, { depth: 17, bevelEnabled: true, bevelThickness: 3.4, bevelSize: 2.6, bevelOffset: -1.2, bevelSegments: 2, curveSegments: 1 })
  g.translate(-(hop[0] + hop[2]) / 2, (hop[1] + hop[3]) / 2, -8.5); g.scale(k, k, k); g.computeVertexNormals()
  const u = { uTime: { value: 0 }, uTan: { value: 0 }, uMo: { value: 1 }, uPhan: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBuoc: { value: nhe ? 4 : 9 } }
  const lam = (them) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...u, ...them }, transparent: true, depthWrite: true, side: THREE.FrontSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })
  const group = new THREE.Group(); const khoi = new THREE.Mesh(g, lam({})); khoi.renderOrder = 2
  const canh = new THREE.LineSegments(new THREE.EdgesGeometry(g, 28), new THREE.LineBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); canh.renderOrder = 3
  const bong = new THREE.Mesh(g, lam({ uPhan: { value: 1 } })); bong.scale.y = -1; bong.position.y = -5.25; bong.material.side = THREE.BackSide; bong.material.depthWrite = false; bong.renderOrder = 1
  // Vệt dữ liệu bay quanh và xuyên qua con số
  const vet = [], CP = (a, b, ng, y, p) => new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => { const t = i / 64 * Math.PI * 2; return new THREE.Vector3(Math.cos(t) * a, Math.sin(t) * ng + y + Math.sin(t * 2 + p) * .35, Math.sin(t) * b) }), true)
  const vm = (toc, pha, mau) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: u.uTime, uMo: u.uMo, uC: { value: new THREE.Color(mau) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv; uniform float uTime,uMo; uniform vec3 uC; void main(){ float d=fract(vUv.x-uTime*${toc.toFixed(3)}+${pha.toFixed(2)}); float a=pow(d,7.)+.05; gl_FragColor=vec4(uC*a*uMo*2.4,1.); }` })
  for (const [a, b, ng, y, p, day, toc, mau] of [[5.6, 2.7, .9, .1, 0, .022, .11, 0x49d6ff], [4.9, 2.2, -1.5, -.2, 2, .013, .16, 0x9a7bff], [6.3, 3.3, .35, -1.5, 4, .012, .08, 0x2d8bff]]) {
    const m = new THREE.Mesh(new THREE.TubeGeometry(CP(a, b, ng, y, p), nhe ? 140 : 260, day, 6, true), vm(toc, p / 6, mau)); m.renderOrder = 4; vet.push(m) }
  group.add(bong, khoi, canh, ...vet)
  const im = new THREE.Matrix4()
  return { group, capNhat(giay, tan, mo, camera) {
    u.uTime.value = giay; u.uTan.value = tan; u.uMo.value = mo; canh.material.opacity = .55 * mo * Math.max(0, 1 - tan * 2.4)
    group.updateMatrixWorld(); u.uCam.value.copy(camera.position).applyMatrix4(im.copy(khoi.matrixWorld).invert()); group.visible = mo > .01 && tan < .99
  } }
}

/** Lấy mẫu điểm từ chữ (viền sắc, lòng thưa) để đám hạt ghép thành "26" hoặc "2027". */
export function diemChu(chu, n, cao = 5) {
  const { lenh, hop } = NET[chu]; const S = 6, m = 8; const w = Math.ceil((hop[2] - hop[0]) * S) + m * 2, h = Math.ceil((hop[3] - hop[1]) * S) + m * 2
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true })
  const X = x => (x - hop[0]) * S + m, Y = y => (y - hop[1]) * S + m; c.beginPath()
  for (const [k, ...v] of lenh) { if (k === 'M') c.moveTo(X(v[0]), Y(v[1])); else if (k === 'L') c.lineTo(X(v[0]), Y(v[1])); else if (k === 'C') c.bezierCurveTo(X(v[0]), Y(v[1]), X(v[2]), Y(v[3]), X(v[4]), Y(v[5])); else if (k === 'Q') c.quadraticCurveTo(X(v[0]), Y(v[1]), X(v[2]), Y(v[3])); else c.closePath() }
  c.fill('evenodd'); const d = c.getImageData(0, 0, w, h).data; const trongs = [], vien = []; const o = (x, y) => d[(y * w + x) * 4 + 3] > 127
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (o(x, y)) (o(x - 1, y) && o(x + 1, y) && o(x, y - 1) && o(x, y + 1) ? trongs : vien).push(x, y)
  const k = cao / (h - m * 2); const viTri = new Float32Array(n * 3), sac = new Float32Array(n)
  for (let i = 0; i < n; i++) { const v = i < n * .5; const ds = v ? vien : trongs; const j = (Math.random() * ds.length / 2 | 0) * 2
    viTri[i * 3] = (ds[j] + Math.random() - w / 2) * k; viTri[i * 3 + 1] = (h / 2 - ds[j + 1] - Math.random()) * k
    viTri[i * 3 + 2] = v ? (Math.random() < .7 ? (Math.random() < .5 ? -.55 : .55) : (Math.random() - .5) * 1.1) : (Math.random() - .5) * 1.1; sac[i] = v ? .72 + Math.random() * .28 : .12 + Math.random() * .4 }
  return { viTri, sac }
}
