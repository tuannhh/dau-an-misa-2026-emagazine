// Mô-đun sinh toạ độ đám điểm 3D cho E-magazine "26 dấu ấn năm 2026" - Tập đoàn MISA.
// ES module thuần, không import. Mỗi hàm trả về { viTri: Float32Array(n*3), sac: Float32Array(n) }.
// Hệ toạ độ: mặt chính hướng +Z, trục Y lên trên, gọn trong hình cầu bán kính ~5 quanh gốc.

const PI = Math.PI;
const HAI_PI = PI * 2;
const GOC_VANG = 2.399963229728653; // PI * (3 - sqrt(5))

// --- Tiện ích nội bộ (không cấp phát trong vòng lặp điểm) ---

function kep01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function phanBo(tong, tyLe) {
  const len = tyLe.length;
  const kq = new Int32Array(len);
  let tongTyLe = 0;
  for (let i = 0; i < len; i++) tongTyLe += tyLe[i];
  if (tong <= 0 || tongTyLe <= 0) return kq;
  let daDung = 0;
  for (let i = 0; i < len - 1; i++) {
    const c = Math.floor((tong * tyLe[i]) / tongTyLe);
    kq[i] = c;
    daDung += c;
  }
  kq[len - 1] = Math.max(0, tong - daDung);
  return kq;
}

function xoayHe(viTri, n, rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  for (let i = 0; i < n; i++) {
    const p = i * 3;
    let x = viTri[p];
    let y = viTri[p + 1];
    let z = viTri[p + 2];
    if (rx !== 0) {
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      y = y1;
      z = z1;
    }
    if (ry !== 0) {
      const x2 = x * cy + z * sy;
      const z2 = -x * sy + z * cy;
      x = x2;
      z = z2;
    }
    if (rz !== 0) {
      const x3 = x * cz - y * sz;
      const y3 = x * sz + y * cz;
      x = x3;
      y = y3;
    }
    viTri[p] = x;
    viTri[p + 1] = y;
    viTri[p + 2] = z;
  }
}

function veDoan(viTri, sac, idx, cnt, x0, y0, z0, x1, y1, z1, s0, s1, jit, rng) {
  if (cnt <= 0) return idx;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const ds = s1 - s0;
  for (let i = 0; i < cnt; i++) {
    const t = (i + rng()) / cnt;
    const p = idx * 3;
    viTri[p] = x0 + dx * t + (rng() - 0.5) * jit;
    viTri[p + 1] = y0 + dy * t + (rng() - 0.5) * jit;
    viTri[p + 2] = z0 + dz * t + (rng() - 0.5) * jit;
    sac[idx] = kep01(s0 + ds * t);
    idx++;
  }
  return idx;
}

function veVongXY(viTri, sac, idx, cnt, cx, cy, z, r, sMin, sMax, jitXY, jitZ, rng) {
  if (cnt <= 0) return idx;
  const ds = sMax - sMin;
  for (let i = 0; i < cnt; i++) {
    const a = ((i + rng()) / cnt) * HAI_PI;
    const rr = r + (rng() - 0.5) * jitXY;
    const p = idx * 3;
    viTri[p] = cx + Math.cos(a) * rr;
    viTri[p + 1] = cy + Math.sin(a) * rr;
    viTri[p + 2] = z + (rng() - 0.5) * jitZ;
    sac[idx] = kep01(sMin + rng() * ds);
    idx++;
  }
  return idx;
}

function veChuNhatZ(viTri, sac, idx, cnt, cx, cy, z, w, h, sVal, jit, rng) {
  if (cnt <= 0) return idx;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const chuVi = 2 * (w + h);
  if (chuVi < 1e-6) return idx;
  const cTop = Math.floor((cnt * w) / chuVi);
  const cBot = Math.floor((cnt * w) / chuVi);
  const cLeft = Math.floor((cnt * h) / chuVi);
  const cRight = cnt - cTop - cBot - cLeft;
  idx = veDoan(viTri, sac, idx, cTop, cx - hw, cy + hh, z, cx + hw, cy + hh, z, sVal, sVal, jit, rng);
  idx = veDoan(viTri, sac, idx, cBot, cx - hw, cy - hh, z, cx + hw, cy - hh, z, sVal, sVal, jit, rng);
  idx = veDoan(viTri, sac, idx, cLeft, cx - hw, cy - hh, z, cx - hw, cy + hh, z, sVal, sVal, jit, rng);
  idx = veDoan(viTri, sac, idx, cRight, cx + hw, cy - hh, z, cx + hw, cy + hh, z, sVal, sVal, jit, rng);
  return idx;
}

function lapDayConLai(viTri, sac, idx, soLuong, rng) {
  while (idx < soLuong) {
    const p = idx * 3;
    const a = rng() * HAI_PI;
    const r = rng() * 0.15;
    viTri[p] = Math.cos(a) * r;
    viTri[p + 1] = Math.sin(a) * r;
    viTri[p + 2] = (rng() - 0.5) * 0.1;
    sac[idx] = 0.2;
    idx++;
  }
  return idx;
}

