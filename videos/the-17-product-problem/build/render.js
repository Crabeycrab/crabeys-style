// Frame renderer: serves this folder, opens a page in headless Chromium (WebGL via SwiftShader),
// and saves frames. Usage: node render.js <page.html> <outDir> <from> <to> [query] [--jpg]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}
(async () => {
  const [pageName, outDir, from, to, query = ''] = process.argv.slice(2);
  const jpg = process.argv.includes('--jpg');
  fs.mkdirSync(outDir, { recursive: true });
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('LOG')) console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://localhost:${srv.address().port}/${pageName}?${query}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 600000 });
  const t0 = Date.now();
  const list = from.includes(',') ? from.split(',').map(Number) : Array.from({ length: +to - +from + 1 }, (_, i) => +from + i);
  const skipDone = process.argv.includes('--resume');   // --resume: leave frames already on disk, and skip (log) frames whose poses are not drawn yet
  const skipped = [];
  for (const f of list) {
    const out = path.join(outDir, `f${String(f).padStart(5, '0')}.${jpg ? 'jpg' : 'png'}`);
    if (skipDone && fs.existsSync(out) && fs.statSync(out).size > 20000) continue;
    let data;
    try { data = await page.evaluate(([f, jpg]) => window.renderFrame(f, jpg), [f, jpg]); }
    catch (e) { if (!skipDone) throw e; skipped.push(f); continue; }
    const buf = Buffer.from(data.split(',')[1], 'base64');
    if (buf.length < 20000) { console.log(`black frame ${f}: GPU context lost, stopping this browser`); await browser.close(); srv.close(); process.exit(3); }   // a lost WebGL context draws all-black frames forever
    fs.writeFileSync(out, buf);
  }
  if (skipped.length) { fs.appendFileSync(path.join(outDir, 'skipped.txt'), skipped.join('\n') + '\n'); console.log(`skipped ${skipped.length} frames (poses not drawn yet)`); }
  const faces = await page.evaluate(() => window.FACES || null); if (faces) { const fp = path.join(outDir, 'faces.json'); let old = {}; try { old = JSON.parse(fs.readFileSync(fp)); } catch (e) {} fs.writeFileSync(fp, JSON.stringify({ ...old, ...faces })); }
  console.log(`rendered ${list.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await browser.close(); srv.close();
})();
