import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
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
export default defineConfig(({ mode }) => {
  const motFile = mode === 'motfile'
  return {
    base: './',
    define: { __MOT_FILE__: motFile },
    publicDir: motFile ? false : 'src/media/cong',
    plugins: [doChu(), motFile ? viteSingleFile({ removeViteModuleLoader: true }) : phongTruoc()],
    build: { outDir: motFile ? 'dist-mot-file' : 'dist', target: 'es2022', assetsInlineLimit: motFile ? 1e8 : 2048, chunkSizeWarningLimit: 9000, reportCompressedSize: false },
    server: { watch: { usePolling: true, interval: 400 } },
  }
})
