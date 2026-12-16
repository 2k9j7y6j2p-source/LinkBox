'use strict';
const path=require('node:path');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const exec=promisify(execFile);
let installAttempted=false;
function classify(error){
 const m=String(error?.message||error);
 if(/Executable doesn't exist|browser executable|ENOENT.*chromium/i.test(m))return {code:'CHROMIUM_MISSING',message:'Executável do Chromium ausente. Reinstale as dependências e o navegador.'};
 if(/install-deps|missing dependencies|missing libraries|error while loading shared libraries|Host system is missing/i.test(m))return {code:'CHROMIUM_LIBRARIES',message:'Faltam bibliotecas Linux para o Chromium. O provedor precisa instalá-las ou usar a versão Docker.'};
 if(/sandbox|namespace|operation not permitted|running as root/i.test(m))return {code:'CHROMIUM_SANDBOX',message:'O ambiente bloqueia o sandbox do Chromium. Confirme suporte a namespaces de usuário no servidor ou utilize Docker com isolamento apropriado.'};
 if(/net::ERR_|Navigation timeout|Timeout.*exceeded/i.test(m))return {code:'NAVIGATION_FAILED',message:'O navegador não conseguiu carregar o endereço. Verifique se o site HTTPS está acessível.'};
 if(/Only public HTTPS|Invalid URL/i.test(m))return {code:'INVALID_URL',message:'Use um endereço HTTPS público válido.'};
 if(/CHROMIUM_DOWNLOAD/i.test(m))return {code:'CHROMIUM_DOWNLOAD',message:'Não foi possível instalar o Chromium no servidor. Verifique os logs e o acesso ao CDN do Playwright.'};
 return {code:'BROWSER_FAILED',message:'Falha no Chromium. Consulte o log de execução do ShardCloud.'};
}
async function launch(options){
 if(process.platform==='linux'&&process.getuid?.()===0)throw Error('Running as root is blocked by LinkBox');
 const {chromium}=require('playwright');
 const env={PATH:process.env.PATH||'/usr/bin:/bin',HOME:process.env.HOME||'/tmp',LANG:process.env.LANG||'C.UTF-8',TZ:process.env.TZ||'UTC'};
 for(const k of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME','XDG_RUNTIME_DIR','PLAYWRIGHT_BROWSERS_PATH','LD_LIBRARY_PATH','HTTPS_PROXY','HTTP_PROXY','NO_PROXY'])if(process.env[k])env[k]=process.env[k];
 try{return await chromium.launch({...options,env,timeout:30000});}
 catch(e){
  if(classify(e).code!=='CHROMIUM_MISSING'||installAttempted)throw e;
  installAttempted=true;
  console.log('LinkBox: Chromium missing, installing headless shell');
  const cli=path.join(path.dirname(require.resolve('playwright/package.json')),'cli.js');
  try{await exec(process.execPath,[cli,'install','chromium','--only-shell'],{timeout:120000,maxBuffer:2*1024*1024,env});}
  catch(err){console.error('Chromium install failed:',err.stderr||err.message);throw Error('CHROMIUM_DOWNLOAD');}
  return chromium.launch({...options,env,timeout:30000});
 }
}
module.exports={launch,classify};
