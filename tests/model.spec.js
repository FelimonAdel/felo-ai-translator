import {test,expect} from '@playwright/test'
// Optional integration. Run with a looping fixture, never a person's microphone.
test('real ONNX models + fake MediaStream + simulated system voice',async({page:p})=>{
 await p.setViewportSize({width:412,height:860})
 p.on('pageerror',err=>console.log('client error',err.message))
 p.on('requestfailed',r=>console.log('request failed',new URL(r.url()).hostname,r.failure()?.errorText))
 await p.addInitScript(()=>{
   const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
   navigator.mediaDevices.getUserMedia=async opts=>{
     const stream=await gum(opts);window.capture=stream.getAudioTracks()[0];return stream
   }
   window.speechChecks=[]
   speechSynthesis.getVoices=()=>[{voiceURI:'test',localService:true,lang:'ar-EG',name:'test'}]
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
   speechSynthesis.speak=u=>{window.speechChecks.push(!window.capture.enabled);setTimeout(()=>u.onend(),500)}
 })
 const click=act=>p.locator('[data-act="'+act+'"]').click()
 await p.goto('./');await click('primary');await p.locator('dialog .solid').click()
 await expect(p.locator('.card, #toast:not([hidden])').first()).toBeVisible({timeout:300000})
 if(await p.locator('#toast').isVisible())throw Error(await p.locator('#toast').innerText())
 console.log('voice result',await p.locator('.card').innerText())
 await expect.poll(()=>p.evaluate(()=>window.speechChecks.includes(true)),{timeout:65000}).toBe(true)
 await expect.poll(()=>p.evaluate(()=>window.capture.enabled),{timeout:8000}).toBe(true)
 await click('end');expect(await p.evaluate(()=>window.capture.readyState)).toBe('ended')
 await click('mode:1');await click('manual:it')
 await expect.poll(()=>p.evaluate(()=>window.capture.readyState),{timeout:20000}).toBe('live')
 await expect.poll(()=>p.evaluate(()=>window.capture.readyState),{timeout:90000}).toBe('ended')
 await p.locator('nav [data-act="tab:text"]').click();await expect(p.locator('.card')).toHaveCount(2)
})
