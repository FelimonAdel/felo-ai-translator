import {readFileSync,writeFileSync} from 'node:fs'
import {env,pipeline} from '@huggingface/transformers'
import {direction,norm,languages} from '../src/core.js'
import {translate} from '../src/engine.js'
const raw=readFileSync('docs/raw.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))
if(raw.length!==560)throw Error('Missing rows')
if(process.env.MODELS){env.localModelPath=process.env.MODELS;env.allowRemoteModels=false}
let pipe
const results=[]
for(const row of raw){
 const {id,from,to,source,ref,context}=row
 const calls=[]
 async function engine(_,opt){
  if(opt.text===source && opt.from===languages[from].nllb && opt.to===languages[to].nllb){calls.push('replay');return row.text}
  pipe??=await pipeline('translation','Xenova/nllb-200-distilled-600M',{device:'cpu',dtype:'q8',session_options:{intraOpNumThreads:2}})
  calls.push('new')
  return (await pipe(opt.text,{src_lang:opt.from,tgt_lang:opt.to,max_new_tokens:100,do_sample:false,num_beams:1}))[0].translation_text
 }
 const result={id,auto:direction(source,['eg','it']),calls}
 try{
 const out=await translate({text:source,from,to,mode:row.tag,history:context?[{source:context,text:''}]:[],progress(){},active:()=>true},engine)
 Object.assign(result,{text:out.text,flags:out.warnings,kind:out.kind,exact:norm(out.text)===norm(ref)})
 }catch(err){result.error=err.message}
 results.push(result)
}
await pipe?.dispose()
writeFileSync('docs/review.jsonl',results.map(r=>JSON.stringify(r)).join('\n')+'\n')
console.log('raw ms',raw.reduce((n,x)=>n+x.ms,0)/raw.length,'raw median',raw.map(x=>x.ms).sort((a,b)=>a-b)[280])
console.log('auto',results.filter((r,i)=>r.auto===raw[i].from).length,'rawExact',raw.filter(r=>norm(r.text)===norm(r.ref)).length)
for(const stat of ['exact','flags','error','kind','calls'])console.log(stat,results.reduce((a,r)=>{const k=(stat==='flags'?!!r.flags?.length:r[stat]);a[k]=(a[k]||0)+1;return a},{}))
console.log(results.filter(r=>[5,7,9,71,121,125].includes(r.id)))
