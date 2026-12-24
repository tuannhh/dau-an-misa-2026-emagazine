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
// 1. TRỐNG ĐỒNG ĐÔNG SƠN
// Ngôi sao 14 cánh giữa, vành răng cưa, vòng tròn tiếp tuyến,
// vành 18 chim Lạc bay ngược chiều kim đồng hồ, gờ nổi theo Z.
// ============================================================================
function caoVomTrong(r) {
  const t = r / 4.68;
  return 0.22 * (1 - t * t);
}

// Vẽ đoạn thẳng trong hệ toạ độ cực cục bộ của 1 con chim Lạc (u dọc cung bay, v hướng bán kính)
function veDoanChim(viTri, sac, idx, cnt, theta0, buocGoc, rGiua, u0, v0, u1, v1, zNoi, s0, s1, jit, rng) {
  if (cnt <= 0) return idx;
  const du = u1 - u0;
  const dv = v1 - v0;
  const ds = s1 - s0;
  for (let i = 0; i < cnt; i++) {
    const t = (i + rng()) / cnt;
    const u = u0 + du * t + (rng() - 0.5) * jit * 0.6;
    const v = v0 + dv * t + (rng() - 0.5) * jit;
    const goc = theta0 + u * buocGoc;
    const rad = rGiua + v;
    const p = idx * 3;
    viTri[p] = Math.cos(goc) * rad;
    viTri[p + 1] = Math.sin(goc) * rad;
    viTri[p + 2] = caoVomTrong(rad) + zNoi + (rng() - 0.5) * 0.025;
    sac[idx] = kep01(s0 + ds * t);
    idx++;
  }
  return idx;
}

// Phủ tam giác thưa bên trong cánh / thân chim Lạc (toạ độ cực cục bộ)
function phuTamGiacChim(viTri, sac, idx, cnt, theta0, buocGoc, rGiua, u0, v0, u1, v1, u2, v2, zNoi, sMin, sMax, rng) {
  if (cnt <= 0) return idx;
  const ds = sMax - sMin;
  for (let i = 0; i < cnt; i++) {
    let a = rng();
    let b = rng();
    if (a + b > 1) {
      a = 1 - a;
      b = 1 - b;
    }
    const c = 1 - a - b;
    const u = a * u0 + b * u1 + c * u2;
    const v = a * v0 + b * v1 + c * v2;
    const goc = theta0 + u * buocGoc;
    const rad = rGiua + v;
    const p = idx * 3;
    viTri[p] = Math.cos(goc) * rad;
    viTri[p + 1] = Math.sin(goc) * rad;
    viTri[p + 2] = caoVomTrong(rad) + zNoi + (rng() - 0.5) * 0.02;
    sac[idx] = kep01(sMin + rng() * ds);
    idx++;
  }
  return idx;
}

// Tập đoạn nét của 1 con chim Lạc: [u0, v0, u1, v1, trọng số, độ nổi Z, sac0, sac1]
const NET_CHIM_LAC = [
  // Mỏ dài nhọn hướng về phía trước (+u = ngược chiều kim đồng hồ)
  [0.21, 0.075, 0.47, 0.025, 1.3, 0.28, 0.94, 1.0],
  [0.21, 0.015, 0.47, 0.025, 1.2, 0.28, 0.92, 1.0],
  [0.22, 0.045, 0.43, 0.025, 0.6, 0.25, 0.78, 0.92],
  // Mào cong mượt ngược ra sau đầu
  [0.18, 0.088, 0.12, 0.145, 0.6, 0.27, 0.90, 0.96],
  [0.12, 0.145, 0.035, 0.175, 0.6, 0.26, 0.92, 0.84],
  // Cổ & thân thon
  [0.16, 0.065, 0.095, 0.042, 0.6, 0.27, 0.90, 0.88],
  [0.095, 0.042, 0.015, 0.055, 0.6, 0.28, 0.88, 0.92],
  [0.015, 0.055, -0.135, 0.032, 0.9, 0.27, 0.92, 0.86],
  [0.16, 0.012, 0.095, -0.040, 0.6, 0.27, 0.88, 0.86],
  [0.095, -0.040, 0.010, -0.055, 0.6, 0.28, 0.86, 0.90],
  [0.010, -0.055, -0.135, -0.032, 0.9, 0.27, 0.90, 0.86],
  // Cánh ngoài (+v) dang rộng, viền trước & viền sau + 3 nan lông cánh
  [0.075, 0.045, 0.058, 0.245, 1.2, 0.30, 0.92, 0.98],
  [0.058, 0.245, -0.018, 0.435, 1.3, 0.32, 0.96, 1.0],
  [-0.018, 0.435, -0.082, 0.325, 0.9, 0.28, 0.96, 0.88],
  [-0.082, 0.325, -0.132, 0.032, 1.3, 0.27, 0.88, 0.84],
  [0.015, 0.052, -0.040, 0.365, 0.8, 0.24, 0.72, 0.82],
  [-0.015, 0.048, -0.078, 0.265, 0.7, 0.23, 0.68, 0.78],
  [-0.055, 0.042, -0.105, 0.160, 0.6, 0.22, 0.64, 0.74],
  // Cánh trong (-v) dang rộng, viền trước & viền sau + 3 nan lông cánh
  [0.065, -0.045, 0.045, -0.240, 1.2, 0.30, 0.92, 0.98],
  [0.045, -0.240, -0.030, -0.430, 1.3, 0.32, 0.96, 1.0],
  [-0.030, -0.430, -0.090, -0.320, 0.9, 0.28, 0.96, 0.88],
  [-0.090, -0.320, -0.132, -0.032, 1.3, 0.27, 0.88, 0.84],
  [0.005, -0.052, -0.050, -0.360, 0.8, 0.24, 0.72, 0.82],
  [-0.025, -0.048, -0.085, -0.260, 0.7, 0.23, 0.68, 0.78],
  [-0.060, -0.042, -0.110, -0.155, 0.6, 0.22, 0.64, 0.74],
  // Đuôi dài chẻ đôi uốn lượn phía sau (-u)
  [-0.132, 0.030, -0.295, 0.078, 1.0, 0.28, 0.88, 0.94],
  [-0.295, 0.078, -0.455, 0.112, 1.1, 0.29, 0.94, 0.98],
  [-0.132, -0.030, -0.295, -0.078, 1.0, 0.28, 0.88, 0.94],
  [-0.295, -0.078, -0.450, -0.112, 1.1, 0.29, 0.94, 0.98],
  [-0.132, 0.0, -0.465, 0.0, 1.2, 0.28, 0.90, 0.96],
  [-0.210, 0.025, -0.415, 0.056, 0.6, 0.23, 0.68, 0.76],
  [-0.210, -0.025, -0.415, -0.056, 0.6, 0.23, 0.68, 0.76],
];

const TY_LE_NET_CHIM = NET_CHIM_LAC.map((d) => d[4]);

