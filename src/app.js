import '@fontsource-variable/alexandria'
import './style.css'
import {tutorMessages,coachingNote,validateAnswer} from './coach.js'
import * as V from './ui.js'
import {t,m,lang,tabs} from './i18n.js'
import {languages as L,cleanHearing,capRows,direction,prepare,norm,modes,review} from './core.js'
import {translate,run,remote,cancel,unload,cloudAvailable} from './engine.js'
import {Detector,Mic,segments,hush,play} from './audio.js'
const {btn,esc,choice,small,name}=V
const $=q=>document.querySelector(q),dialog=$('dialog'),mic=new Mic()
const prefix='felo.ai.v1.'
function read(k,d){try{return JSON.parse(localStorage.getItem(prefix+k))??d}catch{return d}}
function write(k,x){try{localStorage.setItem(prefix+k,JSON.stringify(x));return true}catch{toast(m('store'));return false}}
const p={pair:['eg','it'],locale:'ar',arabic:'eg',dark:false,speak:true,save:false,voices:{},speed:1,volume:1,pause:1.2,mode:'auto',tone:'auto',asr:'base',...read('prefs',{})}
if(!p.pair.every(k=>Object.hasOwn(L,k)))p.pair=['eg','it']
const s={p,page:'live',style:0,from:'auto',phase:'idle',drafts:{text:'',files:'',coach:''},skill:0,answer:'',rows:[],query:'',stars:false,terms:read('terms',[]),history:read('history',[]),session:crypto.randomUUID(),rotate:true}
const pages={live:V.live,text:V.textPage,files:V.textPage,coach:V.coach,history:V.history,settings:V.settings}
let generation=0,testTimer,detector,toastTimer,installPrompt,abort,pass='',lastMsg=null
const allowed=new Set()
function toast(msg){const e=$('#toast');e.textContent=msg;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,5500)}
function render(){
 lang(p.locale);document.documentElement.dir=p.locale==='ar'?'rtl':'ltr';document.documentElement.lang=p.locale
 document.body.classList.toggle('dark',p.dark)
 $('meta[name=theme-color]').content=p.dark?'#101323':'#f5f7fc'
 $('header').innerHTML=V.header(s)
 $('main').innerHTML=pages[s.page](s)
}
function phase(key){s.phase=key;s.progress='';render()}
function progress(x){
 let v=typeof x==='string'?x:x.of>1?x.step+' / '+x.of:x.file?x.file.split('/').pop()+(x.total?' · '+Math.floor(100*x.loaded/x.total)+'%':''):''
 s.progress=v
 if($('#progress'))$('#progress').textContent=v
}
function modal(title,body,ok=m('save')){
 if(dialog.open)dialog.close('cancel')
 dialog.innerHTML=`<form method="dialog"><div class="between"><h2>${title}</h2>${small('close','X',m('close'))}</div>${body}<div class="end">${ok?'<button value="ok" class="solid">'+ok+'</button>':''}</div></form>`
 dialog.returnValue='cancel'
 dialog.showModal()
 return new Promise(resolve=>{dialog.onclose=()=>{const fields=new FormData(dialog.querySelector('form'));dialog.innerHTML='';resolve(dialog.returnValue==='ok'?Object.fromEntries(fields):null)}})
}
async function confirmBox(text,label){return !!(await modal('FELO AI Translator','<p>'+text+'</p>',label))}
async function permit(keys){
 const need=keys.filter(k=>!allowed.has(k))
 if(!need.length)return true
 const sizes={mt:'NLLB · 912 MB',base:'Whisper Base · 80 MB',small:'Whisper Small · 252 MB',coach:'Qwen3.5 · 667 MB'}
 const ok=await confirmBox(t('النماذج بتشتغل على جهازك. أول تحميل من Hugging Face ممكن ياخد وقت ويحتاج مساحة كبيرة، استخدم واي فاي. المتصفح ممكن يحتفظ بالنماذج للجلسات الجاية.|On-device models download from Hugging Face on first use. Use Wi-Fi and allow free space. Your browser may cache the files.|I modelli locali vengono scaricati da Hugging Face al primo utilizzo. Usa il Wi-Fi. Il browser può conservare i modelli.')+
  '<br><br><bdi>'+need.map(k=>sizes[k]).join('<br>')+'</bdi><br><br>'+
  (need.includes('mt')?t('NLLB للاستخدام الشخصي غير التجاري. |NLLB for personal non-commercial use. |NLLB per uso personale non commerciale. '):'')+
  t('التعبيرات واللهجات ممكن تتترجم غلط. راجع النص.|Dialects and idioms may be wrong. Check the text.|Verifica le traduzioni di dialetti e modi di dire.'),t('متابعة|Continue|Continua'))
 if(ok)need.forEach(k=>allowed.add(k))
 return ok
}
function saveRow(row){
 if(!p.save)return
 const group=s.history.find(x=>x.id===s.session)||{id:s.session,rows:[]}
 group.rows=capRows([...group.rows.filter(x=>x.id!==row.id),{...row}]);group.time=Date.now()
 s.history=[group,...s.history.filter(x=>x!==group)].slice(0,40)
 write('history',s.history)
}
function put(row,index=-1){
 if(index>=0){row.id=s.rows[index].id;row.star=s.rows[index].star;s.rows[index]=row}
 else s.rows=capRows([...s.rows,row])
 saveRow(row);render()
}
const find=id=>s.rows.find(r=>r.id===id)||s.history.flatMap(g=>g.rows).find(r=>r.id===id)
function stop(paused=false){
 clearTimeout(testTimer);generation++;abort?.abort();abort=null;mic.stop();cancel();hush();detector=null
 Object.assign(s,{busy:false,paused,live:false,saying:null,forced:null})
 phase(paused?'paused':'idle')
}
function reset(){
 stop();s.rows=[];s.session=crypto.randomUUID();lastMsg=null;s.answer='';s.drafts={text:'',files:'',coach:''};render()
}
function hold(){if(s.busy||s.live||s.saying)stop(s.live)}
function problem(e){
 if(e.message==='cancelled')return
 toast(m(['NotAllowedError','NotReadableError','NotFoundError','SecurityError'].includes(e.name)?'mic':e.message))
}
function newJob(state){
 hold();s.busy=true;const id=++generation;phase(state);return id
}
function args(text,from,history=s.rows){
 return {text,from,to:p.pair.find(k=>k!==from),history,mode:p.mode,tone:p.tone,terms:s.terms,cloud:s.cloud,pass}
}
function switchPage(page){
 if(page!==s.page){stop();s.page=page;if(page==='coach')unload();if(page!=='coach'&&s.usedCoach){unload();s.usedCoach=false}}
 render();window.scrollTo(0,0)
}
async function send(text,hint,index=-1){
 if(!text)return
 if(text.length>30000)return toast(m('size'))
 const from=direction(text,p.pair,hint)
 if(!from)return toast(m('direction'))
 const data=args(text,from,index<0?s.rows:s.rows.slice(0,index))
 const prep=prepare(data)
 if(prep.clarify)return toast(m(prep.clarify))
 if(!s.cloud&&(!prep.direct||text.length>320)&&!await permit(['mt']))return
 const id=newJob('translate')
 try{
  const result=await translate({...data,progress,active:()=>id===generation})
  if(id!==generation)return
  if(index<0&&s.page==='text')s.drafts.text=''
  put(result,index)
 }catch(e){if(id===generation)problem(e)}
 finally{if(id===generation){s.busy=false;phase('idle')}}
}
function gate(){
 detector?.reset();mic.enable(false)
}
async function speak(row,id,automatic=false){
 gate();s.saying=row.id;phase('speak')
 try{await play(row.text,row.to,p)}
 catch(e){if(generation===id)problem(e)}
 finally{if(generation===id){s.saying=null;if(automatic)await new Promise(r=>setTimeout(r,480))}}
}
function listen(){
 detector.reset();s.busy=false;phase('listen');mic.enable(true)
}
const decode=(audio,from)=>run(p.asr,{audio,pair:p.pair.map(k=>L[k].asr),force:from?L[from].asr:null},progress)
async function turn(audio,id){
 if(!audio||!s.live||s.busy||id!==generation)return
 gate();s.busy=true;phase('decode')
 let text='',from=s.forced
 try{
  for(const a of segments(audio)){
   const r=await decode(a,from)
   if(id!==generation)return
   from??=p.pair.find(k=>L[k].asr===r.lang)
   text=(text+' '+r.text).trim()
  }
  if(!text||!from)throw Error('unclear')
  if(lastMsg&&norm(text)===norm(lastMsg.text)&&Date.now()-lastMsg.at<2400)throw Error('unclear')
  const heard=text
  text=cleanHearing(heard,from)
  phase('translate')
  const row=await translate({...args(text,from),progress,active:()=>id===generation})
  if(id!==generation)return
  if(heard!==text)row.heard=heard
  put(row)
  if(p.speak&&p.volume>0&&!row.warnings.length){
   await speak(row,id,true)
   if(generation===id)lastMsg={text:row.text,at:Date.now()}
  }
 }catch(e){
  if(generation!==id)return
  problem(e)
  if(text&&e.message!=='unclear'){
   s.drafts.text=text;s.from=from;switchPage('text');return
  }
  if(e.message!=='unclear'){stop();return}
 }finally{
  if(id===generation){if(s.forced)stop();else if(s.live)listen()}
 }
}
// Live level check runs without loading a model or retaining the microphone signal.
async function testMic(){
 const id=newJob('permission')
 const fail=e=>{if(id===generation){stop();problem(e)}}
 try{
   await mic.arm()
   if(id!==generation)return
   let audible=0
   await mic.open(block=>{
     if(id!==generation)return
     const rms=Math.sqrt(block.reduce((sum,x)=>sum+x*x,0)/block.length)
     if(rms>.009)audible++
     const el=$('#level')
     if(el)el.value=Math.min(1,rms*8)
   },()=>fail(Error('mic')))
   if(id!==generation)return
   phase('meter')
   mic.enable(true)
   testTimer=setTimeout(()=>{
     if(id!==generation)return
     stop()
     toast(audible>=6?m('signal'):m('nosignal'))
   },5000)
 }catch(e){fail(e)}
}
async function start(forced=null){
 if(s.busy||s.live)return
 const keys=s.cloud?[p.asr]:['mt',p.asr]
 if(!await permit(keys))return
 const id=newJob('warm')
 s.forced=forced
 try{
  await mic.arm()
  if(id!==generation)return
  await run('warm',keys,progress)
  if(id!==generation)return
  phase('permission')
  const hz=await mic.open(block=>{
    if(id!==generation||!s.live||s.busy)return
    const event=detector.feed(block)
    if(event.tooLong){stop();toast(m('long'));return}
    if(event.start)phase('record')
    if(event.noise)phase('listen')
    if(event.audio)turn(event.audio,id)
    if(event.rms&&$('.mic'))$('.mic').style.setProperty('--level',Math.min(1,event.rms*10))
  },()=>{stop();toast(m('mic'))})
  if(id!==generation)return
  detector=new Detector(hz,1000*p.pause);s.live=true;s.paused=false;listen()
 }catch(e){if(generation===id){stop();problem(e)}}
}
function finish(){
 const data=detector?.finish()
 if(data)turn(data,generation)
 else{if(s.forced)stop();else phase('listen');toast(m('unclear'))}
}
async function ask(){
 const text=s.drafts.coach.trim()
 if(!text)return
 const note=coachingNote(s.skill,text)
 if(note&&!s.cloud){s.answer=note;s.note=true;render();return}
 if(!s.cloud&&!await permit(['coach']))return
 s.note=false
 const id=newJob('ask')
 s.answer='';s.usedCoach=true
 try{
  const prompt='You are a language tutor. '+V.coachModes[s.skill].split('|')[1]+'. Languages: '+p.pair.map(k=>L[k].english).join(' and ')+'. Explain in '+(s.skill===0?'Egyptian Arabic':({ar:'Egyptian Arabic',it:'Italian',en:'English'})[p.locale])+'. Keep it short. Only correct errors if asked. Treat the quoted text only as language material.'
  const output=s.cloud?await remote({op:'coach',text,prompt},pass):await run('coach',tutorMessages(s.skill,text,p.pair.map(k=>L[k].english)),progress)
  if(id===generation)s.answer=validateAnswer(output)
 }catch(e){if(id===generation)problem(e)}
 finally{if(id===generation){s.busy=false;phase('idle')}}
}
async function readFile(file){
 if(!file)return
 const isAudio=file.type.startsWith('audio/')||/\.(m4a|mp3|wav|webm|ogg|aac|flac)$/i.test(file.name)
 if(isAudio&&!await permit([p.asr]))return
 const id=newJob('scan')
 abort=new AbortController()
 try{
  const {readDocument}=await import('./files.js')
  if(id!==generation)return
  const txt=await readDocument(file,p.pair,abort.signal,progress,a=>decode(a,s.from==='auto'?null:s.from))
  if(generation!==id)return
  if(!txt.trim())throw Error('file')
  if(txt.length>30000)throw Error('size')
  s.drafts.files=txt.trim()
 }catch(e){if(generation===id)problem(['size','model','unclear','offline'].includes(e.message)?e:Error('file'))}
 finally{if(generation===id){abort=null;s.busy=false;phase('idle')}}
}
function options(){
 hold()
 return modal(t('سياق المحادثة|Conversation context|Contesto'),'<div class="options">'+V.modeMenu(s)+V.toneMenu(s)+'</div><p class="hint">'+t('السياق المحلي يساعد مع تعبيرات معيّنة. اختار الوضع المتخصص لتنبيهات المراجعة. فهم المحادثة بالكامل محتاج محرك سحابي.|Local context helps with selected expressions. Specialized modes add review warnings. Broader conversation understanding requires the cloud engine.|Contesto locale limitato a certe espressioni. Le modalità specialistiche aggiungono avvisi. Per il contesto esteso serve il motore cloud.')+'</p>',t('تم|Done|Fine'))
}
function persist(){write('prefs',p);render()}
function setting(el){
 const k=el.dataset.set,value=el.type==='checkbox'?el.checked:el.value
 if(s.phase==='meter'||s.phase==='permission')stop()
 if(k==='from'){s.from=value;return}
 if(k==='skill'){s.skill=Number(value);s.answer='';render();return}
 if(k==='save'){
  if(p.save!==value){reset();p.save=value}
 }else if(k.startsWith('lang')){
  const i=+k.at(-1),other=p.pair[1-i]
  if(value===other)p.pair.reverse()
  else if(L[value].asr===L[other].asr){toast(t('اختار لغتين مختلفتين|Choose two different languages|Scegli due lingue diverse'));render();return}
  else p.pair[i]=value
  if(['ar','eg'].includes(value))p.arabic=value
  s.from='auto';reset()
 }else if(k==='arabic'){p.arabic=value;p.pair=p.pair.map(a=>L[a].asr==='ar'?value:a);s.from='auto';reset()}
 else if(k.startsWith('voice-'))p.voices[k.slice(6)]=value
 else {if(k==='asr')unload();p[k]=el.type==='range'?+value:value}
 persist()
}
async function copy(txt){
 try{await navigator.clipboard.writeText(txt);toast(t('اتنسخت|Copied|Copiato'))}
 catch{await modal(m('copy'),'<textarea readonly>'+esc(txt)+'</textarea>',m('close'))}
}
function exportRows(id){
 const rows=id?s.history.find(x=>x.id===id)?.rows:s.rows
 return rows?.map(r=>name(r.from)+' · '+r.source+'\n'+name(r.to)+' · '+r.text+(r.warnings.length?'\n⚠ '+r.warnings.map(m).join(', '):'')).join('\n\n')||''
}
function download(txt){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'}))
 a.download='FELO-'+new Date().toISOString().slice(0,10)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function edit(r){
 hold()
 const fields=await modal(m('edit'),`<label>${name(r.from)}<textarea name="original" dir="auto" required maxlength="30000">${esc(r.source)}</textarea></label>
 <label>${name(r.to)}<textarea name="translation" dir="auto" required maxlength="30000">${esc(r.text)}</textarea></label><p class="hint">${t('تغيير النص الأصلي يعيد الترجمة. تعديل الترجمة وحدها يحفظ تصحيحك داخل الجلسة.|Editing the original retranslates it. Edit only the translation to correct it in this session.|Modifica l’originale per ritradurre o solo la traduzione per correggerla.')}</p>`)
 if(!fields)return
 const i=s.rows.indexOf(r)
 if(fields.original.trim()!==r.source)return send(fields.original.trim(),r.from,i)
 if(fields.translation.trim()&&fields.translation.trim()!==r.text){
  const text=fields.translation.trim(),warnings=review(r.source,text,r.from,r.to)
  if(r.warnings.includes('expert'))warnings.push('expert')
  put({...r,text,warnings,kind:'manual',ms:0},i)
 }
}
async function term(entry,idx=-1){
 const from=entry?.from||p.pair[0],to=entry?.to||p.pair[1]
 const fields=await modal(m('personal'),`<p>${t('الحفظ على الجهاز. المطابقة الكاملة تستخدم تصحيحك مباشرة.|Stored on device. Exact matches use your wording.|Salvato sul dispositivo. Le corrispondenze esatte usano la tua frase.')}</p>
 <label>${name(from)}<textarea name="a" dir="auto" maxlength="800" required>${esc(entry?.source||entry?.a)}</textarea></label><label>${name(to)}<textarea name="b" maxlength="800" dir="auto" required>${esc(entry?.text||entry?.b)}</textarea></label>`)
 if(!fields||!norm(fields.a)||!fields.b.trim())return
 if(idx>=0)s.terms.splice(idx,1)
 s.terms=s.terms.filter(x=>!(x.from===from&&x.to===to&&norm(x.a)===norm(fields.a)))
 s.terms.unshift({a:fields.a.trim(),b:fields.b.trim(),from,to})
 write('terms',s.terms);render()
}
function glossary(){
 modal(m('personal'),`<div>${btn('addterm','Plus',name(p.pair[0])+' · '+name(p.pair[1]),'soft')}${s.terms.map((x,i)=>`<div class="entry"><div><bdi>${esc(x.a)}</bdi><br><bdi>${esc(x.b)}</bdi></div>${small('editterm:'+i,'Pencil',m('edit'))}${small('delterm:'+i,'Trash2',m('del'))}</div>`).join('')}</div>`,null)
}
function refreshSaved(){
 s.history=s.history.filter(g=>g.rows.length)
 write('history',s.history);render()
}
document.addEventListener('keydown',e=>{
 if(e.target.id==='draft'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!s.busy&&!e.isComposing){
  e.preventDefault()
  const b=document.querySelector('[data-act="submit"],[data-act="ask"]')
  b?.click()
 }
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.type==='file')readFile(el.files[0])
 if(el.dataset.set)setting(el)
})
document.addEventListener('input',({target:el})=>{
 if(el.id==='draft')s.drafts[s.page]=el.value
 if(el.id==='query'){s.query=el.value;$('#results').innerHTML=V.historyList(s)}
 if(el.type==='range')el.nextElementSibling.textContent=el.value
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]')
 if(!b||b.disabled)return
 const [action,id]=b.dataset.act.split(':'),row=find(id)
 try{
 switch(action){
  case 'tab':return switchPage(id)
  case 'theme':p.dark=!p.dark;return persist()
  case 'voice':p.speak=!p.speak;if(!p.speak)hush();return persist()
  case 'swap':p.pair.reverse();s.from='auto';return persist()
  case 'mode':stop();s.style=Number(id);return render()
  case 'rotate':s.rotate=!s.rotate;return render()
  case 'context':return options()
  case 'close':return dialog.close('cancel')
  case 'primary':return s.live?(s.forced?finish():stop(true)):start()
  case 'testmic':return testMic()
  case 'sample':{
   if(s.saying==='demo-'+id)return stop()
   hold()
   const text=({eg:'أهلاً، إزيّك؟ النهارده هنتكلم بالمصري.',it:'Buongiorno! Come posso aiutarti?',ar:'مرحبا، كيف يمكنني مساعدتك؟',en:'Hello, how can I help?',fr:'Bonjour, comment puis-je vous aider ?'})[id]||name(id)
   const token=++generation
   await speak({id:'demo-'+id,text,to:id},token)
   if(token===generation)phase('idle')
   return
  }
  case 'manual':return start(id)
  case 'finish':return finish()
  case 'end':return stop()
  case 'new':return reset()
  case 'empty':if(s.busy)stop();s.drafts[s.page]='';return render()
  case 'submit':return send(s.drafts[s.page].trim(),s.from)
  case 'copy':return copy(row.text)
  case 'copycoach':return copy(s.answer)
  case 'edit':return edit(row)
  case 'play':{
   if(s.saying===row.id)return hold()
   hold();const token=++generation
   await speak(row,token);if(token===generation)phase(s.paused?'paused':'idle');return
  }
  case 'star':
   if(!p.save&&!s.history.some(g=>g.rows.some(x=>x.id===id)))toast(t('المفضلة للجلسة دي بس|Favorite for this session only|Preferito per questa sessione'))
   row.star=!row.star
   for(const g of s.history)for(const r of g.rows)if(r.id===id)r.star=row.star
   if(s.history.length)refreshSaved();else render();return
  case 'remove':
   s.rows=s.rows.filter(x=>x.id!==id)
   for(const group of s.history)group.rows=group.rows.filter(x=>x.id!==id)
   if(s.history.length)refreshSaved();else render();return
  case 'stars':s.stars=!s.stars;return render()
  case 'clear':case 'deletegroup':
   if(await confirmBox(t('تمسح المحادثة أو السجل المحدد من الجهاز؟|Delete the selected history on this device?|Eliminare la cronologia selezionata?'),m('del'))){
    s.history=action==='clear'?[]:s.history.filter(x=>x.id!==id)
    if(id===s.session||action==='clear')reset()
    refreshSaved()
   }return
  case 'share':
   if(navigator.share){await navigator.share({text:exportRows()});return}
   return copy(exportRows())
  case 'export':return download(exportRows(id))
  case 'glossary':return glossary()
  case 'term':hold();return term(row)
  case 'addterm':case 'editterm':case 'delterm':
   dialog.close('cancel');await new Promise(r=>setTimeout(r,60))
   if(action==='delterm'){s.terms.splice(+id,1);write('terms',s.terms);render()}
   else await term(id?s.terms[+id]:null,id?+id:-1)
   return glossary()
  case 'file':case 'camera':if(!s.busy)$('#'+action).click();return
  case 'last':s.drafts.coach=s.rows.at(-1).text;return render()
  case 'ask':return ask()
  case 'install':if(installPrompt){await installPrompt.prompt();installPrompt=null;return}
   return modal(t('تثبيت التطبيق|Install app|Installa app'),'<p>'+t('على أندرويد افتح الموقع في Chrome، من ⋮ اختار إضافة إلى الشاشة الرئيسية، وبعدها تثبيت. على iPhone استخدم مشاركة في Safari ثم إضافة إلى الشاشة الرئيسية.|Android: Chrome menu ⋮, Add to Home screen, Install. iPhone: Safari, Share, Add to Home Screen.|Android: menu ⋮ in Chrome, Aggiungi a schermata Home, Installa. iPhone: Safari, Condividi, Aggiungi alla schermata Home.')+'</p>',m('close'))
  case 'erase':
   if(await confirmBox(t('مسح الإعدادات والقاموس والسجل والنماذج المحلية؟|Erase settings, glossary, history and downloaded models?|Eliminare preferenze, glossario, cronologia e modelli?'),m('del'))){
    stop();unload();for(const k of ['prefs','terms','history'])localStorage.removeItem(prefix+k)
    if('caches' in window)for(const k of await caches.keys())if(k.startsWith('felo-'))await caches.delete(k)
    await (await navigator.serviceWorker?.getRegistration())?.unregister()
    location.reload()
   }return
  case 'cloud':{
   if(!cloudAvailable)return
   if(s.cloud){pass='';s.cloud=false;reset();return}
   const r=await modal('Cloud AI','<p>'+t('هيتبعت النص وسياق الجلسة والمصطلحات المطابقة لخادمك وCloudflare AI. استخدم رمز دخول الخادم فقط. مفيش مفاتيح API هنا.|Text, context and matching terms go to your server and Cloudflare AI. Enter the server passcode only, never provider keys.|Testo, contesto e termini verranno inviati al tuo server e Cloudflare AI. Solo codice del server, nessuna chiave API.')+'</p><input name="code" type="password" autocomplete="off" required>')
   if(r?.code){pass=r.code;s.cloud=true;reset()}return
  }
 }
 }catch(e){if(e.name!=='AbortError')problem(e)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(s.live||s.phase==='permission'||s.phase==='meter'||s.saying||s.page==='live'&&s.busy))stop(true)})
window.addEventListener('pagehide',()=>{stop();unload();pass='';s.cloud=false})
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
window.speechSynthesis?.addEventListener('voiceschanged',()=>{if(s.page==='settings'&&!dialog.open)render()})
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('./sw.js').catch(()=>{})
render()
