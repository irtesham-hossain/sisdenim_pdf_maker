async function start(hot){let a={};try{a=await all()}catch{}for(const k in a)if(k.startsWith('p:')&&a[k]?.th&&a[k].sig)own(k.slice(2),a[k]);else if(k.startsWith('m:')&&a[k]?.b)K[k.slice(2)]=a[k];
loadFab(a.fabrics);const s=hot?.S||a.state;if(s)S=clean(s);if(hot?.step)step=hot.step;
if(!hot?.S){const u=new Set(S.pages.flatMap(p=>p.pics));for(const k in P)if(!u.has(k)){URL.revokeObjectURL(P[k].url);delete P[k];delete S.info[k];put('p:'+k).catch(()=>{})}const v=new Set(Object.values(S.ed).map(e=>e.m));for(const k in K)if(!v.has(k)){delete K[k];put('m:'+k).catch(()=>{})}}
try{await loadFonts();M=setup(new jspdf.jsPDF({unit:'in'}))}catch{say('The PDF tools did not load. Check your internet connection and reload.',1)}
render();work();navigator.storage?.persist?.().catch(()=>{});window.claude?.use?.('downloads').then(d=>dls=d)}
window.claude?.hot?.snapshot?.(()=>({S,step}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
