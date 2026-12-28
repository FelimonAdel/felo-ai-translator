import {Tensor} from '@huggingface/transformers'
// Whisper's JS pipeline defaults to English. Read the decoder's first-token
// language scores directly, then reuse the encoder result for transcription.
export async function transcribe(pipe, samples, languages, forced){
 const {model,tokenizer,processor}=pipe
 const {input_features}=await processor(samples)
 const config=model.generation_config
 const prefix=BigInt(config.decoder_start_token_id)
 const enc=await model._prepare_encoder_decoder_kwargs_for_generation({
    model_inputs:{input_features},generation_config:{guidance_scale:null}
 })
 let lang=forced
 if(!lang){
   const {logits}=await model.forward({...enc,decoder_input_ids:new Tensor('int64',[prefix],[1,1])})
   const scores=Object.entries(config.lang_to_id).map(([k,id])=>[k.slice(2,-2),logits.data[id]]).sort((a,b)=>b[1]-a[1])
   const inPair=scores.filter(([key])=>languages.includes(key))
   if(!inPair.length || scores[0][1]-inPair[0][1]>3 || (inPair[1] && inPair[0][1]-inPair[1][1]<0.35))throw Error('unclear')
   lang=inPair[0][0]
 }
 const ids=await model.generate({...enc,language:lang,task:'transcribe',max_new_tokens:Math.min(380,Math.ceil(samples.length/16000*12)+32),do_sample:false})
 const text=tokenizer.batch_decode(ids,{skip_special_tokens:true})[0].trim()
 if(!text || !/[\p{L}\p{N}]/u.test(text) || /(.{5,})(?:\1){3,}/u.test(text)) throw Error('unclear')
 return {text,lang}
}
