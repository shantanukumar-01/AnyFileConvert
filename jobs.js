// Cooperative pause/cancel boundaries keep partially written files out of downloads.
window.processing=id=>{
  const host=document.getElementById(id);
  const panel=document.createElement('div');
  panel.className='job-controls';
  host.after(panel);
  const eta=document.createElement('span');
  function button(label){
    const b=document.createElement('button');b.type='button';b.textContent=label;panel.append(b);return b;
  }
  const pause=button('Pause'),stop=button('Cancel'),retry=button('Retry');
  panel.append(eta);
  let start,paused=0,waiter,abort,active=false;
  const resume=()=>{
    if(!paused)return;
    start+=performance.now()-paused;paused=0;
    pause.textContent='Pause';waiter?.();waiter=null;
  };
  const job={
    get busy(){return active;},
    begin(run){
      if(active)return false;
      active=true;abort=false;paused=0;start=performance.now();
      pause.hidden=stop.hidden=retry.hidden=false;retry.hidden=true;
      eta.textContent='Estimating…';retry.onclick=run;panel.hidden=false;
      pause.disabled=stop.disabled=false;
      pause.onclick=()=>{
        if(paused){resume();eta.textContent='Resumed';}
        else{paused=performance.now();pause.textContent='Resume';eta.textContent='Pausing at next step';}
      };
      stop.onclick=()=>{abort=true;resume();eta.textContent='Stopping…';pause.disabled=stop.disabled=true;};
      return true;
    },
    async step(percent){
      await new Promise(resolve=>setTimeout(resolve,0));
      if(paused){eta.textContent='Paused';await new Promise(resolve=>waiter=resolve);}
      if(abort)throw new DOMException('Cancelled','AbortError');
      if(percent>0&&percent<1)eta.textContent='About '+Math.ceil((performance.now()-start)*(1-percent)/percent/1000)+' s left';
    },
    media(rec,source,fail){
      pause.onclick=()=>{
        if(rec.state==='recording'){source.pause();rec.pause();pause.textContent='Resume';eta.textContent='Paused';}
        else if(rec.state==='paused'){rec.resume();source.play().catch(fail);pause.textContent='Pause';eta.textContent='Recording';}
      };
      stop.onclick=fail;
    },
    finish(failed=false){
      active=false;resume();pause.textContent='Pause';stop.hidden=pause.hidden=true;
      panel.hidden=!(failed||abort);retry.hidden=panel.hidden;
      eta.textContent=abort?'Cancelled':'';
    },
    reset(){if(!active)panel.hidden=true;}
  };
  panel.hidden=true;
  return job;
};
