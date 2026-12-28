// Shows any app error on screen so it can be copied and sent.
(()=>{const log=[];let button;
function add(text){if(log.length>=40||log.includes(text))return;log.push(text);if(!document.body)return;
 if(!button){button=document.createElement('button');button.style.cssText='position:fixed;right:8px;top:64px;z-index:9998;padding:8px;background:#b3261e;color:#fff';button.onclick=show;document.body.append(button)}
 button.textContent='⚠ Error '+log.length}
function show(){const box=document.createElement('div'),area=document.createElement('textarea'),copy=document.createElement('button'),close=document.createElement('button');
 box.style.cssText='position:fixed;inset:10% 5%;z-index:9999;background:#101827;padding:10px;display:flex;flex-direction:column;gap:6px';area.style.flex='1';area.value=log.join('\n\n');
 copy.textContent='Copy';copy.onclick=()=>{area.select();document.execCommand('copy')};close.textContent='Band karo';close.onclick=()=>box.remove();box.append(area,copy,close);document.body.append(box)}
addEventListener('error',e=>add(`${e.message} @ ${String(e.filename).split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection',e=>add('Promise: '+(e.reason?.message||e.reason)));
const original=console.error;console.error=(...a)=>{add(a.map(x=>x?.message||String(x)).join(' '));original.apply(console,a)};
window.logError=add})();
