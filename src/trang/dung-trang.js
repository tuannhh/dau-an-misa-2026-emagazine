// Dựng HTML của toàn bài lúc đóng gói (không chạy trên trình duyệt).
import fs from 'node:fs'
import { BAI } from '../noi-dung/bai.js'
let meta = {}; try { meta = JSON.parse(fs.readFileSync(new URL('../media/meta.json', import.meta.url), 'utf8')) } catch { try { meta = JSON.parse(fs.readFileSync('src/media/meta.json', 'utf8')) } catch { console.warn('Chưa có src/media/meta.json: chạy npm run media') } }
const so2 = n => String(n).padStart(2, '0')
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
// Từ ghép hay bị ngắt đôi dòng, nối bằng dấu cách không ngắt.
const GHEP = ['Agentic AI','AI Agent','Việt Nam','MISA AMIS','MISA ASP','MISA eShop','MISA Lending','MISA AVA','AVA Bán hàng','Bình dân học vụ','nhiệm vụ','thương hiệu','Thương hiệu','hành động','mục tiêu','MISA OneAI','hộ kinh doanh','doanh nghiệp','quốc gia','Cục Thuế','Thanh Hóa','Hà Nội','Phố Hiến','tỷ đồng','Sao Vàng','đất Việt','Sao Khuê','Hưng Yên','tự vận hành','Make in','Better Choice','đại lý thuế','tập đoàn AI','tan ca','chuyển đổi số','con số','công nghệ','Công nghệ']
const c = s => { let t = x(s); for (const g of GHEP) t = t.replaceAll(g, g.replace(/ /g, '\u00a0')); return t.replace(/(\d) (đến|triệu|USD|tháng|giờ|buổi|người|lần|ngân)/g, '$1\u00a0$2') }
const anh = (ma, alt = '', lop = '') => { const m = meta[ma] ?? { w: 3, h: 2 }; if (m.video) return `<video class="${lop}" data-anh="${ma}" aria-label="${x(alt)}" width="${m.w}" height="${m.h}" muted loop playsinline preload="none"></video>`; return `<img class="${lop}" data-anh="${ma}" alt="${x(alt)}" width="${m.w}" height="${m.h}" decoding="async"${m.mo ? ` style="background-image:url(${m.mo})"` : ''}>` }
const khung = (ma, chu, o = {}) => `<figure class="khung ${o.lop ?? ''}"${o.tl ? ` style="--tl:${o.tl};--pos:${o.pos ?? '50% 50%'}"` : ''}><button type="button" class="khung-o" data-phong="${ma}" aria-label="Phóng to ảnh: ${x(chu)}"><span class="khung-anh">${anh(ma, chu)}</span></button>${o.kin ? '' : `<figcaption>${c(chu)}</figcaption>`}</figure>`
const D = BAI.dau
const dauSo = n => `<div class="so" aria-hidden="true"><span>${so2(n)}</span></div>`
const nguon = d => d.nguon.length ? `<p class="nguon">Nguồn: ${d.nguon.map(g => `<a href="${x(g.url)}" target="_blank" rel="noopener noreferrer">${x(g.ten)}</a>`).join(', ')}</p>` : ''
const tieu = (n, d) => `${dauSo(n)}<h3 id="t-${n}"><span class="an">Dấu ấn ${n}: </span>${c(d.tieu)}</h3>${d.ngay ? `<p class="ngay">${c(d.ngay)}</p>` : ''}`
const doan = d => d.doan.map(p => `<p>${c(p)}</p>`).join('')
const so = d => d.so ? `<dl class="cac-so">${d.so.map(([v, n]) => `<div><dt>${x(v)}</dt><dd>${c(n)}</dd></div>`).join('')}</dl>` : ''
const trich = d => d.trich ? `<blockquote><p>“${c(d.trich.cau)}”</p><footer>${c(d.trich.nguoi)}<span>${c(d.trich.chuc)}</span></footer></blockquote>` : ''
const bai = (n, kieu, trong, them = '') => `<article class="dau k-${kieu}" id="dau-${so2(n)}" data-dau="${n}" aria-labelledby="t-${n}"${them}>${trong}</article>`
const chu = (n, o = {}) => { const d = D[n]; return `<div class="chu"><div class="dau-bai">${tieu(n, d)}</div><div class="than"><div class="van">${doan(d)}</div>${o.so === false ? '' : so(d)}${o.trich === false ? '' : trich(d)}${nguon(d)}</div></div>` }
const A = (n, ma, o) => khung(ma, D[n].anh[ma], o)

