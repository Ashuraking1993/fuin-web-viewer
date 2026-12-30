const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const variants=Object.fromEntries(fs.readdirSync('variants').map(f=>[f.split('.')[0],'data:image/webp;base64,'+fs.readFileSync('variants/'+f).toString('base64')]))
const art=Object.fromEntries(Object.keys(require('./codex.json')).map(k=>[k,'data:image/webp;base64,'+fs.readFileSync('art/'+k+'.webp').toString('base64')]))
const js=require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,write:false,minify:true,target:'es2022'}).outputFiles[0].text
const licenses=['jsqr','@noble/hashes'].map(n=>read('node_modules/'+n+'/LICENSE')).join('\n')
fs.writeFileSync('index.html',read('layout.html.in').replace('MARK','data:image/webp;base64,'+fs.readFileSync('art/fuin_logo.png').toString('base64')).replace('/*APP*/',()=> '/*'+licenses+'*/\nconst ECLIPSE="data:image/webp;base64,'+fs.readFileSync('fuin_eclipse.webp').toString('base64')+'", VARIANTS='+JSON.stringify(variants)+', ARTWORK='+JSON.stringify(art)+';\n'+js.replace(/<\/script/ig,'<\\/script')))
