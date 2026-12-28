import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {transfer} from './transfer.mjs'
import {direction} from '../src/core.js'
function load(name){
 return readFileSync('docs/'+name+'.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line))
}
test('600 unique evaluation inputs have traceable outputs and ordered reference IDs',()=>{
 const raw=load('raw'),review=load('review'),more=load('transfer')
 assert.equal(review.length,raw.length)
 assert.equal(transfer.length,more.length)
 assert.equal(new Set([...raw,...more].map(r=>r.source)).size,600)
 for(const [index,row] of review.entries()){
  assert.equal(row.id,raw[index].id)
  assert.equal(row.auto,raw[index].from)
  assert.ok(row.text.trim())
  assert.ok(Array.isArray(row.flags))
 }
 for(const [index,entry] of more.entries()){
  const [expected,source,ref]=transfer[index]
  assert.equal(entry.source,source)
  assert.equal(entry.ref,ref)
  assert.equal(entry.from,expected)
  assert.equal(direction(source,['eg','it']),expected)
  assert.ok(entry.ms>0&&entry.text.trim())
 }
})
test('paired voice probes use the same six fixture prompts for both ASR sizes',()=>{
 const rows=load('recognition')
 const small=rows.filter(r=>r.model==='small')
 assert.equal(small.length,6)
 for(const r of small){
  const base=rows.find(x=>x.model==='base'&&x.code===r.code)
  assert.equal(base.input,r.input)
  assert.equal(base.lang,r.voice.slice(0,2))
  assert.equal(r.lang,base.lang)
 }
})
test('all three model probes used identical inputs, with eight recorded outputs each',()=>{
 const rows=load('model-probe')
 assert.equal(rows.length,24)
 assert.equal(new Set(rows.map(r=>r.model)).size,3)
 for(let i=1;i<=8;i++){
   const group=rows.filter(r=>r.id===i)
   assert.equal(new Set(group.map(x=>x.source)).size,1)
   assert.equal(new Set(group.map(x=>x.model)).size,3)
   assert.ok(group.every(x=>x.text.trim()&&x.ms>0))
 }
})
