import {cases} from '../tests/corpus.mjs'
import {pipeline,env} from '@huggingface/transformers'
import {appendFileSync,readFileSync,existsSync} from 'node:fs'
if(process.env.MODELS){env.localModelPath=process.env.MODELS;env.allowRemoteModels=false}
const out=process.env.OUTPUT||'docs/raw.jsonl'
const done=new Set(existsSync(out)?readFileSync(out,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s).id):[])
const start=performance.now()
const model=await pipeline('translation','Xenova/nllb-200-distilled-600M',{device:'cpu',dtype:'q8',session_options:{intraOpNumThreads:2}})
console.log('load ms',performance.now()-start)
const lang={eg:'arz_Arab',it:'ita_Latn'}
for(const row of cases){
 if(done.has(row.id))continue
 const s=performance.now()
 const [{translation_text:text}]=await model(row.source,{src_lang:lang[row.from],tgt_lang:lang[row.to],max_new_tokens:100,do_sample:false,num_beams:1})
 const ms=Math.round(performance.now()-s)
 appendFileSync(out,JSON.stringify({...row,text,ms})+'\n')
 if(row.id%20===0) console.log(row.id,ms)
}
await model.dispose()
