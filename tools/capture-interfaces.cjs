/* Capture genuine project web interfaces from their checked-out source.
 * All metrics/search results are explicitly mock fixtures, never live/private data.
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const {execFileSync} = require('child_process');
const {chromium} = require('playwright');

async function main() {
  const tmp = fs.mkdtempSync('/tmp/forge-portfolio-');
  const cfile = path.join(tmp, 'dump.c');
  const binary = path.join(tmp, 'forge-dashboard-dump');
  fs.writeFileSync(cfile, '#include <stdio.h>\n#include "dashboard.h"\nint main(void){fwrite(forge_dashboard_html(),1,forge_dashboard_html_size(),stdout);return 0;}\n');
  execFileSync('cc', ['-std=c17', '-I', 'src-forge/include', 'src-forge/src/dashboard.c', cfile, '-o', binary]);
  const forgeHtml = execFileSync(binary, {encoding:'utf8'});
  const rustHtml = fs.readFileSync('src-rust/Static/index.html','utf8');
  const forgeStatus = {status:'running',service:'forge'};
  const forgeConnections = {count:3, connections:[
    {fd:9,state:'connected',input_bytes:64,pending_output_bytes:0,idle_ms:125},
    {fd:11,state:'connected',input_bytes:32,pending_output_bytes:0,idle_ms:846},
    {fd:15,state:'connected',input_bytes:16,pending_output_bytes:0,idle_ms:315}
  ]};
  const forgeMetrics = {uptime_ms:16432000,active_connections:3,total_connections:148,
    messages_received:2692,messages_sent:2653,bytes_received:198540,bytes_sent:201229,
    rejected_connections:0,protocol_errors:1};
  const forgeLogs = {logs:[
    {uptime_ms:16009000,level:'INFO',component:'network',message:'Accepted test client'},
    {uptime_ms:16011000,level:'INFO',component:'protocol',message:'PING handled'},
    {uptime_ms:16013000,level:'INFO',component:'metrics',message:'Sample traffic recorded'}
  ]};
  const rustResult = {name:'vscode',full_name:'microsoft/vscode',
    description:'Visual Studio Code — example repository for demonstrating the resolver UI.',
    stars:120000,forks:25000,open_issues:1000,score:4000,confidence:97,
    reason:'Exact repository name'};
  const json = {'/api/status':forgeStatus,'/api/connections':forgeConnections,
    '/api/metrics':forgeMetrics,'/api/logs':forgeLogs,'/api/search':rustResult};
  const root=process.cwd();
  const server = http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const p=url.pathname;
    if(p==='/forge-ui' || p==='/rust-ui'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
      return res.end(p==='/forge-ui'?forgeHtml:rustHtml);
    }
    if(p==='/api/events'){res.writeHead(200,{'Content-Type':'text/event-stream'});return res.end();}
    if(Object.prototype.hasOwnProperty.call(json,p)){
      res.writeHead(200,{'Content-Type':'application/json'});
      return res.end(JSON.stringify(json[p]));
    }
    const localPath = p==='/home' ? 'index.html' : p.slice(1);
    const full=path.resolve(root,localPath);
    if(!full.startsWith(root+path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()){
      res.writeHead(404);return res.end('Not found');
    }
    const ext=path.extname(full);
    const mime={'.css':'text/css','.js':'text/javascript','.html':'text/html',
      '.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf'}[ext]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':mime});res.end(fs.readFileSync(full));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({headless:true});
  try{
    const forge=await browser.newPage({viewport:{width:1380,height:870},deviceScaleFactor:1});
    await forge.goto(base+'/forge-ui',{waitUntil:'domcontentloaded'});
    await forge.waitForSelector('#overview .metric',{timeout:12000});
    await forge.evaluate(()=>{const badge=document.createElement('div');badge.textContent='DEMO DATA  •  ORIGINAL FORGE UI';badge.style.cssText='position:fixed;right:18px;bottom:16px;padding:9px 14px;border:1px solid #42d7ff;border-radius:6px;background:#08111fe6;color:#e9f1ff;font:700 12px system-ui;z-index:99999';document.body.appendChild(badge)});
    await forge.screenshot({path:'assets/forge-dashboard-demo.png'});
    const rust=await browser.newPage({viewport:{width:1220,height:760},deviceScaleFactor:1});
    await rust.goto(base+'/rust-ui',{waitUntil:'domcontentloaded'});
    await rust.locator('#searchInput').fill('vscode');
    await rust.locator('#searchButton').click();
    await rust.waitForSelector('.result',{timeout:12000});
    await rust.evaluate(()=>{const badge=document.createElement('div');badge.textContent='DEMO RESPONSE  •  ORIGINAL RUST BOT UI';badge.style.cssText='position:fixed;right:18px;bottom:16px;padding:9px 14px;border:1px solid #93c5fd;border-radius:6px;background:#0f172aec;color:#f8fafc;font:700 12px system-ui;z-index:99999';document.body.appendChild(badge)});
    await rust.screenshot({path:'assets/rust-resolver-demo.png'});
    const home=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
    await home.goto(base+'/home',{waitUntil:'domcontentloaded'});
    await home.screenshot({path:'assets/social-preview.png'});
    for(const name of ['forge-dashboard-demo.png','rust-resolver-demo.png','social-preview.png']){
      const file=path.join('assets',name);console.log(file+' '+fs.statSync(file).size+' bytes');
    }
    await Promise.all([forge.close(),rust.close(),home.close()]);
  } finally {await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(err=>{console.error(err);process.exitCode=1;});
