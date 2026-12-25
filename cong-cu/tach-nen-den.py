# Hình phát sáng vẽ trên nền đen -> PNG trong suốt (độ phủ = độ sáng), dùng như hòa trộn "screen" mà không cần mix-blend-mode.
# Kèm bản xám nhỏ của dau-ai để đám hạt ghép thành đầu người AI (src/gl/dau-ai.webp).
import cv2, numpy as np
for m in ['mo-saas', 'mo-aiaas', 'mo-aaas']:
    a = cv2.imread(f'media-goc/ve/tho/{m}.png')[:, :, :3].astype(np.float32); s = a.max(2); al = np.clip((s - 7) / 175, 0, 1) ** .8
    c = np.clip(a / np.maximum(al, .03)[..., None], 0, 255); o = np.dstack([c, al * 255]).astype(np.uint8)
    ys, xs = np.where(al > .2); o = o[max(ys.min() - 8, 0):ys.max() + 8, max(xs.min() - 8, 0):xs.max() + 8]; cv2.imwrite(f'media-goc/ve/{m}.png', o); print(m, o.shape)
a = cv2.imread('media-goc/ve/tho/dau-ai.png'); g = a.max(2); ys, xs = np.where(g > 60); g = g[ys.min():ys.max(), xs.min():xs.max()]
g = cv2.resize(g, (640, round(640 * g.shape[0] / g.shape[1])), interpolation=cv2.INTER_AREA); cv2.imwrite('src/gl/dau-ai.webp', g, [cv2.IMWRITE_WEBP_QUALITY, 62]); print(g.shape)
