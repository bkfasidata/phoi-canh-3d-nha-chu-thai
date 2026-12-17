import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* =====================================================================
   NHÀ Ở GIA ĐÌNH CHÚ THÁI – TP VĨNH YÊN · phối cảnh 3D concept nội thất
   Hệ toạ độ (mét): x = theo chiều sâu nhà (trục 1 → 4), z = theo bề ngang
   (trục A → C), y = cao độ (±0.000 = cốt hoàn thiện tầng 1).
   ===================================================================== */

// ---------- Kích thước lấy từ bản vẽ KT01–KT25 ----------
const X1 = 0, X2 = 6.29, X3 = 10.60, X4 = 15.17;     // trục 1-2-3-4 (6290/4310/4570)
const XF = -3.12, XR = 16.77;                         // mép sân trước / tường hậu
const XB = -1.64;                                     // mép ban công – sân chơi
const ZA = 0, ZB = 4.69, ZC = 7.78;                   // trục A-B-C (4690/3090)
const T = 0.22, P = 0.11;                             // tường 220 / 110
const F = [0, 3.9, 7.5, 11.1];                        // ±0.000 +3.900 +7.500 +11.100
const SL = 0.3;                                       // dày sàn (kể cả hoàn thiện)
const WELL = { x: 8.44, z: 1.77, r: 0.95 };           // giếng trời
const STAIR = { x0: 6.45, x1: 10.45, z0: 4.95, z1: 7.67, wW: 0.85, wE: 0.9, zl: 6.97 };
const LIFT = { x0: 7.30, x1: 9.55, z0: 4.69, z1: 6.78 };

// ---------- Renderer / scene ----------
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const SKY_DAY = new THREE.Color(0xd3dde6), SKY_NIGHT = new THREE.Color(0x0e1522);
scene.background = SKY_DAY.clone();
scene.fog = new THREE.Fog(SKY_DAY.clone(), 70, 190);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 500);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.495;

// ---------- Lights ----------
const hemi = new THREE.HemisphereLight(0xeef4ff, 0x8a7f70, 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0da, 2.8);
sun.position.set(-26, 40, 24);
sun.target.position.set(6, 0, 4);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 120 });
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
const PL = []; // đèn trong nhà (để đổi ngày/đêm)
function pointLight(parent, x, y, z, i = 1, dist = 7, color = 0xffd9a8) {
  const l = new THREE.PointLight(color, i, dist, 2);
  l.position.set(x, y, z); l.userData.base = i; parent.add(l); PL.push(l); return l;
}

// ---------- Procedural textures ----------
function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ctex(px, draw) {
  const c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'); draw(g, px);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function planks(seed, rows, hue, sat, lig, grain, gap, vertical) {
  return ctex(1024, (g, s) => {
    const r = rng(seed), h = s / rows;
    if (vertical) { g.translate(s, 0); g.rotate(Math.PI / 2); }
    for (let i = 0; i < rows; i++) {
      let x = -r() * s * 0.4;
      while (x < s) {
        const w = s * (0.38 + r() * 0.32), v = r();
        g.fillStyle = `hsl(${hue + v * 6},${sat + v * 8}%,${lig + (v - 0.5) * 9}%)`;
        g.fillRect(x, i * h, w, h);
        for (let k = 0; k < 18; k++) {
          g.strokeStyle = `rgba(${grain},${0.04 + r() * 0.09})`; g.lineWidth = 0.6 + r() * 1.6;
          const y = i * h + r() * h; g.beginPath(); g.moveTo(x, y);
          g.bezierCurveTo(x + w * .3, y + (r() - .5) * 6, x + w * .6, y + (r() - .5) * 6, x + w, y + (r() - .5) * 4); g.stroke();
        }
        g.fillStyle = gap; g.fillRect(x, i * h, 2, h); x += w;
      }
      g.fillStyle = gap; g.fillRect(0, i * h, s, 2);
    }
  });
}
const texOak = planks(3, 8, 31, 40, 64, '115,78,40', 'rgba(70,45,25,.45)');       // sàn gỗ sồi 150mm
const texWal = planks(7, 10, 24, 34, 31, '40,22,10', 'rgba(25,15,8,.55)', true);  // gỗ óc chó (vân đứng)
const texDeck = planks(9, 9, 26, 30, 38, '40,22,10', 'rgba(20,12,6,.7)');         // sàn gỗ ngoài trời
const texStone = ctex(1024, (g, s) => {                                           // đá ốp màu #2
  const r = rng(11); const rows = 4, h = s / rows;
  for (let i = 0; i < rows; i++) {
    let x = -(i % 2) * s * 0.25;
    while (x < s) {
      const w = s * (0.45 + r() * 0.12), v = r();
      g.fillStyle = `hsl(30,3%,${36 + v * 10}%)`; g.fillRect(x, i * h, w, h);
      for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * .06})`; g.fillRect(x + r() * w, i * h + r() * h, 2 + r() * 3, 2 + r() * 3); }
      g.fillStyle = 'rgba(20,20,20,.8)'; g.fillRect(x, i * h, 4, h); x += w;
    }
    g.fillStyle = 'rgba(20,20,20,.8)'; g.fillRect(0, i * h, s, 4);
  }
});
function tiles(seed, n, base, vari, grout) {
  return ctex(1024, (g, s) => {
    const r = rng(seed), w = s / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = r(); g.fillStyle = `hsl(${base[0]},${base[1]}%,${base[2] + (v - .5) * vari}%)`; g.fillRect(i * w, j * w, w, w);
      for (let k = 0; k < 250; k++) { g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${r() * .05})`; g.fillRect(i * w + r() * w, j * w + r() * w, 3, 3); }
    }
    g.strokeStyle = grout; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w, s); g.stroke(); g.beginPath(); g.moveTo(0, i * w); g.lineTo(s, i * w); g.stroke(); }
  });
}
const texGranite = tiles(5, 2, [30, 4, 47], 6, 'rgba(40,40,40,.5)');   // đá granite sảnh 800x800
const texPave = tiles(6, 2, [35, 5, 68], 6, 'rgba(90,90,90,.5)');      // lát sân
const texCeram = tiles(8, 4, [40, 8, 88], 3, 'rgba(160,150,140,.6)');  // gạch WC 300x600 (xấp xỉ)
const texRoof = tiles(10, 3, [20, 6, 62], 8, 'rgba(80,80,80,.5)');     // gạch lá nem / chống nóng
const tvTex = ctex(512, (g, s) => {
  const gr = g.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, '#26415c'); gr.addColorStop(.55, '#e7a46a'); gr.addColorStop(1, '#1b1d24');
  g.fillStyle = gr; g.fillRect(0, 0, s, s);
  g.fillStyle = '#ffe2b0'; g.beginPath(); g.arc(s * .62, s * .52, s * .07, 0, 7); g.fill();
  g.fillStyle = '#1b2230'; g.beginPath(); g.moveTo(0, s * .7); g.lineTo(s * .2, s * .5); g.lineTo(s * .38, s * .64); g.lineTo(s * .6, s * .45); g.lineTo(s * .82, s * .6); g.lineTo(s, s * .52); g.lineTo(s, s); g.lineTo(0, s); g.fill();
});

// ---------- Materials (bảng màu thống nhất) ----------
const ALLMATS = [];
function mk(color, o = {}, ts = 1.2) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, envMapIntensity: 0.55, ...o });
  m.userData.ts = ts; m.userData.env = m.envMapIntensity; ALLMATS.push(m); return m;
}
const PAL = {
  c1: 0xEEEBE5, // tường sơn màu chỉ định #1 – trắng ngà
  c2: 0x6F6D69, // #2 – đá xám ốp
  c3: 0xD6D0C6, // #3 – be xám (greige)
  c4: 0x2B2B2F, // #4 – than chì
};
const DS = { side: THREE.DoubleSide, shadowSide: THREE.FrontSide };
const mWall = mk(PAL.c1, { roughness: .92, ...DS });
const mWallIn = mk(0xF4F1EB, { roughness: .95, ...DS });
const mGreige = mk(PAL.c3, { roughness: .95, ...DS });
const mStone = mk(0xffffff, { map: texStone, roughness: .8 }, 1.2);
const mChar = mk(PAL.c4, { roughness: .5, metalness: .35 });
const mBlack = mk(0x161618, { roughness: .35, metalness: .4 });
const mOak = mk(0xffffff, { map: texOak, roughness: .6 }, 1.2);
const mWal = mk(0xffffff, { map: texWal, roughness: .5 }, 1.2);
const mDeck = mk(0xffffff, { map: texDeck, roughness: .7 }, 1.2);
const mGranite = mk(0xffffff, { map: texGranite, roughness: .35 }, 1.6);
const mPave = mk(0xffffff, { map: texPave, roughness: .9 }, 1.2);
const mCeram = mk(0xffffff, { map: texCeram, roughness: .3 }, 1.2);
const mRoof = mk(0xffffff, { map: texRoof, roughness: .9 }, 1.2);
const mGlass = mk(0xb7cfd8, { transparent: true, opacity: .22, roughness: .04, metalness: .2, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.2 });
const mGlassD = mk(0x55656c, { transparent: true, opacity: .45, roughness: .04, metalness: .3, side: THREE.DoubleSide, depthWrite: false });
const mQuartz = mk(0xF5F4F1, { roughness: .22 });
const mWhiteGloss = mk(0xF7F7F5, { roughness: .25 });
const mFab = mk(0xCFC6B8, { roughness: 1 });
const mFabD = mk(0x8E867B, { roughness: 1 });
const mLinen = mk(0xEDE8DF, { roughness: 1 });
const mRug = mk(0xBDB5A8, { roughness: 1 });
const mBrass = mk(0xB8935A, { roughness: .3, metalness: .9 });
const mSteel = mk(0xC9CBCD, { roughness: .25, metalness: .9 });
const mLeaf = mk(0x4E6B43, { roughness: .8 });
const mLeaf2 = mk(0x6C8A52, { roughness: .8 });
const mSoil = mk(0x3a2c22, { roughness: 1 });
const mCeil = mk(0xFAF9F6, { roughness: .95 });
const mCeilGlow = mk(0xFAF7F0, { roughness: .95, emissive: 0xffe6c2, emissiveIntensity: .12 });
const mAsph = mk(0x4a4b4e, { roughness: 1 });
const mGrass = mk(0x87957a, { roughness: 1 });
const mTV = mk(0x0b0b0d, { roughness: .15, metalness: .5 });
const mScreen = new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: true });
const mScreenOff = mk(0x0d0f12, { roughness: .08, metalness: .6 });
const LEDS = [];
function ledMat(c = 0xffe1b3) { const m = new THREE.MeshBasicMaterial({ color: c }); m.userData.base = new THREE.Color(c); LEDS.push(m); return m; }
const mLED = ledMat();
const mLEDw = ledMat(0xfff6ea);

