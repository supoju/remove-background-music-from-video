import {build} from 'esbuild'
import {copyFile} from 'node:fs/promises'
await build({entryPoints:['scripts/separation.mjs'],outfile:'dist/engine/separate.js',external:['node:*'],platform:'browser',bundle:true,format:'esm',minify:true})
for(const ext of ['wasm','mjs']){
 const name='ort-wasm-simd-threaded.'+ext
 await copyFile('node_modules/onnxruntime-web/dist/'+name,'dist/engine/'+name.replace('.mjs','.js'))
}
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
const path='/audiojs/mrx/resolve/dedc823a0bea2ed085d19e8b7f32589d35169ee8/mrx.int8.onnx'
const valid=b=>createHash('sha256').update(b).digest('hex')==='d876c92d224f5d8cd2207d528b23369da895a6de71fb24132416fcb16f9f8424'
await mkdir('.cache',{recursive:true})
const cache='.cache/mrx.onnx'
let bytes=await readFile(cache).catch(()=>Buffer.alloc(0))
// Reuse the deployed parts on cold builds, with the pinned upstream as fallback.
for(const [host,paths] of [
 ['removemusic.org',['/engine/mrx-0.bin','/engine/mrx-1.bin']],
 ['huggingface.co',[path]],
 ['hf-mirror.com',[path]],
]){
 if(valid(bytes)) break
 try {
 bytes=Buffer.concat(paths.map(part=>execFileSync('curl',['-fsSL','--retry','1','--connect-timeout','12','--max-time','120','https://'+host+part],{maxBuffer:40000000})))
 if(valid(bytes)) await writeFile(cache,bytes)
 } catch {console.warn('Model unavailable from '+host)}
}
if(!valid(bytes)) throw Error('Cannot obtain verified MRX model')
for(let i=0;i<2;i++) await writeFile(`dist/engine/mrx-${i}.bin`,bytes.subarray(i*16000000,(i+1)*16000000))
