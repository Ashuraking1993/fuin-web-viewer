/*FUIN-COSMIC-1*/
function fuinRim(){
 const canvas=document.createElement('canvas')
 canvas.className='cosmic-rim';canvas.setAttribute('aria-hidden','true')
 canvas.width=1008;canvas.height=1096
 canvas.style.cssText='position:absolute;inset:-6.61% -7.27%;width:114.54%;height:113.22%;pointer-events:none;transform:translateZ(2px);z-index:6;mix-blend-mode:screen'
 const g=canvas.getContext('2d')
 const bits=Array.from({length:130},()=>[Math.random(),Math.random(),Math.random()])
 function at(d){
  d=(d+1848)%1848
  if(d<440)return [d,0,0]
  if(d<924)return [440,d-440,Math.PI/2]
  if(d<1364)return [1364-d,484,Math.PI]
  return [0,1848-d,-Math.PI/2]
 }
 function star(x,y,size,color){
  g.save();g.translate(x,y)
  const light=g.createRadialGradient(0,0,0,0,0,size)
  light.addColorStop(0,'#fffbe6');light.addColorStop(.24,color);light.addColorStop(1,color+'00')
  g.fillStyle=light;g.fillRect(-size,-size,size*2,size*2)
  g.fillStyle='#fffad5';g.beginPath()
  for(let i=0;i<8;i++){const r=i%2?size*.105:size*.94;g.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r)}
  g.fill();g.restore()
 }
 return function(active,hot,tint){
  canvas.remove()
  const rot=document.querySelector('#hero .rotate')
  if(!active||!rot||!g)return
  rot.append(canvas)
  return function(t){
   g.setTransform(2,0,0,2,64,64);g.clearRect(-32,-32,504,548)
   g.globalCompositeOperation='lighter'
   const edge=new Path2D();edge.roundRect(0,0,440,484,8)
   g.save();g.shadowColor=hot;g.strokeStyle=hot;g.globalAlpha=.72+.13*Math.sin(t*3)
   for(const [blur,width] of [[30,6],[12,3],[5,2]]){g.shadowBlur=blur;g.lineWidth=width;g.stroke(edge)}
   g.restore()
   for(const d of [0,440,924,1364]){
    const [x,y,a]=at(d),len=x===y||d===924?440:484
    g.save();g.translate(x,y);g.rotate(a)
    const flame=g.createLinearGradient(0,0,0,-19)
    flame.addColorStop(0,tint);flame.addColorStop(.24,hot);flame.addColorStop(1,hot+'00')
    g.fillStyle=flame
    for(let i=7;i<len-6;i+=3){
     const u=i+d,h=3+17*(.5+.5*Math.sin(.054*u-t*3+Math.sin(u*.12+t*2)))**2*(.65+.35*Math.sin(.47*u-t*7))
     const s=4*Math.cos(u*.09+t*4)
     g.globalAlpha=.42;g.beginPath();g.moveTo(i-4,0);g.bezierCurveTo(i-4,-h*.6,i+s+4,-h*.55,i+s,-h);g.quadraticCurveTo(i+s+7,-h*.48,i+4,0);g.fill()
    }
    g.restore()
   }
   for(const [a,b,k] of bits){
    const u=(b+t*(.4+k*.64))%1,[x,y,ang]=at(a*1848+t*12)
    g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=k>.4?'#ffdd91':tint;g.globalAlpha=Math.sin(Math.PI*u)
    g.fillRect(0,-3-u*(9+18*k),.6+k,1+k*1.6);g.restore()
   }
   g.lineCap='round'
   for(let j=0;j<3;j++){
    const head=(t*216+j*616)%1848
    for(let i=0;i<40;i++){
     const [x,y]=at(head-i*4),[X,Y]=at(head-i*4-4)
     g.strokeStyle=i<10?'#fffde8':tint;g.lineWidth=2.7-i*.046;g.globalAlpha=1-i/40
     g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
    }
    g.globalAlpha=1
    const [x,y]=at(head);star(x,y,13+3*Math.sin(t*5+j),tint)
   }
   for(const d of [0,440,924,1364]){
    const [x,y]=at(d);star(x,y,8+4*Math.cos(t*3+d),tint)
   }
  }
 }
}

