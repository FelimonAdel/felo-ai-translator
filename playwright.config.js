import {defineConfig} from '@playwright/test'
import path from 'node:path'
const published=process.env.FELO_SITE_TEST==='1'
const real=process.env.FELO_MODEL_TEST==='1'
export default defineConfig({
 testDir:'./tests',testMatch:published?'published.spec.js':real?'model.spec.js':'ui.spec.js',reporter:'line',workers:1,timeout:(published||real)?480000:35000,
 use:{baseURL:process.env.FELO_TEST_URL||'http://127.0.0.1:4173/',browserName:'chromium',
  launchOptions:{args:real?['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+path.resolve('voice.wav')]:[]}},
 webServer:process.env.FELO_TEST_URL?undefined:{command:'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',url:'http://127.0.0.1:4173/',reuseExistingServer:!process.env.CI}
})
