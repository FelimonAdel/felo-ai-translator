import {build} from 'vite'
import {mkdir,copyFile,writeFile,readdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
await build()
await mkdir('dist/runtime',{recursive:true})
for(const filename of ['ort-wasm-simd-threaded.wasm','ort-wasm-simd-threaded.mjs','pdf.worker.min.mjs','worker.min.js','tesseract-core-lstm.wasm.js']){
 const lib=filename.startsWith('ort-')?'onnxruntime-web/dist':filename.startsWith('pdf')?'pdfjs-dist/legacy/build':filename==='worker.min.js'?'tesseract.js/dist':'tesseract.js-core'
 await copyFile('node_modules/'+lib+'/'+filename,'dist/runtime/'+filename)
}
for(const size of [192,512])await sharp('public/mark.svg').resize(size).png().toFile('dist/icon-'+size+'.png')
const assets=(await readdir('dist',{recursive:true})).filter(p=>!p.endsWith('.wasm')&&p.includes('.')&&!p.startsWith('runtime/')).map(p=>'./'+p).sort()
const hash=createHash('sha256')
for(const p of assets)hash.update(await readFile('dist/'+p))
const cache='felo-shell-'+hash.digest('hex').slice(0,14)
await writeFile('dist/sw.js',`const cache=${JSON.stringify(cache)},files=${JSON.stringify(assets)}
const root=self.registration.scope
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('felo-shell-')&&k!==cache)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return
 const relative='./'+e.request.url.slice(root.length)
 const key=relative==='./'?'./index.html':relative
 if(!files.includes(key)&&!/^\\.\\/runtime\\/[\\w.-]+$/.test(key))return
 e.respondWith((async()=>{
  const c=await caches.open(cache),hit=await c.match(key)
  if(hit)return hit
  const response=await fetch(e.request)
  if(response.ok&&!response.redirected)await c.put(key,response.clone())
  return response
 })())
})`)
await writeFile('dist/.nojekyll','')
