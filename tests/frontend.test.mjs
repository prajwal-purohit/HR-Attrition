import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile('public/report.json','utf8'));
test('both models and holdout counts',()=>{assert.deepEqual(data.models.map(m=>m.id),['rf','gb']);for(const m of data.models){assert.equal(m.metrics.length,17);for(const r of m.metrics){assert.equal(r.matrix.flat().reduce((a,b)=>a+b,0),data.dataset.holdout);assert.ok(r.accuracy>=0&&r.accuracy<=1);assert.ok(r.recall>=0&&r.recall<=1);}}});
test('all scenarios have two legitimate model scores',()=>{for(const s of data.scenarios){assert.equal(Object.keys(s.scores).length,2);for(const n of Object.values(s.scores))assert.ok(n>=0&&n<=1);}});
test('only public static assets exposed by build',async()=>{const v=JSON.parse(await readFile('vercel.json'));assert.equal(v.outputDirectory,'dist');assert.equal(v.buildCommand,'npm run build')});
