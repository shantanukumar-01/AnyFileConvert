const prefix='anyfileconvert-v2-';
const cacheName=prefix+'3.0.0';
const assets=[
  "./advanced.js",
  "./ai-portrait-cutout.html",
  "./ai-upscale-2.html",
  "./catalog.js",
  "./compress-audio.html",
  "./compress-files.html",
  "./compress-image-to-20kb.html",
  "./compress-pdf-to-200kb.html",
  "./compress-ppt-to-5mb.html",
  "./compress-video.html",
  "./compress.js",
  "./create-zip.html",
  "./document-scanner.html",
  "./edit-pdf.html",
  "./extract-audio.html",
  "./extract-zip.html",
  "./file-converter.html",
  "./guides.html",
  "./heic-to-jpg.html",
  "./home.css",
  "./home.js",
  "./icon192.png",
  "./icon512.png",
  "./image-studio.html",
  "./image-to-text.html",
  "./index.html",
  "./jobs.js",
  "./jpg-to-pdf.html",
  "./manifest.webmanifest",
  "./merge-pdfs.html",
  "./passport-photo-india.html",
  "./passport-photos.html",
  "./pdf-to-powerpoint.html",
  "./pdfjs-worker-bundled.js",
  "./powerpoint-to-pdf.html",
  "./protect-pdf.html",
  "./qr-code.html",
  "./remove-background.html",
  "./remove-metadata.html",
  "./reorder-and-rotate-pdf.html",
  "./resize-photo-to-50kb.html",
  "./share.png",
  "./slides.js",
  "./split-pdf.html",
  "./studio.css",
  "./studio.js",
  "./tools.js",
  "./vendor/body-pix.min.umd.js",
  "./vendor/eng.traineddata.gz",
  "./vendor/gifenc.esm.js",
  "./vendor/heic2any.min.js",
  "./vendor/pdf-encrypt.umd.js",
  "./vendor/pdf-lib.min.js",
  "./vendor/person/group1-shard1of1.bin",
  "./vendor/person/net.json",
  "./vendor/pptxgen.min.js",
  "./vendor/qrcode.js",
  "./vendor/scale/group1-shard1of1.bin",
  "./vendor/scale/model.json",
  "./vendor/tesseract-core-lstm.js",
  "./vendor/tesseract-core-lstm.wasm",
  "./vendor/tesseract.min.js",
  "./vendor/tf.min.js",
  "./vendor/worker.min.js",
  "./video-to-gif.html",
  "./visual.js",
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
