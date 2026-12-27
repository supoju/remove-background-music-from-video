import {build} from 'esbuild'
import {copyFile} from 'node:fs/promises'
await build({entryPoints:['scripts/separation.mjs'],outfile:'dist/engine/separate.js',external:['node:*'],platform:'browser',bundle:true,format:'esm',minify:true})
for(const ext of ['wasm','mjs']){
 const name='ort-wasm-simd-threaded.'+ext
 await copyFile('node_modules/onnxruntime-web/dist/'+name,'dist/engine/'+name)
}
