const fs=require('node:fs'),http=require('node:http'),{execFileSync}=require('node:child_process')
process.chdir(__dirname)
const inputs=['app.js','codec.js','layout.html.in','build.cjs','mark.webp','fuin_eclipse.webp','codex.json',...['art','variants'].flatMap(dir=>[dir,...fs.readdirSync(dir).map(f=>dir+'/'+f)])]
let built=0
function rebuild(){
 if(!fs.existsSync('node_modules/esbuild')){
  if(!fs.existsSync('index.html'))throw Error('Run npm ci first.')
  if(!built)console.log('Using included index.html. Run npm ci to enable source rebuilds.')
  built=1;return
 }
 if(inputs.some(f=>fs.statSync(f).mtimeMs>built)){
  execFileSync(process.execPath,['build.cjs'],{stdio:'inherit'})
  built=Date.now()
 }
}
rebuild()
const server=http.createServer((req,res)=>{
 if(!['/','/index.html'].includes(req.url.split('?')[0]))return res.writeHead(404).end()
 try{rebuild();res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});fs.createReadStream('index.html').pipe(res)}
 catch(e){console.error(e);res.writeHead(500).end('Build failed. Check the terminal.')}
})
let port=5173
server.on('error',e=>{if(e.code==='EADDRINUSE'&&port<5190)server.listen(++port,'127.0.0.1');else throw e})
server.on('listening',()=>console.log('FUIN Viewer   http://127.0.0.1:'+port+'/'))
server.listen(port,'127.0.0.1')
