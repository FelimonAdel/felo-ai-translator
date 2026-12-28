import {languages} from './core.js'
import {segments,resample} from './audio.js'
const url=x=>new URL('runtime/'+x,document.baseURI).href
export async function readDocument(file,pair,signal,progress,decode){
 if(!file?.size||file.size>25*1024*1024)throw Error('size')
 const stop=()=>{if(signal.aborted)throw Error('cancelled')}
 let ocr,pdfTask
 const abort=()=>{
   const job=pdfTask,w=ocr
   pdfTask=ocr=null
   job?.destroy().catch(()=>{})
   w?.terminate().catch(()=>{})
 }
 signal.addEventListener('abort',abort)
 const recognize=async img=>{
   stop()
   if(!ocr){
     const {createWorker}=await import('tesseract.js')
     ocr=await createWorker([...new Set(pair.map(x=>languages[x].ocr))],1,{
      workerPath:url('worker.min.js'),corePath:url('tesseract-core-lstm.wasm.js'),workerBlobURL:false,cacheMethod:'none',
      logger:m=>{if(m.status==='recognizing text')progress(Math.round(m.progress*100)+'%')}
     })
   }
   stop()
   return (await ocr.recognize(img)).data.text.trim()
 }
 try{
  if(file.type.startsWith('image/')){
    const src=await createImageBitmap(file)
    const ratio=Math.min(1,2700/Math.max(src.width,src.height))
    const canvas=document.createElement('canvas')
    canvas.width=src.width*ratio;canvas.height=src.height*ratio
    canvas.getContext('2d').drawImage(src,0,0,canvas.width,canvas.height);src.close()
    return await recognize(canvas)
  }
  if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
    const lib=await import('pdfjs-dist/legacy/build/pdf.mjs')
    lib.GlobalWorkerOptions.workerSrc=url('pdf.worker.min.mjs')
    const data=new Uint8Array(await file.arrayBuffer());stop()
    pdfTask=lib.getDocument({data,isEvalSupported:false,useSystemFonts:true,enableXfa:false,useWasm:false,disableFontFace:true})
    const pdf=await pdfTask.promise
    if(pdf.numPages>30)throw Error('size')
    const pages=[]
    for(let i=1;i<=pdf.numPages;i++){
      stop();progress(i+' / '+pdf.numPages)
      const page=await pdf.getPage(i)
      const content=await page.getTextContent()
      let s='',last
      for(const token of content.items){
       if(!token.str)continue
       const y=token.transform[5]
       s+=(last!=null&&Math.abs(last-y)>4?'\n':' ')+token.str+(token.hasEOL?'\n':'')
       last=y
      }
      if(!s.trim()){
       const v=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(2.2,2400/Math.max(v.width,v.height))})
       const canvas=document.createElement('canvas')
       canvas.width=viewport.width;canvas.height=viewport.height
       await page.render({canvas,viewport}).promise
       s=await recognize(canvas)
      }
      pages.push(s.trim());page.cleanup()
    }
    return pages.join('\n\n')
  }
  if(file.type.startsWith('audio/')||/\.(m4a|mp3|wav|webm|ogg|aac|flac)$/i.test(file.name)){
    const ctx=new AudioContext({sampleRate:16000})
    try{
     const audio=await ctx.decodeAudioData(await file.arrayBuffer());stop()
     if(audio.duration>600)throw Error('size')
     const parts=segments(resample(audio.getChannelData(0),audio.sampleRate)),rows=[]
     for(const [i,p] of parts.entries()){
       stop();progress((i+1)+' / '+parts.length);rows.push((await decode(p)).text)
     }
     return rows.join('\n')
    }finally{await ctx.close()}
  }
  if(/\.txt$/i.test(file.name)||file.type==='text/plain')return await file.text()
  throw Error('file')
 }finally{signal.removeEventListener('abort',abort);abort()}
}
