// node collect.js <mode reqs|check> <from> <to> <out.json> [step]
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const root = __dirname; const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf' };
(async () => {
  const [mode, from, to, out, step = '1'] = process.argv.slice(2);
  const srv = await new Promise(res => { const s = http.createServer((req, rsp) => { const p = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); } rsp.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rsp); }).listen(0, () => res(s)); });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage(); page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m => console.log('[page]', m.type(), m.text().slice(0, 300))); page.on('requestfailed', r => console.log('[reqfail]', r.url())); page.on('response', r => { if (r.status() >= 400) console.log('[404]', r.url()); });
  await page.goto(`http://localhost:${srv.address().port}/main.html?mode=${mode}&scale=0.25${process.env.QX || ''}`); await page.waitForFunction(() => window.READY === true, null, { timeout: 90000 });
  const res = await page.evaluate(([a, b, s]) => window.collect(a, b, s), [+from, +to, +step]);
  fs.writeFileSync(out, JSON.stringify(mode === 'reqs' ? Object.values(res.reqs) : res));
  console.log(mode, mode === 'reqs' ? Object.keys(res.reqs).length + ' unique sprites' : Object.keys(res.check).length + ' shots with framing notes');
  await browser.close(); srv.close();
})();
