// node meter.js f1,f2,... -> shadow fraction and sun angle (0 = sun straight behind the camera) per frame
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const root = __dirname; const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
(async () => {
  const list = process.argv[2].split(',').map(Number);
  const srv = await new Promise(res => { const s = http.createServer((req, rsp) => { const p = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); } rsp.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rsp); }).listen(0, () => res(s)); });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage(); page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://localhost:${srv.address().port}/main.html?scale=0.5`); await page.waitForFunction(() => window.READY === true, null, { timeout: 300000 });
  for (const f of list) { const r = await page.evaluate(f => window.meter(f), f); console.log(f, r.id, 'shadow', r.shadow, 'sun', r.sunOffAxis + '°', r.side); }
  await browser.close(); srv.close();
})();
