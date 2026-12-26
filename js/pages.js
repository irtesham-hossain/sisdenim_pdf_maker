// page design, in inches on a 13.333 x 7.5 slide. One list of shapes feeds the preview, PDF and PowerPoint
const W=13.333,H=7.5,INK='#1c1d1b',SAGE='#aab2a6',NAVY='#1b2f45',BG='#f2efe6';
const FN={R:['CInter','normal'],B:['CInter','bold'],L:['CLora','normal']};
const tw=(s,z,f)=>{M.setFont(...FN[f]);return M.getStringUnitWidth(s)*z/72};
function wrap(s,w,z,f){const out=[];let l='';for(let q of String(s).trim().split(/\s+/)){while(tw(q,z,f)>w){let n=q.length;while(n>1&&tw(q.slice(0,n),z,f)>w)n--;if(l){out.push(l);l=''}out.push(q.slice(0,n));q=q.slice(n)}const t=l?l+' '+q:q;if(tw(t,z,f)>w){out.push(l);l=q}else l=t}out.push(l);return out}
const usd=v=>{const s=String(v).trim(),n=parseFloat(s);if(!isFinite(n))return'';const d=(s.split('.')[1]||'').length;return'$'+n.toFixed(Math.max(2,Math.min(4,d)))};
function T(o,p,x,y,w,z,f,e={}){p=p.filter(Boolean);if(!p.length)return y;const lh=e.lh||1.45;let ls;for(;;z-=.5){ls=p.flatMap(s=>wrap(s,w,z,f));if(!e.max||z<=8||ls.length*z*lh/72<=e.max)break}o.push({t:'t',p,ls,x,y,w,z,f,lh,a:e.a||'l',c:e.c||INK});return y+ls.length*z*lh/72}
const Rc=(o,x,y,w,h,c)=>o.push({t:'r',x,y,w,h,c});
function Im(o,id,x,y,w,h,ax=.5){const p=view(id),k=Math.min(w/p.w,h/p.h),b={t:'i',id,w:p.w*k,h:p.h*k};b.x=x+(w-b.w)*ax;b.y=y+(h-b.h)/2;o.push(b);return b}
const lines=i=>INF.map(k=>S.info[i][k].trim()&&`${LAB[k].toUpperCase()}: ${S.info[i][k].trim()}`),price=i=>usd(S.info[i].price)&&'FOB PRICE: '+usd(S.info[i].price);
const foot=o=>T(o,[[CO.line,CO.mail,CO.phone].join('  |  ')],1,7.13,W-2,8.5,'R',{a:'c',c:'#4c524b'});
function sheet(p){const o=[];Rc(o,0,0,W,H,BG);
if(p==='cover'){Rc(o,9,0,2.2,3.75,SAGE);Rc(o,11.133,3.75,2.2,3.75,SAGE);T(o,['PRODUCT','PRESENTATION'],1,1.75,8,46,'B',{lh:1.08});if(S.name.trim())T(o,[S.name],1,3.35,7.6,22,'L',{max:.9});T(o,['PRESENTED BY'],1,4.55,6,12,'R',{c:NAVY});T(o,[CO.presenter],1,4.85,6,18,'B',{c:NAVY});T(o,[CO.company],1,5.3,7,18,'R')}
else if(p==='end'){Rc(o,3.6,.9,2.95,2.9,SAGE);Rc(o,6.55,3.2,2.95,2.4,SAGE);T(o,['THANKS'],1,2.35,W-2,88,'R',{a:'c',lh:1.2});Rc(o,3.4,5.95,6.53,.85,NAVY);T(o,[CO.line],3.4,6.08,6.53,12,'B',{a:'c',c:'#ffffff'});T(o,[CO.mail+'   |   '+CO.phone],3.4,6.4,6.53,10.5,'R',{a:'c',c:'#ffffff'})}
else{const[a,b]=p.pics;
if(!b){Im(o,a,.55,.55,5.9,6.3);T(o,['PRODUCT','DETAILS'],7.1,.75,5.6,40,'L',{lh:1.08});const y=T(o,lines(a),7.1,2.75,5.6,18,'B',{max:2.7,lh:1.6});T(o,[price(a)],7.1,y+.18,5.6,22,'B',{c:NAVY})}
else if(p.same){for(const[i,x]of[[a,.5],[b,8.983]]){const m=Im(o,i,x,.55,3.85,5.75);T(o,[price(i)],x,m.y+m.h+.1,3.85,15,'B',{a:'c',c:NAVY})}T(o,['PRODUCT','DETAILS'],4.75,.75,3.85,36,'L',{lh:1.08});T(o,lines(a),4.75,2.75,3.85,15,'B',{max:3.4,lh:1.6})}
else{T(o,['PRODUCT DETAILS'],.5,.4,W-1,32,'L',{a:'c',lh:1.1});Rc(o,W/2-.005,1.4,.01,5.3,SAGE);for(const[i,x]of[[a,.5],[b,6.95]]){Im(o,i,x,1.25,3.15,5.5);const y=T(o,lines(i),x+3.35,1.75,2.53,13,'B',{max:3.6,lh:1.55});T(o,[price(i)],x+3.35,y+.15,2.53,15,'B',{c:NAVY})}}}
if(p!=='end')foot(o);return o}
const sheets=()=>['cover',...S.pages,'end'];
const svg=(p,l)=>`<svg class="pg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(l)}">`+sheet(p).map(o=>o.t==='r'?`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="${o.c}"/>`:o.t==='i'?`<image x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" href="${view(o.id).url}"/>`:o.ls.map((s,n)=>`<text x="${o.a==='c'?o.x+o.w/2:o.x}" y="${base(o,n)}" font-size="${o.z/72}" font-family="${FN[o.f][0]}" font-weight="${o.f==='B'?700:400}" fill="${o.c}" text-anchor="${o.a==='c'?'middle':'start'}">${esc(s)}</text>`).join('')).join('')+'</svg>';
const base=(o,n)=>o.y+(n*o.lh+o.lh/2+.36)*o.z/72;
