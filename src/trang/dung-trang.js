// Dựng HTML của toàn bài lúc đóng gói (không chạy trên trình duyệt).
import fs from 'node:fs'
import { BAI } from '../noi-dung/bai.js'
import VN from '../gl/viet-nam.js'
let meta = {}; try { meta = JSON.parse(fs.readFileSync(new URL('../media/meta.json', import.meta.url), 'utf8')) } catch { try { meta = JSON.parse(fs.readFileSync('src/media/meta.json', 'utf8')) } catch { console.warn('Chưa có src/media/meta.json: chạy npm run media') } }
const so2 = n => String(n).padStart(2, '0')
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
// Trong thân bài chỉ giữ liền tên riêng và từ hai tiếng; không nối cụm dài, vì cụm dài làm mép phải lồi lõm.
const GHEP = ['Lê Hồng Quang','Lê Hữu Nguyên','Nguyễn Thị Ngoan','Phạm Đức Ấn','Vũ Chí Hùng','Lữ Thành Long','Huỳnh Minh Quang','TP. Hồ Chí Minh','Agentic AI','AI Agent','MISA AMIS','MISA ASP','MISA eShop','MISA Lending','MISA AVA','MISA OneAI','MISA Agentwork','DGX B300','GitHub Copilot','LOTTE Finance','Việt Nam','Hà Nội','Thanh Hóa','Đồng Nai','Hưng Yên','Phố Hiến','Bắc Ninh','Cẩm Mỹ','Đông Thạnh','châu Á','Đại Dương','Cục Thuế','Sao Khuê','Sao Vàng','đất Việt','Bộ Công Thương','Bộ Khoa học','ra sao','khi nào','hoàn toàn','bài bản','triển khai','khả thi','đại lý','toàn diện','thay đổi','chứng nhận','bổ sung','sức mạnh','cạnh nhau','mật độ','thuê ngoài',
  ...'kinh doanh,doanh nghiệp,công nghệ,Công nghệ,chuyển đổi,vận hành,nhiệm vụ,thương hiệu,Thương hiệu,mục tiêu,hành động,quốc gia,khách hàng,Khách hàng,nhân viên,nhân sự,ngân hàng,Ngân hàng,kế toán,hóa đơn,hỗ trợ,phần mềm,dữ liệu,dòng tiền,tiểu thương,hợp tác,truyền thông,Truyền thông,Chính phủ,sản phẩm,sản xuất,tín dụng,đào tạo,kỹ năng,quy trình,nghiệp vụ,công việc,giám sát,quyết định,trực tiếp,trực tuyến,đối tác,thủ tục,hồ sơ,người dân,cán bộ,thời gian,giải pháp,Giải pháp,nền tảng,Nền tảng,điện tử,điện thoại,ứng dụng,Ứng dụng,thông tin,Thông tin,địa phương,chính sách,pháp luật,thành tích,lập trình,đội ngũ,công cụ,mô hình,siêu máy,máy tính,máy chủ,tập đoàn,tỷ đồng,triệu đồng,thanh toán,quản trị,quản lý,tư vấn,hướng dẫn,giai đoạn,thỏa thuận,phối hợp,sáng tạo,đổi mới,phong trào,tiếp nhận,phục vụ,vướng mắc,trụ sở,giải thưởng,Giải thưởng,Hội nghị,Trung tâm,trung tâm,Diễn đàn,toàn cầu,toàn quốc,bền vững'.split(',')]
