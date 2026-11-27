import {createServer} from 'node:http';
import {mkdirSync} from 'node:fs';
import worker from '../dist/server/index.js';
import {createDB} from './local-db.mjs';
import {createBucket} from './local-bucket.mjs';
mkdirSync('.local',{recursive:true});const DB=createDB('.local/preview.sqlite');const BUCKET=createBucket('.local/photos');
const server=createServer(async(req,res)=>{try{const chunks=[];for await(const chunk of req)chunks.push(chunk);const headers=new Headers(req.headers);headers.set('oai-authenticated-user-id','local-review-owner');headers.set('oai-authenticated-user-email','owner@local.test');const request=new Request('http://localhost:4173'+req.url,{method:req.method,headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});const response=await worker.fetch(request,{DB,BUCKET,ADMIN_EMAILS:'owner@local.test'});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch(e){res.writeHead(500);res.end('Preview request failed.')}});
server.listen(4173,'127.0.0.1',()=>console.log('MuslimMate preview: http://localhost:4173'));
process.on('SIGINT',()=>server.close(()=>{DB.close();process.exit(0)}));
