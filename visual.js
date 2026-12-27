window.visualEditor=(()=>{
  const $=id=>document.getElementById(id);
  let cleanup;
  function dispose(){cleanup?.();cleanup=null;}
  function setup(html){
    const root=$('tool-results');
    root.innerHTML='<div class="visual">'+html+'<p id="visual-note" role="status"></p><div id="visual-out"></div></div>';
    return $('sheet');
  }
  function point(c,e){
    const r=c.getBoundingClientRect();
    return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))];
  }
  function exportButton(fn){
    $('save-edit').onclick=async e=>{
      const b=e.currentTarget;
      b.disabled=true;
      const note=$('visual-note');
      note.textContent='Preparing download…';
      try{const [blob,name]=await fn();if(b.isConnected){triggerDownload(blob,name);note.textContent='Saved · '+formatBytes(blob.size);}}
      catch(err){note.textContent=err.message;}
      finally{b.disabled=false;}
    };
  }
  function detect(source){
    const k=Math.min(1,500/Math.max(source.width,source.height));
    const c=document.createElement('canvas');
    const w=c.width=Math.max(2,Math.round(source.width*k)),h=c.height=Math.max(2,Math.round(source.height*k));
    const g=c.getContext('2d');g.drawImage(source,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data;
    const light=(x,y)=>{const p=4*(x+w*y);return (d[p]+2*d[p+1]+d[p+2])/4;};
    const threshold=Math.max(115,Math.min(...[light(0,0),light(w-1,0),light(w-1,h-1),light(0,h-1)])+38);
    const corners=[[0,0],[1,0],[1,1],[0,1]],best=[Infinity,Infinity,Infinity,Infinity],out=[];
    let n=0;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      if(light(x,y)<threshold||light(x+1,y)<threshold||light(x,y+1)<threshold)continue;
      n++;
      corners.forEach(([cx,cy],i)=>{
        const score=Math.abs(x/w-cx)+Math.abs(y/h-cy);
        if(score<best[i]){best[i]=score;out[i]=[x/w,y/h];}
      });
    }
    return n>w*h*.12&&best.every(x=>x<.8)?out:corners;
  }
  // Unit square to a quadrilateral, with bilinear sampling at source coordinates.
  function flatten(source,corners){
    const W=source.width,H=source.height;
    const p=corners.map(([x,y])=>[x*(W-1),y*(H-1)]);
    const dist=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);
    const c=document.createElement('canvas');
    const w=c.width=Math.round(Math.max(dist(0,1),dist(2,3))),h=c.height=Math.round(Math.max(dist(1,2),dist(3,0)));
    if(w<12||h<12||w*h>20000000)throw Error('Adjust the corner handles or use a smaller photo.');
    for(let i=0;i<4;i++){
      const a=p[i],b=p[(i+1)%4],d=p[(i+2)%4];
      if((b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0])<=0)throw Error('Keep the corners in clockwise order.');
    }
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p;
    const ax=x1-x2,bx=x3-x2,cx=x0-x1+x2-x3,ay=y1-y2,by=y3-y2,cy=y0-y1+y2-y3;
    const den=ax*by-bx*ay,a=(cx*by-bx*cy)/den,b=(ax*cy-cx*ay)/den;
    const src=source.getContext('2d').getImageData(0,0,W,H).data,ctx=c.getContext('2d'),dst=ctx.createImageData(w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=i/(w-1),v=j/(h-1),z=1+a*u+b*v;
      const x=Math.min(W-1,Math.max(0,((x1*(1+a)-x0)*u+(x3*(1+b)-x0)*v+x0)/z));
      const y=Math.min(H-1,Math.max(0,((y1*(1+a)-y0)*u+(y3*(1+b)-y0)*v+y0)/z));
      const l=Math.min(W-2,Math.floor(x)),t=Math.min(H-2,Math.floor(y)),dx=x-l,dy=y-t;
      const at=4*(j*w+i);
      for(let ch=0;ch<3;ch++){
        const r=4*(t*W+l)+ch,s=r+W*4;
        dst.data[at+ch]=(1-dy)*((1-dx)*src[r]+dx*src[r+4])+dy*((1-dx)*src[s]+dx*src[s+4]);
      }
      dst.data[at+3]=255;
    }
    ctx.putImageData(dst,0,0);return c;
  }
  function scan(source){
    const c=setup('<p>Drag the blue corners to the page edges. A darker table helps automatic detection.</p><canvas id="sheet" aria-label="Crop corners"></canvas><div class="actions"><button id="detect">Auto crop</button><button id="full">Full photo</button><button id="preview-scan">Preview</button></div><label>Output<select id="scan-type"><option>PDF</option><option>JPG</option></select></label><button class="primary" id="save-edit">Download scan</button>');
    const k=Math.min(1,1080/Math.max(source.width,source.height));
    const w=c.width=Math.round(source.width*k),h=c.height=Math.round(source.height*k),ctx=c.getContext('2d');
    let pts=detect(source),idx=-1;
    function draw(){
      $('visual-out').replaceChildren();
      ctx.drawImage(source,0,0,w,h);ctx.beginPath();
      for(const [x,y] of pts)ctx.lineTo(x*w,y*h);
      ctx.closePath();ctx.strokeStyle='#0094ff';ctx.lineWidth=w/150;ctx.stroke();
      ctx.fillStyle='#1286ef';ctx.strokeStyle='#fff';
      for(const [x,y] of pts){ctx.beginPath();ctx.arc(x*w,y*h,w*.023,0,Math.PI*2);ctx.fill();ctx.stroke();}
    }
    c.onpointerdown=e=>{
      const [x,y]=point(c,e);
      const distances=pts.map(([a,b])=>Math.hypot(a-x,b-y));
      idx=distances.indexOf(Math.min(...distances));c.setPointerCapture(e.pointerId);
    };
    c.onpointermove=e=>{if(idx>=0){pts[idx]=point(c,e);draw();}};
    c.onpointerup=c.onpointercancel=()=>idx=-1;
    $('detect').onclick=()=>{pts=detect(source);draw();};
    $('full').onclick=()=>{pts=[[0,0],[1,0],[1,1],[0,1]];draw();};
    $('preview-scan').onclick=()=>{
      try{$('visual-out').replaceChildren(flatten(source,pts));$('visual-note').textContent='Corrected preview';}
      catch(e){$('visual-note').textContent=e.message;}
    };
    exportButton(async()=>{
      const out=flatten(source,pts);
      return $('scan-type').value==='PDF'?[await canvasToSinglePdfBlob(out,200,.94),'scan.pdf']:
        [await new Promise(r=>out.toBlob(r,'image/jpeg',.94)),'scan.jpg'];
    });
    draw();
  }
  async function pdf(file){
    const doc=await PDFLib.PDFDocument.load(await file.arrayBuffer(),{updateMetadata:false});
    if(doc.context.enumerateIndirectObjects().some(([,obj])=>obj?.has?.(PDFLib.PDFName.of('ByteRange'))))throw Error('Signed PDFs cannot be edited.');
    const reader=await openPdfDocument(file);
    cleanup=()=>reader.destroy();
    const c=setup('<div class="actions"><button id="prev-page">Previous</button><strong id="page-num"></strong><button id="next-page">Next</button></div><label>Mark<select id="mark"><option>Text</option><option>Highlight</option><option>Signature</option><option>Watermark</option></select></label><input id="caption" aria-label="Annotation text" placeholder="Type text before placing it" maxlength="160"><label>Size<input id="mark-size" type="range" min="12" max="64" value="24"></label><p>Tap to place text. Drag to highlight or draw a signature. Watermarks are centered on this page. Signatures are visual marks only.</p><canvas id="sheet" aria-label="PDF preview and drawing area"></canvas><div class="actions"><button id="remove-mark">Undo mark</button><button id="save-edit" class="primary">Download edited PDF</button></div>');
    let page=1,loading=false,stroke,base;
    const marks=[];
    function draw(layer,num){
      const ctx=layer.getContext('2d'),w=layer.width,h=layer.height;
      for(const item of marks.filter(m=>m.page===num)){
        const [[u,v]]=item.points,[r,s]=item.points.at(-1);
        ctx.save();ctx.fillStyle='#102547';
        ctx.font='600 '+item.size*w/800+'px sans-serif';
        if(item.type==='Text')ctx.fillText(item.text,u*w,v*h);
        if(item.type==='Highlight'){ctx.fillStyle='#ffdc0066';ctx.fillRect(u*w,v*h,(r-u)*w,(s-v)*h);}
        if(item.type==='Watermark'){
          ctx.translate(w/2,h/2);ctx.rotate(-.5);ctx.globalAlpha=.28;ctx.textAlign='center';
          ctx.fillText(item.text,0,0,w*.9);
        }
        if(item.type==='Signature'){
          ctx.strokeStyle='#103879';ctx.lineWidth=w*.003;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();
          for(const [x,y] of item.points)ctx.lineTo(x*w,y*h);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    function paint(){if(base){c.getContext('2d').drawImage(base,0,0);draw(c,page);}}
    async function render(n){
      if(loading)return;
      loading=true;
      try{
        const pdfPage=await reader.getPage(n),view=pdfPage.getViewport({scale:1});
        const viewport=pdfPage.getViewport({scale:1800/Math.max(view.width,view.height)});
        const temp=document.createElement('canvas');
        temp.width=Math.round(viewport.width);temp.height=Math.round(viewport.height);
        await pdfPage.render({canvasContext:temp.getContext('2d'),viewport}).promise;
        page=n;base=temp;c.width=temp.width;c.height=temp.height;
        $('page-num').textContent=n+' / '+reader.numPages;
        $('prev-page').disabled=n===1;$('next-page').disabled=n===reader.numPages;
        paint();
      }finally{loading=false;}
    }
    $('prev-page').onclick=()=>render(page-1);
    $('next-page').onclick=()=>render(page+1);
    $('mark').onchange=()=>$('caption').hidden=['Highlight','Signature'].includes($('mark').value);
    c.onpointerdown=e=>{
      if(loading)return;
      const type=$('mark').value,text=$('caption').value.trim();
      if(['Text','Watermark'].includes(type)&&!text){$('caption').focus();$('visual-note').textContent='Type your text first.';return;}
      c.setPointerCapture(e.pointerId);
      stroke={type,text,page,size:Number($('mark-size').value),points:[point(c,e)]};marks.push(stroke);paint();
    };
    c.onpointermove=e=>{if(stroke&&['Highlight','Signature'].includes(stroke.type)){stroke.points.push(point(c,e));paint();}};
    c.onpointerup=c.onpointercancel=()=>stroke=null;
    $('remove-mark').onclick=()=>{const i=marks.map(m=>m.page).lastIndexOf(page);if(i>=0)marks.splice(i,1);paint();};
    exportButton(async()=>{
      if(!marks.length)throw Error('Add a mark to a page first.');
      const out=await PDFLib.PDFDocument.load(await file.arrayBuffer());
      for(const num of new Set(marks.map(m=>m.page))){
        const target=out.getPage(num-1),box=target.getCropBox();
        const rotation=(target.getRotation().angle%360+360)%360;
        const layer=document.createElement('canvas');
        const w=rotation%180?box.height:box.width,h=rotation%180?box.width:box.height;
        const ratio=2400/Math.max(w,h);layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio);
        draw(layer,num);
        const png=await out.embedPng(layer.toDataURL());
        target.drawImage(png,{x:box.x+([90,180].includes(rotation)?box.width:0),y:box.y+([180,270].includes(rotation)?box.height:0),width:w,height:h,rotate:PDFLib.degrees(rotation)});
      }
      return [new Blob([await out.save()],{type:'application/pdf'}),'edited.pdf'];
    });
    await render(1);
  }
  return {scan,pdf,dispose};
})();
