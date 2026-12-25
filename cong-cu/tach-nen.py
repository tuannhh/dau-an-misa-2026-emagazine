# Tách nền magenta của linh vật -> PNG trong suốt, khử viền hồng, cắt sát.
import cv2, numpy as np, glob, os, sys
for f in [f'media-goc/ve/tho/{m}.png' for m in sys.argv[1:]] or sorted(glob.glob('media-goc/ve/tho/mc-*.png')):
    a = cv2.imread(f)[:, :, :3].astype(np.float32); b, g, r = a[...,0], a[...,1], a[...,2]
    bien = np.concatenate([a[:6].reshape(-1,3), a[-6:].reshape(-1,3), a[:, :6].reshape(-1,3)]); nen = np.median(bien, 0)
    m = np.minimum(r, b) - g                      # độ "hồng"
    m0 = min(nen[0], nen[2]) - nen[1]
    al = 1 - np.clip((m - .10*m0) / (.80*m0), 0, 1)
    # chỉ xoá vùng hồng nối với nền hoặc đủ hồng thật
    al = np.where(m < 18, 1, al)
    # tóc tím, má hồng: chỗ nằm sâu trong hình (cách nền trên 5 px) thì giữ nguyên màu gốc
    sau = cv2.erode((m < .55 * m0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))) > 0; al = np.where(sau, 1, al)
    c = (a - nen * (1 - al)[..., None]) / np.maximum(al, .05)[..., None]
    b2, g2, r2 = c[...,0], c[...,1], c[...,2]
    du = np.clip(np.minimum(r2, b2) - g2, 0, None) * (al < .995)
    c[...,2] = r2 - du; c[...,0] = b2 - du * .6
    al = np.where(al < .04, 0, al)
    o = np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)
    n, lb, st, _ = cv2.connectedComponentsWithStats((al > .3).astype(np.uint8))
    for i in range(1, n):
        if st[i, 4] < 400: o[lb == i, 3] = 0
    ys, xs = np.where(o[..., 3] > 128); o = o[max(ys.min()-6,0):ys.max()+6, max(xs.min()-6,0):xs.max()+6]
    ra = 'media-goc/ve/' + os.path.basename(f); cv2.imwrite(ra, o); print(ra, o.shape, nen.round())