// ---------- Geometry helpers ----------
function scaleUV(g, w, h, d, ts) {
  const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / ts, uv.getY(k) * dims[f][1] / ts); }
}
function shadow(m, cast = true) { m.castShadow = cast; m.receiveShadow = true; return m; }
// hộp theo toạ độ biên (kiến trúc)
function B(p, x0, x1, y0, y1, z0, z1, mat, cast = true) {
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  if (w <= 1e-4 || h <= 1e-4 || d <= 1e-4) return null;
  const g = new THREE.BoxGeometry(w, h, d);
  if (mat.map) scaleUV(g, w, h, d, mat.userData.ts || 1.2);
  const m = shadow(new THREE.Mesh(g, mat), cast && !mat.transparent && !mat.isMeshBasicMaterial);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); p.add(m); return m;
}
// hộp theo tâm (nội thất, toạ độ cục bộ)
function bx(p, w, h, d, cx, cy, cz, mat) { return B(p, cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2, cz - d / 2, cz + d / 2, mat); }
function cyl(p, r, h, cx, cy, cz, mat, seg = 28, rTop) {
  const m = shadow(new THREE.Mesh(new THREE.CylinderGeometry(rTop ?? r, r, h, seg), mat), !mat.transparent && !mat.isMeshBasicMaterial);
  m.position.set(cx, cy, cz); p.add(m); return m;
}
function sph(p, r, cx, cy, cz, mat, sy = 1) {
  const m = shadow(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat)); m.scale.y = sy;
  m.position.set(cx, cy, cz); p.add(m); return m;
}
// nhóm có vị trí + hướng (yaw độ: 0 → mặt trước hướng +x, -90 → hướng +z)
function G(p, x, y, z, yaw = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = THREE.MathUtils.degToRad(yaw); p.add(g); return g; }
function scaledMat(mat, ts) { const m = mat.clone(); if (m.map) { m.map = mat.map.clone(); m.map.repeat.set(1 / ts, 1 / ts); m.map.needsUpdate = true; } ALLMATS.push(m); m.userData.env = mat.userData.env; return m; }
// sàn dạng shape có lỗ: pts [[x,z]...], holes: {c:[x,z,r]} | {r:[x0,z0,x1,z1]}
function slab(p, pts, holes, y0, y1, mat) {
  const sh = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], -q[1])));
  for (const h of holes) {
    const path = new THREE.Path();
    if (h.c) path.absarc(h.c[0], -h.c[1], h.c[2], 0, Math.PI * 2, true);
    else { const [a, b, c, d] = h.r; path.moveTo(a, -b); path.lineTo(a, -d); path.lineTo(c, -d); path.lineTo(c, -b); path.lineTo(a, -b); }
    sh.holes.push(path);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 48 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  const m = shadow(new THREE.Mesh(g, mat.map ? scaledMat(mat, mat.userData.ts) : mat)); p.add(m); return m;
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/* tường có lỗ mở. axis 'x': tường chạy dọc x tại z=c ; axis 'z': chạy dọc z tại x=c
   ops: {a,b,y0,y1,t:'void'|'glass'|'door'|'win', n:số đố} */
function wall(p, axis, c, a0, a1, th, y0, y1, mat, ops = []) {
  const box = (a, b, ya, yb, m = mat, tt = th) => axis === 'x' ? B(p, a, b, ya, yb, c - tt / 2, c + tt / 2, m) : B(p, c - tt / 2, c + tt / 2, ya, yb, a, b, m);
  let cur = a0;
  for (const o of [...ops].sort((u, v) => u.a - v.a)) {
    box(cur, o.a, y0, y1);
    if (o.y1 < y1) box(o.a, o.b, o.y1, y1);
    if (o.y0 > y0) box(o.a, o.b, y0, o.y0);
    cur = o.b;
    if (o.t === 'glass' || o.t === 'win') {
      box(o.a, o.b, o.y0, o.y1, mGlass, 0.02);
      const fw = 0.05, n = o.n ?? 2;
      box(o.a, o.a + fw, o.y0, o.y1, mChar, 0.08); box(o.b - fw, o.b, o.y0, o.y1, mChar, 0.08);
      box(o.a, o.b, o.y1 - fw, o.y1, mChar, 0.08); box(o.a, o.b, o.y0, o.y0 + fw, mChar, 0.08);
      for (let i = 1; i < n; i++) { const m = o.a + (o.b - o.a) * i / n; box(m - .025, m + .025, o.y0, o.y1, mChar, 0.07); }
      if (o.tr) box(o.a, o.b, o.tr - .025, o.tr + .025, mChar, 0.07);
    } else if (o.t === 'door') {
      box(o.a + .02, o.b - .02, o.y0, o.y1 - .02, o.m || mOak, 0.045);
      const hx = axis === 'x' ? null : null; // tay nắm
      const hz = o.b - .12;
      box(hz - .01, hz + .01, o.y0 + .95, o.y0 + 1.15, mBlack, 0.09);
    }
  }
  box(cur, a1, y0, y1);
}
const W_ = (p, c, a0, a1, th, y0, y1, mat, ops) => wall(p, 'x', c, a0, a1, th, y0, y1, mat, ops); // dọc x
const Wz = (p, c, a0, a1, th, y0, y1, mat, ops) => wall(p, 'z', c, a0, a1, th, y0, y1, mat, ops); // dọc z

// lam đứng
function fins(p, axis, c, a0, a1, y0, y1, w, gap, depth, mat = mChar) {
  for (let a = a0; a + w <= a1 + 1e-6; a += w + gap) {
    if (axis === 'z') B(p, c - depth / 2, c + depth / 2, y0, y1, a, a + w, mat);
    else B(p, a, a + w, y0, y1, c - depth / 2, c + depth / 2, mat);
  }
}

// ---------- Groups ----------
const SITE = new THREE.Group(), L1 = new THREE.Group(), L2 = new THREE.Group(), L3 = new THREE.Group(), RF = new THREE.Group();
const FU1 = new THREE.Group(), FU2 = new THREE.Group(), FU3 = new THREE.Group(), FU4 = new THREE.Group();
const CE1 = new THREE.Group(), CE2 = new THREE.Group(), CE3 = new THREE.Group();
const CAR = new THREE.Group(), DIM = new THREE.Group();
scene.add(SITE, L1, L2, L3, RF, CAR, DIM);
L1.add(FU1, CE1); L2.add(FU2, CE2); L3.add(FU3, CE3); RF.add(FU4);

/* =====================================================================
   1. KHU ĐẤT
   ===================================================================== */
{
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mGrass); gp.rotation.x = -Math.PI / 2; gp.position.y = -0.53; gp.receiveShadow = true; SITE.add(gp);
  B(SITE, -40, XF - 3.2, -0.56, -0.515, -60, 70, mAsph, false);               // đường
  B(SITE, XF - 3.2, XF, -0.56, -0.5, -60, 70, mPave, false);                 // vỉa hè
  for (let z = -60; z < 70; z += 4) B(SITE, -24.6, -24.2, -0.514, -0.51, z, z + 2, mk(0xe9e6df), false); // vạch kẻ đường
  B(SITE, XF, X1, -0.56, -0.5, ZB, ZC + T / 2, mPave, false);                 // sân để xe -0.500
  B(SITE, X1, X2 + .01, -0.56, -0.5, ZB, ZC, mPave, false);
  // cây vỉa hè
  for (const z of [-9, 22]) { const g = G(SITE, XF - 1.6, -0.5, z); cyl(g, .12, 3, 0, 1.5, 0, mk(0x5b4636)); sph(g, 1.8, 0, 4, 0, mLeaf, .8); sph(g, 1.2, .6, 4.6, .4, mLeaf2, .8); }
}

