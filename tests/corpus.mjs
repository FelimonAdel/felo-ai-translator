// Parallel references are test fixtures only. They are never imported by the app.
export const cases=[]
function pair(tag,ar,it,context=''){
 for (const [from,to,source,ref] of [['eg','it',ar,it],['it','eg',it,ar]])
   cases.push({id:cases.length+1,tag,from,to,source,ref,context})
}
let tag
for(const row of `
#idiom
أنا هظبطلك الدنيا|Ci penso io a sistemare tutto.
يا عم فكك|Dai, lascia perdere.
ده بيشتغلني|Mi sta prendendo in giro.|قال لي إن القطر بيطير وضحك
إنت على راسي|Ti rispetto tantissimo.
ربنا يخليك|Grazie di cuore.|وصلني لحد البيت وشكرته
أنا مش ناقص|Ci mancava solo questa!
خلاص ماشي|Va bene, d'accordo.|اتفقنا نتقابل بكرة
على عيني وراسي|Con molto piacere.
دي جت في وقتها|Ci voleva proprio.
الحكاية مش مستاهلة|Non ne vale la pena.
واحدة واحدة عليا|Vai piano, per favore.
هو واخدها على أعصابه|È molto teso.
عندك حق|Hai ragione.
حصل خير|Non fa niente.
متشيلش هم|Non ti preoccupare.
#italian
على مهلك|Fai con calma.
كفاية كده|Basta così.
أنا مش فاهم حاجة|Non ci capisco niente.
ولا يهمك|Figurati!
أنا معاك|Ci sto.
سيبها عليا|Ci penso io.
استنى ثانية|Aspetta un attimo.
مش فارقة معايا|Per me è uguale.
مش وقته|Non è il momento.
مافيش مشكلة|Nessun problema.
#humour
يا سلام على المواعيد! اتأخرت ساعة.|Che puntualità! Sei in ritardo di un'ora.
برافو عليك، ضيعت المفتاح تاني!|Complimenti, hai perso di nuovo la chiave!
الدنيا حر لدرجة إن القهوة بتبردني.|Fa così caldo che il caffè mi rinfresca.
ده انت بدري أوي، إحنا خلصنا!|Sei proprio in anticipo, abbiamo finito!
بهزر معاك، متزعلش.|Sto scherzando, non te la prendere.
#proverb
في التأني السلامة|Chi va piano va sano e va lontano.
مش كل ما يلمع دهب|Non è tutto oro quel che luccica.
أحسن متأخر من مفيش|Meglio tardi che mai.
الإيد الواحدة متسقفش|L'unione fa la forza.
الوقت من دهب|Il tempo è denaro.
#mix
أنا عندي meeting بكرة مع الـ manager وعايز أعمل reschedule عشان عندي appointment.|Domani ho una riunione con il responsabile e vorrei spostarla perché ho un appuntamento.
ابعتلي الـ invoice على الإيميل.|Mandami la fattura per email.
عندي colloquio بكرة الصبح.|Domattina ho un colloquio.
ممكن تعمل update للملف قبل الـ call؟|Puoi aggiornare il file prima della chiamata?
الـ deadline اتغير ولا لسه؟|La scadenza è cambiata o no?
أنا محتاج feedback على الـ preventivo.|Mi serve un riscontro sul preventivo.
اعمل cancel للحجز لو سمحت.|Annulla la prenotazione, per favore.
محتاج أعمل check-in دلوقتي.|Devo fare il check-in adesso.
كلمت الـ manager في Milano.|Ho parlato con il responsabile a Milano.
خلصت الـ report وبعته على WhatsApp.|Ho finito la relazione e l'ho mandata su WhatsApp.
#dialect
إزيك يا صاحبي؟|Come stai, amico mio?
إيه الأخبار عندك؟|Che mi racconti?
هنقابل بعض على البحر في إسكندرية.|Ci vediamo sul lungomare ad Alessandria d'Egitto.
أنا لسه راجع من أسيوط.|Sono appena tornato da Assiut.
النهارده الجو سقعة.|Oggi fa freddo.
طب قولي أروح إزاي؟|Allora, dimmi come ci arrivo.
بص هو أنا يعني مش متأكد.|Senti, ecco, non ne sono sicuro.
استنى استنى، قصدي العكس.|Aspetta, aspetta, intendevo il contrario.
عايز أروح المحطة.|Voglio andare alla stazione.
ممكن تكرر آخر حتة؟|Puoi ripetere l'ultima parte?
#typo
انا عاوز اغر المعاد لبكره|Vorrei spostare l'appuntamento a domani.
فين المحطه لو سمحت|Dov'è la stazione, per favore?
ممكن الفتوره|Posso avere la fattura?
انا مش فاههم|Non ho capito.
معلش اتاخرت شويه|Scusa il ritardo.
#franco
ana 3ayez aroo7 el ma7atta|Vorrei raggiungere la stazione.
momken bokra?|Possiamo fare domani?
mesh fahim|Non capisco.
ezayak ya sa7by|Come va, amico?
3andi meeting el naharda|Oggi ho una riunione.
#formal
حضرتك ممكن توضح المستندات المطلوبة؟|Potrebbe indicarmi i documenti necessari?
يشرفني أقابل حضرتك.|È un piacere conoscerLa.
هل ممكن تبعتلي التأكيد كتابة؟|Potrebbe mandarmi una conferma scritta?
لو سمحت كنت محتاج أقدم طلب.|Scusi, vorrei presentare una domanda.
بشكرك على وقتك.|La ringrazio per il tempo che mi ha dedicato.
#context
لا، أنا كنت بتكلم عن التاني.|No, parlavo del secondo.|في قطارين، الأول مباشر والتاني أرخص
أيوه هو ده اللي قصدي عليه.|Sì, è proprio quello che intendevo.|تقصد العقد الجديد؟
خليه زي ما قولنا.|Lasciamolo come avevamo detto.|اتفقنا على السعر
موافق على اللي اتفقنا عليه من شوية.|Sono d'accordo con quanto abbiamo concordato poco fa.|مراجعة شروط البيع
هي وافقت خلاص.|Ha già accettato.|سألت مريم عن الوظيفة
#legal
أنا ما وقعتش على أي ورقة.|Non ho firmato nessun documento.
مش هوقّع قبل ما أقرا العقد.|Non firmerò prima di leggere il contratto.
الموافقة مش إجبارية.|Il consenso non è obbligatorio.
عايز مترجم قبل ما أجاوب.|Vorrei un interprete prima di rispondere.
العقد ساري لحد 15/09/2027.|Il contratto è valido fino al 15/09/2027.
#medical
عندي حساسية من البنسلين.|Sono allergico alla penicillina.
أنا ماخدتش الدوا النهارده.|Oggi non ho preso il medicinale.
مكتوب في الروشتة 2.5 مجم.|Sulla ricetta c'è scritto 2,5 mg.
الألم بدأ من ساعتين.|Il dolore è iniziato due ore fa.
ماما محتاجة دكتور يتكلم عربي.|Mia madre ha bisogno di un medico che parli arabo.
#numbers
السعر 45.50 يورو شامل الضريبة.|Il prezzo è di 45,50 euro IVA inclusa.
رقم الملف AB-2048.|Il numero della pratica è AB-2048.
العنوان Via Roma 12، ميلانو.|L'indirizzo è Via Roma 12, Milano.
الميعاد الساعة 14:30 مش 16:00.|L'appuntamento è alle 14:30, non alle 16:00.
رقم التليفون +39 02 0000 0000.|Il numero di telefono è +39 02 0000 0000.
#logistics
محتاج عرض سعر للشحن المبرد.|Mi serve un preventivo per il trasporto refrigerato.
السعر EXW من المصنع.|Il prezzo è EXW franco fabbrica.
الحمولة 24 طن من الفراولة المجمدة.|Il carico è di 24 tonnellate di fragole surgelate.
ممكن تبعت شهادة المنشأ؟|Puoi mandare il certificato di origine?
عايز نسخة من بوليصة الشحن.|Vorrei una copia della polizza di carico.
#ambiguous
خليه هناك.|Lascialo lì.|المرجع غير محدد، حافظ على الغموض
وصل؟|È arrivato?|شخص أو طرد
ينفع كده؟|Va bene così?|نبرة غير محددة
مش دي.|Non questa.|لا تخترع اسما
طب وبعدين؟|E poi?|لا تخترع إجابة
`.trim().split('\n')){
 if(row.startsWith('#'))tag=row.slice(1)
 else pair(tag,...row.split('|'))
}
// Ten scenarios per named place. Each pair is tested in both directions.
for(const [a,b] of [['ميلانو','Milano'],['روما','Roma'],['تورينو','Torino'],['جنوة','Genova'],['نابولي','Napoli'],['فلورنسا','Firenze'],['بولونيا','Bologna'],['فيرونا','Verona'],['باري','Bari'],['بارما','Parma']]){
 pair('travel','فيه قطر مباشر لـ'+a+'؟','C’è un treno diretto per '+b+'?')
 pair('work','مقابلة الشغل في '+a+'.','Il colloquio di lavoro è a '+b+'.')
 pair('hotel','حجزت أوضة في '+a+' ليلتين.','Ho prenotato una camera a '+b+' per due notti.')
 pair('family','أخويا ساكن في '+a+'.','Mio fratello vive a '+b+'.')
 pair('shipping','الشحنة لسه ماوصلتش '+a+'.','La spedizione non è ancora arrivata a '+b+'.')
 pair('official','لازم أروح بلدية '+a+'؟','Devo andare al Comune di '+b+'?')
 pair('restaurant','فين مطعم كويس في '+a+'؟','Dove si mangia bene a '+b+'?')
 pair('condition','لو وصلت '+a+' كلمني.','Chiamami se arrivi a '+b+'.')
 pair('future','راجع من '+a+' الأسبوع الجاي.','Torno da '+b+' la settimana prossima.')
 pair('long','كنت فاكر إننا هنتقابل في '+a+' بس بعد ما كلمت المكتب قالوا لي إن الاجتماع اتلغى ولسه مفيش ميعاد جديد.','Pensavo che ci saremmo visti a '+b+', ma quando ho chiamato l’ufficio mi hanno detto che la riunione è stata annullata e non c’è ancora una nuova data.')
}
for(const [i,n] of [12,16,27,34,48,51,60,78,83,99,102,115,230,375,490,525,650,800,910,1300].entries()){
 pair('price','الخصم '+n+' يورو.','Lo sconto è di '+n+' euro.')
 pair('bank','لسه ما استلمتش تحويل '+n+' يورو.','Non ho ancora ricevuto il bonifico di '+n+' euro.')
 pair('pharmacy','على العلبة مكتوب '+n+' مل.','Sulla confezione c’è scritto '+n+' ml.')
 pair('code','كود الطلب FE-'+n+' مش FE-'+(n+1)+'.','Il codice è FE-'+n+', non FE-'+(n+1)+'.')
}
