import {env,pipeline} from '@huggingface/transformers'
import {translate} from '../src/engine.js'
import {transfer} from '../tests/transfer.mjs'
import {direction} from '../src/core.js'
if(process.env.MODELS){env.localModelPath=process.env.MODELS;env.allowRemoteModels=false}
const m=await pipeline('translation','Xenova/nllb-200-distilled-600M',{revision:'261c31d1a5732c67cdd16d80e8d6088507c7ccea',device:'cpu',dtype:'q8',session_options:{intraOpNumThreads:2}})
async function engine(_,opt){
 const res=await m(opt.text,{src_lang:opt.from,tgt_lang:opt.to,max_new_tokens:Math.min(460,Math.max(64,opt.text.length*2)),num_beams:1,do_sample:false})
 return res[0].translation_text.trim()
}
for(const [i,[expected,source,ref,prior]] of transfer.entries()){
 const from=direction(source,['eg','it']),to=from==='eg'?'it':'eg'
 const result={id:i+1,source,ref,expected,from}
 try{
   if(!from)throw Error('direction')
   const out=await translate({text:source,from,to,history:prior?[{source:prior,text:''}]:[],mode:'auto',active:()=>true,progress(){}},engine)
   Object.assign(result,{text:out.text,flags:out.warnings,ms:out.ms,kind:out.kind})
 }catch(e){result.error=e.message}
 console.log(JSON.stringify(result))
}
await m.dispose()
