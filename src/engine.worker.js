import {env,pipeline} from '@huggingface/transformers'
import {transcribe} from './speech-model.js'
env.allowLocalModels=false
env.cacheKey='felo-models-1'
env.backends.onnx.wasm.numThreads=1
const specs={
 mt:['translation','Xenova/nllb-200-distilled-600M','261c31d1a5732c67cdd16d80e8d6088507c7ccea'],
 base:['automatic-speech-recognition','onnx-community/whisper-base','27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c'],
 small:['automatic-speech-recognition','onnx-community/whisper-small','36050c46d777d46dc4b5f43f6d90574fc38f8732'],
 coach:['text-generation','onnx-community/Qwen3.5-0.8B-ONNX-OPT','9a4c21d8f724176b0a7edaaed36303044451886e']
}
const pipes={}
async function load(key,id){
 if(pipes[key])return pipes[key]
 const [task,name,revision]=specs[key]
 const progress_callback=d=>{
  if(d.status==='progress'||d.status==='done')postMessage({id,progress:{key,file:d.file,...(d.total?{loaded:d.loaded,total:d.total}:{})}})
 }
 for(let i=0;i<2;i++){
  try{return pipes[key]=await pipeline(task,name,{device:'wasm',dtype:key==='coach'?'q4':'q8',revision,progress_callback})}
  catch(e){if(i||!navigator.onLine||/memory|allocation/i.test(String(e)))throw e;await new Promise(r=>setTimeout(r,700))}
 }
}
async function run({id,op,value}){
 if(op==='init'){
  env.backends.onnx.wasm.wasmPaths={wasm:value+'ort-wasm-simd-threaded.wasm',mjs:value+'ort-wasm-simd-threaded.mjs'}
  return true
 }
 if(op==='warm'){for(const k of value)await load(k,id);return true}
 const p=await load(op,id)
 if(op==='mt'){
  let out=await p(value.text,{src_lang:value.from,tgt_lang:value.to,max_new_tokens:Math.min(460,Math.max(64,value.text.length*2)),num_beams:1,do_sample:false})
  return out[0].translation_text.trim()
 }
 if(op==='coach'){
  const output=await p(value,{do_sample:false,max_new_tokens:320,tokenizer_kwargs:{enable_thinking:false},repetition_penalty:1.08})
  return output[0].generated_text.at(-1).content.replace(/<think>[\s\S]*?<\/think>/g,'').trim()
 }
 return transcribe(p,value.audio,value.pair,value.force)
}
let queue=Promise.resolve()
self.onmessage=({data})=>{
 queue=queue.then(()=>run(data)).then(result=>postMessage({id:data.id,result})).catch(e=>{
  const error=e.message==='unclear'?'unclear':!navigator.onLine?'offline':/memory|allocation|Array buffer/i.test(String(e))?'memory':'model'
  postMessage({id:data.id,error})
 })
}
