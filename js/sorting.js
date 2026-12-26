// colour and pattern fingerprint of the garment in the middle of a photo
function sigOf(cv){const W=72,H=96,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(cv,cv.width*.2,cv.height*.2,cv.width*.6,cv.height*.6,0,0,W,H);
const d=g.getImageData(0,0,W,H).data,L=new Float32Array(W*H),l=Array(12).fill(0),ab=Array(100).fill(0),t=Array(8).fill(0),lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,f=x=>x>.008856?Math.cbrt(x):7.787*x+16/116,cl=(v,n)=>Math.max(0,Math.min(n-1,v));
const soft=(h,v,n,w)=>{const i=Math.floor(v),q=v-i;h[cl(i,n)]+=w*(1-q);h[cl(i+1,n)]+=w*q};
let mL=0,mA=0,mB=0,n=0;
for(let i=0;i<W*H;i++){const r=lin(d[i*4]),e=lin(d[i*4+1]),b=lin(d[i*4+2]),x=f((.4124*r+.3576*e+.1805*b)/.9505),y=f(.2126*r+.7152*e+.0722*b),z=f((.0193*r+.1192*e+.9505*b)/1.089);const Lv=L[i]=116*y-16,A=500*(x-y),B=200*(y-z);
soft(l,Lv/100*11,12,1);const a=(A+36)/8,bb=(B+36)/8,ia=Math.floor(a),ib=Math.floor(bb),qa=a-ia,qb=bb-ib;for(const[u,wu]of[[ia,1-qa],[ia+1,qa]])for(const[v,wv]of[[ib,1-qb],[ib+1,qb]])ab[cl(u,10)*10+cl(v,10)]+=wu*wv;mL+=Lv;mA+=A;mB+=B;n++}
for(let y=1;y<H;y++)for(let x=1;x<W;x++){const i=y*W+x;soft(t,Math.min(7,Math.hypot(L[i]-L[i-1],L[i]-L[i-W])/5),8,1)}
const nm=h=>{const s=h.reduce((a,b)=>a+b,0);return h.map(v=>+(v/s).toFixed(4))};return{l:nm(l),ab:nm(ab),t:nm(t),m:[mL/n,mA/n,mB/n].map(v=>+v.toFixed(1))}}
function dist(a,b){const cum=(p,q)=>{let s=0,o=0;p.forEach((v,i)=>{s+=v-q[i];o+=Math.abs(s)});return o},chi=(p,q)=>p.reduce((s,v,i)=>s+(v+q[i]?(v-q[i])**2/(v+q[i]):0),0)/2;return cum(a.l,b.l)/4+chi(a.ab,b.ab)+cum(a.t,b.t)/3}

// sorting into pages
const same=(a,b)=>INF.every(k=>(S.info[a][k]||'').trim()===(S.info[b][k]||'').trim());
const blank=i=>INF.every(k=>!S.info[i][k]);
function pg(pics){const p={id:uid(),pics,same:true};if(pics.length===2)join(p);return p}
function join(p){const[a,b]=p.pics;if(blank(b))INF.forEach(k=>S.info[b][k]=S.info[a][k]);else if(blank(a))INF.forEach(k=>S.info[a][k]=S.info[b][k]);p.same=same(a,b)}
function group(ids,mode){if(mode==='one')return ids.map(i=>pg([i]));if(mode==='two'){const o=[];for(let i=0;i<ids.length;i+=2)o.push(pg(ids.slice(i,i+2)));return o}
const c=[];ids.forEach((a,i)=>{for(let j=i+1;j<ids.length;j++){const d=dist(P[a].sig,P[ids[j]].sig)+.03*Math.min(4,j-i-1);if(d<.42)c.push([d,i,j])}});c.sort((x,y)=>x[0]-y[0]);const m={};for(const[,i,j]of c)if(m[i]===undefined&&m[j]===undefined){m[i]=j;m[j]=i}
return ids.flatMap((a,i)=>m[i]===undefined?[pg([a])]:m[i]>i?[pg([a,ids[m[i]]])]:[])}
const at=id=>S.pages.find(p=>p.pics.includes(id)),tidy=()=>{S.pages=S.pages.filter(p=>p.pics.length)};
function move(id,to){const from=at(id);if(to===from)return;if(to&&to.pics.length>1)return say('That page already has two pictures. Drop onto a picture to swap them.');mark();from.pics.splice(from.pics.indexOf(id),1);from.same=true;if(to){to.pics.push(id);join(to)}else S.pages.splice(S.pages.indexOf(from)+1,0,pg([id]));tidy()}
function swap(a,b){if(a===b)return;mark();const x=at(a),y=at(b),i=x.pics.indexOf(a),j=y.pics.indexOf(b);x.pics[i]=b;y.pics[j]=a;for(const p of[x,y])if(p.pics.length===2)p.same=same(...p.pics)}
const lacks=p=>{const o=[];const chk=(i,ks)=>ks.forEach(k=>{if(!String(S.info[i][k]).trim())o.push(LAB[k])});p.pics.forEach((i,n)=>{if(!n||!p.same)chk(i,INF);chk(i,['price'])});return[...new Set(o)]};