/* =====================================================================
   2. TẦNG 1 (±0.000)  – KT01, KT06, KT10, KT13
   ===================================================================== */
{
  const p = L1, yT = F[1] - SL;  // tường tầng 1 tới đáy sàn tầng 2 (3.600)
  // --- nền & lát sàn ---
  B(p, X1, X4 + T / 2, -0.5, 0, ZA - T / 2, ZB, mOak);                    // P.khách + ăn + bếp: sàn gỗ
  B(p, X3, X4 + T / 2, -0.5, -0.05 + 0.05, ZB, ZC + T / 2, mOak);          // P.ngủ 1 (-0.050)
  B(p, X2, X3, -0.5, 0, ZB, ZC + T / 2, mGranite);                         // sảnh thang
  B(p, 2.48, X2, -0.5, -0.3, ZB, ZC + T / 2, mGranite);                    // sảnh phụ -0.300
  B(p, XF, X1, -0.5, -0.05, ZA - T / 2, ZB, mDeck);                        // hiên -0.050 sàn gỗ
  B(p, X4 + T / 2, XR, -0.5, -0.15, ZA - T / 2, ZC + T / 2, mCeram);       // khối phụ sau -0.150

  // --- tường bao ---
  W_(p, ZA, X1, XR + T / 2, T, -0.5, yT, mWall);                          // tường trục A
  W_(p, ZC, X1, XR + T / 2, T, -0.5, yT, mWall);                          // tường trục C
  W_(p, ZA, XF, X1, T, -0.5, 2.3, mWall);                                 // tường rào sân trước (A)
  W_(p, ZC, XF, X1, T, -0.5, 2.3, mWall);                                 // tường rào sân trước (C)
  Wz(p, XR, ZA, ZC, T, -0.5, yT, mWall, [{ a: 2.2, b: 3.3, y0: 2.0, y1: 3.0, t: 'win', n: 2 }]); // tường hậu
  // mặt tiền tầng 1 – trục 1: vách kính nhôm hệ 4 cánh + ô thoáng (theo MĐ A-B)
  Wz(p, X1, ZA, ZB, T, -0.5, yT, mWall, [{ a: 0.6, b: 4.17, y0: 0, y1: 2.75, t: 'glass', n: 4, tr: 2.25 }]);
  // tường trục B: P.khách ↔ sảnh phụ (lối vào 2.0m)
  W_(p, ZB, X1, X2, 0.15, -0.5, yT, mWallIn, [{ a: 2.48, b: 4.49, y0: -0.5, y1: 2.6, t: 'void' }]);
  // P.ngủ 1 + bếp
  W_(p, 4.18, 11.63, X4, 0.15, -0.5, yT, mWallIn);
  Wz(p, X3, 3.75, ZC, 0.15, -0.5, yT, mWallIn);
  // trục 4 (hậu tầng 1): cửa kính ra sân sau + cửa WC1.1
  Wz(p, X4, ZA, ZC, T, -0.5, yT, mWall, [
    { a: 1.65, b: 3.55, y0: 0, y1: 2.6, t: 'glass', n: 2 },
    { a: 5.05, b: 5.85, y0: -0.05, y1: 2.15, t: 'door' }]);
  // WC1 / sân sau / WC1.1
  W_(p, 1.35, X4, XR, P, -0.5, yT, mWallIn, [{ a: 15.55, b: 16.3, y0: -0.15, y1: 2.1, t: 'door', m: mWhiteGloss }]);
  W_(p, 4.45, X4, XR, P, -0.5, yT, mWallIn);
  B(p, X4 + .11, XR, yT, F[1], ZA - T / 2, 1.35, mWall); B(p, X4 + .11, XR, yT, F[1], 4.45, ZC + T / 2, mWall); // mái khối phụ
  // --- cổng & hàng rào mặt tiền (cổng inox sơn tĩnh điện) ---
  B(p, XF - .25, XF + .2, -0.5, 2.3, ZA - T / 2, 0.33, mStone);           // trụ đá
  B(p, XF - .25, XF + .2, -0.5, 2.3, 4.17, 4.84, mStone);
  B(p, XF - .25, XF + .2, -0.5, 2.3, 7.45, ZC + T / 2, mStone);
  fins(p, 'z', XF, 0.38, 4.12, -0.05, 1.75, 0.08, 0.1, 0.14);              // hàng rào lam hiên
  B(p, XF - .07, XF + .07, 1.75, 1.85, 0.33, 4.17, mChar);
  for (let i = 0; i < 4; i++) { const a = 4.86 + i * 0.648; fins(p, 'z', XF, a + .02, a + .62, -0.48, 1.75, 0.13, 0.025, 0.06); B(p, XF - .04, XF + .04, -0.48, -0.42, a, a + .64, mChar); B(p, XF - .04, XF + .04, 1.69, 1.77, a, a + .64, mChar); }
  B(p, XF - .07, XF + .07, 1.77, 1.85, 4.84, 7.45, mChar);
  W_(p, ZB, XF + .2, X1, 0.15, -0.5, 1.2, mStone);                        // bồn cây/tường thấp hiên ↔ chỗ để xe
  { const g = G(p, -1.6, 1.2, ZB, 0); for (let i = 0; i < 7; i++) sph(g, .32, -1.2 + i * .45, .18, 0, i % 2 ? mLeaf : mLeaf2, .7); }
  // mái sắt hộp sơn tĩnh điện (+3.100)
  B(p, XF + .1, X1, 3.05, 3.12, ZA, ZC, mGlassD);
  B(p, XF + .05, XF + .15, 2.95, 3.15, ZA, ZC, mChar);
  for (let z = ZA; z <= ZC + .01; z += 0.39) B(p, XF + .05, X1, 3.0, 3.13, z - .03, z + .03, mChar);
  // đèn tường mặt tiền
  for (const z of [0.25, 4.45]) { B(p, X1 - .14, X1 - .11, 1.9, 2.3, z - .07, z + .07, mChar); B(p, X1 - .15, X1 - .145, 1.95, 2.25, z - .05, z + .05, mLED); }

  // --- thang máy (hố PIT -1.400) ---
  liftLevel(p, -0.5, yT, 0);
}

function liftLevel(p, y0, y1, fl) {
  const { x0, x1, z0, z1 } = LIFT, c = (x0 + x1) / 2;
  Wz(p, x0 + .07, z0, z1, .14, y0, y1, mWallIn);
  Wz(p, x1 - .07, z0, z1, .14, y0, y1, mWallIn);
  W_(p, z1 - .07, x0, x1, .14, y0, y1, mWallIn);
  // mặt trước ốp lam gỗ + cửa inox
  const fy = F[fl];
  W_(p, z0 + .07, x0, x1, .14, y0, y1, mOak, [{ a: c - .55, b: c + .55, y0: fy, y1: fy + 2.1, t: 'void' }]);
  B(p, c - .55, c, fy, fy + 2.1, z0 + .05, z0 + .09, mSteel); B(p, c, c + .55, fy, fy + 2.1, z0 + .05, z0 + .09, mSteel);
  B(p, c - .003, c + .003, fy, fy + 2.1, z0 + .04, z0 + .045, mBlack);
  for (let a = x0 + .03; a < x1; a += .09) if (a < c - .6 || a > c + .6) B(p, a, a + .035, Math.max(y0, fy), Math.min(y1, fy + 3.1), z0 - .03, z0, mWal);
  B(p, c + .65, c + .72, fy + 1.1, fy + 1.3, z0 - .02, z0, mBlack);
}

// --- cầu thang bộ (KT30): vế 1 dọc trục 2, chiếu nghỉ phía trục C, vế 2 về phía trục B ---
function stairs(p, fl) {
  const y0 = F[fl], H = F[fl + 1] - F[fl], n = fl === 0 ? 21 : 20, r = H / n;
  const a = Math.floor((n - 1) / 2), b = n - 1 - a;
  const S = STAIR, xW1 = S.x0 + S.wW, xE0 = S.x1 - S.wE;
  const tA = (S.zl - S.z0) / a, tB = (S.zl - S.z0) / b;
  for (let i = 0; i < a; i++) {            // vế 1 đi lên về phía C
    const z0 = S.z0 + i * tA, top = y0 + (i + 1) * r;
    B(p, S.x0, xW1, top - .17, top - .03, z0, z0 + tA + .02, mWallIn); B(p, S.x0, xW1, top - .03, top, z0 - .02, z0 + tA, mOak);
  }
  const yl = y0 + (a + 1) * r;            // chiếu nghỉ
  B(p, S.x0, S.x1, yl - .2, yl - .03, S.zl, S.z1, mWallIn); B(p, S.x0, S.x1, yl - .03, yl, S.zl, S.z1, mOak);
  for (let j = 0; j < b; j++) {           // vế 2 đi lên về phía B
    const z1 = S.zl - j * tB, top = yl + (j + 1) * r;
    B(p, xE0, S.x1, top - .17, top - .03, z1 - tB - .02, z1, mWallIn); B(p, xE0, S.x1, top - .03, top, z1 - tB, z1 + .02, mOak);
  }
  // dầm thang
  const sl = (x, za, zb, ya, yb) => {
    const L = Math.hypot(zb - za, yb - ya), m = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, L), mBlack);
    m.position.set(x, (ya + yb) / 2 + .9, (za + zb) / 2); m.rotation.x = -Math.atan2(yb - ya, zb - za); p.add(m);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(.015, .8, L), mGlass); gl.position.set(x, (ya + yb) / 2 + .45, (za + zb) / 2); gl.rotation.x = m.rotation.x; p.add(gl);
  };
  sl(S.x0 + .03, S.z0, S.zl, y0, yl);
}

/* =====================================================================
   3. TẦNG 2 (+3.900) – KT02, KT07
   ===================================================================== */
{
  const p = L2, y0 = F[1], yT = F[2] - SL;
  // sàn BTCT với lỗ giếng trời + lỗ thang
  slab(p, [[XB, ZA - T / 2], [X4 + T / 2, ZA - T / 2], [X4 + T / 2, ZC + T / 2], [XB, ZC + T / 2]],
    [{ c: [WELL.x, WELL.z, WELL.r] }, { r: [STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1] }], y0 - SL, y0 - .02, mWall);
  slab(p, [[X1, ZA], [X4, ZA], [X4, ZC], [X1, ZC]], [{ c: [WELL.x, WELL.z, WELL.r] }, { r: [STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1] }], y0 - .02, y0, mOak);
  B(p, XB, X1, y0 - .02, y0 - .05 + .03, ZA, ZC, mStone);                // sàn ban công
  B(p, 4.7, X2 - .05, y0, y0 + .01, 5.3, ZC - .11, mCeram);              // WC2
  B(p, 13.6, X4 - .11, y0, y0 + .01, ZA + .11, 3.5, mCeram);             // WC2.1
  B(p, XB - .02, XB + .3, y0 - SL - .12, y0 + .02, ZA - T / 2, ZC + T / 2, mWall); // diềm sàn ban công
  // giếng trời: lan can kính quanh lỗ
  ring(p, WELL.x, y0, WELL.z, WELL.r);
  // tường bao
  W_(p, ZA, XB, X4 + T / 2, T, y0, yT, mWall);
  W_(p, ZC, X1, X4 + T / 2, T, y0, yT, mWall);
  // mặt tiền trục 1: 2 cửa đi nhôm hệ ra ban công
  Wz(p, X1, ZA, ZC, T, y0, yT, mGreige, [
    { a: 1.16, b: 3.30, y0: y0, y1: y0 + 2.6, t: 'glass', n: 2, tr: y0 + 2.15 },
    { a: 4.93, b: 7.10, y0: y0, y1: y0 + 2.6, t: 'glass', n: 2, tr: y0 + 2.15 }]);
  // ban công: lan can kính cường lực 12mm + bồn cây đá
  B(p, XB + .08, XB + .1, y0, y0 + 1.1, 0.95, 5.9, mGlass);
  B(p, XB + .06, XB + .12, y0 + 1.08, y0 + 1.12, 0.95, 5.9, mChar);
  B(p, XB + .02, X1 - .11, y0, y0 + 1.05, 5.9, ZC + T / 2, mStone);
  { const g = G(p, XB + .8, y0 + 1.05, 6.85); for (let i = 0; i < 9; i++) sph(g, .38, (i % 3 - 1) * .45, .2 + (i % 2) * .1, (Math.floor(i / 3) - 1) * .4, i % 2 ? mLeaf : mLeaf2, .75); }
  B(p, XB + .02, XB + .2, y0, y0 + .9, ZA + .11, 0.95, mWall);
  fins(p, 'z', XB + .15, 0.12, 0.9, y0 + .9, yT + .3, 0.07, 0.09, 0.2);
  // hậu trục 4
  Wz(p, X4, ZA, ZC, T, y0, yT, mWall, [{ a: 0.9, b: 1.6, y0: y0 + 1.6, y1: y0 + 2.4, t: 'win', n: 1 }, { a: 5.0, b: 7.0, y0: y0 + .9, y1: y0 + 2.5, t: 'win', n: 2 }]);
  // vách ngăn
  W_(p, 3.53, X1, X2, P, y0, yT, mWallIn);                                         // PN2.3 | PN2.2
  Wz(p, X2, ZA, 3.53, P, y0, yT, mWallIn, [{ a: 2.45, b: 3.35, y0, y1: y0 + 2.2, t: 'door' }]);
  Wz(p, X2, 3.53, ZC, P, y0, yT, mWallIn, [{ a: 3.65, b: 4.55, y0, y1: y0 + 2.2, t: 'door' }]);
  Wz(p, 4.7, 5.3, ZC, P, y0, yT, mWallIn, [{ a: 5.45, b: 6.2, y0, y1: y0 + 2.1, t: 'door', m: mWhiteGloss }]); // WC2
  W_(p, 5.3, 4.7, X2, P, y0, yT, mWallIn);
  Wz(p, X3, ZA, ZC, P, y0, yT, mWallIn, [{ a: 2.6, b: 3.5, y0, y1: y0 + 2.2, t: 'door' }]);
  Wz(p, 13.6, ZA, 3.5, P, y0, yT, mWallIn);                                        // WC2.1
  W_(p, 3.5, 13.6, X4, P, y0, yT, mWallIn, [{ a: 14.0, b: 14.75, y0, y1: y0 + 2.1, t: 'door', m: mWhiteGloss }]);
  liftLevel(p, y0 - SL, yT, 1);
  stairs(L1, 0);
  B(p, STAIR.x0 - .05, STAIR.x0, y0, y0 + 1.0, STAIR.z0, STAIR.z1, mGlass);     // lan can mép lỗ thang
}
function ring(p, x, y, z, r) {
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(r + .02, r + .02, 1.0, 64, 1, true), mGlass); gl.position.set(x, y + .5, z); p.add(gl);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(r + .03, .025, 8, 64), mChar); rail.rotation.x = Math.PI / 2; rail.position.set(x, y + 1.0, z); p.add(rail);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(r, .02, 6, 64), mLED); edge.rotation.x = Math.PI / 2; edge.position.set(x, y - SL - .01, z); p.add(edge);
}

