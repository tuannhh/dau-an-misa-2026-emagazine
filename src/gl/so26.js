// Số 26 bằng kính: 26 mảnh bay vào liền thành một khối, mỗi mảnh là một dấu ấn có ảnh thật bên trong, hiện lên khi rê chuột tới.
// Mọi chuyển động (bay vào ghép, nổi theo chuột, sóng khi bấm, vỡ ra khi cuộn) chạy trong vertex shader, vẽ một lượt.
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import NET from './duong-chu.js'
import BIA from './manh-26.js'

const COT = 6, HANG = 5   // lưới ảnh trong bia-tam.jpg, xem cong-cu/ghep-tam-bia.mjs
const V = /* glsl */`attribute vec3 aTam; attribute vec2 aMa; // aMa: số thứ tự mảnh 0-25 (99 là khối liền), loại mặt (0 trước, 1 cạnh)
uniform float uTime,uVao,uTan,uLuc,uSong; uniform vec2 uChuot,uSongO; uniform float uBat[26],uSang[26];
varying vec3 vN,vV,vQ; varying vec2 vG; varying float vB,vS,vMat,vMa,vMo;
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
vec3 h3(float n){ return vec3(h1(n),h1(n+31.),h1(n+67.))*2.-1.; }
mat3 quay(vec3 a,float g){ float c=cos(g),s=sin(g),k=1.-c; return mat3(c+a.x*a.x*k,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.y*a.z*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k); }
void main(){
  float ma=aMa.x; int id=int(ma+.5); vec3 p; mat3 R=mat3(1.); vB=0.; vS=1.; vMo=1.;
  if(ma>50.){ p=position; }   // khối kính liền: đứng yên, chỉ nghiêng theo cả cụm
  else { vec3 r=h3(ma+1.);
    float v=clamp((uVao-ma*.021)/.4,0.,1.); float q=v-1.; float a=1.+2.1*q*q*q+1.1*q*q; a=v<=0.?0.:a;
    float e=smoothstep(h1(ma)*.3,.72+h1(ma)*.28,uTan); e*=e; float bat=uBat[id]; vS=uSang[id]; vB=bat;
    float d=distance(aTam.xy,uChuot); float nam=exp(-d*d*.55)*uLuc;
    float w=(distance(aTam.xy,uSongO)-uSong*7.5)*1.3; float song=exp(-w*w)*exp(-uSong*1.7);
    R=quay(normalize(r+vec3(.01,.3,.1)),(1.-a)*(2.2+r.x)+e*(2.4+r.y*1.6)+song*.25);
    p=R*(position*(1.+bat*.05))+aTam; p.z+=bat*.34+nam*.12*bat+song*.5;
    p+=(1.-a)*(r*vec3(7.,5.,3.)+vec3(aTam.xy*.8,6.));
    p+=e*(normalize(vec3(aTam.xy*vec2(.7,1.),.2)+r*.55)*7.5+vec3(0.,0.,3.5*r.z)); vMo=smoothstep(0.,.25,v)*(1.-smoothstep(.55,.95,uTan)); }
  vN=normalMatrix*(R*normal); vec4 m=modelViewMatrix*vec4(p,1.); vV=-m.xyz; vQ=position; vG=aTam.xy+position.xy; vMat=aMa.y; vMa=ma;
  gl_Position=projectionMatrix*m; }`
