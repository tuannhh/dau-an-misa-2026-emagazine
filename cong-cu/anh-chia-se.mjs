// Chụp bìa trang thành ảnh chia sẻ link (Facebook, Zalo, LinkedIn...), 1200x630. Cần Chrome trên máy và trang đang chạy.
// node cong-cu/anh-chia-se.mjs [địa chỉ trang] [thư mục ra]    Chạy lại khi bìa đổi, rồi build lại.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'
const [, , url = 'http://localhost:8150/', ra = 'src/chia-se'] = process.argv, cong = 9790, hs = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-')), ngu = t => new Promise(r => setTimeout(r, t))
const cr = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=d3d11', `--remote-debugging-port=${cong}`, `--user-data-dir=${hs}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' }); process.on('exit', () => cr.kill())
let tg; for (let i = 0; i < 40 && !tg; i++) { await ngu(250); try { tg = (await (await fetch(`http://127.0.0.1:${cong}/json`)).json()).find(t => t.type === 'page') } catch {} }
const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const cho = new Map()
ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id) { cho.get(d.id)?.(d.result ?? d.error); cho.delete(d.id) } }
const g = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })) }), js = async x => (await g('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value
await g('Page.enable'); await g('Emulation.setDeviceMetricsOverride', { width: 1600, height: 840, deviceScaleFactor: 1.5, mobile: false }); await g('Emulation.setScrollbarsHidden', { hidden: true })
// Thumbnail chỉ to chừng 500px trên bảng tin: bỏ nút, thước, lời mời cuộn; thay nền sân khấu bằng bản có bốn bảng to (Codex vẽ), chữ phóng cho đầy bảng.
const NEN = fs.readFileSync('media-goc/ve/tho/san-khau-cs2.png').toString('base64')
// Bốn góc mặt bảng trên nền, tính theo bề ngang 1000 và chiều cao 667: trên trái, trên phải, dưới phải, dưới trái.
const BANG = [[12, 100, 304, 163, 304, 265, 12, 252], [12, 281, 304, 294, 304, 366, 12, 418], [696, 163, 988, 100, 988, 252, 696, 265], [696, 294, 988, 281, 988, 418, 696, 366]]
const AN = `.dinh,.cuon,.bia-the,.thuoc,.bia-chuong{display:none!important}
.bang{position:absolute;left:0;top:0;width:600px;height:270px;transform-origin:0 0;z-index:1;display:grid;align-content:center;justify-items:start;gap:0;padding:0 26px;box-sizing:border-box;text-align:left}
.bang span{display:block;white-space:nowrap;width:max-content}.bang .viet{font:400 100px/1 Viet;word-spacing:.12em;color:var(--vang-chu);-webkit-text-stroke:.05em var(--vang-chu);paint-order:stroke;margin-bottom:-.12em}
.bang .khoi{font:italic 700 60px/1.12 Khoi;text-transform:uppercase;color:#fff;-webkit-text-stroke:.022em #fff;text-shadow:0 3px 14px rgba(0,16,90,.75)}`
let doi = 0; ws.addEventListener('message', e => { const d = JSON.parse(e.data); if (d.method !== 'Fetch.requestPaused') return; doi++; g('Fetch.fulfillRequest', { requestId: d.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'image/png' }], body: NEN }) })
await g('Fetch.enable', { patterns: [{ urlPattern: '*/anh/san-khau-*' }] })
await g('Page.navigate', { url }); await ngu(1500); await js(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(AN)};document.head.append(s)})()`); await ngu(8000)
if (!doi) throw Error('Chưa thay được nền sân khấu: tên ảnh san-khau trên trang đã đổi?')
// Đặt chữ lên mặt bảng theo đúng phối cảnh: phép chiếu đưa hình chữ nhật 600x270 về bốn góc của bảng.
const loi = await js(`(()=>{const bia=document.querySelector('.bia-dinh'),cs=getComputedStyle(document.querySelector('.bia-chuong')),so=v=>parseFloat(cs.getPropertyValue(v)),X=so('--skx'),Y=so('--sky'),W=so('--skw'),H=so('--skh');if(!(W>0))return 'thiếu --skw';
const giai=(A,b)=>{const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}return b.map((v,i)=>v/A[i][i])};
${JSON.stringify(BANG)}.forEach((Q,i)=>{const q=[...Q],tb=(Q[7]-Q[1]+Q[5]-Q[3])/4;/* chữ nghiêng theo bảng nhưng chỉ lấy 45% độ thu nhỏ, để đầu gần tâm vẫn đọc rõ */for(const [t,d] of [[1,7],[3,5]]){const m=(Q[t]+Q[d])/2,n=(Q[d]-Q[t])/2*.45+tb*.55;q[t]=m-n;q[d]=m+n}const d=document.createElement('div');d.className='bang';const cum=[...document.querySelectorAll('.bia-chuong a')[i].querySelectorAll('.cum')].map(c=>c.textContent);d.innerHTML='<span class="viet">'+cum[0]+'</span><span class="khoi">'+cum.slice(1).join(' ')+'</span>';bia.append(d);
const [v,k]=d.children,rong=548;k.style.fontSize=60*Math.min(1.25,rong/k.offsetWidth)+'px';v.style.fontSize=100*Math.min(1.12,rong*.94/v.offsetWidth)+'px';
const goc=[[0,0],[600,0],[600,270],[0,270]],A=[],b=[];goc.forEach(([x,y],j)=>{const u=X+q[j*2]/1000*W,t=Y+q[j*2+1]/667*H;A.push([x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-t*x,-t*y]);b.push(u,t)});
const [a,c,e,f,h,l,m,n]=giai(A,b);d.style.transform='matrix3d('+[a,f,0,m,c,h,0,n,0,0,1,0,e,l,0,1].join(',')+')'})})()`)
if (loi) throw Error(loi); await ngu(700)
const { data } = await g('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(ra, { recursive: true })
// Chụp to rồi để chính Chrome thu nhỏ: chữ và tia sáng nét hơn chụp thẳng ở 1200.
const anh = await js(`(async()=>{const i=new Image;i.src='data:image/png;base64,${data}';await i.decode();const c=document.createElement('canvas');c.width=1200;c.height=630;const b=c.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(i,0,0,1200,630);return c.toDataURL('image/jpeg',.9).split(',')[1]})()`)
fs.writeFileSync(path.join(ra, 'chia-se.jpg'), Buffer.from(anh, 'base64'))
console.log('xong', fs.statSync(path.join(ra, 'chia-se.jpg')).size); ws.close(); cr.kill(); await ngu(400); try { fs.rmSync(hs, { recursive: true, force: true }) } catch {}
