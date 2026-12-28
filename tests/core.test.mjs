import test from 'node:test'
import assert from 'node:assert/strict'
import {cases} from './corpus.mjs'
import {cleanHearing,direction,prepare,review,memory,chunks,languages,capRows,makePayload} from '../src/core.js'
import {translate} from '../src/engine.js'
import {Detector,resample,segments,Mic} from '../src/audio.js'
import {esc} from '../src/ui.js'
import {readFileSync} from 'node:fs'
const ar={from:'eg',to:'it',text:'إنت على راسي',active:()=>true,progress(){}}
test('560 distinct sources, both directions, 20+ groups',()=>{
 assert.equal(new Set(cases.map(r=>r.source)).size,560)
 assert.ok(new Set(cases.map(r=>r.tag)).size>=20)
 for(const x of cases){assert.ok(x.source&&x.ref&&x.to!==x.from);assert.equal(direction(x.source,['eg','it']),x.from);assert.equal(direction(x.source,['it','eg']),x.from)}
})
test('raw benchmark has the same inputs and actual durations',()=>{
 const rows=readFileSync('docs/raw.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))
 assert.equal(rows.length,cases.length)
 rows.forEach((r,i)=>{assert.equal(r.source,cases[i].source);assert.ok(r.ms>0);assert.ok(r.text.trim())})
})
test('manual source and ambiguous numeric-only input',()=>{
 assert.equal(direction('1234',['it','eg']),null)
 assert.equal(direction('OK',['en','it'],'it'),'it')
 assert.equal(direction('أنا مع manager بكرة',['eg','it']),'eg')
 assert.equal(direction('Domani ho un meeting',['eg','it']),'it')
 assert.equal(direction('こんにちは',['ja','en']),'ja')
 assert.equal(direction('merci beaucoup',['it','fr']),'fr')
})
test('personal glossary, dialect and register',async()=>{
 assert.equal(prepare({...ar,tone:'formal'}).direct,'Ho grande stima di Lei.')
 assert.equal((await translate({...ar,terms:[{...ar,a:ar.text,b:'Il mio esempio.'}]})).kind,'personal')
 assert.equal(prepare({...ar,text:'mesh fahim'}).direct,'Non capisco.')
 assert.equal(prepare({...ar,text:'ده بيشتغلني'}).clarify,'trick')
 assert.match(prepare({...ar,text:'ده بيشتغلني',history:[{source:'كان بينصب عليا في الفلوس'}]}).direct,/imbrogliarmi/)
 assert.equal(prepare({...ar,text:'ربنا يخليك'}).clarify,'kindness')
})
test('safety checks catch dropping and adding amounts, polarity, units or IDs',()=>{
 for(const [a,b,k] of [['ميعاد 14:30','alle 16:30','numbers'],['مش النهاردة','oggi','negation'],['الجرعة 5 مجم','La dose è 5 ml','units'],['الشحنة EXW','La spedizione','names'],['بكرة','Domani alle 14','numbers']])assert.ok(review(a,b,'eg','it').includes(k))
 assert.deepEqual(review('٢٫٥ يورو','2,5 euro','eg','it'),[])
 assert.deepEqual(review('3andi meeting','Ho una riunione','eg','it'),[])
 assert.throws(()=>review('hello','','en','it'))
})
test('long text, context and minimization',()=>{
 const rows=Array.from({length:300},(_,i)=>({source:'ordine '+i,text:'طلب '+i,from:'it',to:'eg'}))
 assert.equal(capRows(rows).length,200)
 assert.equal(memory(rows).recent.length,10)
 assert.equal(memory(rows).anchors.length,6)
 const data=makePayload({...ar,history:rows,terms:[{from:'eg',to:'it',a:'secret',b:'do not send'}]})
 assert.ok(!JSON.stringify(data).includes('secret'))
 assert.equal(chunks('a'.repeat(2500)).join(''),'a'.repeat(2500))
 assert.ok(Object.keys(languages).length>=24)
})
test('HTML is escaped and only translated data is rendered',()=>assert.equal(esc('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;'))
test('failed or cancelled inference never yields an invented translation',async()=>{
 await assert.rejects(translate({...ar,text:'بجرب حاجة',active:()=>false}),/cancelled/)
 await assert.rejects(translate({...ar,text:'بجرب حاجة'},async()=>{throw Error('offline')}),/offline/)
 const row=await translate({...ar,text:'شيء جديد',mode:'contracts'},async()=>'Una cosa nuova')
 assert.ok(row.warnings.includes('expert'))
})
const block=value=>new Float32Array(512).fill(value)
test('turn detector keeps brief pauses, cuts on silence and ignores clicks',()=>{
 const d=new Detector(16000,1100),events=[]
 const feed=(x,n)=>{for(let i=0;i<n;i++)events.push(d.feed(block(x)))}
 feed(0,20);feed(.1,2);feed(0,55)
 assert.equal(events.some(e=>e.start),false)
 feed(.1,23);feed(0,22);feed(.15,26)
 assert.equal(events.filter(x=>x.start).length,1)
 assert.equal(events.filter(x=>x.audio).length,0)
 feed(0,40);assert.equal(events.filter(x=>x.audio).length,1)
 assert.equal(d.gate,false)
})
test('sample rate, silent clips and long utterances',()=>{
 assert.equal(resample(new Float32Array(48000),48000).length,16000)
 assert.equal(segments(block(0)).length,0)
 const pcm=new Float32Array(16000*55).fill(.11),parts=segments(pcm)
 assert.equal(parts.reduce((sum,p)=>sum+p.length,0),pcm.length);assert.ok(parts.every(p=>p.length<=27*16000))
})
test('playback gate disables all tracks and stop releases them',()=>{
 const t={enabled:true,stop(){this.stopped=true}}
 const mic=new Mic()
 mic.stream={getAudioTracks:()=>[t],getTracks:()=>[t]}
 mic.enable(false);assert.equal(t.enabled,false);assert.equal(mic.listening,false)
 mic.enable(true);assert.equal(t.enabled,true)
 mic.stop();assert.equal(t.stopped,true);assert.equal(t.enabled,false);assert.equal(mic.stream,null)
})

test('weekdays added in speech or moved between days are flagged before playback',()=>{
 assert.ok(review('Dove si trova la stazione?','يوم الجمعة بتجد المحطة','it','eg').includes('dates'))
 assert.ok(review('بكرة','Oggi','eg','it').includes('dates'))
 assert.ok(!review('يوم الاتنين','Lunedì','eg','it').includes('dates'))
})
test('restore ml only on exact quantity, keep review flag and ignore food terms',async()=>{
 const row=await translate({...ar,text:'على العلبة 24 مل.',mode:'pharmacy'},async()=>'Sulla confezione 24 mil.')
 assert.equal(row.text,'Sulla confezione 24 ml.');assert.ok(row.warnings.includes('units'))
 const other=await translate({...ar,text:'على العلبة 24 مل.'},async()=>'Sulla confezione 25 mil.')
 assert.ok(other.text.endsWith('25 mil.'));assert.ok(other.warnings.includes('numbers'))
 assert.deepEqual(review('فراولة مجمدة','Fragole surgelate','eg','it'),[])
})
test('a different sequence of dates, times or payment amounts cannot pass silently',()=>{
 assert.ok(review('يوم السبت مش الجمعة','Venerdì, non sabato.','eg','it').includes('dates'))
 assert.ok(review('١٤:٣٠ مش ١٦:٠٠','16:00 non 14:30','eg','it').includes('numbers'))
})
test('unmarked allergies and medicines demand review even in everyday mode',async()=>{
 for(const raw of ['Sono allergico alla penicillina.','La dose è 2 mg.','اسم الدوا إيه؟','ممكن تيجي الصيدلية معايا؟']){
  const row=await translate({...ar,text:raw,mode:'auto'},async()=>'Va bene.')
  assert.ok(row.warnings.includes('expert'))
 }
 const food=await translate({...ar,text:'فراولة مجمدة'},async()=>'Fragole surgelate.')
 assert.ok(!food.warnings.includes('expert'))
})
test('mixed work requests go to the model as whole sentences',()=>{
 const r=prepare({...ar,text:'عندي meeting النهاردة مع الـ manager وعايز أعمل reschedule عشان عندي مكالمة.'})
 assert.equal(r.direct,undefined)
 assert.equal(r.clean,'لدي اجتماع اليوم مع المسؤول وأود نقل موعده لأن لدي مكالمة.')
 assert.equal(r.standard,true)
 assert.equal(prepare({...ar,text:'ممكن تبعت العقد؟'}).clean,'هل يمكنك إرسال العقد؟')
})
test('a missed logistics concept gets a second Arabic rendering, with regressions rejected',async()=>{
 const base={...ar,from:'it',to:'eg',text:'È arrivato il camion?'}
 const replace=await translate(base,async(_,o)=>o.to==='arb_Arab'?'هل وصلت الشاحنة؟':'وصل الكتاب؟')
 assert.equal(replace.kind,'altArabic')
 assert.equal(replace.warnings.length,0)
 const keep=await translate(base,async(_,o)=>o.to==='arb_Arab'?'هل وصلت الشاحنة 54؟':'وصل الكتاب؟')
 assert.ok(keep.warnings.includes('terms'))
 assert.equal(keep.text,'وصل الكتاب؟')
 assert.ok(review('الشحنة في الجمارك','La spedizione è arrivata','eg','it').includes('terms'))
})
test('keep the location question in spoken Egyptian and never rewrite a verb after فينا',()=>{
 assert.equal(cleanHearing('فينا الفندق، لو سمحت؟','eg'),'فين الفندق، لو سمحت؟')
 assert.equal(cleanHearing('فينا نروح المطعم؟','eg'),'فينا نروح المطعم؟')
 assert.equal(cleanHearing('فينا المطعم','ar'),'فينا المطعم')
 assert.ok(review('فين الفندق؟','Possiamo andare in albergo?','eg','it').includes('terms'))
 assert.deepEqual(review('فين الفندق؟',"Dov'è l'albergo?",'eg','it'),[])
 assert.deepEqual(review('فين الفندق؟',"Dove si trova l'albergo?",'eg','it'),[])
})
