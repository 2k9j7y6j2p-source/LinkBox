const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('linkbox',{action:(cmd,arg)=>ipcRenderer.send('action',cmd,arg),onState:fn=>ipcRenderer.on('state',(_e,state)=>fn(state)),onFocus:fn=>ipcRenderer.on('focus-address',()=>fn())});
