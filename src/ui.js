import {AudioLines,MessagesSquare,ScanText,Sparkles,History,Settings2,Moon,Sun,ArrowLeftRight,ChevronDown,Mic,MicOff,Volume2,VolumeX,UsersRound,Hand,ShieldCheck,SlidersHorizontal,Pause,Play,Square,Copy,Pencil,Star,Trash2,BookOpen,Download,Share2,Plus,Camera,Files,LoaderCircle,Search,RotateCw,Check,X,Languages,Send,LockKeyhole,MessageCircle,Info,HardDrive,MonitorSmartphone,Cloud,FileText,Ellipsis,RotateCcw} from 'lucide'
import {languages as L,modes,sensitive} from './core.js'
import {locale,t,tabs,fields,m} from './i18n.js'
import {voices} from './audio.js'
import {cloudAvailable} from './engine.js'
const icons={live:AudioLines,text:MessagesSquare,files:ScanText,coach:Sparkles,history:History,settings:Settings2,Moon,Sun,ArrowLeftRight,ChevronDown,Mic,MicOff,Volume2,VolumeX,UsersRound,Hand,ShieldCheck,SlidersHorizontal,Pause,Play,Square,Copy,Pencil,Star,Trash2,BookOpen,Download,Share2,Plus,Camera,Files,LoaderCircle,Search,RotateCw,Check,X,Languages,Send,LockKeyhole,MessageCircle,Info,HardDrive,MonitorSmartphone,Cloud,FileText,Ellipsis,RotateCcw}
export const esc=s=>String(s??'').replace(/[<>"'&]/g,x=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[x])
export const icon=(k,n=22)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([a,b])=>a+'="'+b+'"').join(' ')+'/>').join('')}</svg>`
export const btn=(act,ico,label,style='',attrs='')=>`<button type="button" class="${style}" data-act="${act}" ${attrs}>${ico?icon(ico):''}${label?'<span>'+label+'</span>':''}</button>`
export const small=(action,key,label,style='ico',attrs='')=>btn(action,key,'',style,`title="${esc(label)}" aria-label="${esc(label)}" ${attrs}`)
const nav=['live','text','files','coach','history','settings']
export const flag=k=>['it','eg'].includes(k)?`<i class="flag ${k}" aria-hidden="true"></i>`:`<span class="emoji">${[...L[k].flag].map(a=>String.fromCodePoint(a.charCodeAt(0)+127397)).join('')}</span>`
export const name=k=>k==='eg'?t('عربي مصري|Egyptian Arabic|Arabo egiziano'):L[k].name
export const choice=(key,list,selected,attrs='')=>`<select aria-label="${esc(key)}" data-set="${key}" ${attrs}>${list.map(([val,text])=>`<option value="${esc(val)}" ${val===selected?'selected':''}>${esc(text)}</option>`).join('')}</select>`
const field=(label,control)=>`<label class="field"><span>${label}</span>${control}</label>`
const toggle=(key,val)=>`<input type="checkbox" class="switch" data-set="${key}" ${val?'checked':''}>`
const lead=(title,text)=>`<div class="lead"><h1>${title}</h1><p>${text}</p></div>`
export const modeMenu=s=>choice('mode',fields.map((v,i)=>[modes[i],t(v)]),s.p.mode)
export const toneMenu=s=>choice('tone',[['auto',t(fields[0])],['formal',t('رسمي · Lei|Formal · Lei|Formale · Lei')],['casual',t('ودي · Tu|Friendly · Tu|Informale · Tu')]],s.p.tone)
export function header(s){
 return `<div class="top"><div class="brand" dir="ltr"><img src="./mark.svg" alt="" width="40" height="40"><div>FELO <span>AI Translator</span></div></div>
 <nav>${nav.slice(0,5).map((k,i)=>btn('tab:'+k,k,t(tabs[i]),s.page===k?'active':'',s.page===k?'aria-current="page"':'')).join('')}</nav>
 <div class="right">${small('theme',s.p.dark?'Sun':'Moon',t('المظهر|Theme|Aspetto'))}${small('tab:settings','settings',t(tabs[5]),'ico '+(s.page==='settings'?'active':''))}</div></div>`
}
export function pairBar(s){
 const vals=Object.keys(L).map(k=>[k,name(k)])
 const side=i=>`<label class="side">${flag(s.p.pair[i])}<b dir="auto">${esc(name(s.p.pair[i]))}</b>${icon('ChevronDown',17)}${choice('lang'+i,vals,s.p.pair[i],s.busy||s.live?'disabled':'')}</label>`
 return `<div class="pair">${side(0)}${small('swap','ArrowLeftRight',t('تبديل اللغات|Swap languages|Scambia lingue'),'swap',s.busy||s.live?'disabled':'')}${side(1)}</div>`
}
function wave(){
 let d=''
 for(let i=0;i<34;i++){
  const y=i/33
  d+=`<path d="M-20 ${90+y*9} C80 ${150-124*y},105 ${10+144*y},180 ${88-y*20} S240 ${224-y*244},325 91 S400 ${70+y*22},435 91 S531 ${197-235*y},595 ${95+y*14} S705 ${4+170*y},815 91" stroke="url(#wavegrad)" stroke-width="1.1" opacity="${0.25+0.34*Math.abs(2*y-1)}"/>`
 }
 return `<svg aria-hidden="true" class="wave" viewBox="0 0 800 190" preserveAspectRatio="none" fill="none"><defs><linearGradient id="wavegrad"><stop stop-color="#9d73fc" stop-opacity="0"/><stop offset=".18" stop-color="#9562fa"/><stop offset=".43" stop-color="#5643fb"/><stop offset=".6" stop-color="#2b82ff"/><stop offset=".83" stop-color="#0ebfcc"/><stop offset="1" stop-color="#39d4c6" stop-opacity="0"/></linearGradient></defs>${d}</svg>`
}
const ribbon=wave()
export function recent(s){
 const current=s.rows.at(-1)
 if(!current)return ''
 return card(current,s)
}
export function card(r,s,old=false){
 const a=':'+r.id,active=s.saying===r.id
 const warnings=r.warnings?.filter(x=>x!=='expert')||[]
 return `<article class="card ${r.from===s.p.pair[1]?'second':''}" data-row="${r.id}">
 <div class="meta">${flag(r.from)} <span>${esc(name(r.from))}</span><small>${r.kind.split('+').map(m).join(' + ')} · ${(r.ms/1000).toFixed(1)} s</small></div>
 ${r.heard?'<div class="hint">'+t('قبل تصحيح التفريغ|Raw transcript|Trascrizione originale')+' · <bdi>'+esc(r.heard)+'</bdi></div>':''}
 <p dir="auto" class="orig">${esc(r.source)}</p><div class="div"></div>
 <div class="meta">${flag(r.to)} ${esc(name(r.to))}</div>
 <p dir="auto" class="translation ${active?'shine':''}">${esc(r.text)}</p>
 ${warnings.length?`<p class="warn">${t('راجع|Check|Controlla')} ${warnings.map(m).join(' • ')}</p>`:''}
 ${r.warnings?.includes('expert')?`<p class="warn">${m('expert')}</p>`:''}
 <div class="tools">${small('play'+a,active?'Square':'Volume2',active?m('stop'):m('replay'))}${small('copy'+a,'Copy',m('copy'))}${old?'':small('edit'+a,'Pencil',m('edit'))}
 ${small('star'+a,'Star',t('المفضلة|Favorite|Preferiti'),'ico '+(r.star?'gold':''))}
 ${small('term'+a,'BookOpen',m('personal'))}
 ${small('remove'+a,'Trash2',m('del'))}</div></article>`
}
const liveLabels=['تلقائي|Auto|Auto','يدوي|Manual|Manuale','وجهًا لوجه|Face to face|Faccia a faccia']
const sourceChoice=s=>choice('from',[['auto',t('اكتشاف تلقائي|Auto-detect|Rileva lingua')],...s.p.pair.map(k=>[k,name(k)])],s.from,s.busy?'disabled':'')
export function live(s){
 const row=s.rows.at(-1),face=s.style===2,manual=s.style===1
 const modeName=t(fields[modes.indexOf(s.p.mode)])
 const theme=`<div class="subnav">${liveLabels.map((a,i)=>btn('mode:'+i,['live','Hand','UsersRound'][i],t(a),s.style===i?'active':'')).join('')}</div>`
 const title=t('المترجم المباشر|Live interpreter|Interprete dal vivo')
 const tip=manual?t('اختار ميكروفون المتكلم، واضغط تاني لما يخلّص.|Tap the speaker’s mic, then tap again to finish.|Tocca il microfono di chi parla e tocca di nuovo per finire.'):t('حط الموبايل بينكم واتكلموا بالدور، كل واحد بلغته.|Place your phone between you and take turns speaking.|Mettete il telefono tra voi e parlate a turno.')
 const state=s.phase
 const wait=['warm','decode','translate','permission','speak'].includes(state)
 const label=m(state)
 const block=i=>`<div class="faceBlock ${i===1&&s.rotate?'rotate':''}"><div class="meta">${flag(s.p.pair[i])}${name(s.p.pair[i])}</div><p dir="auto">${row?esc(row.to===s.p.pair[i]?row.text:row.source):'…'}</p></div>`
 const art=manual&&!s.live?`<div class="manual">${s.p.pair.map((k,i)=>btn('manual:'+k,'Mic',name(k),i?'dial alt':'dial')).join('')}</div>`:
 `<div class="art">${ribbon}<button type="button" data-act="primary" class="mic ${wait?'waiting':''}" aria-label="${s.live?(manual?m('stop'):t('إيقاف مؤقت|Pause|Pausa')):label}" ${wait?'disabled':''}>${icon(wait?(state==='speak'?'Volume2':'LoaderCircle'):s.live?(manual?'Square':'Pause'):state==='paused'?'Play':'Mic',48)}</button></div>`
 const main=`<section class="stage ${row?"compact":""} ${face?'duo':''} ${s.live?'ongoing':''}" data-phase="${state}">
  ${face?block(1):''}
  <div class="surface">${art}
  <div class="status" role="status">${s.live&&['listen','record'].includes(state)?'<i></i>':''}${manual&&!s.live&&!s.busy?t('مين هيتكلم؟|Who’s speaking?|Chi parla?'):label}</div>
  <div id="progress" class="hint">${s.progress?esc(s.progress):s.live||s.busy?(state==='record'?t('مستنيك تخلّص|Waiting for a pause|Aspetto una pausa'):s.forced?name(s.forced):''):tip}</div>
  ${s.live||s.busy||s.paused?`<div class="center">${s.live&&!wait?btn('finish','Check',t('ترجم دلوقتي|Translate now|Traduci ora'),'soft'):''}${btn('end','Square',m('stop'),'soft danger')}</div>`:''}</div>
  ${face?block(0):''}
  <div class="bar">${btn('context','SlidersHorizontal',s.p.mode==='auto'?t('السياق التلقائي|Auto context|Contesto auto'):modeName,'chip')}${face?small('rotate','RotateCw',t('تدوير|Rotate|Ruota')):''}
  ${btn('voice',s.p.speak?'Volume2':'VolumeX',s.p.speak?t('النطق التلقائي|Auto speak|Lettura auto'):t('النطق متوقف|Muted|Silenzioso'),'chip '+(s.p.speak?'on':''),'aria-pressed="'+s.p.speak+'"')}</div>
 </section>`
 return `<div class="liveTitle"><h1>${title}</h1>${theme}</div>${pairBar(s)}${main}
 ${sensitive(s.p.mode)?'<p class="warn">'+m('expert')+'</p>':''}
 ${s.rows.length?`<div class="between"><b>${t('آخر ترجمة|Latest translation|Ultima traduzione')}</b>${btn('tab:text','text',t('المحادثة|Conversation|Conversazione'),'link')}</div>${recent(s)}`:''}
 <div class="privacy">${icon(s.cloud?'Cloud':'ShieldCheck',18)} ${s.cloud?t('ترجمة سحابية|Cloud translation|Traduzione cloud'):t('المعالجة على جهازك|Processed on your device|Elaborazione sul dispositivo')}<span>·</span>${s.p.save?t('السجل مفعّل|History enabled|Cronologia attiva'):t('بدون حفظ المحادثة|History off|Cronologia disattivata')}</div>`
}
export function textPage(s){
 const file=s.page==='files'
 return lead(file?t('الكاميرا والملفات|Camera & files|Fotocamera e file'):t('الترجمة النصية|Text chat|Chat di testo'),file?t('استخرج النص وراجعه قبل الترجمة.|Extract and review the original before translating.|Estrai e controlla il testo prima di tradurre.'):t('اكتب بأي لغة من الاتنين، حتى لو خلطت بينهم.|Write in either language, even in the same sentence.|Scrivi in una delle due lingue, anche mescolandole.'))+pairBar(s)+
 (file?`<div class="uploads">${btn('camera','Camera',t('صوّر النص|Take photo|Scatta una foto'))}${btn('file','Files',t('اختار ملف|Choose file|Scegli file'))}</div><input hidden type="file" id="camera" accept="image/*" capture="environment"><input hidden type="file" id="file" accept=".pdf,.txt,image/*,audio/*,.m4a,.webm"><p class="hint">PDF · TXT · JPG · PNG · MP3 · M4A · WAV</p>`:'')+
 `<div class="box composer"><div class="between">${sourceChoice(s)}${small('empty','X',t('مسح النص|Clear|Cancella'))}</div>
 <textarea dir="auto" rows="${file?6:4}" id="draft" maxlength="30000" placeholder="${t('اكتب هنا…|Type a message…|Scrivi qui…')}" ${s.busy?'readonly':''}>${esc(s.drafts[s.page])}</textarea>
 <div class="between">${btn('context','SlidersHorizontal',t(fields[modes.indexOf(s.p.mode)]),'link')}${s.busy?btn('end','Square',m('cancel'),'soft danger'):btn('submit','Languages',t('ترجم|Translate|Traduci'),'solid')}</div></div>
 ${s.busy?progressBlock(s):''}${s.rows.length?`<div class="between">${btn('new','Plus',m('new'),'link')}<div>${small('export','Download',t('تصدير|Export|Esporta'))}${small('share','Share2',t('مشاركة|Share|Condividi'))}</div></div>`:''}
 <div class="thread">${[...s.rows].reverse().map(r=>card(r,s)).join('')}</div>`
}
function progressBlock(s){return `<div class="task" role="status">${icon('LoaderCircle')}${m(s.phase)} <span id="progress">${esc(s.progress)}</span></div>`}
export const coachModes=['اشرح بالمصري|Explain in Egyptian Arabic|Spiega in arabo egiziano','اقترح رد|Suggest a reply|Suggerisci una risposta','رسالة رسمية|Formal message|Messaggio formale','صياغة ألطف|Make it polite|Più cortese','حرفي وطبيعي|Literal vs natural|Letterale e naturale','النطق|Pronunciation|Pronuncia','رسمي وعامي|Formal & casual|Formale e informale','صحح أخطائي|Correct my mistakes|Correggi gli errori']
export function coach(s){
 return lead(t('مساعد اللغة|Language assistant|Assistente linguistico'),t('مساحة منفصلة عن الترجمة. راجع الاقتراحات قبل استخدامها.|Separate from translation. Check suggestions before use.|Separato dalla traduzione. Controlla i suggerimenti.'))+pairBar(s)+`<div class="composer box">${choice('skill',coachModes.map((a,i)=>[String(i),t(a)]),String(s.skill))}<textarea id="draft" rows="5" dir="auto" maxlength="1200" placeholder="${t('اكتب جملة أو موقف…|Enter a sentence or a situation…|Scrivi una frase o una situazione…')}">${esc(s.drafts.coach)}</textarea>
 <div class="between">${s.rows.length?btn('last','text',t('آخر ترجمة|Last translation|Ultima traduzione'),'link'):'<span></span>'}${s.busy?btn('end','Square',m('cancel'),'soft danger'):btn('ask','coach',t('اسأل|Ask|Chiedi'),'solid')}</div></div>
 ${s.busy?progressBlock(s):''}${s.answer?`<div class="box"><div class="meta">${s.note?m("idiom"):s.cloud?"Cloud AI":"Qwen3.5 · "+t("تجريبي|Experimental|Sperimentale")}</div><p class="answer" dir="auto">${esc(s.answer)}</p>${small('copycoach','Copy',m('copy'))}</div>`:''}`
}
export function historyList(s){
 const q=s.query.trim().toLowerCase()
 const items=s.history.map(group=>{
  const rows=group.rows.filter(x=>(!s.stars||x.star)&&(x.source+' '+x.text).toLowerCase().includes(q))
  if(!rows.length)return ''
  return `<section><div class="between"><bdi>${new Date(group.time).toLocaleString(locale)}</bdi><div>${small('export:'+group.id,'Download',t('تصدير|Export|Esporta'))}${small('deletegroup:'+group.id,'Trash2',t('حذف الجلسة|Delete session|Elimina sessione'))}</div></div>${rows.map(r=>card(r,s,true)).join('')}</section>`
 }).join('')
 return items||`<div class="empty">${icon('history',42)}<p>${t('مفيش ترجمات محفوظة هنا|No saved translations here|Non ci sono traduzioni salvate')}</p></div>`
}
export function history(s){
 return lead(t('سجل المحادثات|Conversation history|Cronologia'),t('الحفظ اختياري على المتصفح ده بس.|Saving is optional and limited to this browser.|Salvataggio facoltativo solo in questo browser.'))+`<div class="box">${field(t('حفظ المحادثات الجديدة|Save new conversations|Salva nuove conversazioni'),toggle('save',s.p.save))}<div class="between">${icon('Search')}<input id="query" type="search" value="${esc(s.query)}" placeholder="${t('بحث في السجل|Search history|Cerca')}">${small('stars','Star',t('المفضلة|Favorites|Preferiti'),'ico '+(s.stars?'gold':''))}</div></div><div id="results">${historyList(s)}</div>${s.history.length?btn('clear','Trash2',t('مسح السجل|Clear history|Cancella cronologia'),'soft danger'):''}`
}
export function settings(s){
 const p=s.p
 const range=(key,min,max,step)=>`<div class="range" dir="ltr"><input type="range" min="${min}" max="${max}" step="${step}" value="${p[key]}" data-set="${key}"><output>${p[key]}</output></div>`
 return lead(t(tabs[5]),t('اختار طريقة الترجمة والصوت والخصوصية.|Translation, audio and privacy.|Traduzione, audio e privacy.'))+`<div class="box">
 ${field('Language · اللغة',choice('locale',[['ar','العربية'],['it','Italiano'],['en','English']],p.locale))}
 ${field(t('الوضع الليلي|Dark mode|Tema scuro'),toggle('dark',p.dark))}
 ${field(t('سياق المحادثة|Context|Contesto'),modeMenu(s))}
 ${field(t('نبرة الكلام|Register|Registro'),toneMenu(s))}
 ${field(t('شكل العربية|Arabic variety|Varietà araba'),choice('arabic',[['eg',name('eg')],['ar',name('ar')]],p.arabic))}
 ${btn('glossary','BookOpen',m('personal')+' ('+s.terms.length+')','soft')}</div>
 <div class="box"><h2>${t('الصوت|Voice|Voce')}</h2>${field(t('انطق تلقائيًا|Auto speak|Lettura automatica'),toggle('speak',p.speak))}
 ${field(t('سرعة النطق|Rate|Velocità'),range('speed',.6,1.5,.1))}
 ${field(t('مستوى الصوت|Volume|Volume'),range('volume',0,1,.1))}
 ${field(t('انتظار نهاية الدور (ث)|Pause (s)|Pausa (s)'),range('pause',.7,2.5,.1))}
 ${s.busy?'<div role="status" class="testmic"><span>'+m(s.phase)+'</span>'+(s.phase==='meter'?'<meter id="level" max="1" value="0" aria-label="Mic"></meter>':'')+btn('end','Square',m('stop'),'soft danger')+'</div>':btn('testmic','Mic',m('testmic'),'soft')}
 ${p.pair.map(k=>'<div class="voicerow">'+field(name(k),choice('voice-'+k,[['',voices(k).length?t(fields[0]):t('مفيش صوت محلي|No local voice|Voce non installata')],...voices(k).map(v=>[v.voiceURI,v.name+' · '+v.lang])],p.voices[k]||''))+small('sample:'+k,s.saying==='demo-'+k?'Square':'Volume2',m('sample')+' · '+name(k),'ico',s.busy||!voices(k).length?'disabled':'')+'</div>').join('')}
 <p class="hint">${t('الأصوات من جهازك فقط. اضغط علامة السماعة للتجربة. لو مفيش صوت، نزّل لغة النطق في إعدادات جهازك. الصوت العربي ممكن ينطق بالفصحى حتى مع نص مصري.|Tap to test a local voice. Install missing voices in your device settings. Arabic speech may use a standard accent with Egyptian text.|Tocca per provare le voci locali. Installa le voci mancanti nelle impostazioni del dispositivo. Il testo egiziano può avere una pronuncia araba standard.')}</p>
 ${field(t('التعرف على الكلام|Recognition|Riconoscimento'),choice('asr',[['base','Whisper Base · 80 MB'],['small','Whisper Small · 252 MB']],p.asr))}
 </div>
 <div class="box"><h2>${t('النماذج والخصوصية|Models & privacy|Modelli e privacy')}</h2>
 <p class="hint">${t('الترجمة المحلية بـ NLLB للاستخدام الشخصي غير التجاري. فهم السياق محليًا محدود بقواعد للتعبيرات والقاموس. الجودة بتختلف حسب اللغة واللهجة.|NLLB is for personal, non-commercial use. Local context uses expression rules and your glossary. Quality varies by language.|NLLB per uso personale non commerciale. Il contesto locale usa regole e glossario. La qualità varia tra lingue e dialetti.')}</p>
 ${cloudAvailable?btn('cloud','Cloud',s.cloud?t('الرجوع للمحلي|Switch to local|Torna in locale'):t('اتصال بالخادم|Connect server|Connetti server'),'soft'):''}
 ${field(t('حفظ الجلسات الجديدة|Save new sessions|Salva nuove sessioni'),toggle('save',p.save))}
 <p class="hint">${t('السجل والقاموس لو حفظتهم متاحين للمتصفح ده ومواقع تانية على نفس النطاق. تجنّب حفظ البيانات الحساسة. مفيش تسجيلات صوت أو صور بتتحفظ.|Saved text is visible to users of this browser and other apps on this origin. Avoid saving sensitive data. No audio or images are saved.|I testi salvati sono accessibili in questo browser e ad altre app della stessa origine. Evita dati sensibili. Audio e foto non vengono salvati.')}</p>
 ${btn('install','Download',t('تثبيت التطبيق|Install app|Installa app'),'soft')}
 ${btn('erase','Trash2',t('مسح كل بيانات التطبيق|Erase app data|Elimina dati app'),'soft danger')}</div>`
}
