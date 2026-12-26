// pictures
const toBlob=(c,q)=>new Promise((y,n)=>c.toBlob(b=>b?y(b):n(),'image/jpeg',q));
function fitCv(src,max,rot){const k=Math.min(1,max/Math.max(src.width,src.height)),w=Math.max(1,Math.round(src.width*k)),h=Math.max(1,Math.round(src.height*k)),c=document.createElement('canvas');c.width=rot?h:w;c.height=rot?w:h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);if(rot){g.translate(h,0);g.rotate(Math.PI/2)}g.drawImage(src,0,0,w,h);return c}
const lib=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=()=>{s.remove();n()};document.head.append(s)});
async function open_(f){try{return await createImageBitmap(f)}catch(e){if(!/hei[cf]/i.test(f.name+f.type))throw e;if(!window.heic2any)await lib('https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js');const b=await heic2any({blob:f,toType:'image/jpeg',quality:.92});return createImageBitmap(Array.isArray(b)?b[0]:b)}}
async function make(src,rot,name,size){const c=fitCv(src,2000,rot),t=fitCv(c,640);return{full:await toBlob(c,.88),th:await toBlob(t,.8),w:c.width,h:c.height,sig:sigOf(t),name,size}}
async function add(files){if(busy)return;files=[...files].filter(f=>/^image\//.test(f.type)||/\.(hei[cf]|jpe?g|png|webp)$/i.test(f.name));if(!files.length)return say('No pictures found. Choose JPG, PNG, WebP or HEIC files.');
busy=true;files.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));mark();const have=new Set(S.pages.flatMap(p=>p.pics).map(i=>P[i].name+P[i].size)),ids=[],bad=[];let n=0,dup=0;
for(const f of files){say(`Adding picture ${++n} of ${files.length}…`,1);if(have.has(f.name+f.size)){dup++;continue}
try{const b=await open_(f),p=await make(b,0,f.name,f.size);b.close?.();const id=uid();own(id,p);put('p:'+id,p).catch(lost);S.info[id]={style:'',comp:'',code:'',price:''};S.ed[id]=cutOff?flags():{...S.look};ids.push(id);have.add(f.name+f.size)}catch{bad.push(f.name)}await wait()}
S.pages.push(...group(ids,S.mode));busy=false;render();touch();work();
const m=[ids.length&&`${ids.length} picture${ids.length>1?'s':''} added and sorted.`,dup&&`${dup} already here, skipped.`,bad.length&&`Could not open ${bad.join(', ')}.`].filter(Boolean).join(' ');if(!failed)say(m,bad.length)}