const noi = s => { let t = x(s); for (const g of GHEP) t = t.replaceAll(g, g.replace(/ /g, '\u00a0')); return t.replace(/(\d) (đến|triệu|tỷ|USD|tháng|giờ|buổi|người|lần|ngân|năm|đại|đề|đối|nhân)/g, '$1\u00a0$2').replace(/(\d) - (\d)/g, '$1\u00a0-\u00a0$2').replace(/ (\S{1,7}[.?!])$/, '\u00a0$1') }
const c = s => noi(String(s).replaceAll('|', ' '))
const tron = s => x(String(s).replaceAll('|', ' '))   // cho thuộc tính, nhãn đọc màn hình
// Tiêu đề: mỗi cụm giữa hai dấu | là một khối liền, chữ chỉ xuống dòng giữa các khối.
const cum = s => String(s).split('|').map(k => `<span class="cum">${x(k)}</span>`).join(' ')
const anh = (ma, alt = '', lop = '') => { const m = meta[ma] ?? { w: 3, h: 2 }; if (m.video) return `<video class="${lop}" data-anh="${ma}" aria-label="${x(alt)}" width="${m.w}" height="${m.h}" muted loop playsinline preload="none"></video>`; return `<img class="${lop}" data-anh="${ma}" alt="${x(alt)}" width="${m.w}" height="${m.h}" decoding="async"${m.mo ? ` style="background-image:url(${m.mo})"` : ''}>` }
const khung = (ma, chu, o = {}) => `<figure class="khung ${o.lop ?? ''}"${o.tl ? ` style="--tl:${o.tl};--pos:${o.pos ?? '50% 50%'}${o.r ? `;--r:${o.r}` : ''}"` : ''}><button type="button" class="khung-o" data-phong="${ma}" aria-label="Phóng to ảnh: ${x(chu)}"><span class="khung-anh">${anh(ma, chu)}</span></button>${o.kin ? '' : `<figcaption>${c(chu)}</figcaption>`}</figure>`
const D = BAI.dau
const nguon = d => d.nguon.length ? `<p class="nguon">Nguồn: ${d.nguon.map(g => `<a href="${x(g.url)}" target="_blank" rel="noopener noreferrer">${x(g.ten)}</a>`).join(', ')}</p>` : ''
// Đầu bài, giống nhau ở cả 26 mục: số thứ tự nối ngày bằng một đường mạch, tiêu đề, câu dẫn.
const dauBai = n => { const d = D[n]; return `<header class="dau-bai"><div class="moc"><b class="so" aria-hidden="true">${so2(n)}</b><i></i>${d.ngay ? `<span class="ngay">${c(d.ngay)}</span>` : ''}</div><h3 id="t-${n}"><span class="an">Dấu ấn ${n}: </span>${cum(d.tieu)}</h3><p class="sapo">${c(d.sapo)}</p></header>` }
const van = d => d.doan.length ? `<div class="van">${d.doan.map(p => `<p>${c(p)}</p>`).join('')}</div>` : ''
const so = d => d.so ? `<dl class="cac-so">${d.so.map(([v, n]) => `<div><dt>${x(v).replace(' ', '\u00a0')}</dt><dd>${c(n)}</dd></div>`).join('')}</dl>` : ''
const trich = d => d.trich ? `<blockquote><p>“${c(d.trich.cau)}”</p><footer>${c(d.trich.nguoi)}<span>${c(d.trich.chuc)}</span></footer></blockquote>` : ''
const than = (n, them = '') => `<div class="than">${van(D[n])}${them}${nguon(D[n])}</div>`
const bai = (n, kieu, trong) => `<article class="dau k-${kieu}" id="dau-${so2(n)}" data-dau="${n}" aria-labelledby="t-${n}">${trong}</article>`
const A = (n, ma, o) => khung(ma, D[n].anh[ma], o)
// Hàng ảnh: mọi ảnh cao bằng nhau, bề ngang chia theo tỉ lệ. ds: [mã, ngang, dọc, vị trí]
const hang = (n, ds, lop = '') => `<div class="hang ${lop}">${ds.map(([ma, a, b, pos]) => khung(ma, D[n].anh[ma], { tl: `${a}/${b}`, pos, r: (a / b).toFixed(4) })).join('')}</div>`

const moChuong = k => k.banDo ? moBanDo(k) : `<section class="mo-chuong" id="chuong-${k.id}" data-chuong="${k.id}" aria-labelledby="c-${k.id}"><div class="mc-tren" data-chang="${k.chang}"></div>
<div class="mc-dinh"><div class="mc-ten"><p>Chương ${k.id}</p><h2 id="c-${k.id}">${cum(k.ten)}</h2></div><div class="mc-cua" aria-hidden="true"><div class="mc-anh">${anh(k.canh)}</div><i></i></div><p class="mc-dan">${c(k.dan)}</p></div></section>`
// Chương 1 không mở ra ảnh mà mở ra bản đồ Việt Nam bằng ánh sáng (src/gl/ban-do.js); .bd-du là bản vẽ tĩnh khi máy không có WebGL.
const moBanDo = k => `<section class="mo-chuong co-ban-do" id="chuong-${k.id}" data-chuong="${k.id}" aria-labelledby="c-${k.id}"><div class="mc-tren mc-nua" data-chang="${k.chang}"></div><div class="mc-tren mc-nua hai" data-chang="${k.chang}b"></div>
<div class="mc-dinh"><svg class="bd-du" viewBox="-3.2 -3.8 6.6 7.6" aria-hidden="true"><path d="${VN.vung.map(v => 'M' + v.map(([a, b]) => `${a} ${(-b).toFixed(3)}`).join('L') + 'Z').join('')}"/>${[...VN.hoangSa, ...VN.truongSa].map(([a, b]) => `<circle cx="${a}" cy="${(-b).toFixed(3)}" r=".035"/>`).join('')}</svg>
<ul class="bd-nhan" aria-hidden="true"><li data-neo="haNoi">Hà Nội</li><li data-neo="hoangSa">Quần đảo<br>Hoàng Sa</li><li data-neo="truongSa">Quần đảo<br>Trường Sa</li></ul>
<div class="mc-ten"><p>Chương ${k.id}</p><h2 id="c-${k.id}">${cum(k.ten)}</h2></div><div class="nv"><p>${c(k.banDo[0])}</p><strong>${cum(k.banDo[1])}</strong><p class="nv-dan">${c(k.dan)}</p></div></div></section>`