const moChuong = k => `<section class="mo-chuong" id="chuong-${k.id}" data-chuong="${k.id}" aria-labelledby="c-${k.id}"><div class="mc-tren" data-chang="${k.chang}"></div>
<div class="mc-dinh"><div class="mc-ten"><p>Chương ${k.id}</p><h2 id="c-${k.id}">${c(k.ten)}</h2></div><div class="mc-cua" aria-hidden="true"><div class="mc-anh">${anh(k.canh)}</div><i></i></div><p class="mc-dan">${c(k.dan)}</p></div></section>`

const c1 = () => `<div class="vung" data-chang="c1bai">
${bai(1, 'lon', A(1, '1', { tl: '16/9', pos: '50% 60%', lop: 'rong' }) + chu(1))}
${bai(2, 'trai', A(2, '2', { tl: '5/4', pos: '40% 60%' }) + chu(2))}
${bai(3, 'phai', chu(3) + A(3, 'sv_nhom', { tl: '3/2' }))}
${bai(4, 'lon dao', A(4, '4.3', { tl: '16/9', pos: '50% 60%', lop: 'rong' }) + chu(4))}</div>
<section class="hanh" data-chang="c1hanh" aria-label="Hành lang vinh danh"><div class="hanh-dinh"><div class="hanh-ray">
${[5, 6, 7, 8, 9, 10].map(n => { const [m1, m2] = Object.keys(D[n].anh); const P = { 5: '50% 70%', 6: '50% 80%', 7: '50% 80%', '8': '50% 60%', 9: '50% 70%', 10: '50% 50%' }; if (n === 10) return bai(n, 'hanh', `<div class="cap ba">${A(n, m1, { tl: '16/9' })}${A(n, m2, { tl: '3/2', lop: 'nho', kin: true })}${A(n, 'sk_cn', { tl: '3/2', lop: 'nho', kin: true })}</div>${chu(n)}`); return bai(n, 'hanh', `<div class="cap">${A(n, m1, { tl: '3/2', pos: P[n] })}${A(n, m2, { tl: '4/3', lop: 'phu', kin: true })}</div>${chu(n)}`) }).join('')}
${bai(11, 'hanh', `<div class="cap mot">${A(11, 'il11', { tl: '3/2' })}</div>${chu(11)}`)}
</div></div></section>`