export function trongDong(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  // Phân bổ điểm có chủ đích: viền & hoạ tiết đậm, nền thưa
  const bo = phanBo(soLuong, [
    0.22, // 0: Ngôi sao 14 cánh + núm tâm + hoạ tiết xen cánh
    0.14, // 1: Gờ nổi trong + vành răng cưa trong
    0.15, // 2: Vành 24 vòng tròn tiếp tuyến + gờ ngăn
    0.33, // 3: Vành 18 chim Lạc bay ngược chiều kim đồng hồ
    0.14, // 4: Vành răng cưa ngoài + vạch lược + viền & tang trống nổi Z
    0.02, // 5: Nền mặt đồng thưa
  ]);

  let idx = 0;

  // --- 0. NGÔI SAO 14 CÁNH GIỮA ---
  {
    const sub = phanBo(bo[0], [0.16, 0.64, 0.20]);
    // 0a. Núm bán cầu nổi giữa mặt trống
    const cNum = sub[0];
    const cVienNum = Math.floor(cNum * 0.35);
    const cMatNum = cNum - cVienNum;
    idx = veVongXY(viTri, sac, idx, cVienNum, 0, 0, 0.56, 0.35, 0.90, 1.0, 0.015, 0.02, rng);
    for (let i = 0; i < cMatNum; i++) {
      const r = 0.35 * Math.sqrt(rng());
      const a = rng() * HAI_PI;
      const t = r / 0.35;
      const z = 0.46 + 0.38 * Math.sqrt(Math.max(0, 1 - t * t));
      const p = idx * 3;
      viTri[p] = Math.cos(a) * r;
      viTri[p + 1] = Math.sin(a) * r;
      viTri[p + 2] = z;
      sac[idx] = kep01(0.82 + 0.18 * (1 - t));
      idx++;
    }

    // 0b. 14 cánh sao sắc nhọn có sống nổi 3D
    const cSao = sub[1];
    const soCanh = 14;
    const buoc = HAI_PI / soCanh;
    const nuaBuoc = buoc * 0.5;
    const rChan = 0.46;
    const rDinh = 1.46;
    const baseCanh = Math.floor(cSao / soCanh);
    const duCanh = cSao - baseCanh * soCanh;

    for (let k = 0; k < soCanh; k++) {
      const cnt = baseCanh + (k < duCanh ? 1 : 0);
      const a0 = PI * 0.5 + k * buoc;
      const cSong = Math.floor(cnt * 0.26);
      const cCanhTrai = Math.floor(cnt * 0.26);
      const cCanhPhai = Math.floor(cnt * 0.26);
      const cMat = cnt - cSong - cCanhTrai - cCanhPhai;

      // Sống nổi dọc giữa cánh sao
      for (let i = 0; i < cSong; i++) {
        const t = (i + rng()) / cSong;
        const r = 0.35 + (rDinh - 0.35) * t;
        const p = idx * 3;
        viTri[p] = Math.cos(a0) * r + (rng() - 0.5) * 0.012;
        viTri[p + 1] = Math.sin(a0) * r + (rng() - 0.5) * 0.012;
        viTri[p + 2] = caoVomTrong(r) + 0.38 * (1 - t) + 0.10;
        sac[idx] = kep01(0.92 + 0.08 * (1 - t));
        idx++;
      }

      // Hai cạnh sắc hơi lượn lõm của cánh sao Đông Sơn
      for (let ben = -1; ben <= 1; ben += 2) {
        const cBen = ben < 0 ? cCanhTrai : cCanhPhai;
        for (let i = 0; i < cBen; i++) {
          const t = (i + rng()) / cBen;
          const r = rChan + (rDinh - rChan) * t;
          const lech = nuaBuoc * Math.pow(Math.max(0, 1 - t), 1.42);
          const a = a0 + ben * lech;
          const p = idx * 3;
          viTri[p] = Math.cos(a) * r + (rng() - 0.5) * 0.012;
          viTri[p + 1] = Math.sin(a) * r + (rng() - 0.5) * 0.012;
          viTri[p + 2] = caoVomTrong(r) + 0.12 + 0.08 * (1 - t);
          sac[idx] = kep01(0.88 + 0.12 * t);
          idx++;
        }
      }

      // Hai sườn vát nổi 3D của cánh sao
      for (let i = 0; i < cMat; i++) {
        const t = 1 - Math.sqrt(rng()); // dày hơn về chân cánh
        const r = rChan + (rDinh - rChan) * t;
        const lechMax = nuaBuoc * Math.pow(Math.max(0, 1 - t), 1.42);
        const s = rng() * 2 - 1; // -1..1 từ mép trái qua sống sang mép phải
        const a = a0 + s * lechMax;
        const zSong = 0.38 * (1 - t) + 0.10;
        const zMep = 0.12 + 0.08 * (1 - t);
        const zNoi = zSong + (zMep - zSong) * Math.abs(s);
        const p = idx * 3;
        viTri[p] = Math.cos(a) * r;
        viTri[p + 1] = Math.sin(a) * r;
        viTri[p + 2] = caoVomTrong(r) + zNoi;
        sac[idx] = kep01(0.46 + 0.34 * (1 - Math.abs(s)));
        idx++;
      }
    }

    // 0c. Hoạ tiết chữ V lồng (lông công) giữa 14 khe cánh sao
    const cXen = sub[2];
    const baseXen = Math.floor(cXen / soCanh);
    const duXen = cXen - baseXen * soCanh;
    for (let k = 0; k < soCanh; k++) {
      const cnt = baseXen + (k < duXen ? 1 : 0);
      const aMid = PI * 0.5 + (k + 0.5) * buoc;
      const cV1 = Math.floor(cnt * 0.55);
      const cV2 = cnt - cV1;

      // Chữ V ngoài & chữ V trong
      for (let lop = 0; lop < 2; lop++) {
        const cLop = lop === 0 ? cV1 : cV2;
        const rBase = lop === 0 ? 0.72 : 0.96;
        const rTip = lop === 0 ? 1.38 : 1.38;
        const da = lop === 0 ? nuaBuoc * 0.58 : nuaBuoc * 0.36;
        const cL = Math.floor(cLop * 0.5);
        const cR = cLop - cL;

        const xTip = Math.cos(aMid) * rTip;
        const yTip = Math.sin(aMid) * rTip;
        const zTip = caoVomTrong(rTip) + 0.14;
        const xL = Math.cos(aMid - da) * rBase;
        const yL = Math.sin(aMid - da) * rBase;
        const xR = Math.cos(aMid + da) * rBase;
        const yR = Math.sin(aMid + da) * rBase;
        const zB = caoVomTrong(rBase) + 0.10;

        idx = veDoan(viTri, sac, idx, cL, xL, yL, zB, xTip, yTip, zTip, 0.45, 0.68, 0.012, rng);
        idx = veDoan(viTri, sac, idx, cR, xR, yR, zB, xTip, yTip, zTip, 0.45, 0.68, 0.012, rng);
      }
    }
  }

  // --- 1. GỜ NỔI TRONG & VÀNH RĂNG CƯA TRONG (r = 1.48 .. 2.08) ---
  {
    const sub = phanBo(bo[1], [0.16, 0.14, 0.56, 0.14]);
    // Gờ đôi bao ngôi sao
    idx = veVongXY(viTri, sac, idx, sub[0], 0, 0, caoVomTrong(1.50) + 0.24, 1.50, 0.85, 0.96, 0.018, 0.02, rng);
    idx = veVongXY(viTri, sac, idx, sub[1], 0, 0, caoVomTrong(1.62) + 0.18, 1.62, 0.70, 0.82, 0.016, 0.02, rng);

    // 42 răng cưa sắc nét
    const soRang = 42;
    const buocR = HAI_PI / soRang;
    const cRang = sub[2];
    const baseR = Math.floor(cRang / soRang);
    const duR = cRang - baseR * soRang;
    const rTrong = 1.64;
    const rNgoai = 2.00;
    const zTrong = caoVomTrong(rTrong) + 0.15;
    const zNgoai = caoVomTrong(rNgoai) + 0.24;

    for (let k = 0; k < soRang; k++) {
      const cnt = baseR + (k < duR ? 1 : 0);
      const a0 = k * buocR;
      const aMid = a0 + buocR * 0.5;
      const a1 = (k + 1) * buocR;
      const c1 = Math.floor(cnt * 0.42);
      const c2 = Math.floor(cnt * 0.42);
      const c3 = cnt - c1 - c2;

      const x0 = Math.cos(a0) * rTrong, y0 = Math.sin(a0) * rTrong;
      const xm = Math.cos(aMid) * rNgoai, ym = Math.sin(aMid) * rNgoai;
      const x1 = Math.cos(a1) * rTrong, y1 = Math.sin(a1) * rTrong;

      idx = veDoan(viTri, sac, idx, c1, x0, y0, zTrong, xm, ym, zNgoai, 0.68, 0.92, 0.014, rng);
      idx = veDoan(viTri, sac, idx, c2, xm, ym, zNgoai, x1, y1, zTrong, 0.92, 0.68, 0.014, rng);
      // Vạch sống nhỏ bên trong răng cưa
      const xb = Math.cos(aMid) * (rTrong + 0.05), yb = Math.sin(aMid) * (rTrong + 0.05);
      idx = veDoan(viTri, sac, idx, c3, xb, yb, zTrong - 0.02, xm, ym, zNgoai - 0.02, 0.42, 0.58, 0.014, rng);
    }

    // Gờ nổi ngăn cách vành răng cưa & vòng tròn tiếp tuyến
    idx = veVongXY(viTri, sac, idx, sub[3], 0, 0, caoVomTrong(2.07) + 0.26, 2.07, 0.84, 0.95, 0.018, 0.02, rng);
  }

  // --- 2. VÀNH 24 VÒNG TRÒN TIẾP TUYẾN (r = 2.12 .. 2.72) ---
  {
    const sub = phanBo(bo[2], [0.82, 0.18]);
    const soVong = 24;
    const rQuyDao = 2.39;
    const rTron = 0.195;
    const buocV = HAI_PI / soVong;
    const khoangCach = 2 * rQuyDao * Math.sin(buocV * 0.5);
    const cosA = Math.min(0.99, rTron / (khoangCach * 0.5));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    const cTongVong = sub[0];
    const baseV = Math.floor(cTongVong / soVong);
    const duV = cTongVong - baseV * soVong;
    const zV = caoVomTrong(rQuyDao) + 0.20;

    for (let k = 0; k < soVong; k++) {
      const cnt = baseV + (k < duV ? 1 : 0);
      const a0 = k * buocV;
      const a1 = (k + 1) * buocV;
      const cx0 = Math.cos(a0) * rQuyDao;
      const cy0 = Math.sin(a0) * rQuyDao;
      const cx1 = Math.cos(a1) * rQuyDao;
      const cy1 = Math.sin(a1) * rQuyDao;

      const cNgoai = Math.floor(cnt * 0.48);
      const cTrong = Math.floor(cnt * 0.22);
      const cTam = Math.floor(cnt * 0.08);
      const cTiep = cnt - cNgoai - cTrong - cTam;

      // Vòng tròn đồng tâm + chấm tâm nổi
      idx = veVongXY(viTri, sac, idx, cNgoai, cx0, cy0, zV + 0.04, rTron, 0.82, 0.94, 0.014, 0.018, rng);
      idx = veVongXY(viTri, sac, idx, cTrong, cx0, cy0, zV + 0.08, rTron * 0.45, 0.72, 0.88, 0.012, 0.016, rng);
      for (let i = 0; i < cTam; i++) {
        const rr = 0.025 * Math.sqrt(rng());
        const aa = rng() * HAI_PI;
        const p = idx * 3;
        viTri[p] = cx0 + Math.cos(aa) * rr;
        viTri[p + 1] = cy0 + Math.sin(aa) * rr;
        viTri[p + 2] = zV + 0.13;
        sac[idx] = 0.96;
        idx++;
      }

      // Đoạn tiếp tuyến chéo hình học chính xác nối vòng k sang vòng k+1
      const dx = cx1 - cx0;
      const dy = cy1 - cy0;
      const len = Math.sqrt(dx * dx + dy * dy);
      const ux = len > 1e-6 ? dx / len : 1;
      const uy = len > 1e-6 ? dy / len : 0;
      const vx = -uy;
      const vy = ux;
      const px0 = cx0 + rTron * (cosA * ux + sinA * vx);
      const py0 = cy0 + rTron * (cosA * uy + sinA * vy);
      const px1 = cx1 - rTron * (cosA * ux + sinA * vx);
      const py1 = cy1 - rTron * (cosA * uy + sinA * vy);

      idx = veDoan(viTri, sac, idx, cTiep, px0, py0, zV, px1, py1, zV, 0.70, 0.82, 0.012, rng);
    }

    // Gờ nổi lớn bao bên trong vành chim Lạc
    idx = veVongXY(viTri, sac, idx, sub[1], 0, 0, caoVomTrong(2.72) + 0.28, 2.72, 0.86, 0.98, 0.02, 0.022, rng);
  }

  // --- 3. VÀNH 18 CHIM LẠC BAY NGƯỢC CHIỀU KIM ĐỒNG HỒ (r = 2.78 .. 3.84) ---
  {
    const soChim = 18;
    const buocGoc = HAI_PI / soChim;
    const rGiua = 3.31;
    const cTongChim = bo[3];
    const baseC = Math.floor(cTongChim / soChim);
    const duC = cTongChim - baseC * soChim;

    for (let k = 0; k < soChim; k++) {
      const cnt = baseC + (k < duC ? 1 : 0);
      const theta0 = k * buocGoc + 0.09; // lệch nhẹ cho cân đối trục đứng

      const phan = phanBo(cnt, [0.72, 0.08, 0.20]); // viền nét sắc, đầu/mắt, phủ cánh & thân
      const boNet = phanBo(phan[0], TY_LE_NET_CHIM);

      // 3a. Các nét viền sắc của chim Lạc
      for (let s = 0; s < NET_CHIM_LAC.length; s++) {
        const d = NET_CHIM_LAC[s];
        idx = veDoanChim(
          viTri, sac, idx, boNet[s],
          theta0, buocGoc, rGiua,
          d[0], d[1], d[2], d[3],
          d[5], d[6], d[7], 0.011, rng
        );
      }

      // 3b. Đầu tròn & chấm mắt sáng nổi
      const cDau = phan[1];
      const cMat = Math.floor(cDau * 0.35);
      const cVienDau = cDau - cMat;
      for (let i = 0; i < cVienDau; i++) {
        const a = ((i + rng()) / cVienDau) * HAI_PI;
        const u = 0.185 + Math.cos(a) * 0.042;
        const v = 0.046 + Math.sin(a) * 0.046;
        const goc = theta0 + u * buocGoc;
        const rad = rGiua + v;
        const p = idx * 3;
        viTri[p] = Math.cos(goc) * rad;
        viTri[p + 1] = Math.sin(goc) * rad;
        viTri[p + 2] = caoVomTrong(rad) + 0.30;
        sac[idx] = 0.94;
        idx++;
      }
      for (let i = 0; i < cMat; i++) {
        const rr = 0.016 * Math.sqrt(rng());
        const a = rng() * HAI_PI;
        const u = 0.195 + Math.cos(a) * rr;
        const v = 0.056 + Math.sin(a) * rr;
        const goc = theta0 + u * buocGoc;
        const rad = rGiua + v;
        const p = idx * 3;
        viTri[p] = Math.cos(goc) * rad;
        viTri[p + 1] = Math.sin(goc) * rad;
        viTri[p + 2] = caoVomTrong(rad) + 0.34;
        sac[idx] = 1.0;
        idx++;
      }

      // 3c. Phủ mỏng cánh ngoài, cánh trong & thân để chim có khối rõ
      const cPhu = phan[2];
      const cC1 = Math.floor(cPhu * 0.38);
      const cC2 = Math.floor(cPhu * 0.38);
      const cThan = cPhu - cC1 - cC2;
      idx = phuTamGiacChim(
        viTri, sac, idx, cC1, theta0, buocGoc, rGiua,
        0.068, 0.045, -0.018, 0.42, -0.125, 0.035, 0.18, 0.46, 0.66, rng
      );
      idx = phuTamGiacChim(
        viTri, sac, idx, cC2, theta0, buocGoc, rGiua,
        0.060, -0.045, -0.028, -0.415, -0.125, -0.035, 0.18, 0.46, 0.66, rng
      );
      idx = phuTamGiacChim(
        viTri, sac, idx, cThan, theta0, buocGoc, rGiua,
        0.13, 0.02, -0.01, 0.05, -0.13, -0.03, 0.21, 0.52, 0.72, rng
      );
    }
  }

  // --- 4. VÀNH RĂNG CƯA NGOÀI, VẠCH LƯỢC & VIỀN TANG TRỐNG NỔI Z (r = 3.88 .. 4.84) ---
  {
    const sub = phanBo(bo[4], [0.14, 0.34, 0.20, 0.14, 0.18]);
    // Gờ nổi ngoài vành chim Lạc
    idx = veVongXY(viTri, sac, idx, sub[0], 0, 0, caoVomTrong(3.88) + 0.28, 3.88, 0.86, 0.98, 0.02, 0.022, rng);

    // 64 răng cưa ngoài
    const soRangNgoai = 64;
    const buocRN = HAI_PI / soRangNgoai;
    const cRN = sub[1];
    const baseRN = Math.floor(cRN / soRangNgoai);
    const duRN = cRN - baseRN * soRangNgoai;
    const rA = 3.94, rB = 4.28;
    const zA = caoVomTrong(rA) + 0.16;
    const zB = caoVomTrong(rB) + 0.24;
    for (let k = 0; k < soRangNgoai; k++) {
      const cnt = baseRN + (k < duRN ? 1 : 0);
      const a0 = k * buocRN;
      const am = a0 + buocRN * 0.5;
      const a1 = (k + 1) * buocRN;
      const c1 = Math.floor(cnt * 0.5);
      const c2 = cnt - c1;
      idx = veDoan(
        viTri, sac, idx, c1,
        Math.cos(a0) * rA, Math.sin(a0) * rA, zA,
        Math.cos(am) * rB, Math.sin(am) * rB, zB,
        0.68, 0.90, 0.013, rng
      );
      idx = veDoan(
        viTri, sac, idx, c2,
        Math.cos(am) * rB, Math.sin(am) * rB, zB,
        Math.cos(a1) * rA, Math.sin(a1) * rA, zA,
        0.90, 0.68, 0.013, rng
      );
    }

    // 128 vạch lược ngắn hướng tâm (đặc trưng viền trống Đông Sơn)
    const soLuoc = 128;
    const buocL = HAI_PI / soLuoc;
    const cL = sub[2];
    const baseL = Math.floor(cL / soLuoc);
    const duL = cL - baseL * soLuoc;
    const zL = caoVomTrong(4.45) + 0.18;
    for (let k = 0; k < soLuoc; k++) {
      const cnt = baseL + (k < duL ? 1 : 0);
      const a = k * buocL;
      const ca = Math.cos(a), sa = Math.sin(a);
      idx = veDoan(viTri, sac, idx, cnt, ca * 4.35, sa * 4.35, zL, ca * 4.54, sa * 4.54, zL, 0.58, 0.78, 0.011, rng);
    }

    // Gờ mép ngoài sáng sắc nét
    idx = veVongXY(viTri, sac, idx, sub[3], 0, 0, 0.18, 4.62, 0.90, 1.0, 0.022, 0.025, rng);

    // Tang trống loe nhẹ ra sau (-Z) tạo chiều sâu vật khối thật mà không che khuất mặt trống
    const cTang = sub[4];
    for (let i = 0; i < cTang; i++) {
      const t = (i + rng()) / cTang; // 0 ở mép mặt, 1 ở sau tang
      const a = rng() * HAI_PI;
      const rad = 4.62 + 0.24 * Math.sin(t * PI * 0.78);
      const z = 0.14 - 0.74 * t;
      const p = idx * 3;
      viTri[p] = Math.cos(a) * rad;
      viTri[p + 1] = Math.sin(a) * rad;
      viTri[p + 2] = z;
      sac[idx] = kep01(0.38 * (1 - t) + 0.10);
      idx++;
    }
  }

  // --- 5. NỀN MẶT ĐỒNG RẤT THƯA ---
  {
    const cNen = bo[5];
    for (let i = 0; i < cNen; i++) {
      const r = 4.58 * Math.sqrt(rng());
      const a = rng() * HAI_PI;
      const p = idx * 3;
      viTri[p] = Math.cos(a) * r;
      viTri[p + 1] = Math.sin(a) * r;
      viTri[p + 2] = caoVomTrong(r) - 0.02 + (rng() - 0.5) * 0.03;
      sac[idx] = 0.08 + rng() * 0.10;
      idx++;
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  return { viTri, sac };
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
// Nhìn nghiêng 3/4, nếp cuộn rõ, nửa trái hữu cơ, nửa phải đường mạch vuông góc.
// ============================================================================
function bienNao(nz) {
  const s = Math.sqrt(Math.max(0, 1 - nz * nz));
  const yTop = 2.32 * s;
  const g = (nz - 0.06) / 0.42;
  const thaiDuong = Math.exp(-g * g);
  const yBot = (-1.38 - 0.58 * thaiDuong + 0.32 * Math.max(0, -nz - 0.32)) * s;
  return { yTop, yBot, s };
}

function xVoNao(z, y) {
  const nz = z / 3.45;
  if (nz <= -0.996 || nz >= 0.996) return -1;
  const { yTop, yBot, s } = bienNao(nz);
  const h = yTop - yBot;
  if (h < 1e-4 || y < yBot || y > yTop) return -1;
  const v = (2 * (y - yBot)) / h - 1;
  const v2 = v * v;
  if (v2 >= 1) return -1;
  const sLat = s * Math.sqrt(Math.max(0, 1 - v2));
  const thonTruoc = 1 - 0.14 * Math.max(0, nz) * Math.max(0, nz);
  return 0.14 + 2.58 * Math.pow(Math.max(0, sLat), 0.78) * thonTruoc;
}

// Trường nếp cuộn vỏ não hữu cơ (giá trị dương = đỉnh nếp cuộn, âm = rãnh sâu)
function truongNepCuon(x, y, z) {
  const wx = x + 0.48 * Math.sin(1.65 * y + 1.25 * z);
  const wy = y + 0.48 * Math.sin(1.55 * z - 1.35 * x);
  const wz = z + 0.48 * Math.sin(1.45 * x + 1.45 * y);
  return (
    0.62 * Math.sin(3.3 * wy + 1.5 * Math.cos(2.2 * wz)) +
    0.55 * Math.cos(3.1 * wz - 1.4 * Math.sin(2.4 * wx)) +
    0.32 * Math.sin(4.2 * wx + 2.8 * wy)
  );
}

export function boNao(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const bo = phanBo(soLuong, [
    0.42, // 0: Bán cầu trái - nếp cuộn hữu cơ
    0.41, // 1: Bán cầu phải - đường mạch vuông góc & chip & via
    0.05, // 2: Khe liên bán cầu & cầu nối thần kinh giữa
    0.08, // 3: Tiểu não (trái hữu cơ, phải mạch ngang)
    0.04, // 4: Thân não
  ]);

  let idx = 0;

  // --- 0. BÁN CẦU TRÁI (x < 0): NẾP CUỘN HỮU CƠ RÕ NÉT ---
  {
    const sub = phanBo(bo[0], [0.58, 0.42]);
    // 0a. Mặt vỏ não có rãnh sâu & đỉnh nếp cuộn nổi khối
    const cVo = sub[0];
    for (let i = 0; i < cVo; i++) {
      let bestX = -1.2, bestY = 0.2, bestZ = 0, bestF = -2;
      // Lấy mẫu thiên vị về đỉnh & gờ nếp cuộn (tối đa 4 lần thử, không treo)
      for (let lan = 0; lan < 4; lan++) {
        const nz = rng() * 1.94 - 0.97;
        const z = nz * 3.45;
        const { yTop, yBot } = bienNao(nz);
        const y = yBot + rng() * (yTop - yBot);
        const xBase = xVoNao(z, y);
        if (xBase < 0) continue;
        const x = -xBase;
        const f = truongNepCuon(x, y, z);
        if (f > bestF) {
          bestF = f;
          bestX = x;
          bestY = y;
          bestZ = z;
          if (f > 0.18) break;
        }
      }
      // Đẩy đỉnh nếp cuộn ra ngoài theo pháp tuyến, rãnh tụt vào trong
      const len = Math.sqrt(bestX * bestX + bestY * bestY + bestZ * bestZ) || 1;
      const day = bestF > 0 ? 0.16 * Math.min(1, bestF) : -0.14 * Math.min(1, -bestF);
      const p = idx * 3;
      viTri[p] = bestX + (bestX / len) * day;
      viTri[p + 1] = bestY + (bestY / len) * day;
      viTri[p + 2] = bestZ + (bestZ / len) * day;
      // Gờ mép nếp cuộn sáng sắc nét hơn đỉnh trơn
      const ganGo = Math.exp(-Math.pow((bestF - 0.42) / 0.28, 2));
      sac[idx] = kep01(0.32 + 0.56 * ganGo + Math.max(0, bestF) * 0.16);
      idx++;
    }

    // 0b. 26 dải nếp cuộn hữu cơ uốn lượn rõ nét ôm dọc thuỳ trán - đỉnh - thái dương - chẩm
    const cDai = sub[1];
    const soDai = 26;
    const bDai = Math.floor(cDai / soDai);
    const dDai = cDai - bDai * soDai;
    for (let k = 0; k < soDai; k++) {
      const cnt = bDai + (k < dDai ? 1 : 0);
      const v0 = -0.82 + (k / (soDai - 1)) * 1.64; // từ dưới lên trên
      const pha = k * 1.37;
      const tanSo = 2.6 + (k % 3) * 0.85;
      const bienDo = 0.14 + (k % 4) * 0.03;

      for (let i = 0; i < cnt; i++) {
        const t = (i + rng()) / cnt;
        const nz = -0.92 + t * 1.84;
        const z = nz * 3.45;
        const { yTop, yBot } = bienNao(nz);
        const h = yTop - yBot;
        const vSong = v0 + bienDo * Math.sin(t * PI * tanSo + pha) + 0.06 * Math.cos(t * PI * 5.2 - pha);
        const vKep = vSong < -0.94 ? -0.94 : vSong > 0.94 ? 0.94 : vSong;
        const y = yBot + (vKep + 1) * 0.5 * h;
        const xBase = xVoNao(z, y);
        const xSurf = xBase > 0 ? -xBase : -0.25;
        // Hai mép sáng tạo ống nếp cuộn hữu cơ nổi khối
        const mep = (i & 1) === 0 ? 1 : -1;
        const zN = z + mep * 0.035;
        const yN = y + mep * 0.035;
        const p = idx * 3;
        viTri[p] = xSurf - 0.11 + (rng() - 0.5) * 0.025;
        viTri[p + 1] = yN + (rng() - 0.5) * 0.02;
        viTri[p + 2] = zN + (rng() - 0.5) * 0.02;
        sac[idx] = kep01(0.68 + 0.28 * Math.abs(Math.sin(t * PI * tanSo + pha)));
        idx++;
      }
    }
  }

  // --- 1. BÁN CẦU PHẢI (x > 0): ĐƯỜNG MẠCH VUÔNG GÓC, CHIP & NÚT VIA ---
  {
    const sub = phanBo(bo[1], [0.66, 0.14, 0.10, 0.10]);

    // 1a. Mạng lưới 54 đường mạch vuông góc (Manhattan 90°) bám sát vỏ bán cầu phải
    const cMach = sub[0];
    const soMach = 54;
    const bM = Math.floor(cMach / soMach);
    const dM = cMach - bM * soMach;
    const buocLuoi = 0.30;

    // Lưu toạ độ đầu nút để đặt chấm hàn (via) sáng
    const viaZ = new Float32Array(soMach * 2);
    const viaY = new Float32Array(soMach * 2);
    let demVia = 0;

    for (let k = 0; k < soMach; k++) {
      const cnt = bM + (k < dM ? 1 : 0);
      // Chọn điểm bắt đầu trên lưới vuông góc nằm gọn trong mặt bên bán cầu phải
      const iz = -9 + ((k * 7) % 19); // -9..+9
      const iy = -5 + ((k * 5 + Math.floor(k / 6)) % 12); // -5..+6
      let z0 = iz * buocLuoi;
      let y0 = iy * buocLuoi;
      const nz0 = Math.max(-0.90, Math.min(0.90, z0 / 3.45));
      z0 = nz0 * 3.45;
      const b0 = bienNao(nz0);
      y0 = Math.max(b0.yBot + 0.18, Math.min(b0.yTop - 0.18, y0));

      // Tạo đường gấp khúc 3 đoạn vuông góc: ngang (Z) -> đứng (Y) -> ngang (Z)
      const huongZ = (k & 1) === 0 ? 1 : -1;
      const huongY = (k % 3) === 0 ? 1 : -1;
      const dZ1 = huongZ * (0.55 + (k % 4) * 0.30);
      const dY1 = huongY * (0.35 + ((k * 3) % 4) * 0.24);
      const dZ2 = huongZ * (0.45 + ((k * 5) % 3) * 0.28);

      const z1 = Math.max(-3.12, Math.min(3.12, z0 + dZ1));
      const b1 = bienNao(z1 / 3.45);
      const y1Min = Math.max(b0.yBot, b1.yBot) + 0.18;
      const y1Max = Math.min(b0.yTop, b1.yTop) - 0.18;
      const y1 = y1Min < y1Max ? Math.max(y1Min, Math.min(y1Max, y0)) : (y1Min + y1Max) * 0.5;
      const y2Raw = Math.max(b1.yBot + 0.18, Math.min(b1.yTop - 0.18, y1 + dY1));
      const z2 = Math.max(-3.12, Math.min(3.12, z1 + dZ2));
      const b2 = bienNao(z2 / 3.45);
      const y2Min = Math.max(b1.yBot, b2.yBot) + 0.18;
      const y2Max = Math.min(b1.yTop, b2.yTop) - 0.18;
      const y2c = y2Min < y2Max ? Math.max(y2Min, Math.min(y2Max, y2Raw)) : (y2Min + y2Max) * 0.5;

      viaZ[demVia] = z0; viaY[demVia] = y1; demVia++;
      viaZ[demVia] = z2; viaY[demVia] = y2c; demVia++;

      const c1 = Math.floor(cnt * 0.36);
      const c2 = Math.floor(cnt * 0.30);
      const c3 = cnt - c1 - c2;
      const sMach = 0.64 + (k % 4) * 0.08;

      // Vẽ 3 đoạn chiếu trực tiếp lên bề mặt xVoNao(z, y)
      const segs = [
        [z0, y1, z1, y1, c1],
        [z1, y1, z1, y2c, c2],
        [z1, y2c, z2, y2c, c3],
      ];
      for (let sg = 0; sg < 3; sg++) {
        const sz0 = segs[sg][0], sy0 = segs[sg][1], sz1 = segs[sg][2], sy1 = segs[sg][3], sc = segs[sg][4];
        for (let i = 0; i < sc; i++) {
          const t = (i + rng()) / sc;
          const z = sz0 + (sz1 - sz0) * t;
          const y = sy0 + (sy1 - sy0) * t;
          const xSurf = xVoNao(z, y);
          const x = (xSurf > 0 ? xSurf : 0.25) + 0.035;
          const p = idx * 3;
          viTri[p] = x + (rng() - 0.5) * 0.012;
          viTri[p + 1] = y + (rng() - 0.5) * 0.012;
          viTri[p + 2] = z + (rng() - 0.5) * 0.012;
          sac[idx] = kep01(sMach + (sg === 1 ? 0.12 : 0));
          idx++;
        }
      }
    }

    // 1b. Các chấm hàn / nút via phát sáng tại đầu cuối & góc gập mạch
    const cVia = sub[1];
    const bV = Math.floor(cVia / demVia);
    const dV = cVia - bV * demVia;
    for (let v = 0; v < demVia; v++) {
      const cv = bV + (v < dV ? 1 : 0);
      const zv = viaZ[v];
      const yv = viaY[v];
      const xv = xVoNao(zv, yv);
      const x = (xv > 0 ? xv : 0.25) + 0.06;
      for (let i = 0; i < cv; i++) {
        const a = ((i + rng()) / cv) * HAI_PI;
        const rr = 0.068;
        const p = idx * 3;
        viTri[p] = x;
        viTri[p + 1] = yv + Math.sin(a) * rr;
        viTri[p + 2] = zv + Math.cos(a) * rr;
        sac[idx] = 0.94 + rng() * 0.06;
        idx++;
      }
    }

    // 1c. 6 khối vi mạch (IC chip) vuông góc nổi trên vỏ bán cầu phải
    const cChip = sub[2];
    const chips = [
      [1.4, 0.75, 0.52, 0.42],
      [0.1, 1.05, 0.58, 0.44],
      [-1.35, 0.72, 0.54, 0.42],
      [0.45, -0.45, 0.56, 0.40],
      [-0.85, -0.35, 0.50, 0.38],
      [-2.15, 0.05, 0.44, 0.36],
    ];
    const bCh = Math.floor(cChip / chips.length);
    const dCh = cChip - bCh * chips.length;
    for (let c = 0; c < chips.length; c++) {
      const cc = bCh + (c < dCh ? 1 : 0);
      const cz = chips[c][0], cy = chips[c][1], hw = chips[c][2] * 0.5, hh = chips[c][3] * 0.5;
      const c1 = Math.floor(cc * 0.25), c2 = Math.floor(cc * 0.25), c3 = Math.floor(cc * 0.25), c4 = cc - c1 - c2 - c3;
      const canh = [
        [cz - hw, cy + hh, cz + hw, cy + hh, c1],
        [cz - hw, cy - hh, cz + hw, cy - hh, c2],
        [cz - hw, cy - hh, cz - hw, cy + hh, c3],
        [cz + hw, cy - hh, cz + hw, cy + hh, c4],
      ];
      for (let e = 0; e < 4; e++) {
        const sz0 = canh[e][0], sy0 = canh[e][1], sz1 = canh[e][2], sy1 = canh[e][3], sc = canh[e][4];
        for (let i = 0; i < sc; i++) {
          const t = (i + rng()) / sc;
          const z = sz0 + (sz1 - sz0) * t;
          const y = sy0 + (sy1 - sy0) * t;
          const xs = xVoNao(z, y);
          const p = idx * 3;
          viTri[p] = (xs > 0 ? xs : 0.3) + 0.08;
          viTri[p + 1] = y;
          viTri[p + 2] = z;
          sac[idx] = 0.96;
          idx++;
        }
      }
    }

    // 1d. Đường lưới đỉnh bán cầu phải (để khi nhìn từ trên xuống không bị thưa)
    const cDinh = sub[3];
    const soRay = 14;
    const bR = Math.floor(cDinh / soRay);
    const dR = cDinh - bR * soRay;
    for (let r = 0; r < soRay; r++) {
      const cr = bR + (r < dR ? 1 : 0);
      const nz = -0.84 + (r / (soRay - 1)) * 1.68;
      const z = nz * 3.45;
      const { yTop, yBot } = bienNao(nz);
      for (let i = 0; i < cr; i++) {
        const t = (i + rng()) / cr;
        const y = yBot + (0.08 + 0.84 * t) * (yTop - yBot);
        const xs = xVoNao(z, y);
        const p = idx * 3;
        viTri[p] = xs > 0 ? xs : 0.25;
        viTri[p + 1] = y;
        viTri[p + 2] = z;
        sac[idx] = 0.24 + 0.20 * (1 - Math.abs(t - 0.5) * 2);
        idx++;
      }
    }
  }

  // --- 2. KHE LIÊN BÁN CẦU & CẦU THỂ CHAI SÁNG GIỮA HAI NỬA ---
  {
    const cKhe = bo[2];
    const cVien = Math.floor(cKhe * 0.7);
    const cCau = cKhe - cVien;
    for (let i = 0; i < cVien; i++) {
      const t = (i + rng()) / cVien;
      const a = t * PI;
      const nz = Math.cos(a) * 0.96;
      const z = nz * 3.45;
      const { yTop } = bienNao(nz);
      const p = idx * 3;
      viTri[p] = (rng() - 0.5) * 0.14;
      viTri[p + 1] = yTop - 0.04;
      viTri[p + 2] = z;
      sac[idx] = 0.86 + rng() * 0.14;
      idx++;
    }
    // Tia nối ngang qua thể chai giữa nửa hữu cơ và nửa số
    const soTia = 12;
    const bT = Math.floor(cCau / soTia);
    const dT = cCau - bT * soTia;
    for (let k = 0; k < soTia; k++) {
      const ck = bT + (k < dT ? 1 : 0);
      const z = -1.7 + (k / (soTia - 1)) * 3.4;
      const y = 0.35 + 0.55 * Math.cos((z / 2.2) * 1.1);
      idx = veDoan(viTri, sac, idx, ck, -0.35, y, z, 0.35, y, z, 0.72, 0.94, 0.02, rng);
    }
  }

  // --- 3. TIỂU NÃO (phía sau dưới, trái gân hữu cơ, phải vạch mạch ngang) ---
  {
    const cTieu = bo[3];
    const cTrai = Math.floor(cTieu * 0.5);
    const cPhai = cTieu - cTrai;
    // Bán tiểu não trái (sọc ngang mềm hữu cơ)
    for (let i = 0; i < cTrai; i++) {
      const u = rng() * PI;
      const v = Math.floor(rng() * 10) / 9; // 10 lá tiểu não rõ nét
      const phi = (v - 0.5) * PI * 0.92;
      const cp = Math.cos(phi);
      const x = -0.10 - Math.sin(u) * cp * 1.48;
      const y = -1.62 + Math.sin(phi) * 0.68 + 0.04 * Math.sin(u * 5);
      const z = -2.18 + Math.cos(u) * cp * 0.95;
      const p = idx * 3;
      viTri[p] = x;
      viTri[p + 1] = y;
      viTri[p + 2] = z;
      sac[idx] = 0.52 + 0.28 * Math.sin(u);
      idx++;
    }
    // Bán tiểu não phải (vạch ngang mạch điện vuông vắn)
    for (let i = 0; i < cPhai; i++) {
      const u = rng() * PI;
      const v = Math.floor(rng() * 8) / 7;
      const phi = (v - 0.5) * PI * 0.90;
      const cp = Math.cos(phi);
      const x = 0.10 + Math.sin(u) * cp * 1.48;
      const y = -1.62 + Math.sin(phi) * 0.68;
      const z = -2.18 + Math.cos(u) * cp * 0.95;
      const p = idx * 3;
      viTri[p] = x;
      viTri[p + 1] = y;
      viTri[p + 2] = z;
      sac[idx] = 0.62 + 0.30 * (Math.abs(Math.sin(u * 3)) > 0.7 ? 1 : 0);
      idx++;
    }
  }

  // --- 4. THÂN NÃO ---
  {
    const cThan = bo[4];
    const soSoe = 14;
    const bS = Math.floor(cThan / soSoe);
    const dS = cThan - bS * soSoe;
    for (let k = 0; k < soSoe; k++) {
      const ck = bS + (k < dS ? 1 : 0);
      const a = (k / soSoe) * HAI_PI;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let i = 0; i < ck; i++) {
        const t = (i + rng()) / ck; // 0 trên -> 1 dưới
        const rad = 0.56 - 0.18 * t;
        const y = -1.25 - 1.75 * t;
        const z = -0.68 - 0.36 * t + sa * rad * 0.85;
        const x = ca * rad;
        const p = idx * 3;
        viTri[p] = x;
        viTri[p + 1] = y;
        viTri[p + 2] = z;
        sac[idx] = kep01((x > 0 ? 0.62 : 0.48) * (1 - t * 0.45));
        idx++;
      }
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  // Góc nhìn nghiêng 3/4 thấy rõ cả hai bán cầu (hữu cơ + mạch) và dáng bộ não
  xoayHe(viTri, soLuong, 0.16, -0.44, 0.03);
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
// Khối cầu 100 nút sáng, cung nối nút cong lên khỏi mặt cầu, các điểm rải trên cung.
// ============================================================================
export function mangLuoi(n, rng = Math.random) {
  const soLuong = Math.max(0, n | 0);
  const viTri = new Float32Array(soLuong * 3);
  const sac = new Float32Array(soLuong);
  if (soLuong === 0) return { viTri, sac };

  const R = 3.55;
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
    // Độ lệch nhẹ để mạng tự nhiên nhưng không bao giờ dính chùm
    let x = rad0 * Math.cos(phi0) + (rng() - 0.5) * 0.08;
    let y = y0 + (rng() - 0.5) * 0.08;
    let z = rad0 * Math.sin(phi0) + (rng() - 0.5) * 0.08;
    const inv = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
    ux[k] = x * inv;
    uy[k] = y * inv;
    uz[k] = z * inv;
    if (k % 7 === 0) laHub[k] = 1; // 15 nút trung tâm nổi bật hơn
  }

  // Xây danh sách cung nối: liên kết gần (2 láng giềng gần nhất mỗi nút) + 46 cung cầu vồng tầm xa
  const cungA = [];
  const cungB = [];
  const daNoi = new Uint8Array(soNut * soNut);

  for (let i = 0; i < soNut; i++) {
    let best1 = -1, best2 = -1;
    let dot1 = -2, dot2 = -2;
    const xi = ux[i], yi = uy[i], zi = uz[i];
    for (let j = 0; j < soNut; j++) {
      if (i === j) continue;
      const d = xi * ux[j] + yi * uy[j] + zi * uz[j];
      if (d > dot1) {
        dot2 = dot1; best2 = best1;
        dot1 = d; best1 = j;
      } else if (d > dot2) {
        dot2 = d; best2 = j;
      }
    }
    const chon = [best1, best2];
    for (let m = 0; m < 2; m++) {
      const j = chon[m];
      if (j < 0) continue;
      const a = i < j ? i : j;
      const b = i < j ? j : i;
      if (!daNoi[a * soNut + b]) {
        daNoi[a * soNut + b] = 1;
        cungA.push(a);
        cungB.push(b);
      }
    }
  }

  // Thêm các cung vươn cao nối các nút trung tâm / tầm xa (tránh đối tâm 180°)
  for (let i = 0; i < soNut; i += 2) {
    const j = (i * 23 + 37) % soNut;
    if (i === j) continue;
    const dot = ux[i] * ux[j] + uy[i] * uy[j] + uz[i] * uz[j];
    if (dot > -0.78 && dot < 0.55) {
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
    0.24, // 0: 100 nút sáng (nhân + vòng lan toả tiếp tuyến mặt cầu)
    0.54, // 1: Các cung cong vươn cao khỏi mặt cầu với điểm rải & xung sáng
    0.22, // 2: Lưới kinh vĩ tuyến trừu tượng & lớp cầu mờ
  ]);

  let idx = 0;

  // --- 0. 100 NÚT SÁNG TRÊN MẶT CẦU ---
  {
    const tyLeNut = new Float32Array(soNut);
    for (let k = 0; k < soNut; k++) tyLeNut[k] = laHub[k] ? 1.8 : 1.0;
    const boNut = phanBo(bo[0], tyLeNut);

    for (let k = 0; k < soNut; k++) {
      const ck = boNut[k];
      const nx = ux[k], ny = uy[k], nz = uz[k];
      const cx = nx * R, cy = ny * R, cz = nz * R;

      // Cơ sở trực chuẩn tiếp tuyến tại nút (e1, e2)
      let ax = Math.abs(ny) < 0.9 ? 0 : 1;
      let ay = Math.abs(ny) < 0.9 ? 1 : 0;
      let az = 0;
      // e1 = normalize(a x n)
      let e1x = ay * nz - az * ny;
      let e1y = az * nx - ax * nz;
      let e1z = ax * ny - ay * nx;
      const inv1 = 1 / (Math.sqrt(e1x * e1x + e1y * e1y + e1z * e1z) || 1);
      e1x *= inv1; e1y *= inv1; e1z *= inv1;
      // e2 = n x e1
      const e2x = ny * e1z - nz * e1y;
      const e2y = nz * e1x - nx * e1z;
      const e2z = nx * e1y - ny * e1x;

      const cNhan = Math.floor(ck * 0.56);
      const cVong = ck - cNhan;
      const rNhan = laHub[k] ? 0.115 : 0.078;
      const rVong = laHub[k] ? 0.21 : 0.135;

      // Nhân sáng đặc
      for (let i = 0; i < cNhan; i++) {
        const u = rng() * 2 - 1;
        const a = rng() * HAI_PI;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const rr = rNhan * Math.pow(rng(), 0.55);
        const p = idx * 3;
        viTri[p] = cx + s * Math.cos(a) * rr;
        viTri[p + 1] = cy + u * rr;
        viTri[p + 2] = cz + s * Math.sin(a) * rr;
        sac[idx] = 0.90 + rng() * 0.10;
        idx++;
      }

      // Vòng tròn sáng ôm sát mặt cầu quanh nút
      for (let i = 0; i < cVong; i++) {
        const a = ((i + rng()) / cVong) * HAI_PI;
        const ca = Math.cos(a) * rVong;
        const sa = Math.sin(a) * rVong;
        const p = idx * 3;
        viTri[p] = cx + e1x * ca + e2x * sa;
        viTri[p + 1] = cy + e1y * ca + e2y * sa;
        viTri[p + 2] = cz + e1z * ca + e2z * sa;
        sac[idx] = laHub[k] ? 0.88 + rng() * 0.12 : 0.70 + rng() * 0.20;
        idx++;
      }
    }
  }

  // --- 1. CÁC CUNG NỐI CONG LÊN KHỎI MẶT CẦU ---
  {
    const soCung = cungA.length;
    const tyLeCung = new Float32Array(soCung);
    for (let e = 0; e < soCung; e++) {
      const a = cungA[e], b = cungB[e];
      const dot = Math.max(-0.98, Math.min(0.999, ux[a] * ux[b] + uy[a] * uy[b] + uz[a] * uz[b]));
      tyLeCung[e] = 0.5 + Math.acos(dot); // cung dài hơn được cấp nhiều điểm hơn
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
      // Độ vồng lên khỏi mặt cầu tỉ lệ theo góc chắn cung (luôn <= 1.25 để R + lift <= 4.80)
      const doVong = Math.min(1.22, 0.26 + 0.98 * Math.sin(omega * 0.5));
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
        viTri[p] = px * rad + (rng() - 0.5) * 0.016;
        viTri[p + 1] = py * rad + (rng() - 0.5) * 0.016;
        viTri[p + 2] = pz * rad + (rng() - 0.5) * 0.016;

        const doXung = Math.exp(-Math.pow((t - xung) / 0.075, 2));
        const sangDau = Math.max(0, 1 - Math.min(t, 1 - t) * 5.5) * 0.24;
        sac[idx] = kep01(0.46 + 0.16 * Math.sin(PI * t) + sangDau + 0.42 * doXung);
        idx++;
      }
    }
  }

  // --- 2. KHỐI CẦU LƯỚI KINH VĨ TUYẾN MẢNH & SƯƠNG CẦU MỜ (KHÔNG BẢN ĐỒ) ---
  {
    const sub = phanBo(bo[2], [0.40, 0.42, 0.18]);
    const rCau = R - 0.04;

    // 11 vĩ tuyến mảnh
    const soVi = 11;
    const bV = Math.floor(sub[0] / soVi);
    const dV = sub[0] - bV * soVi;
    for (let v = 0; v < soVi; v++) {
      const cv = bV + (v < dV ? 1 : 0);
      const lat = ((v + 1) / (soVi + 1) - 0.5) * PI;
      const y = Math.sin(lat) * rCau;
      const rr = Math.cos(lat) * rCau;
      for (let i = 0; i < cv; i++) {
        const a = ((i + rng()) / cv) * HAI_PI;
        const p = idx * 3;
        viTri[p] = Math.cos(a) * rr;
        viTri[p + 1] = y;
        viTri[p + 2] = Math.sin(a) * rr;
        sac[idx] = 0.22 + rng() * 0.12;
        idx++;
      }
    }

    // 16 kinh tuyến mảnh
    const soKinh = 16;
    const bK = Math.floor(sub[1] / soKinh);
    const dK = sub[1] - bK * soKinh;
    for (let k = 0; k < soKinh; k++) {
      const ck = bK + (k < dK ? 1 : 0);
      const lon = (k / soKinh) * HAI_PI;
      const cl = Math.cos(lon), sl = Math.sin(lon);
      for (let i = 0; i < ck; i++) {
        const lat = ((i + rng()) / ck - 0.5) * PI;
        const rr = Math.cos(lat) * rCau;
        const p = idx * 3;
        viTri[p] = cl * rr;
        viTri[p + 1] = Math.sin(lat) * rCau;
        viTri[p + 2] = sl * rr;
        sac[idx] = 0.20 + rng() * 0.12;
        idx++;
      }
    }

    // Điểm vỏ cầu rất thưa tạo khối trong suốt
    const cVo = sub[2];
    for (let i = 0; i < cVo; i++) {
      const u = rng() * 2 - 1;
      const a = rng() * HAI_PI;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      const p = idx * 3;
      viTri[p] = s * Math.cos(a) * rCau;
      viTri[p + 1] = u * rCau;
      viTri[p + 2] = s * Math.sin(a) * rCau;
      sac[idx] = 0.06 + rng() * 0.12;
      idx++;
    }
  }

  lapDayConLai(viTri, sac, idx, soLuong, rng);
  xoayHe(viTri, soLuong, 0.22, 0.18, 0.08);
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
  trongDong,
  phanMem,
  boNao,
  bayAgent,
  phoCho,
  dongHo,
  mangLuoi,
  conDuong,
};
