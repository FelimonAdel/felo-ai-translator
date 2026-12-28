# FELO AI Translator

مترجم شخصي على موبايل واحد، بالمصري والإيطالي افتراضيًا. فيه محادثة صوتية وتحريرية وقراءة ملفات ومساعد لغة. الترجمة المحلية بتستخدم NLLB للاستخدام الشخصي غير التجاري. تجنب استخدامه وحده في المواقف الطبية والقانونية.

## Development

Use Node.js 24. Run `npm ci`, `npm run build` then `npm run dev` for the production preview. Model downloads are opt-in. No API key is required. See [the evaluation cases](tests/corpus.mjs) and [raw model outputs](docs/raw.jsonl). These fixtures never ship in the PWA.

Original code © FelimonAdel. Third-party dependencies and models retain their respective licenses.
