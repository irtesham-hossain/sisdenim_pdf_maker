// actions
let typed=null,codeWas='';
document.addEventListener('focusin',e=>{typed=null;if(e.target.dataset.k==='code')codeWas=e.target.value});
document.addEventListener('input',e=>{const t=e.target,{i,k,s}=t.dataset;if(k){if(typed!==t){mark();typed=t}S.info[i][k]=t.value;const p=at(i);if(k!=='price'&&p.same&&p.pics[1])S.info[p.pics[1]][k]=t.value;redraw(p);touch()}else if(s){if(typed!==t){mark();typed=t}S[s]=t.value;touch();if(s==='name'&&M)$('all').firstElementChild.outerHTML=svg('cover','Page 1')}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.l){mark();const k=t.dataset.l;S.look[k]=t.checked;cutOff=false;for(const id of S.pages.flatMap(p=>p.pics)){const f=ed(id);if(k==='auto'){if(t.checked)delete f.old;autoTurn(f)}else f[k]=t.checked&&!unsafe(K[f.m],k)}render();touch();work();return}
if(t.dataset.k){const{i,k}=t.dataset;if(k!=='price'&&k!=='style'){fabricTyped(i,k,codeWas);if(k==='code')codeWas=t.value}hints()}
if(t.id==='mode'){S.mode=t.value;touch()}
if(t.id==='only')list();
if(t.id==='f_pics'&&t.files.length){const f=[...t.files];t.value='';add(f)}
if(t.id==='f_xl'&&t.files.length){const f=t.files[0];t.value='';openExcel(f)}
if(t.id==='f_bk'&&t.files.length){const f=t.files[0];t.value='';restore(f)}
if(t.dataset.a2==='same'){const p=S.pages.find(p=>p.id===t.closest('[data-pg]').dataset.pg);mark();p.same=t.value==='1';if(p.same)INF.forEach(k=>S.info[p.pics[1]][k]=S.info[p.pics[0]][k]);const i=S.pages.indexOf(p);t.closest('.it').outerHTML=card(p,i);$('same_'+p.id).focus();touch()}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');const cd=e.target.closest('.card');
if(b?.dataset.go){step=b.dataset.go;sel=null;render();scrollTo(0,0);return}
if(busy&&b?.dataset.a)return say('Please wait for the current job to finish.');
if(b?.dataset.ph){const x=b.dataset.ph;if(!sel)sel=x;else{if(sel!==x)swap(sel,x);sel=null;touch()}return render()}
const a=b?.dataset.a,pid=b?.closest('[data-pg]')?.dataset.pg,p=S.pages.find(q=>q.id===pid),i=S.pages.indexOf(p);
if(!a){if(cd&&sel){move(sel,S.pages.find(q=>q.id===cd.dataset.pg));sel=null;render();touch()}return}
if(a==='pdf'||a==='ppt'||a==='bk')return exportAs(a);
if(a==='photo'){const id=b.dataset.id||sel;busy=false;say(pend().length?'Finishing the photo improvements first…':'');try{await openEd(id);say('')}catch{say('This photo could not be opened for editing.')}return}
if(a==='undo'){if(undo.length)S=JSON.parse(undo.pop());typed=null;sel=null}
if(a==='sort'){mark();S.pages=group(S.pages.flatMap(q=>q.pics),S.mode);say('Pictures sorted again. Undo brings the old pages back.')}
if(a==='pm'){mark();const j=i+ +b.dataset.d;[S.pages[i],S.pages[j]]=[S.pages[j],S.pages[i]]}
if(a==='split')move(p.pics[1],null);
if(a==='join')move(S.pages[i+1].pics[0],p);
if(a==='here'){move(sel,p);sel=null}
if(a==='alone'){if(!sel)return say('Tap a picture first, or drag one here.');if(at(sel).pics.length>1)move(sel,null);sel=null}
if(a==='unsel')sel=null;
if(a==='rm'){mark();const q=at(sel);q.pics.splice(q.pics.indexOf(sel),1);q.same=true;tidy();sel=null;say('Picture deleted. Undo brings it back.')}
if(a==='rot'){mark();const f=ed(sel);f.turn=(f.turn+1)%4;f.hand=true}
if(a==='turnup'||a==='turnok'){mark();const f=ed(b.dataset.id);if(a==='turnup')f.turn=K[f.m].up;f.hand=true}
if(a==='above'){mark();const src=S.pages[i-1].pics[0];for(const x of p.same?p.pics:[p.pics[0]])INF.forEach(k=>S.info[x][k]=S.info[src][k]);if(p.pics.length>1&&!p.same)p.same=same(...p.pics)}
if(a==='fix'){step='info';$('only').checked=true;scrollTo(0,0)}
if(a==='fresh'){mark();S={...S,name:'',pages:[],info:copy(S.info)};step='pics';say('New catalogue started. Undo brings the last one back.')}
render();touch();work()});
document.addEventListener('dragstart',e=>{const x=e.target.closest?.('[data-ph]');if(x){drag=x.dataset.ph;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','picture')}});
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'))});
const isF=e=>e.dataTransfer?.types?.includes('Files')&&!drag;
document.addEventListener('dragover',e=>{if(isF(e)){e.preventDefault();$('drop').classList.add('on')}else if(drag){const c=e.target.closest?.('.card,.new');document.querySelectorAll('.over').forEach(x=>x!==c&&x.classList.remove('over'));if(c){e.preventDefault();c.classList.add('over')}}});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('drop').classList.remove('on')});
document.addEventListener('drop',e=>{if(isF(e)){e.preventDefault();$('drop').classList.remove('on');step='pics';render();return add(e.dataTransfer.files)}if(!drag)return;const c=e.target.closest('.card,.new');if(!c)return;e.preventDefault();const ph=e.target.closest('[data-ph]')?.dataset.ph,d=drag,to=S.pages.find(q=>q.id===c.dataset.pg);drag=null;
if(!to){if(at(d).pics.length>1)move(d,null)}else if(to!==at(d)&&to.pics.length<2)move(d,to);else if(ph)swap(d,ph);else move(d,to);sel=null;render();touch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sel){sel=null;render()}});
