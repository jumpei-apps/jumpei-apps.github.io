// 6 本のアプリの「おもちゃ」。アイコンの絵をそのまま立体にする。上の大きい絵と下の一覧で同じ物を使う
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .35, clearcoatRoughness: .35, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, r, m, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 5, r), m, x, y, z);
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 36, 24), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
const slab = (shape, depth, bevel, m) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return mesh(g, m);
};
// 角の丸い多角形
const rounded = (pts, r) => {
  const s = new THREE.Shape(), n = pts.length, v = pts.map(p => new THREE.Vector2(...p));
  v.forEach((p, i) => {
    const a = p.clone().add(v[(i + n - 1) % n].clone().sub(p).setLength(r)), b = p.clone().add(v[(i + 1) % n].clone().sub(p).setLength(r));
    i ? s.lineTo(a.x, a.y) : s.moveTo(a.x, a.y);
    s.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  s.closePath();
  return s;
};

// どれも高さ約 2・足元が y=0
const make = {
  mate() {
    const g = new THREE.Group(), navy = mat('#2b3250'), cream = mat('#fff1e4'), s = new THREE.Shape();
    s.moveTo(-.72, .1); s.quadraticCurveTo(-.8, .1, -.8, .24); s.lineTo(-.76, 1.05); s.absarc(0, 1.05, .76, Math.PI, 0, true); s.lineTo(.8, .24); s.quadraticCurveTo(.8, .1, .72, .1); s.closePath();
    g.add(slab(s, .5, .14, navy));
    const face = new THREE.Group(); face.position.z = .4; g.add(face);
    const white = mat('#ffffff'), dark = mat('#12141f', { roughness: .15 }), glow = new THREE.MeshBasicMaterial({ color: '#fff' });
    for (const x of [-.29, .29]) {
      face.add(ball(.2, white, x, 1.02, 0, 1, 1.24, .35), ball(.125, dark, x + (x < 0 ? .03 : -.03), .99, .06, 1, 1.2, .35), ball(.045, glow, x + .05, 1.07, .1, 1, 1, .4));
      face.add(ball(.13, mat('#e88f9b'), x * 1.75, .69, 0, 1, .5, .2));
    }
    const mouth = ball(.115, mat('#a3263c'), 0, .55, .01, 1, .95, .3); face.add(mouth);
    const band = mesh(new THREE.TorusGeometry(.98, .085, 20, 60, Math.PI), cream, 0, 1.05, 0); g.add(band);
    for (const x of [-1, 1]) g.add(box(.3, .66, .52, .14, cream, x * .98, .96, 0));
    g.userData.tick = t => { mouth.scale.y = .55 + .5 * Math.abs(Math.sin(t * 5)) * (Math.sin(t * .9) > 0 ? 1 : .15); };
    return g;
  },
  replay() {
    const g = new THREE.Group(), tri = rounded([[-.62, .06], [.98, .98], [-.62, 1.9]], .26), parts = [];
    [['#0d4f42', -.86, -.52], ['#1c9b7c', -.43, -.26], ['#3df2b4', .02, .06]].forEach(([c, x, z]) => { const m = slab(tri, .2, .1, mat(c)); m.position.set(x, 0, z); m.userData.x = x; parts.push(m); g.add(m); });
    g.userData.tick = t => parts.forEach((m, i) => { m.position.x = m.userData.x + Math.sin(t * 1.8 + i * .55) * .13; });
    return g;
  },
  wave() {
    const g = new THREE.Group(), pts = [[-1.12, 1.72], [-.94, 1.5], [-.74, .62], [-.52, .2], [-.28, .62], [-.1, 1.16], [0, 1.25], [.1, 1.16], [.28, .62], [.52, .2], [.74, .62], [.94, 1.5], [1.12, 1.72]].map(p => new THREE.Vector3(p[0], p[1], 0));
    const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(curve, 160, .19, 24), col = [], c = new THREE.Color(), stops = ['#c5ff3d', '#8df79a', '#74f2d8', '#b8a6e6', '#ff4fd2'].map(x => new THREE.Color(x));
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = Math.min(.999, Math.max(0, (p.getX(i) + 1.25) / 2.5)) * 4, k = Math.floor(u); c.copy(stops[k]).lerp(stops[k + 1], u - k); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.add(mesh(geo, mat('#ffffff', { vertexColors: true })), ball(.25, mat(stops[0]), -1.12, 1.72, 0), ball(.25, mat(stops[4]), 1.12, 1.72, 0));
    const bars = [[-1.42, '#c5ff3d'], [-1.7, '#c5ff3d'], [1.42, '#ff4fd2'], [1.7, '#ff4fd2']].map(([x, k], i) => { const b = box(.15, 1, .15, .07, mat(k), x, .4, 0); b.userData.i = i; g.add(b); return b; });
    g.userData.tick = t => bars.forEach(b => { const h = .45 + .3 * Math.sin(t * 4 + b.userData.i * 1.4); b.scale.y = h; b.position.y = h / 2 + .02; });
    g.userData.tick(0);
    return g;
  },
  chore() {
    const g = new THREE.Group();
    const y = box(1.15, 1.6, .1, .05, mat('#ffc83d'), -.42, .92, -.24); y.rotation.z = .2;
    const w = box(1.15, 1.6, .1, .05, mat('#ff7a59'), .36, .9, -.06); w.rotation.z = -.16;
    const ham = new THREE.Group(), steel = mat('#c9d0d8', { metalness: .85, roughness: .24 });
    const grip = mesh(new THREE.CapsuleGeometry(.12, .85, 8, 24), mat('#20242b', { roughness: .7 }), 0, -.42, 0);
    const neck = mesh(new THREE.CylinderGeometry(.075, .085, .6, 24), steel, 0, .28, 0);
    const head = box(.46, .32, .32, .07, steel, 0, .62, 0);
    const nose = mesh(new THREE.CylinderGeometry(.2, .2, .22, 32), steel, -.38, .62, 0); nose.rotation.z = Math.PI / 2;
    const claw = new THREE.Shape(); claw.moveTo(.18, .77); claw.quadraticCurveTo(.62, .76, .8, .38); claw.quadraticCurveTo(.55, .56, .18, .5); claw.closePath();
    ham.add(grip, neck, head, nose, slab(claw, .16, .035, steel));
    ham.position.set(-.1, 1, .3); ham.rotation.z = .62; g.add(y, w, ham);
    g.userData.tick = t => { const k = t % 2.6; ham.rotation.z = .62 + (k < .5 ? -Math.sin(k / .5 * Math.PI) * .5 : 0); };
    return g;
  },
  night() {
    const g = new THREE.Group();
    const moon = new THREE.Shape(), R = 1, r = .82, cx = .42, cy = .34, d = Math.hypot(cx, cy), a = (d * d + R * R - r * r) / (2 * d), base = Math.atan2(cy, cx), half = Math.acos(a / R), ia = Math.acos((d - a) / r);
    moon.absarc(0, 0, R, base + half, base - half + Math.PI * 2, false);
    moon.absarc(cx, cy, r, base + Math.PI + ia, base + Math.PI - ia, true);
    const m = slab(moon, .3, .06, mat('#ffdf94')); m.position.set(0, 1.08, 0);
    const home = new THREE.Group(), teal = mat('#36b8a8'), orange = mat('#f79a52'), cream = mat('#fff3d2', { emissive: '#ffd98a', emissiveIntensity: .35 }), navy = mat('#27306e');
    home.add(box(.36, .56, .5, .04, teal, -.17, .3, 0), box(.36, .56, .5, .04, orange, .17, .3, 0));
    const left = rounded([[-.5, 0], [-.031, 0], [-.031, .44]], .02), right = rounded([[.031, 0], [.5, 0], [.031, .44]], .02);
    for (const [sh, k] of [[left, teal], [right, orange]]) { const o = slab(sh, .5, .03, k); o.position.y = .56; home.add(o); }
    home.add(box(.27, .27, .06, .03, cream, 0, .34, .26), box(.03, .27, .03, .01, navy, 0, .34, .295), box(.27, .03, .03, .01, navy, 0, .34, .295));
    home.position.set(.36, 1, .02); g.add(m, home);
    g.userData.tick = t => { home.position.y = 1 + Math.sin(t * 1.5) * .07; };
    return g;
  },
  calc() {
    const g = new THREE.Group(), green = mat('#12a583'), white = mat('#ffffff'), pale = mat('#c9f2e4'), dark = mat('#14181c', { roughness: .2 }), red = mat('#ff4438');
    g.add(box(1.6, 1.96, .42, .18, green, 0, .99, 0), box(1.3, .52, .1, .05, dark, 0, 1.58, .2));
    const c = document.createElement('canvas'); c.width = 520; c.height = 200;
    const x = c.getContext('2d'); x.fillStyle = '#3df2b4'; x.font = '700 150px "Instrument Sans", system-ui, sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText('42', 490, 108);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    g.add(mesh(new THREE.PlaneGeometry(1.2, .46), new THREE.MeshBasicMaterial({ map: tex, transparent: true }), 0, 1.58, .256));
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) g.add(box(.36, .28, .2, .08, j === 0 ? pale : white, -.46 + i * .46, 1.08 - j * .36, .21));
    const mic = box(.36, 1, .22, .1, red, .46, .72, .21); g.add(mic);
    g.add(mesh(new THREE.CapsuleGeometry(.055, .1, 6, 16), white, .46, .78, .33), box(.03, .12, .03, .01, white, .46, .61, .33), box(.13, .03, .03, .01, white, .46, .55, .33));
    g.userData.tick = t => { mic.position.z = .21 - .05 * Math.max(0, Math.sin(t * 2.2)); };
    return g;
  },
};

const stage = (renderer, size) => {
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const sun = new THREE.DirectionalLight('#ffffff', 2.1); sun.position.set(-3.5, 8, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(size, size); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 24 });
  const floor = mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .15 })); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
  scene.add(sun, floor);
  return scene;
};

