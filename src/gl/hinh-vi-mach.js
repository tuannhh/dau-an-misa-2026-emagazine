// Vi mạch AI: chip trung tâm có chữ "AI", chân chip tỏa ra bốn phía thành đường mạch gấp khúc 45 độ.
export function viMach(n, rng = Math.random) {
  const doan = [], day = [] // doan: [x1,y1,x2,y2,z,sac,độ đậm]; day: vùng tô kín
  const D = (a, b, c, d, z, s, m = 1) => doan.push([a, b, c, d, z, s, m])
  const vuong = (x, y, r, z, s, m, vat = r * .16) => { const p = [[-r + vat, -r], [r - vat, -r], [r, -r + vat], [r, r - vat], [r - vat, r], [-r + vat, r], [-r, r - vat], [-r, -r + vat]]; p.forEach((q, i) => { const k = p[(i + 1) % 8]; D(x + q[0], y + q[1], x + k[0], y + k[1], z, s, m) }) }
  const tron = (x, y, r, z, s, m, k = 14) => { for (let i = 0; i < k; i++) { const a = i / k * 6.2832, b = (i + 1) / k * 6.2832; D(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, z, s, m) } }
  const quay = (x, y, k) => k === 0 ? [x, y] : k === 1 ? [-y, x] : k === 2 ? [-x, -y] : [y, -x]
  vuong(0, 0, 1.5, .34, .95, 2.4); vuong(0, 0, 1.5, 0, .5, 1); vuong(0, 0, 1.12, .34, .7, 1.2)
  for (let i = -4; i <= 4; i++) { D(i * .25, -1.12, i * .25, 1.12, .34, .1, .22); D(-1.12, i * .25, 1.12, i * .25, .34, .1, .22) }
  // Chữ AI bằng nét dày
  const net = (a, b, c, d) => day.push([a, b, c, d, .085]); net(-.68, -.52, -.24, .54); net(-.24, .54, .2, -.52); net(-.5, -.14, .02, -.14); net(.58, -.52, .58, .54)
  const PIN = 13
  for (let k = 0; k < 4; k++) for (let i = 0; i < PIN; i++) {
    const o = (i / (PIN - 1) * 2 - 1) * 1.2, of = o * 2.45, dy = Math.abs(of - o), xb = 1.95 + (1.2 - Math.abs(o)) * .3
    const xe = Math.max(xb + dy + .3, 3.25 + ((i * 7 + k * 5) % 6) * .31), sg = Math.sign(o), z = -.05
    const duong = [[1.5, o], [xb, o], [xb + dy, of], [xe, of]]; const sang = (i * 5 + k * 3) % 4 === 0
    for (let j = 0; j < 3; j++) { const [a, b] = quay(...duong[j], k), [c, d] = quay(...duong[j + 1], k); D(a, b, c, d, z, sang ? .92 : .42, sang ? 1.7 : 1) }
    { const [a, b] = quay(1.5, o, k), [c, d] = quay(1.74, o, k); D(a, b, c, d, .1, 1, 3) }
    const [vx, vy] = quay(xe + .09, of, k); tron(vx, vy, .09, z, 1, 2)
    if (i % 3 === 1 && sg) { const xr = (xb + dy + xe) / 2, t = .22; const q = [[xr, of], [xr + t, of - sg * t], [Math.min(4.9, xe + .35), of - sg * t]]; for (let j = 0; j < 2; j++) { const [a, b] = quay(...q[j], k), [c, d] = quay(...q[j + 1], k); D(a, b, c, d, z, .3, .8) } const [ux, uy] = quay(q[2][0] + .05, q[2][1], k); tron(ux, uy, .05, z, .8, 1.6, 8) }
  }
  for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const x = a * 3.75, y = b * 3.75; vuong(x, y, .44, .12, .8, 1.5); vuong(x, y, .24, .12, .5, 1); for (let i = -2; i <= 2; i++) { D(x + i * .15, y - .44, x + i * .15, y - .58, .05, .8, 1.5); D(x + i * .15, y + .44, x + i * .15, y + .58, .05, .8, 1.5); D(x - .44, y + i * .15, x - .58, y + i * .15, .05, .8, 1.5); D(x + .44, y + i * .15, x + .58, y + i * .15, .05, .8, 1.5) } }
  const dai = d => Math.hypot(d[2] - d[0], d[3] - d[1]); const luy = []; let tong = 0; for (const d of doan) luy.push(tong += dai(d) * d[6])
  const viTri = new Float32Array(n * 3), sac = new Float32Array(n), nChu = n * .1 | 0
  for (let i = 0; i < n; i++) {
    let x, y, z, s
    if (i < nChu) { const d = day[rng() * day.length | 0], t = rng(), L = dai(d), r = (rng() - .5) * 2 * d[4]; x = d[0] + (d[2] - d[0]) * t - (d[3] - d[1]) / L * r; y = d[1] + (d[3] - d[1]) * t + (d[2] - d[0]) / L * r; z = .42; s = .8 + rng() * .2 }
    else { const v = rng() * tong; let a = 0, b = luy.length - 1; while (a < b) { const m = a + b >> 1; luy[m] < v ? a = m + 1 : b = m } const d = doan[a], t = rng(); x = d[0] + (d[2] - d[0]) * t + (rng() - .5) * .022; y = d[1] + (d[3] - d[1]) * t + (rng() - .5) * .022; z = d[4] + (rng() - .5) * .03; s = d[5] * (.85 + rng() * .15) }
    viTri[i * 3] = x; viTri[i * 3 + 1] = y; viTri[i * 3 + 2] = z; sac[i] = s
  }
  return { viTri, sac }
}
