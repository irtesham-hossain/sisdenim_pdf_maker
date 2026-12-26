// saving in this browser
const DB=new Promise(r=>{try{const q=indexedDB.open('catalogue-v2',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const put=async(k,v)=>{const d=await DB;if(!d)throw 0;return new Promise((y,n)=>{const t=d.transaction('kv','readwrite');v===undefined?t.objectStore('kv').delete(k):t.objectStore('kv').put(v,k);t.oncomplete=y;t.onerror=t.onabort=n})};
const all=async()=>{const d=await DB,o={};if(!d)return o;return new Promise(y=>{const q=d.transaction('kv').objectStore('kv').openCursor();q.onsuccess=()=>{const c=q.result;if(c){o[c.key]=c.value;c.continue()}else y(o)};q.onerror=()=>y(o)})};
let st,failed=false;const flush=()=>{clearTimeout(st);put('state',copy(S)).then(()=>{if(!failed)$('saved').textContent='Saved'},lost)};
const lost=()=>{failed=true;$('saved').textContent='Not saved';say('This browser could not save your work. Use Save backup on the Download step.',1)};
const touch=()=>{clearTimeout(st);st=setTimeout(flush,350)};addEventListener('pagehide',()=>flush());
const own=(id,p)=>{P[id]={...p,url:URL.createObjectURL(p.th)}};
const mark=()=>{undo.push(JSON.stringify(S));if(undo.length>40)undo.shift();$('undo').disabled=false};
