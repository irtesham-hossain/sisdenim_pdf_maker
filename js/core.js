const $=i=>document.getElementById(i),uid=()=>Math.random().toString(36).slice(2,11),copy=o=>JSON.parse(JSON.stringify(o)),wait=()=>new Promise(r=>setTimeout(r));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const INF=['style','comp','code'],LAB={style:'Style name',comp:'Composition',code:'Fabric code',price:'FOB price'};
// S.info holds the text for each picture, so it follows the picture when pages are rearranged
let S={name:'',q:'email',mode:'colour',pages:[],info:{},ed:{},look:{crop:true,light:true,bg:true,auto:true}},P={},step='pics',sel=null,drag=null,undo=[],M=null,dls=null,busy=false,mt;
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
// jsPDF needs the fonts as base64 text. The page itself gets them from css/style.css
const FONTS={},FONT_FILES={R:'Inter-Regular',B:'Inter-Bold',L:'Lora-Regular'};
const loadFonts=()=>Promise.all(Object.entries(FONT_FILES).map(async([k,n])=>{const r=await fetch(`fonts/${n}.ttf`);if(!r.ok)throw Error(n);const u=await b64(await r.blob());FONTS[k]=u.slice(u.indexOf(',')+1)}));
const say=(t,stay)=>{clearTimeout(mt);$('msg').textContent=t;$('msg').hidden=!t;if(t&&!stay)mt=setTimeout(()=>$('msg').hidden=true,6000)};
