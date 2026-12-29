import separate from '@audio/neural-separate'
import * as ort from 'onnxruntime-web/wasm'
ort.env.wasm.numThreads = 1
ort.env.wasm.wasmPaths = {mjs:new URL('./ort-wasm-simd-threaded.js',self.location.href).href}
const sha='d876c92d224f5d8cd2207d528b23369da895a6de71fb24132416fcb16f9f8424'
async function load(){
 const [wasm,...parts]=await Promise.all(['ort-wasm-simd-threaded.wasm','mrx-0.bin','mrx-1.bin'].map(async name=>{
  const res=await fetch(`/engine/${name}`)
  if(!res.ok) throw Error("model")
  return res.arrayBuffer()
 }))
 ort.env.wasm.wasmBinary=wasm
 const bytes=await new Blob(parts).arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
 if(digest!==sha) throw Error('integrity')
 const engine=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']})
 return {inputs:engine.inputNames.map(name=>({name})),outputs:engine.outputNames.map(name=>({name})),run(feeds){
 return engine.run(Object.fromEntries(Object.entries(feeds).map(([name,t])=>[name,new ort.Tensor(t.type,t.data,t.dims)])))
 }}
}
let runtime
self.onmessage=async({data})=>{
 try{runtime??=await load()}catch(e){console.error(String(e));self.postMessage({error:'load'});return}
 try{
 self.postMessage({stage:'separate'})
 const {stems}=await separate([data],{sampleRate:44100,model:'mrx',session:()=>runtime,progress:p=>self.postMessage(p)})
 const parts=['dialogue','music','effects'].map(k=>stems[k][0])
 self.postMessage({parts},parts.map(t=>t.buffer))
 }catch(e){console.error(String(e));self.postMessage({error:'separation'})}
}
