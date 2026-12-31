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
// Thumbnail chỉ to chừng 500px trên bảng tin: bỏ nút, thước, lời mời cuộn; tên bốn chương phóng to cho đầy bốn màn hình.
const AN = `.dinh,.cuon,.bia-the,.thuoc,.bia-chuong span:not(.cum){display:none!important}
.bia-chuong a{max-width:none!important;gap:0!important}.bia-chuong b{font-size:31px!important;line-height:1.12!important}
.bia-chuong a:nth-child(1){left:52px!important;top:127px!important;transform:skewY(6deg)!important}.bia-chuong a:nth-child(2){left:62px!important;top:337px!important;transform:skewY(1deg)!important}
.bia-chuong a:nth-child(3){left:1256px!important;top:127px!important;transform:skewY(-6deg)!important}.bia-chuong a:nth-child(4){left:1234px!important;top:337px!important;transform:skewY(-1deg)!important}`
await g('Page.navigate', { url }); await ngu(1500); await js(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(AN)};document.head.append(s)})()`); await ngu(9000)
const { data } = await g('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(ra, { recursive: true })
// Chụp to rồi để chính Chrome thu nhỏ: chữ và tia sáng nét hơn chụp thẳng ở 1200.
const anh = await js(`(async()=>{const i=new Image;i.src='data:image/png;base64,${data}';await i.decode();const c=document.createElement('canvas');c.width=1200;c.height=630;const b=c.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(i,0,0,1200,630);return c.toDataURL('image/jpeg',.9).split(',')[1]})()`)
fs.writeFileSync(path.join(ra, 'chia-se.jpg'), Buffer.from(anh, 'base64'))
console.log('xong', fs.statSync(path.join(ra, 'chia-se.jpg')).size); ws.close(); cr.kill(); await ngu(400); try { fs.rmSync(hs, { recursive: true, force: true }) } catch {}
