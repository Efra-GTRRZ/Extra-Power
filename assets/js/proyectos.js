(() => {
  'use strict';
  const wheel = document.querySelector('.pinwheel');
  const gallery = wheel?.querySelector('.proyectos-grid');
  const stage = wheel?.querySelector('.pinwheel-stage');
  const controls = wheel?.querySelector('.pinwheel-controls');
  const dialog = document.querySelector('#proyecto-detalle');
  if (!gallery || !stage || !controls || !dialog) return;
  const cards = Array.from(gallery.querySelectorAll('.project-window'));
  if (!cards.length) return;
  const title = document.querySelector('#proyecto-titulo');
  const screenshot = dialog.querySelector('.portfolio-shot');
  const visit = dialog.querySelector('.portfolio-visit');
  const close = dialog.querySelector('.portfolio-close');
  const selected = controls.querySelector('.wheel-selected');
  const name = controls.querySelector('.wheel-name');
  const category = controls.querySelector('.wheel-category');
  const dotsHost = controls.querySelector('.wheel-dots');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hoverCapable = matchMedia('(hover: hover) and (pointer: fine)');
  const step = 360 / cards.length;
  const start = -23;
  const modulo = (n,m) => ((n % m) + m) % m;
  const shortest = n => modulo(n + 180,360) - 180;
  let angle = start, current = -1, target = null, drag = null;
  let suppressUntil = 0, idleUntil = 0, previousTime = 0, visible = false;
  let frame = 0, lastTrigger = null, downOnBackdrop = false, mouseInStage = false;
  const linkedDots = cards.map((card,i) => {
    card.style.setProperty('--spoke-angle', (i * step) + 'deg');
    const back = card.querySelector('.wheel-face').cloneNode(true);
    back.classList.add('wheel-face--back');
    back.setAttribute('aria-hidden','true');
    card.append(back);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'wheel-dot';
    dot.setAttribute('aria-label','Mostrar ' + card.dataset.name);
    dot.addEventListener('click',() => choose(i));
    dotsHost.append(dot);
    return dot;
  });
  wheel.classList.add('is-pinwheel');
  controls.hidden = false;
  function delay(ms=2000) { idleUntil = performance.now() + ms; }
  function render() {
    wheel.style.setProperty('--wheel-angle', angle + 'deg');
    const next = modulo(Math.round((start-angle) / step),cards.length);
    if (next !== current) {
      current = next;
      name.textContent = cards[current].dataset.name;
      category.textContent = cards[current].dataset.category;
      selected.setAttribute('aria-label','Ampliar ' + cards[current].dataset.name);
      linkedDots.forEach((d,i) => d.setAttribute('aria-current',String(i === current)));
    }
  }
  function choose(i) {
    i = modulo(i,cards.length);
    target = angle + shortest(start - i * step - angle);
    delay();
    if (reduced.matches) { angle = target; target = null; render(); }
  }
  function tick(now) {
    const dt = Math.min(50,now-(previousTime||now));
    previousTime = now;
    if (document.hidden || !visible) { frame=0; return; }
    if (!dialog.open && !drag) {
      if (target !== null) {
        const delta = target-angle;
        if (Math.abs(delta)<.035) { angle=target;target=null; }
        else angle += delta * (1-Math.exp(-dt/155));
        render();
      } else if (!reduced.matches && now >= idleUntil && !wheel.querySelector(':focus-visible')) {
        angle -= dt * .0045;
        render();
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function wake() { if (!frame && visible && !document.hidden) { previousTime=0;frame=requestAnimationFrame(tick); } }
  render();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {visible=entry.isIntersecting;if(visible)wake();}, {threshold:.12}).observe(stage);
  } else {visible=true;wake();}
  document.addEventListener('visibilitychange', () => {if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{delay();wake();}});
  reduced.addEventListener('change', () => { if(reduced.matches && target!==null){angle=target;target=null;render();} delay(); });
  controls.querySelector('.wheel-prev').addEventListener('click',() => choose(current-1));
  controls.querySelector('.wheel-next').addEventListener('click',() => choose(current+1));
  selected.addEventListener('click',()=>openProject(cards[current],selected));
  wheel.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();choose(current+(event.key==='ArrowRight'?1:-1));
    }
  });
  stage.addEventListener('pointerenter',e=>{if(hoverCapable.matches && e.pointerType==='mouse'){mouseInStage=true;delay();}});
  stage.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse'){mouseInStage=false;delay();}
    if(drag&&drag.kind!=='touch'&&!drag.moved&&drag.id===e.pointerId)endDrag(e);
  });
  stage.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0||!e.isPrimary)return;
    target=null;delay();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:angle,moved:false};
  });
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    if(!drag){if(e.pointerType==='mouse')delay();return;}
    if(drag.kind==='touch'||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved){
      if(Math.abs(dx)<8)return;
      if(Math.abs(dy)>Math.abs(dx)){drag=null;delay();return;}
      drag.moved=true;stage.classList.add('is-dragging');
      stage.setPointerCapture(e.pointerId);
    }
    angle=drag.start+dx*(stage.clientWidth<600?.48:.32);
    render();
  });
  function endDrag(e){
    if(e.pointerType==='touch'||!drag||drag.kind==='touch'||drag.id!==e.pointerId)return;
    if(drag.moved)suppressUntil=performance.now()+350;
    drag=null;stage.classList.remove('is-dragging');delay();
    if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);
  }
  stage.addEventListener('pointerup',endDrag);
  stage.addEventListener('pointercancel',endDrag);
  stage.addEventListener('lostpointercapture',endDrag);
  // Touch gestures are handled independently from pointer capture. On some
  // touchscreens, an implicit capture on a rotating 3D child can lock the gesture.
  function touchById(list,id){return Array.from(list).find(t=>t.identifier===id);}
  stage.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){drag=null;stage.classList.remove('is-dragging');delay();return;}
    const t=e.changedTouches[0];
    target=null;delay();
    drag={kind:'touch',id:t.identifier,x:t.clientX,y:t.clientY,start:angle,moved:false,axis:null};
  },{passive:true});
  stage.addEventListener('touchmove',e=>{
    if(drag?.kind!=='touch')return;
    if(e.touches.length!==1){drag=null;stage.classList.remove('is-dragging');delay();return;}
    const t=touchById(e.touches,drag.id);if(!t)return;
    const dx=t.clientX-drag.x,dy=t.clientY-drag.y;
    if(!drag.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
      drag.axis=Math.abs(dx)>Math.abs(dy)*1.12?'x':'y';
      if(drag.axis==='y'){drag=null;delay();return;}
      drag.moved=true;stage.classList.add('is-dragging');
    }
    if(e.cancelable)e.preventDefault();
    angle=drag.start+dx*(stage.clientWidth<600?.56:.36);
    render();
  },{passive:false});
  function finishTouch(e){
    if(drag?.kind!=='touch'||(!touchById(e.changedTouches,drag.id)&&e.type!=='touchcancel'))return;
    if(drag.moved)suppressUntil=performance.now()+450;
    drag=null;stage.classList.remove('is-dragging');delay();
  }
  document.addEventListener('touchend',finishTouch,{passive:true});
  document.addEventListener('touchcancel',finishTouch,{passive:true});
  stage.addEventListener('dragstart',e=>e.preventDefault());
  function openProject(trigger,focusFrom=trigger){
    if(dialog.open)return;
    delay();target=null;
    title.textContent=trigger.dataset.name;
    screenshot.alt='Captura completa de '+trigger.dataset.name;
    screenshot.src=trigger.querySelector('img').getAttribute('src');
    visit.href=trigger.dataset.url;
    visit.setAttribute('aria-label','Visitar '+trigger.dataset.name);
    lastTrigger=focusFrom;
    dialog.showModal();
    close.focus({preventScroll:true});
  }
  gallery.addEventListener('click',event=>{
    const trigger=event.target.closest('.project-window');
    if(!trigger)return;
    if(performance.now()<suppressUntil && event.detail!==0){event.preventDefault();return;}
    openProject(trigger);
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('pointerdown',event=>{downOnBackdrop=event.target===dialog;});
  dialog.addEventListener('click',event=>{
    if(event.target===dialog&&downOnBackdrop)dialog.close();
    downOnBackdrop=false;
  });
  dialog.addEventListener('close',()=>{
    lastTrigger?.focus({preventScroll:true});
    screenshot.removeAttribute('src');
    visit.removeAttribute('href');
    mouseInStage=hoverCapable.matches&&stage.matches(':hover');
    delay();wake();
  });
})();