// ============================================================================
// 2. PHẦN MỀM
// Chồng 5 tấm cửa sổ phần mềm bán trong suốt xếp lớp theo chiều sâu, nhìn chéo,
// có thanh tiêu đề và các dòng/cột dữ liệu.
// ============================================================================
export function phanMem(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const soCuaSo = 5;
  // Tấm trước sáng & đậm hơn, tấm sau mỏng hơn nhưng vẫn rõ từng lớp
  const bo = phanBo(soLuong, [0.15, 0.17, 0.20, 0.22, 0.24, 0.02]);
  const W = 4.8;
  const H = 3.05;
  const hw = W * 0.5;
  const hh = H * 0.5;
  const chieuCaoHeader = 0.42;
  const rongSidebar = 0.96;

  let idx = 0;

  for (let k = 0; k < soCuaSo; k++) {
    const u = k - 2; // -2 .. +2
    const cx = u * 0.42;
    const cy = -u * 0.21;
    const cz = u * 0.92;
    const heSoSang = 0.58 + (k / (soCuaSo - 1)) * 0.42; // 0.58 -> 1.0
    const sVien = kep01(heSoSang * 0.96);
    const sNoiDung = kep01(heSoSang * 0.72);
    const sMo = kep01(heSoSang * 0.48);

    const sub = phanBo(bo[k], [0.22, 0.16, 0.14, 0.38, 0.10]);

    // 2a. Khung viền cửa sổ (viền đôi mảnh ở tấm trước)
    idx = veChuNhatZ(viTri, sac, idx, sub[0], cx, cy, cz, W, H, sVien, 0.014, rng);

    // 2b. Thanh tiêu đề (đường ngang + 3 nút điều khiển + thanh tìm kiếm)
    {
      const cHead = phanBo(sub[1], [0.42, 0.28, 0.30]);
      const yBar = cy + hh - chieuCaoHeader;
      const yMid = cy + hh - chieuCaoHeader * 0.5;
      idx = veDoan(viTri, sac, idx, cHead[0], cx - hw, yBar, cz, cx + hw, yBar, cz, sVien * 0.85, sVien * 0.85, 0.012, rng);

      // 3 nút tròn góc trái thanh tiêu đề
      const cNut = Math.floor(cHead[1] / 3);
      const duNut = cHead[1] - cNut * 3;
      for (let d = 0; d < 3; d++) {
        const cn = cNut + (d < duNut ? 1 : 0);
        idx = veVongXY(viTri, sac, idx, cn, cx - hw + 0.24 + d * 0.22, yMid, cz + 0.01, 0.062, sVien * 0.9, Math.min(1, sVien * 1.05), 0.008, 0.008, rng);
      }

      // Khung thanh địa chỉ / tìm kiếm
      idx = veChuNhatZ(viTri, sac, idx, cHead[2], cx + 0.25, yMid, cz + 0.01, 2.2, 0.20, sNoiDung, 0.010, rng);
    }

    // 2c. Thanh điều hướng bên trái (sidebar)
    {
      const cSide = phanBo(sub[2], [0.35, 0.65]);
      const xDiv = cx - hw + rongSidebar;
      const yTop = cy + hh - chieuCaoHeader;
      const yBot = cy - hh;
      idx = veDoan(viTri, sac, idx, cSide[0], xDiv, yBot, cz, xDiv, yTop, cz, sMo, sMo, 0.012, rng);

      const soMuc = 6;
      const bMuc = Math.floor(cSide[1] / soMuc);
      const dMuc = cSide[1] - bMuc * soMuc;
      for (let m = 0; m < soMuc; m++) {
        const cm = bMuc + (m < dMuc ? 1 : 0);
        const ym = yTop - 0.30 - m * 0.36;
        const dai = 0.52 + ((m * 37 + k * 19) % 3) * 0.09;
        const sItem = m === (k % 4) ? sVien : sMo;
        idx = veDoan(viTri, sac, idx, cm, cx - hw + 0.16, ym, cz + 0.01, cx - hw + 0.16 + dai, ym, cz + 0.01, sItem, sItem, 0.014, rng);
      }
    }

    // 2d. Khu vực dữ liệu chính (khác nhau tinh tế theo từng lớp phần mềm)
    {
      const xL = cx - hw + rongSidebar + 0.18;
      const xR = cx + hw - 0.18;
      const yT = cy + hh - chieuCaoHeader - 0.18;
      const yB = cy - hh + 0.18;
      const wIn = xR - xL;
      const hIn = yT - yB;
      const cData = sub[3];

      if (k === 4 || k === 2) {
        // Bảng dữ liệu đa cột + thẻ KPI phía trên (tấm trước & tấm giữa)
        const phan = phanBo(cData, [0.28, 0.44, 0.28]);
        // 3 thẻ KPI phía trên
        const wThe = (wIn - 0.28) / 3;
        const hThe = 0.62;
        const yThe = yT - hThe * 0.5;
        const bT = Math.floor(phan[0] / 3);
        const dT = phan[0] - bT * 3;
        for (let t = 0; t < 3; t++) {
          const ct = bT + (t < dT ? 1 : 0);
          const xThe = xL + wThe * 0.5 + t * (wThe + 0.14);
          const cKh = Math.floor(ct * 0.68);
          const cBar = ct - cKh;
          idx = veChuNhatZ(viTri, sac, idx, cKh, xThe, yThe, cz + 0.01, wThe, hThe, sNoiDung, 0.011, rng);
          idx = veDoan(viTri, sac, idx, cBar, xThe - wThe * 0.34, yThe - 0.08, cz + 0.02, xThe + wThe * (0.1 + t * 0.12), yThe - 0.08, cz + 0.02, sVien, sVien, 0.018, rng);
        }

        // 6 dòng ngang dữ liệu + thanh ô
        const yBangT = yT - hThe - 0.20;
        const soDong = 6;
        const buocY = (yBangT - yB) / soDong;
        const bD = Math.floor(phan[1] / soDong);
        const dD = phan[1] - bD * soDong;
        for (let r = 0; r < soDong; r++) {
          const cr = bD + (r < dD ? 1 : 0);
          const yr = yBangT - r * buocY;
          const cKe = Math.floor(cr * 0.45);
          const cO = cr - cKe;
          idx = veDoan(viTri, sac, idx, cKe, xL, yr, cz, xR, yr, cz, sMo * 0.85, sMo * 0.85, 0.010, rng);
          // 4 thanh dữ liệu rời theo 4 cột
          const bO = Math.floor(cO / 4);
          const dO = cO - bO * 4;
          for (let col = 0; col < 4; col++) {
            const co = bO + (col < dO ? 1 : 0);
            const x0 = xL + col * (wIn * 0.25) + 0.08;
            const len = wIn * (0.10 + ((r * 7 + col * 13 + k) % 5) * 0.025);
            const sCell = r === 0 ? sVien : sNoiDung;
            idx = veDoan(viTri, sac, idx, co, x0, yr - buocY * 0.5, cz + 0.015, x0 + len, yr - buocY * 0.5, cz + 0.015, sCell, sCell, 0.015, rng);
          }
        }

        // 4 đường phân cột đứng
        const soCot = 4;
        const bC = Math.floor(phan[2] / soCot);
        const dC = phan[2] - bC * soCot;
        for (let col = 0; col < soCot; col++) {
          const cc = bC + (col < dC ? 1 : 0);
          const xc = xL + (col + 1) * (wIn / (soCot + 1));
          idx = veDoan(viTri, sac, idx, cc, xc, yB, cz, xc, yBangT, cz, sMo * 0.75, sMo * 0.75, 0.010, rng);
        }
      } else if (k === 3) {
        // Biểu đồ cột tăng trưởng + danh sách dòng chỉ số
        const phan = phanBo(cData, [0.58, 0.42]);
        const soCot = 8;
        const bC = Math.floor(phan[0] / soCot);
        const dC = phan[0] - bC * soCot;
        const wKhu = wIn * 0.56;
        for (let c = 0; c < soCot; c++) {
          const cc = bC + (c < dC ? 1 : 0);
          const xc = xL + 0.14 + c * (wKhu / soCot);
          const cao = 0.42 + ((c * 0.22 + (c % 2) * 0.18) % 1.45);
          idx = veChuNhatZ(viTri, sac, idx, cc, xc, yB + cao * 0.5, cz + 0.02, 0.14, cao, c >= 5 ? sVien : sNoiDung, 0.012, rng);
        }
        // 5 dòng chỉ số bên phải
        const soDong = 5;
        const bD = Math.floor(phan[1] / soDong);
        const dD = phan[1] - bD * soDong;
        const xP = xL + wKhu + 0.26;
        for (let r = 0; r < soDong; r++) {
          const cr = bD + (r < dD ? 1 : 0);
          const yr = yT - 0.26 - r * 0.42;
          const dai = (xR - xP) * (0.48 + ((r * 23) % 5) * 0.12);
          idx = veDoan(viTri, sac, idx, cr, xP, yr, cz + 0.01, xP + dai, yr, cz + 0.01, sNoiDung, sVien, 0.016, rng);
        }
      } else if (k === 1) {
        // Biểu đồ đường xu hướng + lưới tọa độ
        const phan = phanBo(cData, [0.35, 0.65]);
        const soLuoi = 4;
        const bL = Math.floor(phan[0] / soLuoi);
        const dL = phan[0] - bL * soLuoi;
        for (let g = 0; g < soLuoi; g++) {
          const cg = bL + (g < dL ? 1 : 0);
          const yg = yB + (g / (soLuoi - 1)) * hIn;
          idx = veDoan(viTri, sac, idx, cg, xL, yg, cz, xR, yg, cz, sMo * 0.7, sMo * 0.7, 0.01, rng);
        }
        const soDoan = 10;
        const bS = Math.floor(phan[1] / soDoan);
        const dS = phan[1] - bS * soDoan;
        for (let s = 0; s < soDoan; s++) {
          const cs = bS + (s < dS ? 1 : 0);
          const t0 = s / soDoan;
          const t1 = (s + 1) / soDoan;
          const x0 = xL + t0 * wIn;
          const x1 = xL + t1 * wIn;
          const y0 = yB + hIn * (0.18 + 0.55 * t0 + 0.14 * Math.sin(t0 * 7.5));
          const y1 = yB + hIn * (0.18 + 0.55 * t1 + 0.14 * Math.sin(t1 * 7.5));
          idx = veDoan(viTri, sac, idx, cs, x0, y0, cz + 0.02, x1, y1, cz + 0.02, sNoiDung, sVien, 0.015, rng);
        }
      } else {
        // Lớp sau cùng: lưới 3x2 mô-đun phần mềm
        const soO = 6;
        const bO = Math.floor(cData / soO);
        const dO = cData - bO * soO;
        const wO = (wIn - 0.30) / 3;
        const hO = (hIn - 0.22) / 2;
        for (let m = 0; m < soO; m++) {
          const cm = bO + (m < dO ? 1 : 0);
          const col = m % 3;
          const row = Math.floor(m / 3);
          const xo = xL + wO * 0.5 + col * (wO + 0.15);
          const yo = yT - hO * 0.5 - row * (hO + 0.22);
          idx = veChuNhatZ(viTri, sac, idx, cm, xo, yo, cz + 0.01, wO, hO, sNoiDung, 0.012, rng);
        }
      }
    }

    // 2e. Mặt kính bán trong suốt rất thưa
    const cKinh = sub[4];
    for (let i = 0; i < cKinh; i++) {
      const p = idx * 3;
      viTri[p] = cx + (rng() - 0.5) * W;
      viTri[p + 1] = cy + (rng() - 0.5) * H;
      viTri[p + 2] = cz + (rng() - 0.5) * 0.02;
      sac[idx] = 0.06 + rng() * 0.10 * heSoSang;
      idx++;
    }
  }

  // 4 tia dẫn chiều sâu mảnh nối 4 góc từ cửa sổ sau cùng lên cửa sổ trước nhất
  {
    const cTia = bo[5];
    const bT = Math.floor(cTia / 4);
    const dT = cTia - bT * 4;
    const gocX = [-hw, hw, -hw, hw];
    const gocY = [-hh, -hh, hh, hh];
    for (let g = 0; g < 4; g++) {
      const cg = bT + (g < dT ? 1 : 0);
      idx = veDoan(
        viTri, sac, idx, cg,
        -0.84 + gocX[g], 0.42 + gocY[g], -1.84,
        0.84 + gocX[g], -0.42 + gocY[g], 1.84,
        0.16, 0.34, 0.015, rng
      );
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  // Nhìn chéo 3D để thấy rõ cả 5 lớp xếp chồng theo chiều sâu
  xoayHe(viTri, soLuong, 0.17, -0.46, 0.04);
  return { viTri, sac };
}

// ============================================================================
// 3. BỘ NÃO AI
// Nhìn nghiêng 3/4 rõ dáng não (thuỳ trán, thuỳ đỉnh, thuỳ chẩm, tiểu não,
// thân não), viền ngoài liền mạch đậm nét; nửa trái nếp cuộn hữu cơ dày uốn lượn,
// nửa phải mạng mạch điện gấp khúc 90° nối liền kết thúc bằng chấm tròn.
// ============================================================================
function catmullRom2D(pts, closed, soMau) {
  const m = pts.length;
  const xs = new Float32Array(soMau);
  const ys = new Float32Array(soMau);
  if (m < 2 || soMau <= 0) return { xs, ys };
  const soDoan = closed ? m : m - 1;
  for (let i = 0; i < soMau; i++) {
    const u = closed ? (i / soMau) * soDoan : (i / Math.max(1, soMau - 1)) * soDoan;
    const seg = Math.min(soDoan - 1, Math.floor(u));
    const t = u - seg;
    const t2 = t * t;
    const t3 = t2 * t;

    let i0, i1, i2, i3;
    if (closed) {
      i0 = (seg - 1 + m) % m;
      i1 = seg % m;
      i2 = (seg + 1) % m;
      i3 = (seg + 2) % m;
    } else {
      i0 = Math.max(0, seg - 1);
      i1 = seg;
      i2 = Math.min(m - 1, seg + 1);
      i3 = Math.min(m - 1, seg + 2);
    }

    const p0x = pts[i0][0], p0y = pts[i0][1];
    const p1x = pts[i1][0], p1y = pts[i1][1];
    const p2x = pts[i2][0], p2y = pts[i2][1];
    const p3x = pts[i3][0], p3y = pts[i3][1];

    xs[i] = 0.5 * (
      (2 * p1x) +
      (-p0x + p2x) * t +
      (2 * p0x - 5 * p1x + 4 * p2x - p3x) * t2 +
      (-p0x + 3 * p1x - 3 * p2x + p3x) * t3
    );
    ys[i] = 0.5 * (
      (2 * p1y) +
      (-p0y + p2y) * t +
      (2 * p0y - 5 * p1y + 4 * p2y - p3y) * t2 +
      (-p0y + 3 * p1y - 3 * p2y + p3y) * t3
    );
  }
  return { xs, ys };
}

function veDuongCong3D(viTri, sac, idx, cnt, xs, ys, closed, zFn, zLech, doDay, sMin, sMax, rng) {
  if (cnt <= 0) return idx;
  const m = xs.length;
  if (m < 2) return idx;
  const soDoan = closed ? m : m - 1;
  // Tính độ dài tích luỹ để rải điểm đều theo chiều dài cung
  const cumLen = new Float32Array(soDoan + 1);
  let tongDai = 0;
  for (let i = 0; i < soDoan; i++) {
    const j = closed ? (i + 1) % m : i + 1;
    const dx = xs[j] - xs[i];
    const dy = ys[j] - ys[i];
    tongDai += Math.sqrt(dx * dx + dy * dy);
    cumLen[i + 1] = tongDai;
  }
  if (tongDai < 1e-6) tongDai = 1;

  const ds = sMax - sMin;
  let seg = 0;
  for (let i = 0; i < cnt; i++) {
    const target = ((i + rng()) / cnt) * tongDai;
    while (seg < soDoan - 1 && cumLen[seg + 1] < target) seg++;
    const segStart = cumLen[seg];
    const segLen = cumLen[seg + 1] - segStart;
    const lt = segLen > 1e-6 ? (target - segStart) / segLen : 0;
    const j = closed ? (seg + 1) % m : seg + 1;
    const x0 = xs[seg], y0 = ys[seg];
    const dx = xs[j] - x0, dy = ys[j] - y0;
    const x = x0 + dx * lt;
    const y = y0 + dy * lt;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const w = (rng() * 2 - 1) * doDay;
    const px = x + nx * w;
    const py = y + ny * w;
    const zBase = zFn(px, py);
    const p = idx * 3;
    viTri[p] = px;
    viTri[p + 1] = py;
    viTri[p + 2] = zBase + zLech + (rng() - 0.5) * doDay * 0.85;
    sac[idx] = kep01(sMin + rng() * ds);
    idx++;
  }
  return idx;
}

// Đường viền giải phẫu nhìn nghiêng (hướng mặt sang trái: trán trái, chẩm & tiểu não phải)
const VIEN_DAI_NAO = [
  [-4.54,  0.42], // Cực trán (thuỳ trán)
  [-4.34,  1.42], // Trán trên
  [-3.62,  2.36], // Trán - đỉnh
  [-2.42,  3.00], // Đỉnh trước
  [-0.95,  3.36], // Thuỳ đỉnh trước
  [ 0.55,  3.40], // Đỉnh cao nhất (thuỳ đỉnh)
  [ 1.98,  3.08], // Thuỳ đỉnh sau
  [ 3.22,  2.44], // Đỉnh - chẩm
  [ 4.10,  1.56], // Thuỳ chẩm trên
  [ 4.50,  0.60], // Cực chẩm
  [ 4.34, -0.30], // Dưới cực chẩm
  [ 3.62, -0.84], // Mép dưới thuỳ chẩm
  [ 2.86, -0.90], // Khuyết chẩm - tiểu não
  [ 1.75, -1.08], // Bờ lều tiểu não
  [ 0.72, -1.36], // Đáy sau thái dương
  [-0.08, -1.56], // Giao thái dương - thân não
  [-0.90, -1.78], // Đáy thuỳ thái dương
  [-1.92, -1.62], // Thái dương giữa
  [-2.58, -1.24], // Cực thuỳ thái dương
  [-2.82, -0.88], // Khuyết rãnh bên / ổ mắt
  [-3.58, -0.78], // Mặt dưới thuỳ trán
  [-4.24, -0.24], // Góc dưới cực trán
];

// Ba cung viền ngoài ghép liền mạch thành đường bao trọn vẹn của toàn bộ bộ não
const CUNG_VIEN_DAI_NAO = [
  [-0.08, -1.56],
  [-0.90, -1.78],
  [-1.92, -1.62],
  [-2.58, -1.24],
  [-2.82, -0.88],
  [-3.58, -0.78],
  [-4.24, -0.24],
  [-4.54,  0.42],
  [-4.34,  1.42],
  [-3.62,  2.36],
  [-2.42,  3.00],
  [-0.95,  3.36],
  [ 0.55,  3.40],
  [ 1.98,  3.08],
  [ 3.22,  2.44],
  [ 4.10,  1.56],
  [ 4.50,  0.60],
  [ 4.34, -0.30],
  [ 3.62, -0.84],
  [ 2.86, -0.90],
];

const CUNG_VIEN_TIEU_NAO = [
  [ 2.86, -0.90],
  [ 3.54, -1.24],
  [ 3.56, -1.94],
  [ 2.86, -2.50],
  [ 1.84, -2.54],
  [ 1.10, -2.14],
];

const CUNG_VIEN_THAN_NAO = [
  [ 1.10, -2.14],
  [ 1.16, -2.86],
  [ 1.36, -3.56],
  [ 0.60, -3.62],
  [ 0.42, -2.84],
  [ 0.08, -2.18],
  [-0.08, -1.56],
];

const RANH_BEN_SYLVIUS = [
  [-2.76, -0.86],
  [-2.05, -0.60],
  [-1.22, -0.28],
  [-0.42,  0.14],
  [ 0.02,  0.34],
];

const RANH_LEU_TIEU_NAO = [
  [ 0.85, -1.50],
  [ 1.68, -1.16],
  [ 2.38, -0.98],
  [ 2.86, -0.90],
];

// 18 dải nếp cuộn hữu cơ uốn lượn dày dặn phủ kín nửa trái (trán, đỉnh trước, thái dương)
const NEP_CUON_HUU_CO = [
  // Cụm cực trán ôm cong theo vòm trán
  [[-4.06, -0.04], [-4.22,  0.58], [-3.98,  1.34], [-3.42,  2.04], [-2.56,  2.60]],
  [[-3.68, -0.46], [-3.54,  0.16], [-3.82,  0.80], [-3.42,  1.50], [-2.76,  2.00], [-2.12,  2.54]],
  [[-3.38, -0.54], [-2.88, -0.44], [-2.96,  0.14], [-3.34,  0.56], [-2.92,  1.08]],
  // Vòm đỉnh trước & hồi trán trên uốn lượn chữ S sâu
  [[-2.18,  2.86], [-1.36,  3.04], [-0.62,  3.12], [-0.10,  3.04]],
  [[-2.84,  2.38], [-2.22,  2.24], [-1.70,  2.68], [-1.02,  2.64], [-0.46,  2.82], [-0.10,  2.58]],
  [[-2.92,  1.76], [-2.28,  1.88], [-1.84,  1.52], [-1.34,  2.14], [-0.76,  2.24], [-0.12,  2.08]],
  [[-1.62,  2.80], [-1.32,  2.36], [-0.90,  2.48], [-0.68,  1.96]],
  // Hồi trước trung tâm uốn dọc lượn sóng
  [[-0.56,  2.82], [-0.88,  2.30], [-0.42,  1.76], [-0.82,  1.24], [-0.32,  0.74], [-0.64,  0.24]],
  [[-0.14,  2.36], [-0.30,  1.72], [-0.12,  1.14], [-0.30,  0.58], [-0.12,  0.08]],
  // Hồi trán giữa & trán dưới cuộn xoắn hữu cơ
  [[-3.22,  1.22], [-2.66,  1.42], [-2.30,  1.00], [-2.66,  0.56], [-2.14,  0.36]],
  [[-2.42,  1.56], [-1.88,  1.28], [-1.42,  1.66], [-1.04,  1.22], [-1.42,  0.76], [-0.94,  0.48]],
  [[-2.62,  0.06], [-2.24,  0.64], [-1.72,  0.90], [-1.48,  0.40], [-1.88,  0.02]],
  [[-2.56, -0.56], [-2.20, -0.16], [-1.62, -0.06], [-1.24,  0.34], [-0.82,  0.12]],
  [[-1.96,  1.04], [-1.64,  0.54], [-1.18,  0.78], [-0.72,  0.60]],
  // 4 dải nếp cuộn thuỳ thái dương lượn sóng phía dưới rãnh Sylvius
  [[-2.42, -1.04], [-1.84, -0.78], [-1.24, -0.54], [-0.64, -0.24], [-0.12, -0.08]],
  [[-2.24, -1.28], [-1.68, -1.12], [-1.10, -0.90], [-0.56, -0.66], [-0.10, -0.50]],
  [[-1.82, -1.48], [-1.24, -1.40], [-0.70, -1.16], [-0.24, -0.96], [-0.08, -0.90]],
  [[-1.26, -1.62], [-0.72, -1.54], [-0.28, -1.34]],
];

export function boNao(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  // Xây bảng biên yLo(x), yHi(x) từ đường spline kín của đại não (cùng 1 hình học với viền ngoài)
  const BINS = 256;
  const xMin = -4.56;
  const xMax = 4.52;
  const invSpan = 1 / (xMax - xMin);
  const yLo = new Float32Array(BINS);
  const yHi = new Float32Array(BINS);
  yLo.fill(1e9);
  yHi.fill(-1e9);

  const mauDaiNao = catmullRom2D(VIEN_DAI_NAO, true, 1024);
  for (let i = 0; i < 1024; i++) {
    const j = (i + 1) % 1024;
    const ax = mauDaiNao.xs[i], ay = mauDaiNao.ys[i];
    const bx = mauDaiNao.xs[j], by = mauDaiNao.ys[j];
    const ba = Math.max(0, Math.min(BINS - 1, Math.floor((ax - xMin) * invSpan * (BINS - 1))));
    const bb = Math.max(0, Math.min(BINS - 1, Math.floor((bx - xMin) * invSpan * (BINS - 1))));
    const b0 = ba < bb ? ba : bb;
    const b1 = ba < bb ? bb : ba;
    for (let b = b0; b <= b1; b++) {
      const xb = xMin + (b / (BINS - 1)) * (xMax - xMin);
      const t = Math.abs(bx - ax) > 1e-6 ? Math.max(0, Math.min(1, (xb - ax) / (bx - ax))) : 0.5;
      const yb = ay + (by - ay) * t;
      if (yb < yLo[b]) yLo[b] = yb;
      if (yb > yHi[b]) yHi[b] = yb;
    }
  }
  // Khoá biên phòng trường hợp ô đầu/cuối trống
  for (let b = 1; b < BINS; b++) {
    if (yLo[b] > 1e8 && yLo[b - 1] < 1e8) { yLo[b] = yLo[b - 1]; yHi[b] = yHi[b - 1]; }
  }
  for (let b = BINS - 2; b >= 0; b--) {
    if (yLo[b] > 1e8 && yLo[b + 1] < 1e8) { yLo[b] = yLo[b + 1]; yHi[b] = yHi[b + 1]; }
  }

  // Chiều sâu 3D vòm bán cầu đại não (bằng 0 đúng trên viền ngoài, phồng tới ~2.02 ở giữa)
  const zDaiNao = (x, y) => {
    const f = (x - xMin) * invSpan;
    if (f <= 0.002 || f >= 0.998) return 0;
    const fb = f * (BINS - 1);
    const b0 = Math.max(0, Math.min(BINS - 2, Math.floor(fb)));
    const frac = fb - b0;
    const lo = yLo[b0] + (yLo[b0 + 1] - yLo[b0]) * frac;
    const hi = yHi[b0] + (yHi[b0 + 1] - yHi[b0]) * frac;
    const h = hi - lo;
    if (h < 1e-4 || y <= lo || y >= hi) return 0;
    const v = (2 * (y - lo)) / h - 1;
    const sv = Math.sqrt(Math.max(0, 1 - v * v));
    const su = Math.pow(Math.sin(f * PI), 0.56);
    return 2.02 * sv * su;
  };

  // Chiều sâu 3D tiểu não (khối bầu dục nổi phía sau dưới)
  const zTieuNao = (x, y) => {
    const dx = (x - 2.34) / 1.24;
    const dy = (y + 1.72) / 0.84;
    const d2 = dx * dx + dy * dy;
    if (d2 >= 1) return 0;
    return 1.22 * Math.sqrt(Math.max(0, 1 - d2));
  };

  // Chiều sâu 3D chung cho nửa mạch điện (đại não hoặc tiểu não)
  const zMatPhai = (x, y) => {
    const zd = zDaiNao(x, y);
    const zt = zTieuNao(x, y);
    return zd > zt ? zd : zt;
  };

  // Hàm z = 0 dành cho đường viền silhouette ngoài liền mạch
  const zKhong = () => 0;

  // Phân bổ điểm có chủ đích
  const bo = phanBo(soLuong, [
    0.19, // 0: Đường viền ngoài liền mạch đậm nét + rãnh Sylvius & lều tiểu não
    0.35, // 1: Nửa trái - nếp cuộn hữu cơ dày & uốn lượn (trước đậm + sau mờ tạo khối 3D)
    0.35, // 2: Nửa phải - mạng lưới mạch điện 90° nối liền + chấm tròn + IC + tiểu não mạch
    0.06, // 3: Thân não 3D (trục sống + sợi/bus mạch dọc)
    0.05, // 4: Lớp vỏ 3D thưa (mặt trước & mặt sau) tạo cảm giác khối cầu não thật
  ]);

  let idx = 0;

  // --- 0. ĐƯỜNG VIỀN NGOÀI LIỀN MẠCH ĐẬM NÉT & RÃNH CHIA THUỲ ---
  {
    const sub = phanBo(bo[0], [0.56, 0.16, 0.14, 0.08, 0.06]);
    const sDaiNao = catmullRom2D(CUNG_VIEN_DAI_NAO, false, 260);
    const sTieuNao = catmullRom2D(CUNG_VIEN_TIEU_NAO, false, 90);
    const sThanNao = catmullRom2D(CUNG_VIEN_THAN_NAO, false, 90);
    const sSylvius = catmullRom2D(RANH_BEN_SYLVIUS, false, 64);
    const sLeu = catmullRom2D(RANH_LEU_TIEU_NAO, false, 64);

    // Đường viền ngoài chính sắc nét, liền mạch (trán -> đỉnh -> chẩm -> tiểu não -> thân não -> thái dương)
    idx = veDuongCong3D(viTri, sac, idx, sub[0], sDaiNao.xs, sDaiNao.ys, false, zKhong, 0.04, 0.045, 0.90, 1.0, rng);
    idx = veDuongCong3D(viTri, sac, idx, sub[1], sTieuNao.xs, sTieuNao.ys, false, zKhong, 0.04, 0.042, 0.88, 0.98, rng);
    idx = veDuongCong3D(viTri, sac, idx, sub[2], sThanNao.xs, sThanNao.ys, false, zKhong, 0.04, 0.040, 0.84, 0.96, rng);
    // Rãnh Sylvius & rãnh lều tiểu não nằm nổi trên mặt trước (+Z) giúp phân tách các thuỳ rõ ràng
    idx = veDuongCong3D(viTri, sac, idx, sub[3], sSylvius.xs, sSylvius.ys, false, zDaiNao, 0.06, 0.036, 0.82, 0.96, rng);
    idx = veDuongCong3D(viTri, sac, idx, sub[4], sLeu.xs, sLeu.ys, false, zMatPhai, 0.05, 0.034, 0.78, 0.92, rng);
  }

  // --- 1. NỬA TRÁI (x <= 0): NẾP CUỘN HỮU CƠ DÀY VÀ UỐN LƯỢN ---
  {
    const sub = phanBo(bo[1], [0.84, 0.16]);
    const cTruoc = sub[0];
    const cSau = sub[1];

    // Tính trước mẫu spline & chiều dài cho 18 nếp cuộn hữu cơ
    const soNep = NEP_CUON_HUU_CO.length;
    const mauNep = new Array(soNep);
    const daiNep = new Float32Array(soNep);
    const cumNep = new Array(soNep);
    const M_NEP = 56;

    for (let k = 0; k < soNep; k++) {
      const m = catmullRom2D(NEP_CUON_HUU_CO[k], false, M_NEP);
      mauNep[k] = m;
      const cum = new Float32Array(M_NEP);
      let td = 0;
      for (let i = 0; i < M_NEP - 1; i++) {
        const dx = m.xs[i + 1] - m.xs[i];
        const dy = m.ys[i + 1] - m.ys[i];
        td += Math.sqrt(dx * dx + dy * dy);
        cum[i + 1] = td;
      }
      daiNep[k] = td > 1e-4 ? td : 1;
      cumNep[k] = cum;
    }

    // 1a. Mặt trước (+Z): các ống nếp cuộn dày nổi khối 3D rõ nét, cách nhau bởi rãnh tối
    const boNepTruoc = phanBo(cTruoc, daiNep);
    for (let k = 0; k < soNep; k++) {
      const ck = boNepTruoc[k];
      if (ck <= 0) continue;
      const xs = mauNep[k].xs;
      const ys = mauNep[k].ys;
      const cum = cumNep[k];
      const td = daiNep[k];
      let seg = 0;
      for (let i = 0; i < ck; i++) {
        const target = ((i + rng()) / ck) * td;
        while (seg < M_NEP - 2 && cum[seg + 1] < target) seg++;
        const segLen = cum[seg + 1] - cum[seg];
        const lt = segLen > 1e-6 ? (target - cum[seg]) / segLen : 0;
        const x0 = xs[seg], y0 = ys[seg];
        const dx = xs[seg + 1] - x0, dy = ys[seg + 1] - y0;
        const cx = x0 + dx * lt;
        const cy = y0 + dy * lt;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        // Phân bố hơi đậm về 2 gờ sống ống nếp cuộn để đường cuộn dày & sắc khối
        const u = rng() * 2 - 1; // -1..+1
        const wNorm = Math.sign(u) * Math.pow(Math.abs(u), 0.72);
        const w = wNorm * 0.088;
        const px = cx + nx * w;
        const py = cy + ny * w;
        const zSurf = zDaiNao(px, py);
        const zVom = 0.16 * Math.sqrt(Math.max(0, 1 - wNorm * wNorm));
        const p = idx * 3;
        viTri[p] = px;
        viTri[p + 1] = py;
        viTri[p + 2] = zSurf + zVom + (rng() - 0.5) * 0.02;

        // Sống đỉnh sáng rực, mép gờ hơi đậm nét hơn
        const go = 0.72 + 0.26 * Math.pow(Math.abs(wNorm), 0.6);
        const nhip = 0.90 + 0.10 * Math.sin(target * 2.8 + k);
        sac[idx] = kep01(go * nhip);
        idx++;
      }
    }

    // 1b. Mặt sau (-Z) mờ hơn để tạo cảm giác khối bán cầu 3D thật
    const boNepSau = phanBo(cSau, daiNep);
    for (let k = 0; k < soNep; k++) {
      const ck = boNepSau[k];
      if (ck <= 0) continue;
      const xs = mauNep[k].xs;
      const ys = mauNep[k].ys;
      const cum = cumNep[k];
      const td = daiNep[k];
      let seg = 0;
      for (let i = 0; i < ck; i++) {
        const target = ((i + rng()) / ck) * td;
        while (seg < M_NEP - 2 && cum[seg + 1] < target) seg++;
        const segLen = cum[seg + 1] - cum[seg];
        const lt = segLen > 1e-6 ? (target - cum[seg]) / segLen : 0;
        const x0 = xs[seg], y0 = ys[seg];
        const dx = xs[seg + 1] - x0, dy = ys[seg + 1] - y0;
        const cx = x0 + dx * lt;
        const cy = y0 + dy * lt;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const w = (rng() * 2 - 1) * 0.07;
        const px = cx - (dy / len) * w;
        const py = cy + (dx / len) * w;
        const zSurf = zDaiNao(px, py);
        const p = idx * 3;
        viTri[p] = px;
        viTri[p + 1] = py;
        viTri[p + 2] = -zSurf * 0.85 - 0.06;
        sac[idx] = 0.14 + rng() * 0.12;
        idx++;
      }
    }
  }

  // --- 2. NỬA PHẢI (x >= 0): MẠNG MẠCH ĐIỆN 90° NỐI LIỀN + CHẤM TRÒN ĐẦU CUỐI ---
  {
    const NX = 17;
    const NY = 24;
    const xG0 = 0.14;
    const yG0 = -2.42;
    const step = 0.255;
    const cellX = (ix) => xG0 + ix * step;
    const cellY = (iy) => yG0 + iy * step;
    const cid = (ix, iy) => iy * NX + ix;

    // Phân vùng ô hợp lệ: 1 = đại não phải, 2 = tiểu não
    const zone = new Uint8Array(NX * NY);
    for (let iy = 0; iy < NY; iy++) {
      const y = cellY(iy);
      for (let ix = 0; ix < NX; ix++) {
        const x = cellX(ix);
        const yLeu = -1.32 + 0.14 * x;
        if (y > yLeu && zDaiNao(x, y) > 0.34) {
          zone[cid(ix, iy)] = 1;
        } else if (zTieuNao(x, y) > 0.32) {
          zone[cid(ix, iy)] = 2;
        }
      }
    }

    const used = new Uint8Array(NX * NY);
    const deg = new Uint8Array(NX * NY);
    const edgeX0 = [];
    const edgeY0 = [];
    const edgeX1 = [];
    const edgeY1 = [];
    const edgeMain = []; // 1 = tuyến bus chính, 0 = nhánh con

    const themCanh = (ax, ay, bx, by, laMain) => {
      const a = cid(ax, ay);
      const b = cid(bx, by);
      used[a] = 1;
      used[b] = 1;
      deg[a]++;
      deg[b]++;
      edgeX0.push(cellX(ax));
      edgeY0.push(cellY(ay));
      edgeX1.push(cellX(bx));
      edgeY1.push(cellY(by));
      edgeMain.push(laMain);
    };

    const demHangXomDaDung = (ix, iy) => {
      let c = 0;
      if (ix > 0 && used[cid(ix - 1, iy)]) c++;
      if (ix + 1 < NX && used[cid(ix + 1, iy)]) c++;
      if (iy > 0 && used[cid(ix, iy - 1)]) c++;
      if (iy + 1 < NY && used[cid(ix, iy + 1)]) c++;
      return c;
    };

    // 2a. Khung trục bus chính nối liền nhau (không bao giờ rời rạc)
    // Trục dọc xương sống ix = 0 (biên chia hữu cơ - mạch, đi qua các ô zone 1)
    for (let iy = 0; iy < NY - 1; iy++) {
      if (zone[cid(0, iy)] === 1 && zone[cid(0, iy + 1)] === 1) {
        themCanh(0, iy, 0, iy + 1, 1);
      }
    }
    // 3 tuyến bus ngang chính tại iy = 8, 12, 18 xuất phát từ ix = 0
    const busNgang = [8, 12, 18];
    for (let b = 0; b < busNgang.length; b++) {
      const iy = busNgang[b];
      for (let ix = 0; ix < NX - 1; ix++) {
        if (zone[cid(ix, iy)] === 1 && zone[cid(ix + 1, iy)] === 1) {
          themCanh(ix, iy, ix + 1, iy, 1);
        } else if (ix > 0) {
          break;
        }
      }
    }
    // 2 tuyến bus dọc liên kết tại ix = 5 và ix = 10 nối các bus ngang thành mạng kín
    const busDoc = [5, 10];
    for (let b = 0; b < busDoc.length; b++) {
      const ix = busDoc[b];
      for (let iy = 7; iy < 19; iy++) {
        if (zone[cid(ix, iy)] === 1 && zone[cid(ix, iy + 1)] === 1) {
          themCanh(ix, iy, ix, iy + 1, 1);
        }
      }
    }

    // Cầu mạch dọc tại ix = 7 nối từ bus dưới (iy = 8) xuyên thẳng xuống trục giữa tiểu não (iy = 1)
    for (let iy = 7; iy >= 1; iy--) {
      themCanh(7, iy + 1, 7, iy, 1);
    }

    // 2b. Mọc các nhánh gấp khúc 90° nối trực tiếp từ trục bus lấp đầy mọi khoảng trống
    const dx4 = [1, 0, -1, 0];
    const dy4 = [0, 1, 0, -1];

    const mocNhanh = (sx, sy, dirStart, maxTurn) => {
      let cx = sx, cy = sy;
      let dir = dirStart;
      let daMoc = false;
      for (let luot = 0; luot <= maxTurn; luot++) {
        const buoc = luot === 0 ? 2 + ((sx + sy) % 2) : 2 + ((sx * 3 + sy + luot) % 3);
        let diDuoc = 0;
        for (let s = 0; s < buoc; s++) {
          const nx = cx + dx4[dir];
          const ny = cy + dy4[dir];
          if (nx < 0 || nx >= NX || ny < 0 || ny >= NY) break;
          const nid = cid(nx, ny);
          if (zone[nid] !== 1 || used[nid]) break;
          // Chỉ bước vào ô trống có đúng 1 láng giềng đã dùng (là ô hiện tại) để mạch thoáng, không dính cục
          if (demHangXomDaDung(nx, ny) !== 1) break;
          themCanh(cx, cy, nx, ny, 0);
          cx = nx;
          cy = ny;
          diDuoc++;
          daMoc = true;
        }
        if (diDuoc === 0) break;
        // Rẽ đúng 90 độ (trái hoặc phải)
        const lech = ((sx * 5 + sy * 3 + luot) & 1) === 0 ? 1 : 3;
        const dirA = (dir + lech) & 3;
        const dirB = (dir + 4 - lech) & 3;
        const nax = cx + dx4[dirA], nay = cy + dy4[dirA];
        if (
          nax >= 0 && nax < NX && nay >= 0 && nay < NY &&
          zone[cid(nax, nay)] === 1 && !used[cid(nax, nay)] &&
          demHangXomDaDung(nax, nay) === 1
        ) {
          dir = dirA;
        } else {
          dir = dirB;
        }
      }
      return daMoc;
    };

    // 2 lượt mọc nhánh từ mạng đã nối để phủ đều thuỳ đỉnh sau và thuỳ chẩm
    for (let pass = 0; pass < 2; pass++) {
      const seedsX = [];
      const seedsY = [];
      for (let iy = 0; iy < NY; iy++) {
        for (let ix = 0; ix < NX; ix++) {
          if (zone[cid(ix, iy)] === 1 && used[cid(ix, iy)]) {
            seedsX.push(ix);
            seedsY.push(iy);
          }
        }
      }
      for (let s = 0; s < seedsX.length; s++) {
        const sx = seedsX[s], sy = seedsY[s];
        const d0 = (sx + sy + pass) & 3;
        for (let k = 0; k < 4; k++) {
          const dir = (d0 + k) & 3;
          const nx = sx + dx4[dir], ny = sy + dy4[dir];
          if (
            nx >= 0 && nx < NX && ny >= 0 && ny < NY &&
            zone[cid(nx, ny)] === 1 && !used[cid(nx, ny)] &&
            demHangXomDaDung(nx, ny) === 1
          ) {
            mocNhanh(sx, sy, dir, pass === 0 ? 2 : 1);
          }
        }
      }
    }

    // 2c. 4 dải mạch ngang tiểu não rẽ 90° sang cả hai phía từ trục ix = 7 (mô phỏng lá tiểu não)
    for (let iy = 1; iy <= 4; iy++) {
      for (let ix = 7; ix < NX - 1; ix++) {
        if (zone[cid(ix + 1, iy)] === 2) {
          themCanh(ix, iy, ix + 1, iy, 0);
        } else {
          break;
        }
      }
      for (let ix = 7; ix > 0; ix--) {
        if (zone[cid(ix - 1, iy)] === 2) {
          themCanh(ix, iy, ix - 1, iy, 0);
        } else {
          break;
        }
      }
    }

    // Thu thập các nút đầu cuối (deg === 1 -> chấm tròn lớn sáng) và nút giao (deg >= 3 -> chấm nút nhỏ)
    const endX = [], endY = [];
    const juncX = [], juncY = [];
    for (let iy = 0; iy < NY; iy++) {
      for (let ix = 0; ix < NX; ix++) {
        const d = deg[cid(ix, iy)];
        if (d === 1) {
          endX.push(cellX(ix));
          endY.push(cellY(iy));
        } else if (d >= 3) {
          juncX.push(cellX(ix));
          juncY.push(cellY(iy));
        }
      }
    }

    // 3 khối vi mạch (IC) đặt ngay tại giao điểm các tuyến bus chính
    const chips = [
      [cellX(5),  cellY(12), 0.42, 0.42],
      [cellX(10), cellY(12), 0.38, 0.38],
      [cellX(5),  cellY(18), 0.36, 0.36],
    ];

    const sub = phanBo(bo[2], [0.58, 0.21, 0.05, 0.06, 0.10]);

    // Vẽ toàn bộ đường mạch 90° trên mặt trước (+Z)
    const soCanh = edgeX0.length;
    if (soCanh > 0) {
      const tyLeCanh = new Float32Array(soCanh);
      for (let e = 0; e < soCanh; e++) tyLeCanh[e] = edgeMain[e] ? 1.32 : 1.0;
      const boCanh = phanBo(sub[0], tyLeCanh);
      for (let e = 0; e < soCanh; e++) {
        const ce = boCanh[e];
        if (ce <= 0) continue;
        const ax = edgeX0[e], ay = edgeY0[e];
        const dx = edgeX1[e] - ax, dy = edgeY1[e] - ay;
        const sVal = edgeMain[e] ? 0.90 : 0.78;
        for (let i = 0; i < ce; i++) {
          const t = (i + rng()) / ce;
          const x = ax + dx * t;
          const y = ay + dy * t;
          const z = zMatPhai(x, y) + 0.05;
          const p = idx * 3;
          viTri[p] = x + (rng() - 0.5) * 0.014;
          viTri[p + 1] = y + (rng() - 0.5) * 0.014;
          viTri[p + 2] = z + (rng() - 0.5) * 0.012;
          sac[idx] = kep01(sVal + rng() * 0.08);
          idx++;
        }
      }
    }

    // Vẽ chấm tròn sáng nổi bật (vòng sắc + nhân sáng) ở MỌI đầu cuối nhánh mạch
    const soEnd = endX.length;
    if (soEnd > 0) {
      const bE = Math.floor(sub[1] / soEnd);
      const dE = sub[1] - bE * soEnd;
      for (let k = 0; k < soEnd; k++) {
        const ck = bE + (k < dE ? 1 : 0);
        const cx = endX[k], cy = endY[k];
        const cz = zMatPhai(cx, cy) + 0.08;
        const cVong = Math.floor(ck * 0.58);
        const cTam = ck - cVong;
        // Vòng tròn sắc nét
        for (let i = 0; i < cVong; i++) {
          const a = ((i + rng()) / cVong) * HAI_PI;
          const r = 0.088 + (rng() - 0.5) * 0.010;
          const p = idx * 3;
          viTri[p] = cx + Math.cos(a) * r;
          viTri[p + 1] = cy + Math.sin(a) * r;
          viTri[p + 2] = cz;
          sac[idx] = 0.95 + rng() * 0.05;
          idx++;
        }
        // Nhân tròn đặc sáng rực
        for (let i = 0; i < cTam; i++) {
          const a = rng() * HAI_PI;
          const r = 0.052 * Math.sqrt(rng());
          const p = idx * 3;
          viTri[p] = cx + Math.cos(a) * r;
          viTri[p + 1] = cy + Math.sin(a) * r;
          viTri[p + 2] = cz + 0.01;
          sac[idx] = 0.96 + rng() * 0.04;
          idx++;
        }
      }
    }

    // Chấm nối nhỏ tại các điểm giao chữ T / chữ thập
    const soJ = juncX.length;
    if (soJ > 0) {
      const bJ = Math.floor(sub[2] / soJ);
      const dJ = sub[2] - bJ * soJ;
      for (let k = 0; k < soJ; k++) {
        const ck = bJ + (k < dJ ? 1 : 0);
        const cx = juncX[k], cy = juncY[k];
        const cz = zMatPhai(cx, cy) + 0.07;
        for (let i = 0; i < ck; i++) {
          const a = rng() * HAI_PI;
          const r = 0.050 * Math.sqrt(rng());
          const p = idx * 3;
          viTri[p] = cx + Math.cos(a) * r;
          viTri[p + 1] = cy + Math.sin(a) * r;
          viTri[p + 2] = cz;
          sac[idx] = 0.92 + rng() * 0.08;
          idx++;
        }
      }
    }

    // 3 khối vi mạch (IC) nằm ngay trên giao điểm tuyến bus
    {
      const bCh = Math.floor(sub[3] / chips.length);
      const dCh = sub[3] - bCh * chips.length;
      for (let c = 0; c < chips.length; c++) {
        const cc = bCh + (c < dCh ? 1 : 0);
        const cx = chips[c][0], cy = chips[c][1];
        const hw = chips[c][2] * 0.5, hh = chips[c][3] * 0.5;
        const c1 = Math.floor(cc * 0.25), c2 = Math.floor(cc * 0.25);
        const c3 = Math.floor(cc * 0.25), c4 = cc - c1 - c2 - c3;
        const canh = [
          [cx - hw, cy + hh, cx + hw, cy + hh, c1],
          [cx - hw, cy - hh, cx + hw, cy - hh, c2],
          [cx - hw, cy - hh, cx - hw, cy + hh, c3],
          [cx + hw, cy - hh, cx + hw, cy + hh, c4],
        ];
        for (let e = 0; e < 4; e++) {
          const x0 = canh[e][0], y0 = canh[e][1], x1 = canh[e][2], y1 = canh[e][3], sc = canh[e][4];
          for (let i = 0; i < sc; i++) {
            const t = (i + rng()) / sc;
            const x = x0 + (x1 - x0) * t;
            const y = y0 + (y1 - y0) * t;
            const p = idx * 3;
            viTri[p] = x;
            viTri[p + 1] = y;
            viTri[p + 2] = zMatPhai(x, y) + 0.09;
            sac[idx] = 0.96;
            idx++;
          }
        }
      }
    }

    // Phản chiếu mờ của mạng mạch trên mặt sau (-Z) tạo chiều sâu 3D thật
    if (soCanh > 0) {
      const bS = Math.floor(sub[4] / soCanh);
      const dS = sub[4] - bS * soCanh;
      for (let e = 0; e < soCanh; e++) {
        const ce = bS + (e < dS ? 1 : 0);
        if (ce <= 0) continue;
        const ax = edgeX0[e], ay = edgeY0[e];
        const dx = edgeX1[e] - ax, dy = edgeY1[e] - ay;
        for (let i = 0; i < ce; i++) {
          const t = (i + rng()) / ce;
          const x = ax + dx * t;
          const y = ay + dy * t;
          const p = idx * 3;
          viTri[p] = x;
          viTri[p + 1] = y;
          viTri[p + 2] = -zMatPhai(x, y) * 0.85 - 0.04;
          sac[idx] = 0.14 + rng() * 0.12;
          idx++;
        }
      }
    }
  }

  // --- 3. THÂN NÃO 3D (SỢI THẦN KINH & ĐƯỜNG BUS DỌC CHẠY XUỐNG) ---
  {
    const cThan = bo[3];
    const soSoe = 10;
    const bS = Math.floor(cThan / soSoe);
    const dS = cThan - bS * soSoe;
    for (let k = 0; k < soSoe; k++) {
      const ck = bS + (k < dS ? 1 : 0);
      const a = (k / soSoe) * HAI_PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < ck; i++) {
        const t = (i + rng()) / ck; // 0 trên -> 1 đáy thân não
        const y = -1.52 - 2.04 * t;
        const xTam = 0.48 + 0.50 * t - 0.10 * Math.exp(-Math.pow((t - 0.28) / 0.20, 2));
        const r = 0.50 - 0.12 * t + 0.08 * Math.exp(-Math.pow((t - 0.28) / 0.20, 2));
        const x = xTam + ca * r;
        const z = sa * r * 0.88;
        const p = idx * 3;
        viTri[p] = x;
        viTri[p + 1] = y;
        viTri[p + 2] = z;
        const phiaTruoc = z >= 0 ? 1 : 0.42;
        sac[idx] = kep01((0.66 - 0.18 * t) * phiaTruoc);
        idx++;
      }
    }
  }

  // --- 4. LỚP VỎ 3D RẤT THƯA (TẠO KHỐI BÁN CẦU MỀM MẠI, KHÔNG CHE NÉT CHÍNH) ---
  {
    const cVo = bo[4];
    for (let i = 0; i < cVo; i++) {
      const f = 0.02 + rng() * 0.96;
      const x = xMin + f * (xMax - xMin);
      const b = Math.max(0, Math.min(BINS - 1, Math.floor(f * (BINS - 1))));
      const lo = yLo[b], hi = yHi[b];
      const y = lo + rng() * Math.max(0.01, hi - lo);
      const zSurf = zDaiNao(x, y);
      const dau = (i & 1) === 0 ? 1 : -0.85;
      const p = idx * 3;
      viTri[p] = x;
      viTri[p + 1] = y;
      viTri[p + 2] = zSurf * dau;
      sac[idx] = dau > 0 ? 0.12 + rng() * 0.10 : 0.06 + rng() * 0.08;
      idx++;
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  // Nghiêng nhẹ 3/4 để vừa nhận ra ngay dáng não nhìn nghiêng vừa khoe rõ độ phồng 3D
  xoayHe(viTri, soLuong, 0.08, 0.24, 0.0);
  return { viTri, sac };
}

// ============================================================================
// 4. BẦY AGENT
// 1 lõi sáng ở giữa, 26 cụm tác nhân nhỏ trên 3 quỹ đạo nghiêng, có tia nối về lõi.
// ============================================================================
// Ma trận xoay 3x3 phẳng cho vòng lặp tốc độ cao (không cấp phát mảng từng điểm)
function taoMaTranXoay(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  // Thứ tự xoay X -> Y -> Z khớp với xoayHe
  return new Float64Array([
    cy * cz,                    sx * sy * cz - cx * sz,  cx * sy * cz + sx * sz,
    cy * sz,                    sx * sy * sz + cx * cz,  cx * sy * sz - sx * cz,
    -sy,                        sx * cy,                 cx * cy,
  ]);
}

export function bayAgent(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const bo = phanBo(soLuong, [
    0.22, // 0: Lõi sáng trung tâm + vòng con quay
    0.22, // 1: 3 quỹ đạo nghiêng
    0.35, // 2: 26 cụm tác nhân nhỏ
    0.21, // 3: 26 tia nối dữ liệu về lõi
  ]);

  let idx = 0;

  // --- 0. LÕI SÁNG TRUNG TÂM ---
  {
    const sub = phanBo(bo[0], [0.42, 0.36, 0.22]);
    // 0a. Nhân sáng rực ở tâm
    const cNhan = sub[0];
    for (let i = 0; i < cNhan; i++) {
      const u = rng() * 2 - 1;
      const a = rng() * HAI_PI;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const r = 0.56 * Math.pow(rng(), 0.55);
      const p = idx * 3;
      viTri[p] = s * Math.cos(a) * r;
      viTri[p + 1] = u * r;
      viTri[p + 2] = s * Math.sin(a) * r;
      sac[idx] = kep01(1.0 - r * 0.35);
      idx++;
    }

    // 0b. 3 vòng năng lượng trực giao ôm lõi
    const cVong = sub[1];
    const bV = Math.floor(cVong / 3);
    const dV = cVong - bV * 3;
    const gocVong = [
      [0.35, 0.2, 0.1, 0.86],
      [1.45, -0.4, 0.5, 0.96],
      [-0.85, 0.9, -0.3, 1.06],
    ];
    for (let v = 0; v < 3; v++) {
      const cv = bV + (v < dV ? 1 : 0);
      const [rx, ry, rz, rad] = gocVong[v];
      const m = taoMaTranXoay(rx, ry, rz);
      const m0 = m[0], m1 = m[1], m3 = m[3], m4 = m[4], m6 = m[6], m7 = m[7];
      for (let i = 0; i < cv; i++) {
        const a = ((i + rng()) / cv) * HAI_PI;
        const lx = Math.cos(a) * rad;
        const ly = Math.sin(a) * rad;
        const p = idx * 3;
        viTri[p] = m0 * lx + m1 * ly + (rng() - 0.5) * 0.018;
        viTri[p + 1] = m3 * lx + m4 * ly + (rng() - 0.5) * 0.018;
        viTri[p + 2] = m6 * lx + m7 * ly + (rng() - 0.5) * 0.018;
        sac[idx] = 0.78 + rng() * 0.20;
        idx++;
      }
    }

    // 0c. Quầng hào quang lõi thưa
    const cQuang = sub[2];
    for (let i = 0; i < cQuang; i++) {
      const u = rng() * 2 - 1;
      const a = rng() * HAI_PI;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const r = 0.58 + 0.64 * rng();
      const p = idx * 3;
      viTri[p] = s * Math.cos(a) * r;
      viTri[p + 1] = u * r;
      viTri[p + 2] = s * Math.sin(a) * r;
      sac[idx] = kep01(0.55 - (r - 0.58) * 0.55);
      idx++;
    }
  }

  // Định nghĩa 3 quỹ đạo nghiêng chứa tổng cộng 8 + 9 + 9 = 26 tác nhân
  const quyDao = [
    { rx: 3.05, ry: 2.65, m: taoMaTranXoay(0.92, 0.24, 0.52), soAgent: 8, pha: 0.20 },
    { rx: 3.92, ry: 3.38, m: taoMaTranXoay(1.04, -0.34, -0.56), soAgent: 9, pha: 0.55 },
    { rx: 4.58, ry: 3.92, m: taoMaTranXoay(0.44, 0.18, 0.12), soAgent: 9, pha: 0.05 },
  ];

  // Tính trước toạ độ 26 cụm tác nhân và hướng chuyển động tiếp tuyến
  const soAgentTong = 26;
  const agX = new Float32Array(soAgentTong);
  const agY = new Float32Array(soAgentTong);
  const agZ = new Float32Array(soAgentTong);
  const tgX = new Float32Array(soAgentTong);
  const tgY = new Float32Array(soAgentTong);
  const tgZ = new Float32Array(soAgentTong);

  let aIdx = 0;
  for (let q = 0; q < 3; q++) {
    const o = quyDao[q];
    const m = o.m;
    for (let k = 0; k < o.soAgent; k++) {
      const ang = o.pha + (k / o.soAgent) * HAI_PI;
      const lx = Math.cos(ang) * o.rx;
      const ly = Math.sin(ang) * o.ry;
      const dlx = -Math.sin(ang) * o.rx;
      const dly = Math.cos(ang) * o.ry;
      agX[aIdx] = m[0] * lx + m[1] * ly;
      agY[aIdx] = m[3] * lx + m[4] * ly;
      agZ[aIdx] = m[6] * lx + m[7] * ly;
      const vx = m[0] * dlx + m[1] * dly;
      const vy = m[3] * dlx + m[4] * dly;
      const vz = m[6] * dlx + m[7] * dly;
      const vLen = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      tgX[aIdx] = vx / vLen; tgY[aIdx] = vy / vLen; tgZ[aIdx] = vz / vLen;
      aIdx++;
    }
  }

  // --- 1. 3 QUỸ ĐẠO NGHIÊNG ---
  {
    const boQ = phanBo(bo[1], [0.28, 0.34, 0.38]);
    for (let q = 0; q < 3; q++) {
      const o = quyDao[q];
      const m = o.m;
      const m0 = m[0], m1 = m[1], m3 = m[3], m4 = m[4], m6 = m[6], m7 = m[7];
      const cq = boQ[q];
      const cChinh = Math.floor(cq * 0.72);
      const cPhu = cq - cChinh;
      for (let i = 0; i < cChinh; i++) {
        const ang = ((i + rng()) / cChinh) * HAI_PI;
        const lx = Math.cos(ang) * o.rx;
        const ly = Math.sin(ang) * o.ry;
        const p = idx * 3;
        viTri[p] = m0 * lx + m1 * ly + (rng() - 0.5) * 0.022;
        viTri[p + 1] = m3 * lx + m4 * ly + (rng() - 0.5) * 0.022;
        viTri[p + 2] = m6 * lx + m7 * ly + (rng() - 0.5) * 0.022;
        sac[idx] = 0.42 + 0.18 * Math.abs(Math.sin(ang * o.soAgent * 0.5));
        idx++;
      }
      // Đường song song mờ tạo cảm giác dải quỹ đạo công nghệ
      for (let i = 0; i < cPhu; i++) {
        const ang = ((i + rng()) / cPhu) * HAI_PI;
        const lech = (i & 1) === 0 ? 0.08 : -0.08;
        const lx = Math.cos(ang) * (o.rx + lech);
        const ly = Math.sin(ang) * (o.ry + lech);
        const p = idx * 3;
        viTri[p] = m0 * lx + m1 * ly;
        viTri[p + 1] = m3 * lx + m4 * ly;
        viTri[p + 2] = m6 * lx + m7 * ly;
        sac[idx] = 0.16 + rng() * 0.14;
        idx++;
      }
    }
  }

  // --- 2. 26 CỤM TÁC NHÂN NHỎ (mỗi cụm: lõi sáng + vòng vệ tinh + đuôi bầy bay) ---
  {
    const cAg = bo[2];
    const bA = Math.floor(cAg / soAgentTong);
    const dA = cAg - bA * soAgentTong;

    for (let k = 0; k < soAgentTong; k++) {
      const ck = bA + (k < dA ? 1 : 0);
      const cx = agX[k], cy = agY[k], cz = agZ[k];
      const tx = tgX[k], ty = tgY[k], tz = tgZ[k];
      const sub = phanBo(ck, [0.34, 0.36, 0.30]);

      // 2a. Lõi cụm tác nhân sáng rực
      const cLoi = sub[0];
      for (let i = 0; i < cLoi; i++) {
        const u = rng() * 2 - 1;
        const a = rng() * HAI_PI;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const r = 0.12 * Math.pow(rng(), 0.6);
        const p = idx * 3;
        viTri[p] = cx + s * Math.cos(a) * r;
        viTri[p + 1] = cy + u * r;
        viTri[p + 2] = cz + s * Math.sin(a) * r;
        sac[idx] = 0.90 + rng() * 0.10;
        idx++;
      }

      // 2b. Khung vòng đôi nhỏ sắc nét bao quanh tác nhân
      const cVo = sub[1];
      const rVo = 0.24 + (k % 3) * 0.025;
      const m1 = taoMaTranXoay(k * 0.7, k * 1.1, 0);
      const m2 = taoMaTranXoay(k * 0.7, k * 1.1, 0.6);
      const cV1 = Math.floor(cVo * 0.55);
      const cV2 = cVo - cV1;
      for (let i = 0; i < cV1; i++) {
        const a = ((i + rng()) / cV1) * HAI_PI;
        const lx = Math.cos(a) * rVo;
        const ly = Math.sin(a) * rVo;
        const p = idx * 3;
        viTri[p] = cx + m1[0] * lx + m1[1] * ly;
        viTri[p + 1] = cy + m1[3] * lx + m1[4] * ly;
        viTri[p + 2] = cz + m1[6] * lx + m1[7] * ly;
        sac[idx] = 0.72 + rng() * 0.20;
        idx++;
      }
      for (let i = 0; i < cV2; i++) {
        const a = ((i + rng()) / cV2) * HAI_PI;
        const lx = Math.cos(a) * rVo * 0.85;
        const lz = Math.sin(a) * rVo * 0.85;
        const p = idx * 3;
        viTri[p] = cx + m2[0] * lx + m2[2] * lz;
        viTri[p + 1] = cy + m2[3] * lx + m2[5] * lz;
        viTri[p + 2] = cz + m2[6] * lx + m2[8] * lz;
        sac[idx] = 0.64 + rng() * 0.20;
        idx++;
      }

      // 2c. Đuôi micro-agent bám theo hướng quỹ đạo
      const cDuoi = sub[2];
      for (let i = 0; i < cDuoi; i++) {
        const t = (i + rng()) / cDuoi;
        const lui = 0.12 + t * 0.58;
        const loe = 0.05 + t * 0.16;
        const p = idx * 3;
        viTri[p] = cx - tx * lui + (rng() - 0.5) * loe;
        viTri[p + 1] = cy - ty * lui + (rng() - 0.5) * loe;
        viTri[p + 2] = cz - tz * lui + (rng() - 0.5) * loe;
        sac[idx] = kep01(0.68 * (1 - t) + 0.14);
        idx++;
      }
    }
  }

  // --- 3. 26 TIA NỐI DỮ LIỆU CONG NHẸ VỀ LÕI ---
  {
    const cTia = bo[3];
    const bT = Math.floor(cTia / soAgentTong);
    const dT = cTia - bT * soAgentTong;

    for (let k = 0; k < soAgentTong; k++) {
      const ck = bT + (k < dT ? 1 : 0);
      const ax = agX[k], ay = agY[k], az = agZ[k];
      const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
      const x0 = (ax / len) * 0.68;
      const y0 = (ay / len) * 0.68;
      const z0 = (az / len) * 0.68;
      const x1 = ax - (ax / len) * 0.22;
      const y1 = ay - (ay / len) * 0.22;
      const z1 = az - (az / len) * 0.22;

      // Điểm điều khiển Bezier uốn nhẹ theo hướng tiếp tuyến
      const cong = 0.28;
      const mx = (x0 + x1) * 0.5 + tgX[k] * cong;
      const my = (y0 + y1) * 0.5 + tgY[k] * cong;
      const mz = (z0 + z1) * 0.5 + tgZ[k] * cong;

      const xung = 0.22 + ((k * 0.37) % 0.62); // vị trí gói dữ liệu sáng trên tia
      for (let i = 0; i < ck; i++) {
        const t = (i + rng()) / ck;
        const mt = 1 - t;
        const p = idx * 3;
        viTri[p] = mt * mt * x0 + 2 * mt * t * mx + t * t * x1 + (rng() - 0.5) * 0.015;
        viTri[p + 1] = mt * mt * y0 + 2 * mt * t * my + t * t * y1 + (rng() - 0.5) * 0.015;
        viTri[p + 2] = mt * mt * z0 + 2 * mt * t * mz + t * t * z1 + (rng() - 0.5) * 0.015;
        const doXung = Math.exp(-Math.pow((t - xung) / 0.08, 2));
        sac[idx] = kep01(0.32 + 0.26 * (1 - t) + 0.45 * doXung);
        idx++;
      }
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  return { viTri, sac };
}

// ============================================================================
// 5. PHỐ CHỢ VIỆT NAM
// 8 nhà ống cao thấp, mái hiên/bạt che sọc, biển hiệu trống, cổng chợ vòm ở giữa,
// người gánh hàng cách điệu, mặt đường có đường phối cảnh chạy về phía camera.
// ============================================================================
export function phoCho(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const bo = phanBo(soLuong, [
    0.18, // 0: Cổng chợ vòm ở giữa
    0.39, // 1: 8 nhà ống cao thấp hai bên
    0.12, // 2: Mái hiên / bạt che sọc
    0.07, // 3: Biển hiệu trống (ngang & biển vẫy)
    0.11, // 4: Người gánh hàng cách điệu (nón lá, đòn gánh, 2 thúng)
    0.13, // 5: Mặt đường phối cảnh chạy về phía camera
  ]);

  const yNen = -2.02;
  let idx = 0;

  // --- 0. CỔNG CHỢ VÒM Ở GIỮA (x: -1.16 .. +1.16, z: -1.25 .. -2.35) ---
  {
    const sub = phanBo(bo[0], [0.28, 0.26, 0.20, 0.14, 0.12]);
    const zMat = -1.22;
    const zSau = -2.28;

    // 0a. Hai trụ cổng 3D nổi khối
    const cTru = sub[0];
    const cTrai = Math.floor(cTru * 0.5);
    const cPhai = cTru - cTrai;
    for (let ben = -1; ben <= 1; ben += 2) {
      const cb = ben < 0 ? cTrai : cPhai;
      const xIn = ben * 0.74;
      const xOut = ben * 1.16;
      const xm = (xIn + xOut) * 0.5;
      const wT = Math.abs(xOut - xIn);
      const hT = 2.55;
      const phan = phanBo(cb, [0.46, 0.30, 0.24]);
      // Mặt trước trụ
      idx = veChuNhatZ(viTri, sac, idx, phan[0], xm, yNen + hT * 0.5, zMat, wT, hT, 0.90, 0.015, rng);
      // Cạnh chiều sâu trụ vào trong chợ
      const c1 = Math.floor(phan[1] * 0.5), c2 = phan[1] - c1;
      idx = veDoan(viTri, sac, idx, c1, xIn, yNen, zMat, xIn, yNen, zSau, 0.55, 0.28, 0.014, rng);
      idx = veDoan(viTri, sac, idx, c2, xIn, yNen + hT, zMat, xIn, yNen + hT, zSau, 0.75, 0.38, 0.014, rng);
      // Phào chỉ đầu trụ
      idx = veChuNhatZ(viTri, sac, idx, phan[2], xm, yNen + hT + 0.12, zMat + 0.06, wT + 0.14, 0.22, 0.96, 0.014, rng);
    }

    // 0b. Vòm bán nguyệt đôi + chiều sâu vòm vào bên trong chợ
    const cVom = sub[1];
    const yTamVom = yNen + 1.52;
    const cV1 = Math.floor(cVom * 0.42);
    const cV2 = Math.floor(cVom * 0.34);
    const cVSau = cVom - cV1 - cV2;
    for (let i = 0; i < cV1; i++) {
      const a = ((i + rng()) / cV1) * PI;
      const p = idx * 3;
      viTri[p] = Math.cos(a) * 0.74;
      viTri[p + 1] = yTamVom + Math.sin(a) * 0.74;
      viTri[p + 2] = zMat + 0.02 + (rng() - 0.5) * 0.016;
      sac[idx] = 0.96;
      idx++;
    }
    for (let i = 0; i < cV2; i++) {
      const a = ((i + rng()) / cV2) * PI;
      const p = idx * 3;
      viTri[p] = Math.cos(a) * 0.96;
      viTri[p + 1] = yTamVom + Math.sin(a) * 0.96;
      viTri[p + 2] = zMat + 0.04 + (rng() - 0.5) * 0.016;
      sac[idx] = 0.86;
      idx++;
    }
    // 2 cung vòm lùi sâu vào trong lòng chợ
    const cS1 = Math.floor(cVSau * 0.5), cS2 = cVSau - cS1;
    for (let lop = 0; lop < 2; lop++) {
      const cl = lop === 0 ? cS1 : cS2;
      const zl = zMat - (lop + 1) * 0.52;
      const sLop = lop === 0 ? 0.52 : 0.30;
      for (let i = 0; i < cl; i++) {
        const a = ((i + rng()) / cl) * PI;
        const p = idx * 3;
        viTri[p] = Math.cos(a) * 0.74;
        viTri[p + 1] = yTamVom + Math.sin(a) * 0.74;
        viTri[p + 2] = zl;
        sac[idx] = sLop;
        idx++;
      }
    }

    // 0c. Mái tam giác / trán cổng giật cấp + khung biển chợ trống
    const cMai = phanBo(sub[2], [0.35, 0.35, 0.30]);
    const yTran = yNen + 2.74;
    const yDinh = yNen + 3.85;
    idx = veDoan(viTri, sac, idx, cMai[0], -1.24, yTran, zMat, 0, yDinh, zMat, 0.88, 1.0, 0.016, rng);
    idx = veDoan(viTri, sac, idx, cMai[1], 1.24, yTran, zMat, 0, yDinh, zMat, 0.88, 1.0, 0.016, rng);
    idx = veDoan(viTri, sac, idx, cMai[2], -1.24, yTran, zMat, 1.24, yTran, zMat, 0.86, 0.86, 0.014, rng);

    // 0d. Khung biển cổng chợ trống (không chữ) + vòng tròn trang trí trên đỉnh
    const cBienCong = Math.floor(sub[3] * 0.65);
    const cHuyHieu = sub[3] - cBienCong;
    idx = veChuNhatZ(viTri, sac, idx, cBienCong, 0, yTran + 0.32, zMat + 0.06, 1.42, 0.38, 0.94, 0.012, rng);
    idx = veVongXY(viTri, sac, idx, cHuyHieu, 0, yDinh - 0.36, zMat + 0.06, 0.18, 0.86, 0.98, 0.01, 0.01, rng);

    // 0e. Khung hành lang sâu phía sau cổng chợ
    const cHanhLang = sub[4];
    const cH1 = Math.floor(cHanhLang * 0.5), cH2 = cHanhLang - cH1;
    idx = veDoan(viTri, sac, idx, cH1, -0.74, yNen, zSau, -0.74, yTamVom, zSau, 0.24, 0.34, 0.015, rng);
    idx = veDoan(viTri, sac, idx, cH2, 0.74, yNen, zSau, 0.74, yTamVom, zSau, 0.24, 0.34, 0.015, rng);
  }

  // --- DỮ LIỆU 8 NHÀ ỐNG CAO THẤP (4 trái + 4 phải) ---
  // [xTrai, xPhai, chieuCao, zMat, kieuMai(0:bang,1:ngoiDoc,2:tamGiac), soTang]
  const nhaOng = [
    [-4.42, -3.62, 3.35, -0.58, 0, 3],
    [-3.62, -2.78, 4.35, -0.82, 1, 4],
    [-2.78, -1.98, 2.95, -0.98, 2, 2],
    [-1.98, -1.18, 3.92, -1.14, 0, 3],
    [1.18, 1.98, 3.78, -1.14, 1, 3],
    [1.98, 2.82, 4.48, -0.98, 2, 4],
    [2.82, 3.62, 3.08, -0.82, 0, 2],
    [3.62, 4.42, 3.65, -0.58, 1, 3],
  ];

  // --- 1. 8 NHÀ ỐNG CAO THẤP ---
  {
    const cNha = bo[1];
    const bN = Math.floor(cNha / nhaOng.length);
    const dN = cNha - bN * nhaOng.length;

    for (let h = 0; h < nhaOng.length; h++) {
      const ch = bN + (h < dN ? 1 : 0);
      const [xL, xR, cao, zM, kieuMai, soTang] = nhaOng[h];
      const w = xR - xL;
      const cx = (xL + xR) * 0.5;
      const yTop = yNen + cao;
      const zSau = zM - 0.92;

      const phan = phanBo(ch, [0.34, 0.16, 0.16, 0.28, 0.06]);

      // 1a. Khung mặt tiền nhà ống
      idx = veChuNhatZ(viTri, sac, idx, phan[0], cx, yNen + cao * 0.5, zM, w, cao, 0.78, 0.015, rng);

      // 1b. Chiều sâu 3D cạnh bên & tường hồi
      const cSau = phanBo(phan[1], [0.30, 0.30, 0.40]);
      idx = veDoan(viTri, sac, idx, cSau[0], xL, yTop, zM, xL, yTop, zSau, 0.66, 0.32, 0.014, rng);
      idx = veDoan(viTri, sac, idx, cSau[1], xR, yTop, zM, xR, yTop, zSau, 0.66, 0.32, 0.014, rng);
      // Cạnh đứng sâu phía dễ thấy (hướng về tâm)
      const xBen = cx < 0 ? xR : xL;
      idx = veDoan(viTri, sac, idx, cSau[2], xBen, yNen, zSau, xBen, yTop, zSau, 0.25, 0.42, 0.015, rng);

      // 1c. Mái nhà đặc trưng (mái bằng có lan can / mái ngói dốc / mái hồi tam giác)
      const cMai = phan[2];
      if (kieuMai === 0) {
        const cm1 = Math.floor(cMai * 0.55), cm2 = cMai - cm1;
        idx = veDoan(viTri, sac, idx, cm1, xL, yTop + 0.22, zM, xR, yTop + 0.22, zM, 0.84, 0.84, 0.012, rng);
        const soTru = 4;
        const bt = Math.floor(cm2 / soTru), dt = cm2 - bt * soTru;
        for (let t = 0; t < soTru; t++) {
          const ct = bt + (t < dt ? 1 : 0);
          const xt = xL + ((t + 0.5) / soTru) * w;
          idx = veDoan(viTri, sac, idx, ct, xt, yTop, zM, xt, yTop + 0.22, zM, 0.68, 0.80, 0.01, rng);
        }
      } else if (kieuMai === 1) {
        const cm1 = Math.floor(cMai * 0.40), cm2 = Math.floor(cMai * 0.30), cm3 = cMai - cm1 - cm2;
        const yNoc = yTop + 0.44;
        idx = veDoan(viTri, sac, idx, cm1, xL, yNoc, zM - 0.45, xR, yNoc, zM - 0.45, 0.88, 0.88, 0.014, rng);
        idx = veDoan(viTri, sac, idx, cm2, xL, yTop, zM + 0.08, xL, yNoc, zM - 0.45, 0.78, 0.86, 0.014, rng);
        idx = veDoan(viTri, sac, idx, cm3, xR, yTop, zM + 0.08, xR, yNoc, zM - 0.45, 0.78, 0.86, 0.014, rng);
      } else {
        const cm1 = Math.floor(cMai * 0.5), cm2 = cMai - cm1;
        const yNoc = yTop + 0.54;
        idx = veDoan(viTri, sac, idx, cm1, xL - 0.04, yTop, zM, cx, yNoc, zM, 0.84, 0.96, 0.014, rng);
        idx = veDoan(viTri, sac, idx, cm2, xR + 0.04, yTop, zM, cx, yNoc, zM, 0.84, 0.96, 0.014, rng);
      }

      // 1d. Các tầng cửa sổ, ban công & cửa hàng tầng trệt
      const cCua = phan[3];
      const soTangTren = Math.max(1, soTang - 1);
      const bT = Math.floor(cCua / (soTangTren + 1));
      const dT = cCua - bT * (soTangTren + 1);
      // Cửa hàng tầng trệt
      idx = veChuNhatZ(viTri, sac, idx, bT + (0 < dT ? 1 : 0), cx, yNen + 0.52, zM + 0.01, w * 0.72, 1.02, 0.56, 0.014, rng);
      // Cửa sổ các tầng trên
      const yBatDau = yNen + 1.58;
      const khoangTang = (yTop - 0.38 - yBatDau) / Math.max(1, soTangTren);
      for (let tg = 0; tg < soTangTren; tg++) {
        const ctg = bT + (tg + 1 < dT ? 1 : 0);
        const yt = yBatDau + (tg + 0.5) * Math.max(0.55, khoangTang);
        if (yt + 0.24 < yTop) {
          const cKh = Math.floor(ctg * 0.74);
          const cNan = ctg - cKh;
          idx = veChuNhatZ(viTri, sac, idx, cKh, cx, yt, zM + 0.02, w * 0.56, 0.44, 0.76, 0.012, rng);
          // Thanh ban công / chấn song ngang
          idx = veDoan(viTri, sac, idx, cNan, cx - w * 0.36, yt - 0.24, zM + 0.09, cx + w * 0.36, yt - 0.24, zM + 0.09, 0.84, 0.84, 0.012, rng);
        } else {
          idx = veDoan(viTri, sac, idx, ctg, xL + 0.1, yTop - 0.2, zM + 0.02, xR - 0.1, yTop - 0.2, zM + 0.02, 0.65, 0.65, 0.012, rng);
        }
      }

      // 1e. Phủ mặt tường thưa
      const cTuong = phan[4];
      for (let i = 0; i < cTuong; i++) {
        const p = idx * 3;
        viTri[p] = xL + rng() * w;
        viTri[p + 1] = yNen + rng() * cao;
        viTri[p + 2] = zM - rng() * 0.08;
        sac[idx] = 0.10 + rng() * 0.12;
        idx++;
      }
    }
  }

  // --- 2. MÁI HIÊN / BẠT CHE SỌC RÕ NÉT ---
  {
    const cBat = bo[2];
    const bB = Math.floor(cBat / nhaOng.length);
    const dB = cBat - bB * nhaOng.length;

    for (let h = 0; h < nhaOng.length; h++) {
      const cb = bB + (h < dB ? 1 : 0);
      const [xL, xR, , zM] = nhaOng[h];
      const w = xR - xL;
      const ySau = yNen + 1.18;
      const yTruoc = yNen + 0.80;
      const zTruoc = zM + 0.68;

      const soSoc = 6; // 6 sọc sáng-tối xen kẽ rõ nét
      const cVienTruoc = Math.floor(cb * 0.18);
      const cSoc = cb - cVienTruoc;

      // Mép rèm phía trước bạt che
      idx = veDoan(viTri, sac, idx, cVienTruoc, xL + 0.02, yTruoc, zTruoc, xR - 0.02, yTruoc, zTruoc, 0.92, 0.92, 0.014, rng);

      // Các sọc sáng song song dốc ra phía trước
      const bS = Math.floor(cSoc / soSoc);
      const dS = cSoc - bS * soSoc;
      for (let s = 0; s < soSoc; s++) {
        const cs = bS + (s < dS ? 1 : 0);
        const xs0 = xL + 0.04 + (s / soSoc) * (w - 0.08);
        const rongSoc = (w - 0.08) / (soSoc * 2.1);
        const laSocSang = (s & 1) === 0;
        for (let i = 0; i < cs; i++) {
          const t = (i + rng()) / cs;
          const x = xs0 + rng() * rongSoc;
          const y = ySau + (yTruoc - ySau) * t;
          const z = zM + 0.02 + (zTruoc - (zM + 0.02)) * t;
          const p = idx * 3;
          viTri[p] = x;
          viTri[p + 1] = y;
          viTri[p + 2] = z;
          sac[idx] = laSocSang ? 0.88 + rng() * 0.12 : 0.22 + rng() * 0.14;
          idx++;
        }
      }
    }
  }

  // --- 3. BIỂN HIỆU TRỐNG (NGANG TRÊN MÁI HIÊN & BIỂN VẪY DỌC NHÔ RA ĐƯỜNG) ---
  {
    const cBien = bo[3];
    const cNgang = Math.floor(cBien * 0.60);
    const cVay = cBien - cNgang;

    // 8 biển hiệu ngang khung rỗng (không chữ)
    const bN = Math.floor(cNgang / nhaOng.length);
    const dN = cNgang - bN * nhaOng.length;
    for (let h = 0; h < nhaOng.length; h++) {
      const ch = bN + (h < dN ? 1 : 0);
      const [xL, xR, , zM] = nhaOng[h];
      const cx = (xL + xR) * 0.5;
      const wB = (xR - xL) * 0.82;
      idx = veChuNhatZ(viTri, sac, idx, ch, cx, yNen + 1.38, zM + 0.12, wB, 0.28, 0.94, 0.012, rng);
    }

    // 4 biển vẫy dọc nhô ra theo trục +Z (không chữ)
    const bienVay = [
      [-3.58, yNen + 2.35, -0.78, 0.85],
      [-2.00, yNen + 2.15, -1.06, 0.78],
      [2.00, yNen + 2.28, -1.06, 0.82],
      [3.60, yNen + 2.05, -0.78, 0.76],
    ];
    const bV = Math.floor(cVay / bienVay.length);
    const dV = cVay - bV * bienVay.length;
    for (let v = 0; v < bienVay.length; v++) {
      const cv = bV + (v < dV ? 1 : 0);
      const [xv, yv, zv, hv] = bienVay[v];
      const hh = hv * 0.5;
      const zOut = zv + 0.48;
      const c1 = Math.floor(cv * 0.28), c2 = Math.floor(cv * 0.28), c3 = Math.floor(cv * 0.22), c4 = cv - c1 - c2 - c3;
      idx = veDoan(viTri, sac, idx, c1, xv, yv - hh, zOut, xv, yv + hh, zOut, 0.94, 0.98, 0.011, rng);
      idx = veDoan(viTri, sac, idx, c2, xv, yv - hh, zv + 0.08, xv, yv + hh, zv + 0.08, 0.78, 0.84, 0.011, rng);
      idx = veDoan(viTri, sac, idx, c3, xv, yv + hh, zv + 0.08, xv, yv + hh, zOut, 0.86, 0.94, 0.011, rng);
      idx = veDoan(viTri, sac, idx, c4, xv, yv - hh, zv + 0.08, xv, yv - hh, zOut, 0.86, 0.94, 0.011, rng);
    }
  }

  // --- 4. NGƯỜI GÁNH HÀNG CÁCH ĐIỆU (nón lá, dáng bước, đòn gánh cong, 2 quang thúng) ---
  {
    const cNguoi = bo[4];
    const gx = 0.48;
    const gz = 1.28;
    const gy = -2.20; // đứng trên mặt đường phía trước cổng chợ
    const sub = phanBo(cNguoi, [0.22, 0.28, 0.14, 0.36]);

    // 4a. Nón lá chóp nhọn sắc nét
    const cNon = sub[0];
    const cVanh = Math.floor(cNon * 0.38);
    const cChop = cNon - cVanh;
    const yVanh = gy + 1.32;
    const yChop = gy + 1.58;
    const rNon = 0.29;
    for (let i = 0; i < cVanh; i++) {
      const a = ((i + rng()) / cVanh) * HAI_PI;
      const p = idx * 3;
      viTri[p] = gx + Math.cos(a) * rNon;
      viTri[p + 1] = yVanh + (rng() - 0.5) * 0.01;
      viTri[p + 2] = gz + Math.sin(a) * rNon;
      sac[idx] = 0.98;
      idx++;
    }
    for (let i = 0; i < cChop; i++) {
      const t = (i + rng()) / cChop;
      const a = (i % 12) * (HAI_PI / 12) + (rng() - 0.5) * 0.12;
      const rr = rNon * t;
      const p = idx * 3;
      viTri[p] = gx + Math.cos(a) * rr;
      viTri[p + 1] = yChop - (yChop - yVanh) * t;
      viTri[p + 2] = gz + Math.sin(a) * rr;
      sac[idx] = kep01(0.96 - 0.14 * t);
      idx++;
    }

    // 4b. Thân người cách điệu (đầu, tà áo duyên dáng, tay giữ đòn gánh, chân bước)
    const cThan = phanBo(sub[1], [0.14, 0.34, 0.20, 0.16, 0.16]);
    // Đầu
    idx = veVongXY(viTri, sac, idx, cThan[0], gx, gy + 1.22, gz, 0.095, 0.82, 0.92, 0.015, 0.02, rng);
    // Thân áo mềm mại hình chuông thanh mảnh
    for (let i = 0; i < cThan[1]; i++) {
      const t = (i + rng()) / cThan[1]; // 0 vai -> 1 gấu áo
      const a = rng() * HAI_PI;
      const rx = 0.09 + 0.12 * t * t;
      const rz = 0.07 + 0.09 * t;
      const p = idx * 3;
      viTri[p] = gx + Math.cos(a) * rx;
      viTri[p + 1] = gy + 1.12 - 0.64 * t;
      viTri[p + 2] = gz + Math.sin(a) * rz;
      sac[idx] = kep01(0.86 - 0.16 * t);
      idx++;
    }
    // Cánh tay giơ lên giữ đòn gánh
    idx = veDoan(viTri, sac, idx, cThan[2], gx - 0.08, gy + 0.98, gz + 0.04, gx - 0.24, gy + 1.12, gz + 0.06, 0.82, 0.92, 0.014, rng);
    // Hai chân sải bước
    idx = veDoan(viTri, sac, idx, cThan[3], gx - 0.04, gy + 0.50, gz, gx - 0.14, gy, gz + 0.12, 0.78, 0.66, 0.016, rng);
    idx = veDoan(viTri, sac, idx, cThan[4], gx + 0.05, gy + 0.50, gz, gx + 0.14, gy, gz - 0.10, 0.78, 0.66, 0.016, rng);

    // 4c. Đòn gánh tre uốn cong qua vai
    const cDon = sub[2];
    const huongX = 0.96, huongZ = 0.28; // hơi chếch nhẹ cho đẹp chiều sâu 3D
    const nuaDai = 0.84;
    for (let i = 0; i < cDon; i++) {
      const t = ((i + rng()) / cDon) * 2 - 1; // -1 .. +1
      const p = idx * 3;
      viTri[p] = gx + t * nuaDai * huongX;
      viTri[p + 1] = gy + 1.14 - 0.12 * t * t;
      viTri[p + 2] = gz + 0.05 + t * nuaDai * huongZ;
      sac[idx] = 0.96;
      idx++;
    }

    // 4d. Hai quang gánh (dây treo + thúng hàng tròn hai đầu)
    const cQuang = sub[3];
    const cQ1 = Math.floor(cQuang * 0.5), cQ2 = cQuang - cQ1;
    for (let ben = -1; ben <= 1; ben += 2) {
      const cq = ben < 0 ? cQ1 : cQ2;
      const ex = gx + ben * nuaDai * huongX;
      const ey = gy + 1.02;
      const ez = gz + 0.05 + ben * nuaDai * huongZ;
      const yThung = ey - 0.54;
      const rThung = 0.25;
      const phan = phanBo(cq, [0.30, 0.34, 0.36]);

      // 3 sợi dây quang gánh
      const bDay = Math.floor(phan[0] / 3), dDay = phan[0] - bDay * 3;
      for (let d = 0; d < 3; d++) {
        const cd = bDay + (d < dDay ? 1 : 0);
        const a = d * (HAI_PI / 3) + 0.3;
        idx = veDoan(
          viTri, sac, idx, cd,
          ex, ey, ez,
          ex + Math.cos(a) * rThung, yThung, ez + Math.sin(a) * rThung,
          0.86, 0.78, 0.010, rng
        );
      }
      // Miệng thúng tròn sáng
      for (let i = 0; i < phan[1]; i++) {
        const a = ((i + rng()) / phan[1]) * HAI_PI;
        const p = idx * 3;
        viTri[p] = ex + Math.cos(a) * rThung;
        viTri[p + 1] = yThung;
        viTri[p + 2] = ez + Math.sin(a) * rThung;
        sac[idx] = 0.94;
        idx++;
      }
      // Thân thúng cong + hàng hoá vun đầy
      for (let i = 0; i < phan[2]; i++) {
        const a = rng() * HAI_PI;
        const laHang = rng() < 0.35;
        const p = idx * 3;
        if (laHang) {
          const rr = rThung * 0.85 * Math.sqrt(rng());
          const t = rr / (rThung * 0.85);
          viTri[p] = ex + Math.cos(a) * rr;
          viTri[p + 1] = yThung + 0.13 * Math.sqrt(Math.max(0, 1 - t * t));
          viTri[p + 2] = ez + Math.sin(a) * rr;
          sac[idx] = 0.72 + rng() * 0.22;
        } else {
          const u = rng(); // 0 miệng -> 1 đáy
          const rr = rThung * (1 - 0.38 * u * u);
          viTri[p] = ex + Math.cos(a) * rr;
          viTri[p + 1] = yThung - 0.21 * u;
          viTri[p + 2] = ez + Math.sin(a) * rr;
          sac[idx] = 0.56 + 0.22 * (1 - u);
        }
        idx++;
      }
    }
  }

  // --- 5. MẶT ĐƯỜNG CÓ ĐƯỜNG PHỐI CẢNH CHẠY VỀ PHÍA CAMERA ---
  {
    const sub = phanBo(bo[5], [0.46, 0.20, 0.16, 0.18]);
    const zBack = -1.25;
    const zFront = 3.25;
    // Hàm mặt đường nghiêng nhẹ về phía camera để mở rộng phối cảnh
    const yDuong = (z) => yNen - 0.09 * (z - zBack);

    // 5a. 6 vạch phối cảnh dọc chạy từ cổng chợ & vỉa hè tiến sát camera
    const lanX = [-3.15, -1.78, -0.78, 0.78, 1.78, 3.15];
    const bL = Math.floor(sub[0] / lanX.length);
    const dL = sub[0] - bL * lanX.length;
    for (let l = 0; l < lanX.length; l++) {
      const cl = bL + (l < dL ? 1 : 0);
      const x0 = lanX[l];
      const laVachChinh = Math.abs(x0) < 1.9;
      // Mở nhẹ vạch về phía camera mà vẫn gọn trong hình cầu bán kính ~5
      const xFront = x0 * 1.10;
      const zMax = Math.sqrt(Math.max(1, 18.2 - xFront * xFront));
      const zEnd = Math.min(zFront, zMax);
      idx = veDoan(
        viTri, sac, idx, cl,
        x0, yDuong(zBack), zBack,
        xFront, yDuong(zEnd), zEnd,
        laVachChinh ? 0.52 : 0.32,
        laVachChinh ? 0.90 : 0.62,
        0.016, rng
      );
    }

    // 5b. Vạch đứt giữa lòng đường chạy thẳng từ cổng chợ về camera
    const soVach = 6;
    const bV = Math.floor(sub[1] / soVach);
    const dV = sub[1] - bV * soVach;
    for (let v = 0; v < soVach; v++) {
      const cv = bV + (v < dV ? 1 : 0);
      const za = zBack + 0.25 + v * 0.72;
      const zb = Math.min(zFront, za + 0.42);
      idx = veDoan(viTri, sac, idx, cv, 0, yDuong(za), za, 0, yDuong(zb), zb, 0.74, 0.96, 0.018, rng);
    }

    // 5c. 5 vạch ngang mặt đường tạo nhịp chiều sâu
    const soNgang = 5;
    const bNg = Math.floor(sub[2] / soNgang);
    const dNg = sub[2] - bNg * soNgang;
    for (let g = 0; g < soNgang; g++) {
      const cg = bNg + (g < dNg ? 1 : 0);
      const zg = zBack + 0.45 + g * 0.82;
      const maxX = Math.min(3.8, Math.sqrt(Math.max(1, 19.8 - zg * zg)));
      const yg = yDuong(zg);
      idx = veDoan(viTri, sac, idx, cg, -maxX, yg, zg, maxX, yg, zg, 0.22, 0.22, 0.018, rng);
    }

    // 5d. Hạt sáng phản chiếu trên mặt đường thưa
    const cHat = sub[3];
    for (let i = 0; i < cHat; i++) {
      const z = zBack + rng() * (zFront - zBack);
      const maxX = Math.min(4.0, Math.sqrt(Math.max(0.5, 19.8 - z * z)));
      const x = (rng() * 2 - 1) * maxX;
      const p = idx * 3;
      viTri[p] = x;
      viTri[p + 1] = yDuong(z) + (rng() - 0.5) * 0.02;
      viTri[p + 2] = z;
      sac[idx] = 0.12 + rng() * 0.18;
      idx++;
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  return { viTri, sac };
}

// ============================================================================
// 6. ĐỒNG HỒ 24/7
// Mặt đồng hồ 24 vạch dạng vòng, kim sắc nét, có vòng xoáy điểm chảy quanh (24/7).
// ============================================================================
export function dongHo(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const bo = phanBo(soLuong, [
    0.19, // 0: Vành bezel & các vòng mặt số nổi Z
    0.24, // 1: 24 vạch giờ rõ nét + 72 vạch phút mảnh
    0.14, // 2: Trục tâm & bộ kim đồng hồ 3D
    0.43, // 3: 7 dải vòng xoáy điểm chảy quanh 3D (24/7)
  ]);

  let idx = 0;

  // --- 0. KHUNG BEZEL & CÁC VÒNG ĐỒNG TÂM ---
  {
    const sub = phanBo(bo[0], [0.30, 0.24, 0.18, 0.16, 0.12]);
    // Vành bezel ngoài mặt trước & mặt sau tạo thân đồng hồ có độ dày Z thật
    idx = veVongXY(viTri, sac, idx, sub[0], 0, 0, 0.24, 3.56, 0.86, 0.98, 0.022, 0.02, rng);
    idx = veVongXY(viTri, sac, idx, sub[1], 0, 0, -0.32, 3.60, 0.36, 0.54, 0.022, 0.02, rng);
    // Vòng chia vạch trong
    idx = veVongXY(viTri, sac, idx, sub[2], 0, 0, 0.12, 2.74, 0.62, 0.78, 0.016, 0.016, rng);
    // Vòng cơ khí trung tâm
    idx = veVongXY(viTri, sac, idx, sub[3], 0, 0, -0.06, 1.38, 0.42, 0.60, 0.016, 0.016, rng);

    // 72 rãnh khía dọc thân bezel (chiều Z từ -0.32 lên +0.24)
    const soKhia = 72;
    const bK = Math.floor(sub[4] / soKhia);
    const dK = sub[4] - bK * soKhia;
    for (let k = 0; k < soKhia; k++) {
      const ck = bK + (k < dK ? 1 : 0);
      const a = (k / soKhia) * HAI_PI;
      const x = Math.cos(a) * 3.58;
      const y = Math.sin(a) * 3.58;
      idx = veDoan(viTri, sac, idx, ck, x, y, -0.32, x, y, 0.24, 0.30, 0.76, 0.012, rng);
    }
  }

  // --- 1. 24 VẠCH GIỜ DẠNG VÒNG + 72 VẠCH CHIA MẢNH ---
  {
    const sub = phanBo(bo[1], [0.80, 0.20]);
    const c24 = sub[0];
    // Phân trọng số: 4 vạch chính (0,6,12,18) đậm nhất, 4 vạch phụ (3,9,15,21) nhì, 16 vạch còn lại sắc gọn
    const tyLeVach = new Float32Array(24);
    for (let h = 0; h < 24; h++) {
      tyLeVach[h] = h % 6 === 0 ? 1.85 : h % 3 === 0 ? 1.25 : 0.90;
    }
    const boVach = phanBo(c24, tyLeVach);

    for (let h = 0; h < 24; h++) {
      const ch = boVach[h];
      const a = PI * 0.5 - (h / 24) * HAI_PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      const laChinh = h % 6 === 0;
      const laPhu = h % 3 === 0;
      const rIn = laChinh ? 2.58 : laPhu ? 2.74 : 2.86;
      const rOut = 3.38;
      const zV = laChinh ? 0.34 : laPhu ? 0.26 : 0.20;
      const sV = laChinh ? 0.98 : laPhu ? 0.88 : 0.76;

      if (laChinh) {
        // Vạch đôi đậm nổi khối ở 4 vị trí 0h, 6h, 12h, 18h
        const c1 = Math.floor(ch * 0.45);
        const c2 = Math.floor(ch * 0.45);
        const c3 = ch - c1 - c2;
        const lech = 0.055;
        idx = veDoan(viTri, sac, idx, c1, ca * rIn + tx * lech, sa * rIn + ty * lech, zV, ca * rOut + tx * lech, sa * rOut + ty * lech, zV, sV, 1.0, 0.012, rng);
        idx = veDoan(viTri, sac, idx, c2, ca * rIn - tx * lech, sa * rIn - ty * lech, zV, ca * rOut - tx * lech, sa * rOut - ty * lech, zV, sV, 1.0, 0.012, rng);
        idx = veDoan(viTri, sac, idx, c3, ca * rIn, sa * rIn, zV + 0.04, ca * rOut, sa * rOut, zV + 0.04, 1.0, 1.0, 0.014, rng);
      } else {
        idx = veDoan(viTri, sac, idx, ch, ca * rIn, sa * rIn, zV, ca * rOut, sa * rOut, zV, sV * 0.92, sV, 0.014, rng);
      }
    }

    // 72 vạch chia phụ quanh viền ngoài mặt số
    const soNho = 72;
    const bN = Math.floor(sub[1] / soNho);
    const dN = sub[1] - bN * soNho;
    for (let k = 0; k < soNho; k++) {
      const ck = bN + (k < dN ? 1 : 0);
      const a = (k / soNho) * HAI_PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      idx = veDoan(viTri, sac, idx, ck, ca * 3.40, sa * 3.40, 0.16, ca * 3.50, sa * 3.50, 0.16, 0.36, 0.52, 0.009, rng);
    }
  }

  // --- 2. TRỤC TÂM & BỘ KIM ĐỒNG HỒ 3D ---
  {
    const sub = phanBo(bo[2], [0.22, 0.28, 0.30, 0.20]);
    // Trục tâm nhiều tầng nổi ra +Z
    const cTruc = sub[0];
    const cT1 = Math.floor(cTruc * 0.5), cT2 = cTruc - cT1;
    idx = veVongXY(viTri, sac, idx, cT1, 0, 0, 0.44, 0.24, 0.92, 1.0, 0.012, 0.015, rng);
    idx = veVongXY(viTri, sac, idx, cT2, 0, 0, 0.52, 0.11, 0.96, 1.0, 0.010, 0.012, rng);

    // Kim giờ (vát hình kiếm, góc 10h)
    {
      const a = PI * 0.5 + 0.88;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      const c1 = Math.floor(sub[1] * 0.4), c2 = Math.floor(sub[1] * 0.4), c3 = sub[1] - c1 - c2;
      idx = veDoan(viTri, sac, idx, c1, tx * 0.11, ty * 0.11, 0.30, ca * 1.88, sa * 1.88, 0.32, 0.84, 0.98, 0.012, rng);
      idx = veDoan(viTri, sac, idx, c2, -tx * 0.11, -ty * 0.11, 0.30, ca * 1.88, sa * 1.88, 0.32, 0.84, 0.98, 0.012, rng);
      idx = veDoan(viTri, sac, idx, c3, -ca * 0.32, -sa * 0.32, 0.34, ca * 1.88, sa * 1.88, 0.34, 0.90, 1.0, 0.012, rng);
    }

    // Kim phút (thon dài, góc 2h)
    {
      const a = PI * 0.5 - 0.56;
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      const c1 = Math.floor(sub[2] * 0.38), c2 = Math.floor(sub[2] * 0.38), c3 = sub[2] - c1 - c2;
      idx = veDoan(viTri, sac, idx, c1, tx * 0.075, ty * 0.075, 0.42, ca * 2.66, sa * 2.66, 0.44, 0.88, 1.0, 0.011, rng);
      idx = veDoan(viTri, sac, idx, c2, -tx * 0.075, -ty * 0.075, 0.42, ca * 2.66, sa * 2.66, 0.44, 0.88, 1.0, 0.011, rng);
      idx = veDoan(viTri, sac, idx, c3, -ca * 0.44, -sa * 0.44, 0.46, ca * 2.66, sa * 2.66, 0.46, 0.92, 1.0, 0.011, rng);
    }

    // Kim giây mảnh + vòng đối trọng
    {
      const a = -0.62;
      const ca = Math.cos(a), sa = Math.sin(a);
      const cKim = Math.floor(sub[3] * 0.78);
      const cDoi = sub[3] - cKim;
      idx = veDoan(viTri, sac, idx, cKim, -ca * 0.78, -sa * 0.78, 0.54, ca * 3.12, sa * 3.12, 0.54, 0.72, 0.96, 0.010, rng);
      idx = veVongXY(viTri, sac, idx, cDoi, -ca * 0.62, -sa * 0.62, 0.54, 0.11, 0.86, 0.96, 0.008, 0.008, rng);
    }
  }

  // --- 3. 7 DẢI VÒNG XOÁY ĐIỂM CHẢY QUANH 3D (24/7) ---
  {
    const cXoay = bo[3];
    const soDai = 7; // 7 dòng chảy xoắn ốc tượng trưng cho 7 ngày không ngừng nghỉ
    const cLoiDai = Math.floor(cXoay * 0.68);
    const cBuiDai = cXoay - cLoiDai;

    const bL = Math.floor(cLoiDai / soDai);
    const dL = cLoiDai - bL * soDai;
    const bB = Math.floor(cBuiDai / soDai);
    const dB = cBuiDai - bB * soDai;

    for (let s = 0; s < soDai; s++) {
      const pha = (s / soDai) * HAI_PI;
      // 3a. Dải sợi xoắn ốc sắc nét cuộn từ quanh tâm vươn ra ngoài viền và lượn sóng theo Z
      const cl = bL + (s < dL ? 1 : 0);
      for (let i = 0; i < cl; i++) {
        const t = (i + rng()) / cl; // 0 -> 1
        const goc = pha + t * HAI_PI * 1.18;
        const r = 1.65 + 3.08 * Math.pow(t, 0.86);
        const z = 1.05 * Math.sin(t * PI * 2.2 + pha) * (0.45 + 0.55 * t);
        const lech = (rng() - 0.5) * (0.04 + 0.07 * t);
        const p = idx * 3;
        viTri[p] = Math.cos(goc) * (r + lech);
        viTri[p + 1] = Math.sin(goc) * (r + lech);
        viTri[p + 2] = z + (rng() - 0.5) * 0.04;
        // Sáng rực ở đầu dòng chảy & đỉnh sóng tiến về +Z
        const sangZ = 0.5 + 0.5 * (z / 1.1);
        sac[idx] = kep01(0.30 + 0.42 * sangZ + 0.28 * Math.sin(t * PI));
        idx++;
      }

      // 3b. Luồng hạt mờ cuốn theo đuôi dòng xoáy tạo hiệu ứng chuyển động liên tục
      const cb = bB + (s < dB ? 1 : 0);
      for (let i = 0; i < cb; i++) {
        const t = rng();
        const goc = pha + t * HAI_PI * 1.25 - rng() * 0.28;
        const r = 1.75 + 3.02 * Math.pow(t, 0.88) + (rng() - 0.5) * 0.34;
        const z = 1.08 * Math.sin(t * PI * 2.2 + pha) * (0.45 + 0.55 * t) + (rng() - 0.5) * 0.28;
        const p = idx * 3;
        viTri[p] = Math.cos(goc) * r;
        viTri[p + 1] = Math.sin(goc) * r;
        viTri[p + 2] = z;
        sac[idx] = kep01(0.10 + rng() * 0.26 * (1 - t * 0.4));
        idx++;
      }
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  // Nghiêng nhẹ để khoe độ dày bezel, chiều sâu kim và vòng xoáy 3D xuyên trước-sau
  xoayHe(viTri, soLuong, 0.14, -0.20, 0);
  return { viTri, sac };
}

// ============================================================================
// 7. MẠNG LƯỚI TOÀN CẦU (KHÔNG BẢN ĐỒ)
// Khối cầu bán kính 4.2 phủ lưới chấm Fibonacci mờ (nửa sau mờ hơn), 100 nút
// chấm sáng đậm có quầng nhỏ (không vòng quỹ đạo), ~140 cung nối thấp (<= 0.7).
// ============================================================================
export function mangLuoi(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const R = 4.2;
  const soNut = 100;

  // Sinh 100 nút phân bố đều theo xoắn Fibonacci trên mặt cầu bán kính R (có lệch hữu cơ nhẹ)
  const ux = new Float32Array(soNut);
  const uy = new Float32Array(soNut);
  const uz = new Float32Array(soNut);
  const laHub = new Uint8Array(soNut);

  for (let k = 0; k < soNut; k++) {
    const y0 = 1 - (2 * (k + 0.5)) / soNut;
    const rad0 = Math.sqrt(Math.max(0, 1 - y0 * y0));
    const phi0 = k * GOC_VANG;
    let x = rad0 * Math.cos(phi0) + (rng() - 0.5) * 0.07;
    let y = y0 + (rng() - 0.5) * 0.07;
    let z = rad0 * Math.sin(phi0) + (rng() - 0.5) * 0.07;
    const inv = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
    ux[k] = x * inv;
    uy[k] = y * inv;
    uz[k] = z * inv;
    if (k % 7 === 0) laHub[k] = 1; // 15 nút trung tâm nổi bật hơn nhẹ
  }

  // Xây đúng ~140 cung nối: ~120 cung nối các nút lân cận gần + ~20 cung tầm xa
  const cungA = [];
  const cungB = [];
  const daNoi = new Uint8Array(soNut * soNut);
  const bacNut = new Uint8Array(soNut);
  const langGieng3 = new Int16Array(soNut);

  for (let i = 0; i < soNut; i++) {
    let best1 = -1, best2 = -1, best3 = -1;
    let dot1 = -2, dot2 = -2, dot3 = -2;
    const xi = ux[i], yi = uy[i], zi = uz[i];
    for (let j = 0; j < soNut; j++) {
      if (i === j) continue;
      const d = xi * ux[j] + yi * uy[j] + zi * uz[j];
      if (d > dot1) {
        dot3 = dot2; best3 = best2;
        dot2 = dot1; best2 = best1;
        dot1 = d; best1 = j;
      } else if (d > dot2) {
        dot3 = dot2; best3 = best2;
        dot2 = d; best2 = j;
      } else if (d > dot3) {
        dot3 = d; best3 = j;
      }
    }
    langGieng3[i] = best3;
    const chon = [best1, best2];
    for (let m = 0; m < 2; m++) {
      const j = chon[m];
      if (j < 0 || cungA.length >= 122) continue;
      const a = i < j ? i : j;
      const b = i < j ? j : i;
      if (!daNoi[a * soNut + b]) {
        daNoi[a * soNut + b] = 1;
        cungA.push(a);
        cungB.push(b);
        bacNut[a]++;
        bacNut[b]++;
      }
    }
  }

  // Bổ sung láng giềng thứ 3 cho các nút ít kết nối để đủ ~120 cung gần đều mặt cầu
  for (let i = 0; i < soNut && cungA.length < 120; i++) {
    if (bacNut[i] >= 3) continue;
    const j = langGieng3[i];
    if (j < 0) continue;
    const a = i < j ? i : j;
    const b = i < j ? j : i;
    if (!daNoi[a * soNut + b]) {
      daNoi[a * soNut + b] = 1;
      cungA.push(a);
      cungB.push(b);
      bacNut[a]++;
      bacNut[b]++;
    }
  }

  // Thêm ~20 cung nối tầm xa (tránh góc quá bẹt 180°) để tổng đạt đúng 140 cung
  for (let step = 0; step < 500 && cungA.length < 140; step++) {
    const i = (step * 7) % soNut;
    const j = (step * 29 + 19) % soNut;
    if (i === j) continue;
    const dot = ux[i] * ux[j] + uy[i] * uy[j] + uz[i] * uz[j];
    if (dot > -0.45 && dot < 0.42) {
      const a = i < j ? i : j;
      const b = i < j ? j : i;
      if (!daNoi[a * soNut + b]) {
        daNoi[a * soNut + b] = 1;
        cungA.push(a);
        cungB.push(b);
      }
    }
  }

  const bo = phanBo(soLuong, [
    0.24, // 0: 100 nút chấm sáng đậm có quầng nhỏ (không vòng quỹ đạo)
    0.48, // 1: ~140 cung nối thấp (cao tối đa 0.7 đơn vị trên mặt cầu)
    0.28, // 2: Lưới chấm mờ Fibonacci phủ đều mặt cầu
  ]);

  let idx = 0;

  // --- 0. 100 NÚT CHẤM SÁNG ĐẬM CÓ QUẦNG NHỎ ---
  {
    const tyLeNut = new Float32Array(soNut);
    for (let k = 0; k < soNut; k++) tyLeNut[k] = laHub[k] ? 1.55 : 1.0;
    const boNut = phanBo(bo[0], tyLeNut);

    for (let k = 0; k < soNut; k++) {
      const ck = boNut[k];
      const cx = ux[k] * R;
      const cy = uy[k] * R;
      const cz = uz[k] * R;

      const cNhan = Math.floor(ck * 0.64);
      const cQuang = ck - cNhan;
      const rNhan = laHub[k] ? 0.11 : 0.078;
      const rQuang = laHub[k] ? 0.24 : 0.16;

      // Chấm nhân sáng đặc, đậm tâm
      for (let i = 0; i < cNhan; i++) {
        const u = rng() * 2 - 1;
        const a = rng() * HAI_PI;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const rr = rNhan * Math.pow(rng(), 0.75);
        const p = idx * 3;
        viTri[p] = cx + s * Math.cos(a) * rr;
        viTri[p + 1] = cy + u * rr;
        viTri[p + 2] = cz + s * Math.sin(a) * rr;
        sac[idx] = kep01(0.92 + 0.08 * (1 - rr / (rNhan + 1e-4)));
        idx++;
      }

      // Quầng mềm nhỏ loang đều quanh chấm sáng (không tạo vòng sắc)
      for (let i = 0; i < cQuang; i++) {
        const u = rng() * 2 - 1;
        const a = rng() * HAI_PI;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const t = Math.pow(rng(), 0.7);
        const rr = rNhan * 0.75 + (rQuang - rNhan * 0.75) * t;
        const p = idx * 3;
        viTri[p] = cx + s * Math.cos(a) * rr;
        viTri[p + 1] = cy + u * rr;
        viTri[p + 2] = cz + s * Math.sin(a) * rr;
        sac[idx] = kep01(0.62 * (1 - t) * (1 - t) + 0.14);
        idx++;
      }
    }
  }
  const endNut = idx;

  // --- 1. ~140 CUNG NỐI THẤP (CAO TỐI ĐA 0.7 ĐƠN VỊ TRÊN MẶT CẦU) ---
  {
    const soCung = cungA.length;
    const tyLeCung = new Float32Array(soCung);
    for (let e = 0; e < soCung; e++) {
      const a = cungA[e], b = cungB[e];
      const dot = Math.max(-0.98, Math.min(0.999, ux[a] * ux[b] + uy[a] * uy[b] + uz[a] * uz[b]));
      tyLeCung[e] = 0.35 + Math.acos(dot);
    }
    const boCung = phanBo(bo[1], tyLeCung);

    for (let e = 0; e < soCung; e++) {
      const ce = boCung[e];
      if (ce <= 0) continue;
      const a = cungA[e], b = cungB[e];
      const ax = ux[a], ay = uy[a], az = uz[a];
      const bx = ux[b], by = uy[b], bz = uz[b];
      const dot = Math.max(-0.98, Math.min(0.9995, ax * bx + ay * by + az * bz));
      const omega = Math.acos(dot);
      const sinW = Math.sin(omega);
      // Cung vồng thấp gọn trên mặt cầu, cao tối đa <= 0.68 (< 0.70 đơn vị)
      const doVong = Math.min(0.68, 0.09 + 0.62 * Math.sin(omega * 0.5));
      const xung = 0.20 + ((e * 0.29) % 0.62);

      for (let i = 0; i < ce; i++) {
        const t = (i + rng()) / ce;
        let px, py, pz;
        if (sinW > 1e-4) {
          const w0 = Math.sin((1 - t) * omega) / sinW;
          const w1 = Math.sin(t * omega) / sinW;
          px = ax * w0 + bx * w1;
          py = ay * w0 + by * w1;
          pz = az * w0 + bz * w1;
        } else {
          px = ax + (bx - ax) * t;
          py = ay + (by - ay) * t;
          pz = az + (bz - az) * t;
          const inv = 1 / (Math.sqrt(px * px + py * py + pz * pz) || 1);
          px *= inv; py *= inv; pz *= inv;
        }
        const rad = R + doVong * Math.sin(PI * t);
        const p = idx * 3;
        viTri[p] = px * rad + (rng() - 0.5) * 0.012;
        viTri[p + 1] = py * rad + (rng() - 0.5) * 0.012;
        viTri[p + 2] = pz * rad + (rng() - 0.5) * 0.012;

        const doXung = Math.exp(-Math.pow((t - xung) / 0.08, 2));
        const sangDau = Math.max(0, 1 - Math.min(t, 1 - t) * 5.0) * 0.22;
        sac[idx] = kep01(0.46 + 0.14 * Math.sin(PI * t) + sangDau + 0.38 * doXung);
        idx++;
      }
    }
  }
  const endCung = idx;

  // --- 2. LƯỚI CHẤM MỜ PHỦ ĐỀU MẶT CẦU (FIBONACCI) ---
  {
    const cLuoi = bo[2];
    for (let i = 0; i < cLuoi; i++) {
      const y = 1 - (2 * (i + 0.5)) / cLuoi;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = i * GOC_VANG;
      const p = idx * 3;
      viTri[p] = rad * Math.cos(phi) * R;
      viTri[p + 1] = y * R;
      viTri[p + 2] = rad * Math.sin(phi) * R;
      sac[idx] = 0.28;
      idx++;
    }
  }
  const endLuoi = idx;

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  xoayHe(viTri, soLuong, 0.22, 0.18, 0.08);

  // Giảm sáng theo chiều sâu Z sau khi xoay để nửa sau mờ hơn, thấy khối cầu 3D rõ ràng
  const invR = 1 / R;
  for (let i = 0; i < endNut; i++) {
    const nz = Math.max(-1, Math.min(1, viTri[i * 3 + 2] * invR));
    const heSo = nz >= 0 ? 0.72 + 0.28 * nz : 0.72 + 0.44 * nz;
    sac[i] = kep01(sac[i] * heSo);
  }
  for (let i = endNut; i < endCung; i++) {
    const nz = Math.max(-1, Math.min(1, viTri[i * 3 + 2] * invR));
    const heSo = nz >= 0 ? 0.68 + 0.32 * nz : 0.68 + 0.46 * nz;
    sac[i] = kep01(sac[i] * heSo);
  }
  for (let i = endCung; i < endLuoi; i++) {
    const nz = Math.max(-1, Math.min(1, viTri[i * 3 + 2] * invR));
    if (nz >= 0) {
      const mep = 1 - nz;
      sac[i] = kep01(0.20 + 0.14 * mep * mep + 0.04 * nz);
    } else {
      sac[i] = kep01(0.16 * Math.pow(Math.max(0, 1 + nz), 1.35) + 0.04);
    }
  }

  return { viTri, sac };
}

// ============================================================================
// 8. CON ĐƯỜNG ÁNH SÁNG
// Chạy từ sát camera ra đường chân trời, 26 cột mốc hai bên (13 trái + 13 phải),
// mặt trời bán nguyệt mọc ở cuối đường.
// ============================================================================
export function conDuong(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const bo = phanBo(soLuong, [
    0.34, // 0: Con đường ánh sáng chạy từ sát camera ra chân trời
    0.24, // 1: 26 cột mốc hai bên đường (13 trái + 13 phải)
    0.31, // 2: Mặt trời bán nguyệt mọc ở cuối đường + tia nắng
    0.11, // 3: Đường chân trời & bầu trời sao thưa
  ]);

  const zChanTroi = -3.86;
  const zGan = 3.90;
  const yChanTroi = -0.44;
  // Tham số u trong [0, 1]: 0 ở chân trời xa, 1 ở sát camera
  const zDuong = (u) => zChanTroi + (zGan - zChanTroi) * u;
  const yDuong = (u) => yChanTroi - 1.72 * Math.pow(Math.max(0, u), 1.12);
  const nuaRong = (u) => 0.24 + 1.86 * Math.pow(Math.max(0, u), 1.12);

  let idx = 0;

  // --- 0. CON ĐƯỜNG ÁNH SÁNG ---
  {
    const sub = phanBo(bo[0], [0.30, 0.18, 0.16, 0.16, 0.20]);

    // 0a. Hai dải viền ánh sáng hai mép đường rực rỡ
    const cVien = sub[0];
    const cV1 = Math.floor(cVien * 0.5), cV2 = cVien - cV1;
    for (let ben = -1; ben <= 1; ben += 2) {
      const cb = ben < 0 ? cV1 : cV2;
      for (let i = 0; i < cb; i++) {
        const u = (i + rng()) / cb;
        const p = idx * 3;
        viTri[p] = ben * nuaRong(u) + (rng() - 0.5) * 0.024;
        viTri[p + 1] = yDuong(u) + (rng() - 0.5) * 0.018;
        viTri[p + 2] = zDuong(u);
        sac[idx] = kep01(0.98 - 0.14 * u);
        idx++;
      }
    }

    // 0b. Hai dải dẫn tốc độ bên trong lòng đường
    const cLan = sub[1];
    const cL1 = Math.floor(cLan * 0.5), cL2 = cLan - cL1;
    for (let ben = -1; ben <= 1; ben += 2) {
      const cb = ben < 0 ? cL1 : cL2;
      for (let i = 0; i < cb; i++) {
        const u = (i + rng()) / cb;
        const p = idx * 3;
        viTri[p] = ben * nuaRong(u) * 0.56 + (rng() - 0.5) * 0.02;
        viTri[p + 1] = yDuong(u) + 0.01;
        viTri[p + 2] = zDuong(u);
        sac[idx] = kep01(0.76 - 0.22 * u);
        idx++;
      }
    }

    // 0c. 13 vạch đứt sáng ở tim đường dẫn thẳng tới mặt trời
    const soVach = 13;
    const bV = Math.floor(sub[2] / soVach);
    const dV = sub[2] - bV * soVach;
    for (let k = 0; k < soVach; k++) {
      const ck = bV + (k < dV ? 1 : 0);
      const u0 = 0.03 + (k / soVach) * 0.94;
      const u1 = Math.min(0.99, u0 + 0.044);
      for (let i = 0; i < ck; i++) {
        const u = u0 + ((i + rng()) / ck) * (u1 - u0);
        const p = idx * 3;
        viTri[p] = (rng() - 0.5) * (0.022 + 0.03 * u);
        viTri[p + 1] = yDuong(u) + 0.015;
        viTri[p + 2] = zDuong(u);
        sac[idx] = kep01(0.96 - 0.12 * u);
        idx++;
      }
    }

    // 0d. 18 thanh lưới sáng ngang mặt đường tăng cảm giác chiều sâu phối cảnh
    const soNgang = 18;
    const bNg = Math.floor(sub[3] / soNgang);
    const dNg = sub[3] - bNg * soNgang;
    for (let k = 0; k < soNgang; k++) {
      const ck = bNg + (k < dNg ? 1 : 0);
      const u = Math.pow((k + 1) / (soNgang + 1), 1.35);
      const w = nuaRong(u);
      const y = yDuong(u);
      const z = zDuong(u);
      idx = veDoan(viTri, sac, idx, ck, -w, y, z, w, y, z, 0.36, 0.36, 0.016, rng);
    }

    // 0e. Dải hạt sáng phản chiếu ánh mặt trời chạy dọc lòng đường
    const cMat = sub[4];
    for (let i = 0; i < cMat; i++) {
      const u = Math.pow(rng(), 0.85);
      const w = nuaRong(u);
      // Tập trung hơi dày về tâm để tạo vệt sáng phản quang từ mặt trời
      const rX = (rng() + rng() - 1) * w;
      const ganTam = 1 - Math.abs(rX) / (w + 1e-4);
      const p = idx * 3;
      viTri[p] = rX;
      viTri[p + 1] = yDuong(u) + (rng() - 0.5) * 0.02;
      viTri[p + 2] = zDuong(u);
      sac[idx] = kep01(0.14 + 0.42 * ganTam * (1 - u * 0.55));
      idx++;
    }
  }

  // --- 1. 26 CỘT MỐC HAI BÊN ĐƯỜNG (13 TRÁI + 13 PHẢI) ---
  {
    const cCot = bo[1];
    const soCap = 13; // 13 * 2 = đúng 26 cột mốc
    const soCotTong = 26;
    const bC = Math.floor(cCot / soCotTong);
    const dC = cCot - bC * soCotTong;
    let cotIdx = 0;

    for (let k = 0; k < soCap; k++) {
      const t = k / (soCap - 1); // 0 ở xa -> 1 ở gần
      const u = 0.04 + 0.91 * Math.pow(t, 1.15);
      const yB = yDuong(u);
      const zB = zDuong(u);
      const xLe = nuaRong(u) + 0.16 + 0.24 * u;
      const cao = 0.34 + 0.92 * u;
      const beRong = 0.045 + 0.04 * u;

      for (let ben = -1; ben <= 1; ben += 2) {
        const ck = bC + (cotIdx < dC ? 1 : 0);
        cotIdx++;
        const xC = ben * xLe;
        const phan = phanBo(ck, [0.54, 0.26, 0.20]);

        // 1a. Thân cột mốc thẳng đứng nổi khối 3D (2 cạnh trước-sau)
        const c1 = Math.floor(phan[0] * 0.55), c2 = phan[0] - c1;
        idx = veDoan(viTri, sac, idx, c1, xC, yB, zB + beRong * 0.5, xC, yB + cao, zB + beRong * 0.5, 0.56, 0.92, 0.015, rng);
        idx = veDoan(viTri, sac, idx, c2, xC - ben * beRong * 0.6, yB, zB - beRong * 0.5, xC - ben * beRong * 0.6, yB + cao * 0.94, zB - beRong * 0.5, 0.42, 0.74, 0.015, rng);

        // 1b. Đỉnh đèn hiệu phát sáng rực trên đầu cột mốc
        const cDen = phan[1];
        const rDen = 0.055 + 0.05 * u;
        for (let i = 0; i < cDen; i++) {
          const uu = rng() * 2 - 1;
          const a = rng() * HAI_PI;
          const s = Math.sqrt(Math.max(0, 1 - uu * uu));
          const rr = rDen * Math.pow(rng(), 0.55);
          const p = idx * 3;
          viTri[p] = xC + s * Math.cos(a) * rr;
          viTri[p + 1] = yB + cao + 0.03 + uu * rr;
          viTri[p + 2] = zB + s * Math.sin(a) * rr;
          sac[idx] = 0.94 + rng() * 0.06;
          idx++;
        }

        // 1c. Đế sáng neo cột mốc vào mép đường
        idx = veDoan(viTri, sac, idx, phan[2], xC - ben * 0.16, yB, zB, xC + ben * 0.08, yB, zB, 0.72, 0.44, 0.014, rng);
      }
    }
  }

  // --- 2. MẶT TRỜI BÁN NGUYỆT MỌC Ở CUỐI ĐƯỜNG + TIA NẮNG ---
  {
    const sub = phanBo(bo[2], [0.24, 0.28, 0.22, 0.26]);
    const rSun = 2.38;
    const zSun = zChanTroi - 0.06;

    // 2a. Viền bán nguyệt mặt trời sáng rực (góc 0..PI, chỉ phần trên đường chân trời)
    const cVienSun = sub[0];
    for (let i = 0; i < cVienSun; i++) {
      const a = ((i + rng()) / cVienSun) * PI;
      const p = idx * 3;
      viTri[p] = Math.cos(a) * rSun + (rng() - 0.5) * 0.025;
      viTri[p + 1] = yChanTroi + Math.sin(a) * rSun + (rng() - 0.5) * 0.025;
      viTri[p + 2] = zSun + (rng() - 0.5) * 0.03;
      sac[idx] = 0.96 + rng() * 0.04;
      idx++;
    }

    // 2b. Các cung đồng tâm & vòm bán cầu 3D nhô nhẹ về +Z
    const cCung = sub[1];
    const soVong = 5;
    const bV = Math.floor(cCung / soVong);
    const dV = cCung - bV * soVong;
    for (let v = 0; v < soVong; v++) {
      const cv = bV + (v < dV ? 1 : 0);
      const frac = 0.20 + (v / (soVong - 1)) * 0.68; // 0.20 .. 0.88
      const rr = rSun * frac;
      const zNoi = 0.38 * Math.sqrt(Math.max(0, 1 - frac * frac));
      for (let i = 0; i < cv; i++) {
        const a = ((i + rng()) / cv) * PI;
        const p = idx * 3;
        viTri[p] = Math.cos(a) * rr;
        viTri[p + 1] = yChanTroi + Math.sin(a) * rr;
        viTri[p + 2] = zSun + zNoi;
        sac[idx] = kep01(0.98 - frac * 0.22);
        idx++;
      }
    }

    // 2c. Mặt đĩa mặt trời bán nguyệt sáng ấm dày hơn về tâm chân trời
    const cDia = sub[2];
    for (let i = 0; i < cDia; i++) {
      const frac = Math.pow(rng(), 0.72);
      const rr = rSun * 0.98 * frac;
      const a = rng() * PI;
      const zNoi = 0.40 * Math.sqrt(Math.max(0, 1 - frac * frac));
      const p = idx * 3;
      viTri[p] = Math.cos(a) * rr;
      viTri[p + 1] = yChanTroi + Math.sin(a) * rr;
      viTri[p + 2] = zSun + zNoi;
      sac[idx] = kep01(0.96 - 0.36 * frac);
      idx++;
    }

    // 2d. 15 tia nắng rạng đông toả đều từ vành bán nguyệt
    const soTia = 15;
    const bT = Math.floor(sub[3] / soTia);
    const dT = sub[3] - bT * soTia;
    for (let k = 0; k < soTia; k++) {
      const ck = bT + (k < dT ? 1 : 0);
      const a = 0.08 + (k / (soTia - 1)) * (PI - 0.16);
      const ca = Math.cos(a), sa = Math.sin(a);
      const dai = (k & 1) === 0 ? 0.66 : 0.42;
      // Giữ tia nằm gọn trong hình cầu bán kính ~5
      const r0 = rSun + 0.06;
      const r1 = Math.min(rSun + dai, 3.04);
      idx = veDoan(
        viTri, sac, idx, ck,
        ca * r0, yChanTroi + sa * r0, zSun,
        ca * r1, yChanTroi + sa * r1, zSun + 0.24,
        0.88, 0.20, 0.018, rng
      );
    }
  }

  // --- 3. ĐƯỜNG CHÂN TRỜI & BẦU TRỜI SAO THƯA ---
  {
    const sub = phanBo(bo[3], [0.46, 0.54]);
    // Đường chân trời sáng uốn cong nhẹ về phía trước ở hai cánh để nằm gọn trong cầu r ~ 5
    const cChan = sub[0];
    for (let i = 0; i < cChan; i++) {
      const t = ((i + rng()) / cChan) * 2 - 1; // -1..+1
      const x = t * 3.65;
      const z = zChanTroi + 0.92 * t * t;
      const p = idx * 3;
      viTri[p] = x;
      viTri[p + 1] = yChanTroi + (rng() - 0.5) * 0.02;
      viTri[p + 2] = z;
      sac[idx] = kep01(0.86 - 0.52 * Math.abs(t));
      idx++;
    }

    // Bầu trời hạt sáng mờ trên nền rạng đông
    const cTroi = sub[1];
    for (let i = 0; i < cTroi; i++) {
      const a = rng() * PI;
      const r = 2.65 + rng() * 1.95;
      const x = Math.cos(a) * r;
      const y = yChanTroi + 0.15 + Math.sin(a) * r * 0.72;
      const z = -1.2 - rng() * 2.4;
      const dist2 = x * x + y * y + z * z;
      const heSo = dist2 > 23.5 ? Math.sqrt(23.5 / dist2) : 1;
      const p = idx * 3;
      viTri[p] = x * heSo;
      viTri[p + 1] = y * heSo;
      viTri[p + 2] = z * heSo;
      sac[idx] = 0.08 + rng() * 0.22;
      idx++;
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  return { viTri, sac };
}

export const HINH = {
  phanMem,
  boNao,
  bayAgent,
  phoCho,
  dongHo,
  mangLuoi,
  conDuong,
};
