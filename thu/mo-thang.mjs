// Mở thẳng liên kết trong thẻ mới, đổi #, rồi tải lại. node thu/mo-thang.mjs
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'
const hs = fs.mkdtempSync(path.join(os.tmpdir(), 'chup-')), ngu = t => new Promise(r => setTimeout(r, t))
const cr = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=d3d11', '--remote-debugging-port=9990', `--user-data-dir=${hs}`, '--window-size=1600,900', '--no-first-run', 'about:blank'], { stdio: 'ignore' }); process.on('exit', () => cr.kill())
for (let i = 0; i < 40; i++) { try { await fetch('http://127.0.0.1:9990/json'); break } catch { await ngu(250) } }
for (const n of ['05', '11', '14', '23', '25', '26']) {
  const tg = await (await fetch(`http://127.0.0.1:9990/json/new?http://localhost:8150/%23dau-${n}`.replace('%23', '#'), { method: 'PUT' })).json()
  const ws = new WebSocket(tg.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const cho = new Map(); ws.onmessage = e => { const d = JSON.parse(e.data); cho.get(d.id)?.(d.result) }
  const g = (method, params = {}) => new Promise(r => { cho.set(++id, r); ws.send(JSON.stringify({ id, method, params })) }), nay = async () => (await g('Runtime.evaluate', { expression: 'document.querySelector(".thuoc a.nay")?.dataset.n+"@"+Math.round(scrollY)' })).result.value
  await g('Page.bringToFront'); await g('Page.navigate', { url: `http://localhost:8150/#dau-${n}` }); await ngu(3200); const a = await nay()
  await g('Runtime.evaluate', { expression: 'location.hash="#dau-08"' }); await ngu(700); const b = await nay()
  await g('Runtime.evaluate', { expression: 'scrollBy({top:30000,behavior:"instant"})' }); await ngu(900); const c = await nay(); await g('Page.reload'); await ngu(3200)
  console.log(n, '| mở thẳng', a, '| đổi #08', b, '| trước tải lại', c, '| sau', await nay()); ws.close() }
cr.kill(); await ngu(400); try { fs.rmSync(hs, { recursive: true, force: true }) } catch {}
