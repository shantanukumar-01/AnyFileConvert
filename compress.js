// Decimal upload limits. Off keeps the original single-pass export.
window.sizeTargets = (() => {
  const sizes = {
    image: [20,50,100,200,500,1000],
    passport: [20,50,100,200],
    pdf: [100,200,500,1000,2000,5000,10000],
    pptx: [1000,2000,5000,10000,20000,25000,50000],
    docx: [200,500,1000,2000,5000]
  };
  function picker(id, changed) {
    const box = document.getElementById(id);
    const choices = box.querySelector('.choices');
    const field = box.querySelector('input');
    const unit = box.querySelector('select');
    let kind, selected;
    field.oninput = unit.onchange = changed;
    function set(next) {
      if (kind === next) return;
      kind = next;
      box.hidden = !kind;
      selected = 0;
      choices.replaceChildren();
      field.parentElement.hidden = true;
      if (!kind) return;
      for (const value of [0,...sizes[kind],'Custom']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = !value ? 'Off' : value === 'Custom' ? value :
          value >= 1000 ? value/1000 + ' MB' : value + ' KB';
        button.setAttribute('aria-pressed', String(!value));
        button.onclick = () => {
          selected = value;
          for (const item of choices.children) item.setAttribute('aria-pressed', String(item === button));
          field.parentElement.hidden = value !== 'Custom';
          if (value === 'Custom') field.focus();
          changed();
        };
        choices.append(button);
      }
    }
    function read(focus=true) {
      if (selected !== 'Custom') return selected * 1000;
      const bytes = Math.floor(field.valueAsNumber * Number(unit.value));
      if (!Number.isSafeInteger(bytes) || bytes < 1) {
        if(focus) field.focus();
        throw Error('Enter a positive target size in KB or MB.');
      }
      return bytes;
    }
    function choose(label) {
      [...choices.children].find(item => item.textContent === label)?.click();
    }
    return {set,read,choose, active: () => Boolean(selected)};
  }

  // Always encode from the original. Try both endpoints before refining.
  async function fit(limit, encode, rounds) {
    let best = await encode(0);
    if (!limit || best.blob.size <= limit) return best;
    const smallest = await encode(1);
    if (smallest.blob.size > limit) return smallest.blob.size < best.blob.size ? smallest : best;
    best = smallest;
    let low = 0, high = 1;
    for (let i=0; i<rounds; i++) {
      const mid = (low + high) / 2;
      const trial = await encode(mid);
      if (trial.blob.size <= limit) {
        best = trial;
        high = mid;
      } else low = mid;
    }
    return best;
  }
  function labelEstimate() {
    scheduleSizeEstimate();
  }
  const image = picker('img-limit', labelEstimate);
  function sync() {
    const supported = ['image/jpeg','image/webp','application/pdf'].includes(pixelState.format);
    document.getElementById('img-limit-hint').hidden = supported;
    image.set(!supported ? null : pixelState.format === 'application/pdf' ? 'pdf' :
      pixelState.activePreset?.isPassport ? 'passport' : 'image');
    labelEstimate();
  }
  sync();
  return {picker,fit,sync,image};
})();

