// 立体を 1 つずつの絵（webp・背景は透明）にして home/img/drop-*.webp に書き出し、足もとの位置を index.html の DROP の行に書く
// 使い方: CHROME=<Chrome の場所> node home/make-drop.mjs（先に toys.min.js を作る）
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const ROOT = new URL('..', import.meta.url), P = 9920, wait = ms => new Promise(r => setTimeout(r, ms));
const c = spawn(process.env.CHROME, ['--no-sandbox', '--remote-debugging-port=' + P, 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 40 && !t; i++) { await wait(150); try { t = (await (await fetch(`http://127.0.0.1:${P}/json`)).json()).find(x => x.type === 'page'); } catch {} }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d.result ?? d.error); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise(r => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; };
await send('Page.enable');
await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.__toys = x => { window.X = x; };' });
const css = [];
for (const [pre, w, dpr] of [['drop-', 1240, 1.4], ['drop-phone-', 390, 2]]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: dpr, mobile: w < 800 });
  await send('Page.navigate', { url: new URL('index.html', ROOT).href });
  for (let i = 0; i < 60; i++) { await wait(250); if (await ev('!!window.X')) break; }
  const out = JSON.parse(await ev(`(() => {
    const { r, scene, cam, toys, draw } = X, cv = r.domElement, res = {}, floor = scene.children.find(o => o.isMesh);
    draw(0, 0);
    const parts = toys.map(t => { const l = []; t.g.traverse(o => { if (o.isMesh) l.push([o, o.material]); }); return l; });
    // 描かないが影は落とす姿にする
    const ghost = m => { const n = m.clone(); n.colorWrite = false; n.depthWrite = false; return n; };
    const show = k => { toys.forEach((t, i) => parts[i].forEach(([o, m]) => { o.material = t.k === k ? m : Array.isArray(m) ? m.map(ghost) : ghost(m); })); floor.visible = k === 'shadow'; r.render(scene, cam); };
    for (const k of ['shadow', ...toys.map(t => t.k)]) { show(k); res[k] = { url: cv.toDataURL('image/webp', .86) }; }
    for (const t of toys) { const v = t.g.position.clone().project(cam); res[t.k].foot = [(v.x + 1) / 2 * 100, (1 - v.y) / 2 * 100]; res[t.k].z = t.g.position.z; }
    return JSON.stringify(res); })()`));
  const z = Object.keys(out).filter(k => k !== 'shadow').sort((a, b) => out[a].z - out[b].z), rules = [];
  for (const [k, o] of Object.entries(out)) {
    const b = Buffer.from(o.url.split(',')[1], 'base64'); writeFileSync(new URL(`home/img/${pre}${k}.webp`, ROOT), b); console.log(pre + k, (b.length / 1024).toFixed(0) + 'KB');
    if (o.foot) rules.push(`.hero .${k} { transform-origin: ${o.foot.map(n => n.toFixed(1) + '%').join(' ')}; z-index: ${z.indexOf(k) + 1}; }`);
  }
  css.push(w < 800 ? `@media (max-width: 574px) { .hero { --mid: 57.57%; } ${rules.join(' ')} }` : rules.join(' '));
}
const f = new URL('index.html', ROOT), s = readFileSync(f, 'utf8');
writeFileSync(f, s.replace(/\/\* DROP \*\/\n(?:\.hero \.wave.*\n@media.*\n)?/, '/* DROP */\n' + css.join('\n') + '\n'));
ws.close(); c.kill(); process.exit(0);
