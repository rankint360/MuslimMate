import {mkdirSync,writeFileSync,readFileSync,unlinkSync,existsSync} from 'node:fs';
import {join} from 'node:path';
export function createBucket(directory){
 mkdirSync(directory,{recursive:true});const file=key=>{if(!/^photos\/[a-f0-9-]+\.png$/.test(key))throw new Error('Invalid local storage key');return join(directory,key.split('/')[1]);};
 return {async put(key,bytes){writeFileSync(file(key),bytes)},async get(key){return existsSync(file(key))?{body:new Uint8Array(readFileSync(file(key)))}:null},async delete(key){if(existsSync(file(key)))unlinkSync(file(key))}};
}
