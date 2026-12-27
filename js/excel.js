// Fill from Excel. The file is read in the browser and is never uploaded
const HEAD={
style:['stylename','style','styleno','stylenumber','stylecode','styleref','styleid','article','articleno','articlenumber','articlename','itemname','item','itemno','productname','product','design','designname','designno','model','name'],
comp:['composition','fabriccomposition','compositions','comp','fabriccontent','content','fibercontent','fibrecontent','fibercomposition','fibrecomposition','materialcomposition','fabricdetails','material'],
code:['fabriccode','fabricno','fabricnumber','fabricref','fabricreference','fabricid','fabricarticle','fabricarticleno','fabriccodeno','fabcode','millcode','code'],
price:['fobprice','fob','fobusd','fobpriceusd','fobpriceinusd','usdfob','fobunitprice','fobpc','fobpricepc','pricefob','unitprice','unitpriceusd','priceusd','usd','price']};
const squash=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const cell=v=>v==null||typeof v==='boolean'?'':v instanceof Date?v.toISOString().slice(0,10):typeof v==='number'?String(+v.toFixed(6)):str(v).trim().replace(/\s+/g,' ');
function csv(t){t=t.replace(/^\uFEFF/,'');const top=t.split(/\r?\n/,1)[0],d=[',',';','\t'].sort((a,b)=>top.split(b).length-top.split(a).length)[0],out=[[]];let c='',q=false;
for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x!=='"')c+=x;else if(t[i+1]==='"'){c+=x;i++}else q=false}else if(x==='"'&&!c)q=true;else if(x===d){out.at(-1).push(c);c=''}else if(x==='\n'){out.at(-1).push(c);c='';out.push([])}else if(x!=='\r')c+=x}
out.at(-1).push(c);return out}
const FOREIGN=/€|£|¥|₹|৳|\b(eur|euro|gbp|bdt|taka|tk|inr|cny|rmb)\b/i;
// '$4.50/pc' gives '4.5'. Returns '' for no price and null for one that cannot be used
function money(v){const s=cell(v);if(!s)return'';if(FOREIGN.test(s))return null;const m=s.match(/\d[\d.,]*/g);if(!m||m.length>1||/-\s*\$?\s*\d/.test(s))return null;let n=m[0].replace(/[.,]$/,'');n=/^\d+,\d{1,2}$/.test(n)?n.replace(',','.'):n.replace(/,/g,'');return +n>0?String(+(+n).toFixed(4)):null}
// finds the heading row, then one entry per style
function readRows(sheets){let best=null;for(const rows of sheets)rows.slice(0,30).forEach((r,y)=>{const h=r.map(squash),c={};for(const k in HEAD){const n=HEAD[k].find(n=>h.includes(n));if(n)c[k]=h.indexOf(n)}
if(c.comp===undefined||c.code===undefined){const x=h.indexOf('fabric');if(x>=0){const pct=rows.slice(y+1,y+30).some(q=>/%/.test(cell(q[x])));if(pct&&c.comp===undefined)c.comp=x;else if(!pct&&c.code===undefined)c.code=x}}
const n=Object.keys(c).length;if(c.style!==undefined&&n>1&&n>(best?.n||0))best={rows,y,c,n,foreign:c.price!==undefined&&FOREIGN.test(cell(r[c.price]))}});if(!best)return null;
const by=new Map,clash=new Set,noPrice=new Set;let unnamed=0;const{rows,y,c,foreign}=best;
for(const r of rows.slice(y+1)){const v={style:cell(r[c.style]),comp:cell(r[c.comp]),code:cell(r[c.code]),price:''},k=squash(v.style),m=foreign&&cell(r[c.price])?null:money(r[c.price]);
if(m===null)noPrice.add(v.style||'a row with no name');v.price=m||'';if(!k){if(v.comp||v.code||v.price)unnamed++;continue}if(!v.comp&&!v.code&&!v.price&&m!==null)continue;
const o=by.get(k);if(!o)by.set(k,v);else for(const f of['comp','code','price']){if(o[f]&&v[f]&&squash(o[f])!==squash(v[f])||f==='price'&&o[f]&&v[f]&&o[f]!==v[f])clash.add(k);o[f]||=v[f]}}
return{by,clash,noPrice:[...noPrice],unnamed,cols:c,heads:Object.fromEntries(Object.entries(c).map(([k,x])=>[k,cell(rows[y][x])]))}}
// words in a file name that say which photo it is, not which style
const VIEW=/^(\d+|front|back|side|detail|details|close|closeup|full|flat|copy|edited|final|img|image|photo|pic|left|right|inside)$/;
const styleKeys=name=>{const w=String(name).replace(/\.[a-z0-9]{2,5}$/i,'').normalize('NFKC').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean),o=[w.join('')];while(w.length>1&&VIEW.test(w.at(-1))){w.pop();o.push(w.join(''))}return o};
// a style name already typed wins over the file name
const findRow=(id,by)=>[squash(S.info[id].style),...styleKeys(P[id].name)].find(k=>k&&by.has(k))||'';
let XL=null;
async function openExcel(file){if(busy)return;if(!S.pages.length)return say('Add your pictures first, then fill in the details from Excel.');if(/\.xls$/i.test(file.name))return say('This is an old Excel file. In Excel choose Save As, pick .xlsx, then try again.',1);
busy=true;say('Reading the file…',1);try{let sh;if(/\.(csv|tsv|txt)$/i.test(file.name))sh=[csv(await file.text())];else{if(!window.readXlsxFile)try{await lib('https://cdn.jsdelivr.net/npm/read-excel-file@9.3.32/bundle/read-excel-file.min.js')}catch{busy=false;return say('The Excel reader did not load. Check your internet connection and try again.',1)}
const r=await readXlsxFile(file);sh=r[0]?.data?r.map(s=>s.data):[r]}
const t=readRows(sh);busy=false;if(!t)return say('No headings found. The sheet needs a Style name column and at least one of Composition, Fabric code or FOB price.',1);if(!t.by.size)return say('The headings were found, but there are no styles under them.',1);
XL={...t,pick:{}};for(const id of S.pages.flatMap(p=>p.pics)){const k=findRow(id,t.by);XL.pick[id]=t.clash.has(k)?'':k}say('');$('x_rep').checked=false;showExcel();$('xl').showModal()}catch(e){console.warn(e);busy=false;say('This file could not be read. Choose an .xlsx or .csv file.',1)}}
function showExcel(){const ids=S.pages.flatMap(p=>p.pics),un=ids.filter(i=>!XL.pick[i]),names=k=>k.map(x=>esc(XL.by.get(x).style)).join(', '),used=new Set(Object.values(XL.pick)),spare=[...XL.by.keys()].filter(k=>!used.has(k)&&!XL.clash.has(k)),miss=INF.concat('price').filter(k=>XL.cols[k]===undefined);
const opts=[...XL.by].filter(([k])=>!XL.clash.has(k)).map(([k,v])=>`<option value="${esc(k)}">${esc(v.style)}</option>`).join('');
$('xlB').innerHTML=`<p><b>${ids.length-un.length} of ${ids.length} photos match a style in the file.</b></p>`+`<p>Columns used: ${INF.concat('price').filter(k=>XL.heads[k]).map(k=>`${LAB[k]} from “${esc(XL.heads[k])}”`).join(', ')}.</p>`+(miss.length?`<p>No column found for: ${miss.map(k=>LAB[k]).join(', ')}.</p>`:'')
+(XL.clash.size?`<p class="need">These styles appear more than once with different details, so they are skipped: ${names([...XL.clash])}.</p>`:'')
+(XL.noPrice.length?`<p class="need">The price could not be used for: ${esc(XL.noPrice.join(', '))}. Prices must be one USD amount.</p>`:'')
+(XL.unnamed?`<p>${XL.unnamed} row${XL.unnamed>1?'s have':' has'} no style name and ${XL.unnamed>1?'are':'is'} skipped.</p>`:'')
+(spare.length?`<p>In the file but with no photo: ${names(spare)}.</p>`:'')
+`<details ${un.length?'open':''}><summary>Check or change the matches</summary><div class="xm">${[...un,...ids.filter(i=>XL.pick[i])].map(i=>`<label><img alt="" src="${view(i).url}"><span>${esc(P[i].name||'Picture')}<select data-x="${i}"><option value="">Do not fill</option>${opts}</select></span></label>`).join('')}</div></details>`;
for(const s of $('xlB').querySelectorAll('select'))s.value=XL.pick[s.dataset.x];$('x_ok').disabled=un.length===ids.length}
function fillExcel(){const rep=$('x_rep').checked;mark();let n=0;
// a code listed with two compositions is not remembered
const seen={};for(const[k,v]of XL.by)if(!XL.clash.has(k)&&v.code&&v.comp){const c=fkey(v.code);seen[c]=seen[c]===undefined||squash(seen[c].comp)===squash(v.comp)?v:null}
for(const v of Object.values(seen))if(v)learn(v.code,v.comp,true);saveFab();
for(const[id,k]of Object.entries(XL.pick)){const v=XL.by.get(k),f=S.info[id],p=at(id);if(!v||!f||!p)continue;const was=JSON.stringify(f),other=!rep&&f.code.trim()&&v.code&&fkey(f.code)!==fkey(v.code),newCode=rep&&v.code&&fkey(f.code)!==fkey(v.code);
for(const x of['style','code','price'])if(v[x]&&(rep||!String(f[x]).trim()))f[x]=v[x];
// keep code and composition a pair: never one from the file beside a different one typed here
if(newCode&&!v.comp)f.comp=known(f.code);else if(v.comp&&!other&&(rep||!f.comp.trim()))f.comp=v.comp;if(!f.comp.trim())f.comp=known(f.code);if(JSON.stringify(f)!==was)n++}
for(const p of S.pages)if(p.pics.length>1)p.same=same(...p.pics);$('xl').close();render();touch();say(n?`Details filled for ${n} photo${n>1?'s':''}. Undo reverses it.`:'Nothing to fill. Those boxes already have text.')}
$('xl').addEventListener('change',e=>{const x=e.target.dataset.x;if(x){XL.pick[x]=e.target.value;$('x_ok').disabled=!Object.values(XL.pick).some(Boolean);$('xlB').querySelector('b').textContent=`${Object.values(XL.pick).filter(Boolean).length} of ${Object.keys(XL.pick).length} photos match a style in the file.`}});
$('xl').addEventListener('click',e=>{const x=e.target.closest('button')?.dataset.xl;if(x==='ok')fillExcel();if(x==='cancel')$('xl').close()});
$('xl').addEventListener('close',()=>XL=null);