const fuinCosmic=(function cosmicWeb(){
 const rim=fuinRim()
 const title=document.getElementById('artName'),box=title.parentElement
 const sheet=document.createElement('style')
 sheet.textContent=`
 .fuinFire{position:relative;isolation:isolate}
 .fuinFire canvas{position:absolute;pointer-events:none;z-index:-1;left:50%;transform:translateX(-50%);max-width:95vw}
 .fuinFire #artName{position:relative;font-family:Georgia,'Times New Roman',serif;font-weight:bold;margin-top:11px!important;font-size:clamp(22px,2vw,30px);line-height:1.2}
 .fuinFire #rarity{display:inline-block;letter-spacing:2px;color:#ffe3a2;text-shadow:0 1px 3px black,0 0 8px #ae711e}
 .fuinFire[data-rank] #artName{color:#fff1cc;filter:drop-shadow(0 0 5px var(--ember))}
 @supports (background-clip:text){
 .fuinFire:is([data-rank="cosmically rare"],[data-rank="legendary"],[data-rank="mythical"]) #artName{
 background:linear-gradient(108deg,var(--tint) 8%,#fff8db 28%,var(--tint) 41%,#fff 50%,var(--tint) 59%,#fffae6 73%,var(--tint) 95%) 100% 0/250% 100%;
 background-clip:text;color:transparent;animation:fuinSweep 3.4s ease-in-out infinite}
 }
 @keyframes fuinSweep{0%,15%{background-position:100% 0}80%,100%{background-position:0 0}}
 .fuinFire[data-rank="cosmically rare"] #rarity{animation:fuinPulse 2.3s infinite alternate}
 @keyframes fuinPulse{to{color:#fff5d2;text-shadow:0 0 9px #ffc551,0 1px 3px black}}
 @media(prefers-reduced-motion:reduce){.fuinFire *{animation:none!important}}
 `
 document.head.append(sheet)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 if(!g)return ()=>{}
 c.setAttribute('aria-hidden','true');box.append(c)
 const colors={kagura:['#ef223d','#ffbc88'],silver_moon:['#3983ff','#c4efff'],xiao_bai:['#ff438b','#ffd1e9'],amethyst:['#9932ff','#edc6ff'],hou_linger:['#00be83','#b8ffe0'],astra:['#789dff','#ffffff'],aurelia:['#ff9708','#ffeaa6'],ya_fei:['#de0614','#ffa542']}
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let raf,observer,entry,flash,last=0
 const W=440,H=176,Y=113
 c.width=W*2;c.height=H*2;c.style.width=W+'px';c.style.height=H+'px';g.scale(2,2)
 function update(r,burst=false){
  rim(false);entry=r;cancelAnimationFrame(raf);flash?.cancel()
  c.hidden=true;box.classList.remove('fuinFire');delete box.dataset.rank
  if(!r||media.matches||document.body.classList.contains('still')||document.hidden)return
  const rank=r.rarity?.trim().toLowerCase(),id=r.id.replace(/^seal_founder_/,'')
  const cosmic=rank==='cosmically rare'
  const [hot,light]=cosmic?(colors[id]||['#ed530c','#ffdb78']):rank==='mythical'?['#7761dc','#ded3ff']:['#ae6916','#ffd072']
  box.style.setProperty('--ember',hot);box.style.setProperty('--tint',light)
  box.classList.add('fuinFire');box.dataset.rank=rank
  if(!cosmic&&rank!=='mythical')return
  c.hidden=false
  const drawRim=rim(cosmic,hot,light)
  const range=document.createRange();range.selectNodeContents(title)
  const w=Math.min(285,Math.max(60,range.getBoundingClientRect().width)),half=w/2
  c.style.top=(title.offsetTop+title.offsetHeight/2-Y)+'px'
  const start=performance.now()
  if(cosmic&&burst&&box.animate){
    flash=box.animate([{transform:'scale(.95)',filter:'brightness(1)'},{transform:'scale(1.06)',filter:'brightness(1.6)',offset:.35},{transform:'scale(1)',filter:'brightness(1)'}],{duration:750,easing:'ease-out'})
  }
  const sparks=Array.from({length:64},()=>[Math.random(),Math.random(),Math.random()])
  const glow=g.createRadialGradient(0,0,0,0,0,1)
  glow.addColorStop(0,hot);glow.addColorStop(1,hot+'00')
  function frame(now){
   raf=requestAnimationFrame(frame)
   if(now-last<32)return
   last=now
   if(!box.getClientRects().length)return
   const t=now/1000,age=(now-start)/1000
   drawRim?.(t)
   g.clearRect(0,0,W,H);g.save();g.translate(W/2,Y)
   g.globalCompositeOperation='lighter'
   g.save();g.scale(half+42,29);g.globalAlpha=.38+.08*Math.sin(t*3);g.fillStyle=glow;g.fillRect(-1,-1,2,2);g.restore()
   if(cosmic){
    for(let x=-half;x<half;x+=3.3){
     const p=x*.35+t*4,h=13+16*Math.pow(.5+.5*Math.sin(p+Math.sin(x*.16-t*5)),2)+8*Math.sin(t*6+x*.7)**2
     const sway=5*Math.sin(t*4+x*.13)
     g.beginPath();g.moveTo(x-5,8)
     g.bezierCurveTo(x-7,-5,x+6+sway,1-h*.66,x+sway,6-h)
     g.bezierCurveTo(x+10+sway,9-h*.53,x,0,x+5,8)
     g.closePath();g.fillStyle=hot;g.globalAlpha=.26;g.fill();g.strokeStyle=light;g.lineWidth=.6;g.globalAlpha=.38;g.stroke()
    }
   }
   for(const [a,b,z] of sparks){
    const u=(a+t*(.28+.38*z))%1
    const x=(b-.5)*(w+80)+Math.sin(5*u+t+z*8)*9,y=14-u*(42+62*z)
    if(Math.abs(x)<half+8&&y< -17&&y> -45)continue
    g.globalAlpha=Math.sin(u*Math.PI)*.82;g.fillStyle=z>.44?'#ffd271':light
    if(id==='kagura'&&z>.88){
      g.fillStyle='#ff91ae';g.beginPath();g.ellipse(x,y,3.7,1.7,5*u+t,0,7);g.fill()
    }else g.fillRect(x,y,.65+z,.9+z*1.7)
   }
   if(cosmic&&burst&&age<1.1){
    const u=age/1.1
    for(const [a,b,z] of sparks){
     const x=Math.cos(a*6.28),y=Math.sin(a*6.28),d=(1-(1-u)**3)*(.55+.45*b)
     g.globalAlpha=1-u;g.strokeStyle=z>.4?'#ffdc76':light;g.lineWidth=1+z
     g.beginPath();g.moveTo(x*190*d,y*56*d);g.lineTo(x*(190*d+14*(1-u)),y*(56*d+5*(1-u)));g.stroke()
    }
   }
   g.restore()
  }
  raf=requestAnimationFrame(frame)
 }
 const refresh=()=>update(entry)
 let still=document.body.classList.contains('still');observer=new MutationObserver(()=>{const current=document.body.classList.contains('still');if(current!==still){still=current;refresh()}});observer.observe(document.body,{attributes:true,attributeFilter:['class']})
 media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('resize',refresh)
 return update
})()
import {sha256} from '@noble/hashes/sha256'
function crc(b){
 let c=-1
 for(const x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}
 return (~c)>>>0
}
async function verifyImperial(file,publicKey){
 const fail=()=>{throw Error('UNVERIFIED SEAL • Missing or invalid FUIN signature. Use the original signed file.')}
 if(!globalThis.crypto?.subtle)throw Error('Verification requires HTTPS or localhost.')
 if(file.size<88||file.size>1107296256)fail()
 const bytes=async b=>new Uint8Array(await b.arrayBuffer())
 const h=await bytes(file.slice(0,12)),t=await bytes(file.slice(-88))
 const dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength)
 const tag=b=>String.fromCharCode(...b)
 let raw,sig,portableOffset=-1,portableLen=0
 if(tag(h.slice(0,4))==='RIFF'){
  if(tag(h.slice(8))!=='WEBP'||dv(h).getUint32(4,true)!==file.size-8)fail()
  let offset=12,last='',len=0
  for(let i=0;i<8192;i++){
   const chunk=await bytes(file.slice(offset,offset+8))
   if(chunk.length!==8)fail()
   last=tag(chunk.slice(0,4));len=dv(chunk).getUint32(4,true)
   const next=offset+8+len+(len&1)
   if(next===file.size)break
   if(next>file.size||i===8191)fail()
   offset=next
  }
  if(last==='FUIN'){
   portableOffset=offset;portableLen=len-76
   const pad=len&1
   if(len<88||(pad&&t[87]!==0))fail()
   const tail=await bytes(file.slice(file.size-88-pad,file.size-pad))
   const v=dv(tail)
   if(v.getUint32(0)!==64||tag(tail.slice(4,8))!=='fuSG'||v.getUint32(72)!==crc(tail.slice(4,72))||v.getBigUint64(76)!==0x49454e44n||v.getUint32(84)!==0xae426082)fail()
   sig=tail.slice(8,72)
   dv(h).setUint32(4,file.size-84,true)
   const size=new Uint8Array(4);dv(size).setUint32(0,len-76,true)
   raw=new Blob([h,file.slice(12,offset+4),size,file.slice(offset+8,file.size-88-pad),file.slice(-12-pad)])
  }else{
   if(last!=='FSIG'||len!==64)fail()
   dv(h).setUint32(4,file.size-80,true)
   raw=new Blob([h,file.slice(12,-72)]);sig=t.slice(24)
  }
 }else{
  if(dv(h).getBigUint64(0)!==0x89504e470d0a1a0an||dv(t).getUint32(0)!==64||tag(t.slice(4,8))!=='fuSG'||dv(t).getUint32(72)!==crc(t.slice(4,72))||dv(t).getBigUint64(76)!==0x49454e44n||dv(t).getUint32(84)!==0xae426082)fail()
  raw=new Blob([file.slice(0,-88),t.slice(76)]);sig=t.slice(8,72)
 }
 const hash=sha256.create()
 for(let i=0;i<raw.size;i+=4194304)hash.update(await bytes(raw.slice(i,i+4194304)))
 // portableFiles: verify the exact signed bytes including fuPK before decoding.
 const pad=portableLen&1,stop=raw.size-12-pad,pos=stop-104
 let sender=null
 if(pos>=8 && (portableOffset>=0 ? portableLen>=116 : tag(h.slice(0,4))!=='RIFF')){
  const ext=await bytes(raw.slice(pos,stop))
  if(tag(ext.slice(4,8))==='fuPK' && dv(ext).getUint32(0)===92){
   if(ext[8]!==1 || crc(ext.slice(4,100))!==dv(ext).getUint32(100))fail()
   sender=ext.slice(9,100)
   if(btoa(tag(sender.slice(0,27)))!=='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE')fail()
  }
 }
 const k=await crypto.subtle.importKey('spki',sender||Uint8Array.from(atob(publicKey),c=>c.charCodeAt(0)),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 const msg=Uint8Array.from([...new TextEncoder().encode('FUIN-V2:'),...hash.digest()])
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,sig,msg))fail()
 if(sender){
  if(portableOffset>=0){
   const size=new Uint8Array(4)
   dv(h).setUint32(4,raw.size-104-8,true)
   dv(size).setUint32(0,portableLen-104,true)
   raw=new Blob([h,raw.slice(12,portableOffset+4),size,raw.slice(portableOffset+8,pos),raw.slice(stop)])
  }else raw=new Blob([raw.slice(0,pos),raw.slice(stop)])
  Object.defineProperty(raw,'fuinPortable',{value:true})
 }
 return raw
}
import {decode,fragmentInfo,assemble,entries,link} from './codec'
import records from './codex.json'
const $=id=>document.getElementById(id),say=(id,t)=>$(id).textContent=t,art=ARTWORK
const rows=Object.entries(records).map(([id,r])=>({...r,id,src:art[id],group:({china:'Chinese',greek:'Greek',egypt:'Egyptian',founder:"Founder’s Edition",link:'Japanese'})[id.split('_')[1]]||'Beasts'}))
const preferred=['kagura','astra','hou_linger','aurelia','amethyst','silver_moon','xiao_bai'].map(n=>rows.find(r=>r.id==='seal_founder_'+n)).filter(Boolean);const featured=preferred.concat(rows.filter(r=>r.id.startsWith('seal_founder_')&&!preferred.includes(r)),rows.filter(r=>!r.id.startsWith('seal_founder_')))
let index=0,selected,actual,busy=false,urls=[]
function image(src){let i=new Image;i.src=src;return i}
function node(tag,t){let n=document.createElement(tag);n.textContent=t;return n}
function details(r){
 const wrap=node('div',''),box=node('div','');wrap.className='detail'
 box.append(node('small',r.rarity),node('h2',r.name),node('h3',r.title),node('p',r.origin+' · '+r.element+' · '+r.collection),node('p',r.lore))
 const c=card(r.src,r.name),f=node('button','↻  Flip card');f.onclick=()=>c.click();box.append(f);wrap.append(c,box);$('body').replaceChildren(wrap);$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{$('body').replaceChildren()}
const stage=$('stage'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let effects=!reduce.matches
try{effects=effects&&localStorage.fuinFx!=='off'}catch{}
function syncFx(){
 document.body.classList.toggle('still',!effects)
 $('fx').setAttribute('aria-pressed',effects)
 say('fx',effects?'✦  Effects on':'✦  Effects off')
}
syncFx()
$('fx').onclick=()=>{effects=!effects;syncFx();try{localStorage.fuinFx=effects?'on':'off'}catch{}}
function flip(b){
 const on=b.classList.toggle('turned')
 b.setAttribute('aria-pressed',on)
 if(b.parentNode===stage)say('flip',on?'↻  Show front':'↻  Flip card')
}
function card(src,name){
 const b=node('button',''),inner=node('div',''),front=node('div',''),back=node('div','')
 b.className='card';inner.className='rotate';front.className='front';back.className='reverse'
 b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Flip '+name)
 const a=image(src),z=image(ECLIPSE);a.alt=name;z.alt='FUIN Solar Eclipse'
 for(const im of [a,z])im.draggable=false
 front.append(a);back.append(z)
 for(let i=0;i<14;i++){
  const dot=node('i','');dot.style.setProperty('--a',i*137.5+'deg');dot.style.animationDelay=-i*.47+'s'
  back.append(dot)
  const spark=node('i','');spark.style.cssText='left:'+(10+i*37%80)+'%;top:'+(25+i*19%50)+'%;animation-delay:-'+i*.64+'s'
  front.append(spark)
 }
 inner.append(front,back);b.append(inner)
 b.onclick=()=>flip(b)
 b.onpointermove=e=>{
  if(!effects||reduce.matches||e.pointerType==='touch'||b.classList.contains('side'))return
  const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  b.style.setProperty('--rx',(0.5-y)*14+'deg');b.style.setProperty('--ry',(x-.5)*16+'deg')
  b.style.setProperty('--light',100*x+'%')
 }
 b.onpointerleave=()=>{for(const k of ['--rx','--ry','--light'])b.style.removeProperty(k)}
 return b
}
function show(r,src){
 selected=r;actual=src
 const keep=new Set()
 for(const d of (src?[0]:[0,-1,1,-2,2])){
  const row=src?r:featured[(index+d+rows.length)%rows.length],key=src||row.id
  let b=[...stage.children].find(el=>el.dataset.key===key)
  if(!b){b=card(src||row.src,row?.name||'Seal');b.dataset.key=key;stage.append(b)}
  keep.add(b)
  b.onpointerleave();b.className='card'+(d?' side':'');b.dataset.pos=d
  b.id=d?'neighbor'+d:'hero';b.setAttribute('aria-pressed','false')
  b.setAttribute('aria-label',(d?'Select ':'Flip ')+(row?.name||'seal'))
  b.onclick=()=>{if(performance.now()<blockClick)return;d?move(d):flip(b)}
 }
 for(const el of [...stage.children])if(!keep.has(el))el.remove()
 for(const id of ['prev','next'])$(id).hidden=!!src
 say('flip','↻  Flip card')
 say('artName',r?.name||'Unknown guardian');say('rarity',r?.rarity||'No confident match');fuinCosmic(r,Boolean(src))
 say('counter',src?'Revealed seal':String(index+1).padStart(2,'0')+'  /  '+rows.length)
 $('info').hidden=!r
}
function move(n){if(actual&&n)return;index=(index+n+rows.length)%rows.length;show(featured[index])}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1)
$('info').onclick=()=>details(selected)
$('flip').onclick=()=>flip($('hero'))
$('zoom').onclick=()=>{let im=image(actual||selected.src);im.style.width='100%';$('body').replaceChildren(im);$('modal').showModal()}
let down,blockClick=0
stage.onpointerdown=e=>{if(!actual&&e.button===0)down=[e.clientX,e.clientY]}
stage.onpointercancel=()=>down=null
window.addEventListener('pointerup',e=>{
 if(!down)return
 let dx=e.clientX-down[0],dy=e.clientY-down[1];down=null
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){blockClick=performance.now()+350;move(dx<0?1:-1)}
})
document.addEventListener('keydown',e=>{
 if(session||$('modal').open||$('reveal').hidden||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,video,audio'))return
 if(e.key==='ArrowLeft')move(-1)
 if(e.key==='ArrowRight')move(1)
 if(e.key.toLowerCase()==='f'&&!e.repeat)flip($('hero'))
})
move(0)
for(let [id,k] of [['group','group'],['tier','rarity']])for(let s of [...new Set(rows.map(r=>r[k]))].sort())$(id).add(new Option(s,s))
function render(){
 let grid=$('grid');grid.replaceChildren()
 for(let r of featured){
 if(($('group').value&&$('group').value!==r.group)||($('tier').value&&$('tier').value!==r.rarity)||!Object.values(records[r.id]).join(' ').toLowerCase().includes($('search').value.toLowerCase().trim()))continue
 let b=node('button',''),i=image(r.src);i.loading='lazy';b.append(i,node('h3',r.name),node('small',r.rarity));b.onclick=()=>details(r);grid.append(b)
 }
 say('count',grid.childElementCount+' / '+rows.length+' guardians')
}
$('search').oninput=$('tier').onchange=$('group').onchange=render
function page(lib) {
    $('codex').hidden = !lib;
    $('reveal').hidden = lib;

    $('library')?.classList.toggle('on', lib);
    $('home')?.classList.toggle('on', !lib);

    if (lib) render();
    scrollTo(0, 0);
}

$('home')?.addEventListener('click', () => page(false));
$('library')?.addEventListener('click', () => page(true));
function canvas(img,n){let c=document.createElement('canvas');c.width=c.height=n;let ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,n,n);return ctx}
function signature(img){
 let a=canvas(img,40).getImageData(0,0,40,40).data,out=[]
 for(let y=7;y<30;y++)for(let x=7;x<33;x++){
 if((x-19.5)**2+(y-19)**2>156)continue
 let i=(y*40+x)*4;out.push(a[i],a[i+1],a[i+2])
 }
 return out
}
let cache
async function identify(img){
 let s=signature(img)
 cache??=(async()=>{for(let r of rows){let i=image(r.src);await i.decode();r.sig=[signature(i)];if(VARIANTS[r.id]){let other=image(VARIANTS[r.id]);await other.decode();r.sig.push(signature(other))}}})()
 await cache
 const matches=rows.map(r=>[Math.min(...r.sig.map(sig=>s.reduce((sum,v,i)=>sum+Math.abs(v-sig[i]),0)/s.length)),r]).sort((a,b)=>a[0]-b[0])
 return matches[0][0]<21&&matches[0][0]<matches[1][0]*.84?matches[0][1]:null
}
const clean=n=>n.split(/[\\/]/).pop().replace(/[\x00-\x1f<>:"|?*\u202a-\u202e\u2066-\u2069]/g,'_').trim().replace(/[. ]+$/,'')||'restored.bin'
function url(b){let u=URL.createObjectURL(b);urls.push(u);return u}
function save(blob,name){let a=document.createElement('a');a.download=clean(name);a.href=url(blob);a.click()}
const size=n=>n>1048575?(n/1048576).toFixed(2)+' MB':n>1023?(n/1024).toFixed(1)+' KB':n+' bytes'
async function preview(blob,name,box){
 box.replaceChildren()
 const ext=name.split('.').pop().toLowerCase(),mime=({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',bmp:'image/bmp',avif:'image/avif',mp4:'video/mp4',webm:'video/webm',mov:'video/mp4',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',ogg:'audio/ogg',flac:'audio/flac',pdf:'application/pdf'})[ext]
 if(typeof mime==='string'){
 const el=document.createElement(mime.startsWith('image')?'img':ext==='pdf'?'iframe':mime.split('/')[0])
 el.controls=true;el.onerror=()=>box.replaceChildren(node('p','Preview unavailable in this browser. Save to view locally.'))
 el.src=url(blob.slice(0,blob.size,mime));box.append(el)
 }else if(/^(txt|md|csv|json|xml|log|html|css|js|kt|java|yaml|yml|ini|srt|url)$/.test(ext)){
 box.append(node('pre',await blob.slice(0,65536).text()+(blob.size>65536?'…':'')))
 }else box.append(node('p',ext==='zip'?'Archive contents':'No inline preview for this file type. Save it to open locally.'))
}
function reset(){
 session=null;board.hidden=true;$('reveal').classList.remove('restoring');$('slots').replaceChildren();$('meter').replaceChildren();say('msg','')

 for(let u of urls)URL.revokeObjectURL(u);urls=[]
 $('preview').replaceChildren();$('entries').replaceChildren();$('welcome').hidden=false;$('result').hidden=true;$('save').onclick=$('saveSeal').onclick=null;move(0);say('msg','')
}
$('again').onclick=reset
let session=null
const board=node('section','')
board.id='restoration';board.hidden=true
board.innerHTML=`
<div class="row"><button id="leave">‹ Back</button><small>FUIN &nbsp; ◆ &nbsp; Reveal Seal</small><button id="addParts" class="gold">Add fragments</button></div>
<h2>Fragment restoration</h2>
<div class="summary"><h3 id="original"></h3><div id="setInfo"></div><div id="meter"></div></div>
<h3 id="verified" role="status"></h3>
<div id="slots"></div>
<div id="missing"></div><p id="hint"></p>
<button class="gold" id="restorePreview" disabled>Preview original</button>`
$('drop').prepend(board)
document.head.append(node('style',`
#reveal.restoring {display:block;padding:14px 0 40px}
.restoring .gallery{display:none}
.restoring #drop{max-width:940px;margin:auto;text-align:center}
#restoration .row{justify-content:space-between}
#restoration h2{font-size:clamp(26px,4vw,40px);color:#ffe1a0;margin:18px 0}
#restoration .summary{border:1px solid #9c7848;background:linear-gradient(#2a1f14,#110f0d);padding:14px 22px;text-align:left;overflow-wrap:anywhere;border-radius:16px}
#original{color:#ffe4b2;font-size:22px}
#setInfo{color:#d5cabb;font-variant-numeric:tabular-nums}
#meter{display:flex;gap:3px;margin:12px 0 4px}
#meter i{height:5px;flex:1;border-radius:3px;background:#514d50}
#meter i.ok{background:#ffda86;box-shadow:0 0 9px #f5b53644}
#verified{font-size:21px;color:#ffdda0;margin:20px auto}
#slots,
#slots.many {
    display: flex;
    flex-wrap: nowrap;
    justify-content: safe center;
    gap: 16px;
    max-width: 100%;
    margin: 0 auto 14px;
    overflow-x: auto;
    padding: 10px;
}

#slots article {
    flex: 0 0 clamp(140px, 21vh, 210px);
    min-width: 0;
}
#slots article{min-width:0;container-type:inline-size}
#slots .card,#slots .empty{width:100%;aspect-ratio:1/1.1;display:grid;place-items:center}
#slots .empty{background:linear-gradient(#261e13,#0e0c09 60%,#171208);outline:1px solid #69553866;outline-offset:-6px}
.empty b{display:grid;place-items:center;width:42px;height:42px;border:1px solid #826b47;transform:rotate(45deg)}
.empty span{transform:rotate(-45deg);font:20px Georgia;color:#cfbc9c}
#slots .caption{display:block;margin:8px auto 0;font-size:14px;padding:0 4px;border:none;background:none}
#slots span.caption{color:#aa9e88}
#missing{color:#f5ce87;overflow-wrap:anywhere}#hint{margin:5px auto 15px}
#restorePreview{min-width:230px}#restorePreview:disabled{cursor:default;filter:saturate(.4)}
.restoring #msg{color:#ffbd87}.restoring #result{margin:18px auto;text-align:left;max-width:740px}
.restoring #preview img,.restoring #preview video{display:block;margin:auto}
.drag .restoring .summary{outline:2px solid gold}
@media(max-width:600px){#restoration .row small{display:none}#slots.many{grid-template-columns:repeat(2,minmax(0,1fr))}#original{font-size:18px}}
`))
const pad=n=>String(n).padStart(2,'0')
function turnIn(b){
 if(!effects||reduce.matches)return
 b.querySelector('.rotate').animate([{transform:'rotateY(180deg)'},{transform:'rotateY(0deg)'}],{duration:780,easing:'cubic-bezier(.23,.65,.24,1)'})
}
function startSet(set){
 session={set,pieces:new Map(),restored:null}
 $('reveal').classList.add('restoring');board.hidden=false;$('welcome').hidden=true
 $('slots').replaceChildren();$('meter').replaceChildren();$('slots').classList.toggle('many',set.count>4)
 say('original',clean(set.name))
 $('restorePreview').disabled=true
 for(let i=1;i<=set.count;i++){
  const cell=node('article',''),button=node('button',''),tag=node('b',''),caption=node('span',pad(i)+'  ·  Missing')
  button.className='empty';caption.className='caption'
  tag.append(node('span',pad(i)));button.append(tag);button.setAttribute('aria-label','Add fragment '+i)
  button.onclick=pickMore;cell.append(button,caption);$('slots').append(cell);$('meter').append(node('i',''))
 }
 updateSet()
}
function updateSet(){
 const {set,pieces,restored}=session,n=pieces.size,k=set.count
 const missing=Array.from({length:k},(_,j)=>j+1).filter(i=>!pieces.has(i))
 say('setInfo',set.id.slice(0,10).toUpperCase()+'   ·   '+(set.size/1048576).toFixed(2)+' MiB   ·   '+n+'/'+k)
 say('verified',n+' of '+k+' verified  ·  '+(missing.length?missing.length+' missing':restored?'Original verified':'Checking original'))
 say('missing',missing.length?'Missing '+missing.map(i=>'#'+i).join(', '):'')
 say('hint',missing.length?'Add '+missing.length+' more to preview the original.':restored?'Select a card to flip it or its name to view the Codex.':'Verifying the complete file…')
 $('addParts').disabled=busy||n===k;$('restorePreview').disabled=!restored||busy
}
function pickMore(){if(!busy&&session&&!session.restored)$('files').click()}
$('addParts').onclick=pickMore
$('leave').onclick=()=>{if(!busy)reset()}
$('restorePreview').onclick=async()=>{
 if(!session?.restored||busy)return
 busy=true;$('leave').disabled=true;$('restorePreview').disabled=true
 try{
  if($('result').hidden)await display(session.restored,[],true)
  $('result').scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'center'})
 }catch(e){say('msg',e.message)}
 finally{busy=false;$('leave').disabled=false;if(session)updateSet()}
}
async function acceptPart(item){
 const {set,index:i}=await fragmentInfo(item)
 if(session&&JSON.stringify(session.set)!==JSON.stringify(set))throw Error('Different fragment set. Use Back to start another.')
 if(session?.pieces.has(i))throw Error('Duplicate #'+i+' skipped.')
 const src=url(item.cover),im=image(src)
 let guardian
 try{await im.decode();guardian=await identify(im)}catch{ /* payload was checked independently */ }
 if(!session)startSet(set)
 const b=card(src,guardian?.name||'Fragment '+i)
 const caption=node(guardian?'button':'span',pad(i)+'  ✓  '+(guardian?.name||'Verified'))
 caption.className='caption'
 if(guardian)caption.onclick=()=>details(guardian)
 session.pieces.set(i,item)
 $('slots').children[i-1].replaceChildren(b,caption);$('meter').children[i-1].classList.add('ok')
 updateSet();turnIn(b)
}
async function openFiles(files){
 if(busy||!files.length)return
 if(session?.restored){say('msg','Use Back to open a different seal.');return}
 busy=true
 if(!session){page(false);reset()}else if($('reveal').hidden)page(false)
 $('choose').disabled=$('addParts').disabled=$('leave').disabled=true
 const errors=[]
 try{
  if(files.length>100)throw Error('Choose up to 100 fragments.')
  for(const [j,f] of files.entries()){
   const label='Checking seal '+(j+1)+' of '+files.length
   say('msg',label+'…')
   try{
    const original=await verifyImperial(f,'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAExdEeusYfMWJhjm9VWhmn4mSNRWGRo1zrEzw5Ovs9BNZExGwByzdNcIoe5LAt/YphirPjeDt7/oB+TlTu7DilVQ==');const item=await decode(original,p=>say('msg',label+' · '+Math.round(100*p)+'%'))
    if(original.fuinPortable && !item.blob)throw Error('Portable verification requires an embedded file.')
    item.fuinPortable=!!original.fuinPortable
    if(item.name==='FUIN-FRAGMENT-V1.part')await acceptPart(item)
    else if(session||files.length>1)throw Error('Choose a fragment of the same set or open a single seal separately.')
    else {await display(item,files,false);say('label',item.fuinPortable?'✓ Integrity checked · Sender identity unverified':'✓ Verified FUIN · '+$('label').textContent)}
   }catch(e){errors.push(clean(f.name)+' — '+(e instanceof RangeError?'Invalid or incomplete seal.':e.message))}
  }
  if(session&&session.pieces.size===session.set.count){
   try{session.restored=await assemble([...session.pieces.values()])}
   catch{reset();throw Error('Original checksum failed. Select a fresh copy of the fragment set.')}
  }
  say('msg',errors.slice(0,3).join('  · '))
 }catch(e){say('msg',e.message)}
 finally{
  busy=false;$('choose').disabled=$('leave').disabled=false
  if(session)updateSet()
 }
}
async function display(item,files,joined){
 let {blob,name,cover}=item
 if(!joined){
 const src=url(cover),im=image(src);await im.decode()
 if(!blob&&im.naturalWidth===1200&&im.naturalHeight===1200){
 const target=link(canvas(im,1200))
 if(target&&/^https?:\/\//i.test(target)){blob=new Blob([target]);name='FUIN-link.txt'}
 }
 say('msg','Matching guardian artwork…')
 const r=await identify(im);show(r,src)
 turnIn($('hero'))
 }
 $('welcome').hidden=true;$('result').hidden=false;say('msg','')
 say('label',joined&&[...session.pieces.values()].some(x=>x.fuinPortable)?'✓ Integrity checked · Sender identity unverified':item.blob?'✓ Integrity checked':blob?'Link seal':'Cover only')
 say('filename',name?clean(name):'No readable payload')
 say('meta',blob?size(blob.size)+' · '+(joined?session.set.count+' fragments joined':item.blob?'Original file':'Link preview'):'This image may be artwork, a screenshot or an unsupported seal.')
 $('save').hidden=!blob;$('save').onclick=()=>save(blob,name)
 $('saveSeal').hidden=joined;$('saveSeal').onclick=()=>save(files[0],files[0].name)
 if(!blob)return
 await preview(blob,name,$('preview'))
 if(/\.zip$/i.test(name)){
 let list=await entries(blob).catch(()=>[])
 if(!list.length)say('msg','Save this archive to inspect its contents.')
 for(let entry of list){
 let btn=node('button',clean(entry.name)+' · '+size(entry.size));$('entries').append(btn)
 btn.onclick=async()=>{btn.disabled=true;try{
 let part=await entry.read(),box=node('div',''),download=node('button','Save file');download.className='gold';download.onclick=()=>save(part,entry.name)
 box.id='part';await preview(part,entry.name,box);$('body').replaceChildren(node('h3',clean(entry.name)),box,download);$('modal').showModal()
 }catch(e){say('msg',e.message)}finally{btn.disabled=false}}
 }
 }

}
$('choose').onclick=()=>$('files').click()
$('files').onchange=e=>{openFiles([...e.target.files]);e.target.value=''}
window.ondragover=e=>{e.preventDefault();document.body.classList.add('drag')}
window.ondragleave=()=>document.body.classList.remove('drag')
window.ondrop=e=>{e.preventDefault();window.ondragleave();openFiles([...e.dataTransfer.files])}

$('choose').title='FUIN · Portable file seals supported';