const F = /* glsl */`precision highp float; uniform sampler2D uAnh; uniform float uCo,uTime,uMo,uQuet,uCao,uLien,uToi; uniform vec2 uChuot; uniform float uLuc;
varying vec3 vN,vV,vQ; varying vec2 vG; varying float vB,vS,vMat,vMa,vMo;
vec3 L(vec3 c){ return pow(c,vec3(2.2)); }
// Màu kính theo chiều cao, đúng mẫu key visual: đỉnh trắng, xanh trời, chân xanh hoàng gia
vec3 kinhMau(float g){ vec3 c=mix(L(vec3(.055,.13,.76)),L(vec3(.13,.33,.93)),smoothstep(.0,.27,g)); c=mix(c,L(vec3(.32,.66,.98)),smoothstep(.22,.55,g)); c=mix(c,L(vec3(.66,.89,1.)),smoothstep(.5,.8,g)); return mix(c,L(vec3(.95,.99,1.)),smoothstep(.76,1.02,g)); }
// Phòng chụp ảo: hộp sáng trên cao, vệt xanh hai bên
vec3 phong(vec3 r){ vec3 c=mix(vec3(.01,.05,.42),vec3(.03,.24,.9),smoothstep(-.9,.45,r.y));
  c+=vec3(.75,.93,1.)*1.1*smoothstep(.35,.8,r.y); c+=vec3(.2,.5,1.)*.7*smoothstep(.45,.95,-r.x); c+=vec3(.15,.8,1.)*.9*smoothstep(.45,.95,r.x); return c; }
void main(){ float ma=floor(vMa+.5), lien=step(50.,ma);
  vec3 N=normalize(vN),V=normalize(vV); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N); float nz=clamp(dot(N,V),0.,1.), fr=pow(1.-nz,3.);
  float quet=vG.x*.52+vG.y*.85; float vet=exp(-pow((quet-uQuet)*1.3,2.)); float den=exp(-dot(vG-uChuot,vG-uChuot)*.6)*uLuc;
  float g=clamp(vG.y/uCao+.5,0.,1.); vec3 nen=kinhMau(g+vG.x*.006), c;
  if(vMat<.5){ c=nen; c+=vec3(.35,.7,1.)*(vet*.22+den*.12);
    if(lien<.5){
      vec2 o=vec2(mod(ma,${COT}.),floor(ma/${COT}.+.01)); vec2 uv=clamp(vQ.xy/1.42*vec2(.6667,1.)+.5,.02,.98); uv=(vec2(o.x,${HANG - 1}.-o.y)+uv)/vec2(${COT}.,${HANG}.);
      vec3 a=texture2D(uAnh,uv).rgb; c=mix(c,a*.96+vec3(.0,.01,.03),clamp(vB*1.4,0.,1.)*uCo); c*=mix(.4,1.,vS); } }
  else { // vành vát: mặt đón sáng thì trắng, mặt khuất ánh xanh ngọc, hai gờ sáng chạy theo viền và lóe lên từng đoạn
    float don=dot(N,normalize(vec3(-.4,.78,.38))), khuat=dot(N,normalize(vec3(.62,-.62,.3))), loe=.5+.5*sin(vG.x*1.9-vG.y*2.6+uTime*.45);
    c=nen*mix(.42,.9,nz)+L(vec3(.86,.97,1.))*smoothstep(.3,1.,don)*.72+L(vec3(.25,.78,1.))*smoothstep(.35,1.,khuat)*.62+phong(R)*.16;
    float trong_=exp(-pow((nz-.965)*30.,2.)), ngoai=exp(-pow((nz-.3)*7.,2.));
    c+=vec3(.85,.97,1.)*trong_*(.5+.75*loe)+vec3(.45,.85,1.)*ngoai*(.35+.6*(1.-loe)); c*=smoothstep(-.05,.16,nz)*.7+.3;
    c+=vec3(.4,.8,1.)*vet*.4; if(lien<.5) c=mix(c,nen*.9+vec3(.3,.75,1.)*vB*.4,.55); }
  float a=uMo*vMo; if(lien>.5){ a*=uLien; c*=uToi; } else a*=mix(1.,smoothstep(.02,.25,vB),uLien);
  if(a<.004) discard; gl_FragColor=vec4(c*a,a); }`

