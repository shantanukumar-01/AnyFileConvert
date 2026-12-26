const prefix='anyfileconvert-v2-';
const cacheName=prefix+'1';
const assets=[
  "./compress-image-to-20kb.html",
  "./compress-pdf-to-200kb.html",
  "./compress-ppt-to-5mb.html",
  "./compress.js",
  "./icon192.png",
  "./icon512.png",
  "./index.html",
  "./jpg-to-pdf.html",
  "./manifest.webmanifest",
  "./passport-photo-india.html",
  "./pdfjs-worker-bundled.js",
  "./resize-photo-to-50kb.html",
  "./slides.js",
  "./studio.css",
  "./studio.js",
  "./tools.js",
  "./vendor/eng.traineddata.gz",
  "./vendor/pdf-encrypt.umd.js",
  "./vendor/pdf-lib.min.js",
  "./vendor/qrcode.js",
  "./vendor/tesseract-core-lstm.js",
  "./vendor/tesseract-core-lstm.wasm",
  "./vendor/tesseract.min.js",
  "./vendor/worker.min.js",
  "./xlsx-bundled.js"
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  const url=new URL(req.url);
  url.search='';
  url.hash='';
  if(url.href===self.registration.scope)url.pathname+='index.html';
  const key='./'+url.href.slice(self.registration.scope.length);
  if(!assets.includes(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return await cache.match(key)||fetch(req);
  })());
});
