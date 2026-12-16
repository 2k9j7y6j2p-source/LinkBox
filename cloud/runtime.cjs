'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
function unprivilegedId(value,fallback){
 if(value===undefined||value==='')return fallback;
 if(!/^\d+$/.test(String(value)))throw Error('UID/GID must be a positive numeric ID');
 const n=Number(value);
 if(!Number.isSafeInteger(n)||n<1||n>2147483647)throw Error('UID/GID must be non-root');
 return n;
}
function prepareRuntime(){
 if(process.platform!=='linux'||process.getuid?.()!==0)return {uid:process.getuid?.(),dropped:false};
 const uid=unprivilegedId(process.env.LINKBOX_UID,65534),gid=unprivilegedId(process.env.LINKBOX_GID,65534);
 const home=fs.mkdtempSync(path.join(os.tmpdir(),'linkbox-runtime-'));
 fs.chownSync(home,uid,gid);
 fs.chmodSync(home,0o700);
 const cache=path.join(home,'browser-cache');
 fs.mkdirSync(cache,{mode:0o700});fs.chownSync(cache,uid,gid);
 process.setgroups([]);
 process.setgid(gid);
 process.setuid(uid);
 if(process.getuid()===0||process.geteuid()===0)throw Error('Root privileges were not dropped');
 process.env.HOME=home;process.env.XDG_CACHE_HOME=cache;process.env.XDG_CONFIG_HOME=home;process.env.XDG_RUNTIME_DIR=home;
 process.env.TMPDIR=home;
 return {uid,dropped:true,cache};
}
function chooseBrowserCache(){
 if(process.env.PLAYWRIGHT_BROWSERS_PATH && process.env.PLAYWRIGHT_BROWSERS_PATH!=='0')return;
 // Prefer the browser installed during npm install, including on read-only deployments.
 const core=path.dirname(require.resolve('playwright-core/package.json'));
 const bundled=path.join(core,'.local-browsers');
 try{
  fs.accessSync(bundled,fs.constants.R_OK|fs.constants.X_OK);
  if(fs.readdirSync(bundled).some(name=>name.startsWith('chromium_headless_shell-'))){process.env.PLAYWRIGHT_BROWSERS_PATH='0';return;}
 }catch{}
 const cache=process.env.XDG_CACHE_HOME||path.join(os.homedir(),'.cache');
 process.env.PLAYWRIGHT_BROWSERS_PATH=path.join(cache,'ms-playwright');
}
module.exports={prepareRuntime,chooseBrowserCache,unprivilegedId};