const c2 = () => `<section class="dau chuyen" id="dau-12" data-dau="12" aria-labelledby="t-12"><div class="ch-dinh"><div class="chu">${tieu(12, D[12])}<div class="van">${doan(D[12])}</div>
<ol class="buoc">${D[12].buoc.map((b, i) => `<li data-b="${i}"><strong>${b.ma}</strong><em>${b.ten}</em><p>${c(b.chu)}</p></li>`).join('')}</ol></div></div><div class="ch-moc" aria-hidden="true"><i data-chang="b1"></i><i data-chang="b2"></i><i data-chang="b3"></i></div></section>
<div class="vung" data-chang="c2bai"><div class="noi-tiep"><p>${c(D[12].sau[0])}</p>${nguon(D[12])}</div>
${bai(13, 'lon', A(13, 'il13', { tl: '16/9', pos: '50% 60%', lop: 'rong' }) + chu(13))}</div>
<section class="dau gpu" id="dau-14" data-dau="14" aria-labelledby="t-14" data-chang="gpu"><div class="gpu-dinh"><div class="chu">${tieu(14, D[14])}<div class="van">${doan(D[14])}</div>${nguon(D[14])}</div><svg class="gpu-day" aria-hidden="true"></svg><ul class="gpu-nhan">${Object.entries(D[14].nhan).map(([k, v]) => `<li data-neo="${k}">${c(v)}</li>`).join('')}</ul><p class="gpu-ghi">Mô hình 3D minh họa cấu tạo của một mô-đun GPU</p></div></section>
<div class="vung" data-chang="c2cuoi"><div class="gpu-them"><p>${c(D[14].doan[1])}</p>${nguon(D[14])}</div><div class="ba-anh">${A(14, 'b300_thung', { tl: '4/3', pos: '50% 50%' })}${A(14, 'b300_gpu', { tl: '3/4', pos: '78% 50%' })}${A(14, 'b300_rack', { tl: '3/4', pos: '48% 50%' })}</div>
${bai(15, 'phai lap', `${chu(15, { trich: false })}<div class="cot-anh">${A(15, 'ms_dev', { tl: '16/10' })}${A(15, 'ms_nhom', { tl: '16/10', pos: '50% 70%' })}<div class="ma-nguon" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--r:${[62, 38, 74, 51, 86, 44, 69, 30, 57][i]}%;--l:${[0, 1, 2, 2, 1, 2, 3, 2, 0][i]};--c:${i % 3}"></i>`).join('')}${anh('mc-it', '', 'mc-it')}</div></div>${trich(D[15])}`)}
${bai(16, 'nvidia', chu(16, { so: false }) + A(16, 'nvidiac', { tl: '16/10', pos: '0 0', lop: 'rong' }) + so(D[16]))}</div>`

const bieu = () => { const { tong, nam2025 } = D[19].bieu, p = (nam2025 / tong * 100).toFixed(2); return `<div class="bieu" role="img" aria-label="Tổng giải ngân lũy kế 40.090 tỷ đồng, trong đó riêng năm 2025 là 18.725 tỷ đồng"><div class="cot"><i style="--p:${p}%"></i></div><div class="cot-chu"><span style="width:${p}%"><b>18.725 tỷ đồng</b> riêng năm 2025</span><span>Các giai đoạn còn lại, tính đến 18/8/2026</span></div></div>` }
const c3 = () => `<section class="dau ava" id="dau-17" data-dau="17" aria-labelledby="t-17" data-chang="ava"><div class="ava-dinh"><div class="chu">${tieu(17, D[17])}<div class="van">${doan(D[17])}</div>${nguon(D[17])}</div><div class="ava-hinh"><ol class="viec">${D[17].viec.map((v, i) => `<li style="--i:${i}">${c(v)}</li>`).join('')}</ol>${anh('mc-banhang', 'Linh vật MISA AVA Bán hàng mặc áo đồng phục vàng', 'mc-bh')}</div></div></section>
<div class="vung" data-chang="c3bai">
${bai(18, 'robot', `<div class="cap">${A(18, 'robot', { tl: '4/5', pos: '46% 50%' })}${A(18, 'robot_cafe', { tl: '4/3', lop: 'phu', pos: '20% 50%' })}</div>${chu(18)}`)}
${bai(19, 'von', `<div class="chu">${tieu(19, D[19])}</div><p class="dem"><span data-dem="40090">40.090</span> <small>tỷ đồng được giải ngân qua MISA Lending</small></p>${bieu()}<div class="von-duoi"><div class="van">${doan(D[19])}${nguon(D[19])}</div>${A(19, '4.2', { tl: '16/9' })}</div>`)}
${bai(20, 'lop', `${chu(20)}<div class="lop-anh">${A(20, '20', { tl: '3/2', lop: 'mot' })}${A(20, '20.1', { tl: '4/3', pos: '60% 40%' })}${A(20, '20.2', { tl: '4/3', pos: '60% 40%' })}${A(20, '20.3', { tl: '4/3' })}</div>${anh('mc-ketoan', '', 'mc-kt')}`)}
${bai(21, 'mien', `<div class="chu"><div class="mien-chu">${tieu(21, D[21])}</div><div class="van">${doan(D[21])}</div>${nguon(D[21])}</div>${A(21, 'il21', { tl: '3/2' })}`)}
${bai(22, 'cho', `${chu(22, { trich: false })}<div class="cho-anh">${A(22, '22.1', { tl: '3/2', lop: 'a' })}${A(22, '22.2', { tl: '4/5', pos: '60% 50%', lop: 'b' })}${A(22, '22.4', { tl: '1/1', pos: '45% 50%', lop: 'c' })}${A(22, '22.3', { tl: '3/2', lop: 'd' })}${A(22, '22', { tl: '3/2', lop: 'e' })}</div>${trich(D[22])}`)}</div>`

const c4 = () => `<div class="vung" data-chang="c4bai">
${bai(23, 'lon', A(23, '23', { tl: '16/9', pos: '50% 30%', lop: 'rong' }) + chu(23) + A(23, '23.2', { tl: '16/9', pos: '50% 60%', lop: 'kem' }))}
${bai(24, 'doi', `<div class="hai-anh">${A(24, '24', { tl: '3/2', pos: '50% 30%' })}${A(24, '24.1c', { tl: '3/2' })}</div>${chu(24)}`)}
${bai(25, 'tram', `${A(25, '25', { tl: '21/9', pos: '50% 60%', lop: 'rong' })}${chu(25)}<figure class="khoi"><div>${D[25].khoi.map(m => `<button type="button" data-phong="${m}" aria-label="Phóng to ảnh nhóm đối tác ký kết">${anh(m, 'Nhóm đối tác ký kết chương trình Bình dân học vụ kê khai')}</button>`).join('')}</div><figcaption>${c(D[25].khoiChu)}</figcaption></figure>`)}
${bai(26, 'ba', `${chu(26)}<div class="ba-tay">${D[26].ba.map(b => `<section>${khung(b.anh, `Lễ ký kết giữa MISA và ${b.ten}`, { tl: '4/3', kin: true, pos: b.anh === '26.2' ? '30% 60%' : '50% 60%' })}<h4>${b.ten}</h4><p class="ngay">${b.ngay}</p><p>${c(b.chu)}</p></section>`).join('')}</div>`)}</div>`

const THAN = { 1: c1, 2: c2, 3: c3, 4: c4 }
const muc = () => BAI.chuong.map(k => `<li><a class="mk" href="#chuong-${k.id}">${c(k.ten)}</a><ol start="${k.tu}">${Array.from({ length: k.den - k.tu + 1 }, (_, i) => k.tu + i).map(n => `<li><a href="#dau-${so2(n)}"><b>${so2(n)}</b><span>${c(D[n].tieu)}</span></a></li>`).join('')}</ol></li>`).join('')

export function dungTrang() {
  const thuoc = Array.from({ length: 26 }, (_, i) => i + 1).map(n => { const k = BAI.chuong.find(q => n >= q.tu && n <= q.den); return `<a href="#dau-${so2(n)}" data-n="${n}" class="${n === k.tu ? 'dau-chuong' : ''}" aria-label="Dấu ấn ${n}: ${x(D[n].tieu)}"><span>${so2(n)} ${c(D[n].tieu)}</span></a>` }).join('')
  return `<header class="dinh"><a class="logo" href="#bia" aria-label="MISA, về đầu trang">${anh('logo', 'MISA')}</a><p class="dinh-ten" aria-live="off"></p><button type="button" class="nut-muc" aria-expanded="false" aria-controls="muc-luc">Mục lục</button></header>
