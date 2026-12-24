// Cụm "DẤU ẤN MISA 26": 26 mảnh pha lê ghép thành số 26, mỗi mảnh là một dấu ấn có ảnh thật bên trong; dòng chữ đùn khối cùng bề ngang.
// Mọi chuyển động (bay vào ghép, nổi theo chuột, sóng khi bấm, vỡ ra khi cuộn) chạy trong vertex shader, vẽ một lượt.
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import NET from './duong-chu.js'
import BIA from './manh-26.js'

const COT = 6, HANG = 5   // lưới ảnh trong bia-tam.jpg, xem cong-cu/ghep-tam-bia.mjs
const V = /* glsl */`attribute vec3 aTam; attribute vec2 aMa; // aMa: số thứ tự (0-25 là mảnh, từ 26 là chữ), loại mặt (0 trước, 1 cạnh)
uniform float uTime,uVao,uTan,uLuc,uSong; uniform vec2 uChuot,uSongO; uniform float uBat[26],uSang[26];
varying vec3 vN,vV,vQ; varying vec2 vG; varying float vB,vS,vMat,vMa,vMo;
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
vec3 h3(float n){ return vec3(h1(n),h1(n+31.),h1(n+67.))*2.-1.; }
mat3 quay(vec3 a,float g){ float c=cos(g),s=sin(g),k=1.-c; return mat3(c+a.x*a.x*k,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.y*a.z*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k); }
void main(){
  float ma=aMa.x; int id=int(ma+.5); float laChu=step(25.5,ma); vec3 r=h3(ma+1.);
  float tre=laChu>.5?.52+(ma-26.)*.022:ma*.021; float v=clamp((uVao-tre)/.4,0.,1.); float q=v-1.; float a=1.+2.1*q*q*q+1.1*q*q; a=v<=0.?0.:a;
  float e=smoothstep(h1(ma)*.3,.72+h1(ma)*.28,uTan); e*=e;
  float bat=id<26?uBat[id]:0.; vS=id<26?uSang[id]:1.; vB=bat;
  float d=distance(aTam.xy,uChuot); float nam=exp(-d*d*.55)*uLuc;
  float w=(distance(aTam.xy,uSongO)-uSong*7.5)*1.3; float song=exp(-w*w)*exp(-uSong*1.7);
  float goc=(1.-a)*(2.2+r.x)*(laChu>.5?.6:1.)+e*(2.4+r.y*1.6)+song*.35; vec3 truc=normalize(r+vec3(.01,.3,.1));
  mat3 R=quay(truc,goc);
  vec3 p=R*(position*(1.+bat*.07));
  p+=aTam; p.z+=bat*.62+nam*.34+song*.75+sin(uTime*.8+ma*1.7)*.022;
  p+=(1.-a)*(r*vec3(7.,5.,3.)+vec3(aTam.xy*.8,6.));
  p+=e*(normalize(vec3(aTam.xy*vec2(.7,1.),.2)+r*.55)*7.5+vec3(0.,0.,3.5*r.z));
  vN=normalMatrix*(R*normal); vec4 m=modelViewMatrix*vec4(p,1.); vV=-m.xyz; vQ=position; vG=aTam.xy+position.xy; vMat=aMa.y; vMa=ma; vMo=smoothstep(0.,.25,v)*(1.-smoothstep(.55,.95,uTan));
  gl_Position=projectionMatrix*m; }`