const hero = document.getElementById('hero'), list = [...document.querySelectorAll('.app')];
const frames = [];
let begin; // 最初の 1 コマは、先に出ている止まった絵と同じ姿にする
try {
  // ── 上の大きい絵: 6 つが床に立っている。触ると跳ねて 1 回転する
  const r = new THREE.WebGLRenderer({ canvas: hero, antialias: true, alpha: true }), scene = stage(r, 2048), cam = new THREE.PerspectiveCamera(24, 1, .1, 60);
  // [x, 奥行き, 大きさ, 向き]
  const wide = { wave: [-.95, -1.5, 1.5, .06], night: [2.35, -1.7, 1.42, -.12], mate: [-3.55, .1, 1.12, .3], replay: [-.75, 1.1, .62, .12], chore: [4.15, .3, .98, -.3], calc: [1.55, .9, .64, -.2] };
  const tall = { wave: [-.72, -2.6, 1.3, .06], night: [1.7, -2.4, 1.12, -.2], mate: [-1.5, .1, .98, .25], replay: [.5, 1.3, .56, .1], chore: [1.75, .3, .78, -.3], calc: [-.25, 2.5, .44, .1] };
  const toys = Object.keys(wide).map(k => { const g = new THREE.Group(), o = make[k](); g.add(o); scene.add(g); return { k, g, o, jump: -1, base: 0 }; });
  let lay;
  const size = () => {
    // 上の帯の裏まで描いて、跳ねた時に切れないようにする
    const w = hero.clientWidth, full = hero.clientHeight, lift = -parseFloat(getComputedStyle(hero.parentElement).marginTop), h = full - lift; lay = w / h > 1.25 ? wide : tall;
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, full, false); cam.aspect = w / h; cam.setViewOffset(w, h, 0, -lift, w, full);
    const half = lay === wide ? 5.55 : 2.92, top = lay === wide ? 2.35 : 2.3;
    const dist = Math.max(half / (Math.tan(12 * Math.PI / 180) * cam.aspect), top / Math.tan(12 * Math.PI / 180));
    cam.position.set(0, dist * .24 + 1, dist); cam.lookAt(0, lay === wide ? 1.15 : 1.0, 0); cam.updateProjectionMatrix();
    for (const t of toys) { const [x, z, s, a] = lay[t.k]; t.g.position.set(x, 0, z); t.g.scale.setScalar(s); t.base = a; }
  };
  size(); addEventListener('resize', size);
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(9, 9), look = new THREE.Vector2();
  const pick = e => {
    const b = hero.getBoundingClientRect(); m.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); look.copy(m);
    ray.setFromCamera(m, cam); const hit = ray.intersectObjects(toys.map(t => t.g))[0]; if (!hit) return null;
    return toys.find(t => { let o = hit.object; while (o) { if (o === t.g) return true; o = o.parent; } });
  };
  const hop = t => { if (t && !still && (t.jump < -.5 || t.jump > .85)) t.jump = 0; };
  let over;
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const t = pick(e); if (t !== over) hop(t); over = t; });
  hero.addEventListener('click', e => hop(pick(e)));
  let lx = 0;
  frames.push({ el: hero, draw(t, dt) {
    lx += (look.x - lx) * Math.min(1, dt * 4);
    for (const y of toys) {
      let up = 0, turn = 0, sq = 1;
      if (y.jump !== -1) {
        y.jump += dt; const j = y.jump;
        if (j < 0) { /* 自分の番を待つ */ } else if (j < .75) { const p = j / .75; up = Math.sin(p * Math.PI) * .85; turn = (1 - (1 - p) ** 3) * Math.PI * 2; }
        else if (j < .88) sq = 1 - .12 * Math.sin((j - .75) / .13 * Math.PI);
      }
      y.g.position.y = up; y.g.rotation.y = y.base + turn + lx * .22; y.o.scale.set(1 + (1 - sq) * .5, sq, 1 + (1 - sq) * .5);
      y.o.userData.tick(t);
    }
    r.render(scene, cam);
  } });

  // ── 下の一覧: 上が動き出してから用意する。1 つの描く道具で 6 枚を順に描いて、それぞれの紙へ写す
  const tiles = async () => {
  const S = innerWidth < 760 ? 420 : 640, r2 = new THREE.WebGLRenderer({ antialias: true, alpha: true }), sc = stage(r2, 1024), c2 = new THREE.PerspectiveCamera(22, 1, .1, 40);
  r2.setPixelRatio(1); r2.setSize(S, S, false); c2.position.set(0, 2.9, 9); c2.lookAt(0, .92, 0);
  const all = list.map(a => {
    const k = a.dataset.toy, o = make[k](), cv = a.querySelector('canvas'), x = cv.getContext('2d'); cv.width = cv.height = S;
    o.scale.setScalar({ wave: .94, chore: 1.06, night: 1.08 }[k] ?? 1); sc.add(o); o.visible = true;
    const it = { el: cv, hot: 0, spin: 0, hide: () => { o.visible = false; } }; a.addEventListener('pointerenter', () => it.hot = 1); a.addEventListener('pointerleave', () => it.hot = 0); a.addEventListener('focus', () => it.hot = 1); a.addEventListener('blur', () => it.hot = 0);
    it.draw = (t, dt) => {
      it.spin += (it.hot - it.spin) * Math.min(1, dt * 6);
      o.visible = true; o.rotation.y = -.32 + it.spin * .75 + (still ? 0 : Math.sin(t * .7) * .07); o.position.y = it.spin * .16; o.userData.tick(t);
      r2.render(sc, c2); o.visible = false; x.clearRect(0, 0, S, S); x.drawImage(r2.domElement, 0, 0); a.classList.add('live');
    };
    return it;
  });
  await r2.compileAsync(sc, c2); all.forEach(f => f.hide());
  frames.push(...all); all.forEach(f => io.observe(f.el));
  };

  // 見えている物だけ描く
  const io = new IntersectionObserver(es => es.forEach(e => { frames.find(f => f.el === e.target).on = e.isIntersecting; }), { rootMargin: '80px' });
  frames.forEach(f => io.observe(f.el));
  let last = 0;
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; for (const f of frames) if (f.on) f.draw(still ? 0 : (now - (begin ??= now)) / 1000, dt); document.documentElement.classList.add('ready'); requestAnimationFrame(loop); };
  window.__toys?.({ r, scene, cam, toys, draw: frames[0].draw }); // 落とす絵を書き出す時だけ使う
  Promise.all([r.compileAsync(scene, cam), window.dropped]).then(() => { requestAnimationFrame(n => { last = n; loop(n); }); setTimeout(tiles, 700); });
} catch (e) { console.warn('3D が使えないのでアイコンのまま', e); document.documentElement.classList.add('flat'); }
