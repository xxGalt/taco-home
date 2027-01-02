import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
function build(files){
 const app=files['src/plan.js'].split('\nexport {')[0]+'\n'+files["src/ui.js"].replace(/^import .*\n/,'').split('\nexport {')[0]+'\n'+files["demo/mount.js"]+'\nmount()\n'
 const index=`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#203453">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; manifest-src 'self'; base-uri 'none'; form-action 'none'">
<title>Taco Home · 智能家庭中枢</title>
<link rel="icon" href="./icon.svg">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="stylesheet" href="./style.css">
</head>
<body>
<div id="taco-home"><noscript>请启用 JavaScript 体验 Taco Home。</noscript></div>
<script src="./app.js" defer></script>
</body></html>`
 const manifest=JSON.parse(files["public/manifest.webmanifest"])
 manifest.name="Taco Home · 交互演示";manifest.start_url='./';manifest.scope='./';manifest.icons[0].src='./icon.svg'
 return {'index.html':index,'app.js':app,'style.css':files['src/style.css'],'icon.svg':files['public/icon.svg'],'manifest.webmanifest':JSON.stringify(manifest,null,2),'.nojekyll':'\n'}
}

const files={}
for(const key of ['src/plan.js','src/ui.js','src/style.css','public/icon.svg','public/manifest.webmanifest','demo/mount.js'])files[key]=readFileSync(key,'utf8')
mkdirSync('dist-demo',{recursive:true})
for(const [key,value] of Object.entries(build(files)))writeFileSync('dist-demo/'+key,value)