// Bốn khuôn dùng lại: doi (ảnh một bên, chữ một bên), lon (đầu bài ngang, ảnh lớn, thân bài hai cột), và các biến thể thêm một hàng dưới.
const c1 = () => `<div class="vung" data-chang="c1bai">
${bai(1, 'lon', dauBai(1) + `<div class="hinh">${A(1, '1', { tl: '2/1', pos: '50% 78%' })}</div>` + than(1, so(D[1])))}
${bai(2, 'doi', dauBai(2) + `<div class="hinh">${A(2, '2', { tl: '4/3', pos: '40% 70%' })}</div>` + than(2))}
${bai(3, 'doi dao', dauBai(3) + `<div class="hinh">${A(3, 'sv_nhom', { tl: '3/2' })}</div>` + than(3))}
${bai(4, 'doi', dauBai(4) + `<div class="hinh">${A(4, '4.3', { tl: '4/3', pos: '45% 50%' })}</div>` + than(4))}</div>
<section class="hanh" data-chang="c1hanh" aria-label="Hành lang vinh danh"><div class="hanh-dinh"><div class="hanh-ray">
${[5, 6, 7, 8, 9, 10, 11].map(n => { const [m1, ...phu] = Object.keys(D[n].anh), P = { 5: '50% 70%', 6: '50% 80%', 7: '50% 80%', 8: '50% 60%', 9: '50% 70%' }; return bai(n, 'hanh', dauBai(n) + `<div class="hinh">${A(n, m1, { tl: '3/2', pos: P[n] })}</div>` + than(n) + (phu.length ? `<div class="phu${phu.length > 1 ? ' hai' : ''}">${phu.map(m => A(n, m, { tl: '4/3' })).join('')}</div>` : '')) }).join('')}
</div></div></section>`

