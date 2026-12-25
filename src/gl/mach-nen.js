// Nền mạch sống: đường mạch gấp 45 độ vẽ sẵn vào một tấm lặp liền mép, tín hiệu chạy dọc đường mạch tính trong shader.
// Kênh màu nhân sẵn độ phủ: R = độ phủ, G = độ phủ x quãng đường đã đi, B = độ phủ x số riêng của đường; shader chia lại cho R nên mép không bị lem.
import * as THREE from 'three'

export function tamMach(renderer, { nhe = false } = {}) {
  const O = 64, CO = nhe ? 1024 : 2048, B = CO / O, cv = document.createElement('canvas'); cv.width = cv.height = CO; const c = cv.getContext('2d')
  let hat = 20261224; const rng = () => (hat = (hat * 16807) % 2147483647) / 2147483647   // cố định để lần nào mở cũng ra cùng một hình
  const HUONG = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], ban = new Uint8Array(O * O), vt = (x, y) => ((y % O + O) % O) * O + (x % O + O) % O
  const duong = []
  for (let lan = 0; lan < 2600 && duong.length < 330; lan++) {
    let x = rng() * O | 0, y = rng() * O | 0; if (ban[vt(x, y)]) continue
    let h = (rng() * 4 | 0) * 2; const goc = h, dai = 7 + rng() * 34 | 0, p = [[x, y]], o = [vt(x, y)]; ban[o[0]] = 1; let thang = 0
    for (let i = 0; i < dai; i++) {
      if (thang > 2 && rng() < .2) { h = h === goc ? (goc + (rng() < .5 ? 1 : 7)) % 8 : goc; thang = 0 }   // chỉ lệch 45 độ rồi trở về hướng cũ
      const [a, b] = HUONG[h]; if (ban[vt(x + a, y + b)] || (a && b && ban[vt(x + a, y)] && ban[vt(x, y + b)])) break
      x += a; y += b; thang++; ban[vt(x, y)] = 1; o.push(vt(x, y)); p.push([x, y])
    }
    if (p.length < 5) { o.forEach(k => { ban[k] = 0 }); continue } duong.push(p)
  }
  c.fillStyle = '#000'; c.fillRect(0, 0, CO, CO); c.lineCap = 'round'
  const mau = (t, id) => `rgb(255,${Math.round(Math.min(1, t) * 255)},${Math.round(id * 255)})`
  for (const p of duong) { const id = rng(), day = B * (rng() < .16 ? .15 : .085)
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]); const lx = [0], ly = [0]; if (Math.min(...xs) < 1) lx.push(O); if (Math.max(...xs) > O - 2) lx.push(-O); if (Math.min(...ys) < 1) ly.push(O); if (Math.max(...ys) > O - 2) ly.push(-O)
    for (const dx of lx) for (const dy of ly) { const X = q => (q[0] + dx + .5) * B, Y = q => (q[1] + dy + .5) * B; let t = 0; c.lineWidth = day
      for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 44; const g = c.createLinearGradient(X(p[i - 1]), Y(p[i - 1]), X(p[i]), Y(p[i])); g.addColorStop(0, mau(t, id)); g.addColorStop(1, mau(t += d, id)); c.strokeStyle = g; c.beginPath(); c.moveTo(X(p[i - 1]), Y(p[i - 1])); c.lineTo(X(p[i]), Y(p[i])); c.stroke() }
      for (const [q, k] of [[p[0], 0], [p.at(-1), t]]) { c.beginPath(); c.arc(X(q), Y(q), B * .27, 0, 7); c.fillStyle = '#000'; c.fill(); c.lineWidth = B * .1; c.strokeStyle = mau(k, id); c.stroke() } } }
  const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.NoColorSpace; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = Math.min(nhe ? 4 : 8, renderer.capabilities.getMaxAnisotropy()); return tx
}

/** Hàm GLSL: mach(uv, giờ) trả về (mọi đường mạch, số ít đường luôn hiện, tín hiệu đang chạy trên các đường luôn hiện). */
export const MACH = /* glsl */`uniform sampler2D uMach;
  vec3 mach(vec2 q,float gio){ vec4 m=texture2D(uMach,q); float a=m.r; if(a<.004) return vec3(0.); float di=m.g/a, id=m.b/a; float ro=step(.86,fract(id*17.3));
    float f=fract(di*.55-gio*(.10+.12*fract(id*5.3))+id*9.7); float dau=smoothstep(1.,.985,f)*pow(f,14.); return vec3(a,a*ro,a*dau*ro); }`
