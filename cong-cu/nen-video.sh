#!/usr/bin/env bash
# Nén video về dưới 4MB để nhúng base64: tối đa 1280px, 30 hình/giây, bỏ tiếng, phát được ngay khi tải.
# Dùng: bash cong-cu/nen-video.sh nguon.mov media-goc/video/ten.mp4 [CRF, mặc định 28; số lớn hơn thì nhẹ hơn]
set -euo pipefail
mkdir -p "$(dirname "$2")"
ffmpeg -v error -y -i "$1" -an -vf "scale='min(1280,iw)':-2,fps=30" -c:v libx264 -preset slow -crf "${3:-28}" -pix_fmt yuv420p -movflags +faststart "$2"
b=$(stat -c %s "$2"); echo "$2: $((b/1024)) KB"
[ "$b" -le 4000000 ] || { echo "Vẫn trên 4MB. Cắt ngắn video hoặc tăng CRF (ví dụ 32)."; exit 1; }
