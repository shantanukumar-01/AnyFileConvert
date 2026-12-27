// Tool inputs and output are local. Never use a file name or file data as HTML.
(() => {
  const $ = id => document.getElementById(id);
  const menu=$('tool-menu'), form=$('tool-form'), input=$('tool-files'), results=$('tool-results');
  const job=processing('tool-progress');
  const actions={
    ...advanced.defs,
    merge:['PDF','Merge PDFs','Select at least two PDFs. Enter the file numbers in the order you want.', '.pdf','<label>File order<input id="order" placeholder="1, 2"></label>',true],
    split:['PDF','Split PDF','Download a ZIP with one PDF per page. Up to 200 pages.', '.pdf'],
    arrange:['PDF','Reorder & rotate','Enter page numbers in any order. Leave blank for all pages. Rotation applies to the selected pages.', '.pdf',
      '<label>Page order<input id="order" placeholder="3, 1, 2"></label><label>Clockwise rotation<select id="rotation"><option value="0">None</option><option>90</option><option>180</option><option>270</option></select></label>'],
    protect:['PDF','Protect PDF','Set a password to open an unsigned, unencrypted PDF. Keep your password safe.', '.pdf',
      '<label>New password (12–64 characters)<input type="password" id="password" autocomplete="new-password"></label><label>Repeat password<input type="password" id="repeat" autocomplete="new-password"></label>'],
    slides:['SLIDES','PPTX to PDF','Basic slides with text, images and simple shapes. Themes, charts, animations and complex layouts may change or be omitted. Check each page.', '.pptx'],
    ocr:['TEXT','Image to text','Recognize printed English text from a clear photo or scan. Review the editable text before downloading.', 'image/*'],
    cut:['PHOTO','Remove background','Automatically remove a plain, edge-connected background. Increase tolerance for uneven colors. Best for product shots on solid backgrounds.', 'image/*',
      '<label>Color tolerance<input id="tolerance" type="range" min="5" max="145" value="48"></label>'],
    qr:['SHARE','QR code','Create a PNG from a link or short text. Scan it before sharing.',null,
      '<label>Link or text<textarea id="message" rows="3" maxlength="600" placeholder="https://"></textarea></label>'],
    zip:['ARCHIVE','Create ZIP','Bundle files into a compressed archive. Already compressed media may stay the same size.', '*/*','',true],
    extract:['ARCHIVE','Extract ZIP','Choose a file to download. Up to 200 entries and 100 MB unpacked. Only open files from sources you trust.', '.zip'],
    video:['MEDIA','Compress video','Convert to WebM in real time. Keep this tab visible until processing finishes. Requires a compatible browser.', 'video/*',
      '<label>Video size<select id="rate"><option value="720">720p · Balanced</option><option value="480">480p · Small</option><option value="1080">1080p · High quality</option></select></label>'],
    audio:['MEDIA','Compress audio','Record a smaller WebM audio copy in real time. Keep this tab open. Requires a compatible browser.', 'audio/*',
      '<label>Bitrate<select id="rate"><option value="96">96 kbps</option><option value="48">48 kbps</option><option value="128">128 kbps</option></select></label>']
  };
  const status=(text,percent)=>{
    $('tool-status').textContent=text;
    const bar=$('tool-progress');
    bar.hidden=percent==null;
    bar.max=100;
    if(percent===-1) bar.removeAttribute('value');
    else if(percent!=null) bar.value=percent;
  };
  let current, previewURL;
  function clear(){
    window.visualEditor?.dispose();job.reset();
    if(previewURL) URL.revokeObjectURL(previewURL);
    results.replaceChildren();
    status('');
  }
  function select(key){
    if(form.disabled)return;
    clear();
    current=key;
    window.recordTool?.(key);
    const [,title,guide,accept,fields,multiple]=actions[key];
    for(const btn of menu.children)btn.setAttribute('aria-pressed',String(btn.id==='tool-'+key));
    $('tool-title').textContent=title;
    $('tool-guide').textContent=guide;
    $('tool-fields').innerHTML=fields||'';
    input.hidden=!accept;
    input.accept=accept||'';
    input.multiple=!!multiple;
    input.value='';
    $('tool-run').textContent=title;
  }
  for(const [key,[group,title]] of Object.entries(actions)){
    const b=document.createElement('button');
    b.id='tool-'+key;
    b.innerHTML='<small>'+group+'</small>'+title;
    b.onclick=()=>select(key);
    menu.append(b);
  }
  select('merge');
  window.toolActions=actions;
  form.oninput=()=>{clear(); if(current==='merge')status([...input.files].map((f,i)=>(i+1)+'. '+f.name).join(' · '));};
  function button(label,click){
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=click;
    results.append(b);
    return b;
  }
  function offer(blob,name,preview){
    if(preview){
      const media=document.createElement(preview);
      media.src=previewURL=URL.createObjectURL(blob);
      media.controls=true;
      results.append(media);
    }
    button('Download '+name+' · '+formatBytes(blob.size),()=>triggerDownload(blob,name));
  }
  function pages(total){
    const text=$('order').value.trim();
    if(!text)return Array.from({length:total},(_,i)=>i);
    const order=text.split(',').map(n=>Number(n)-1);
    if(order.length>1000||order.some(i=>!Number.isInteger(i)||i<0||i>=total))throw Error('Check your comma-separated numbers.');
    if(current==='merge' && (new Set(order).size!==total||order.length!==total))throw Error('Use every file number once.');
    return order;
  }
  async function pdfTools(files){
    const {PDFDocument,degrees,PDFName}=PDFLib;
    const open=async f=>{
      const doc=await PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false});
      if(doc.context.enumerateIndirectObjects().some(([,obj])=>obj?.has?.(PDFName.of('ByteRange'))))
        throw Error('Signed PDFs cannot be edited here.');
      return doc;
    };
    const save=async doc=>new Blob([await doc.save()],{type:'application/pdf'});
    if(current==='merge'){
      if(files.length<2)throw Error('Choose at least two PDFs.');
      const merged=await PDFDocument.create();
      for(const i of pages(files.length)){
        const doc=await open(files[i]);
        for(const p of await merged.copyPages(doc,doc.getPageIndices()))merged.addPage(p);
      }
      return offer(await save(merged),'merged.pdf');
    }
    const source=await open(files[0]);
    if(current==='protect'){
      const pass=$('password').value;
      if(pass!==$('repeat').value||pass.trim().length<12||pass.length>64||new TextEncoder().encode(pass).length>127)
        throw Error('Use matching passwords of 12–64 characters (up to 127 UTF-8 bytes).');
      if(!crypto.subtle)throw Error('Open the HTTPS site for password protection.');
      const data=await PDFEncrypt.encryptPDF(await source.save({useObjectStreams:false}),pass,{algorithm:'AES-256'});
      $('password').value=$('repeat').value='';
      return offer(new Blob([data],{type:'application/pdf'}),'protected.pdf');
    }
    if(current==='split'){
      const archive=new JSZip(), count=source.getPageCount();
      if(count>200)throw Error('Split up to 200 pages at once.');
      let sum=0;
      for(let i=0;i<count;i++){
        await job.step(i/count);
        status('Extracting page '+(i+1),100*i/count);
        const doc=await PDFDocument.create();
        doc.addPage((await doc.copyPages(source,[i]))[0]);
        const blob=await save(doc);
        if((sum+=blob.size)>150000000)throw Error('Output exceeds 150 MB.');
        archive.file('page-'+(i+1)+'.pdf',blob);
      }
      return offer(await archive.generateAsync({type:'blob'}),'pages.zip');
    }
    const doc=await PDFDocument.create();
    for(const p of await doc.copyPages(source,pages(source.getPageCount()))){
      p.setRotation(degrees((p.getRotation().angle+Number($('rotation').value))%360));
      doc.addPage(p);
    }
    offer(await save(doc),'arranged.pdf');
  }
  async function archiveTools(files){
    if(current==='zip'){
      const zip=new JSZip();
      files.forEach((f,i)=>{
        const name=f.name.replace(/[\\/]/g,'_');
        let path=name, n=i+1;
        while(zip.file(path))path=(n++)+'-'+name;
        zip.file(path,f);
      });
      return offer(await zip.generateAsync({type:'blob',compression:'DEFLATE'},p=>status('Compressing…',p.percent)),'files.zip');
    }
    const archive=await JSZip.loadAsync(files[0]);
    const entries=Object.values(archive.files).filter(e=>!e.dir);
    if(!entries.length||entries.length>200||entries.reduce((n,e)=>n+(e._data?.uncompressedSize||0),0)>100000000)
      throw Error('Choose a non-empty ZIP within the stated limits.');
    for(const entry of entries){
      const b=button(entry.name,async()=>{
        b.disabled=true;
        try {
          const chunks=[];
          let total=0;
          const stream=entry.internalStream('uint8array');
          await new Promise((resolve,reject)=>stream.on('data',chunk=>{
            if((total+=chunk.length)>100000000){stream.pause();reject(Error('Entry too large.'));}
            else chunks.push(chunk);
          }).on('error',reject).on('end',resolve).resume());
          triggerDownload(new Blob(chunks),entry.name.split(/[\\/]/).pop()||'file');
        } catch {status('Cannot extract this entry.');}
        finally {b.disabled=false;}
      });
      b.style.display='block';
    }
  }
  async function picture(file){
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    if(current==='qr'){
      const text=$('message').value.trim();
      if(!text)throw Error('Enter a link or text first.');
      const code=qrcode(0,'M');
      code.addData(text);code.make();
      const n=code.getModuleCount(), scale=Math.max(4,Math.floor(768/(n+8)));
      canvas.width=canvas.height=(n+8)*scale;
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#061223';
      for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);
    } else {
      const image=await createImageBitmap(file);
      const w=image.width,h=image.height;
      if(w*h>16000000){image.close();throw Error('Resize the image below 16 megapixels first.');}
      canvas.width=w;canvas.height=h;
      ctx.drawImage(image,0,0);image.close();
      const pixels=ctx.getImageData(0,0,w,h), d=pixels.data;
      // Use the most representative corner color and visit connected border pixels only.
      const corners=[0,w-1,w*(h-1),w*h-1].map(i=>d.slice(i*4,i*4+3));
      const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
      const score=a=>corners.reduce((s,b)=>s+dist(a,b),0);
      const [r,g,b]=corners.sort((a,b)=>score(a)-score(b))[0];
      const tol=Number($('tolerance').value),queue=new Int32Array(w*h);
      let tail=0;
      const add=i=>{
        const p=i*4;
        if(!d[p+3]||(d[p]-r)**2+(d[p+1]-g)**2+(d[p+2]-b)**2>tol*tol)return;
        d[p+3]=0;queue[tail++]=i;
      };
      for(let x=0;x<w;x++){add(x);add(w*(h-1)+x);}
      for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
      for(let j=0;j<tail;j++){
        const i=queue[j];
        if(i%w)add(i-1);
        if(i%w<w-1)add(i+1);
        if(i>=w)add(i-w);
        if(i<w*(h-1))add(i+w);
      }
      if(!tail||tail===w*h)throw Error('No distinct foreground found. Adjust tolerance or try a plain background.');
      ctx.putImageData(pixels,0,0);
    }
    offer(await new Promise(r=>canvas.toBlob(r)),current==='qr'?'qr.png':'cutout.png','img');
  }
  async function recognize(file){
    if(location.protocol==='file:')throw Error('Open the hosted or installed app for OCR.');
    const url=name=>new URL('vendor/'+name,location.href).href;
    const worker=await Tesseract.createWorker('eng',1,{
      workerPath:url('worker.min.js'),corePath:url('tesseract-core-lstm.js'),langPath:url(''),
      workerBlobURL:false,logger:p=>status(p.status,100*p.progress),errorHandler:()=>status('Could not start OCR. Reload the app.')
    });
    try {
      const {data}=await worker.recognize(file);
      if(!data.text.trim())throw Error('No readable text found. Try a sharper image.');
      const editor=document.createElement('textarea');
      editor.value=data.text;
      editor.rows=8;
      editor.setAttribute('aria-label','Recognized text');
      results.append(editor);
      button('Download text',()=>triggerDownload(new Blob([editor.value],{type:'text/plain'}),'recognized.txt'));
    } finally {await worker.terminate();}
  }
  async function transcode(file){
    const video=current==='video', rate=Number($('rate').value);
    const type=video?'video/webm;codecs=vp8,opus':'audio/webm;codecs=opus';
    if(!window.MediaRecorder?.isTypeSupported(type)||!window.AudioContext)
      throw Error('WebM recording is unavailable. Try a recent desktop Chromium browser.');
    const source=document.createElement(video?'video':'audio');
    source.playsInline=true;
    const ctx=new AudioContext(),dest=ctx.createMediaStreamDestination();
    const url=URL.createObjectURL(file);
    const stream=dest.stream;
    let timer,frame,rec;
    try{
      await ctx.resume();
      await new Promise((resolve,reject)=>{
        source.onloadedmetadata=resolve;
        source.onerror=()=>reject(Error('Unsupported media format.'));
        source.src=url;
      });
      if(!Number.isFinite(source.duration)||!source.duration)throw Error('Use a file with a known duration.');
      if(current==='soundtrack' && source.audioTracks?.length===0)throw Error('No audio track detected.');
      ctx.createMediaElementSource(source).connect(dest);
      if(video){
        if(!source.videoWidth)throw Error('Select a video file.');
        const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
        const scale=Math.min(1,rate/Math.min(source.videoWidth,source.videoHeight));
        canvas.width=Math.max(2,Math.round(source.videoWidth*scale/2)*2);
        canvas.height=Math.max(2,Math.round(source.videoHeight*scale/2)*2);
        stream.addTrack(canvas.captureStream(25).getVideoTracks()[0]);
        const paint=()=>{
          if(source.readyState>=2)g.drawImage(source,0,0,canvas.width,canvas.height);
          frame=requestAnimationFrame(paint);
        };
        paint();
      }
      rec=new MediaRecorder(stream,{mimeType:type,audioBitsPerSecond:video?96000:rate*1000,
        videoBitsPerSecond:rate===480?600000:rate===720?1400000:2600000});
      const chunks=[];
      $('media-stop').hidden=false;
      await new Promise((resolve,reject)=>{
        const fail=()=>reject(Error('Recording failed or was cancelled. Keep this tab visible.'));
        rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        rec.onstop=resolve;
        job.media(rec,source,fail);
        $('media-stop').hidden=true;
        source.onerror=rec.onerror=fail;
        source.onended=()=>{if(rec.state==='recording')rec.stop();};
        rec.start(1000);
        source.play().catch(fail);
        timer=setInterval(()=>{
          if(document.hidden)return fail();
          status('Recording · '+Math.floor(source.currentTime)+' s / '+Math.ceil(source.duration)+' s',100*source.currentTime/source.duration);
        },250);
      });
      const blob=new Blob(chunks,{type:type.split(';')[0]});
      if(!blob.size)throw Error('No output. Try another format.');
      if(current==='soundtrack'&&source.webkitAudioDecodedByteCount===0)throw Error('No audio track detected.');
      offer(blob,current+'.webm',video?'video':'audio');
      if(current==='soundtrack')return 'Audio track exported.';
      return blob.size>=file.size?'Output is larger. Keep your original.':Math.round(100*(1-blob.size/file.size))+'% smaller.';
    } finally {
      if(rec?.state==='recording')rec.stop();
      clearInterval(timer);cancelAnimationFrame(frame);
      $('media-stop').hidden=true;
      source.pause();
      stream.getTracks().forEach(t=>t.stop());
      URL.revokeObjectURL(url);
      await ctx.close();
    }
  }
  $('tool-run').onclick=async()=>{
    clear();
    const files=[...input.files];
    if(current!=='qr'&&!files.length)return status('Choose a file first.');
    if(files.length>200||files.reduce((n,f)=>n+f.size,0)>200000000)return status('Choose up to 200 files totaling 200 MB.');
    if(!job.begin(()=>$('tool-run').click()))return;
    let failed=false;
    form.disabled=true;
    for(const b of menu.children)b.disabled=true;
    status('Processing on this device…',-1);
    try {
      await new Promise(r=>setTimeout(r,20));
      let note;
      await job.step(0);
      if(current in advanced.defs && current!=='soundtrack'){
        await advanced.run(current,files[0],offer,status,job);
        if(['edit','scan'].includes(current))note='Make your edits below, then export.';
      }else switch(current){
        case 'soundtrack':case 'audio':case 'video':note=await transcode(files[0]);break;
        case 'zip':case 'extract':await archiveTools(files);break;
        case 'cut':case 'qr':await picture(files[0]);break;
        case 'ocr':await recognize(files[0]);break;
        case 'slides':offer(await slidesToPDF(files[0],status),'slides.pdf');note='Check the basic slide layout before sharing.';break;
        default:await pdfTools(files);
      }
      await job.step(1);
      status(note||'Ready. Review your result below.');
    } catch(e){
      failed=true;clear();
      if(e.name==='AbortError')return status('Cancelled.');
      status('Unable to finish. '+String(e.message||'Check your input.').slice(0,160));
    } finally {
      job.finish(failed);
      form.disabled=false;
      for(const b of menu.children)b.disabled=false;
    }
  };
})();
