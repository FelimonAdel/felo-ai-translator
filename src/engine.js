import {localizeArabic} from './terms.js'
import {languages,prepare,review,chunks,needsExpert,makePayload,preserveUnits} from './core.js'
let worker,seq=0,controller
const pending=new Map()
const endpoint=import.meta.env?.VITE_FELO_ENDPOINT||''
export const cloudAvailable=/^https:\/\/[a-z0-9.-]+\.workers\.dev\/?$/i.test(endpoint)
export function cancel(){
 controller?.abort()
 if(pending.size)unload()
}
export function unload(){
 worker?.terminate()
 worker=null
 for(const x of pending.values()){clearTimeout(x.timer);x.reject(Error('cancelled'))}
 pending.clear()
}
export function run(op,value,onProgress=()=>{}){
 if(!worker){
   worker=new Worker(new URL('./engine.worker.js',import.meta.url),{type:'module'})
   worker.onmessage=({data})=>{
     const x=pending.get(data.id)
     if(!x)return
     if(data.progress){x.progress(data.progress);return}
     clearTimeout(x.timer);pending.delete(data.id)
     data.error?x.reject(Error(data.error)):x.resolve(data.result)
   }
   worker.onerror=()=>{for(const x of pending.values())x.reject(Error('model'));unload()}
   worker.postMessage({op:'init',id:0,value:new URL('./runtime/',document.baseURI).href})
 }
 return new Promise((resolve,reject)=>{
  const id=++seq,timer=setTimeout(()=>{reject(Error('timeout'));unload()},12*60000)
  pending.set(id,{resolve,reject,progress:onProgress,timer})
  worker.postMessage({id,op,value},value.audio?[value.audio.buffer]:[])
 })
}
export async function remote(data,pass){
 if(!cloudAvailable||!pass)throw Error('locked')
 controller=new AbortController()
 const signal=controller.signal
 const t=setTimeout(()=>controller.abort(),30000)
 try{
  const res=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+pass},body:JSON.stringify(data)})
  if(!res.ok)throw Error(res.status===429?'quota':res.status===401?'locked':'network')
  const out=await res.json()
  if(out.clarify)throw Error('clarify')
  if(!out.text||typeof out.text!=='string')throw Error('empty')
  return out.text
 }finally{clearTimeout(t)}
}
export async function translate(args,engine=run){
 const {text,from,to,progress,active,mode,cloud,pass}=args
 const outputs=[],warnings=new Set(),origins=new Set(),parts=chunks(text,cloud?1200:320)
 if(!parts.length)throw Error('empty')
 const start=performance.now()
 for(const [index,part] of parts.entries()){
   if(!active())throw Error('cancelled')
   progress({step:index+1,of:parts.length})
   const data={...args,text:part},prep=prepare(data)
   if(prep.clarify)throw Error(prep.clarify)
   let out=prep.direct,kind=prep.kind
   if(!out){
    if(cloud){
      out=await remote({op:'translate',...makePayload(data)},pass)
      kind='cloud'
    }else{
      const opt={text:prep.clean,from:prep.standard?'arb_Arab':languages[from].nllb,to:languages[to].nllb}
      out=await engine('mt',opt,progress)
      kind='mt'
      if(prep.formal&&to==='it')out=out.replace(/^(Puoi|Potresti) /i,'Potrebbe ').replace(/^Scusa([, !])/i,'Scusi$1')
      const flags=review(part,out,from,to,prep.matches)
      if(from==='it'&&to==='eg'&&flags.includes('terms')&&active()){
        // One alternative decode using the same cached weights. Refuse it if
        // any existing check worsens or the concept is still missing.
        const retry=localizeArabic(await engine('mt',{...opt,to:'arb_Arab'},progress))
        const next=review(part,retry,from,to,prep.matches)
        if(!next.includes('terms')&&next.every(flag=>flags.includes(flag))){out=retry;kind='altArabic'}
      }else if(flags.length&&prep.clean!==part&&active()){
        const retry=await engine('mt',{...opt,text:part,from:languages[from].nllb},progress)
        if(review(part,retry,from,to,prep.matches).length<review(part,out,from,to,prep.matches).length)out=retry
      }
    }
   }
   if(kind==='mt'||kind==='altArabic'){
    const restored=preserveUnits(part,out,from,to)
    if(restored!==out)warnings.add('units')
    out=restored
   }
   for(const flag of review(part,out,from,to,prep.matches))warnings.add(flag)
   if(needsExpert(mode,part,out))warnings.add('expert')
   outputs.push(out);origins.add(kind)
 }
 return {id:crypto.randomUUID(),source:text,text:outputs.join('\n'),from,to,warnings:[...warnings],kind:[...origins].join('+'),time:Date.now(),ms:Math.round(performance.now()-start)}
}