/* =====================================================================
   4. TẦNG 3 (+7.500) – KT03, KT08
   ===================================================================== */
{
  const p = L3, y0 = F[2], yT = F[3] - SL;
  slab(p, [[XB, ZA - T / 2], [X4 + T / 2, ZA - T / 2], [X4 + T / 2, ZC + T / 2], [XB, ZC + T / 2]],
    [{ c: [WELL.x, WELL.z, WELL.r] }, { r: [STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1] }], y0 - SL, y0 - .02, mWall);
  slab(p, [[1.05, ZA], [X4, ZA], [X4, ZC], [1.05, ZC]], [{ c: [WELL.x, WELL.z, WELL.r] }, { r: [STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1] }], y0 - .02, y0, mOak);
  B(p, XB, 1.05, y0 - .02, y0 + .01, ZA, ZC, mDeck);                      // sân chơi: sàn gỗ ngoài trời
  B(p, 14.0, X4 - .11, y0, y0 + .01, ZA + .11, 3.2, mCeram);             // WC3
  B(p, XB - .02, XB + .3, y0 - SL - .1, y0 + 1.0, ZA - T / 2, ZC + T / 2, mWall); // lan can xây sân chơi
  ring(p, WELL.x, y0, WELL.z, WELL.r);
  W_(p, ZA, XB, X4 + T / 2, T, y0, yT, mWall);
  W_(p, ZC, X1, X4 + T / 2, T, y0, yT, mWall);
  W_(p, ZC, XB, X1, T, y0, y0 + 1.0, mWall);
  // lam đứng trang trí đầu hồi (như phối cảnh)
  fins(p, 'z', XB + .25, 0.2, 1.25, y0 + 1.0, yT, 0.07, 0.1, 0.22);
  fins(p, 'z', XB + .25, 6.5, 7.6, y0 + 1.0, yT, 0.07, 0.1, 0.22);
  // phòng thờ
  Wz(p, 1.05, ZA, 3.17, P, y0, yT, mWallIn, [{ a: 1.4, b: 2.9, y0, y1: y0 + 2.5, t: 'glass', n: 3 }]);
  W_(p, 3.17, 1.05, X2, P, y0, yT, mWallIn, [{ a: 3.0, b: 4.7, y0, y1: y0 + 2.5, t: 'void' }]);
  Wz(p, X2, ZA, 3.17, P, y0, yT, mWallIn);
  // khối sân chơi ↔ trong nhà: vách kính
  Wz(p, X2, 3.17, ZC, P, y0, yT, mWallIn, [{ a: 3.35, b: 4.55, y0, y1: y0 + 2.5, t: 'glass', n: 2 }]);
  // WC3, PN3.1
  Wz(p, 14.0, ZA, 3.2, P, y0, yT, mWallIn);
  W_(p, 3.2, 14.0, X4, P, y0, yT, mWallIn, [{ a: 14.2, b: 14.9, y0, y1: y0 + 2.1, t: 'door', m: mWhiteGloss }]);
  W_(p, ZB, 11.6, X4, P, y0, yT, mWallIn);
  Wz(p, X3, ZB - .3, ZC, P, y0, yT, mWallIn);
  B(p, X3, 11.6, y0 + 2.2, yT, ZB - P / 2, ZB + P / 2, mWallIn);
  B(p, X3 + .03, 11.55, y0, y0 + 2.2, ZB - .02, ZB + .02, mOak);
  Wz(p, X4, ZA, ZC, T, y0, yT, mWall, [{ a: 1.0, b: 2.2, y0: y0 + 1.1, y1: y0 + 2.3, t: 'win', n: 2 }, { a: 5.2, b: 6.8, y0: y0 + .9, y1: y0 + 2.5, t: 'win', n: 2 }]);
  liftLevel(p, y0 - SL, yT, 2);
  stairs(L2, 1);
  B(p, STAIR.x0 - .05, STAIR.x0, y0, y0 + 1.0, STAIR.z0, STAIR.z1, mGlass);
}

/* =====================================================================
   5. MÁI BẰNG +11.100 & TUM – KT04, KT21
   ===================================================================== */
{
  const p = RF, y0 = F[3];
  slab(p, [[XB - .15, ZA - T / 2], [X4 + T / 2, ZA - T / 2], [X4 + T / 2, ZC + T / 2], [XB - .15, ZC + T / 2]],
    [{ c: [WELL.x, WELL.z, WELL.r] }, { r: [STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1] }], y0 - SL, y0 - .02, mWall);
  slab(p, [[XB + .1, ZA + .1], [X4, ZA + .1], [X4, ZC - .1], [XB + .1, ZC - .1]], [{ c: [WELL.x, WELL.z, WELL.r] }, { r: [STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1] }], y0 - .02, y0, mRoof);
  // trần gỗ ốp đáy sênô phía trước (như phối cảnh)
  B(p, XB - .15, X1, y0 - SL - .02, y0 - SL, ZA + .1, ZC + .05, mWal);
  // diềm mái + tường chắn mái cao 1000
  B(p, XB - .2, XB + .05, y0 - SL - .05, y0 + 1.0, ZA - T / 2, ZC + T / 2, mWall);
  W_(p, ZA, XB, X4 + T / 2, T, y0, y0 + 1.0, mWall);
  W_(p, ZC, XB, X4 + T / 2, T, y0, y0 + 1.0, mWall);
  Wz(p, X4, ZA, ZC, T, y0, y0 + 1.0, mWall);
  // giếng trời: hộp kính lấy sáng
  B(p, WELL.x - 1.15, WELL.x + 1.15, y0, y0 + .5, WELL.z - 1.15, WELL.z + 1.15, mWall);
  B(p, WELL.x - 1.15, WELL.x + 1.15, y0 + .5, y0 + .52, WELL.z - 1.15, WELL.z + 1.15, mGlass);
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(WELL.r, WELL.r, .52, 48, 1, true), mWallIn); m.position.set(WELL.x, y0 + .2, WELL.z); p.add(m); }
  // tum thang: trục 2-3 / B-C, cao ~3.08m, mái đua 600
  const yT = y0 + 3.08;
  Wz(p, X2, ZB, ZC, T, y0, yT, mWall, [{ a: 5.5, b: 6.4, y0, y1: y0 + 2.2, t: 'glass', n: 1 }]);
  Wz(p, X3, ZB, ZC, T, y0, yT, mWall, [{ a: 5.5, b: 6.4, y0, y1: y0 + 2.2, t: 'glass', n: 1 }]);
  W_(p, ZB, X2, X3, T, y0, yT, mWall, [{ a: 7.5, b: 9.6, y0: y0 + 2.0, y1: y0 + 2.6, t: 'win', n: 3 }]);
  W_(p, ZC, X2, X3, T, y0, yT, mWall);
  B(p, X2 - .6, X3 + .6, yT, yT + .22, ZB - .6, ZC + .12, mWall);
  B(p, X2 - .55, X3 + .55, yT - .01, yT, ZB - .55, ZC + .08, mWal);
  fins(p, 'x', ZB - .25, X2 + .3, X3 - .3, y0 + 2.62, yT, 0.06, 0.1, 0.05);
  liftLevel(p, y0 - SL, y0 + 2.6, 3);
  stairs(L3, 2);
  B(p, X1 + 1, X2 - .5, y0, y0 + .6, 0.4, 1.4, mk(0xdcdad6));          // bồn nước / máy nước nóng NLMT (gợi ý)
  for (let i = 0; i < 4; i++) { const g = G(FU4, 1.5 + i * 3.6, y0, 7.2); cyl(g, .3, .5, 0, .25, 0, mChar); sph(g, .45, 0, .75, 0, mLeaf, .8); }
}

/* =====================================================================
   6. TRẦN THẠCH CAO (giật cấp + hắt LED + đèn âm trần)
   ===================================================================== */
