import {decode,rate} from './movie'
export type Result={parts:Float32Array[],original:Float32Array,offset:number}
export async function separate(file:Blob,start:number,end:number,signal:AbortSignal,update:(stage:'reading'|'loading'|'splitting',pct:number)=>void):Promise<Result>{
 update('reading',1)
 const data=await decode(file)
 signal.throwIfAborted()
 const original=data.slice(Math.round(start*rate),Math.round(end*rate))
 if(!original.length)throw Error('audio')
 update('loading',6)
 return new Promise((resolve,reject)=>{
 const engine=new Worker('/engine/separate.js',{type:'module'})
 function stop(){engine.terminate();signal.removeEventListener('abort',cancel)}
 function fail(message:string){stop();reject(Error(message))}
 function cancel(){fail('cancel')}
 signal.addEventListener('abort',cancel)
 engine.onerror=()=>fail('load')
 engine.onmessage=({data})=>{
 if(data.error)return fail(data.error)
 if(data.stage)return update('splitting',18)
 if(data.chunk)return update('splitting',18+Math.floor(data.chunk/data.totalChunks*80))
 if(data.parts){stop();resolve({parts:data.parts,original,offset:start})}
 }
 engine.postMessage(original)
 })
}