/* AnyFileConvert document compressor. All work stays in the browser. */
(() => {
  'use strict';
  const el = id => document.getElementById('cmp-' + id);
  const profiles = {
    light: {edge: 2560, quality: .88},
    balanced: {edge: 1600, quality: .74},
    strong: {edge: 1000, quality: .52}
  };
  const job=processing('cmp-progress');
  const pause = () => new Promise(resolve => setTimeout(resolve, 0));
  const maxPixels = 32000000;
  let file, output, busy = false, files = [];
  const kind = f => /\.(png|jpe?g|webp)$/i.test(f.name) ? 'image' : f.name.split('.').pop().toLowerCase();
  function advice() {
    if (!file) return '';
    let limit;
    try { limit = target.read(false); } catch { return 'Enter a positive size to get a recommendation.'; }
    const largest = Math.max(...files.map(f => f.size));
    const ratio = limit ? limit / largest : 0;
    if (ratio >= 1) return 'All selected files fit the limit already.';
    const level = limit ? (ratio < .25 ? 'Smallest size' : ratio < .6 ? 'Balanced' : 'High quality') :
      largest > 15000000 ? 'Smallest size' : largest > 2000000 ? 'Balanced' : 'High quality';
    return 'Suggested: ' + level + (limit ? ' to save at least ' + Math.ceil((1-ratio)*100) + '% on the largest file.' : ' based on file size.') +
      (files.length > 1 ? ' Limits apply per file. Originals are included if no smaller copy is needed.' : '') +
      (files.some(f=>kind(f)==='image') ? ' Large images may be resized. PNG keeps transparency.' : '');
  }
  function openCompressor() {
    if (location.hash === '#compress') switchMode('compress');
  }
  window.addEventListener('DOMContentLoaded',openCompressor);
  window.addEventListener('hashchange',openCompressor);
  function tell(text, problem = false) {
    el('status').textContent = text;
    el('status').classList.toggle('problem', problem);
  }
  function resetResult() {
    job.reset();
    output = null;
    el('list').replaceChildren();
    el('progress').hidden = true;
    el('advice').textContent = advice();
    el('result').hidden = true;
    tell(file ? 'Ready to compress.' : 'Choose a file to begin.');
  }
  const target = sizeTargets.picker('cmp-limit', resetResult);
  let initialTarget = new URLSearchParams(location.search).get('target');
  function select(items) {
    if (busy) return;
    files = Array.from(items || []);
    const error = files.some(f=>!/\.(pdf|pptx|docx|png|jpe?g|webp)$/i.test(f.name))
      ? 'Use PPTX, DOCX, PDF, JPG, PNG or WebP files.'
      : files.some(f=>!f.size) ? 'Remove empty files first.'
      : files.length > 50 || files.reduce((n,f)=>n+f.size,0)>100000000 ? 'Choose up to 50 files totaling 100 MB.' : '';
    if (error) files = [];
    file = files[0];
    target.set(file ? kind(file) : null);
    if (file && initialTarget) { target.choose(initialTarget); initialTarget = null; }
    el('file').value = '';
    el('name').textContent = files.length > 1 ? files.length+' files' : file?.name || 'Drop files here';
    el('info').textContent = file ? formatBytes(files.reduce((n,f)=>n+f.size,0)) +
      (files.length>1 ? ' · '+files.map(f=>f.name).join(', ') : '') : 'PPTX, Word, PDF or images · 100 MB total';
    el('select').textContent = file ? 'Change selection' : 'Choose files';
    el('clear').hidden = !file;
    el('run').disabled = !file;
    el('run').textContent = files.length>1 ? 'Compress all' : 'Compress file';
    el('download').textContent = files.length>1 ? 'Download ZIP' : 'Download compressed file';
    resetResult();
    if (error) tell(error,true);
  }
  el('clear').onclick = () => select([]);
  el('zone').onclick = () => el('file').click();
  el('file').onchange = e => select(e.target.files);
  el('options').onchange = resetResult;
  el('zone').ondragover = e => { e.preventDefault(); el('zone').classList.add('dragging'); };
  el('zone').ondragleave = () => el('zone').classList.remove('dragging');
  el('zone').ondrop = e => {
    e.preventDefault();
    el('zone').classList.remove('dragging');
    if (busy) return;
    select(e.dataTransfer.files);
  };

  async function shrink(image, type, profile) {
    const scale = Math.min(1, profile.edge / Math.max(image.width, image.height));
    if (image.width * image.height > maxPixels) return null;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, type, profile.quality));
    if (!blob || blob.type !== type) return null;
    return {bytes:new Uint8Array(await blob.arrayBuffer()), width:canvas.width, height:canvas.height};
  }

  async function office(src, ext, profile) {
    const ppt = ext === 'pptx';
    const archive = await JSZip.loadAsync(src);
    const entries = Object.values(archive.files);
    if (!archive.file('[Content_Types].xml') || !archive.file(ppt ? 'ppt/presentation.xml' : 'word/document.xml'))
      throw Error('This is not a valid ' + ext.toUpperCase() + ' document.');
    if (entries.some(e => /^_xmlsignatures\//i.test(e.name))) throw Error('Signed Office files are unsupported.');
    if (entries.length > 12000 || entries.reduce((n,e) => n + (e._data?.uncompressedSize || 0),0) > 400000000)
      throw Error('This document is too large to unpack in the browser.');
    const images = entries.filter(e => /^(ppt|word)\/media\/[^/]+\.(jpe?g|png)$/i.test(e.name));
    let count = 0;
    for (const [i, entry] of images.entries()) {
      await job.step();
      tell('Checking image ' + (i+1) + ' of ' + images.length + '…');
      const bytes = await entry.async('uint8array');
      if (bytes.length < 4096) continue;
      const png = /\.png$/i.test(entry.name);
      if (png && new TextDecoder('latin1').decode(bytes.subarray(0,1024)).includes('acTL')) continue;
      const type = png ? 'image/png' : 'image/jpeg';
      let bitmap;
      try {
        bitmap = await createImageBitmap(new Blob([bytes], {type}));
        const out = await shrink(bitmap,type,profile);
        if (out && out.bytes.length < bytes.length) {
          archive.file(entry.name,out.bytes,{binary:true,createFolders:false});
          count++;
        }
      } catch { /* Retain media the browser cannot decode. */ }
      finally { bitmap?.close(); }
    }
    tell('Repacking document…');
    const blob = await archive.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6},
      mimeType:'application/vnd.openxmlformats-officedocument.'+(ppt?'presentationml.presentation':'wordprocessingml.document')});
    return {blob,count};
  }

  async function pdf(src,profile) {
    const {PDFDocument,PDFName,PDFRawStream,decodePDFRawStream}=PDFLib;
    const pdf = await PDFDocument.load(await src.arrayBuffer(), {updateMetadata:false});
    const ctx=pdf.context, name=PDFName.of;
    const objects=ctx.enumerateIndirectObjects();
    if(objects.some(([,v])=>v?.get?.(name('Type'))?.toString()==='/Sig' || v?.has?.(name('ByteRange'))))
      throw Error('Signed PDFs are unsupported.');
    const images=objects.filter(([,v])=>v instanceof PDFRawStream && v.dict.get(name('Subtype'))?.toString()==='/Image');
    let count=0;
    for(const [i,[ref,stream]] of images.entries()){
      tell('Checking PDF image '+(i+1)+' of '+images.length+'…');
      await job.step();
      const d=stream.dict, read=k=>d.lookup(name(k))?.toString();
      const w=Number(read('Width')),h=Number(read('Height'));
      const color=d.lookup(name('ColorSpace'));
      const icc=color instanceof PDFLib.PDFArray && String(color.get(0))==='/ICCBased'
        ? color.lookup(1)?.dict : null;
      const rgbProfile=String(icc?.lookup(name('N')))==='3' && String(icc?.lookup(name('Alternate')) || '/DeviceRGB')==='/DeviceRGB';
      if(!(w>0 && h>0 && w*h<=maxPixels) || read('BitsPerComponent')!=='8')continue;
      if(String(color)!=='/DeviceRGB' && !rgbProfile)continue;
      if(['Mask','SMask','Decode','DecodeParms','ImageMask','Alternates'].some(k=>d.has(name(k))))continue;
      const filter=read('Filter'), data=stream.getContents();
      let bitmap;
      try {
        if(filter==='/DCTDecode'){
          bitmap=await createImageBitmap(new Blob([data],{type:'image/jpeg'}),{imageOrientation:'none',colorSpaceConversion:'none'});
        } else if(!filter || filter==='/FlateDecode'){
          const rgb=filter?decodePDFRawStream(stream).getBytes():data;
          if(rgb.length!==w*h*3)continue;
          const rgba=new Uint8ClampedArray(w*h*4);
          for(let a=0,b=0;a<rgb.length;){rgba[b++]=rgb[a++];rgba[b++]=rgb[a++];rgba[b++]=rgb[a++];rgba[b++]=255;}
          bitmap=await createImageBitmap(new ImageData(rgba,w,h));
        } else continue;
        if(bitmap.width!==w || bitmap.height!==h)continue;
        const out=await shrink(bitmap,'image/jpeg',profile);
        if(!out || out.bytes.length>=data.length)continue;
        const dict=d.clone(ctx);
        for(const [key,value] of Object.entries({Width:out.width,Height:out.height,Filter:'DCTDecode',Length:out.bytes.length}))
          dict.set(name(key),ctx.obj(value));
        ctx.assign(ref,PDFRawStream.of(dict,out.bytes));
        count++;
      } catch { /* Leave unsupported image streams intact. */ }
      finally { bitmap?.close(); }
    }
    tell('Saving PDF…');
    const bytes=await pdf.save({useObjectStreams:true,addDefaultPage:false});
    return {blob:new Blob([bytes],{type:'application/pdf'}),count};
  }


  async function compressOne(src, profile, limit) {
    const ext = kind(src);
    if (limit && src.size <= limit) return {blob:src,count:0};
    let bitmap;
    try {
      if (ext==='image') {
        bitmap = await createImageBitmap(src);
        if (bitmap.width*bitmap.height>maxPixels) throw Error('Image exceeds 32 megapixels.');
      }
      const result = await sizeTargets.fit(limit,async amount => {
        const settings = {
          edge:Math.round(profile.edge*(1-amount)+360*amount),
          quality:profile.quality*(1-amount)+.22*amount
        };
        if (bitmap) {
          const type = /\.png$/i.test(src.name) ? 'image/png' : /\.webp$/i.test(src.name) ? 'image/webp' : 'image/jpeg';
          const out = await shrink(bitmap,type,settings);
          if (!out) throw Error('Cannot encode image.');
          return {blob:new Blob([out.bytes],{type}),count:1};
        }
        return ext==='pdf' ? pdf(src,settings) : office(src,ext,settings);
      },3);
      return result.blob.size < src.size ? result : {blob:src,count:0};
    } finally { bitmap?.close(); }
  }

  el('run').onclick = async () => {
    if (!file || busy) return;
    let limit;
    try { limit = target.read(); } catch (e) { return tell(e.message,true); }
    if (limit && files.every(f=>f.size<=limit)) return tell('Already within target. Keep the original for full quality.');
    if(!job.begin(()=>el('run').click()))return;
    busy=true;
    resetResult();
    const controls=[el('limit'),el('zone'),el('run'),el('clear'),...el('options').querySelectorAll('input')];
    controls.forEach(c=>c.disabled=true);
    const profile=profiles[el('options').querySelector(':checked').value];
    const batch=files.length>1, archive=batch ? new JSZip() : null;
    const meter=el('progress');
    meter.hidden=false;
    meter.max=files.length+1;
    meter.value=0;
    try {
      let missed=0, errors=0, before=0, after=0;
      for (const [i,src] of files.entries()) {
        tell('Processing '+(i+1)+' of '+files.length+'…');
        await job.step(i/files.length);
        const row=document.createElement('p');
        if (batch) el('list').append(row);
        try {
          const {blob}=await compressOne(src,profile,limit);
          await job.step((i+1)/files.length);
          const over=limit && blob.size>limit;
          if (over) missed++;
          before+=src.size;
          after+=blob.size;
          row.textContent=src.name+' · '+formatBytes(src.size)+' → '+formatBytes(blob.size)+
            (blob===src?' · original':' · '+Math.round(100*(1-blob.size/src.size))+'% saved')+(over?' · over target':'');
          if (batch) archive.file((i+1)+'-'+src.name.replace(/[\\/]/g,'_'),blob);
          else if (src===blob) return tell(limit?'Target missed. No smaller copy found.':'No smaller copy at this level. Keep the original.',!!limit);
          else output=blob;
        } catch (err) {
          if (!batch || err.name==='AbortError') throw err;
          errors++;
          row.textContent=src.name+' · unable to process, omitted from ZIP';
        }
        meter.value=i+1;
      }
      if (!before) return tell('No readable files.',true);
      if (batch) {
        tell('Preparing ZIP…');
        output=await archive.generateAsync({type:'blob'},m=>meter.value=files.length+m.percent/100);
      }
      await job.step(1);
      meter.value=meter.max;
      el('before').textContent=formatBytes(before);
      el('after').textContent=formatBytes(after);
      el('result').hidden=false;
      el('after').animate?.([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],400);
      const note=!limit?'':missed?'Target missed. '+missed+' over limit. ':'Target met. ';
      tell(note+(100*(1-after/before)).toFixed(1)+'% saved'+(batch?' before ZIP packaging.':'')+
        (errors?' '+errors+' skipped.':''),!!(missed||errors));
    } catch(e) {
      output=null;
      if(e.name==='AbortError')return tell('Compression cancelled.');
      tell(/^(Signed |This document is too large|This is not a valid|Image exceeds)/.test(e.message)?e.message:
        'Unable to compress. Check the file format and encryption.',true);
    } finally {
      job.finish(!output);
      busy=false;
      meter.hidden=true;
      controls.forEach(c=>c.disabled=false);
    }
  };
  el('download').onclick = () => {
    if (output && file) triggerDownload(output,files.length>1?'compressed.zip':file.name.replace(/\.[^.]+$/, '-compressed.'+file.name.split('.').pop().toLowerCase()));
  };
})();
