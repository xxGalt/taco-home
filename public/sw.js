const prefix='taco-shell-',name=prefix+'0.1.0'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name)
 const res=await fetch('/',{cache:'reload'})
 if(!res.ok||res.redirected)throw Error('Missing application shell')
 const html=await res.clone().text()
 const assets=Array.from(html.matchAll(/(?:href|src)="(\/assets\/[\w.-]+\.(?:js|css))"/g),m=>m[1])
 if(!assets.length)throw Error('No bundled files')
 await cache.addAll([...assets,'/icon.svg','/manifest.webmanifest'])
 await cache.put('/',res)
})()))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k))))))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==location.origin||url.search||req.headers.has('Authorization'))return
 if(!['/','/icon.svg','/manifest.webmanifest'].includes(url.pathname)&&!/^\/assets\/[\w.-]+\.(js|css)$/.test(url.pathname))return
 event.respondWith(caches.open(name).then(async cache=>(await cache.match(req))||fetch(req)))
})