const GHI_NV = 'Mô hình 3D minh họa một mô-đun GPU B300. Số liệu theo NVIDIA: gấp 2 lần về hiệu năng attention so với DGX B200; giảm tới 35 lần chi phí mỗi token là so sánh dòng Blackwell Ultra với Hopper ở tác vụ Agent độ trễ thấp. NVIDIA và logo NVIDIA là nhãn hiệu của NVIDIA Corporation.'
const c2 = () => `<section class="dau chuyen" id="dau-12" data-dau="12" aria-labelledby="t-12"><div class="ch-dinh"><div class="chu">${dauBai(12)}
<ol class="buoc">${D[12].buoc.map((b, i) => `<li data-b="${i}"><strong>${b.ma}</strong><em>${b.ten}</em><p>${c(b.chu)}</p></li>`).join('')}</ol></div><div class="ch-hinh" aria-hidden="true">${['mo-saas', 'mo-aiaas', 'mo-aaas'].map((m, i) => `<div data-b="${i}">${anh(m)}</div>`).join('')}</div></div><div class="ch-moc" aria-hidden="true"><i data-chang="b1"></i><i data-chang="b2"></i><i data-chang="b3"></i></div></section>
<div class="vung" data-chang="c2bai"><div class="noi-tiep"><p>${c(D[12].sau[0])}</p>${nguon(D[12])}</div>
${bai(13, 'lon', dauBai(13) + `<div class="hinh">${A(13, 'il13', { tl: '2/1', pos: '50% 60%' })}</div>` + than(13, so(D[13])) + trich(D[13]))}</div>
<section class="dau gpu" id="dau-14" data-dau="14" aria-labelledby="t-14" data-chang="gpu"><div class="gpu-dinh"><div class="chu">${dauBai(14)}${than(14)}</div><svg class="gpu-day" aria-hidden="true"></svg><ul class="gpu-nhan">${Object.entries(D[14].nhan).map(([k, v]) => `<li data-neo="${k}"><b>${v[0].replace(' ', '\u00a0')}</b><span>${c(v[1])}</span></li>`).join('')}</ul><p class="gpu-ghi">${GHI_NV}</p></div></section>
<div class="vung" data-chang="c2cuoi"><div class="gpu-them"><p class="sapo chi-thap">${c(D[14].sapo)}</p>${van(D[14])}${nguon(D[14])}<p class="nguon">${GHI_NV}</p></div><div class="ba-anh">${hang(14, [['b300_thung', 4, 3], ['b300_gpu', 3, 4, '78% 50%'], ['b300_rack', 3, 4, '48% 50%']])}</div>
${bai(15, 'doi dao', dauBai(15) + `<div class="hinh">${A(15, 'ms_dev', { tl: '3/2' })}</div>` + than(15, so(D[15])) + `<div class="hai-cot"><div>${A(15, 'ms_nhom', { tl: '3/2', pos: '50% 70%' })}</div><div class="ma-trich"><div class="ma-nguon" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i style="--r:${[62, 38, 74, 51, 86, 44, 69][i]}%;--l:${[0, 1, 2, 2, 1, 2, 0][i]};--c:${i % 3}"></i>`).join('')}${anh('mc-it', '', 'mc-it')}</div>${trich(D[15])}</div></div>`)}
${bai(16, 'doi', dauBai(16) + `<div class="hinh">${A(16, 'nvidiac', { tl: '3/2', pos: '0 0' })}</div>` + than(16) + `<div class="duoi">${so(D[16])}</div>`)}</div>`

const bieu = () => { const { tong, nam2025 } = D[19].bieu, p = (nam2025 / tong * 100).toFixed(2); return `<div class="bieu" role="img" aria-label="Tổng giải ngân lũy kế 40.090 tỷ đồng, trong đó riêng năm 2025 là 18.725 tỷ đồng"><div class="cot"><i style="--p:${p}%"></i></div><div class="cot-chu"><span style="width:${p}%"><b>18.725 tỷ đồng</b> riêng năm 2025</span><span>Các giai đoạn còn lại, tính đến 18/8/2026</span></div></div>` }
const c3 = () => `<section class="dau ava" id="dau-17" data-dau="17" aria-labelledby="t-17" data-chang="ava"><div class="ava-dinh"><div class="chu">${dauBai(17)}${than(17)}</div><div class="ava-hinh"><ol class="viec">${D[17].viec.map((v, i) => `<li style="--i:${i}">${c(v)}</li>`).join('')}</ol>${anh('mc-banhang', 'Linh vật MISA AVA Bán hàng mặc áo đồng phục vàng', 'mc-bh')}</div></div></section>
<div class="vung" data-chang="c3bai">
${bai(18, 'doi robot', dauBai(18) + `<div class="hinh">${A(18, 'robot', { tl: '4/5', pos: '46% 50%' })}</div>` + than(18) + `<div class="phu">${A(18, 'robot_cafe', { tl: '4/3', pos: '20% 50%', kin: true })}${trich(D[18])}</div>`)}
${bai(19, 'lon von', dauBai(19) + `<div class="von-trai"><p class="dem"><span data-dem="40090">40.090</span><small>${c('tỷ đồng được giải ngân qua MISA Lending')}</small></p>${bieu()}</div><div class="hinh">${A(19, '4.2', { tl: '3/2' })}</div>` + than(19))}
${bai(20, 'doi dao', dauBai(20) + `<div class="hinh">${A(20, '20', { tl: '3/2' })}</div>` + than(20) + `<div class="duoi bon"><div class="o-so">${so(D[20])}${anh('mc-ketoan', '', 'mc-kt')}</div>${A(20, '20.1', { tl: '4/3', pos: '60% 40%' })}${A(20, '20.2', { tl: '4/3', pos: '60% 40%' })}${A(20, '20.3', { tl: '4/3' })}</div>`)}
${bai(21, 'doi mien', dauBai(21) + `<div class="hinh">${A(21, 'il21', { tl: '3/2' })}</div>` + than(21))}
${bai(22, 'lon', dauBai(22) + `<div class="hinh">${hang(22, [['22', 3, 2], ['22.2', 4, 5, '60% 50%']])}${hang(22, [['22.1', 3, 2], ['22.4', 1, 1, '45% 50%'], ['22.3', 3, 2]])}</div>` + than(22, trich(D[22])))}</div>`

const c4 = () => `<div class="vung" data-chang="c4bai">
${bai(23, 'lon', dauBai(23) + `<div class="hinh">${A(23, '23', { tl: '2/1', pos: '50% 62%' })}</div>` + than(23, A(23, '23.2', { tl: '16/9', pos: '50% 60%' })))}
${bai(24, 'lon', dauBai(24) + `<div class="hinh">${hang(24, [['24', 3, 2, '50% 40%'], ['24.1c', 3, 2]])}</div>` + than(24))}
${bai(25, 'lon', dauBai(25) + `<div class="hinh">${A(25, '25', { tl: '21/9', pos: '50% 60%' })}</div>` + than(25, `<figure class="khoi"><div>${D[25].khoi.map(m => `<button type="button" data-phong="${m}" aria-label="Phóng to ảnh nhóm đối tác ký kết">${anh(m, 'Nhóm đối tác ký kết chương trình Bình dân học vụ kê khai')}</button>`).join('')}</div><figcaption>${c(D[25].khoiChu)}</figcaption></figure>${so(D[25])}`))}
${bai(26, 'lon', dauBai(26) + `<div class="hinh ba-tay">${D[26].ba.map(b => `<section>${khung(b.anh, `Lễ ký kết giữa MISA và ${b.ten}`, { tl: '3/2', kin: true, pos: b.anh === '26.2' ? '30% 60%' : '50% 60%' })}<h4>${b.ten.replace(' ', '\u00a0')}<span class="ngay">${b.ngay}</span></h4><p>${c(b.chu)}</p></section>`).join('')}</div>${nguon(D[26])}`)}</div>`

const THAN = { 1: c1, 2: c2, 3: c3, 4: c4 }
const muc = () => BAI.chuong.map(k => `<li><a class="mk" href="#chuong-${k.id}">${cum(k.ten)}</a><ol start="${k.tu}">${Array.from({ length: k.den - k.tu + 1 }, (_, i) => k.tu + i).map(n => `<li><a href="#dau-${so2(n)}"><b>${so2(n)}</b><span>${c(D[n].tieu)}</span></a></li>`).join('')}</ol></li>`).join('')

// Người và linh vật quanh số 26: [ảnh, lớp, chương dẫn tới (0: không dẫn), x, y, cao, điểm đặt ngang, dọc trong ảnh, đứng trên sàn?]. x, y, cao theo đơn vị của số 26 (rộng 8,8; cao 6), tâm số là 0,0.
const LINH_VAT = [['kv-nam', 'nam', 1, -5.35, -4.75, 4.2, .5, 1, 1], ['kv-nhansu', 'nhansu', 2, -.82, -1.78, 3.55, .24, 1, 0], ['kv-docsach', 'docsach', 2, 3.3, 1.02, 2.5, .5, .5, 0], ['kv-totnghiep', 'totnghiep', 2, 2.02, -1.9, 1.3, .52, 1, 0], ['kv-bacsi', 'bacsi', 3, 4.35, -3.95, 2.95, .4, 1, 1], ['kv-ba', 'ba', 4, 0, -3.98, 1.35, .5, 1, 1], ['kv-bay', 'bay', 0, -4, 2.5, 1.55, .5, .5, 0]]
const SAO = 'M0-10C1.6-3 3-1.6 10 0 3 1.6 1.6 3 0 10-1.6 3-3 1.6-10 0-3-1.6-1.6-3 0-10Z'

export function dungTrang() {
  const thuoc = Array.from({ length: 26 }, (_, i) => i + 1).map(n => { const k = BAI.chuong.find(q => n >= q.tu && n <= q.den); return `<a href="#dau-${so2(n)}" data-n="${n}" class="${n === k.tu ? 'dau-chuong' : ''}" aria-label="Dấu ấn ${n}: ${tron(D[n].tieu)}"><span>${so2(n)} ${c(D[n].tieu)}</span></a>` }).join('')
  return `<header class="dinh"><a class="logo" href="#bia" aria-label="MISA, về đầu trang">${anh('logo', 'MISA')}</a><p class="dinh-ten" aria-live="off"></p><button type="button" class="nut-muc" aria-expanded="false" aria-controls="muc-luc">Mục lục</button></header>
