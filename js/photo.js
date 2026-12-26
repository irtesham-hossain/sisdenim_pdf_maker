// photo look: crop, light and background. Originals are never changed.
let K={},D={},working=null,cutter=null,cutOff=false,dirty=false;const LOOK=['crop','light','bg'],CREAM=[242,239,230];
// turn: quarter turns clockwise. hand: turned by the user, so auto rotate leaves it. old: saved before auto rotate existed
const flags=()=>({crop:false,light:false,bg:false,turn:0}),fresh=()=>({...flags(),...Object.fromEntries(LOOK.map(k=>[k,S.look[k]]))}),ed=id=>S.ed[id]??=flags(),on=e=>LOOK.some(k=>e[k]);
const vkey=e=>(on(e)&&K[e.m]?LOOK.map(k=>+e[k]).join('')+e.m:'')+(e.turn?'t'+e.turn:'');
// MASKV goes up when the cut-out method changes, so saved photos are done again. Hand-fixed cut-outs are kept
const MASKV=2,stale=k=>!!k&&!k.edited&&k.v!==MASKV;
// true when cropping or cleaning (f) could remove part of the garment
const unsafe=(k,f)=>!!k&&!k.edited&&f!=='light'&&(k.unc>.25||f==='bg'&&!!k.risk);
const autoTurn=e=>{if(!e.hand&&!e.old)e.turn=S.look.auto&&K[e.m]?.sure>1?K[e.m].up:0};
const view=id=>D[id]&&D[id].key===vkey(ed(id))?D[id]:P[id];
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},ctx=c=>c.getContext('2d',{willReadFrequently:true});
const px=c=>ctx(c).getImageData(0,0,c.width,c.height);
function gray(a,w,h){const c=cvs(w,h),g=ctx(c),d=g.createImageData(w,h);for(let i=0;i<w*h;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=a[i];d.data[i*4+3]=255}g.putImageData(d,0,0);return c}
function ask(data){cutter??=(()=>{const w=new Worker('cutout/cutout.js'),q=new Map();let n=0;w.onmessage=e=>{const p=q.get(e.data.n);q.delete(e.data.n);e.data.err?p[1](e.data.err):p[0](e.data.m)};w.onerror=e=>{for(const p of q.values())p[1](e.message);q.clear();cutter=null};return d=>new Promise((y,x)=>{q.set(++n,[y,x]);w.postMessage({n,px:d})})})();return cutter(data)}
function box(a,w,h,r){const o=new Float32Array(w*h),t=new Float32Array(w*h),n=2*r+1;for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*w+Math.max(0,Math.min(w-1,x))];for(let x=0;x<w;x++){t[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.max(0,Math.min(h-1,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/n;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}
// follows the garment edge in the photo, then drops loose specks
function refine(p,I,w,h){const N=w*h,r=6,f=(g)=>{const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=g(i);return box(o,w,h,r)},mI=box(I,w,h,r),mp=box(p,w,h,r),ip=f(i=>I[i]*p[i]),ii=f(i=>I[i]*I[i]),a=new Float32Array(N),b=new Float32Array(N);
for(let i=0;i<N;i++){a[i]=(ip[i]-mI[i]*mp[i])/(ii[i]-mI[i]**2+.002);b[i]=mp[i]-a[i]*mI[i]}const A=box(a,w,h,r),B=box(b,w,h,r),q=new Float32Array(N);
for(let i=0;i<N;i++){let v=p[i]>.97?1:p[i]<.03?0:A[i]*I[i]+B[i];v=Math.max(0,Math.min(1,(v-.45)/.35));q[i]=v*v*(3-2*v)}
const L=new Int32Array(N),sz=[0],st=new Int32Array(N);for(let i=0;i<N;i++)if(q[i]>.5&&!L[i]){let n=0,c=0;const k=sz.length;st[n++]=i;L[i]=k;while(n){const j=st[--n],x=j%w;c++;for(const t of[x?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(t>=0&&t<N&&q[t]>.5&&!L[t]){L[t]=k;st[n++]=t}}sz.push(c)}
// a small loose piece stays when it is close to the garment, such as a strap or belt end
const big=Math.max(...sz),ok=new Float32Array(N),main=new Float32Array(N);for(let i=0;i<N;i++)main[i]=L[i]&&sz[L[i]]>.04*big?1:0;const by=box(main,w,h,Math.round(Math.max(w,h)*.04)),keep=new Set;for(let i=0;i<N;i++)if(L[i]&&(main[i]||sz[L[i]]>.002*big&&by[i]>.0001))keep.add(L[i]);for(let i=0;i<N;i++)ok[i]=keep.has(L[i])?1:0;const near=box(ok,w,h,2),o=new Uint8ClampedArray(N);for(let i=0;i<N;i++)o[i]=near[i]>.001?q[i]*255:0;return o}
async function maskRec(a,w,h,rgb,unc,edited){const X=new Uint32Array(w),Y=new Uint32Array(h),H=new Uint32Array(256);let n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(a[i]>127){X[x]++;Y[y]++;n++;H[Math.round(.3*rgb[i*4]+.59*rgb[i*4+1]+.11*rgb[i*4+2])]++}}
const lo=(v,t)=>{let i=v.findIndex(q=>q>t);return i<0?0:i},hi=(v,t)=>{let i=v.length;while(i&&v[i-1]<=t)i--;return i||v.length},bb=[lo(X,h*.006)/w,lo(Y,w*.006)/h,hi(X,h*.006)/w,hi(Y,w*.006)/h];let s=0,p=255;while(p>1&&(s+=H[p])<n*.01)p--;
return{b:await toBlob(gray(a,w,h),.92),w,h,bb,gain:n?Math.max(1,Math.min(1.3,240/p)):1,unc:n<w*h*.05?1:unc,edited:!!edited}}
async function findMask(id){const bm=await createImageBitmap(P[id].full),s=fitCv(bm,640),t=cvs(320,320),g=ctx(t);g.imageSmoothingQuality='high';g.drawImage(s,0,0,320,320);bm.close?.();const m=await ask(px(t).data),w=s.width,h=s.height,u=cvs(w,h),ug=ctx(u);ug.imageSmoothingQuality='high';ug.drawImage(gray(m,320,320),0,0,w,h);
const md=px(u).data,d=px(s).data,p=new Float32Array(w*h),I=new Float32Array(w*h);let mid=0,big=0;for(let i=0;i<w*h;i++){p[i]=md[i*4]/255;I[i]=(.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2])/255;if(p[i]>.15&&p[i]<.85)mid++;if(p[i]>=.5)big++}
const a=refine(p,I,w,h),k=await maskRec(a,w,h,d,mid/Math.max(1,big)),f=faint(p,a,w,h,k.bb),up=await upright(a,w,h);if(up.sure&&(f.risk||k.unc>.25))up.sure--;return{...k,...f,...up,v:MASKV}}
// parts the model half saw but the cut-out leaves out. The crop is widened to hold them, and risk keeps the background
function faint(p,a,w,h,bb){const N=w*h,m=new Float32Array(N);let g=0;for(let i=0;i<N;i++)if(a[i]>127){m[i]=1;g++}const by=box(m,w,h,Math.round(Math.max(w,h)*.012)),X=new Uint32Array(w),Y=new Uint32Array(h);let n=0;
for(let i=0;i<N;i++)if(p[i]>.15&&by[i]<.0001){n++;X[i%w]++;Y[i/w|0]++}if(!g||n<g*.004)return{bb,risk:false};
const lo=(v,t)=>{const i=v.findIndex(q=>q>t);return i<0?1:i/v.length},hi=(v,t)=>{let i=v.length;while(i&&v[i-1]<=t)i--;return i/v.length};
return{bb:[Math.min(bb[0],lo(X,h*.006)),Math.min(bb[1],lo(Y,w*.006)),Math.max(bb[2],hi(X,h*.006)),Math.max(bb[3],hi(Y,w*.006))],risk:n>g*.015}}
function blend(d,m,gain,bg,ghost){for(let i=0;i<d.length;i+=4){const a=bg?Math.max(m[i]/255,ghost||0):1;for(let c=0;c<3;c++)d[i+c]=Math.min(255,d[i+c]*gain)*a+CREAM[c]*(1-a)}}
async function derive(id,max){const f=ed(id),k=K[f.m],e=k?f:flags(),bm=await createImageBitmap(P[id].full),W=bm.width,H=bm.height;let[x0,y0,x1,y1]=e.crop?k.bb:[0,0,1,1];if(e.crop){const m=(e.bg?.035:k.risk&&!k.edited?.15:.06)*Math.max((x1-x0)*W,(y1-y0)*H);x0=Math.max(0,x0-m/W);x1=Math.min(1,x1+m/W);y0=Math.max(0,y0-m/H);y1=Math.min(1,y1+m/H)}
const sw=(x1-x0)*W,sh=(y1-y0)*H,s=Math.min(1,max/Math.max(sw,sh)),c=cvs(Math.max(1,Math.round(sw*s)),Math.max(1,Math.round(sh*s))),g=ctx(c);g.imageSmoothingQuality='high';g.drawImage(bm,x0*W,y0*H,sw,sh,0,0,c.width,c.height);bm.close?.();
if(e.bg||e.light){const mb=await createImageBitmap(k.b),mc=cvs(c.width,c.height),q=ctx(mc);q.imageSmoothingQuality='high';q.drawImage(mb,x0*k.w,y0*k.h,(x1-x0)*k.w,(y1-y0)*k.h,0,0,c.width,c.height);const d=px(c);blend(d.data,px(mc).data,e.light?k.gain:1,e.bg);g.putImageData(d,0,0)}return turnCv(c,f.turn)}
// photos that still need a cut-out, and photos whose edited preview is out of date
const needs=id=>{const e=ed(id),k=K[e.m];return!cutOff&&(k?stale(k):on(e)||S.look.auto&&!e.hand&&!e.old)};
const pend=()=>S.pages.flatMap(p=>p.pics).filter(id=>{const v=vkey(ed(id));return needs(id)||v&&D[id]?.key!==v});
function paint(id){const p=at(id);if(!p)return;if(step==='pics'){const b=document.querySelector(`[data-ph="${id}"]`);if(b){b.firstElementChild.src=view(id).url;b.closest('.card').querySelector('.chk').innerHTML=chk(p)}}if(step==='info')redraw(p);if(step==='out'&&M){const el=$('all').children[S.pages.indexOf(p)+1];if(el)el.outerHTML=svg(p,'Page')}}
const doubt=id=>{const e=ed(id),k=K[e.m];return k&&!k.edited&&(unsafe(k,'bg')?!e.bg&&S.look.bg?2:e.bg?1:0:e.bg&&k.unc>.075?1:0)};
const chk=p=>p.pics.map((id,n)=>{const d=doubt(id);return d?`<button data-a="photo" data-id="${id}">${p.pics.length>1?(n?'Right: ':'Left: '):''}${d>1?'background kept':'check cut-out'}</button>`:''}).join('')+p.pics.map((id,n)=>askTurn(id)?`<span class="row">${p.pics.length>1?(n?'Right: ':'Left: '):''}check rotation<button data-a="turnup" data-id="${id}">Turn upright</button><button data-a="turnok" data-id="${id}">It is fine</button></span>`:'').join('');
const askTurn=id=>{const e=ed(id),k=K[e.m];return S.look.auto&&!e.hand&&!e.old&&k?.sure===1};
function look(){for(const k of[...LOOK,'auto'])$('l_'+k).checked=!!S.look[k];const n=pend().length;$('lookT').textContent=n?`Improving photos, ${n} left…`:cutOff?'Photo tools could not load here. Your original photos are used.':''}
function work(){return working??=(async()=>{await null;let turned=0;try{for(;;){const id=pend()[0];if(!id)break;look();await wait();const e=ed(id);
if(needs(id)){const key='a'+MASKV+id;if(!K[key]){try{K[key]=await findMask(id);put('m:'+key,K[key]).catch(lost)}catch(x){console.warn(x);cutOff=true;for(const j in S.ed)if(!K[S.ed[j].m])for(const k of LOOK)S.ed[j][k]=false;continue}}
const f=ed(id),was=K[f.m],t=f.turn;if(was?.unc>.25&&!f.bg&&!f.crop){f.bg=S.look.bg;f.crop=S.look.crop}f.m=key;for(const k of['crop','bg'])if(unsafe(K[key],k))f[k]=false;autoTurn(f);if(f.turn!==t)turned++;dirty=true}
const f=ed(id),key=vkey(f);if(key){const c=await derive(id,640),b=await toBlob(c,.85);if(D[id])URL.revokeObjectURL(D[id].url);D[id]={key,w:c.width,h:c.height,url:URL.createObjectURL(b)}}paint(id);if(dirty){dirty=false;touch()}}}finally{working=null;look()}if(turned)say(`${turned} photo${turned>1?'s were':' was'} turned upright. If one is wrong, tap it and choose Rotate.`)})()}

// one photo at a time, with a brush for leftovers
let E=null;
async function openEd(id){await work();const e={...flags(),...ed(id)},bm=await createImageBitmap(P[id].full),b=turnCv(fitCv(bm,900),e.turn);bm.close?.();const w=b.width,h=b.height,mc=cvs(w,h),g=ctx(mc);if(K[e.m]){const mb=await createImageBitmap(K[e.m].b);g.drawImage(turnCv(fitCv(mb,900),e.turn),0,0,w,h)}else{g.fillStyle='#fff';g.fillRect(0,0,w,h)}
E={id,e,b,mc,w,h,mode:'view',hist:[],gain:K[e.m]?.gain||1,bb:turnBox(K[e.m]?.bb||[0,0,1,1],e.turn),unc:K[e.m]?.unc??0,ch:false};const c=$('edC');c.width=w;c.height=h;for(const k of LOOK)$('e_'+k).checked=e[k];$('e_orig').checked=false;mode('view');$('ed').showModal()}
function mode(m){E.mode=m;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));$('edC').style.cursor=m==='view'?'default':'crosshair';$('edC').style.touchAction=m==='view'?'auto':'none';if(m!=='view'){E.e.bg=$('e_bg').checked=true;$('e_orig').checked=false}showEd()}
function showEd(){if(!E||E.raf)return;E.raf=requestAnimationFrame(()=>{if(!E)return;E.raf=0;const g=ctx($('edC')),d=px(E.b),o=$('e_orig').checked;if(!o)blend(d.data,px(E.mc).data,E.e.light?E.gain:1,E.e.bg,E.mode==='add'?.35:0);g.putImageData(d,0,0);if(E.e.crop&&!o&&!E.ch){const[a,b,c,f]=E.bb;g.setLineDash([10,7]);g.lineWidth=2;g.strokeStyle='#3f79b5';g.strokeRect(a*E.w,b*E.h,(c-a)*E.w,(f-b)*E.h)}$('edU').disabled=!E.hist.length})}
{const c=$('edC');let last=null;const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*E.w,(e.clientY-r.top)/r.height*E.h]},stroke=(a,b)=>{const g=ctx(E.mc);g.strokeStyle=E.mode==='add'?'#fff':'#000';g.lineCap='round';g.lineWidth=+$('e_size').value*Math.max(E.w,E.h)/900;g.beginPath();g.moveTo(...a);g.lineTo(b[0]+.01,b[1]);g.stroke();E.ch=true;showEd()};
c.addEventListener('pointerdown',e=>{if(!E||E.mode==='view')return;e.preventDefault();c.setPointerCapture(e.pointerId);E.hist.push(px(E.mc));if(E.hist.length>12)E.hist.shift();last=pt(e);stroke(last,last)});
c.addEventListener('pointermove',e=>{if(!last||!E)return;const p=pt(e);stroke(last,p);last=p});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>last=null)}
$('ed').addEventListener('close',()=>{E=null});
$('ed').addEventListener('change',e=>{if(!E)return;const k=e.target.id.slice(2);if(LOOK.includes(k))E.e[k]=e.target.checked;showEd()});
$('ed').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!E)return;if(b.dataset.m)return mode(b.dataset.m);const x=b.dataset.e;
if(x==='undo'&&E.hist.length){ctx(E.mc).putImageData(E.hist.pop(),0,0);showEd()}
if(x==='cancel')$('ed').close();
if(x==='ok'){const q=E;mark();const e2={...q.e};if(q.ch||(on(e2)&&!K[e2.m])){const mc=turnCv(q.mc,-e2.turn),m=px(mc).data,a=new Uint8ClampedArray(q.w*q.h);for(let i=0;i<a.length;i++)a[i]=m[i*4];const key='e'+uid();K[key]={...await maskRec(a,mc.width,mc.height,px(turnCv(q.b,-e2.turn)).data,0,q.ch),up:K[e2.m]?.up||0,sure:K[e2.m]?.sure||0,v:MASKV};put('m:'+key,K[key]).catch(lost);e2.m=key}else if(K[e2.m]&&!K[e2.m].edited&&doubt(q.id)){const key='e'+uid();K[key]={...K[e2.m],edited:true};put('m:'+key,K[key]).catch(lost);e2.m=key}
S.ed[q.id]=e2;$('ed').close();sel=null;render();touch();work()}});
