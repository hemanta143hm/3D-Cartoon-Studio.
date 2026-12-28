// Writes the missing Duration into MediaRecorder WebM files. Returns the input unchanged if unsure.
(()=>{
const vint=(b,p)=>{let len=1,m=0x80;while(len<=8&&!(b[p]&m)){len++;m>>=1}let v=b[p]&(m-1),ones=v===m-1;for(let i=1;i<len;i++){v=v*256+b[p+i];ones=ones&&b[p+i]===255}return{len,v,unknown:ones}};
function patch(b,ms){for(let p=0;p<Math.min(b.length-12,65536);p++){
 if(!(b[p]===0x15&&b[p+1]===0x49&&b[p+2]===0xA9&&b[p+3]===0x66))continue;
 const s=vint(b,p+4),start=p+4+s.len,end=start+s.v;if(s.unknown||end>b.length)return null;
 let q=start,scale=1e6,parts=[];
 while(q<end){let idLen=1;for(let m=0x80;!(b[q]&m)&&idLen<4;m>>=1)idLen++;const z=vint(b,q+idLen),next=q+idLen+z.len+z.v;if(next>end)return null;
  if(idLen===3&&b[q]===0x2A&&b[q+1]===0xD7&&b[q+2]===0xB1){scale=0;for(let i=q+idLen+z.len;i<next;i++)scale=scale*256+b[i]}
  if(!(idLen===2&&b[q]===0x44&&b[q+1]===0x89))parts.push(b.subarray(q,next));q=next}
 const dur=new Uint8Array(11);dur.set([0x44,0x89,0x88]);new DataView(dur.buffer).setFloat64(3,ms*1e6/scale);parts.push(dur);
 let size=parts.reduce((n,x)=>n+x.length,0);const head=new Uint8Array(12);head.set([0x15,0x49,0xA9,0x66,1]);for(let i=11,n=size;i>4;i--){head[i]=n%256;n=Math.floor(n/256)}
 return[b.subarray(0,p),head,...parts,b.subarray(end)]}
 return null}
globalThis.WebmDurationFix={fixWebmDuration:async(blob,ms)=>{const b=new Uint8Array(await blob.arrayBuffer()),parts=patch(b,ms);return parts?new Blob(parts,{type:blob.type}):blob}};
})();
