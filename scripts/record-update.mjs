import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function recordUpdate({type='code',title,summary,validation='Not run.',deployment='Not deployed by this update.'}){
 if(!title||!summary)throw new Error('A title and summary are required.');
 const registerPath=path.join(root,'RECORD_REGISTER.md'),statusPath=path.join(root,'STATUS.md');
 const register=readFileSync(registerPath,'utf8'),status=readFileSync(statusPath,'utf8');
 const ids=[...register.matchAll(/^## MM-(\d+)/gm)].map(m=>Number(m[1]));const id='MM-'+String(Math.max(0,...ids)+1).padStart(4,'0');
 const timestamp=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date());
 let base='Unavailable',dirty='unknown';try{base=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',windowsHide:true}).trim();dirty=execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8',windowsHide:true}).trim()?'yes':'no';}catch{}
 const line=v=>String(v).replace(/[\r\n]+/g,' ').trim();
 const entry=`\n## ${id} — ${line(title)}\n\n- Date/time: ${timestamp} America/Los_Angeles.\n- Type: ${line(type)}.\n- Scope/outcome: ${line(summary)}\n- Validation: ${line(validation)}\n- Deployment/synchronization: ${line(deployment)}\n- Source base revision: ${base}; working-tree changes before this record: ${dirty}. This base revision alone does not identify uncommitted changes.\n`;
 const latest=`<!-- latest-update:start -->\n## Latest recorded update\n\n${id} — ${line(title)}\n\n- Time: ${timestamp} America/Los_Angeles.\n- Outcome: ${line(summary)}\n- Validation: ${line(validation)}\n- Deployment/synchronization: ${line(deployment)}\n<!-- latest-update:end -->`;
 if(!status.includes('<!-- latest-update:start -->'))throw new Error('STATUS.md latest-update markers are missing.');
 const updated=status.replace(/^Updated:.*$/m,`Updated: ${timestamp} (America/Los_Angeles).`).replace(/<!-- latest-update:start -->[\s\S]*?<!-- latest-update:end -->/,latest);
 for(const [filename,content] of [[registerPath,register+entry],[statusPath,updated]]){const temp=filename+'.tmp';writeFileSync(temp,content);renameSync(temp,filename);}
 console.log(`Recorded ${id}: ${line(title)}`);return id;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const options={};for(let i=2;i<process.argv.length;i+=2){const key=process.argv[i];if(!['--type','--title','--summary','--validation','--deployment'].includes(key)||process.argv[i+1]===undefined)throw new Error('Use --type, --title, --summary, --validation and --deployment with values.');options[key.slice(2)]=process.argv[i+1];}recordUpdate(options);
}
