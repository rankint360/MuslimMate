import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {recordUpdate} from './record-update.mjs';
try {
mkdirSync('dist/server',{recursive:true});
const page=readFileSync('src/index.html','utf8').replace('/* APP_CSS */',readFileSync('src/style.css','utf8')).replace('/* APP_JS */',readFileSync('src/app.js','utf8')+'\n'+readFileSync('src/beta.js','utf8'));
const server=readFileSync('src/server.js','utf8').replace("import {sanitizePNG} from './photo.js';",readFileSync('src/photo.js','utf8').replace('export function','function')).replace('const HTML = "__PAGE__";',`const HTML = ${JSON.stringify(page)};`);
writeFileSync('dist/server/index.js',server);
mkdirSync('dist/.openai',{recursive:true});copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
console.log('Built MuslimMate Worker and embedded bilingual app.');
recordUpdate({type:'build',title:'Worker build succeeded',summary:'Generated the bilingual app and embedded Worker artifact with the current source. Build output is reproducible and ignored in Git.',validation:'Build completed; this entry does not imply tests, browser QA, deployment or push succeeded.',deployment:'No deployment performed by the build. Agent must synchronize source and records to GitHub.'});
} catch(error) {
 recordUpdate({type:'build',title:'Worker build failed',summary:error.message,validation:'Build failed; do not deploy this artifact.',deployment:'Not deployed. Resolve the failure and record the next outcome.'});
 throw error;
}
