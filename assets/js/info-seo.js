(() => {
 const button=document.querySelector('.seo-info');
 if(!button)return;
 const tip=document.getElementById(button.getAttribute('aria-controls'));
 const box=button.closest('.seo-extra');
 let pinned=false,hovering=false,hideTimer;
 const mouse=matchMedia('(hover:hover) and (pointer:fine)');
 function show(open){button.setAttribute('aria-expanded',String(open));tip.hidden=!open;}
 function close(){clearTimeout(hideTimer);pinned=false;hovering=false;show(false);}
 function enter(){clearTimeout(hideTimer);hovering=true;show(true);}
 function leave(){hovering=false;clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!pinned&&!hovering)show(false);},160);}
 button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&mouse.matches)enter();});
 tip.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&mouse.matches)enter();});
 for(const el of [button,tip])el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&mouse.matches)leave();});
 button.addEventListener('click',()=>{pinned=!pinned;if(pinned)show(true);else show(false);});
 document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tip.hidden)close();});
 button.addEventListener('blur',()=>{if(!hovering)close();});
})();
