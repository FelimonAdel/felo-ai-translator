# FELO AI Translator • Architecture and operations

[Usage in Arabic](../README.md) · [Evaluation](TESTS.md) · [Workflow](../.github/workflows/pages.yml)

## One-phone runtime

This repository ships a static PWA. It uses no rooms, user directory, device pairing or synchronization. The only required runtime is a compatible browser on a secure origin with enough memory for the chosen models.

| Stage | Implementation | Boundary |
|---|---|---|
| Session | [app.js](../src/app.js), [ui.js](../src/ui.js) | One session and two selected languages. The two Arabic varieties use the same recognition language and cannot form a two-way pair with each other. |
| Capture | [audio.js](../src/audio.js), [capture.js](../public/capture.js) | User gesture, local microphone permission and Web Audio. Tracks start disabled. No audio is routed from the worklet to the speaker. |
| Segmentation | Detector and segments | 32 ms audio blocks, adaptive energy threshold, about 300 ms pre-roll, 88 ms onset and a configurable quiet interval. Turns shorter than 200 ms of activity are rejected. Stop at 120 s. Split long turns close to low-energy points, at most 27 s each, resampled to mono 16 kHz. |
| Recognition | [speech-model.js](../src/speech-model.js) | Whisper language scores are restricted to the selected pair. Weak separation or a strong third language can trigger a request to repeat. The first accepted language holds for the rest of the turn. Manual mode forces the chosen speaker language. |
| Translation | [engine.js](../src/engine.js), [core.js](../src/core.js) | Exact personal entries and curated idioms have explicit labels. Other text uses the neural model. Text direction uses scripts, a small vocabulary, Arabizi clues and constrained franc-min. The user can set the source explicitly. |
| Review | [terms.js](../src/terms.js), core review | Compare digit order, amounts, selected units, currencies, uppercase codes, dates, polarity, script, some concepts and glossary matches. A rule can over-warn or miss a serious issue. Warnings suppress automatic speech. |
| Speech | [audio.js](../src/audio.js) | Use local SpeechSynthesis voices reported by the OS, preferring the exact locale. Control rate, volume and individual voices. A missing voice leaves text visible. |
| Documents | [files.js](../src/files.js) | PDF.js extracts the text layer and rasterizes textless pages for Tesseract. Images are scaled before OCR. Browser-supported audio is decoded with Web Audio. Text is editable before translation. |
| Assistant | [coach.js](../src/coach.js) | Isolated prompts for eight tasks. A few known expressions have fixed notes. Local generation uses a small experimental Qwen model. Assistant output is never injected into the live transcript. |

### Lifecycle and latency

A new request increments a generation number. Late results cannot append a stale turn. Canceling active inference terminates its worker. Model initialization retries once on eligible failures. Hiding the live page or ending a session releases the audio tracks and stops speech. On an automatic turn the track is disabled **before** decoding, translating and synthesizing. It reopens about 480 ms after playback completes. Echo cancellation, gain control and noise suppression are requested from the browser. People speaking simultaneously or over the translation can be missed. This is turn-by-turn interpretation. It does not identify individuals, separate overlapping voices or measure emotions.

