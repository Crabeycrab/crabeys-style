// What is the camera looking at? Raycasts from the camera centre (and 4 offsets) at given frames and prints the hit
// object and distance: finds walls/props blocking a shot (a solid box hiding glass, a camera inside a prop).
// Needs a debug hook in main.html before READY:  window.DBG = () => ({ scene, cam, THREE });   (remove it after)
// usage (from the build folder): node ray_probe.js 1726 2549
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require(require.resolve('playwright',{paths:[process.cwd()]}));
const root=process.cwd();const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.ttf':'font/ttf'};
(async()=>{const frames=process.argv.slice(2).map(Number);
const srv=await new Promise(res=>{const s=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r);}).listen(0,()=>res(s));});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${srv.address().port}/main.html?scale=0.25`);await pg.waitForFunction(()=>window.READY===true,null,{timeout:600000});
for(const f of frames){await pg.evaluate(f=>window.renderFrame(f,true),f);
const r=await pg.evaluate(()=>{const {scene,cam,THREE}=window.DBG();const rc=new THREE.Raycaster();const out=[cam.position.toArray().map(v=>+v.toFixed(2)).join(',')];
for(const [x,y] of [[0,0],[0,0.5],[0,-0.5],[0.5,0],[-0.5,0]]){rc.setFromCamera(new THREE.Vector2(x,y),cam);const h=rc.intersectObjects(scene.children,true).filter(h=>h.object.visible);const o=h[0];
let n=o?o.object:null,chain=[];while(n&&chain.length<4){chain.push((n.name||n.type)+(n.geometry?':'+n.geometry.type+JSON.stringify(n.geometry.parameters||{}).slice(0,60):''));n=n.parent;}
out.push(`[${x},${y}] d=${o?o.distance.toFixed(2):'-'} ${chain.join(' < ')}`);}return out.join('\n');});console.log('f',f,r);}
await b.close();srv.close();})();
