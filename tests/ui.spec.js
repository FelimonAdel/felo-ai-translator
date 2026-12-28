import {test,expect} from '@playwright/test'
const button=(p,act)=>p.locator('[data-act="'+act+'"]')
const click=(p,act)=>button(p,act).click()
const check=async p=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
for(const width of [360,412,768,1280]){
 test('screen layout and navigation at '+width,async({page:p})=>{
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.setViewportSize({width,height:860})
  await p.goto('./')
  await expect(button(p,'primary')).toBeVisible()
  await check(p)
  await click(p,'swap')
  await expect(p.locator('[data-set="lang0"]')).toHaveValue('it')
  await click(p,'mode:1');await expect(button(p,'manual:eg')).toBeVisible()
  await click(p,'mode:2');await expect(p.locator('.faceBlock')).toHaveCount(2)
  await click(p,'rotate');await expect(p.locator('.rotate')).toHaveCount(0)
  await click(p,'theme');await expect(p.locator('body')).toHaveClass('dark')
  for(const tab of ['text','files','coach','history','settings']){
    await click(p,'tab:'+tab);await check(p)
  }
  await p.locator('[data-set=locale]').selectOption('it')
  await expect(p.locator('html')).toHaveAttribute('dir','ltr')
  await p.locator('[data-set=locale]').selectOption('en')
  await click(p,'tab:live');await check(p)
  expect(errors).toEqual([])
 })
}
test('private mode, idiomatic override, corrections and deletion',async({page:p})=>{
 await p.goto('./');await click(p,'tab:text')
 const send=async txt=>{await p.fill('#draft',txt);await click(p,'submit')}
 await send('أنا هظبطلك الدنيا')
 await expect(p.locator('.translation')).toHaveText('Ci penso io a sistemare tutto.')
 expect(await p.evaluate(()=>localStorage.getItem('felo.ai.v1.history'))).toBeNull()
 await click(p,'tab:history');await p.locator('[data-set="save"]').check()
 await click(p,'tab:text');await send('يا عم فكك')
 await p.locator('[data-act^="edit:"]').click()
 await p.locator('[name=translation]').fill('Lascia perdere!')
 await p.locator('dialog .solid').click()
 await expect(p.locator('.translation')).toHaveText('Lascia perdere!')
 await click(p,'tab:history');await p.fill('#query','perdere')
 await expect(p.locator('#results .card')).toHaveCount(1)
 await p.locator('[data-act^="remove:"]').click()
 await expect(p.locator('.card')).toHaveCount(0)
})
test('real local file input, download notice, no implicit AI download',async({page:p})=>{
 const requests=[]
 p.on('request',r=>{if(r.url().includes('huggingface.co'))requests.push(r.url())})
 await p.goto('./');await click(p,'tab:files')
 await p.setInputFiles('#file',{name:'example.txt',mimeType:'text/plain',buffer:Buffer.from('Buongiorno Milano')})
 await expect(p.locator('#draft')).toHaveValue('Buongiorno Milano')
 await click(p,'submit');await expect(p.locator('dialog')).toContainText('NLLB')
 await click(p,'close');expect(requests).toEqual([])
})
test('unavailable model never creates a translation',async({page:p})=>{
 await p.route('https://huggingface.co/**',r=>r.abort())
 await p.goto('./');await click(p,'tab:text');await p.fill('#draft','Vorrei cambiare giorno')
 await click(p,'submit');await p.locator('dialog .solid').click()
 await expect(p.locator('#toast')).toBeVisible({timeout:20000})
 await expect(p.locator('.card')).toHaveCount(0)
 await expect(p.locator('#draft')).toHaveValue('Vorrei cambiare giorno')
})
