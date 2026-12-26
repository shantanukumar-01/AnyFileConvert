// Read only embedded media and drawing XML. Never load remote slide relationships.
async function slidesToPDF(file,status) {
  const zip=await JSZip.loadAsync(file);
  const entries=Object.values(zip.files);
  if(entries.length>12000||entries.reduce((n,e)=>n+(e._data?.uncompressedSize||0),0)>250000000)
    throw Error('Presentation too large.');
  const all=(node,name)=>Array.from(node?.getElementsByTagNameNS('*',name)||[]);
  const first=(node,name)=>all(node,name)[0];
  const attr=(node,name)=>node?.getAttribute(name);
  const xml=async path=>{
    const entry=zip.file(path);
    if(!entry)return null;
    const doc=new DOMParser().parseFromString(await entry.async('string'),'application/xml');
    if(first(doc,'parsererror'))throw Error('Invalid slide XML.');
    return doc;
  };
  async function links(path){
    const dir=path.slice(0,path.lastIndexOf('/')+1);
    const doc=await xml(dir+'_rels/'+path.slice(dir.length)+'.rels');
    const rel=new Map();
    for(const item of all(doc,'Relationship')){
      if(attr(item,'TargetMode')==='External')continue;
      const url=new URL(attr(item,'Target'),'https://internal.invalid/'+dir);
      if(url.origin==='https://internal.invalid')rel.set(attr(item,'Id'),decodeURIComponent(url.pathname.slice(1)));
    }
    return rel;
  }
  const pres=await xml('ppt/presentation.xml'),rel=await links('ppt/presentation.xml');
  const paths=all(pres,'sldId').map(node=>rel.get(attr(node,'r:id')));
  if(!paths.length||paths.length>150)throw Error('Choose a PPTX with 1–150 slides.');
  const dims=first(pres,'sldSz');
  const width=Number(attr(dims,'cx'))||12192000,height=Number(attr(dims,'cy'))||6858000;
  const scale=1600/Math.max(width,height);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  const W=canvas.width,H=canvas.height;
  const direction=W>=H?'landscape':'portrait', size=[width/12700,height/12700];
  const pdf=new jspdf.jsPDF({unit:'pt',format:size,orientation:direction});
  const color=(node,fallback)=>{
    const value=attr(first(node,'srgbClr'),'val');
    return /^[a-f0-9]{6}$/i.test(value)?'#'+value:fallback;
  };
  function textBox(shape,x,y,w,h,title){
    let cursor=y+5;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(const p of all(shape,'p')){
      const props=first(p,'rPr')||first(p,'defRPr');
      const font=Math.max(8,(Number(attr(props,'sz'))/100||(title?32:18))*12700*scale);
      ctx.font=(attr(props,'b')==='1'||title?'bold ':'')+font+'px sans-serif';
      ctx.fillStyle=color(props,'#161c27');
      ctx.textBaseline='top';
      const align=attr(first(p,'pPr'),'algn');
      ctx.textAlign=align==='ctr'?'center':align==='r'?'right':'left';
      const left=align==='ctr'?x+w/2:align==='r'?x+w-5:x+5;
      const text=all(p,'t').map(t=>t.textContent).join('');
      let line='';
      for(const word of text.split(/\s+/)){
        if(line&&ctx.measureText(line+' '+word).width>w-10){
          ctx.fillText(line,left,cursor,w-10);cursor+=font*1.18;line='';
        }
        line+=(line?' ':'')+word;
      }
      ctx.fillText(line,left,cursor,w-10);cursor+=font*1.28;
    }
    ctx.restore();
  }
  for(const [i,path] of paths.entries()){
    if(!path)throw Error('Missing slide relationship.');
    const doc=await xml(path),media=await links(path);
    const tree=first(doc,'spTree');
    if(!tree)throw Error('Missing slide content.');
    status('Rendering slide '+(i+1)+' of '+paths.length,100*i/paths.length);
    ctx.fillStyle=color(first(doc,'bg'),'white');ctx.fillRect(0,0,W,H);
    let row=0;
    for(const shape of all(tree,'*').filter(n=>['sp','pic','graphicFrame'].includes(n.localName))){
      const xf=first(shape,'xfrm'),off=first(xf,'off'),ext=first(xf,'ext');
      const title=/title/i.test(attr(first(shape,'ph'),'type'));
      const x=off?attr(off,'x')*scale:W*.06, y=off?attr(off,'y')*scale:title?H*.04:H*(.24+.25*row++);
      const w=ext?attr(ext,'cx')*scale:W*.88,h=ext?attr(ext,'cy')*scale:title?H*.18:H*.7;
      if(!(w>0&&h>0))continue;
      const link=media.get(attr(first(shape,'blip'),'r:embed'));
      if(link&&zip.file(link)){
        let image;
        try{
          image=await createImageBitmap(await zip.file(link).async('blob'));
          ctx.drawImage(image,x,y,w,h);
        }catch{ /* Non-raster artwork is not supported. */ }
        finally{image?.close();}
      }else{
        const fill=color(first(first(shape,'spPr'),'solidFill'),null);
        if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}
        textBox(shape,x,y,w,h,title);
      }
    }
    if(i)pdf.addPage(size,direction);
    pdf.addImage(canvas.toDataURL('image/jpeg',.91),'JPEG',0,0,...size);
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  return pdf.output('blob');
}
