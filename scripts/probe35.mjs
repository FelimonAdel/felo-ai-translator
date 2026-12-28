import {pipeline,env} from '@huggingface/transformers';
env.allowRemoteModels=false; env.localModelPath='../models/'
const qs=[['أنا عايز أغير الميعاد لبكرة','it'],['أنا هظبطلك الدنيا','it'],['ممكن تديني الفاتورة لو سمحت؟','it'],['Vorrei spostare la riunione a domani.','ar'],['Non devi pagare 25 euro oggi.','ar'],['خلاص ماشي','it'],['أنا عندي meeting بكرة مع الـ manager وعايز أعمل reschedule عشان عندي appointment.','it'],['Dove si trova la stazione?','ar']]
const isN=process.argv[2]==='nllb'
const pipe=await pipeline(isN?'translation':'text-generation',isN?'Xenova/nllb-200-distilled-600M':'onnx-community/Qwen3.5-0.8B-ONNX-OPT',{dtype:isN?'q8':'q4',device:'cpu',session_options:{intraOpNumThreads:4}})
for (const [q,t] of qs){
  let start=performance.now()
  const src=t==='it'?'arz_Arab':'ita_Latn', tgt=t==='it'?'ita_Latn':'arz_Arab'
  const out=isN?await pipe(q,{src_lang:src,tgt_lang:tgt,max_new_tokens:65}):await pipe([{role:'system',content:'Translate the user message to '+(t==='ar'?'colloquial Egyptian Arabic':'natural Italian')+'. Only output the translation. No explanation.'},{role:'user',content:q}],{do_sample:false,max_new_tokens:70,tokenizer_kwargs:{enable_thinking:false}})
  console.log(q, ' => ', isN?out[0].translation_text:out[0].generated_text.at(-1).content, Math.round(performance.now()-start))
}
await pipe.dispose()
