// Local-only, isolated multi-session browser QA. Never included in the Worker.
import {createServer} from 'node:http';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {createDB} from './local-db.mjs';
const DB=createDB(),objects=new Map();
const BUCKET={async put(k,b){objects.set(k,new Uint8Array(b))},async get(k){return objects.has(k)?{body:objects.get(k)}:null},async delete(k){objects.delete(k)}};
const sessions=[{port:4181,id:'qa-amina',email:'amina@qa.invalid'},{port:4182,id:'qa-yusuf',email:'yusuf@qa.invalid'},{port:4183,id:'qa-admin',email:'admin@qa.invalid'}];
// Synthetic PNG input exercises the real browser canvas and upload path.
function chunk(type,data){const body=Buffer.concat([Buffer.from(type),data]);let crc=0xffffffff;for(const b of body){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}const n=Buffer.alloc(4),c=Buffer.alloc(4);n.writeUInt32BE(data.length);c.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([n,body,c]);}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(128,0);ihdr.writeUInt32BE(128,4);ihdr[8]=8;ihdr[9]=2;
const pixels=Buffer.alloc((128*3+1)*128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=y*(128*3+1)+1+x*3;pixels[i]=100+x;pixels[i+1]=60+y;pixels[i+2]=140;}
mkdirSync('.local/qa',{recursive:true});writeFileSync('.local/qa/upload-fixture.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('tEXt',Buffer.from('Comment\0SYNTHETIC QA IMAGE')),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]));
const servers=sessions.map(session=>{
 const server=createServer(async(req,res)=>{try{
  const chunks=[];let length=0;for await(const part of req){length+=part.length;if(length>4*1024*1024){res.writeHead(413);res.end();return;}chunks.push(part);}
  const origin='http://localhost:'+session.port,headers=new Headers(req.headers);headers.set('oai-authenticated-user-id',session.id);headers.set('oai-authenticated-user-email',session.email);
  const source=readFileSync('dist/server/index.js','utf8');const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const request=new Request(origin+req.url,{method:req.method,headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
  const response=await worker.fetch(request,{DB,BUCKET,ADMIN_EMAILS:'admin@qa.invalid'});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(error){console.error(error.message);res.writeHead(500);res.end('QA preview failed.');}});
 server.listen(session.port,'127.0.0.1',()=>console.log(session.id+': http://localhost:'+session.port));return server;
});
function stop(){for(const server of servers)server.close();DB.close();process.exit(0);}process.on('SIGINT',stop);process.on('SIGTERM',stop);
