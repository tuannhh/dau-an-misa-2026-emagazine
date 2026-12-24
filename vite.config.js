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
export default defineConfig(({ mode }) => {
  const motFile = mode === 'motfile'
  return {
    base: './',
    define: { __MOT_FILE__: motFile },
    plugins: [doChu(), ...(motFile ? [viteSingleFile({ removeViteModuleLoader: true })] : [])],
    build: { outDir: motFile ? 'dist-mot-file' : 'dist', target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 9000, reportCompressedSize: false },
    server: { watch: { usePolling: true, interval: 400 } },
  }
})
