(() => {
 const link=document.querySelector('a.finale');
 if(!link)return;
 const mobile=matchMedia('(hover: none), (pointer: coarse), (max-width: 680px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let queued=false,seen=false,clearGlow;
 function check(){
  queued=false;
  const view=window.innerHeight;
  const rect=link.getBoundingClientRect();
  const remaining=document.documentElement.scrollHeight-window.scrollY-view;
  const nearEnd=remaining<=Math.max(72,view*.11);
  const readable=rect.top>=0&&rect.bottom<=view+2&&rect.height>0;
  if(!mobile.matches||!nearEnd||!readable){
   if(remaining>view*.32||!mobile.matches){seen=false;clearTimeout(clearGlow);link.classList.remove('is-lit');}
   return;
  }
  if(seen)return;
  seen=true;
  link.classList.add('is-lit');
  if(!reduced.matches)clearGlow=setTimeout(()=>link.classList.remove('is-lit'),1350);
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(check);}}
 for(const name of ['scroll','resize','pageshow','load'])addEventListener(name,queue,{passive:true});
 document.fonts?.ready.then(queue);
 queue();
})();