const dlGeo = new THREE.CylinderGeometry(.05, .05, .012, 16);
function downlights(p, x0, x1, z0, z1, nx, nz, y) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const m = new THREE.Mesh(dlGeo, mLEDw); m.position.set(x0 + (x1 - x0) * (i + .5) / nx, y - .006, z0 + (z1 - z0) * (j + .5) / nz); p.add(m);
  }
}
function tray(p, x0, x1, z0, z1, o = {}) {
  const m = o.m ?? .45, yb = o.yb ?? 3.25, yr = o.yr ?? 3.45, t = .05;
  // dải trần thấp (khung bao)
  B(p, x0, x1, yb - t, yb, z0, z0 + m, mCeil, false); B(p, x0, x1, yb - t, yb, z1 - m, z1, mCeil, false);
  B(p, x0, x0 + m, yb - t, yb, z0 + m, z1 - m, mCeil, false); B(p, x1 - m, x1, yb - t, yb, z0 + m, z1 - m, mCeil, false);
  // ô trần giật cấp
  if (o.hole) slab(p, rect(x0 + m, z0 + m, x1 - m, z1 - m), [{ c: o.hole }], yr - t, yr, mCeilGlow);
  else B(p, x0 + m, x1 - m, yr - t, yr, z0 + m, z1 - m, mCeilGlow, false);
  // gờ đứng + khe LED
  const e = .02;
  B(p, x0 + m, x1 - m, yb - t, yr, z0 + m, z0 + m + e, mCeil, false); B(p, x0 + m, x1 - m, yb - t, yr, z1 - m - e, z1 - m, mCeil, false);
  B(p, x0 + m, x0 + m + e, yb - t, yr, z0 + m, z1 - m, mCeil, false); B(p, x1 - m - e, x1 - m, yb - t, yr, z0 + m, z1 - m, mCeil, false);
  const ly = yb + .02;
  B(p, x0 + m, x1 - m, ly, ly + .015, z0 + m + e, z0 + m + e + .01, mLED, false); B(p, x0 + m, x1 - m, ly, ly + .015, z1 - m - e - .01, z1 - m - e, mLED, false);
  B(p, x0 + m + e, x0 + m + e + .01, ly, ly + .015, z0 + m, z1 - m, mLED, false); B(p, x1 - m - e - .01, x1 - m - e, ly, ly + .015, z0 + m, z1 - m, mLED, false);
  // đèn âm trần trên dải
  if (o.dl !== false) {
    const sp = 1.1;
    for (let x = x0 + m / 2 + .5; x < x1 - .3; x += sp) { downlight(p, x, yb - t, z0 + m / 2); downlight(p, x, yb - t, z1 - m / 2); }
  }
}
function downlight(p, x, y, z) { const d = new THREE.Mesh(dlGeo, mLEDw); d.position.set(x, y - .006, z); p.add(d); }
function flatCeil(p, x0, x1, z0, z1, y, nx = 2, nz = 2) { B(p, x0, x1, y - .05, y, z0, z1, mCeil, false); downlights(p, x0 + .3, x1 - .3, z0 + .3, z1 - .3, nx, nz, y - .05); }
{
  const ti = .11;
  tray(CE1, X1 + ti, X2 - .08, ZA + ti, ZB - .08, { m: .5, yb: 3.25, yr: 3.5 });                       // P.khách
  tray(CE1, X2 + .08, X3, ZA + ti, ZB - .08, { m: .45, yb: 3.25, yr: 3.5, hole: [WELL.x, WELL.z, WELL.r], dl: false }); // P.ăn + giếng trời
  { const r = new THREE.Mesh(new THREE.TorusGeometry(WELL.r + .02, .03, 8, 72), mLED); r.rotation.x = Math.PI / 2; r.position.set(WELL.x, 3.44, WELL.z); CE1.add(r); }
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(WELL.r, WELL.r, .15, 48, 1, true), mCeil); m.position.set(WELL.x, 3.52, WELL.z); CE1.add(m); }
  tray(CE1, X3, X4 - ti, ZA + ti, 4.1, { m: .35, yb: 3.15, yr: 3.4 });                                  // bếp
  flatCeil(CE1, X1, X2, ZB + .08, ZC - ti, 3.2, 4, 2);                                                  // sảnh phụ + chỗ đỗ xe
  B(CE1, X1 - .01, X1 + .02, 3.15, 3.6, ZB + .08, ZC - .11, mCeil, false);
  tray(CE1, X3 + .08, X4 - ti, 4.26, ZC - ti, { m: .35, yb: 3.15, yr: 3.38 });                         // P.ngủ 1
  flatCeil(CE1, X4 + ti, XR - ti, ZA + ti, 1.3, 3.0, 1, 1); flatCeil(CE1, X4 + ti, XR - ti, 4.5, ZC - ti, 3.0, 1, 2);
  // tầng 2
  const y2 = F[1];
  tray(CE2, X1 + ti, X2 - .06, ZA + ti, 3.48, { m: .4, yb: y2 + 3.0, yr: y2 + 3.2 });
  tray(CE2, X1 + ti, 4.65, 3.58, ZC - ti, { m: .4, yb: y2 + 3.0, yr: y2 + 3.2 });
  tray(CE2, X3 + .06, X4 - ti, 3.6, ZC - ti, { m: .4, yb: y2 + 3.0, yr: y2 + 3.2 });
  // tầng 3
  const y3 = F[2];
  tray(CE3, 1.1, X2 - .06, ZA + ti, 3.12, { m: .35, yb: y3 + 3.0, yr: y3 + 3.2 });
  tray(CE3, X3 + .06, X4 - ti, ZB + .06, ZC - ti, { m: .35, yb: y3 + 3.0, yr: y3 + 3.2 });
}

/* =====================================================================
   7. NỘI THẤT – hiện đại tối giản: gỗ sồi + óc chó + trắng ngà + be + than chì
   ===================================================================== */
function sofa(p, x, y, z, yaw, len, dep = .95, mat = mFab) {
  const g = G(p, x, y, z, yaw);
  for (const s of [-1, 1]) for (const t of [-1, 1]) bx(g, .05, .1, .05, s * (dep / 2 - .08), .05, t * (len / 2 - .08), mBlack);
  bx(g, dep, .2, len, 0, .2, 0, mat);                                    // khung
  bx(g, dep - .25, .14, len - .2, .09, .37, 0, mat);                     // đệm ngồi
  bx(g, .22, .42, len, -dep / 2 + .11, .51, 0, mat);                     // tựa
  const n = Math.max(1, Math.round((len - .2) / .9));
  for (let i = 0; i < n; i++) { const zz = -len / 2 + .1 + (len - .2) * (i + .5) / n; bx(g, .16, .36, (len - .2) / n - .04, -dep / 2 + .3, .6, zz, mat); }
  bx(g, dep, .22, .1, 0, .41, len / 2 - .05, mat); bx(g, dep, .22, .1, 0, .41, -len / 2 + .05, mat);
  bx(g, .12, .3, .3, -dep / 2 + .42, .55, len / 2 - .35, mFabD); bx(g, .12, .28, .28, -dep / 2 + .42, .55, -len / 2 + .38, mLinen);
  return g;
}
function chair(p, x, y, z, yaw) {
  const g = G(p, x, y, z, yaw);
  for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(g, .015, .45, s * .19, .225, t * .19, mBlack, 8);
  bx(g, .46, .06, .46, 0, .47, 0, mFab); bx(g, .05, .42, .44, -.22, .72, 0, mWal);
  return g;
}
function stool(p, x, y, z) { const g = G(p, x, y, z); cyl(g, .2, .05, 0, .76, 0, mWal); cyl(g, .025, .72, 0, .38, 0, mBlack, 10); cyl(g, .2, .02, 0, .01, 0, mBlack); cyl(g, .16, .015, 0, .3, 0, mBlack, 24); return g; }
function plant(p, x, y, z, s = 1) {
  const g = G(p, x, y, z); cyl(g, .2 * s, .42 * s, 0, .21 * s, 0, mChar, 20, .23 * s);
  cyl(g, .19 * s, .02, 0, .42 * s, 0, mSoil); cyl(g, .02, .7 * s, 0, .75 * s, 0, mk(0x5b4636), 6);
  const r = rng(Math.floor(x * 100 + z * 7));
  for (let i = 0; i < 7; i++) sph(g, (.18 + r() * .12) * s, (r() - .5) * .45 * s, (1.0 + r() * .7) * s, (r() - .5) * .45 * s, r() < .5 ? mLeaf : mLeaf2, .75);
  return g;
}
function pendant(p, x, yTop, z, len = 1.0, col = mBlack) {
  cyl(p, .004, len, x, yTop - len / 2, z, mBlack, 4);
  const s = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col); s.material.side = THREE.DoubleSide; s.position.set(x, yTop - len - .02, z); p.add(s);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(.15, 20), mLED); bulb.rotation.x = Math.PI / 2; bulb.position.set(x, yTop - len - .021, z); p.add(bulb);
}
function bed(p, x, y, z, yaw, w = 1.6, l = 2.0) {
  const g = G(p, x, y, z, yaw);   // đầu giường phía -x
  bx(g, l + .1, .28, w + .1, .02, .14 + .04, 0, mOak); bx(g, l, .2, w, .02, .42, 0, mLinen);
  bx(g, l * .62, .07, w + .06, .28, .55, 0, mFab); bx(g, .12, .07, w + .08, -.04, .555, 0, mFabD);
  for (const s of [-1, 1]) bx(g, .38, .13, w / 2 - .12, -l / 2 + .28, .58, s * (w / 4), mLinen);
  bx(g, .1, 1.1, w + .5, -l / 2 - .05, .55, 0, mWal);                          // đầu giường óc chó
  bx(g, .02, .02, w + .5, -l / 2, 1.1, 0, mLED);
  for (const s of [-1, 1]) { bx(g, .42, .42, .48, -l / 2 + .26, .21, s * (w / 2 + .38), mOak); cyl(g, .08, .32, -l / 2 + .26, .58, s * (w / 2 + .38), mLinen, 16, .1); }
  return g;
}
function wardrobe(p, x0, x1, z0, z1, y, h = 2.5) {
  B(p, x0, x1, y, y + h, z0, z1, mOak);
  const alongZ = (z1 - z0) > (x1 - x0);
  const L = alongZ ? z1 - z0 : x1 - x0, n = Math.max(2, Math.round(L / .5));
  for (let i = 1; i < n; i++) { const a = (alongZ ? z0 : x0) + L * i / n; if (alongZ) B(p, x0 - .005, x1 + .005, y + .05, y + h - .05, a - .004, a + .004, mBlack); else B(p, a - .004, a + .004, y + .05, y + h - .05, z0 - .005, z1 + .005, mBlack); }
}
function tv(p, x, y, z, yaw, w = 1.45, h = .83, on = true) {
  const g = G(p, x, y, z, yaw); bx(g, .045, h, w, 0, 0, 0, mTV);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w - .03, h - .03), on ? mScreen : mScreenOff); s.rotation.y = Math.PI / 2; s.position.x = .024; g.add(s); return g;
}
function toilet(p, x, y, z, yaw) { const g = G(p, x, y, z, yaw); bx(g, .4, .4, .36, .05, .2, 0, mWhiteGloss); cyl(g, .19, .06, .18, .42, 0, mWhiteGloss); bx(g, .16, .38, .38, -.12, .6, 0, mWhiteGloss); return g; }
function vanity(p, x, y, z, yaw, w = .9) {
  const g = G(p, x, y, z, yaw); bx(g, .5, .45, w, 0, .6, 0, mOak); bx(g, .52, .04, w + .02, 0, .845, 0, mQuartz);
  cyl(g, .18, .12, .02, .92, 0, mWhiteGloss); cyl(g, .012, .25, -.2, .98, 0, mBlack, 8);
  bx(g, .02, .8, w * .8, -.25, 1.55, 0, mk(0xdfe7ea, { roughness: .05, metalness: .9 })); bx(g, .01, .78, .02, -.24, 1.55, w * .4, mLED);
  return g;
}
function rug(p, x0, x1, z0, z1, y, m = mRug) { B(p, x0, x1, y, y + .012, z0, z1, m, false); }

