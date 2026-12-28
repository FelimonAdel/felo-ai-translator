// Concept pairs for loss detection. A match is a cue to check, never a new fact
// to insert. Narrow matches reduce warnings for unrelated senses of common words.
const cues=[
 [/\bpreventiv[oi]\b/i,/عرض (?:ال)?(?:سعر|اسعار)|تقدير (?:ال)?تكلف|تسعير/],
 [/\b(?:spedizion[ei]|spedi(?:amo|re|sco|to|ta|te)|caric[oi])\b/i,/شحن|حمول|هنبعت|ارسال|نبعت/],
 [/\b(?:dogan[ae]|doganal[ei])\b/i,/جمرك|جمارك/],
 [/\b(?:consegn\w*|recapit\w*)\b/i,/تسليم|توصيل|سلم|وصل/],
 [/\b(?:camion|autocarro)\b/i,/شاحن|عربي[ةه] (?:ال)?نقل|سيار[ةه] (?:ال)?نقل|لوري/],
 [/\b(?:bonific[oi]|trasferimento bancario)\b/i,/تحويل|حوال/],
 [/\bfattur[ae]\b/i,/فاتور|فواتير/],
 [/\bcertificat[oi] (?:di |d[’'])(?:origine|provenienza)\b/i,/شهاد\S* (?:ال)?منش/],
 [/\bpolizz[ae] di carico\b/i,/بولي[صس]\S* (?:ال)?شحن|سند (?:ال)?شحن/],
 [/\b(?:farmac[oi]|medicin[ae]|medicinal[ei])\b/i,/دوا|ادوي/],
 [/\bpenicillin[ae]\b/i,/بن(?:ي)?سلين|بنسيلين|بنسلين/],
 [/\b(?:allergi\w+|allergic\w*)\b/i,/حساس/],
 [/\b(?:dos[ei]|dosaggio)\b/i,/جرع/],
 [/\b(?:ricetta|prescrizione)\b/i,/روشت|وصف/],
 [/\b(?:accettat[oaie]|approvat[oaie])\b/i,/وافق|موافق|قبل|قبول|اعتمد/],
 [/\b(?:contratt[oi]|accordo scritto)\b/i,/عقد|عقود|اتفاق مكتوب/],
 [/\b(?:avvocat[oi]|legale di fiducia)\b/i,/محام/],
 [/\b(?:rifiutat[oaie]|respint[oaie])\b/i,/رفض|مرفوض/],
 [/\b(?:prenotazion[ei]|prenotat[oaie])\b/i,/حجز|حجوز/],
 [/\b(?:passaport[oi])\b/i,/باسبور|جواز (?:ال)?سفر/],
 [/\b(?:annullat[aoie]|cancellat[aoie])\b/i,/لغ[يىا]|الغاء|اتلغ/],
 [/\b(?:confine|frontiera)\b/i,/حدود/],
 [/\b(?:chiav[ei])\b/i,/مفتاح|مفاتيح/],
 [/\b(?:tass[ae]|impost[ae]|IVA)\b/i,/ضريب|ضرائ/],
]
export function conceptLost(input,out,from,to){
 if(!((from==='it'&&['ar','eg'].includes(to))||(to==='it'&&['ar','eg'].includes(from))))return false
 // Arabic → Italian uses a smaller list because Arabic fragments can be
 // ambiguous in isolation (e.g. دوا in دوار).
 const normalize=s=>s.replace(/[إأآ]/g,'ا').replace(/[ـً-ْ]/g,'')
 const a=normalize(input),b=normalize(out)
 if(from==='it'){
   if(/(?:^|[\s,])dov(?:e\b|['’]\s*[eè])/i.test(a)&&!/(?:فين|اين|مكان)/.test(b))return true
   if(/\bfreddo cane\b/i.test(a)&&/كلب/.test(b))return true
   return cues.some(([it,ar])=>it.test(a)&&!ar.test(b))
 }
 if(/^(?:فين |اين )/.test(a)&&!/\bdov(?:e\b|['’]\s*[eè])/i.test(b))return true
 const exact=[
  [/بنسلين|بنسيلين|بنيسلين/,/penicillin/i],
  [/عرض سعر/,/preventivo|quotazione|offerta|proposta di prezzo/i],
  [/بوليصة الشحن/,/polizza di carico/i],
  [/شهادة المنش/,/certificato (?:di |d[’'])origine/i],
  [/فاتورة/,/fattura/i],
  [/ضريبة/,/tass[ae]|impost[ae]|IVA/i],
  [/جمارك/,/dogan/i]
 ]
 return exact.some(([ar,it])=>ar.test(a)&&!it.test(b))
}
export function localizeArabic(s){
 return s.replace(/^هل يمكنك (?:ان |أن )?/,'ممكن ')
  .replace(/^لا أتذكر /,'مش فاكر ').replace(/^أود /,'عايز ')
  .replace(/(^|[\s،])(?:غداً|غدا|غدًا)(?=$|[\s،.!؟])/g,'$1بكرة')
  .replace(/(^|[\s،])الآن(?=$|[\s،.!؟])/g,'$1دلوقتي')
  .replace(/(^|[\s،])مجدداً?(?=$|[\s،.!؟])/g,'$1تاني')
  .replace(/(^|[\s،])الدواء(?=$|[\s،.!؟])/g,'$1الدوا')
  .replace(/^إنه بارد جداً/,'الجو برد أوي')
}

