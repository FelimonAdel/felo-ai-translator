import {pipeline,env} from '@huggingface/transformers'
import {transcribe} from '../src/speech-model.js'
import { readFileSync } from 'node:fs'
if(process.env.MODELS){env.localModelPath=process.env.MODELS;env.allowRemoteModels=false}
const pipe=await pipeline('automatic-speech-recognition','onnx-community/whisper-small',{dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:2}})
for(const code of ['it0','ar0','it1','ar1','it2','ar2']){
 const audio=new Float32Array(new Uint8Array(readFileSync((process.env.SAMPLES||'../samples/')+code+'.raw')).buffer)
 const s=performance.now()
 try{
  const result=await transcribe(pipe,audio,['ar','it'])
  console.log(JSON.stringify({code,...result,ms:Math.round(performance.now()-s)}))
 }catch(err){console.error(err.message);if(err.message!=='unclear')throw err}
}
await pipe.dispose()
