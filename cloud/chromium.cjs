'use strict';
const path=require('node:path');
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const exec=promisify(execFile);
process.env.PLAYWRIGHT_BROWSERS_PATH='0';
let installAttempted=false;
function classify(error){
 const m=String(error?.message||error);
 if(/Executable doesn't exist|browser executable|ENOENT.*chromium/i.test(m))return {code:'CHROMIUM_MISSING',message:'Executável do Chromium ausente. Reinstale as dependências e o navegador.'};
 if(/install-deps|missing dependencies|missing libraries|error while loading shared libraries|Host system is missing/i.test(m))return {code:'CHROMIUM_LIBRARIES',message:'Faltam bibliotecas Linux para o Chromium. O provedor precisa instalá-las ou usar a versão Docker.'};
 if(/sandbox|namespace|operation not permitted|running as root/i.test(m))return {code:'CHROMIUM_SANDBOX',message:'O ambiente não permite iniciar o Chromium com sandbox. Use um ambiente compatível ou Docker protegido.'};
 if(/net::ERR_|Navigation timeout|Timeout.*exceeded/i.test(m))return {code:'NAVIGATION_FAILED',message:'O navegador não conseguiu carregar o endereço. Verifique se o site HTTPS está acessível.'};
 if(/Only public HTTPS|Invalid URL/i.test(m))return {code:'INVALID_URL',message:'Use um endereço HTTPS público válido.'};
 if(/CHROMIUM_DOWNLOAD/i.test(m))return {code:'CHROMIUM_DOWNLOAD',message:'Não foi possível instalar o Chromium no servidor. Verifique os logs e o acesso ao CDN do Playwright.'};
 return {code:'BROWSER_FAILED',message:'Falha no Chromium. Consulte o log de execução do ShardCloud.'};
}
async function launch(options){
 const {chromium}=require('playwright');
 const env={...process.env};delete env.PASSWORD;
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