<dialog id="muc-luc" data-lenis-prevent aria-label="Mục lục 26 dấu ấn"><form method="dialog"><button class="dong">Đóng</button></form><ol class="muc">${muc()}</ol></dialog>
<nav class="thuoc" aria-label="Thước 26 dấu ấn"><i class="thuoc-chay"></i>${thuoc}</nav>
<main id="noi-dung">
<section class="bia" id="bia" data-chang="bia"><div class="bia-dinh">
<div class="bia-logo"><svg viewBox="0 0 634 272" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="lv" x2="1"><stop offset=".1" stop-color="#ffd21e"/><stop offset=".45" stop-color="#39c98a"/><stop offset=".9" stop-color="#19b6ff"/></linearGradient></defs><path d="M0 0H634L562 208Q556 226 538 230L317 272 96 230Q78 226 72 208Z" fill="url(#lv)"/><path d="M0 0H634L562 202Q556 219 538 223L317 264 96 223Q78 219 72 202Z" fill="#fff"/></svg>${anh('logo-trang', 'MISA')}</div>
<h1><span class="an">${c(BAI.bia.ten)}</span><b class="bia-khoi" aria-hidden="true">26</b>${anh('cum-chu', '', 'bia-cum')}</h1>
<svg class="bia-cong" viewBox="-440 -302 880 604" aria-hidden="true"><path id="cong" d="M-306 -318A252 252 0 0 1 56 -168" fill="none"/><text><textPath href="#cong" textLength="395">${BAI.bia.cong}</textPath></text><g class="sao"><path d="${SAO}" transform="translate(-352 -342) scale(1.75)"/><path d="${SAO}" transform="translate(-398 -378) scale(1.25)"/></g></svg>
<div class="bia-mc" aria-hidden="true">${LINH_VAT.map(([ma, lop, k, x, y, h, ax, ay, san]) => { const t = `class="lv ${lop}" style="--cao:${h}" data-dat="${[x, y, ax, ay, san]}"`; return k ? `<a ${t} href="#chuong-${k}" data-khoang="${k}" tabindex="-1">${anh(ma)}</a>` : `<span ${t}>${anh(ma)}</span>` }).join('')}</div>
<nav class="bia-chuong" aria-label="Bốn chương">${BAI.chuong.map(k => `<a href="#chuong-${k.id}" data-khoang="${k.id}" data-tu="${k.tu}" data-den="${k.den}"><span>${so2(k.tu)} - ${so2(k.den)}</span><b>${cum(k.ten)}</b></a>`).join('')}</nav>
<a class="cuon" href="#mo-dau">${c(BAI.bia.goi)}</a>
<a class="bia-the" href="#dau-01" tabindex="-1" aria-hidden="true"><i></i><span><b></b><em></em></span></a>${['bia-tam', 'san-khau', 'kv-cskh'].map(m => `<img class="an" data-anh="${m}" alt="" aria-hidden="true">`).join('')}</div></section>
<section class="mo-dau" id="mo-dau" data-chang="mo"><h2>${cum(BAI.mo.tieu)}</h2><p class="sapo">${c(BAI.mo.sapo)}</p><div class="van">${BAI.mo.doan.map(p => `<p>${c(p)}</p>`).join('')}</div></section>
${BAI.chuong.map(k => `<div class="chuong c${k.id}">${moChuong(k)}${THAN[k.id]()}</div>`).join('\n')}
<section class="ket" id="ket"><div class="ket-duong" data-chang="ket1"><div class="kd-dinh"><p><span class="kd-1">${c(BAI.ket.tren[0])}</span> <span class="kd-2">${cum(BAI.ket.tren[1])}</span></p></div></div><div class="ket-cuoi" data-chang="ket2"><div class="ket-anh">${anh('ketmc', 'Đội ngũ AI Agent của MISA bước về phía trước')}</div><div class="ket-chu"><h2>${BAI.ket.ba.map(b => `<span>${c(b)}</span>`).join(' ')}</h2><p>${c(BAI.ket.duoi)}</p></div></div></section>
</main>
<footer class="chan"><p>E-magazine “26 dấu ấn tiên phong Agentic AI”, Tập đoàn MISA, tháng 12/2026. Tư liệu tổng hợp từ MISA, các cơ quan nhà nước và báo chí, nguồn ghi dưới mỗi dấu ấn. Linh vật, cảnh mở chương và hình ghi “minh họa” do AI vẽ.</p><p><a href="#bia">Về đầu trang</a> <a class="tai" href="./tai-ve/dau-an-misa-2026.html" download>Tải bản đọc không cần mạng</a></p></footer>
<dialog id="phong" aria-label="Xem ảnh lớn"><form method="dialog"><button class="dong">Đóng</button></form><img alt=""><p></p></dialog>`
}