const F = /* glsl */`precision highp float; uniform sampler2D uAnh; uniform float uCo,uTime,uMo,uQuet,uCao,uHoa; uniform vec2 uChuot; uniform float uLuc;
varying vec3 vN,vV,vQ; varying vec2 vG; varying float vB,vS,vMat,vMa,vMo;
// Phòng chụp ảo: hộp sáng trên cao, vệt tím bên trái, vệt xanh ngọc bên phải
vec3 phong(vec3 r){ vec3 c=mix(vec3(.004,.02,.16),vec3(.02,.17,.75),smoothstep(-.9,.45,r.y));
  c+=vec3(.6,.86,1.)*1.15*smoothstep(.42,.86,r.y); c+=vec3(.42,.2,1.)*.8*smoothstep(.45,.95,-r.x); c+=vec3(.05,.72,1.)*.9*smoothstep(.45,.95,r.x); return c; }
void main(){ float ma=floor(vMa+.5);
  vec3 N=normalize(vN),V=normalize(vV); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N); float fr=pow(1.-clamp(dot(N,V),0.,1.),3.);
  float quet=vG.x*.52+vG.y*.85; float vet=exp(-pow((quet-uQuet)*1.5,2.)); float den=exp(-dot(vG-uChuot,vG-uChuot)*.5)*uLuc; vec3 c;
  if(ma>25.5){ // chữ: băng sáng, cạnh thủy tinh xanh
    float y=clamp(vG.y/uHoa,0.,1.3);
    if(vMat<.5){ c=mix(vec3(.42,.74,1.),vec3(.93,.97,1.),smoothstep(-.05,.62,y)); c+=vec3(.4,.7,1.)*(vet*.6+den*.3); }
    else c=phong(R)*.8+fr*vec3(.1,.5,1.)*.5+vec3(.0,.045,.34);
  } else {
    float g=clamp(vG.y/uCao+.5,0.,1.);
    vec3 nen=mix(vec3(.004,.045,.46),vec3(.02,.27,.92),smoothstep(0.,1.05,g+vG.x*.03)); float le=mod(ma*7.,5.)/5.; nen*=.8+.42*le; // mỗi mảnh sáng tối hơi khác nhau như mặt pha lê
    if(vMat<.5){
      vec2 o=vec2(mod(ma,${COT}.),floor(ma/${COT}.+.01)); vec2 uv=clamp(vQ.xy/1.32*vec2(.6667,1.)+.5,.02,.98); uv=(vec2(o.x,${HANG - 1}.-o.y)+uv)/vec2(${COT}.,${HANG}.);
      vec3 a=texture2D(uAnh,uv).rgb*uCo; float l=dot(a,vec3(.25,.6,.15)); float bat=clamp(vB,0.,1.);
      vec3 kinh=nen*(.42+l*1.25)+vec3(.10,.42,.85)*pow(l,1.5)*.55; kinh+=phong(normalize(R+vec3(vQ.xy*.5,0.)))*.10; kinh*=1.-.28*smoothstep(.15,.75,length(vQ.xy+vec2(-.12,.16)));
      c=mix(kinh,a*.94+vec3(.0,.01,.03),bat*uCo);
      c+=vec3(.25,.65,1.)*(vet*.34*(1.-bat*.7)+den*.14*(1.-bat));
    } else { c=phong(R)*(.95+vB*.7)+nen*.4+fr*vec3(.25,.75,1.)*.7+vec3(.1,.55,1.)*vB*.5; c+=vec3(.35,.75,1.)*vet*.4; }
    c*=mix(.16,1.,vS);
  }
  float a=uMo*vMo; gl_FragColor=vec4(c*a,a); }`

const hinh = d => d.flatMap(pl => { const s = new THREE.Shape(pl[0].map(p => new THREE.Vector2(...p))); s.holes = pl.slice(1).map(v => new THREE.Path(v.map(p => new THREE.Vector2(...p)))); return s })
function dunKhoi(o, ma, day, vat) {
  let g = new THREE.ExtrudeGeometry(hinh(o.d), { depth: day, bevelEnabled: true, bevelThickness: vat, bevelSize: vat, bevelOffset: -vat, bevelSegments: 3, curveSegments: 1 })
  g.translate(-o.t[0], -o.t[1], -day); const n = g.attributes.position.count, tam = new Float32Array(n * 3), loai = new Float32Array(n * 2)
  for (const { start, count, materialIndex } of g.groups) for (let i = start; i < start + count; i++) { tam.set([o.t[0], o.t[1], 0], i * 3); loai.set([ma, materialIndex], i * 2) }
  g.clearGroups(); g.deleteAttribute('uv'); g = toCreasedNormals(g, .7); g.setAttribute('aTam', new THREE.BufferAttribute(tam, 3)); g.setAttribute('aMa', new THREE.BufferAttribute(loai, 2)); return g
}

