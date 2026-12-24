// Kịch bản ánh sáng: mỗi phần tử [data-chang] trên trang ứng với một chặng của đám hạt.
// mach: độ rõ của nền mạch sống; san: mặt sàn mạch ở bìa. x,y,s: vị trí và cỡ; dt: ghi đè cho điện thoại; mo: độ đậm; toi/sang: hai màu nền; ngay: 0 đêm, 1 ban ngày.
const DEM = { toi: '#020a2c', sang: '#07297f', ngay: 0, c0: '#1246c8', c1: '#38b8ff', c2: '#e2fbff', bloom: .55 }
const TIM = { toi: '#07082e', sang: '#2a1c86', ngay: 0, c0: '#3a2fd0', c1: '#6d8cff', c2: '#d9f3ff', bloom: .6 }
const NGAY = { toi: '#cfe6ff', sang: '#ffffff', ngay: 1, c0: '#7fb4f0', c1: '#1c6fe0', c2: '#06308f', bloom: 0 }
const BIEN = { toi: '#010a26', sang: '#043c86', ngay: 0, c0: '#0c56b8', c1: '#2fd0ff', c2: '#f1fdff', bloom: .6 }
const G = { x: 0, y: 0, z: 0, s: 1, rx: 0, ry: 0, rz: 0, lac: .12, xoay: 0, mo: 1, so26: 0, gpu: 0, tia: 0, no: 0, mach: 1, san: 0 }
const c = (hinh, nen, o = {}) => ({ hinh, ...G, ...nen, ...o })
export const CHANG = {
  bia:      c('26', DEM, { so26: 1, mo: 0, bloom: .2, mach: .8, san: 1 }), // cỡ và chỗ đứng do the-gioi.js tự tính
  mo:       c('26', DEM, { mo: .34, x: 4.1, y: .3, s: .62, ry: -.35, bloom: .4, dt: { x: 0, y: 2.6, s: .3, mo: .4, cuon: 1 } }),
// Mở chương 1: bản đồ đứng bên phải tên chương, rồi tiến lại gần, các đường truyền từ Hà Nội tỏa đi (tia). xr: vị trí ngang theo nửa bề rộng màn hình; vua: nửa bề ngang của hình, để thu nhỏ cho Trường Sa luôn nằm trọn trong màn hình.
  c1:       c('banDo', DEM, { xr: .42, y: .35, s: 1.05, vua: 3.7, rx: -.42, ry: -.3, mo: .6, c2: '#a9ebff', tia: .25, bloom: .14, mach: .45, lac: .07, dt: { xr: .06, y: 1.35, s: .66, ry: -.12 } }),
  c1b:      c('banDo', DEM, { xr: .43, y: .15, s: 1.25, vua: 3.85, rx: -.56, ry: -.12, mo: .66, c2: '#a9ebff', tia: 1, bloom: .16, mach: .4, lac: .05, dt: { xr: .06, y: 1.75, s: .7, rx: -.4, ry: 0 } }),
  c1bai:    c('viMach', DEM, { x: 8.4, y: -4.3, s: 1.1, rx: -.5, rz: .5, mo: 0, bloom: .15, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  c1hanh:   c('viMach', DEM, { y: -6, s: 1.75, rx: -1.36, rz: .785, mo: 0, bloom: .15, dt: { mo: 0, y: -3, s: .6 } }),
  c2:       c('mangLuoi', TIM, { x: 2.2, s: 1, mo: .8, ry: .2, bloom: .4, lac: .3, xoayY: .07, dt: { x: 0, s: .46, y: .9 } }),
  b1:       c('phanMem', TIM, { x: 3.1, s: 1.02, ry: -.42, mo: .34, bloom: .22, dt: { x: 0, y: 1.9, s: .52 } }),
  b2:       c('boNao', TIM, { x: 3.4, s: .8, ry: -.3, mo: .26, bloom: .2, dt: { x: 0, y: 1.9, s: .38 } }),
  b3:       c('bayAgent', TIM, { x: 3.2, s: .92, mo: .42, bloom: .22, dt: { x: 0, y: 1.9, s: .4 }, xoayY: .1 }),
  c2bai:    c('mangLuoi', TIM, { x: 7.2, y: -2.5, s: 1.2, mo: 0, bloom: .15, xoayY: .05, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  gpu:      c('mangLuoi', TIM, { x: 7.2, y: -2.5, s: 1.2, mo: 0, gpu: 1, xoayY: .05, toi: '#04061f', sang: '#141a63', bloom: .1, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  c2cuoi:   c('mangLuoi', TIM, { x: 7.2, y: -2.5, s: 1.2, mo: 0, bloom: .15, xoayY: .05, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  c3:       c('phoCho', NGAY, { x: 3.3, y: 1.35, s: .82, lac: .16, dt: { x: 0, s: .46, y: .9 } }),
  ava:      c('dongHo', NGAY, { x: 2.4, s: .78, ry: -.3, dt: { x: 0, y: 0, s: .5, ry: 0, mo: .6, neo: ['.ava-hinh', .5] } }),
  c3bai:    c('phoCho', NGAY, { x: 0, y: -4.6, s: 1.35, mo: 0, dt: { y: -4, s: .5, mo: 0 } }),
  c4:       c('mangLuoi', BIEN, { x: 2.2, s: 1.02, mo: .8, bloom: .4, lac: .2, xoayY: .09, dt: { x: 0, s: .46, y: .9 } }),
  c4bai:    c('mangLuoi', BIEN, { x: 7.2, y: -2.5, s: 1.3, mo: 0, bloom: .15, xoayY: .05, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  ket1:     c('conDuong', DEM, { s: 1.35, y: -2.05, mo: .5, lac: .04, bloom: .3, no: 1, mach: .3, dt: { s: .62, y: -.9 } }),
  ket2:     c('2027', DEM, { s: .72, y: 2.3, mo: .6, bloom: .34, neo: ['.ket h2', 0], dt: { s: .225, y: 1.1 } }),
  ket3:     c('2027', DEM, { s: .72, y: 2.3, mo: 0, bloom: .2, neo: ['.ket h2', 0], dt: { s: .225, y: 1.1 } }),
}
