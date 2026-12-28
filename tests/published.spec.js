import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'

// Runs only against the deployed URL. Audio, microphone and device voices are
// synthetic. No recognition results, translations, or network calls are stubbed.
test('one continuous session switches source language on the published site',async({page:p})=>{
 await p.setViewportSize({width:412,height:860})
 const writes=[]
 p.on('request',req=>{if(!['GET','HEAD','OPTIONS'].includes(req.method()))writes.push(req.method()+' '+new URL(req.url()).hostname)})
 p.on('pageerror',err=>console.log('client error',err.message))
 p.on('requestfailed',r=>console.log('request failed',new URL(r.url()).hostname,r.failure()?.errorText))
 await p.addInitScript(()=>{
  window.opened=0
  navigator.mediaDevices.getUserMedia=async ()=>{
   window.opened++
   const context=new AudioContext()
   await context.resume()
   const dest=context.createMediaStreamDestination()
   window.input=dest.stream.getAudioTracks()[0]
   window.pushClip=async encoded=>{
     const clip=context.createBufferSource()
     clip.buffer=await context.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer)
     clip.connect(dest)
     const end=new Promise(resolve=>{clip.onended=()=>resolve(performance.now())})
     clip.start(context.currentTime+.25)
     return end
   }
   return dest.stream
  }
  window.outputs=[]
  speechSynthesis.getVoices=()=>['ar-EG','it-IT'].map(lang=>({voiceURI:lang,localService:true,lang,name:lang}))
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  speechSynthesis.speak=u=>{
    window.outputs.push({lang:u.lang,text:u.text,muted:!window.input.enabled,at:performance.now()})
    setTimeout(()=>u.onend(),350)
  }
 })
 await p.goto('./')
 const trigger=a=>p.locator('[data-act="'+a+'"]').click()
 await trigger('primary');await p.locator('dialog .solid').click()
 const listening=p.locator('[data-phase=listen]')
 await expect(listening.or(p.locator('#toast:not([hidden])'))).toBeVisible({timeout:300000})
 if(await p.locator('#toast').isVisible())throw Error(await p.locator('#toast').innerText())
 for(const [index,[file,lang]] of [['italiano.wav','ar-EG'],['arabic.wav','it-IT']].entries()){
   const t=await p.evaluate(b=>window.pushClip(b),readFileSync(file).toString('base64'))
   const original=p.locator('.card .orig')
   await expect(original).toHaveText(index?/[ء-ي]/:/[a-z]/i,{timeout:85000})
   console.log('Published turn',index+1,await p.locator('.card').innerText())
   await expect(listening).toBeVisible({timeout:30000})
   const results=await p.evaluate(()=>window.outputs)
   expect(results).toHaveLength(index+1)
   const result=results[index]
   expect(result.lang).toBe(lang)
   expect(result.muted).toBe(true)
   expect(result.text).toMatch(index?/ristorante|trattoria/i:/محط/)
   expect(result.text).toMatch(index?/dov(?:e|['’]\s*[èe])/i:/فين|أين/)
   console.log('End of clip to speech request (ms)',Math.round(result.at-t))
 }
 expect(await p.evaluate(()=>window.opened)).toBe(1)
 await trigger('end')
 expect(await p.evaluate(()=>window.input.readyState)).toBe('ended')
 expect(writes).toEqual([])
 expect(await p.evaluate(()=>localStorage.getItem('felo.ai.v1.history'))).toBeNull()
 await p.locator('nav [data-act="tab:text"]').click()
 await expect(p.locator('.card')).toHaveCount(2)
 await p.fill('#draft','أنا عندي meeting بكرة مع الـ manager وعايز أعمل reschedule عشان عندي appointment.')
 await trigger('submit')
 await expect(p.locator('.card')).toHaveCount(3,{timeout:80000})
 const mixed=p.locator('.translation').first()
 console.log('Mixed input',await mixed.innerText())
 await expect(mixed).toHaveText(/domani/i)
 await expect(mixed).toHaveText(/spost|riprogramm|cambiare l.orario/i)
})
