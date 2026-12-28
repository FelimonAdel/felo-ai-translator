export let locale='ar'
export function lang(value){locale=value}
export function t(str){const a=str.split('|');return a[locale==='it'?2:locale==='en'?1:0]||a[0]}
export const tabs=['مباشر|Live|Voce','النص|Text|Testo','الملفات|Files|File','المساعد|Assistant|Assistente','السجل|History|Cronologia','الإعدادات|Settings|Impostazioni']
export const fields=['تلقائي|Automatic|Automatico','حياة يومية|Everyday|Quotidiano','أصحاب|Friends|Amici','عيلة|Family|Famiglia','رسمي|Formal|Formale','مقابلة عمل|Job interview|Colloquio','شغل وشركات|Business|Lavoro','تجارة دولية|International trade|Commercio','استيراد وتصدير|Import & export|Import ed export','مبيعات|Sales|Vendite','شحن ولوجستيات|Logistics|Logistica','عقود|Contracts|Contratti','بنوك|Banking|Banca','مستشفى|Hospital|Ospedale','صيدلية|Pharmacy|Farmacia','شرطة|Police|Polizia','بلدية|Municipality|Comune','جهات حكومية|Public offices|Uffici pubblici','سفر|Travel|Viaggio','فنادق|Hotels|Hotel','مطاعم|Restaurants|Ristoranti','تسوّق|Shopping|Acquisti','قانوني|Legal|Legale','عاطفي|Romance|Sentimenti']
export const msgs={
 signal:'الميكروفون استقبل صوت واتقفل.|Microphone received sound and is now off.|Il microfono ha ricevuto audio ed è stato spento.',
 nosignal:'الصوت ضعيف أو مفيش إشارة. الميكروفون اتقفل.|Low or no input. Microphone is now off.|Segnale basso o assente. Microfono spento.',
 meter:'اتكلم دلوقتي. الاختبار هيقف بعد ٥ ثواني.|Speak now. The test stops after 5 seconds.|Parla ora. La prova si ferma dopo 5 secondi.',
 testmic:'جرّب الميكروفون ٥ ثواني|Test mic for 5 seconds|Prova microfono per 5 secondi',
 sample:'جرّب الصوت|Test voice|Prova la voce',
 idle:'ابدأ المحادثة|Start conversation|Avvia conversazione',warm:'بنجهّز النموذج|Preparing model|Preparazione modello',listen:'بسمعك…|Listening…|In ascolto…',record:'اتكلم براحتك…|Hearing you…|Parla pure…',decode:'بحوّل الصوت لنص|Transcribing|Trascrizione',translate:'بترجم…|Translating…|Traduzione…',speak:'بنطق الترجمة|Speaking|Lettura in corso',paused:'متوقفة مؤقتًا|Paused|In pausa',scan:'بقرأ الملف…|Reading file…|Lettura file…',ask:'بجهّز الرد…|Thinking…|Sto pensando…',permission:'في انتظار إذن الميكروفون|Waiting for microphone permission|Autorizza il microfono',
 mic:'الميكروفون مش متاح. راجع إذن الميكروفون في المتصفح، أو استخدم النص.|Check microphone permission or switch to text.|Controlla il permesso per il microfono o usa il testo.',
 model:'تعذر تشغيل النموذج. راجع النت ومساحة الجهاز وجرب تاني.|Could not load the model. Check storage and connection, then retry.|Modello non disponibile. Controlla spazio e rete e riprova.',
 memory:'الذاكرة مش كفاية. اقفل التبويبات المفتوحة وجرب الوضع النصي.|Insufficient memory. Close other tabs and try text.|Memoria insufficiente. Chiudi altre schede e prova il testo.',
 network:'الاتصال بالخدمة فشل. جرب المحرك المحلي.|Service unreachable. Try local mode.|Servizio non raggiungibile. Prova la modalità locale.',
 timeout:'الطلب أخد وقت طويل. جرب تاني.|Request timed out. Try again.|Tempo scaduto. Riprova.',
 offline:'النموذج مش جاهز من غير إنترنت. اتصل بالنت للتحميل الأول.|Connect to download missing model files.|Connettiti per scaricare i file mancanti.',
 unclear:'الصوت مش واضح. اتكلموا واحد واحد أو جرّب الوضع اليدوي.|Unclear audio. Speak one at a time or try manual mode.|Audio poco chiaro. Parlate a turno o usate la modalità manuale.',
 direction:'مش واضح مين بيتكلم. اختار لغة النص يدويًا.|Choose the source language for this message.|Seleziona la lingua di partenza.',
 novoice:'الصوت المحلي مش متاح أو المتصفح منع التشغيل. الترجمة مكتوبة. جرّب زر السماعة.|Local voice unavailable or blocked. Read the text or tap replay.|Voce locale assente o bloccata. Leggi il testo o riprova.',
 empty:'مفيش نتيجة واضحة. جرّب صياغة تانية.|No clear result. Try rephrasing.|Nessun risultato. Riformula la frase.',
 clarify:'المعنى مش واضح. زوّد تفاصيل.|Meaning unclear. Add more context.|Significato ambiguo. Aggiungi dettagli.',
 trick:'تقصد إنه بيهزر معاك ولا بيحاول يخدعك؟ وضّح الجملة.|Joking or deceiving you? Rephrase.|Scherza o ti sta ingannando? Riformula.',
 kindness:'تقصد شكر ولا دعوة ولا طلب؟ كمّل الجملة.|Thanks, a blessing or a request? Add context.|Ringraziamento, augurio o richiesta? Completa la frase.',
 quota:'حصّة الخدمة خلصت. جرّب الترجمة المحلية.|Quota reached. Try local translation.|Quota esaurita. Prova la traduzione locale.',
 locked:'راجع رمز الوصول للخادم.|Check the server access code.|Controlla il codice di accesso.',
 dates:'اليوم أو الموعد|weekday or date|giorno o data',numbers:'الأرقام أو التواريخ|numbers or dates|numeri o date',names:'الأسماء والأكواد|names or codes|nomi o codici',terms:'المصطلحات|terms|termini',units:'الوحدات أو العملة|units or currency|unità o valuta',negation:'النفي والإثبات|negation|negazione',meaning:'اكتمال المعنى|completeness|completezza',script:'لغة الناتج|output language|lingua di arrivo',
 expert:'راجع الكلام مع مترجم متخصص قبل الاعتماد عليه.|Consult a qualified interpreter before relying on this.|Verifica con un interprete qualificato prima di fare affidamento sulla traduzione.',
 size:'الحد 25 ميجا و30 صفحة أو 10 دقايق صوت و30 ألف حرف.|Limit 25 MB, 30 pages, 10 minutes or 30,000 characters.|Limite 25 MB, 30 pagine, 10 minuti o 30.000 caratteri.',
 long:'الدور أطول من دقيقتين. قسم الكلام لأجزاء أقصر.|Turn exceeds 2 minutes. Try shorter turns.|Turno oltre 2 minuti. Usa frasi più brevi.',
 file:'مقدرتش أقرأ الملف. جرّب صورة أو PDF غير محمي أو تسجيل مدعوم.|Cannot read this file. Try a readable PDF, image or audio file.|File illeggibile. Prova un PDF non protetto, una foto o un audio.',
 store:'فشل الحفظ على الجهاز. راجع المساحة المتاحة.|Could not save on this device. Check storage.|Salvataggio non riuscito. Controlla lo spazio.',
 copy:'نسخ|Copy|Copia',edit:'تصحيح النص|Edit original|Modifica originale',replay:'سماع الترجمة|Replay|Ascolta',stop:'إنهاء|End|Termina',save:'حفظ|Save|Salva',close:'إغلاق|Close|Chiudi',del:'حذف|Delete|Elimina',new:'جلسة جديدة|New session|Nuova sessione',cancel:'إلغاء|Cancel|Annulla',
 altArabic:'NLLB · عربي بديل|NLLB · Arabic retry|NLLB · seconda resa araba',personal:'قاموسي|My glossary|Glossario',idiom:'تعبير محلي|Local expression|Espressione',mt:'NLLB',cloud:'Cloud AI',manual:'تصحيح شخصي|Your correction|Correzione'
}
export const m=k=>t(msgs[k]||msgs.model)