// ---- 7.1 Phòng khách ----
{
  const p = FU1;
  rug(p, 1.75, 5.0, 0.95, 3.85, 0, mRug);
  sofa(p, 2.15, 0, 2.3, 0, 2.9);                         // sofa văng hướng về vách TV
  sofa(p, 3.35, 0, .62, -90, 1.5);                      // ghế góc chữ L
  sofa(p, 5.05, 0, 3.75, 125, .9, .85, mFabD);          // armchair
  { const g = G(p, 3.55, 0, 2.35); cyl(g, .5, .04, 0, .38, 0, mOak, 40); cyl(g, .18, .36, 0, .18, 0, mBlack, 24); cyl(g, .32, .04, .55, .3, .75, mWal, 32); cyl(g, .05, .28, .55, .14, .75, mBlack, 12); }
  // vách TV gỗ óc chó (phân chia khách – ăn), mặt sau là quầy bar/tủ rượu
  B(p, 5.88, X2 + .1, 0, 2.7, 0.95, 3.45, mWal);
  B(p, 5.86, 5.89, 0.55, .6, 1.0, 3.4, mLED);
  B(p, 5.45, 5.88, .25, .45, 1.05, 3.35, mOak);         // kệ TV treo
  B(p, 5.46, 5.48, .24, .25, 1.1, 3.3, mLED);
  tv(p, 5.85, 1.35, 2.2, 180, 1.65, .95);               // TV 75"
  plant(p, .45, 0, .45, 1.1); plant(p, .45, 0, 4.3, .9);
  { const g = G(p, 1.75, 0, .35); cyl(g, .15, .03, 0, .015, 0, mBlack); cyl(g, .012, 1.7, 0, .85, 0, mBlack, 8); sph(g, .14, .2, 1.68, .3, mLinen, .8); }
  // rèm voan 2 bên vách kính
  B(p, .12, .16, 0.02, 3.2, .2, .75, mLinen); B(p, .12, .16, 0.02, 3.2, 3.95, 4.5, mLinen);
  B(p, .1, .2, 3.18, 3.22, .15, 4.6, mChar);
  // tranh trên tường A
  B(p, 2.4, 4.0, 1.25, 2.2, .11, .14, mk(0xb9a58c)); B(p, 2.45, 3.95, 1.3, 2.15, .14, .145, mk(0xe9e1d3));
  pointLight(p, 3.2, 3.0, 2.3, 6, 7);
}
// ---- 7.2 Phòng ăn + quầy bar + bếp đảo ----
{
  const p = FU1;
  // bàn ăn 8 chỗ dưới giếng trời
  const tx = 8.47, tz = 1.95;
  B(p, tx - .5, tx + .5, .72, .76, tz - 1.2, tz + 1.2, mOak);
  B(p, tx - .03, tx + .03, 0, .72, tz - .9, tz - .84, mBlack); B(p, tx - .03, tx + .03, 0, .72, tz + .84, tz + .9, mBlack);
  B(p, tx - .3, tx + .3, 0, .03, tz - .95, tz - .8, mBlack); B(p, tx - .3, tx + .3, 0, .03, tz + .8, tz + .95, mBlack);
  for (const zz of [-.9, -.3, .3, .9]) { chair(p, tx - .72, 0, tz + zz, 0); chair(p, tx + .72, 0, tz + zz, 180); }
  B(p, tx - .2, tx + .2, .76, .78, tz - .55, tz - .25, mChar); plant(p, tx, .76, tz + .25, .35);
  // quầy bar sau vách TV: tủ rượu + mặt quầy
  B(p, X2 + .1, X2 + .5, 0, .9, 1.05, 3.35, mWal); B(p, X2 + .08, X2 + .55, .9, .94, 1.0, 3.4, mQuartz);
  for (const yy of [1.35, 1.75, 2.15]) { B(p, X2 + .1, X2 + .35, yy, yy + .03, 1.2, 3.2, mOak); B(p, X2 + .1, X2 + .12, yy - .02, yy, 1.2, 3.2, mLED); for (let i = 0; i < 9; i++) cyl(p, .035, .3, X2 + .22, yy + .18, 1.35 + i * .2, i % 3 ? mk(0x3d1c1e, { roughness: .2 }) : mk(0x2f3a2b, { roughness: .2 }), 10); }
  // bếp chữ I dọc tường A
  const kz0 = ZA + .11, kz1 = .71;
  B(p, 11.24, 13.5, 0, .1, kz0, kz1 - .05, mBlack);
  B(p, 11.24, 13.5, .1, .86, kz0, kz1, mOak);
  for (let x = 11.24 + .6; x < 13.5; x += .6) B(p, x - .003, x + .003, .12, .84, kz1, kz1 + .003, mBlack);
  B(p, 11.22, 13.52, .86, .9, kz0, kz1 + .02, mQuartz);
  B(p, 11.24, 13.5, .9, 1.5, kz0, kz0 + .02, mQuartz);                               // ốp chống bẩn
  B(p, 11.24, 13.5, 1.5, 2.35, kz0, kz0 + .36, mWhiteGloss);                         // tủ trên
  B(p, 11.24, 13.5, 1.48, 1.5, kz0 + .3, kz0 + .36, mLED);
  B(p, 11.55, 12.2, .9, .905, .2, .62, mBlack);                                     // bếp từ
  B(p, 11.6, 12.15, 1.5, 2.35, kz0, .55, mChar);                                    // hút mùi âm tủ
  B(p, 12.85, 13.45, .87, .905, .22, .58, mSteel);                                  // chậu rửa
  { const g = G(p, 13.15, .9, .2); cyl(g, .015, .35, 0, .17, 0, mBlack, 8); bx(g, .25, .02, .02, .12, .34, 0, mBlack); }
  // tủ cao + tủ lạnh side-by-side
  B(p, 13.5, 14.1, 0, 2.6, kz0, .72, mOak);
  B(p, 14.1, X4 - .11, 0, 2.6, kz0, .72, mWhiteGloss);
  B(p, 14.15, X4 - .16, 0.02, 1.86, .72, .76, mSteel);                              // TỦ LẠNH
  B(p, 14.62, 14.64, .05, 1.83, .76, .765, mBlack);
  B(p, 14.55, 14.58, .8, 1.5, .765, .79, mBlack); B(p, 14.68, 14.71, .8, 1.5, .765, .79, mBlack);
  B(p, 14.25, 14.5, 1.15, 1.45, .765, .768, mk(0x1d2228, { roughness: .1 }));
  // ĐẢO BẾP + QUẦY BAR liền khối
  B(p, 11.75, 13.55, 0, .86, 1.71, 2.53, mOak);
  B(p, 11.72, 13.58, .86, .9, 1.69, 2.55, mQuartz);
  B(p, 11.72, 11.76, 0, .86, 1.69, 2.55, mQuartz); B(p, 13.54, 13.58, 0, .86, 1.69, 2.55, mQuartz);   // waterfall
  B(p, 11.9, 13.45, .86, 1.06, 2.5, 2.56, mWal);                                    // tấm chắn quầy
  B(p, 11.75, 13.55, 1.06, 1.1, 2.4, 2.95, mWal);                                   // mặt quầy bar cao 1.1m
  B(p, 11.75, 13.55, 1.04, 1.06, 2.93, 2.95, mLED);
  for (const x of [12.1, 12.65, 13.2]) stool(p, x, 0, 3.25);
  for (const x of [12.05, 12.65, 13.25]) pendant(p, x, 3.2, 2.1, 1.25, mBrass);
  for (const x of [7.85, 9.1]) pendant(p, x, 3.25, 1.95, 1.05, mBlack);
  plant(p, 15.0 - .4, 0, 3.75, .8);
  pointLight(p, 8.47, 2.9, 1.95, 5, 6); pointLight(p, 12.7, 2.8, 1.9, 5, 6);
}
// ---- 7.3 Sảnh phụ, chỗ để xe, P.ngủ 1, WC ----
{
  const p = FU1;
  B(p, 4.75, 6.05, -.3, .55, ZB + .08, ZB + .48, mOak);                              // tủ giày
  B(p, 4.73, 6.07, .55, .58, ZB + .07, ZB + .5, mQuartz);
  B(p, 4.9, 5.9, 1.0, 2.2, ZB + .075, ZB + .09, mk(0xdfe7ea, { roughness: .05, metalness: .9 }));
  plant(p, 6.0, -.3, 7.3, .9);
  B(p, .6, .9, .9, 1.35, ZC - .16, ZC - .11, mWhiteGloss); B(p, .7, .8, 1.25, 1.28, ZC - .165, ZC - .16, mk(0x2ecc71, { emissive: 0x2ecc71, emissiveIntensity: 1 })); // sạc VinFast treo tường
  for (let x = -2.4; x < 2.4; x += .9) B(p, x, x + .5, -.5, -.495, ZB + .35, ZB + .45, mk(0xf3f3f3), false);
  pointLight(p, 1.5, 2.9, 6.2, 4, 7); pointLight(p, 4.4, 2.9, 6.2, 3, 6);
  // P.ngủ 1 (2 giường đơn – theo KT01)
  bed(p, 11.3, 0, ZC - 1.1, 90, 1.1, 1.95);
  bed(p, 13.25, 0, ZC - 1.1, 90, 1.2, 1.95);
  wardrobe(p, X4 - .11 - .6, X4 - .11, 4.3, 6.2, 0);
  tv(p, 12.3, 1.2, 4.27, -90, 1.2, .7, false);
  B(p, 11.2, 13.6, .2, .45, 4.26, 4.6, mWal);
  pointLight(p, 12.8, 2.8, 6.0, 3, 6);
  // WC1, WC1.1
  toilet(p, 16.4, -.15, .55, 180); vanity(p, 16.35, -.15, 6.2, 180, .8); toilet(p, 16.35, -.15, 7.3, 180);
  plant(p, 15.9, -.15, 2.9, 1.2);
}
// ---- 7.4 Tầng 2 ----
{
  const p = FU2, y = F[1];
  bed(p, 3.1, y, 1.1, -90); wardrobe(p, 5.6, X2 - .06, .3, 2.3, y); tv(p, 3.1, y + 1.25, 3.45, 90, 1.2, .7, false); rug(p, 2.0, 4.2, 1.5, 3.3, y);
  bed(p, 2.4, y, 6.7, 90); wardrobe(p, 4.1, 4.64, 5.95, ZC - .12, y); tv(p, 2.4, y + 1.25, 3.62, -90, 1.2, .7, false); rug(p, 1.3, 3.5, 4.3, 5.9, y);
  bed(p, 12.9, y, 6.7, 90); wardrobe(p, X3 + .06, X3 + .66, .2, 2.4, y); tv(p, 12.9, y + 1.25, 4.15, -90, 1.2, .7, false);
  B(p, 11.2, 15.05, y, y + .45, 3.6, 4.1, mWal); rug(p, 11.6, 14.2, 4.5, 6.0, y);
  { const g = G(p, 12.0, y, 1.0); bx(g, .7, .04, 1.5, 0, .75, 0, mOak); bx(g, .05, .75, 1.4, -.3, .375, 0, mBlack); chair(p, 12.75, y, 1.0, 180); }
  toilet(p, 6.0, y, 7.35, 180); vanity(p, 5.95, y, 5.95, 180, .7);
  toilet(p, 14.9, y, 1.9, 180); vanity(p, 14.85, y, .7, 180, .8); B(p, 13.65, 13.67, y, y + 2.0, 2.4, 3.45, mGlass);
  plant(p, 7.0, y, .5, 1); plant(p, 10.0, y, .5, .8);
  B(p, -1.2, -.4, y, y + .4, .6, 1.4, mWal); sofa(p, -.9, y, 3.2, 0, 1.4, .7, mFabD);
  pointLight(p, 3, y + 2.7, 1.8, 3, 6); pointLight(p, 2.4, y + 2.7, 5.6, 3, 6); pointLight(p, 12.8, y + 2.7, 5.2, 3, 6); pointLight(p, 8.4, y + 2.7, 3.6, 2, 6);
}
// ---- 7.5 Tầng 3 ----
{
  const p = FU3, y = F[2];
  // phòng thờ: tủ thờ gỗ óc chó + vách ốp
  B(p, 2.4, 4.9, y, y + .95, ZA + .11, .7, mWal); B(p, 2.35, 4.95, y + .95, y + .99, ZA + .11, .74, mQuartz);
  B(p, 2.7, 4.6, y + 1.3, y + 2.6, ZA + .11, .4, mWal); B(p, 2.75, 4.55, y + 1.3, y + 1.32, .25, .4, mLED);
  for (const x of [3.1, 3.65, 4.2]) cyl(p, .08, .12, x, y + 1.38, .3, mBrass, 16);
  // sân chơi (bán ngoài trời): sofa ngoài trời + cây
  sofa(p, -.6, y, 3.9, 0, 2.6, .85, mFab);
  { const g = G(p, .6, y, 3.9); cyl(g, .45, .04, 0, .4, 0, mWal, 32); cyl(g, .1, .38, 0, .19, 0, mBlack); }
  for (const z of [.6, 6.8, 5.2]) plant(p, -1.1, y, z, 1.2);
  for (let i = 0; i < 6; i++) plant(p, -1.2 + i * .01, y + 1.0, .9 + i * .02 + i * 1.0, .5);
  // bếp phụ
  B(p, 11.0, 13.4, y, y + .86, ZA + .11, .71, mOak); B(p, 10.98, 13.42, y + .86, y + .9, ZA + .11, .73, mQuartz); B(p, 11.0, 13.4, y + 1.5, y + 2.3, ZA + .11, .45, mWhiteGloss);
  B(p, 11.2, 11.8, y + .9, y + .905, .2, .6, mBlack); B(p, 12.6, 13.1, y + .87, y + .905, .22, .58, mSteel);
  { const g = G(p, 12.0, y, 2.1); bx(g, 1.4, .04, .8, 0, .74, 0, mOak); bx(g, .06, .74, .6, -.6, .37, 0, mBlack); bx(g, .06, .74, .6, .6, .37, 0, mBlack); chair(p, 11.7, y, 2.75, 90); chair(p, 12.4, y, 2.75, 90); }
  toilet(p, 14.95, y, 2.6, 180); vanity(p, 14.9, y, 1.0, 180, .8);
  bed(p, 13.0, y, 6.75, 90); wardrobe(p, X4 - .7, X4 - .11, 5.0, 7.6, y); tv(p, 13.0, y + 1.25, ZB + .07, -90, 1.2, .7, false);
  pointLight(p, 3.6, y + 2.7, 1.6, 2.5, 6); pointLight(p, 12.6, y + 2.6, 1.6, 2.5, 6); pointLight(p, 12.9, y + 2.7, 6.2, 3, 6); pointLight(p, 2, y + 3.0, 5, 3, 7);
}

