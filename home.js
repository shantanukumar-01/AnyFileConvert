(()=>{
  const $=id=>document.getElementById(id),keys=Object.keys(catalog);
  const get=(k,f)=>{try{return JSON.parse(localStorage.getItem('afc-'+k))??f;}catch{return f;}};
  const save=(k,v)=>{try{localStorage.setItem('afc-'+k,JSON.stringify(v));}catch{}};
  let favorites=get('stars',[]),recent=get('tools',[]),selection=[],recommended=[],category='All';
  function accent(v){
    document.documentElement.dataset.accent=v;
    $('accent').value=v;save('accent',v);
  }
  accent(get('accent','mint'));
  $('accent').onchange=e=>accent(e.target.value);
  $('lens').innerHTML=$('open-search').innerHTML=icons.search;
  $('upload-icon').innerHTML=icons['cloud-upload'];
  window.recordTool=key=>{
    if(!keys.includes(key))return;
    recent=[key,...recent.filter(x=>x!==key)].slice(0,8);
    save('tools',recent);
  };
  window.visitMode=mode=>{
    if(mode==='home')render();
    else if(mode!=='tools')recordTool(mode);
    window.scrollTo(0,0);
    if(location.protocol!=='file:'&&location.hash!=='#'+mode)history.replaceState(null,'',location.pathname+'#'+mode);
  };
  $('clear-tools').onclick=()=>{recent=[];save('tools',recent);render();};
  function search(arr,value){
    const words=value.toLowerCase().trim().split(/\s+/);
    return arr.filter(id=>{
      const t=catalog[id];
      if(!t)return false;
      const text=[id,t.title,t.group,t.summary,t.body].join(' ').toLowerCase();
      return words.every(w=>text.includes(w));
    });
  }
  function assign(id,files){
    const input=$(id);
    if(input.disabled)return;
    const data=new DataTransfer();
    for(const f of files)data.items.add(f);
    input.files=data.files;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function open(key){
    if(!keys.includes(key))return;
    if($('palette').open)$('palette').close();
    const files=recommended.includes(key)?selection:[];
    const mode=key==='passport'?'pixel':['pixel','converter','compress'].includes(key)?key:'tools';
    if(mode==='tools'&&$('tool-form').disabled)return showToast('Tool busy','Finish or cancel the current process first.','info');
    switchMode(mode);
    if(mode==='tools'){
      $('tool-'+key).click();
      const list=$('tool-menu'),btn=$('tool-'+key);
      list.scrollTop=btn.offsetTop-list.offsetTop;
      list.scrollLeft=btn.offsetLeft-list.offsetLeft;
      if(files.length)assign('tool-files',$('tool-files').multiple?files:files.slice(0,1));
    }else{
      if(key==='passport')applyPreset('india-passport');
      if(files.length){
        if(mode==='pixel')loadPixelImageFile(files[0]);
        if(mode==='converter')enqueueConverterFiles(files);
        if(mode==='compress')assign('cmp-file',files);
      }
    }
    recordTool(key);
    if(files.length)reset();
  }
  function render(){
    const categories=['All','PDF','Images','Media','Utilities','Favorites','Recent'];
    if(selection.length)categories.unshift('Suggested');
    $('categories').replaceChildren();
    for(const label of categories){
      const button=document.createElement('button');
      button.textContent=label;
      button.setAttribute('aria-pressed',String(label===category));
      button.onclick=()=>{category=label;$('finder').value='';render();};
      $('categories').append(button);
    }
    const base=category==='Suggested'?recommended:category==='Favorites'?favorites:category==='Recent'?recent:
      keys.filter(k=>category==='All'||catalog[k].group===category||(category==='PDF'&&k==='compress'));
    const list=search(base,$('finder').value);
    $('library-title').textContent=category==='Suggested'?'Suggested tools':'Explore tools';
    $('cards').replaceChildren();
    for(const key of list){
      const t=catalog[key],el=document.createElement('article');
      el.dataset.group=t.group;
      const active=favorites.includes(key);
      el.innerHTML='<button class="launch" id="go-'+key+'"><span>'+icons[t.icon]+'</span><strong>'+t.title+'</strong><small>'+t.summary+'</small></button><button class="star" aria-label="Favorite '+t.title+'" aria-pressed="'+active+'">'+icons.star+'</button>';
      el.firstChild.onclick=()=>open(key);
      el.lastChild.onclick=()=>{
        favorites=active?favorites.filter(k=>k!==key):[key,...favorites];
        save('stars',favorites);render();$('go-'+key)?.nextSibling.focus();
      };
      $('cards').append(el);
    }
    if(!list.length)$('cards').textContent=category==='Favorites'?'Star a tool to add it here.':category==='Recent'?'Your recent tools will appear here.':'No results. Try another category or search term.';
  }
  $('finder').oninput=()=>{category='All';render();};
  const reset=()=>{
    selection=[];recommended=[];category='All';$('chosen').hidden=true;$('incoming').value='';render();
  };
  $('forget').onclick=reset;
  $('pick').onclick=()=>$('incoming').click();
  async function detect(file){
    const head=new Uint8Array(await file.slice(0,32).arrayBuffer());
    const sig=String.fromCharCode(...head),ext=file.name.toLowerCase().split('.').pop();
    if(sig.startsWith('%PDF-'))return 'pdf';
    if(/ftyp(heic|heix|mif1)/.test(sig)||['heic','heif'].includes(ext))return 'heic';
    if(sig.slice(1,4)==='PNG'||head[0]===255&&head[1]===216||sig.startsWith('GIF')||sig.includes('WEBP')||file.type.startsWith('image/'))return 'image';
    if(file.type.startsWith('video/')||sig.includes('ftyp'))return 'video';
    if(file.type.startsWith('audio/'))return 'audio';
    return ext;
  }
  async function suggest(files){
    if(!files.length)return;
    if(files.length>200)return showToast('Too many files','Select up to 200 files.','error');
    const chosen=Array.from(files);
    const kinds=await Promise.all(chosen.map(detect));
    const routes={pdf:['edit','compress','merge','split','arrange','protect','deck','converter'],image:['pixel','compress','scan','portrait','upscale','clean','passport','ocr','cut','converter'],
      video:['video','gif','soundtrack'],audio:['audio'],heic:['heic'],pptx:['compress','slides'],docx:['compress','converter'],zip:['extract']};
    recommended=(routes[kinds[0]]||['converter']).filter(key=>kinds.every(kind=>(routes[kind]||['converter']).includes(key)));
    if(chosen.length>1)recommended=recommended.filter(k=>['merge','compress','converter'].includes(k));
    recommended.push('zip');
    selection=chosen;category='Suggested';$('finder').value='';
    $('picked-name').textContent=chosen.length===1?chosen[0].name:chosen.length+' files selected';
    $('chosen').hidden=false;
    switchMode('home');
    $('library-heading').scrollIntoView({block:'nearest'});
  }
  $('incoming').onchange=e=>suggest(e.target.files);
  let timer;
  document.addEventListener('dragover',e=>{
    if(!e.dataTransfer.types.includes('Files'))return;
    e.preventDefault();document.body.classList.add('dropping');
    clearTimeout(timer);timer=setTimeout(()=>document.body.classList.remove('dropping'),300);
  });
  document.addEventListener('drop',e=>{
    document.body.classList.remove('dropping');
    if(e.target.closest('#pixel-dropzone,#converter-dropzone,#cmp-zone'))return;
    e.preventDefault();suggest(e.dataTransfer.files);
  });
  function matches(){
    $('matches').replaceChildren();
    for(const key of search(keys,$('command').value)){
      const b=document.createElement('button');
      b.innerHTML=icons[catalog[key].icon]+catalog[key].title;
      b.onclick=()=>open(key);$('matches').append(b);
    }
    if(!$('matches').children.length)$('matches').textContent='No matching tools';
  }
  function palette(){
    $('command').value='';matches();$('palette').showModal();$('command').focus();
  }
  $('open-search').onclick=palette;$('dismiss').onclick=()=>$('palette').close();
  $('command').oninput=matches;
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette();return;}
    if($('palette').open){
      if(e.key==='Enter'&&e.target===$('command'))$('matches').firstElementChild?.click();
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        (e.key==='ArrowDown'?(e.target.nextElementSibling?.closest('#matches button')||$('matches').firstElementChild):
          (e.target.previousElementSibling||$('command')))?.focus();
      }
      return;
    }
    if(e.target.matches('input,textarea,select,[contenteditable]'))return;
    if(e.key==='/'&&!e.ctrlKey){e.preventDefault();palette();}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!$('mode-pixel').classList.contains('hidden')){
      e.preventDefault();$(e.shiftKey?'redo':'undo').click();
    }
  });
  $('comparison-zoom').oninput=e=>{
    for(const id of ['before-view','after-view'])$(id).style.transform='scale('+Number(e.target.value)/100+')';
    $('divider').oninput();
  };
  $('divider').oninput=()=>{
    const position=Number($('divider').value);
    $('split-view').style.setProperty('--split',position+'%');
    $('after-view').style.clipPath='inset(0 0 0 '+(50+(position-50)*100/Number($('comparison-zoom').value))+'%)';
  };
  const route=new URLSearchParams(location.search).get('tool');
  render();
  window.addEventListener('DOMContentLoaded',()=>{
    if(keys.includes(route))open(route);
    else if(!location.hash||location.hash==='#home')switchMode('home');
    else if(location.hash==='#tools'&&!$('tool-form').disabled)$('tool-merge').click();
  });
})();

// Optional on-device preference. Disabled until the site owner configures a site ID.
// A fixed page name prevents user-controlled query strings or filenames entering reports.
(()=>{
  const site='';
  if(!/^[a-z0-9][a-z0-9-]{0,50}$/.test(site)||location.protocol!=='https:'||
      navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
  const label=document.createElement('label'),box=document.createElement('input');
  box.type='checkbox';
  label.append(box,' Allow page counts via GoatCounter (receives your IP address)');
  document.getElementById('customize').append(label);
  const key='afc-allow-counts-'+site;
  const count=()=>{
    if(!box.checked||!navigator.onLine)return;
    const pixel=new Image();
    pixel.referrerPolicy='no-referrer';
    pixel.src='https://'+site+'.goatcounter.com/count?p=/home';
  };
  try{box.checked=localStorage.getItem(key)==='yes';}catch{}
  box.onchange=()=>{try{localStorage.setItem(key,box.checked?'yes':'no');}catch{}count();};
  count();
})();
