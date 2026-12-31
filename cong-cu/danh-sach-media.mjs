// Khai báo mọi ảnh/video dùng trên trang. goi = gói base64 tải theo chương.
// rong = bề ngang tối đa (px) ở bản lớn; bản nhỏ cho điện thoại = min(rong, 900).
const A = (ma, goi, rong = 1500, them = {}) => ({ ma, tep: `anh/${ma}.jpg`, goi, rong, ...them })
const V = (ma, goi, rong, them = {}) => ({ ma, tep: `ve/${ma}.png`, goi, rong, ...them })
// Video: { ma, tep: 'video/ten.mp4', goi, w, h }. Nén trước bằng: bash cong-cu/nen-video.sh goc.mov media-goc/video/ten.mp4
export default [
  { ma: 'logo', tep: 'logo/misa.png', goi: 'mo', rong: 420, khongMat: true },
  { ma: 'logo-trang', tep: 'logo/misa-trang.png', goi: 'mo', rong: 560, khongMat: true },
  // Bìa theo mẫu key visual: sân khấu, cụm chữ, linh vật và người quanh số 26
  V('san-khau', 'mo', 1536), V('cum-chu', 'mo', 1500), V('kv-nam', 'mo', 420), V('kv-cskh', 'mo', 520), V('kv-nhansu', 'mo', 620), V('kv-docsach', 'mo', 480), V('kv-totnghiep', 'mo', 560), V('kv-bacsi', 'mo', 460), V('kv-ba', 'mo', 900), V('kv-bay', 'mo', 480),
  A('bia-tam', 'mo', 2400),   // 26 ảnh trong các mảnh pha lê ở bìa, sinh bởi ghep-tam-bia.mjs
  // Chương 1
  A('1', 'c1a', 1920), A('2', 'c1a'), A('ptt_nghe', 'c1a', 1300), A('ptt', 'c1a', 1200), A('5', 'c1a'), A('thqg', 'c1a'), A('svdv', 'c1a', 1500), A('svdv_cup', 'c1a', 1200),
  A('thm', 'c1b'), A('thm_cup', 'c1b', 1000), A('4.3', 'c1b'), A('4.2', 'c1b', 1100), A('miv', 'c1b'), A('7', 'c1b'), A('7.1', 'c1b', 1000), A('td', 'c1b'), A('8c', 'c1b'), A('bk_khcn', 'c1b', 1400), A('8.3', 'c1b', 1100), A('cncl', 'c1b'), A('saokhue', 'c1b', 1600), A('sk_nhom', 'c1b', 900), A('sk_cn', 'c1b', 900),
  // Chương 2
  { ma: 'canh2', tep: 've/tho/canh2-hop.png', goi: 'c2', rong: 1920 }, V('mo-saas', 'c2', 900), V('mo-aiaas', 'c2', 960), V('mo-aaas', 'c2', 1000), A('quang', 'c2', 1300), A('dxsummit', 'c2', 1700),
  ...['taichinh', 'kinhdoanh', 'nhansu', 'crm', 'sanxuat'].map(i => V(`iso-${i}`, 'c2', 640)),
  A('b300_mo', 'c2'), A('b300_day', 'c2', 1030), A('b300_lap', 'c2', 1200), A('ms_nhom', 'c2', 1700), A('ms_dev', 'c2', 1344), A('vp_ai', 'c2', 1000), A('nvidiac', 'c2', 1700),
  // Chương 3
  { ma: 'canh3', tep: 've/tho/ava-ho-kd.png', goi: 'c3', rong: 1536 }, A('hkd', 'c3', 1700), A('hkd_so', 'c3', 1254), A('lending', 'c3', 1100),
  A('quy_mo', 'c3', 1801), A('20', 'c3', 1500), A('20.1', 'c3', 800), A('20.2', 'c3', 800), A('20.3', 'c3', 800), A('20.4', 'c3', 800),
  A('quangtri', 'c3', 1400), A('cafe', 'c3', 1400), A('dongthanh', 'c3', 1100), A('doi_robot', 'c3', 1200), A('robot', 'c3', 1000),
  // Chương 4
  { ma: 'canh4', tep: 've/tho/bat-tay-moi.png', goi: 'c4', rong: 1536 },
  A('23', 'c4', 1500), A('23.3', 'c4', 1400), A('23.2', 'c4', 1500), A('24', 'c4', 1200), A('24.1c', 'c4', 1500), A('25', 'c4', 2000),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => A(`25.${i}`, 'c4', 640)),
  A('26.1c', 'c4', 1500), A('26.2', 'c4', 1500), A('26.3', 'c4', 1500),
  { ma: 'ketmc', tep: 've/tho/dong-phuc-buoc.png', goi: 'ket', rong: 1920 },
]