The [worker](../src/engine.worker.js) pins model revisions for [NLLB](https://huggingface.co/Xenova/nllb-200-distilled-600M), [Whisper Base](https://huggingface.co/onnx-community/whisper-base), [Whisper Small](https://huggingface.co/onnx-community/whisper-small) and [Qwen](https://huggingface.co/onnx-community/Qwen3.5-0.8B-ONNX-OPT). Transformers.js uses ONNX Runtime Web, single-thread WASM, to avoid requiring cross-origin isolation headers. The worker serializes inference and keeps loaded pipelines until unloaded. Swapping between the assistant and translation frees the previous model worker. Delays depend on bandwidth, free memory, device thermal limits and speech length. Translation times shown on cards measure the translation stage and can include initialization. Live timing also includes pause detection, transcription and speech startup.

### Context and limits

- Local translation checks up to five recent turns for a few ambiguous expressions and register cues. Normalization covers selected mixed words and Egyptian spelling. Local NLLB takes only the current chunk. It cannot provide general long-term dialogue reasoning. No retraining occurs.
- For a suspected lost concept in Italian to Egyptian Arabic, an alternative using standard Arabic is tried with the same model. Keep it only when the concept check clears without introducing another warning. Some colloquial wording is restored and the card labels this path. Formal Arabic may remain.
- The specialist presets affect review warnings, some forms of address and the optional cloud prompt. They share the same local model. Arabic dates and negation are limited heuristics, especially for colloquial spelling and words expressing numbers.
- The optional cloud payload has ten recent turns clipped at 280 characters per field, up to six earlier anchor phrases of 160 characters and up to 24 matching entries. Anchors are simple cues, including numbers, acronyms and prior agreements.
- At most 200 turns remain in one in-memory conversation. Text is split at paragraphs, punctuation or a hard limit of 320 characters locally and 1200 remotely. The displayed source is preserved. Layout, tables, RTL word order and audio codec support vary. No document facsimile is generated.

## Privacy

The published default has no provider secret, analytics, application login or cloud inference endpoint. Its local code sends no recording, transcript or document to a provider for translation. The system can still process permission requests, clipboard content, downloads and explicit sharing. Model downloads and OCR language files require network requests. Hosting and download providers see ordinary connection metadata. [GitHub describes its Pages logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).

The service worker caches static assets in a versioned FELO cache. Model weights use a separate browser cache where available. Loading different languages may request more OCR data. The shell can work offline after installation. Model cache survival is browser-dependent.

Preferences are persistent. History starts off. If enabled, up to 40 groups of up to 200 text entries are retained, subject to browser storage quotas. Glossary entries require an explicit save. None of the application code persists source audio or images. These stores use the `felo.ai.v1.` prefix. The history, edited text, glossary and raw transcription corrections are readable by users of this browser and by same-origin code, including sibling project sites under `felimonadel.github.io`. Use an isolated browser profile or separate origin and leave history off for sensitive conversations. Erasing data removes the app keys and caches and unregisters its worker. Reopening can immediately cache the empty shell again. Exported copies are separate.

Generated text is HTML-escaped. The page uses a content security policy restricting scripts, workers and connections. Keep project dependencies and other applications on the shared origin trusted. Avoid opening untrusted large files. The size limit cannot cap all decoded memory use. Audit dependency upgrades and retest microphone consent, turn ending, playback gating, cancellation and exports.

## Optional server

[server/worker.js](../server/worker.js) and [wrangler.toml](../server/wrangler.toml) are an **inactive** adapter for a private Cloudflare Workers AI binding. No cloud account was provisioned or charged. The repository has an adapter test with a simulated binding. Service availability, retention, quota, pricing and the configured model must be checked before activation. Do not opt in unless the provider terms for your data, including training, are acceptable. Never put access codes or provider secrets into source files, commits, chat messages, public repository variables or frontend build variables.

1. For a separately configured account, inspect [Workers AI](https://developers.cloudflare.com/workers-ai/) model availability and limits. Restrict usage and set request limits on that account before use. Verify `APP_ORIGIN` and `MODEL`. Limit the worker to your own trusted origin.
2. With the Cloudflare CLI authenticated for that account, use `npx wrangler secret put ACCESS_CODE` inside `server/` and enter a random, high-entropy secret of at least 32 characters at the secure prompt. Deploy only after confirming the service terms and cost constraints. Use `npx wrangler deploy` to publish.
3. Set only the public HTTPS workers.dev origin in the GitHub Actions variable `VITE_FELO_ENDPOINT` and rebuild. The app allows enabling the server in Settings only when that URL exists. Enter the private worker passcode in that session. Never enter a provider API key.
4. The worker checks Origin and the bearer code, constrains request type and size, disables response caching and can request a second review for sensitive text. This can consume additional quota. The optional passcode is kept only in memory. Enabling cloud sends the chosen text, bounded context and matching terminology to that service. File extraction and speech recognition stay local. Cloud calls have a 30-second timeout.
5. Turn off cloud to clear the passcode, remove the public variable and rebuild to disable this path. Revoke the secret or disable the worker separately. Cloud failures are surfaced, without silently sending text to another provider.

## Maintenance

Use Node.js 24 and `npm ci`. The lockfile pins JS dependencies. Review `scripts/build.mjs` if changing the PDF.js, ONNX or Tesseract version. Update the matching worker file, the pinned model revision and model download notices together. Whisper uses a version-dependent encoder API. Validate it with generated audio when upgrading Transformers.js. Run the full workflow on changes affecting audio or inference. Only `dist/` ships to Pages. Tests, evaluation output and the optional server are excluded. If forking, change the smoke-test URL and server origin before publication.

