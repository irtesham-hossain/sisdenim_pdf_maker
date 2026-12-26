// Finds the garment in a 320 x 320 photo. Runs in the browser; no photo leaves the device.
// Model: U2-Net-p (Apache 2.0). Runtime: ONNX Runtime Web 1.17.3 (MIT).
importScripts('ort.js');
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('.',self.location.href).href;
let session;
onmessage=async({data:{n,px}})=>{try{
session??=await ort.InferenceSession.create(new Uint8Array(await(await fetch('u2netp.onnx')).arrayBuffer()),{executionProviders:['wasm']});
const S=320*320,x=new Float32Array(S*3),M=[.485,.456,.406],D=[.229,.224,.225];let mx=1;for(let i=0;i<S*4;i++)if(i%4<3&&px[i]>mx)mx=px[i];
for(let i=0;i<S;i++)for(let c=0;c<3;c++)x[c*S+i]=(px[i*4+c]/mx-M[c])/D[c];
const r=await session.run({[session.inputNames[0]]:new ort.Tensor('float32',x,[1,3,320,320])}),o=r[session.outputNames[0]].data;let a=1e9,b=-1e9;for(const v of o){if(v<a)a=v;if(v>b)b=v}
const m=new Uint8ClampedArray(S);for(let i=0;i<S;i++)m[i]=(o[i]-a)/(b-a||1)*255;postMessage({n,m},[m.buffer])}catch(e){postMessage({n,err:String(e)})}};
