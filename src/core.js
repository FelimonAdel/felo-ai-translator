import {conceptLost} from './terms.js'
import {franc} from 'franc-min'
export const languages=Object.fromEntries([
 ['eg','مصري','ar-EG','arz_Arab','ara','Egyptian Arabic','EG'],['it','Italiano','it-IT','ita_Latn','ita','Italian','IT'],['ar','العربية الفصحى','ar-SA','arb_Arab','ara','Modern Standard Arabic','SA'],
 ['en','English','en-US','eng_Latn','eng','English','US'],['fr','Français','fr-FR','fra_Latn','fra','French','FR'],['de','Deutsch','de-DE','deu_Latn','deu','German','DE'],['es','Español','es-ES','spa_Latn','spa','Spanish','ES'],['pt','Português','pt-PT','por_Latn','por','Portuguese','PT'],['tr','Türkçe','tr-TR','tur_Latn','tur','Turkish','TR'],['ru','Русский','ru-RU','rus_Cyrl','rus','Russian','RU'],['zh','中文','zh-CN','zho_Hans','chi_sim','Chinese','CN'],['ja','日本語','ja-JP','jpn_Jpan','jpn','Japanese','JP'],['ko','한국어','ko-KR','kor_Hang','kor','Korean','KR'],['hi','हिन्दी','hi-IN','hin_Deva','hin','Hindi','IN'],['el','Ελληνικά','el-GR','ell_Grek','ell','Greek','GR'],['nl','Nederlands','nl-NL','nld_Latn','nld','Dutch','NL'],['pl','Polski','pl-PL','pol_Latn','pol','Polish','PL'],['ro','Română','ro-RO','ron_Latn','ron','Romanian','RO'],['uk','Українська','uk-UA','ukr_Cyrl','ukr','Ukrainian','UA'],['sv','Svenska','sv-SE','swe_Latn','swe','Swedish','SE'],['da','Dansk','da-DK','dan_Latn','dan','Danish','DK'],['no','Norsk','nb-NO','nob_Latn','nor','Norwegian','NO'],['fa','فارسی','fa-IR','pes_Arab','fas','Persian','IR'],['ur','اردو','ur-PK','urd_Arab','urd','Urdu','PK'],
 ['id','Indonesia','id-ID','ind_Latn','ind','Indonesian','ID'],['vi','Tiếng Việt','vi-VN','vie_Latn','vie','Vietnamese','VN'],['bn','বাংলা','bn-IN','ben_Beng','ben','Bengali','BD'],['cs','Čeština','cs-CZ','ces_Latn','ces','Czech','CZ'],['fi','Suomi','fi-FI','fin_Latn','fin','Finnish','FI'],['he','עברית','he-IL','heb_Hebr','heb','Hebrew','IL'],['hu','Magyar','hu-HU','hun_Latn','hun','Hungarian','HU'],['th','ไทย','th-TH','tha_Thai','tha','Thai','TH'],['sw','Kiswahili','sw-KE','swh_Latn','swa','Swahili','KE']
].map(([key,name,voice,nllb,ocr,english,flag])=>[key,{key,name,voice,nllb,ocr,english,flag,asr:key==='eg'?'ar':key,iso:nllb.slice(0,3)}]))
export const modes=['auto','daily','friends','family','formal','interview','business','trade','import','sales','logistics','contracts','bank','hospital','pharmacy','police','municipality','government','travel','hotel','restaurant','shopping','legal','romantic']
export const sensitive=mode=>['hospital','pharmacy','legal','contracts','police','bank'].includes(mode)
export const norm=s=>s.toLowerCase().normalize('NFKC').replace(/[إأآ]/g,'ا').replace(/[ـً-ْ]/g,'').replace(/[\p{P}\p{Z}\s]+/gu,' ').trim()
const scripts={Arab:/\p{Script=Arabic}/gu,Latn:/\p{Script=Latin}/gu,Cyrl:/\p{Script=Cyrillic}/gu,Hans:/\p{Script=Han}/gu,Jpan:/[\p{Script=Katakana}\p{Script=Hiragana}\p{Script=Han}]/gu,Hang:/\p{Script=Hangul}/gu,Deva:/\p{Script=Devanagari}/gu,Grek:/\p{Script=Greek}/gu,Beng:/\p{Script=Bengali}/gu,Hebr:/\p{Script=Hebrew}/gu,Thai:/\p{Script=Thai}/gu}
const franco={ana:'أنا',enta:'انت',enty:'انتي','3ayez':'عايز','3awez':'عاوز',ayez:'عايز','3andi':'عندي',andy:'عندي',ezayak:'إزيك',ezayek:'إزيك',ezay:'ازاي',ya:'يا','sa7by':'صاحبي',sa7bi:'صاحبي',mesh:'مش',msh:'مش',fahim:'فاهم',fahem:'فاهم',momken:'ممكن',momkn:'ممكن',bokra:'بكرة',bokraaa:'بكرة',el:'ال',elnharda:'النهاردة',naharda:'نهاردة',aroo7:'اروح',aro7:'اروح',ma7atta:'محطة',khalas:'خلاص',mashy:'ماشي',fein:'فين',fen:'فين',keda:'كده',shokran:'شكرا',law:'لو',sama7t:'سمحت',delwa2ty:'دلوقتي',la2:'لأ',aywa:'أيوه'}
const mixed={invoice:'فاتورة',meeting:'اجتماع',manager:'مسؤول',reschedule:'تغيير الموعد',appointment:'موعد',deadline:'آخر موعد',report:'تقرير',call:'مكالمة',feedback:'رأي',colloquio:'مقابلة',preventivo:'عرض سعر',cancel:'إلغاء',update:'تحديث',email:'بريد إلكتروني',shipping:'شحن',order:'طلب',delivery:'توصيل',ميتينج:'اجتماع',مانجر:'مسؤول',ريسكيدول:'تغيير الموعد',ابوينتمنت:'موعد'}
const vocab={it:'ciao come stai grazie non sì sono vorrei domani posso buongiorno buonasera dove quanto per favore questo che bene oggi euro si mi dai lascia vado scusi prego aspetta cosa va niente ecco arrivederci ho voglio',en:'hi hello please what how yes where tomorrow i thank thanks you not',fr:'bonjour merci demain vous je oui non salut',es:'hola gracias sí dónde mañana',de:'hallo danke wie bitte ja nein ich'}
const count=(words,bank)=>words.filter(w=>Object.hasOwn(bank,w)).length
export function direction(text,pair,hint){
 const langs=pair.map(key=>languages[key])
 if(hint && pair.includes(hint))return hint
 const words=norm(text).split(' ')
 if(pair.includes('eg') && (count(words,franco)>=2||words.some(w=>Object.hasOwn(franco,w)&&/\d/.test(w))))return 'eg'
 const score=langs.map(l=>{
   const script=l.nllb.split('_')[1]
   let n=(text.match(scripts[script])||[]).length
   if(script==='Arab'&&n>=2)n+=words.filter(w=>/\p{Script=Arabic}/u.test(w)).length*5+count(words,mixed)*7
   if(l.key==='ja'&&/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text))n+=100
   return n
 })
 if(!score[0]&&!score[1])return null
 if(score[0]!==score[1])return pair[Number(score[1]>score[0])]
 if(!/\p{L}/u.test(text))return null
 const hits=pair.map(k=>words.filter(w=>(vocab[k]||'').split(' ').includes(w)).length)
 if(hits[0]!==hits[1])return pair[Number(hits[1]>hits[0])]
 if(text.length<6)return null
 const iso=franc(text,{only:langs.map(l=>l.iso),minLength:5})
 return langs.find(l=>l.iso===iso)?.key||null
}
// In the Egyptian voice mode, Whisper may join the interrogative فين to
// the article after it. Only normalize a bare location question. In particular
// keep فينا + verb and references to other people verbatim.
export function cleanHearing(source,lang){
 if(lang!=='eg'||!/^فينا (?:ال)?(?:مطعم|محط[ةه]|مترو|شارع|مطار|مستشفى|صيدلي[ةه]|محل|بنك|فندق|جامع[ةه]|قسم|سوبر ماركت|حمام|موقف|اوتوبيس|أوتوبيس|مكتب)(?:[،,]?\s+لو سمحت)?\s*[.؟?]?$/u.test(source.trim()))return source
 return source.trim().replace(/^فينا /,'فين ')
}
const idioms=[
 ['أنا هظبطلك الدنيا','Ci penso io a sistemare tutto.'],['هظبطلك الدنيا','Ci penso io.'],['يا عم فكك','Dai, lascia perdere.'],['فكك','Lascia perdere.'],['إنت على راسي','Ti tengo in grande considerazione.'],['على عيني وراسي','Con molto piacere.'],['أنا مش ناقص','Ci mancava solo questa!'],['حصل خير','Non fa niente.'],['مش مستاهلة','Non ne vale la pena.'],['متشيلش هم','Non ti preoccupare.'],['ولا يهمك','Figurati!'],['واحدة واحدة عليا','Vai piano, per favore.'],['إزيك','Come stai?'],['إزيك يا صاحبي','Come stai, amico mio?'],['بالهنا والشفا','Buon appetito!'],['عن إذنك','Permesso.'],['سلامتك','Rimettiti presto.'],['مش وقته','Non è il momento.'],['معلش اتأخرت شوية','Scusa il ritardo.'],['عندك حق','Hai ragione.'],['أنا معاك','Ci sto.'],['سيبها عليا','Ci penso io.'],['على مهلك','Fai con calma.'],['أنا مش فاهم','Non ho capito.'],['مفيش مشكلة','Nessun problema.'],['الوقت من دهب','Il tempo è denaro.'],['مش كل ما يلمع دهب','Non è tutto oro quel che luccica.'],['أحسن متأخر من مفيش','Meglio tardi che mai.'],['في التأني السلامة','Chi va piano va sano e va lontano.'],['لا أنا كنت بتكلم عن التاني','No, mi riferivo al secondo.'],['خليه زي ما قولنا','Lasciamolo come avevamo detto.'],['أيوه هو ده اللي قصدي عليه','Sì, è proprio quello che intendevo.'],['ده بيشتغلني','Mi sta prendendo in giro.'],['خلاص ماشي',"Va bene, d'accordo."],['تسلم','Grazie mille!'],['تمام','Va bene.'],['اتفقنا','Affare fatto.'],['صباح الخير','Buongiorno!'],['مساء الخير','Buonasera!'],['شكرا','Grazie!'],['عامل إيه','Come va?'],['بكام','Quanto costa?'],['المحطة فين','Dov’è la stazione?'],['عايز أغيّر الميعاد لبكرة',"Vorrei spostare l'appuntamento a domani."],['عايز أأجل الاجتماع لبكرة','Vorrei spostare la riunione a domani.']
]
const polite=new Set(['formal','municipality','government','interview','contracts','bank','legal','police','hospital','business'])
export function prepare({text,from,to,history=[],terms=[],mode='auto',tone='auto'}){
 const key=norm(text),recent=norm(history.slice(-5).map(r=>r.source+' '+r.text).join(' '))
 const formal=tone==='formal'||(tone==='auto'&& (polite.has(mode)||/حضرتك|signor|gentile|potrebbe/i.test(text+' '+recent)))
 const matches=terms.filter(t=>t.from===from&&t.to===to&&key.includes(norm(t.a))&&norm(t.a))
 const saved=matches.find(t=>norm(t.a)===key)
 if(saved)return {direct:saved.b,kind:'personal'}
 const egypt=from==='eg'&&to==='it'
 let direct
 if(egypt||from==='it'&&to==='eg'){
   const i=egypt?0:1
   direct=idioms.find(x=>norm(x[i])===key)?.[1-i]
   if(egypt){
    if(key==='ده بيشتغلني'){
      if(/فلوس|بيكدب|نصب|مبلغ|truff|soldi|prezzo/.test(recent))direct='Sta cercando di imbrogliarmi.'
      else if(!/ضحك|هزار|مزح|scherz|ridere/.test(recent))return {clarify:'trick'}
    }
    if(key==='ربنا يخليك'){
      if(/شكر|ساعد|grazie|prego|اتفضل|وصلني|ecco/.test(recent))direct=formal?'La ringrazio di cuore.':'Grazie di cuore.'
      else return {clarify:'kindness'}
    }
    if(key==='خلاص ماشي' && /كفاية|زهقت|بطل|basta|insist/.test(recent))direct='Va bene, basta così.'
    if(formal)direct=({'انت على راسي':'Ho grande stima di Lei.','ازيك':'Come sta?','متشيلش هم':'Non si preoccupi.','يا عم فكك':'Lasci perdere.','عندك حق':'Ha ragione.','تسلم':'La ringrazio.'})[key]||direct
    if(/^(خليه|خليها) (ب)?(نفس السعر|زي ما اتفقنا)$/.test(key)&&/سعر|يورو|prezzo|euro/.test(recent))direct='Lasciamo il prezzo come concordato.'
   }
 }
 if(direct&&typeof direct==='string')return {kind:'idiom',direct}
 let clean=text
 if(from==='eg'){
  const tokens=key.split(' '),isFranco=count(tokens,franco)>=2||tokens.some(w=>Object.hasOwn(franco,w)&&/\d/.test(w))
  clean=text.replace(/الـ+\s*/gu,'ال ').replace(/[\p{L}\d]+/gu,w=>{
    const v=w.toLowerCase()
    return (isFranco&&Object.hasOwn(franco,v)?franco[v]:null)??(Object.hasOwn(mixed,v)?mixed[v]:w)
  }).replace(/ال (مسؤول|مدير|فاتورة|اجتماع|تقرير|محطة|نهاردة|طلب|شحن|مكالمة)/gu,'ال$1')
   .replace(/(?:عايز|عاوز) (?:اعمل|أعمل) تغيير الموعد/g,'أريد تغيير موعده').replace(/(?:عشان|علشان) عندي/g,'لأن لدي').replace(/انا عاوز اغر المعاد لبكره/g,'أريد تأجيل الموعد إلى الغد')
 }
 if(from==='eg'&&to==='it'){
   if(formal)clean=clean.replace(/^(?:لو سمحت )?حضرتك ممكن /,'هل يمكنك ').replace(/^ممكن حضرتك /,'هل يمكنك ')
   clean=clean.replace(/^ممكن (?:تبعتلي|تبعت لي) /,'هل يمكنك أن ترسل لي ')
     .replace(/^ممكن تبعت /,'هل يمكنك إرسال ')
     .replace(/^ممكن تديني /,'هل يمكنك إعطائي ')
     .replace(/الجو (?:سقعة|ساقعة|ساقع|سقعان)(?=\s|[.!،؟]|$)/g,'الجو بارد')
     .replace(/^(هو|هي|هما) (وافق(?:ت|وا)?|رفض(?:ت|وا)?) خلاص(?=[.!،؟]|$)/,'$1 $2 بالفعل')
     .replace(/^طب (قولي|وبعدين|بعدين|ممكن|ازاي|إزاي)(?=[\s،.؟]|$)/,'طيب $1')
     .replace(/^(?:أنا |انا )?عندي (اجتماع|موعد|مقابلة) (بكرة|النهاردة)/,(_,what,when)=>'لدي '+what+(when==='بكرة'?' غداً':' اليوم'))
     .replace(/وأريد تغيير موعده/,'وأود نقل موعده')
 }
 if(from==='eg'&&to==='it'&&clean!==text){
   const resolved=idioms.find(x=>norm(x[0])===norm(clean))
   if(resolved)return {kind:'idiom',direct:resolved[1]}
   if(norm(clean)==='مش فاهم')return {kind:'idiom',direct:'Non capisco.'}
   if(norm(clean)==='انا عايز اروح المحطة')return {kind:'idiom',direct:'Vorrei andare alla stazione.'}
 }
 return {clean,matches,formal,standard:from==='eg'&&/^(لدي |هل يمكنك |(?:هو|هي|هما) .+ بالفعل)/.test(clean)}
}
// Highlight common high-impact terms even when the user has left mode on auto.
export function needsExpert(mode,...lines){
 const s=norm(lines.join(' '))
 return sensitive(mode)||/دواء|ادوية|دوا |الدوا|وصفة|روشتة|حساسي|جرع|حبوب|مستشفى|عقد|طبيب|دكتور|طواري|اسعاف|محام|بنسلين|(?:^| )مجم |ملغ|قانون|شرطة|صيدل/.test(s+' ')||/\b(?:allerg\w*|penicillin\w*|insulin\w*|polizia|medicin\w*|medic[oa]|farmac\w*|dos[ei]|dosaggio|prescrizione|ricetta medica|ospedale|ambulanza|pronto soccorso|contratt\w*|avvocat\w*|mg|ml|doctor|hospital|lawyer|contract)\b/i.test(s)
}
export const digits=s=>s.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16))
function quantities(s){return digits(s).match(/\d+(?:[.,٫]\d+)*/g)?.map(x=>x.replace(/[,٫]/g,'.')).join('|')||''}
const codes=s=>[...s.matchAll(/\b[A-Z]{2,}(?:-?\d+)?\b|[\w.+-]+@[\w.-]+\.\w+|https?:\/\/\S+/gu)].map(x=>x[0])
const neg={it:/\b(no|non|senza|nessun[ao]?|mai|né)\b/i,eg:/(?:^|\s)(مش|ما\S*ش|ما\s+\S+ش|لا|مفيش|مانيش|ولا|بدون|لم|لن)(?=\s|[.،!؟]|$)/u,ar:/(^|\s)(ليس|لم|لن|لا|بدون|غير|ما)\s/,en:/\b(no|never|not|without|don't|isn't|can't)\b/i}
// Compare named weekdays and relative dates in the primary pair.
const timeWords=[
 ['السبت|سبت','sabato'],['الاحد','domenica'],['الاثنين|الاتنين','lunedi'],['الثلاثاء|التلات|الثلاث','martedi'],['الاربعاء|الاربع','mercoledi'],['الخميس|خميس','giovedi'],['الجمعة|الجمعه','venerdi'],
 ['بكره|بكرة|لبكرة|لبكره|غدا|غد|لغد|لغدا','domani|domattina'],['النهاردة|النهارده|اليوم|نهاردة|نهارده','oggi'],['امبارح|امس','ieri']]
function dates(text,code){
 const it=code==='it'
 const v=norm(text).normalize('NFD').replace(/[\u0300-\u036f]/gu,'').replace(/بعد (بكره|بكرة|غد)/g,'dopodomani')
 const found=[]
 for(const word of v.split(' ')){
   if(word==='dopodomani'){found.push(10);continue}
   const day=timeWords.findIndex(pair=>pair[it?1:0].split('|').includes(word))
   if(day>=0)found.push(day)
 }
 return found.join('|')
}
export function review(source,out,from,to,terms=[]){
 const warnings=[]
 if(!out?.trim()||!/\p{L}|\p{N}/u.test(out))throw Error('empty')
 const compare=from==='eg'&&(count(norm(source).split(' '),franco)>=2||norm(source).split(' ').some(w=>Object.hasOwn(franco,w)&&/\d/.test(w)))?source.replace(/[a-z0-9]+/gi,w=>Object.hasOwn(franco,w.toLowerCase())?franco[w.toLowerCase()]:w):source
 if([from,to].every(k=>['eg','ar','it'].includes(k))&&dates(compare,from)!==dates(out,to))warnings.push('dates')
 if(quantities(compare)!==quantities(out))warnings.push('numbers')
 if(codes(source).some(x=>!out.includes(x)))warnings.push('names')
 if(neg[from]&&neg[to]&&neg[from].test(compare)!==neg[to].test(out))warnings.push('negation')
 if((from==='eg' || from==='ar') && to==='it'){
   if(/(?:الجو|جو|الدنيا) (?:ساقع|سقع|بارد)/u.test(compare)&&/\bcald[aoie]\b/i.test(out))warnings.push('meaning')
   if(/^ممكن (تبعت|تديني|تساعدني|تقولي)/.test(compare)&&/^posso /i.test(out))warnings.push('meaning')
 }
 if(conceptLost(source,out,from,to)||terms.some(t=>!norm(out).includes(norm(t.b))))warnings.push('terms')
 if([/€|يورو|\beur[o]?\b/i,/\$|دولار|\b(?:dollar[oi]?|usd)\b/i,/\bmg\b|(?:^|[\s\d٠-٩])(?:مجم|ملغ)(?=\s|[.،]|$)/i,/\bml\b|(?:^|\s)مل(?:\s|[.،]|$)/i].some(r=>r.test(source)!==r.test(out)))warnings.push('units')
 if(source.length>35&&(out.length<source.length/6||out.length>source.length*5)||/[\p{L}]{1,}/u.test(source)&&norm(out)===norm(source))warnings.push('meaning')
 if(!scripts[languages[to].nllb.split('_')[1]].test(out))warnings.push('script')
 for(const r of Object.values(scripts))r.lastIndex=0
 return [...new Set(warnings)]
}
export function chunks(text,limit=320){
 const out=[]
 for(const para of text.trim().split(/\n+/)){
  let s=para.trim()
  while(s.length>limit){
   const part=s.slice(0,limit),n=Math.max(...['. ','! ','؟ ','? ','。','، '].map(x=>part.lastIndexOf(x)+1))
   let at=n>limit/4?n:part.lastIndexOf(' ')
   if(at<=0)at=limit
   if(/[\ud800-\udbff]/.test(s[at-1]))at--
   out.push(s.slice(0,at));s=s.slice(at).trim()
  }
  if(s)out.push(s)
 }
 return out
}
export function memory(rows){
 const recent=rows.slice(-10).map(({source,text,from,to})=>({source:source.slice(0,280),text:text.slice(0,280),from,to}))
 const anchors=rows.slice(0,-10).filter(r=>/\d|[A-Z]{2}|اسمي|اسمه|mi chiamo|si chiama|اتفق|accordo/i.test(r.source)).slice(-6).map(r=>r.source.slice(0,160))
 return {recent,anchors}
}
export const capRows=rows=>rows.slice(-200)
export function makePayload(data){
 const {text,from,to,mode,tone,history=[],terms=[]}=data
 return {text,from:languages[from].english,to:languages[to].english,mode,tone,context:memory(history),terms:terms.filter(t=>t.from===from&&t.to===to&&norm(text).includes(norm(t.a))).slice(0,24).map(t=>[t.a,t.b])}
}
// Restore written ml only next to the identical numeric token and only for
// attested ASR/MT spelling errors. Do not convert quantities or infer units.
export function preserveUnits(source,text,from,to){
 if(!['eg','ar','it'].includes(from)||!['eg','ar','it'].includes(to))return text
 const units=new Set([...source.matchAll(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*(?:ml|مل)(?=\s|[.،,]|$)/gi)].map(x=>x[1]))
 if(!units.size)return text
 return text.replace(/(^|\s)(\d+(?:[.,]\d+)?)\s+(mil|ميل|ملي)(?=\s|[.،,]|$)/gi,(all,space,n,u)=>{
   if(!units.has(n))return all
   if(to==='it'&&u.toLowerCase()==='mil')return space+n+' ml'
   return to!=='it'&&/^م/u.test(u)?space+n+' مل':all
 })
}
