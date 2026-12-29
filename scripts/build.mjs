import {cp,mkdir,readFile} from 'node:fs/promises';
const report=JSON.parse(await readFile('public/report.json','utf8'));
if(report.models.length!==2||report.scenarios.length<3)throw Error('Missing model report');
await mkdir('dist',{recursive:true});await cp('public','dist',{recursive:true});console.log('Vercel static build ready in dist/');
