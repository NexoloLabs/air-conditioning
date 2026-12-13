import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,lists,communication,capacity,collection,prepare,addKit,chooseService,issues,wishes,changePlace,compose,priceFor,rub} from '../app/catalog.ts';

test('approved slots have distinct identities and explicit sources',()=>{
 for (const [k,v] of Object.entries(lists)){
  assert.equal(new Set(v.map(x=>x.id)).size,v.length);
  assert.ok(v.length>=capacity[k]);
  assert.ok(v.every(r=>['verified','illustrative'].includes(r.status)));
  assert.equal(collection(k).length,capacity[k]);
 }
});
test('partial collection avoids duplicating a known item and preserves overflow',()=>{
 const rows=lists.systems;
 assert.equal(collection('systems',rows.slice(0,1)).filter(r=>r.id===rows[0].id).length,1);
 assert.deepEqual(collection('systems',[...rows,...rows]),[...rows,...rows]);
});
test('mounted kit estimate binds both component values',()=>{
 const q=lists.quotes[0], k=priceFor(q);
 const text=compose(prepare(initial,{kind:'quote',id:q.id}));
 for(const v of [q.amount,k.value,k.value+q.amount])assert.ok(text.includes(rub(v)));
 assert.ok(text.includes('для примера'));
});
test('changing service clears price and prior selections incompatible with the new task',()=>{
 const chosen=prepare(initial,{kind:'quote',id:lists.quotes[0].id});
 const service=prepare(chosen,{kind:'service'});
 assert.equal(service.kit,'');assert.equal(service.offer,'');
 assert.ok(!compose(service).includes('₽'));
 const k=addKit(chosen,lists.systems.at(-1).id);assert.equal(k.offer,'');assert.equal(k.kit,lists.systems.at(-1).id);
 const advice=chooseService(k,'');assert.equal(advice.kit,'');
});
test('multiple overlapping positions remain independent and never imply calculations',()=>{
 const p=changePlace(changePlace(changePlace({},'bed',2),'desk',2),'sofa',2);
 assert.equal(Object.keys(p).length,3); assert.ok(wishes(p).includes('Кровать справа у окна.'));
 const q=changePlace(p,'desk',-1);assert.equal(Object.keys(q).length,2);
 assert.ok(!wishes(q).includes('Стол'));
 assert.equal(compose(prepare({...initial,places:q},{kind:'service'})).includes('Кровать'),false);
});
test('optional measures, positive area with comma, integer rooms and no silently accepted invalid characters',()=>{
 assert.deepEqual(issues(initial),{});
 for(const value of ['0','-1','1/2','1e2','*','Infinity'])assert.ok(issues({...initial,count:value,area:value}).area);
 assert.ok(issues({...initial,count:'0.3'}).count);
 assert.deepEqual(issues({...initial,count:'0.3',unknownCount:true}),{});
 assert.deepEqual(issues({...initial,area:'5,2',count:'3'}),{});
 assert.deepEqual(issues(prepare({...initial,count:'-1'},{kind:'service'})),{});
});
test('prefilling an example does not rewrite user notes',()=>{
 const updated=prepare({...initial,notes:'Начать с обсуждения места.'},{kind:'example',id:lists.examples[1].id});
 const text=compose(updated);assert.equal(text.split(updated.notes).length,2);assert.ok(text.includes(lists.examples[1].description));
});
test('no authorized destinations exist',()=>{
 assert.equal(communication.channels.length,3);assert.ok(communication.channels.every(c=>c.destination===null&&c.status==='demonstration'));
});