<dialog id="muc-luc" data-lenis-prevent aria-label="Mục lục 26 dấu ấn"><form method="dialog"><button class="dong">Đóng</button></form><ol class="muc">${muc()}</ol></dialog>
<nav class="thuoc" aria-label="Thước 26 dấu ấn"><i class="thuoc-chay"></i>${thuoc}</nav>
<main id="noi-dung">
<section class="bia" id="bia" data-chang="bia"><div class="bia-dinh"><p class="bia-tren">${c(BAI.bia.tren)}</p><div class="bia-mc" aria-hidden="true">${anh('mc-oneai', '', 'm1')}${anh('mc-ceo', '', 'm2')}${anh('mc-banhang', '', 'm3')}${anh('mc-ava', '', 'm4')}</div><h1><span class="an">26 </span><span class="h1a">dấu ấn tiên phong</span> <span class="h1b">Agentic AI</span></h1><a class="cuon" href="#mo-dau">${c(BAI.bia.goi)}</a></div></section>
<section class="mo-dau" id="mo-dau" data-chang="mo"><h2>${c(BAI.mo.tieu)}</h2><div class="van">${BAI.mo.doan.map(p => `<p>${c(p)}</p>`).join('')}</div></section>
${BAI.chuong.map(k => `<div class="chuong c${k.id}">${moChuong(k)}${THAN[k.id]()}</div>`).join('\n')}
<section class="ket" id="ket"><div class="ket-duong" data-chang="ket1"><p>${BAI.ket.tren.map(t => `<span>${c(t)}</span>`).join(' ')}</p></div><div class="ket-cuoi"><div class="ket-chu" data-chang="ket2"><h2>${BAI.ket.ba.map(b => `<span>${c(b)}</span>`).join(' ')}</h2><p>${c(BAI.ket.duoi)}</p></div><div class="ket-anh" data-chang="ket3">${anh('ketmc', 'Đội ngũ AI Agent của MISA bước về phía trước')}</div></div></section>
</main>
<footer class="chan" data-chang="ket3"><p>E-magazine “26 dấu ấn tiên phong Agentic AI”, Tập đoàn MISA, tháng 12/2026. Tư liệu tổng hợp từ MISA, các cơ quan nhà nước và báo chí, nguồn ghi dưới mỗi dấu ấn. Linh vật, cảnh mở chương và hình ghi “minh họa” do AI vẽ.</p><p><a href="#bia">Về đầu trang</a> <a class="tai" href="./tai-ve/dau-an-misa-2026.html" download>Tải bản đọc không cần mạng</a></p></footer>
<dialog id="phong" aria-label="Xem ảnh lớn"><form method="dialog"><button class="dong">Đóng</button></form><img alt=""><p></p></dialog>`
}
