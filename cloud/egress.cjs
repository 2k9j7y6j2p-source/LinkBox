'use strict';
const http=require('node:http'), net=require('node:net'), dns=require('node:dns').promises, ipaddr=require('ipaddr.js');
function publicIPv4(ip){try{const a=ipaddr.parse(ip);return a.kind()==='ipv4'&&a.range()==='unicast';}catch{return false;}}
function targetURL(raw){let s=String(raw||'').trim();if(!/^[a-z][a-z0-9+.-]*:/i.test(s))s='https://'+s;const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password||u.port&&u.port!=='443')throw Error('Only public HTTPS websites on port 443 are supported');return u.href;}
async function resolvePublic(host){if(net.isIP(host)){if(!publicIPv4(host))throw Error('Blocked address');return host;}const list=await dns.resolve4(host);if(!list.length||list.some(ip=>!publicIPv4(ip)))throw Error('Blocked address');return list[0];}
function startProxy(){return new Promise((resolve,reject)=>{
 const server=http.createServer((_req,res)=>{res.writeHead(403);res.end('HTTPS only');});
 server.on('connect',async(req,client,head)=>{
 client.on('error',()=>client.destroy());
 try{const u=new URL('https://'+req.url);if(u.port&&u.port!=='443'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Invalid CONNECT');
 const ip=await resolvePublic(u.hostname);if(client.destroyed)return;
 const upstream=net.connect({host:ip,port:443});upstream.setTimeout(120000,()=>upstream.destroy());client.setTimeout(120000,()=>client.destroy());
 upstream.on('error',()=>client.destroy());upstream.on('close',()=>client.destroy());client.on('close',()=>upstream.destroy());
 upstream.once('connect',()=>{client.write('HTTP/1.1 200 Connection Established\r\n\r\n');if(head.length)upstream.write(head);upstream.pipe(client);client.pipe(upstream);});
 }catch{if(!client.destroyed)client.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');}
 });
 server.once('error',reject);server.listen(0,'127.0.0.1',()=>resolve(server));
 });}
module.exports={startProxy,targetURL,publicIPv4};
