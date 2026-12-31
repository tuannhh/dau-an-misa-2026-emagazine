import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { DIA_CHI } from './src/noi-dung/bai.js'
// Đổ toàn bộ chữ của bài vào HTML lúc đóng gói: đọc được cả khi tắt JavaScript, máy tìm kiếm đọc được.
const doChu = () => ({
  name: 'do-chu', async transformIndexHtml(html, ctx) {
    const m = ctx.server ? await ctx.server.ssrLoadModule('/src/trang/dung-trang.js') : await import('./src/trang/dung-trang.js')
    return html.replace('<!--NOI-DUNG-->', m.dungTrang())
  },
  handleHotUpdate({ file, server }) { if (/src\/(trang\/dung|noi-dung)/.test(file)) { server.ws.send({ type: 'full-reload' }); return [] } }
})
// Bản web: phông là tệp riêng, báo trước cho trình duyệt để chữ ở bìa có ngay.
const phongTruoc = () => ({ name: 'phong-truoc', transformIndexHtml: { order: 'pre', handler: () => ['khoi', 'viet', 'i600', 'i700'].map(f => ({ tag: 'link', injectTo: 'head-prepend', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `/src/font/${f}.woff2` } })) } })
// Ảnh ở bìa: báo trước ngay trong HTML, khỏi chờ JavaScript chạy xong mới bắt đầu tải. Điều kiện cỡ khớp manNho() trong tai-anh.js.
// Khai kiểu image/avif nên trình duyệt không đọc được AVIF sẽ tự bỏ qua, không tải thừa.
// Chữ ở bìa trên máy tính dùng cỡ nào còn tùy độ nét màn hình nên không báo trước.
const anhTruoc = () => ({ name: 'anh-truoc', apply: 'build', transformIndexHtml: { order: 'post', handler: () => {
  const tep = JSON.parse(readFileSync('src/media/tep.json', 'utf8'))
  return ['san-khau', 'cum-chu', 'kv-nam', 'kv-cskh', 'kv-nhansu', 'kv-docsach', 'kv-totnghiep', 'kv-bacsi', 'kv-ba', 'kv-bay'].flatMap((ma, i) => [[2, '(max-width:500px)'], [1, '(min-width:1001px)']].filter(([k]) => !(ma === 'cum-chu' && k === 1)).map(([k, media]) => ({ tag: 'link', injectTo: 'head', attrs: { rel: 'preload', as: 'image', type: 'image/avif', media, href: './anh/' + tep[ma][k], ...(i < 2 && { fetchpriority: 'high' }) } })))
} } })
// Thẻ chia sẻ: Facebook, Zalo chỉ nhận địa chỉ ảnh tuyệt đối. Tên tệp có mã băm để đổi ảnh thì Facebook không dùng lại ảnh cũ đã lưu.
const theChiaSe = () => { const tep = readFileSync('src/chia-se/chia-se.jpg'), ten = `anh/chia-se-${createHash('sha256').update(tep).digest('hex').slice(0, 8)}.jpg`
  return { name: 'the-chia-se', apply: 'build', generateBundle() { this.emitFile({ type: 'asset', fileName: ten, source: tep }) }, transformIndexHtml: { order: 'post', handler: () => [{ tag: 'link', injectTo: 'head', attrs: { rel: 'canonical', href: DIA_CHI } },
    ...Object.entries({ 'og:url': DIA_CHI, 'og:image': DIA_CHI + ten, 'og:image:type': 'image/jpeg', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': 'Banner Dấu ấn hành trình Agentic AI, MISA 2026' }).map(([property, content]) => ({ tag: 'meta', injectTo: 'head', attrs: { property, content } })),
    { tag: 'meta', injectTo: 'head', attrs: { name: 'twitter:card', content: 'summary_large_image' } }] } } }
// Bản một tệp mở từ ổ đĩa, không có tệp đi kèm: nhúng thẳng icon 48px, bỏ các cỡ khác.
const nhungIcon = () => ({ name: 'nhung-icon', transformIndexHtml: { order: 'pre', handler: html => html.replace(/<link rel="(?:apple-touch-)?icon"[^>]*>/g, the => the.includes('misa-48') ? `<link rel="icon" type="image/png" href="data:image/png;base64,${readFileSync('src/icon/misa-48.png', 'base64')}">` : '') } })
export default defineConfig(({ mode }) => {
  const motFile = mode === 'motfile'
  return {
    base: './',
    define: { __MOT_FILE__: motFile },
    publicDir: motFile ? false : 'src/media/cong',
    plugins: [doChu(), ...(motFile ? [nhungIcon(), viteSingleFile({ removeViteModuleLoader: true })] : [phongTruoc(), anhTruoc(), theChiaSe()])],
    build: { outDir: motFile ? 'dist-mot-file' : 'dist', target: 'es2022', assetsInlineLimit: motFile ? 1e8 : 2048, chunkSizeWarningLimit: 9000, reportCompressedSize: false },
    server: { watch: { usePolling: true, interval: 400 } },
  }
})
