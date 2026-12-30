import {sha256} from '@noble/hashes/sha256'
import jsQR from 'jsqr'
const table=Array.from({length:256},(_,x)=>{for(let i=0;i<8;i++) x=x&1?0xedb88320^(x>>>1):x>>>1;return x})
function crc(a){let c=-1;for(let i=0;i<a.length;i++)c=table[(a[i]^c)&255]^(c>>>8);return (~c)>>>0}
const text=a=>new TextDecoder().decode(a), view=a=>new DataView(a.buffer,a.byteOffset,a.length), limit=1073741824
function check(ok,msg='Incomplete or damaged FUIN seal. Select the original file.'){if(!ok)throw Error(msg)}
const bytes=async b=>new Uint8Array(await b.arrayBuffer())
async function inflate(input,max,mode='deflate'){
 const out=[],reader=new Blob([input]).stream().pipeThrough(new DecompressionStream(mode)).getReader()
 let n=0
 while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max){await reader.cancel();check(false)}out.push(value)}
 return bytes(new Blob(out))
}
export async function decode(file,progress){
 check(file.size<limit+33554432,'Seal exceeds the 1 GiB payload limit.')
 let prefix=await bytes(file.slice(0,9*1048576)),v=view(prefix),web=text(prefix.slice(0,4))==='RIFF',pos=web?12:8,end=file.size,cover
 if(web)check(text(prefix.slice(8,12))==='WEBP'&&v.getUint32(4,true)+8===file.size)
 else check(v.getBigUint64(0)===0x89504e470d0a1a0an,'Choose a PNG or WebP seal.')
 for(let i=0;i<8192;i++){
  check(pos+8<=prefix.length,'Missing seal header or oversized cover.')
  let n=v.getUint32(pos+(web?4:0),web),tag=text(prefix.subarray(pos+(web?0:4),pos+(web?4:8)))
  if(web&&tag==='FUIN'){
   const head=prefix.slice(0,pos);view(head).setUint32(4,pos-8,true);cover=new Blob([head],{type:'image/webp'})
   pos+=8;end=pos+n;check(end+(n&1)===file.size);break
  }
  if(!web&&tag==='fuIN'){
   cover=new Blob([prefix.subarray(0,pos),new Uint8Array([0,0,0,0,73,69,78,68,174,66,96,130])],{type:'image/png'});break
  }
  if(!web&&tag==='IEND'||web&&pos+8+n+(n&1)===file.size)return {cover:file}
  check(pos+8+n<=prefix.length)
  if(!web)check(crc(prefix.subarray(pos+4,pos+8+n))===v.getUint32(pos+8+n))
  pos+=8+n+(web?n&1:4)
 }
 check(cover)
 let name,meta,hash=sha256.create(),parts=[],stored=0,total=0,z=0,last=false,verified=false,base=0
 while(pos<end){
  if(pos+262156>base+prefix.length&&base+prefix.length<end){base=pos;prefix=await bytes(file.slice(pos,Math.min(pos+4194304,end)));v=view(prefix);progress(pos/end)}
  let j=pos-base,n=v.getUint32(j),tag=text(prefix.subarray(j+4,j+8))
  check(n<=262144&&pos+12+n<=end&&crc(prefix.subarray(j+4,j+8+n))===v.getUint32(j+n+8))
  let a=prefix.subarray(j+8,j+8+n);pos+=12+n
  if(!name){check(tag==='fuIN'&&n&&n<=255);name=text(a);hash.update(Uint8Array.of(n)).update(a)}
  else if(verified){check(tag==='IEND'&&!n&&pos===end);return {cover,name,blob:new Blob(parts)}}
  else if(tag==='fuME'){check(!meta&&!total&&n===29&&a[0]===6);meta=a.slice()}
  else if(tag==='fuDA'||tag==='fuDZ'){
   check(n&&!last);stored+=n
   if(tag==='fuDZ'){check(meta);a=await inflate(a,262144);z++}
   last=a.length<262144;total+=a.length;check(total<=limit);hash.update(a);parts.push(new Blob([a]))
  }else{
   check(tag==='fuSH'&&n===32)
   if(meta){let m=view(meta);check(Number(m.getBigUint64(9))===total&&Number(m.getBigUint64(17))===stored&&m.getUint32(25)===z);hash.update(meta)}
   check(hash.digest().every((b,i)=>a[i]===b),'Integrity check failed. Use the original unmodified seal.');verified=true
  }
 }
 check(false)
}
export async function fragmentInfo({blob,name}){
  check(name==='FUIN-FRAGMENT-V1.part','Choose one file seal or all fragments of the same set.')
  let a=await bytes(blob.slice(0,1500)),v=view(a),j=0
  function utf(){let n=v.getUint16(j);j+=2;let s='',end=j+n;check(end<=a.length);while(j<end){let c=a[j++];s+=String.fromCharCode(c<128?c:c<224?(c&31)<<6|a[j++]&63:(c&15)<<12|(a[j++]&63)<<6|a[j++]&63)}return s}
  function long(){j+=8;return Number(v.getBigUint64(j-8))}
  function int(){j+=4;return v.getUint32(j-4)}
  check(utf()===name)
  const row={id:utf(),name:utf(),size:long(),count:int(),span:long(),digest:utf()},i=int()
  check(row.count>=2&&row.count<=100&&i>0&&i<=row.count&&row.span>0&&row.span<=536870912)
  check(row.size>(row.count-1)*row.span&&row.size<=row.count*row.span&&/^[0-9a-f]{64}$/.test(row.digest))
  check(blob.size-j===(i===row.count?row.size-(i-1)*row.span:row.span))
  return {set:row,index:i,start:j}
}
export async function assemble(results){
 let set,parts=[]
 for(const item of results){
  const {blob}=item,{set:row,index:i,start:j}=await fragmentInfo(item)
  set??=row;check(JSON.stringify(set)===JSON.stringify(row),'These fragments belong to different sets.')
  check(!parts[i-1],'Duplicate fragment '+i);parts[i-1]=blob.slice(j)
  check(parts[i-1].size===(i===row.count?row.size-(i-1)*row.span:row.span))
 }
 const missing=Array.from({length:set.count},(_,i)=>i+1).filter(i=>!parts[i-1])
 check(!missing.length,'Select all fragments together. Missing parts '+missing.join(', '))
 const blob=new Blob(parts),hash=sha256.create(),r=blob.stream().getReader()
 while(true){const {value,done}=await r.read();if(done)break;hash.update(value)}
 check(blob.size===set.size&&Array.from(hash.digest(),x=>x.toString(16).padStart(2,'0')).join('')===set.digest)
 return {name:set.name,blob,cover:results[0].cover}
}
export async function entries(blob){
 const tail=await bytes(blob.slice(Math.max(0,blob.size-65557))),v=view(tail)
 let j=tail.length-22
 while(j>=0&&v.getUint32(j,true)!==0x06054b50)j--
 if(j<0)return []
 let n=v.getUint16(j+10,true),start=v.getUint32(j+16,true),len=v.getUint32(j+12,true)
 if(n>100||len>1048576)return []
 let a=await bytes(blob.slice(start,start+len)),d=view(a),out=[],p=0
 for(let i=0;i<n;i++){
  check(d.getUint32(p,true)===0x02014b50)
  const method=d.getUint16(p+10,true),sum=d.getUint32(p+16,true),size=d.getUint32(p+24,true),packed=d.getUint32(p+20,true),l=d.getUint16(p+28,true),name=text(a.slice(p+46,p+46+l)),at=d.getUint32(p+42,true),flags=d.getUint16(p+8,true)
  p+=46+l+d.getUint16(p+30,true)+d.getUint16(p+32,true)
  if(name.endsWith('/'))continue
  out.push({name,size,async read(){
   check(!(flags&1)&&[0,8].includes(method)&&size<=268435456&&packed<=268435456,'Save the archive to open this entry.')
   const head=view(await bytes(blob.slice(at,at+30)));check(head.getUint32(0,true)===0x04034b50)
   const off=at+30+head.getUint16(26,true)+head.getUint16(28,true),data=blob.slice(off,off+packed)
   const raw=method?await inflate(data,size,'deflate-raw'):await bytes(data)
   check(raw.length===size&&crc(raw)===sum);return new Blob([raw])
  }})
 }
 return out
}
export function link(ctx){
 let rgb=ctx.getImageData(0,0,1200,1200).data
 for(const [rows,cols] of [[6,160],[10,240],[16,288]]){
  let a=new Uint8Array(rows*cols/8)
  for(let i=0;i<a.length*8;i++){
   let r=402+(i%rows+.5)*156/rows,t=(31+(Math.floor(i/rows)+.5)*298/cols)*Math.PI/180
   let k=4*(Math.round(575+r*Math.cos(t))*1200+Math.round(600+r*Math.sin(t)))
   if(rgb[k]+rgb[k+1]>255)a[i>>3]|=128>>(i%8)
  }
  for(let i=0;i<a.length;i++){let x=Math.imul(i+1,0x9e3779b9);x=Math.imul(x^(x>>>15),0x85ebca6b);a[i]^=x^(x>>>13)}
  let v=view(a),n=v.getUint16(4)
  if(v.getUint32(0)===0x46474301&&n<=400&&n+10<=a.length&&v.getUint32(n+6)===crc(a.subarray(0,n+6)))return text(a.slice(6,n+6))
 }
 return jsQR(ctx.getImageData(430,532,340,340).data,340,340)?.data
}