/* =====================================================================
   8. VINFAST VF8 – 4750 x 1934 x 1667, chiều dài cơ sở 2950
   ===================================================================== */
{
  const g = G(CAR, -0.25, -0.5, 6.235, 180);   // đỗ lùi, đầu xe hướng ra cổng
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x24394f, metalness: .6, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.1 });
  paint.userData.env = 1.1; ALLMATS.push(paint);
  const glass = mk(0x0d1217, { roughness: .03, metalness: .7, envMapIntensity: 1.4 });
  const W = 1.934, bev = .06;
  const ext = (pts, depth, mat, bv = bev, seg = 4) => {
    const sh = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1])));
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: seg, curveSegments: 8 });
    geo.translate(0, 0, -depth / 2); const m = shadow(new THREE.Mesh(geo, mat)); g.add(m); return m;
  };
  ext([[-2.315, .25], [-2.315, .78], [-2.22, .96], [-1.5, 1.0], [1.35, .98], [2.05, .9], [2.29, .72], [2.315, .45], [2.25, .25]], W - 2 * bev, paint);
  ext([[-1.22, .96], [-.98, 1.36], [-.55, 1.58], [.5, 1.6], [.98, 1.42], [1.38, .98]], W - .44, glass, .06);
  ext([[-.86, 1.53], [-.5, 1.6], [.5, 1.6], [.86, 1.5], [.5, 1.555], [-.5, 1.555]], W - .5, paint, .04, 2);
  bx(g, .1, .6, .02, -.08, 1.25, W / 2 - .21, paint); bx(g, .1, .6, .02, -.08, 1.25, -W / 2 + .21, paint);   // trụ B
  for (const s of [-1, 1]) { bx(g, 1.6, .025, .03, 0, 1.0, s * (W / 2 - .02), mBlack); bx(g, .8, .02, .02, -.15, .62, s * (W / 2 + .005), mBlack); bx(g, .14, .1, .2, .9, 1.06, s * (W / 2 + .05), paint); }
  for (const s of [-1, 1]) bx(g, 1.9, .03, .03, -.2, 1.64, s * .62, mBlack);   // baga mui
  // đèn LED chữ V đặc trưng + đèn hậu
  bx(g, .02, .035, 1.55, 2.37, .86, 0, mLEDw); bx(g, .02, .03, .2, 2.38, .82, 0, mLEDw);
  bx(g, .03, .28, 1.2, 2.34, .5, 0, mBlack); bx(g, .02, .12, .35, 2.375, .36, 0, mk(0xf2f2f2));
  bx(g, .02, .04, 1.7, -2.37, .88, 0, ledMat(0xff2a2a)); bx(g, .02, .12, .35, -2.375, .55, 0, mk(0xf2f2f2));
  bx(g, .015, .06, .06, -2.38, .7, 0, mSteel);   // logo V
  // bánh 20"
  const tire = mk(0x111111, { roughness: .9 }), rim = mk(0x9a9ea3, { roughness: .25, metalness: .9 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wx = sx * 1.475, wz = sz * (W / 2 - .12);
    const t = cyl(g, .37, .26, wx, .37, wz, tire, 32); t.rotation.x = Math.PI / 2;
    const r = cyl(g, .26, .265, wx, .37, wz, rim, 32); r.rotation.x = Math.PI / 2;
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.05, .44, .02), mChar); sp.position.set(wx, .37, wz + sz * .135); sp.rotation.z = k * Math.PI * 2 / 5; g.add(sp); }
    const arch = new THREE.Mesh(new THREE.RingGeometry(.37, .43, 32, 1, 0, Math.PI), mBlack); arch.position.set(wx, .37, sz * (W / 2 + .003)); if (sz < 0) arch.rotation.y = Math.PI; g.add(arch);
  }
}

/* =====================================================================
   9. NHÃN PHÒNG & KÍCH THƯỚC KỸ THUẬT
   ===================================================================== */
const LBL = [];
const lblLayer = document.getElementById('labels');
function label(x, y, z, text, grp, cls = 'room') {
  const el = document.createElement('div'); el.className = 'lbl ' + cls; el.innerHTML = text; lblLayer.appendChild(el);
  LBL.push({ p: new THREE.Vector3(x, y, z), el, grp });
}
const R = (x, z, t, lv, grp) => label(x, F[lv] + 1.2, z, t, grp ?? [L1, L2, L3, RF][lv]);
R(3.2, 2.0, 'PHÒNG KHÁCH<small>±0.000 · sàn gỗ</small>', 0);
R(8.4, 3.6, 'PHÒNG ĂN + QUẦY BAR<small>±0.000 · giếng trời Ø1.9m</small>', 0);
R(12.6, 3.2, 'BẾP + ĐẢO BẾP<small>±0.000</small>', 0);
R(-.3, 6.2, 'CHỖ ĐỂ XE VF8<small>-0.500</small>', 0);
R(4.2, 6.3, 'SẢNH PHỤ<small>-0.300</small>', 0);
R(-1.6, 2.3, 'HIÊN<small>-0.050</small>', 0);
R(8.4, 7.2, 'THANG BỘ + THANG MÁY<small>hố PIT -1.400</small>', 0);
R(12.8, 5.3, 'PHÒNG NGỦ 1<small>-0.050</small>', 0);
R(16.0, 2.9, 'SÂN SAU', 0); R(16.0, .7, 'WC1', 0); R(16.0, 5.8, 'WC1.1', 0);
R(3.0, 2.5, 'PHÒNG NGỦ 2.3<small>+3.900</small>', 1); R(2.4, 4.6, 'PHÒNG NGỦ 2.2<small>+3.900</small>', 1);
R(12.8, 5.0, 'PHÒNG NGỦ 2.1<small>+3.900</small>', 1); R(5.5, 6.5, 'WC2', 1); R(14.4, 2.0, 'WC2.1', 1);
R(-.9, 4.6, 'BAN CÔNG 2<small>+3.850</small>', 1); R(8.4, 3.4, 'GIẾNG TRỜI', 1);
R(3.6, 2.0, 'PHÒNG THỜ<small>+7.500</small>', 2); R(0, 5.6, 'SÂN CHƠI<small>+7.500</small>', 2);
R(12.2, 1.5, 'BẾP PHỤ', 2); R(14.6, 2.0, 'WC3', 2); R(12.8, 5.4, 'PHÒNG NGỦ 3.1<small>+7.500</small>', 2);
R(8.4, 6.3, 'TUM THANG<small>+11.100</small>', 3);
label(-0.25, 1.9, 6.235, 'VinFast VF8<small>4750×1934×1667</small>', CAR, 'car');