export function taoSo26({ nhe = false } = {}) {
  const LECH = BIA.cao / 2 + .3   // đáy chữ so với tâm số
  const u = { uTime: { value: 0 }, uVao: { value: 0 }, uTan: { value: 0 }, uLuc: { value: 0 }, uSong: { value: 9 }, uChuot: { value: new THREE.Vector2(99, 99) }, uSongO: { value: new THREE.Vector2() }, uBat: { value: new Float32Array(26) }, uSang: { value: new Float32Array(26).fill(1) },
    uAnh: { value: new THREE.DataTexture(new Uint8Array([90, 120, 160, 255]), 1, 1) }, uCo: { value: 0 }, uMo: { value: 1 }, uQuet: { value: -9 }, uCao: { value: BIA.cao }, uHoa: { value: BIA.hoa } }
  u.uAnh.value.needsUpdate = true
  const vatLieu = them => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...u, ...them }, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })
  const so = new THREE.Mesh(mergeGeometries(BIA.manh.map((o, i) => dunKhoi(o, i, .62, .055))), vatLieu({}))
  const uChuC = { value: new THREE.Vector2(99, 99) }, uSongC = { value: new THREE.Vector2(99, 99) }
  const chu = new THREE.Mesh(mergeGeometries(BIA.chu.map((o, i) => dunKhoi(o, 26 + i, .3, .028))), vatLieu({ uChuot: uChuC, uSongO: uSongC })); chu.position.set(0, LECH, .2)
  so.frustumCulled = chu.frustumCulled = false; so.renderOrder = 2; chu.renderOrder = 3
  // Hai vệt dữ liệu bay vòng quanh, một trước một sau
  const vet = [[5.3, 2.6, .8, 0, .02, .12, 0x49d6ff], [5.9, 3.1, -.9, 2.4, .013, .08, 0x9a7bff]].map(([a, b, ng, p, day, toc, mau]) => {
    const duong = new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => { const t = i / 64 * Math.PI * 2; return new THREE.Vector3(Math.cos(t) * a, Math.sin(t) * ng + Math.sin(t * 2 + p) * .3 - .2, Math.sin(t) * b) }), true)
    const m = new THREE.Mesh(new THREE.TubeGeometry(duong, nhe ? 120 : 240, day, 5, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: u.uTime, uMo: { value: 1 }, uC: { value: new THREE.Color(mau) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime,uMo; uniform vec3 uC; void main(){ float d=fract(vUv.x-uTime*${toc}); gl_FragColor=vec4(uC*(pow(d,9.)*2.2+.018)*uMo,1.); }` })); m.renderOrder = 4; return m })
  const group = new THREE.Group(); group.add(so, chu, ...vet)
  const muc = new Float32Array(26), mucSang = new Float32Array(26).fill(1), im = new THREE.Matrix4(), v3 = new THREE.Vector3(), g3 = new THREE.Vector3()
  const trong = (x, y, d) => { let c = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > y) !== (d[j][1] > y) && x < (d[j][0] - d[i][0]) * (y - d[i][1]) / (d[j][1] - d[i][1]) + d[i][0]) c = !c; return c }
  let dangSong = 9
  return { group, rong: BIA.rong, cao: BIA.cao, dinh: LECH + BIA.tren,
    datAnh(tx) { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; u.uAnh.value = tx; u.uCo.value = .001 },
    /** Bật màu thật cho một mảnh (-1: không mảnh nào). */
    chon(i) { muc.fill(0); if (i >= 0) muc[i] = 1 },
    /** Làm sáng các mảnh từ tu đến den (đánh số 1-26), làm tối phần còn lại. */
    sangKhoang(tu, den) { for (let i = 0; i < 26; i++) { const o = !tu || (i + 1 >= tu && i + 1 <= den); mucSang[i] = o ? 1 : 0; if (tu) muc[i] = o ? .75 : 0 } if (!tu) muc.fill(0) },
    song(x, y) { u.uSongO.value.set(x, y); uSongC.value.set(x, y - LECH); dangSong = 0 },
    /** Điểm trên màn hình (tọa độ -1..1) chạm vào chỗ nào của số 26: { x, y, i }, i = -1 nếu ngoài nét. */
    tia(nx, ny, camera) { im.copy(so.matrixWorld).invert(); v3.set(nx, ny, .5).unproject(camera).applyMatrix4(im); g3.copy(camera.position).applyMatrix4(im); const t = (.06 - g3.z) / (v3.z - g3.z), x = g3.x + (v3.x - g3.x) * t, y = g3.y + (v3.y - g3.y) * t
      return { x, y, i: BIA.manh.findIndex(m => m.d.some(pl => trong(x, y, pl[0]))) } },
    tamManh: i => BIA.manh[i].t,
    chieu(i, camera) { const [x, y] = BIA.manh[i].t; v3.set(x, y, .6).applyMatrix4(so.matrixWorld).project(camera); return { x: v3.x * .5 + .5, y: .5 - v3.y * .5 } },
    capNhat(giay, dt, { tan, mo, vao, chuot, luc, tinh }) {
      u.uTime.value = giay; u.uTan.value = tan; u.uMo.value = mo; u.uVao.value = vao; dangSong += dt; u.uSong.value = tinh ? 9 : dangSong
      u.uQuet.value = ((giay * .42) % 1 * 1 + Math.floor(giay * .42) % 3) * 11 - 7; if (tinh) u.uQuet.value = -9
      u.uChuot.value.set(chuot.x, chuot.y); uChuC.value.set(chuot.x, chuot.y - LECH); u.uLuc.value += (luc - u.uLuc.value) * (1 - Math.exp(-dt * 6))
      if (u.uCo.value > 0) u.uCo.value = Math.min(1, u.uCo.value + dt * 1.4)
      const k = tinh ? 1 : 1 - Math.exp(-dt * 9), b = u.uBat.value, s = u.uSang.value; for (let i = 0; i < 26; i++) { b[i] += (muc[i] - b[i]) * k; s[i] += (mucSang[i] - s[i]) * k }
      for (const m of vet) m.material.uniforms.uMo.value = mo * Math.max(0, 1 - tan * 3) * Math.min(1, Math.max(0, vao - .7) * 2)
      group.visible = mo > .01 && tan < .96 } }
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
