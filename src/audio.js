import {languages} from './core.js'
export function resample(pcm,hz){
 const ratio=hz/16000
 if(ratio===1)return pcm
 const a=new Float32Array(Math.floor(pcm.length/ratio))
 for(let i=0;i<a.length;i++){
  const first=Math.floor(i*ratio),last=Math.max(first+1,Math.floor((i+1)*ratio))
  for(let j=first;j<last;j++)a[i]+=pcm[j]/(last-first)
 }
 return a
}
export function merge(blocks){
 const a=new Float32Array(blocks.reduce((n,x)=>n+x.length,0))
 let i=0
 for(const x of blocks){a.set(x,i);i+=x.length}
 return a
}
export class Detector{
 constructor(hz,silence=1150){this.hz=hz;this.silence=silence;this.floor=.002;this.reset()}
 reset(){this.gate=false;this.voiced=0;this.pre=[];this.frames=[];this.duration=0;this.quiet=0;this.onset=0}
 feed(block){
  const dt=block.length*1000/this.hz
  const rms=Math.sqrt(block.reduce((s,x)=>s+x*x,0)/block.length)
  const loud=rms>Math.max(.007,this.floor*(this.gate?1.9:3.1))
  if(!this.gate){
    this.pre.push(block)
    if(this.pre.length>Math.ceil(300/dt))this.pre.shift()
    if(!loud)this.floor=.96*this.floor+.04*Math.min(rms,.032)
    this.onset=loud?this.onset+dt:0
    if(this.onset<88)return {rms}
    this.gate=true;this.frames=this.pre.splice(0);this.voiced=this.onset
    return {start:true,rms}
  }
  this.frames.push(block);this.duration+=dt
  this.quiet=loud?0:this.quiet+dt
  if(loud)this.voiced+=dt
  if(this.duration>=120000){this.reset();return {tooLong:true}}
  if(this.quiet>=this.silence+(this.voiced<650?220:0)){
    const audio=this.finish()
    return audio?{audio,rms}:{noise:true,rms}
  }
  return {rms}
 }
 finish(){
   const out=this.voiced>=200?resample(merge(this.frames),this.hz):null
   this.reset();return out
 }
}
export function segments(a){
 const parts=[]
 // Find a local energy minimum near Whisper's frame boundary.
 for(let start=0;start<a.length;){
  let end=Math.min(start+27*16000,a.length)
  if(end<a.length){
    let best=Infinity,at=end
    for(let i=end-4*16000;i<end;i+=800){
     let power=0
     for(let j=i;j<i+800;j++)power+=a[j]**2
     if(power<best){best=power;at=i+400}
    }
    end=at
  }
  const b=a.slice(start,end)
  if(b.some(x=>Math.abs(x)>.008))parts.push(b)
  start=end
 }
 return parts
}
export class Mic{
 constructor(){this.generation=0}
 async arm(){
  this.stop()
  const id=this.generation
  if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext)throw Error('mic')
  const ctx=this.ctx=new AudioContext({latencyHint:'interactive'})
  await Promise.race([ctx.resume(),new Promise((_,reject)=>setTimeout(()=>reject(Error('mic')),4500))])
  if(id!==this.generation)throw Error('cancelled')
 }
 async open(onFrame,onLost){
  const id=this.generation,ctx=this.ctx
  if(!ctx||ctx.state!=='running')throw Error('mic')
  if(id!==this.generation)throw Error('cancelled')
  const s=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})
  if(id!==this.generation){s.getTracks().forEach(t=>t.stop());throw Error('cancelled')}
  this.stream=s;this.enable(false)
  const input=ctx.createMediaStreamSource(s)
  await ctx.audioWorklet.addModule(new URL('capture.js',document.baseURI))
  if(id!==this.generation)throw Error('cancelled')
  const node=this.node=new AudioWorkletNode(ctx,'felo-capture',{numberOfOutputs:0})
  s.getAudioTracks()[0].onended=()=>{if(id===this.generation)onLost()}
  node.port.onmessage=e=>{if(this.listening&&id===this.generation)onFrame(e.data)}
  input.connect(node)
  return ctx.sampleRate
 }
 enable(on){this.listening=on;this.stream?.getAudioTracks().forEach(t=>{t.enabled=on})}
 stop(){
  this.generation++;this.enable(false)
  this.stream?.getTracks().forEach(t=>t.stop());this.stream=null
  this.node?.port?.close();this.node?.disconnect();this.node=null
  this.ctx?.close().catch(()=>{});this.ctx=null
 }
}
export function voices(lang){
 const l=languages[lang]
 const match=v=>v.lang.toLowerCase().replace('_','-')===l.voice.toLowerCase()
 return (globalThis.speechSynthesis?.getVoices()||[]).filter(v=>v.localService&&v.lang.split(/[-_]/)[0]===l.voice.split('-')[0]).sort((a,b)=>Number(match(b))-Number(match(a)))
}
let interrupt
export function hush(){interrupt?.();globalThis.speechSynthesis?.cancel()}
export async function play(text,lang,prefs){
 hush()
 const list=voices(lang),v=list.find(v=>v.voiceURI===prefs.voices[lang])||list[0]
 if(!v)throw Error('novoice')
 // Some Android engines cut long utterances. Wait for onend before the next.
 const lines=text.match(/[\s\S]{1,160}(?:\s+|$)|[\s\S]{1,160}/g)||[]
 for(const line of lines){
  await new Promise((resolve,reject)=>{
    const u=new SpeechSynthesisUtterance(line)
    u.voice=v;u.lang=v.lang;u.rate=+prefs.speed;u.volume=+prefs.volume
    let done=false
    const end=err=>{if(done)return;done=true;interrupt=null;clearTimeout(timer);err?reject(Error(err)):resolve()}
    const timer=setTimeout(()=>{end('novoice');speechSynthesis.cancel()},Math.max(9000,line.length*300/prefs.speed))
    interrupt=()=>end('cancelled')
    u.onend=()=>end();u.onerror=()=>end('novoice')
    speechSynthesis.speak(u)
  })
 }
}
