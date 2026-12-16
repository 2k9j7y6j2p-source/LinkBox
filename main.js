'use strict';
const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {startProxy, targetURL}=require('./cloud/egress.cjs');
const {launch,classify}=require('./cloud/chromium.cjs');
const {prepareRuntime,chooseBrowserCache}=require('./cloud/runtime.cjs');
try { process.loadEnvFile(path.join(__dirname,'LinkBox.env')); } catch(e) { if(e.code!=='ENOENT') console.error('ENV:',e.message); }
const port=Number(process.env.PORT||80), origin=process.env.SELKIES_ALLOWED_ORIGINS||'', user=process.env.CUSTOM_USER||'linkbox', password=process.env.PASSWORD||'';
const ready=password.length>=20 && !password.startsWith('CHANGE_ME') && /^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?$/.test(origin);
const hash=x=>crypto.createHash('sha256').update(x).digest();
const expected=hash('Basic '+Buffer.from(user+':'+password).toString('base64'));
let browser, context, page, proxy, queue=Promise.resolve(), pending=0;
let runtimeReady=false,runtimeError='';
function send(res,status,body,type='text/plain; charset=utf-8'){res.writeHead(status,{'Content-Type':type});res.end(body);}
function json(res,status,body){send(res,status,JSON.stringify(body),'application/json');}
async function getPage(){
 if(page&&!page.isClosed()&&browser?.isConnected())return page;
 if(browser) await browser.close().catch(()=>{});
 if(!proxy)proxy=await startProxy();
 console.log('LinkBox: starting Chromium');
 browser=await launch({headless:true,chromiumSandbox:true,proxy:{server:'http://127.0.0.1:'+proxy.address().port,bypass:'<-loopback>'},args:['--disable-quic','--force-webrtc-ip-handling-policy=disable_non_proxied_udp']});
 context=await browser.newContext({viewport:{width:1200,height:750},acceptDownloads:false,serviceWorkers:'block'});
 context.on('page',p=>{if(page&&p!==page)p.close().catch(()=>{});});
 await context.route('**/*',route=>{const u=route.request().url();return /^https:\/\//i.test(u)?route.continue():route.abort();});
 page=await context.newPage();console.log('LinkBox: Chromium ready');return page;
}
async function body(req){let s='';for await(const chunk of req){s+=chunk;if(s.length>8192)throw Error('Request too large');}return JSON.parse(s||'{}');}
async function action(a){
 const p=await getPage();
 switch(a.type){
 case 'go':await p.goto(targetURL(a.url),{waitUntil:'domcontentloaded',timeout:20000});break;
 case 'back':await p.goBack({waitUntil:'domcontentloaded',timeout:15000});break;
 case 'forward':await p.goForward({waitUntil:'domcontentloaded',timeout:15000});break;
 case 'reload':await p.reload({waitUntil:'domcontentloaded',timeout:15000});break;
 case 'click':if(!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<0||a.x>=1200||a.y<0||a.y>=750)throw Error('Invalid point');await p.mouse.click(a.x,a.y);break;
 case 'type':if(typeof a.text!=='string'||a.text.length>2000)throw Error('Invalid text');await p.keyboard.insertText(a.text);break;
 case 'key':if(!['Enter','Backspace','Tab','Escape','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Delete'].includes(a.key))throw Error('Invalid key');await p.keyboard.press(a.key);break;
 case 'scroll':if(!Number.isFinite(a.dy))throw Error('Invalid scroll');await p.mouse.wheel(0,Math.max(-1200,Math.min(1200,a.dy)));break;
 case 'refresh':break;
 default:throw Error('Invalid action');
 }
 return {url:p.url(),image:(await p.screenshot({type:'jpeg',quality:70,timeout:10000})).toString('base64')};
}
const assets={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','application/javascript'],'/style.css':['style.css','text/css']};
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'");
 if(req.url==='/health'&&req.method==='GET')return json(res,runtimeReady?200:503,{status:'http-online',configured:ready,runtimeReady,chromiumReady:!!(browser?.isConnected()&&page&&!page.isClosed())});
 if(!runtimeReady)return send(res,503,'LinkBox: '+(runtimeError||'Inicializando ambiente do navegador.'));
 if(!ready)return send(res,503,'LinkBox: configure PASSWORD (20+ characters) and SELKIES_ALLOWED_ORIGINS in ShardCloud.');
 if(!crypto.timingSafeEqual(hash(req.headers.authorization||''),expected)){res.setHeader('WWW-Authenticate','Basic realm="LinkBox"');return send(res,401,'Authentication required');}
 if(req.method==='GET'&&Object.hasOwn(assets,req.url)){const [name,type]=assets[req.url];return send(res,200,fs.readFileSync(path.join(__dirname,'cloud','web',name)),type);}
 if(req.method!=='POST'||req.url!=='/api/action')return send(res,404,'Not found');
 if(req.headers.origin!==origin||req.headers['x-linkbox']!=='1'||!String(req.headers['content-type']).startsWith('application/json'))return send(res,403,'Origin rejected');
 if(pending>=3)return send(res,429,'Busy');
 pending++;
 try{const a=await body(req);const job=queue.then(()=>action(a));queue=job.catch(()=>{});json(res,200,await job);}
 catch(e){const info=classify(e);console.error('LinkBox ['+info.code+']:',e.message);json(res,503,{code:info.code,error:info.message});}
 finally{pending--;}
});
server.listen(port,'0.0.0.0',()=>{
 try{
  const runtime=prepareRuntime();
  chooseBrowserCache();
  runtimeReady=true;
  console.log('LinkBox: runtime UID='+runtime.uid+'; privileges dropped='+runtime.dropped+'; Chromium sandbox enabled');
 }catch(e){runtimeError='Não foi possível preparar o usuário sem privilégios. Verifique as permissões do servidor.';console.error('LinkBox [RUNTIME_PRIVILEGES]:',e.message);}
 console.log('LinkBox Node listening on 0.0.0.0:'+port+'; configured='+ready);
});
