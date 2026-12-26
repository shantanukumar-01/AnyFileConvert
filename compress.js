/* AnyFileConvert document compressor. All work stays in the browser. */
(() => {
  'use strict';
  const el = id => document.getElementById('cmp-' + id);
  const profiles = {
    light: {edge: 2560, quality: .88},
    balanced: {edge: 1600, quality: .74},
    strong: {edge: 1000, quality: .52}
  };
  const pause = () => new Promise(resolve => setTimeout(resolve, 0));
  const maxPixels = 32000000;
  let file, output, busy = false;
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
    output = null;
    el('result').hidden = true;
    tell(file ? 'Ready to compress.' : 'Choose a file to begin.');
  }
  function select(next) {
    if (busy) return;
    const error = !next ? '' : !/\.(pdf|docx|pptx)$/i.test(next.name)
      ? 'Choose a .pptx, .docx or .pdf file. Save older Office files in the newer format first.'
      : !next.size ? 'The selected file is empty.' : next.size > 100000000 ? 'Choose a file under 100 MB.' : '';
    file = error ? null : next;
    el('file').value = '';
    el('name').textContent = file ? file.name : 'Drop your file here';
    el('info').textContent = file ? formatBytes(file.size) : 'One PowerPoint, Word or PDF file · Up to 100 MB';
    el('select').textContent = file ? 'Change file' : 'Choose file';
    el('clear').hidden = !file;
    el('run').disabled = !file;
    resetResult();
    if (error) tell(error, true);
  }
  el('clear').onclick = () => select(null);
  el('zone').onclick = () => el('file').click();
  el('file').onchange = e => select(e.target.files[0]);
  el('options').onchange = resetResult;
  el('zone').ondragover = e => { e.preventDefault(); el('zone').classList.add('dragging'); };
  el('zone').ondragleave = () => el('zone').classList.remove('dragging');
  el('zone').ondrop = e => {
    e.preventDefault();
    el('zone').classList.remove('dragging');
    if (busy) return;
    if (e.dataTransfer.files.length !== 1) return tell('Drop one document at a time.', true);
    select(e.dataTransfer.files[0]);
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
      await pause();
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

  el('run').onclick = async () => {
    if (!file || busy) return;
    busy=true;
    resetResult();
    const controls=[el('zone'),el('run'),el('clear'),...el('options').querySelectorAll('input')];
    controls.forEach(c=>c.disabled=true);
    const ext=file.name.split('.').pop().toLowerCase();
    const profile=profiles[el('options').querySelector(':checked').value];
    try {
      tell('Reading file…');
      await pause();
      const {blob,count}=await (ext==='pdf'?pdf(file,profile):office(file,ext,profile));
      if (blob.size>=file.size) {
        tell('No smaller copy at this level. Try a stronger setting or keep your original.');
        return;
      }
      const saved=100*(1-blob.size/file.size);
      output=blob;
      el('before').textContent=formatBytes(file.size);
      el('after').textContent=formatBytes(blob.size);
      el('result').hidden=false;
      tell((saved<.1?'<0.1':saved.toFixed(1))+'% smaller · '+(count?count+' image'+(count===1?'':'s')+' optimized':'Document structure compressed'));
    } catch(e) {
      tell(/^(Signed |This document is too large|This is not a valid)/.test(e.message)?e.message:
        'Unable to compress this document. Check that it opens, is not encrypted, and has the correct file extension.',true);
    } finally {
      busy=false;
      controls.forEach(c=>c.disabled=false);
    }
  };
  el('download').onclick = () => {
    if (output && file) triggerDownload(output,file.name.replace(/\.[^.]+$/, '-compressed.'+file.name.split('.').pop().toLowerCase()));
  };
})();
