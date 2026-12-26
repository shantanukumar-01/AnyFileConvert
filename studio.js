(() => {
  const $=id=>document.getElementById(id);
  function read(key){try{return JSON.parse(localStorage.getItem('afc-'+key));}catch{return null;}}
  function save(key,value){try{localStorage.setItem('afc-'+key,JSON.stringify(value));}catch{}}
  function theme(day){
    document.documentElement.classList.toggle('day',day);
    $('theme').textContent=day?'Dark mode':'Light mode';
    save('day',day);
  }
  theme(read('day')===true);
  $('theme').onclick=()=>theme(!document.documentElement.classList.contains('day'));

  let recent=read('recent');
  if(!Array.isArray(recent))recent=[];
  function showHistory(){
    $('activity').replaceChildren();
    for(const entry of recent){
      const li=document.createElement('li');
      li.textContent=entry;
      $('activity').append(li);
    }
    $('clear-history').disabled=!recent.length;
    if(!recent.length)$('activity').textContent='No recent downloads.';
  }
  window.logExport=(name,size)=>{
    const ext=String(name).match(/\.([a-z0-9]{1,6})$/i)?.[1].toUpperCase()||'FILE';
    recent=[ext+' · '+formatBytes(size)+' · '+new Date().toLocaleString(),...recent].slice(0,15);
    save('recent',recent);
    showHistory();
  };
  $('clear-history').onclick=()=>{recent=[];save('recent',[]);showHistory();};
  showHistory();

  // Keep small edit snapshots only for the current image. Coalesce dragging.
  const keys=['targetW','targetH','dpi','fitMode','zoom','offsetX','offsetY','bgColor','format','quality','activePreset','showGuide'];
  let source,edits=[],position=-1,restoring=false,dragging=false;
  const update=()=>{
    $('undo').disabled=position<=0;
    $('redo').disabled=position>=edits.length-1;
  };
  window.trackEdits=()=>{
    if(restoring||!pixelState.sourceImage)return;
    if(source!==pixelState.sourceImage){
      source=pixelState.sourceImage;edits=[];position=-1;
      $('edit-bar').hidden=false;
    }
    const state=Object.fromEntries(keys.map(k=>[k,pixelState[k]]));
    if(dragging&&position>=0)return;
    if(keys.every(k=>edits[position]?.[k]===state[k]))return;
    edits.splice(position+1);
    edits.push(state);
    if(edits.length>40)edits.shift();
    position=edits.length-1;
    update();
  };
  $('mode-pixel').addEventListener('pointerdown',e=>{
    dragging=e.target.matches('input[type=range],#preview-canvas');
  },true);
  for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{
    if(dragging){dragging=false;trackEdits();}
  });
  function restore(step){
    if(!edits[position+step])return;
    restoring=true;
    try {
      position+=step;
      Object.assign(pixelState,edits[position]);
      const s=pixelState,p=s.activePreset;
      $('badge-active-preset').textContent=p?.name||'';
      $('badge-active-preset').classList.toggle('hidden',!p);
      $('passport-sheet-panel').classList.toggle('hidden',!p?.isPassport);
      togglePassportGuide(s.showGuide);
      if(p?.isPassport)refreshSheet();
      for(const b of document.querySelectorAll('.dpi-btn')){
        const active=Number(b.dataset.dpiBtn)===s.dpi;
        b.className=active?'dpi-btn px-2.5 py-1 rounded-lg text-[11px] font-mono border border-cyanNeon/50 bg-cyanNeon/15 text-cyanNeon':'dpi-btn px-2.5 py-1 rounded-lg text-[11px] font-mono border border-white/10 bg-white/5 text-slate-400';
      }
      $('slider-quality').value=Math.round(s.quality*100);
      handleQualityChange($('slider-quality').value);
      syncAllPixelControls();renderPresets(s.activeCategory);
      setBgColor(s.bgColor);setFitMode(s.fitMode);setOutputFormat(s.format);
      update();
    } finally {restoring=false;}
  }
  $('undo').onclick=()=>restore(-1);
  $('redo').onclick=()=>restore(1);
  $('divider').oninput=()=>$('split-view').style.setProperty('--split',$('divider').value+'%');
  $('compare-toggle').onclick=()=>{
    const panel=$('compare-panel');
    panel.hidden=!panel.hidden;
    $('compare-toggle').setAttribute('aria-expanded',String(!panel.hidden));
    if(!panel.hidden)scheduleSizeEstimate();
  };
  let version=0;
  window.liveEstimate=()=>{
    if(!pixelState.sourceImage)return;
    const id=++version;
    clearTimeout(pixelState.estimateTimer);
    $('estimate-label').textContent='Est. file size';
    $('hud-out-size').textContent='Calculating…';
    $('hud-size-delta').textContent='';
    $('compare-note').textContent='Preparing preview…';
    $('split-view').hidden=true;
    pixelState.estimateTimer=setTimeout(async()=>{
      try {
        const limit=sizeTargets.image.read(false);
        const blob=await generateFullResolutionOutputBlob(limit);
        if(id!==version)return;
        pixelState.lastEstimatedBlob=blob;
        $('hud-out-size').textContent=formatBytes(blob.size);
        const pct=100*(1-blob.size/pixelState.sourceSizeBytes);
        const delta=$('hud-size-delta');
        delta.textContent=Number.isFinite(pct)?Math.abs(pct).toFixed(1)+(pct>=0?'% smaller':'% larger'):'';
        delta.className='font-mono text-[11px] '+(pct>=0?'text-emerald-400':'text-amber-400');
        if($('compare-panel').hidden)return;
        const pdf=pixelState.format==='application/pdf';
        const image=pdf?$('preview-canvas'):await createImageBitmap(blob);
        try{
          if(id!==version)return;
          const w=$('preview-canvas').width,h=$('preview-canvas').height;
          for(const [canvas,pic] of [[$('before-view'),source],[$('after-view'),image]]){
            canvas.width=w;canvas.height=h;
            const k=Math.min(w/pic.width,h/pic.height);
            canvas.getContext('2d').drawImage(pic,(w-pic.width*k)/2,(h-pic.height*k)/2,pic.width*k,pic.height*k);
          }
          $('split-view').hidden=false;
          $('compare-note').textContent=(pdf?'Layout preview · ':'')+formatBytes(pixelState.sourceSizeBytes)+' → '+formatBytes(blob.size)+' · '+delta.textContent;
        }finally{image.close?.();}
      }catch(e){
        if(id!==version)return;
        $('hud-out-size').textContent='Check settings';
        $('hud-size-delta').textContent=$('compare-note').textContent=e.message;
      }
    },350);
  };

  const links=[
    ['compress-ppt-to-5mb','Compress PPT to 5 MB'],['compress-pdf-to-200kb','Compress PDF to 200 KB'],
    ['resize-photo-to-50kb','Resize photo to 50 KB'],['jpg-to-pdf','JPG to PDF'],
    ['passport-photo-india','Passport photo maker India'],['compress-image-to-20kb','Compress image to 20 KB']
  ];
  for(const [path,label] of links){
    const a=document.createElement('a');
    a.href=path+'.html';a.textContent=label;$('guides').append(a);
  }
  window.addEventListener('DOMContentLoaded',()=>{
    const params=new URLSearchParams(location.search);
    const mode=location.hash.slice(1);
    if(['tools','converter','pixel'].includes(mode))switchMode(mode);
    if(params.get('preset')==='india-passport')applyPreset('india-passport');
    if(mode==='pixel')sizeTargets.image.choose(params.get('target'));
    if(mode==='converter'&&params.get('route')==='jpg')selectQuickRoute('image','pdf','JPG / Image → PDF');
  });
  let install;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;});
  $('install').onclick=async()=>{
    if(!install)return showToast('Install AnyFileConvert','Open the hosted site. Choose Install app in your browser menu, or Share → Add to Home Screen on iOS.','info');
    await install.prompt();install=null;
  };
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
      .then(()=>$('offline').textContent='Ready offline')
      .catch(()=>$('offline').textContent='Offline setup unavailable');
  }
})();
