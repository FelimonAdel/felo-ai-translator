import {tutorMessages} from '../src/coach.js'
import {env,pipeline} from '@huggingface/transformers'
env.localModelPath=process.env.MODELS||'../models/';env.allowRemoteModels=false
const q=await pipeline('text-generation','onnx-community/Qwen3.5-0.8B-ONNX-OPT',{device:'cpu',dtype:'q4',session_options:{intraOpNumThreads:2}})
for(const [task,text] of [['Explain in Egyptian Arabic','Lascia perdere.'],['Make it polite','Dammi il modulo.'],['Suggest a reply','Ti va un caffè?']]){
 const messages=tutorMessages({'Explain in Egyptian Arabic':0,'Make it polite':3,'Suggest a reply':1}[task],text,['Egyptian Arabic','Italian'])
 const s=performance.now()
 const out=await q(messages,{do_sample:false,max_new_tokens:120,tokenizer_kwargs:{enable_thinking:false},repetition_penalty:1.08})
 console.log(JSON.stringify({text,reply:out[0].generated_text.at(-1).content,ms:Math.round(performance.now()-s)}))
}
await q.dispose()
