// fabric memory: a fabric code and its composition, kept in this browser across catalogues. Prices are never kept
let FAB=Object.create(null);
const fkey=c=>String(c??'').trim().toLowerCase().replace(/\s+/g,' '),known=c=>FAB[fkey(c)]?.comp||'';
const saveFab=()=>put('fabrics',FAB).catch(()=>{});
function learn(code,comp,replace){code=str(code).trim();comp=str(comp).trim();const k=fkey(code);if(!k||!comp||FAB[k]&&(!replace||FAB[k].comp===comp))return false;FAB[k]={code,comp};return true}
function loadFab(o){for(const f of Object.values(o&&typeof o==='object'?o:{}))learn(f?.code,f?.comp)}
// downloading a catalogue means its details are right, so codes not known yet are kept then
function learnAll(){let n=0;for(const i of S.pages.flatMap(p=>p.pics))n+=learn(S.info[i].code,S.info[i].comp);if(n)saveFab()}
// after a code or composition is typed. was: the code before this edit
function fabricTyped(id,k,was){const f=S.info[id],p=at(id);if(!p)return;
if(k==='comp'){if(learn(f.code,f.comp,true))saveFab();return}
const comp=known(f.code),old=known(was),kept=f.comp.trim();
if(comp&&comp!==kept&&(!kept||kept===old)){for(const i of p.same?p.pics:[id])S.info[i].comp=comp;const b=$('comp_'+id);if(b)b.value=comp;redraw(p);touch()}
// a composition left over from the last code is not learned for the new one
else if(!comp&&kept!==old&&learn(f.code,f.comp))saveFab()}
