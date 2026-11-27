// Canonical PNG ingestion: validate dimensions, structure and checksums, strip
// all ancillary chunks (including textual/EXIF metadata), accept RGB/RGBA only.
export function sanitizePNG(input){
 const bytes=new Uint8Array(input),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const bad=()=>{throw Object.assign(new Error('Use a valid PNG photo, up to 3 MB and 1600 × 1600 pixels.'),{status:400});};
 if(bytes.length<57||bytes.length>3*1024*1024||![137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))bad();
 const kept=[bytes.slice(0,8)];let pos=8,header=false,data=false,end=false,count=0;
 while(pos+12<=bytes.length){
  if(++count>10000)bad();const n=view.getUint32(pos);if(n>bytes.length-pos-12)bad();
  const type=String.fromCharCode(...bytes.slice(pos+4,pos+8));let crc=0xffffffff;
  for(let j=pos+4;j<pos+8+n;j++){crc^=bytes[j];for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  if(((crc^0xffffffff)>>>0)!==view.getUint32(pos+8+n))bad();
  if(type==='IHDR'){
   if(header||pos!==8||n!==13)bad();const w=view.getUint32(pos+8),h=view.getUint32(pos+12);
   if(!w||!h||w>1600||h>1600||bytes[pos+16]!==8||![2,6].includes(bytes[pos+17])||bytes[pos+18]!==0||bytes[pos+19]!==0||bytes[pos+20]>1)bad();header=true;
  }else if(type==='IDAT'){if(!header||end||n===0)bad();data=true;}
  else if(type==='IEND'){if(!data||n!==0||end)bad();end=true;}
  else if((bytes[pos+4]&32)===0)bad();
  if(['IHDR','IDAT','IEND'].includes(type))kept.push(bytes.slice(pos,pos+12+n));
  pos+=12+n;if(end)break;
 }
 if(!end||pos!==bytes.length)bad();const out=new Uint8Array(kept.reduce((n,p)=>n+p.length,0));let offset=0;for(const chunk of kept){out.set(chunk,offset);offset+=chunk.length;}return out;
}
