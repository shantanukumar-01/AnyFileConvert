// Optional processors load their own local dependencies only when requested.
window.advanced=(()=>{
  const $=id=>document.getElementById(id);
  const scripts=new Map();
  function load(path){
    if(!scripts.has(path))scripts.set(path,new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src='vendor/'+path;
      el.onload=resolve;
      el.onerror=()=>{scripts.delete(path);reject(Error('Check the installation and reload.'));};
      document.head.append(el);
    }));
    return scripts.get(path);
  }
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c;
  }
  const encode=(c,type='image/png')=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Image too large.')),type,.94));
  async function photo(file){
    const image=await createImageBitmap(file,{imageOrientation:'from-image'});
    try {
      if(image.width*image.height>20000000)throw Error('Please resize below 20 megapixels.');
      const c=canvas(image.width,image.height);
      c.getContext('2d').drawImage(image,0,0);
      return c;
    }finally{image.close();}
  }
  async function enhance(c,key,job,status){
    if(location.protocol==='file:')throw Error('Use the installed or hosted app for the offline AI models.');
    status('Loading local model…',-1);
    await load('tf.min.js');
    await tf.ready();
    const w=c.width,h=c.height;
    if(key==='portrait'){
      await load('body-pix.min.umd.js');
      const model=await window['body-pix'].load({architecture:'MobileNetV1',outputStride:16,multiplier:.5,quantBytes:2,modelUrl:new URL('vendor/person/net.json',location.href).href});
      try{
        status('Finding people…',35);
        await job.step(.35);
        const scale=Math.min(1,960/Math.max(w,h));
        const small=canvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
        small.getContext('2d').drawImage(c,0,0,small.width,small.height);
        const mask=await model.segmentPerson(small,{internalResolution:'high',segmentationThreshold:.55});
        if(!mask.data.some(Boolean))throw Error('No person found. Try a closer portrait.');
        await job.step(.85);
        const a=small.getContext('2d'),pixels=a.createImageData(mask.width,mask.height);
        mask.data.forEach((v,i)=>pixels.data[i*4+3]=v*255);
        a.putImageData(pixels,0,0);
        const ctx=c.getContext('2d');
        ctx.globalCompositeOperation='destination-in';
        ctx.filter='blur('+Math.max(1,Math.round(Math.max(w,h)/600))+'px)';
        ctx.drawImage(small,0,0,w,h);
        return c;
      }finally{model.dispose();}
    }
    if(w*h>1200000)throw Error('Choose a small photo under 1.2 megapixels for 2× upscaling.');
    const model=await tf.loadLayersModel(new URL('vendor/scale/model.json',location.href).href);
    const out=canvas(2*w,2*h),g=out.getContext('2d'),step=96,pad=10;
    try{
      let n=0;
      for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
        const pct=n++/(Math.ceil(w/step)*Math.ceil(h/step));
        status('Enhancing tiles · '+Math.floor(100*pct)+'%',100*pct);
        await job.step(pct);
        const left=Math.max(0,x-pad),top=Math.max(0,y-pad);
        const tile=canvas(Math.min(w,x+step+pad)-left,Math.min(h,y+step+pad)-top);
        tile.getContext('2d').drawImage(c,-left,-top);
        const tensor=tf.tidy(()=>model.predict(tf.browser.fromPixels(tile).toFloat().expandDims()).squeeze([0]).clipByValue(0,255).round().toInt());
        const enlarged=canvas(tile.width*2,tile.height*2);
        try{await tf.browser.toPixels(tensor,enlarged);}finally{tensor.dispose();}
        const dw=2*Math.min(step,w-x),dh=2*Math.min(step,h-y);
        g.drawImage(enlarged,2*(x-left),2*(y-top),dw,dh,x*2,y*2,dw,dh);
      }
      g.globalCompositeOperation='destination-in';g.drawImage(c,0,0,2*w,2*h);
      return out;
    }finally{model.dispose();}
  }
  async function gif(file,job,status){
    const {GIFEncoder,quantize,applyPalette}=await import('./vendor/gifenc.esm.js');
    const source=document.createElement('video'),url=URL.createObjectURL(file);
    source.muted=true;source.playsInline=true;
    const wait=(type,start)=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>finish(false),15000);
      function finish(ok){
        clearTimeout(timer);source['on'+type]=source.onerror=null;
        ok?resolve():reject(Error('Cannot decode this clip. Try another format.'));
      }
      source['on'+type]=()=>finish(true);source.onerror=()=>finish(false);start();
    });
    try{
      await wait('loadeddata',()=>source.src=url);
      const fps=Number($('gif-fps').value),duration=Math.min(source.duration,Number($('gif-time').value));
      if(!source.videoWidth||!Number.isFinite(duration)||duration<=0)throw Error('Choose a video and a valid duration.');
      const scale=Math.min(1,Number($('gif-size').value)/Math.max(source.videoWidth,source.videoHeight));
      const c=canvas(Math.max(1,Math.round(source.videoWidth*scale)),Math.max(1,Math.round(source.videoHeight*scale)));
      const ctx=c.getContext('2d',{willReadFrequently:true}),encoder=GIFEncoder();
      const count=Math.ceil(duration*fps);
      for(let i=0;i<count;i++){
        await job.step(i/count);
        status('Frame '+(i+1)+' of '+count,100*i/count);
        if(i)await wait('seeked',()=>source.currentTime=i/fps);
        ctx.drawImage(source,0,0,c.width,c.height);
        const rgba=ctx.getImageData(0,0,c.width,c.height).data;
        const palette=quantize(rgba,256);
        encoder.writeFrame(applyPalette(rgba,palette),c.width,c.height,{palette,delay:1000/fps,repeat:0});
      }
      encoder.finish();
      return new Blob([encoder.bytes()],{type:'image/gif'});
    }finally{URL.revokeObjectURL(url);source.removeAttribute('src');source.load();}
  }
  async function deck(file,job,status){
    await load('pptxgen.min.js');
    const doc=await openPdfDocument(file);
    try{
      if(doc.numPages>80)throw Error('Split into groups of 80 pages or fewer.');
      const ppt=new PptxGenJS();
      const first=(await doc.getPage(1)).getViewport({scale:1});
      const width=10*first.width/Math.max(first.width,first.height),height=10*first.height/Math.max(first.width,first.height);
      ppt.defineLayout({name:'PDF',width,height});ppt.layout='PDF';
      for(let i=1;i<=doc.numPages;i++){
        await job.step((i-1)/doc.numPages);
        status('Rendering page '+i,100*i/doc.numPages);
        const page=await doc.getPage(i),box=page.getViewport({scale:1});
        const viewport=page.getViewport({scale:1600/Math.max(box.width,box.height)});
        const c=canvas(Math.round(viewport.width),Math.round(viewport.height));
        await page.render({canvasContext:c.getContext('2d'),viewport}).promise;
        const k=Math.min(width/c.width,height/c.height),w=c.width*k,h=c.height*k;
        ppt.addSlide().addImage({data:c.toDataURL('image/jpeg',.92),x:(width-w)/2,y:(height-h)/2,w,h});
        page.cleanup();
      }
      return await ppt.write({outputType:'blob'});
    }finally{await doc.destroy();}
  }
  const defs={
    edit:['PDF','Edit PDF','Open a PDF to place text, handwritten signatures, highlights and watermarks. Use unsigned documents.','.pdf'],
    scan:['PHOTO','Scan document','Choose a document photo. Adjust the four corners to straighten and crop the page.','image/*'],
    portrait:['PHOTO','AI portrait cutout','Remove backgrounds around people using BodyPix. Check fine edges and hair. For objects on plain backdrops use Remove background.','image/*'],
    upscale:['PHOTO','AI upscale 2×','Double the dimensions of a small photo with a local neural model. Up to 1.2 MP. Details may be estimated.','image/*'],
    clean:['PHOTO','Remove metadata','Re-encode as a fresh PNG without the source EXIF, GPS or camera metadata. Animated files become a single frame.','image/*'],
    heic:['PHOTO','HEIC to JPG','Convert the first still photo from a compatible HEIC or HEIF file into a JPEG.','.heic,.heif'],
    deck:['SLIDES','PDF to PowerPoint','Create a PPTX with one image per page. Slide text is part of the image. Up to 80 pages.','.pdf'],
    gif:['MEDIA','Video to GIF','Export the start of a video as a silent, looping animation.','video/*',
      '<label>Frame rate (fps)<select id="gif-fps"><option>6</option><option selected>10</option><option>15</option></select></label><label>Longest edge (px)<select id="gif-size"><option>320</option><option selected>480</option><option>640</option></select></label><label>Seconds<select id="gif-time"><option>3</option><option>5</option><option>10</option></select></label>'],
    soundtrack:['MEDIA','Extract audio','Save the audio track of a video as WebM audio. Keep the tab visible during playback.','video/*','<label>Bitrate<select id="rate"><option value="128">128 kbps</option><option value="96">96 kbps</option></select></label>']
  };
  async function run(key,file,offer,status,job){
    const done=async(...args)=>{await job.step(1);offer(...args);};
    switch(key){
      case 'scan':return visualEditor.scan(await photo(file),offer);
      case 'edit':return visualEditor.pdf(file,offer);
      case 'deck':return done(await deck(file,job,status),'pages.pptx');
      case 'gif':return done(await gif(file,job,status),'clip.gif','img');
      case 'heic':{
        let blob;
        try{blob=await encode(await photo(file),'image/jpeg');}
        catch{
          await load('heic2any.min.js');
          blob=await heic2any({blob:file,toType:'image/jpeg',quality:.94});
        }
        return done(blob,'photo.jpg','img');
      }
      default:{
        const source=await photo(file);
        const result=key==='clean'?source:await enhance(source,key,job,status);
        return done(await encode(result),key+'.png','img');
      }
    }
  }
  return {defs,run};
})();
