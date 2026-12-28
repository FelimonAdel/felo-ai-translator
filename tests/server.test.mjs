import {test} from 'node:test'
import assert from 'node:assert/strict'
import api from '../server/worker.js'
const origin='https://example.test',code='t'.repeat(32)
const build=(body,website=origin,value=code)=>new Request('https://worker.test/',{method:'POST',headers:{Origin:website,Authorization:'Bearer '+value,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(JSON.stringify(body)))},body:JSON.stringify(body)})
test('optional proxy fails closed on unauthorized origins, bad secrets and large requests',async()=>{
 const env={APP_ORIGIN:origin,ACCESS_CODE:code}
 assert.equal((await api.fetch(build({},'https://other.test'),env)).status,403)
 assert.equal((await api.fetch(build({},origin,'bad'),env)).status,401)
 assert.equal((await api.fetch(build({body:'a'.repeat(41000)}),env)).status,413)
 assert.equal((await api.fetch(build({op:'translate',text:'Hi'}),{APP_ORIGIN:origin})).status,401)
})
test('risk-sensitive turns get an extra review and clarification is explicit',async()=>{
 let runs=0
 const env={APP_ORIGIN:origin,ACCESS_CODE:code,AI:{run:async()=>({response:++runs===1?'Il totale è 100 euro':'[CLARIFY]'})}}
 const r=await api.fetch(build({op:'translate',text:'المبلغ 100 يورو'}),env)
 assert.equal(runs,2);assert.equal(r.headers.get('Cache-Control'),'private, no-store')
 assert.deepEqual(await r.json(),{clarify:true})
})
