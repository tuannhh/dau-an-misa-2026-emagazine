// Kịch bản ánh sáng: mỗi phần tử [data-chang] trên trang ứng với một chặng của đám hạt.
// mach: độ rõ của nền mạch sống; sk: ảnh sân khấu ở bìa. x,y,s: vị trí và cỡ; dt: ghi đè cho điện thoại; mo: độ đậm; toi/sang: hai màu nền; ngay: 0 đêm, 1 ban ngày.
const DEM = { toi: '#03135a', sang: '#0b3fc2', ngay: 0, c0: '#1246c8', c1: '#38b8ff', c2: '#e2fbff', bloom: .55 }
const TIM = { toi: '#080f58', sang: '#2c2cb4', ngay: 0, c0: '#3a2fd0', c1: '#6d8cff', c2: '#d9f3ff', bloom: .6 }
const NGAY = { toi: '#cfe6ff', sang: '#ffffff', ngay: 1, c0: '#7fb4f0', c1: '#1c6fe0', c2: '#06308f', bloom: 0 }
const BIEN = { toi: '#02124e', sang: '#0650b4', ngay: 0, c0: '#0c56b8', c1: '#2fd0ff', c2: '#f1fdff', bloom: .6 }
const G = { x: 0, y: 0, z: 0, s: 1, rx: 0, ry: 0, rz: 0, lac: .12, xoay: 0, mo: 1, so26: 0, gpu: 0, tia: 0, no: 0, mach: .8, sk: 0 }
const c = (hinh, nen, o = {}) => ({ hinh, ...G, ...nen, ...o })
export const CHANG = {
  bia:      c('26', DEM, { so26: 1, mo: 0, bloom: .05, mach: 0, sk: 1, toi: '#0525a4', sang: '#0f50e6' }), // cỡ và chỗ đứng do the-gioi.js tự tính
  mo:       c('26', DEM, { mo: .34, x: 4.1, y: .3, s: .62, ry: -.35, bloom: .4, dt: { x: 0, y: 2.6, s: .3, mo: .4, cuon: 1 } }),
// Mở chương 1: bản đồ đứng bên phải tên chương, rồi tiến lại gần, các đường truyền từ Hà Nội tỏa đi (tia). xr: vị trí ngang theo nửa bề rộng màn hình; vua: nửa bề ngang của hình, để thu nhỏ cho Trường Sa luôn nằm trọn trong màn hình.
  c1:       c('banDo', DEM, { xr: .46, y: .35, s: 1.08, vua: 2.95, rx: -.42, ry: -.3, mo: .6, c2: '#a9ebff', tia: .25, bloom: .14, mach: .45, lac: .07, dt: { xr: .1, y: 1.35, s: .74, ry: -.12 } }),
  c1b:      c('banDo', DEM, { xr: .47, y: .2, s: 1.2, vua: 3, rx: -.56, ry: -.12, mo: .66, c2: '#a9ebff', tia: 1, bloom: .16, mach: .4, lac: .05, dt: { xr: .1, y: 1.75, s: .78, rx: -.4, ry: 0 } }),
  c1bai:    c('viMach', DEM, { x: 8.4, y: -4.3, s: 1.1, rx: -.5, rz: .5, mo: 0, bloom: .15, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  c1hanh:   c('viMach', DEM, { y: -6, s: 1.75, rx: -1.36, rz: .785, mo: 0, bloom: .15, dt: { mo: 0, y: -3, s: .6 } }),
  c2:       c('dauAI', TIM, { xr: .38, vua: 3.7, y: .35, s: 1.12, mo: .72, ry: .06, bloom: .3, lac: .16, dt: { xr: .06, s: .56, y: 1.5 } }),
  b1:       c('quang', TIM, { xr: .46, y: -.05, s: 0.88, vua: 4, mo: 0.3, xoay: .05, lac: .1, bloom: .2, mach: .4, dt: { xr: 0, y: 2, s: .5 } }),
  b2:       c('quang', TIM, { xr: .46, y: -.05, s: 0.94, vua: 4, mo: 0.36, xoay: .05, lac: .1, bloom: .2, mach: .4, dt: { xr: 0, y: 2, s: .5 } }),
  b3:       c('quang', TIM, { xr: .46, y: -.05, s: 1, vua: 4, mo: 0.42, xoay: .05, lac: .1, bloom: .2, mach: .4, dt: { xr: 0, y: 2, s: .5 } }),
  c2bai:    c('mangLuoi', TIM, { x: 7.2, y: -2.5, s: 1.2, mo: 0, bloom: .15, xoayY: .05, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  gpu:      c('mangLuoi', TIM, { x: 7.2, y: -2.5, s: 1.2, mo: 0, gpu: 1, xoayY: .05, toi: '#04093a', sang: '#17238c', bloom: .1, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  c2cuoi:   c('mangLuoi', TIM, { x: 7.2, y: -2.5, s: 1.2, mo: 0, bloom: .15, xoayY: .05, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  c3:       c('phoCho', NGAY, { x: 3.3, y: 1.35, s: .82, lac: .16, dt: { x: 0, s: .46, y: .9 } }),
  ava:      c('dongHo', NGAY, { x: 2.4, s: .78, ry: -.3, dt: { x: 0, y: 0, s: .5, ry: 0, mo: .6, neo: ['.ava-hinh', .5] } }),
  c3bai:    c('phoCho', NGAY, { x: 0, y: -4.6, s: 1.35, mo: 0, dt: { y: -4, s: .5, mo: 0 } }),
  c4:       c('mangLuoi', BIEN, { x: 2.2, s: 1.02, mo: .8, bloom: .4, lac: .2, xoayY: .09, dt: { x: 0, s: .46, y: .9 } }),
  c4bai:    c('mangLuoi', BIEN, { x: 7.2, y: -2.5, s: 1.3, mo: 0, bloom: .15, xoayY: .05, dt: { x: 1.5, y: -3, s: .5, mo: 0 } }),
  ket1:     c('conDuong', DEM, { s: 1.35, y: -2.05, mo: .5, lac: .04, bloom: .3, no: 1, mach: .3, dt: { s: .62, y: -.9 } }),
  ket2:     c('2027', DEM, { s: .66, y: 0, mo: .62, bloom: .34, mach: .4, lac: .06, neo: ['.ket-cuoi', .24], dt: { s: .235, y: 0 } }),
}