// lưới trục & dây kích thước (đặt ở cao độ 3.7 để đọc trong chế độ mặt bằng)
{
  const yD = 3.72, lm = new THREE.LineBasicMaterial({ color: 0xb0302a }), lmd = new THREE.LineDashedMaterial({ color: 0xc0504a, dashSize: .35, gapSize: .2 });
  const line = (a, b, m = lm) => { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a), new THREE.Vector3(...b)]); const l = new THREE.Line(g, m); l.computeLineDistances(); DIM.add(l); };
  const xs = [X1, X2, X3, X4], zs = [ZA, ZB, ZC], names = ['1', '2', '3', '4'], zn = ['A', 'B', 'C'];
  xs.forEach((x, i) => { line([x, yD, -3.2], [x, yD, ZC + 1.2], lmd); label(x, yD, -3.6, names[i], DIM, 'axis'); });
  zs.forEach((z, i) => { line([XF - 2.6, yD, z], [XR + .8, yD, z], lmd); label(XF - 3.0, yD, z, zn[i], DIM, 'axis'); });
  const chain = (pts, z, off) => {
    line([pts[0], yD, z], [pts[pts.length - 1], yD, z]);
    pts.forEach(x => line([x, yD, z - .15], [x, yD, z + .15]));
    for (let i = 0; i < pts.length - 1; i++) label((pts[i] + pts[i + 1]) / 2, yD, z + off, Math.round((pts[i + 1] - pts[i]) * 1000), DIM, 'dim');
  };
  chain([XF, X1, X2, X3, X4, XR], -1.3, -.35);
  chain([X1, X4], -2.3, -.35);
  const chainZ = (pts, x, off) => {
    line([x, yD, pts[0]], [x, yD, pts[pts.length - 1]]);
    pts.forEach(z => line([x - .15, yD, z], [x + .15, yD, z]));
    for (let i = 0; i < pts.length - 1; i++) label(x + off, yD, (pts[i] + pts[i + 1]) / 2, Math.round((pts[i + 1] - pts[i]) * 1000), DIM, 'dim');
  };
  chainZ([ZA, ZB, ZC], XF - 1.4, -.45); chainZ([ZA, ZC], XF - 2.2, -.45);
  // cao độ tầng
  const xv = XR + 1.2, zv = ZC + 1.0;
  line([xv, -0.5, zv], [xv, F[3] + 3.3, zv]);
  [-0.5, 0, F[1], F[2], F[3], F[3] + 3.3].forEach(y => line([xv - .2, y, zv], [xv + .2, y, zv]));
  [['±0.000', 0], ['+3.900', F[1]], ['+7.500', F[2]], ['+11.100', F[3]], ['-0.500', -.5]].forEach(([t, y]) => label(xv + .9, y, zv, t, DIM, 'lvl'));
  [[3900, 0, F[1]], [3600, F[1], F[2]], [3600, F[2], F[3]]].forEach(([t, a, b]) => label(xv - .7, (a + b) / 2, zv, t, DIM, 'dim'));
}

/* =====================================================================
   10. ĐIỀU KHIỂN, GÓC NHÌN, NGÀY/ĐÊM
   ===================================================================== */
const flags = { f2: true, f3: true, rf: true, ceil: true, car: true, lbl: false, dim: false, furn: true, night: false };
function applyVis() {
  L2.visible = flags.f2; L3.visible = flags.f3 && flags.f2; RF.visible = flags.rf && flags.f3 && flags.f2;
  CE1.visible = flags.ceil; CE2.visible = flags.ceil; CE3.visible = flags.ceil;
  FU1.visible = FU2.visible = FU3.visible = FU4.visible = flags.furn;
  CAR.visible = flags.car; DIM.visible = flags.dim;
  document.querySelectorAll('[data-f]').forEach(c => { c.checked = !!flags[c.dataset.f]; });
}
function visibleDeep(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

const VIEWS = {
  ext: { pos: [-19.5, 8, 18], tgt: [2, 5.2, 3.6], f: { f2: 1, f3: 1, rf: 1, ceil: 1 } },
  front: { pos: [-33, 6, 3.9], tgt: [0, 5.6, 3.9], f: { f2: 1, f3: 1, rf: 1, ceil: 1 } },
  rear: { pos: [32, 9, -9], tgt: [8, 5, 3.9], f: { f2: 1, f3: 1, rf: 1, ceil: 1 } },
  doll: { pos: [-3.5, 17, 17.5], tgt: [7.0, 0, 3.4], f: { f2: 0, f3: 0, rf: 0, ceil: 0 }, clip: 2.45 },
  doll2: { pos: [-3.5, 21, 17.5], tgt: [7.0, 3.9, 3.4], f: { f2: 1, f3: 0, rf: 0, ceil: 0 }, clip: F[1] + 2.45 },
  plan: { pos: [5.2, 40, 4.4], tgt: [5.2, 0, 3.9], f: { f2: 0, f3: 0, rf: 0, ceil: 0, dim: 1, lbl: 1 }, clip: 1.5 },
  living: { pos: [5.3, 1.6, 4.1], tgt: [1.0, 1.1, 1.6], f: { f2: 1, f3: 1, rf: 1, ceil: 1 }, walk: 1 },
  tvv: { pos: [1.2, 1.55, 3.9], tgt: [5.9, 1.4, 1.8], f: { f2: 1, f3: 1, rf: 1, ceil: 1 }, walk: 1 },
  kitchen: { pos: [7.0, 1.65, 4.3], tgt: [13.2, 1.0, 1.3], f: { f2: 1, f3: 1, rf: 1, ceil: 1 }, walk: 1 },
  bar: { pos: [13.9, 1.6, 4.0], tgt: [7.6, 1.3, 1.6], f: { f2: 1, f3: 1, rf: 1, ceil: 1 }, walk: 1 },
  garage: { pos: [5.5, 1.6, 5.25], tgt: [-1.0, .6, 6.5], f: { f2: 1, f3: 1, rf: 1, ceil: 1 }, walk: 1 },
  well: { pos: [8.3, 1.2, 3.4], tgt: [8.44, 9, 1.77], f: { f2: 1, f3: 1, rf: 1, ceil: 1 }, walk: 1 },
};
let walk = false, tween = null;
const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 99);
function go(name, instant) {
  const v = VIEWS[name]; if (!v) return;
  Object.assign(flags, { f2: 1, f3: 1, rf: 1, ceil: 1, dim: 0, lbl: 0 }, v.f);
  for (const k in flags) flags[k] = !!flags[k];
  if (name === 'plan') flags.lbl = true;
  applyVis();
  walk = !!v.walk;
  controls.minDistance = walk ? 0.01 : 2; controls.maxDistance = walk ? 4 : 140;
  controls.maxPolarAngle = walk ? Math.PI * .98 : Math.PI * .495;
  const toP = new THREE.Vector3(...v.pos), toT = new THREE.Vector3(...v.tgt);
  if (walk) { const dir = toT.clone().sub(toP).normalize(); toT.copy(toP).addScaledVector(dir, .12); }
  controls.enableZoom = !walk;
  flags.cut = v.clip !== undefined; cutPlane.constant = v.clip ?? 99; renderer.clippingPlanes = flags.cut ? [cutPlane] : [];
  camera.fov = walk ? 62 : (name === 'front' ? 30 : 40); camera.updateProjectionMatrix();
  if (instant) { camera.position.copy(toP); controls.target.copy(toT); controls.update(); }
  else tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: toP, t1: toT };
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === name));
  document.getElementById('walkhint').style.display = walk ? 'block' : 'none';
}
function setNight(n) {
  flags.night = n;
  scene.background.copy(n ? SKY_NIGHT : SKY_DAY); scene.fog.color.copy(scene.background);
  sun.intensity = n ? 0.12 : 2.8; sun.color.set(n ? 0x8aa0ff : 0xfff0da);
  hemi.intensity = n ? 0.08 : 0.9;
  ALLMATS.forEach(m => { m.envMapIntensity = (m.userData.env ?? .55) * (n ? .12 : 1); });
  PL.forEach(l => { l.intensity = l.userData.base * (n ? 3.2 : 1.0); });
  LEDS.forEach(m => m.color.copy(m.userData.base).multiplyScalar(n ? 2.2 : 1));
  mCeilGlow.emissiveIntensity = n ? .45 : .12;
  renderer.toneMappingExposure = n ? 1.25 : 1.0;
}

// UI wiring
document.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
document.querySelectorAll('[data-f]').forEach(c => c.addEventListener('change', () => { flags[c.dataset.f] = c.checked; if (c.dataset.f === 'night') setNight(c.checked);
  if (c.dataset.f === 'cut') { if (cutPlane.constant > 50) cutPlane.constant = 2.45; renderer.clippingPlanes = c.checked ? [cutPlane] : []; }
  applyVis(); }));
document.getElementById('toggle').addEventListener('click', () => document.getElementById('panel').classList.toggle('min'));
const keys = {};
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

const tmp = new THREE.Vector3(), clock = new THREE.Clock();
function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const L of LBL) {
    const show = (flags.lbl || L.grp === DIM) && visibleDeep(L.grp) && (L.grp !== CAR || flags.lbl);
    if (!show) { L.el.style.display = 'none'; continue; }
    tmp.copy(L.p).project(camera);
    if (tmp.z > 1 || tmp.z < -1) { L.el.style.display = 'none'; continue; }
    const d = camera.position.distanceTo(L.p);
    if (walk && d > 9) { L.el.style.display = 'none'; continue; }
    L.el.style.display = 'block';
    L.el.style.transform = `translate(-50%,-50%) translate(${(tmp.x * .5 + .5) * w}px,${(-tmp.y * .5 + .5) * h}px)`;
  }
}
function tick() {
  const dt = Math.min(clock.getDelta(), .05);
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / 1.1); const k = tween.t < .5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2;
    camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k);
    if (tween.t >= 1) tween = null;
  }
  if (walk && !tween) {
    const f = new THREE.Vector3().subVectors(controls.target, camera.position); f.y = 0; f.normalize();
    const r = new THREE.Vector3(-f.z, 0, f.x), mv = new THREE.Vector3(), s = 2.2 * dt;
    if (keys['w'] || keys['arrowup']) mv.add(f); if (keys['s'] || keys['arrowdown']) mv.sub(f);
    if (keys['d'] || keys['arrowright']) mv.add(r); if (keys['a'] || keys['arrowleft']) mv.sub(r);
    if (keys['e']) mv.y += 1; if (keys['q']) mv.y -= 1;
    if (mv.lengthSq()) { mv.normalize().multiplyScalar(s); camera.position.add(mv); controls.target.add(mv); }
  }
  controls.update();
  renderer.render(scene, camera);
  updateLabels();
  requestAnimationFrame(tick);
}
go(new URLSearchParams(location.search).get('v') || 'ext', true);
if (new URLSearchParams(location.search).get('night')) setNight(true), applyVis();
tick();
window.__three = { scene, camera, controls, go, setNight, flags, applyVis };
