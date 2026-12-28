// Only send 32 ms blocks. No microphone signal is routed to the speakers.
class FeloCapture extends AudioWorkletProcessor{
 constructor(){super();this.buf=new Float32Array(Math.round(sampleRate*.032));this.i=0}
 process([input]){
  if(input?.[0])for(const x of input[0]){
    this.buf[this.i++]=x
    if(this.i===this.buf.length){this.port.postMessage(this.buf);this.i=0}
  }
  return true
 }
}
registerProcessor('felo-capture',FeloCapture)
