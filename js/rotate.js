// which way up is a garment. A small network looks at the outline from the cut-out in all four directions.
// cutout/upright.bin: 784 x 96 weights, 96 offsets, 96 weights, as 32-bit floats. No photo leaves the device.
let upNet=null;
const loadUp=()=>upNet??=fetch('cutout/upright.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{if(b.byteLength!==786*96*4)throw 0;return new Float32Array(b)}).catch(()=>{upNet=null;return null});
// quarter turns clockwise
function turnCv(c,t){t=(t%4+4)%4;if(!t)return c;const o=cvs(t%2?c.height:c.width,t%2?c.width:c.height),g=ctx(o);g.translate(o.width/2,o.height/2);g.rotate(t*Math.PI/2);g.drawImage(c,-c.width/2,-c.height/2);return o}
const turnBox=([a,b,c,d],t)=>{for(t=(t%4+4)%4;t--;)[a,b,c,d]=[1-d,a,1-b,c];return[a,b,c,d]};
// the outline on 28 x 28, longest side 28, centred. Each cell holds the share of it that is garment
function outline(a,w,h){let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[y*w+x]>127){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}
if(x1-x0<20||y1-y0<20)return null;const k=28/Math.max(x1-x0,y1-y0),W=Math.max(1,Math.round((x1-x0)*k)),H=Math.max(1,Math.round((y1-y0)*k)),s=new Float32Array(784),n=new Float32Array(784),dx=(28-W)>>1,dy=(28-H)>>1;
for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(dy+Math.floor((y-y0)*H/(y1-y0)))*28+dx+Math.floor((x-x0)*W/(x1-x0));n[i]++;if(a[y*w+x]>127)s[i]++}
return s.map((v,i)=>n[i]?v/n[i]:0)}
// up: quarter turns clockwise that make it upright. sure: 2 turn it, 1 ask, 0 leave it
async function upright(a,w,h){const N=await loadUp(),none={up:0,sure:0};let s=N&&outline(a,w,h);if(!s)return none;const n=96,z=[];
for(let t=0;t<4;t++){let v=0;for(let j=0;j<n;j++){let q=N[n*784+j];for(let i=0;i<784;i++)q+=N[j*784+i]*s[i];if(q>0)v+=q*N[n*785+j]}z.push(v);const r=new Float32Array(784);for(let y=0;y<28;y++)for(let x=0;x<28;x++)r[x*28+27-y]=s[y*28+x];s=r}
const m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),q=1/e.reduce((x,y)=>x+y,0),up=z.indexOf(m);return up?{up,sure:q>.97?2:q>.6?1:0}:none}
