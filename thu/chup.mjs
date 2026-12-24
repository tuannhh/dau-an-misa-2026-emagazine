// Chụp trang bằng Chrome DevTools Protocol. node thu/chup.mjs <cổng web> <ra> <w>x<h>[m] <vị trí,...>
// vị trí: số = tỉ lệ cuộn 0..1, hoặc #id[+số màn hình]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'
const [web, ra, co, ds] = process.argv.slice(2), [, W, H, M] = /(\d+)x(\d+)(m?)/.exec(co), cong = 9300 + Math.floor(Math.random() * 600)
const hs = fs.mkdtempSync(path.join(os.tmpdir(), 'chup-')); const url = /^\d+$/.test(web) ? `http://127.0.0.1:${web}/` : web
const cr = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=d3d11', `--remote-debugging-port=${cong}`, `--user-data-dir=${hs}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files', ...(process.env.CO ? process.env.CO.split(' ') : []), 'about:blank'], { stdio: 'ignore' })
process.on('exit', () => cr.kill()); const ngu = t => new Promise(r => setTimeout(r, t)); let tg; for (let i = 0; i < 40; i++) { try { tg = (await (await fetch(`http://127.0.0.1:${cong}/json`)).json()).find(t => t.type === 'page'); if (tg) break } catch {} await ngu(250) }
const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const cho = new Map(), loi = []
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { cho.get(m.id)?.(m.result ?? m.error); cho.delete(m.id) } else if (m.method === 'Runtime.exceptionThrown') loi.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) loi.push(m.params.args.map(a => a.value ?? a.description).join(' ')); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') loi.push(m.params.entry.text + ' ' + (m.params.entry.url ?? '')) }
const g = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })) }); const js = async x => (await g('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value
await g('Page.enable'); await g('Runtime.enable'); await g('Log.enable')
await g('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: M ? 2 : 1, mobile: !!M }); if (M) await g('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
await g('Page.navigate', { url }); for (let i = 0; i < 60; i++) { await ngu(300); if (await js('document.readyState==="complete"&&(!!window.__gl||document.documentElement.classList.contains("khong-gl"))')) break } await ngu(2500)
let k = 0
for (const v of ds.split(',')) { const [, el, them] = /^([#.][^+]+?)?\+?(-?[\d.]*)$/.exec(v)
  const y = await js(el ? `(()=>{const e=document.querySelector(${JSON.stringify(el)});return e.getBoundingClientRect().top+scrollY+${+them || 0}*innerHeight})()` : `${+them}*(document.documentElement.scrollHeight-innerHeight)`)
  const y0 = await js('scrollY'); const bn = 8; for (let i = 1; i <= bn; i++) { await js(`scrollTo({top:${y0 + (y - y0) * i / bn},behavior:'instant'})`); await ngu(70) } await ngu(1500); if (process.env.CHUOT) { const [x, y] = process.env.CHUOT.split(',').map(Number); for (let i = 1; i < 9; i++) await g('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x * i / 8, y: y * i / 8 }); await ngu(900) }
  if (process.env.BAM) { const [x, y, cho] = process.env.BAM.split(',').map(Number); await js(`dispatchEvent(new PointerEvent('pointerdown',{clientX:${x},clientY:${y}}))`); await ngu(cho || 200) }   // BAM=x,y,ms: bấm rồi chụp
  const s = await g('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(`${ra}-${String(k++).padStart(2, '0')}.jpg`, Buffer.from(s.data, 'base64')) }
console.log('cao', await js('document.documentElement.scrollHeight/innerHeight'), 'tràn ngang', await js('document.documentElement.scrollWidth-innerWidth'), 'lỗi', JSON.stringify([...new Set(loi)].slice(0, 12), null, 1))
if (process.env.JS) console.log(JSON.stringify(await js(process.env.JS)))
ws.close(); cr.kill(); await ngu(400); try { fs.rmSync(hs, { recursive: true, force: true }) } catch {}