const hinh = d => d.flatMap(pl => { const s = new THREE.Shape(pl[0].map(p => new THREE.Vector2(...p))); s.holes = pl.slice(1).map(v => new THREE.Path(v.map(p => new THREE.Vector2(...p)))); return s })
function dunKhoi(o, ma, day, vat, bac = 3) {
  let g = new THREE.ExtrudeGeometry(hinh(o.d), { depth: day, bevelEnabled: true, bevelThickness: vat, bevelSize: vat, bevelOffset: -vat, bevelSegments: bac, curveSegments: 1 })
  g.translate(-o.t[0], -o.t[1], -day - vat); const n = g.attributes.position.count, tam = new Float32Array(n * 3), loai = new Float32Array(n * 2)
  for (const { start, count, materialIndex } of g.groups) for (let i = start; i < start + count; i++) { tam.set([o.t[0], o.t[1], 0], i * 3); loai.set([ma, materialIndex], i * 2) }
  g.clearGroups(); g.deleteAttribute('uv'); g = toCreasedNormals(g, .7); g.setAttribute('aTam', new THREE.BufferAttribute(tam, 3)); g.setAttribute('aMa', new THREE.BufferAttribute(loai, 2)); return g
}

export function taoSo26({ nhe = false } = {}) {
  const u = { uTime: { value: 0 }, uVao: { value: 0 }, uTan: { value: 0 }, uLuc: { value: 0 }, uSong: { value: 9 }, uChuot: { value: new THREE.Vector2(99, 99) }, uSongO: { value: new THREE.Vector2() }, uBat: { value: new Float32Array(26) }, uSang: { value: new Float32Array(26).fill(1) },
    uAnh: { value: new THREE.DataTexture(new Uint8Array([90, 120, 160, 255]), 1, 1) }, uCo: { value: 0 }, uMo: { value: 1 }, uQuet: { value: -9 }, uCao: { value: BIA.cao }, uLien: { value: 0 }, uToi: { value: 1 } }
  u.uAnh.value.needsUpdate = true
  const vatLieu = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: u, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })
  const so = new THREE.Mesh(mergeGeometries(BIA.manh.map((o, i) => dunKhoi(o, i, .7, .06))), vatLieu)
  const than = new THREE.Mesh(mergeGeometries(BIA.than.map(o => dunKhoi(o, 99, .5, .27, 10))), vatLieu); than.position.z = .012
  so.frustumCulled = than.frustumCulled = false; so.renderOrder = 2; than.renderOrder = 3
  // Bạn chăm sóc khách hàng ló ra từ phía sau chân số 2 nên phải nằm trong cảnh 3D để số che đúng
  const sau = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); sau.renderOrder = 1; sau.visible = false
  // Vệt dữ liệu bay vòng quanh
  const vet = [[5.6, 2.8, .8, 0, .02, .12, 0x7be4ff]].map(([a, b, ng, p, day, toc, mau]) => {
    const duong = new THREE.CatmullRomCurve3(Array.from({ length: 64 }, (_, i) => { const t = i / 64 * Math.PI * 2; return new THREE.Vector3(Math.cos(t) * a, Math.sin(t) * ng + Math.sin(t * 2 + p) * .3 - .2, Math.sin(t) * b) }), true)
    const m = new THREE.Mesh(new THREE.TubeGeometry(duong, nhe ? 120 : 240, day, 5, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: u.uTime, uMo: { value: 1 }, uC: { value: new THREE.Color(mau) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vUv; uniform float uTime,uMo; uniform vec3 uC; void main(){ float d=fract(vUv.x-uTime*${toc}); gl_FragColor=vec4(uC*(pow(d,9.)*2.)*uMo,1.); }` })); m.renderOrder = 4; return m })
  const group = new THREE.Group(); group.add(sau, so, than, ...vet)
  const muc = new Float32Array(26), mucSang = new Float32Array(26).fill(1), im = new THREE.Matrix4(), v3 = new THREE.Vector3(), g3 = new THREE.Vector3()
  const trong = (x, y, d) => { let c = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > y) !== (d[j][1] > y) && x < (d[j][0] - d[i][0]) * (y - d[i][1]) / (d[j][1] - d[i][1]) + d[i][0]) c = !c; return c }
  let dangSong = 9, mucToi = 1, chop = 0
  return { group, rong: BIA.rong, cao: BIA.cao, dinh: BIA.cao / 2,
    datAnh(tx) { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; u.uAnh.value = tx; u.uCo.value = .001 },
    datSau(tx) { tx.colorSpace = THREE.SRGBColorSpace; const { width: w, height: h } = tx.image, cat = .56, cao = 4.1; tx.repeat.y = cat; tx.offset.y = 1 - cat; sau.material.map = tx; sau.material.needsUpdate = true; sau.scale.set(cao * w / h, cao * cat, 1); sau.position.set(-3.95, .72 - cao * cat / 2, -1.15); sau.visible = true },
    /** Bật màu thật cho một mảnh (-1: không mảnh nào). */
    chon(i) { muc.fill(0); if (i >= 0) muc[i] = 1 },
    /** Làm sáng các mảnh từ tu đến den (đánh số 1-26), làm tối phần còn lại. */
    sangKhoang(tu, den) { for (let i = 0; i < 26; i++) { const o = !tu || (i + 1 >= tu && i + 1 <= den); mucSang[i] = o ? 1 : 0; muc[i] = tu && o ? 1 : 0 } mucToi = tu ? .62 : 1 },
    song(x, y) { u.uSongO.value.set(x, y); dangSong = 0; chop = 1 },
    /** Điểm trên màn hình (tọa độ -1..1) chạm vào chỗ nào của số 26: { x, y, i }, i = -1 nếu ngoài nét. */
    tia(nx, ny, camera) { im.copy(so.matrixWorld).invert(); v3.set(nx, ny, .5).unproject(camera).applyMatrix4(im); g3.copy(camera.position).applyMatrix4(im); const t = -g3.z / (v3.z - g3.z), x = g3.x + (v3.x - g3.x) * t, y = g3.y + (v3.y - g3.y) * t
      return { x, y, i: BIA.manh.findIndex(m => m.d.some(pl => trong(x, y, pl[0]))) } },
    tamManh: i => BIA.manh[i].t,
    capNhat(giay, dt, { tan, mo, vao, chuot, luc, tinh }) {
      u.uTime.value = giay; u.uTan.value = tan; u.uMo.value = mo; u.uVao.value = vao; dangSong += dt; u.uSong.value = tinh ? 9 : dangSong; chop *= Math.exp(-dt * 3)
      // 26 mảnh bay vào rồi liền thành một khối kính; cuộn đi thì khối kính nứt trở lại thành 26 mảnh
      const m = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }; u.uLien.value = m(.95, 1.25, vao) * (1 - m(.004, .05, tan))
      u.uQuet.value = ((giay * .3) % 1 + Math.floor(giay * .3) % 2) * 12 - 8; if (tinh) u.uQuet.value = -9; if (vao < 1.6 && !tinh) u.uQuet.value = (vao - .95) * 22 - 7
      u.uChuot.value.set(chuot.x, chuot.y); u.uLuc.value += (luc - u.uLuc.value) * (1 - Math.exp(-dt * 6))
      if (u.uCo.value > 0) u.uCo.value = Math.min(1, u.uCo.value + dt * 1.4)
      const k = tinh ? 1 : 1 - Math.exp(-dt * 7), b = u.uBat.value, s = u.uSang.value; for (let i = 0; i < 26; i++) { b[i] += (muc[i] - b[i]) * k; s[i] += (mucSang[i] - s[i]) * k } u.uToi.value += (mucToi + chop * .25 - u.uToi.value) * k
      sau.material.opacity = mo * m(1.2, 1.7, vao) * (1 - m(.0, .2, tan)); for (const w of vet) w.material.uniforms.uMo.value = mo * Math.max(0, 1 - tan * 3) * Math.min(1, Math.max(0, vao - .7) * 2)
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
