(() => {
  'use strict';
  if (window.PlusPowers) return;
  const base = document.currentScript.src;
  const IMAGES = { sheet: new URL('../images/plus-powers/sheet.webp', base).href, promo: new URL('../images/plus-powers/promo.webp', base).href };
  const items = [
    {name:'Libro 100pre Vendo', headline:'100 ideas para vender en TikTok', sub:'100 guiones para TikTok', price:50, pos:'0% 0%', desc:'¡Abre, elige y graba! Ideas listas para crear contenido sin perder horas pensando qué publicar. Directamente hasta la puerta de tu casa.'},
    {name:'Producción 7 fotos', headline:'Productos que atraen miradas', sub:'7 fotos para catálogo, flyer y redes sociales', price:99, pos:'100% 0%', desc:'¡Tus productos listos para lucirse! Imágenes atractivas y profesionales sin organizar sesiones fotográficas ni invertir en equipos.'},
    {name:'Promo', headline:'Tu contenido completo', sub:'9 fotos + 4 videos', price:200, promo:true, desc:'¡Tu contenido resuelto en un solo paquete! Fotos y videos listos para darle vida a tus redes sociales, con variedad de formatos y sin contratar varios servicios por separado.'},
    {name:'Producción 3 videos', headline:'Tu negocio en movimiento', sub:'3 videos para redes sociales', price:99, pos:'0% 100%', desc:'¡Pasa de la idea a la pantalla! Videos diseñados para captar miradas y presentar tu negocio, sin tener que aprender edición ni producción audiovisual.'},
    {name:'Música para negocio', headline:'El sonido de tu marca', sub:'Canción personalizada', price:199, pos:'100% 100%', desc:'¡Haz que tu marca tenga su propia voz! Una canción creada para contar tu historia y conectar emocionalmente con tus clientes, sin complicarte con la producción musical.'}
  ];
  const money = p => 'S/ ' + p.toFixed(2);
  const esc = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const css = `
  :host{all:initial; font-family:Inter,Arial,sans-serif;color:#fff; color-scheme:dark}
  *,*::before,*::after{box-sizing:border-box}
  dialog{position:fixed;inset:0;margin:auto;border:1px solid rgba(194,130,255,.55);border-radius:26px;background:linear-gradient(145deg,rgba(28,17,44,.91),rgba(15,11,26,.78));backdrop-filter:blur(15px);-webkit-backdrop-filter:blur(15px);box-shadow:0 30px 100px #08040c99,inset 0 1px 0 #dabdff33,0 0 42px #a249de22;color:#fff;width:min(95vw,1440px);max-width:none;max-height:94dvh;padding:0;overflow:auto;overscroll-behavior:contain}
  dialog::backdrop{background:#08050d55}
  dialog[open]{animation:pp-enter .32s cubic-bezier(.2,.76,.2,1)}
  @keyframes pp-enter{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
  .shell{position:relative;padding:clamp(16px,3vw,38px) 0 20px;overflow:hidden;isolation:isolate}
  .shell::before{content:"";position:absolute;pointer-events:none;inset:0;z-index:-1;background:radial-gradient(ellipse at 47% 14%,#9242d331,transparent 54%),radial-gradient(ellipse at 90% 100%,#6322bc26,transparent 48%)}
  header{display:flex;justify-content:space-between;align-items:center;padding:0 clamp(20px,4vw,60px);gap:10px}
  h2{font-size:clamp(31px,4.9vw,66px);font-weight:850;letter-spacing:-.055em;margin:0;line-height:1}
  h2 span{color:#c28aff}
  button,a{font:inherit;color:inherit}
  button{border:0;background:none;cursor:pointer}
  button:focus-visible,a:focus-visible{outline:3px solid #d9b5ff;outline-offset:4px}
  .close{width:46px;height:46px;display:grid;place-items:center;border:1px solid #ffffff26;border-radius:50%;font-size:30px;line-height:1;background:#ffffff0b;flex-shrink:0}
  .close:hover{background:#ffffff21}
  .stage{height:clamp(390px,64vh,630px);position:relative;perspective:1200px;overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;margin:4px 0 0}
  .stage.dragging{cursor:grabbing}
  .slide{position:absolute;left:50%;top:50%;width:min(clamp(280px,36vw,465px),calc(clamp(390px,64vh,630px) * .84 - 14px));height:auto;aspect-ratio: .84;transform-style:preserve-3d;border-radius:21px;border:1px solid #ffffff2e;overflow:hidden;box-shadow:0 23px 50px #0008;background:linear-gradient(155deg,#422b5a,#121018 68%);will-change:transform,opacity;display:flex;flex-direction:column;cursor:pointer;transition:filter .3s,border-color .35s;outline:none}
  .slide[data-active="true"]{border-color:#bc96e39c;box-shadow:0 25px 70px #0009,0 0 26px #aa54ff2b;cursor:default}
  .photo{width:100%;height:46%;background-repeat:no-repeat;background-size:200% 200%;position:relative;flex:none;cursor:pointer}
  .photo.promo{background-size:cover;background-position:center}
  .photo::after{content:"";position:absolute;inset:60% 0 0;background:linear-gradient(transparent,#17131ee0);pointer-events:none}
  .content{padding:clamp(12px,1.35vw,20px);flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px;min-height:0}
  .service{font-size:clamp(17px,2.2vw,29px);letter-spacing:-.035em;font-weight:770;line-height:1.06;margin:0}
  .headline{display:none;font-size:clamp(17px,2.05vw,29px);line-height:1.05;font-weight:780;letter-spacing:-.035em;margin:0}
  .slide[data-active="true"] .headline{display:block}.slide:not([data-active="true"]) .sub{display:none}
  .slide[data-active="true"] .service{font-size:12px;color:#c5b8d6;font-weight:550;letter-spacing:0}
  .sub{font-size:clamp(12px,1.2vw,16px);line-height:1.3;color:#d0c7db;margin:0}
  .price{font-size:clamp(24px,3.3vw,44px);font-weight:850;letter-spacing:-.045em;line-height:1.04;margin:0}
  .actions{display:none;align-items:center;gap:8px;margin-top:3px;flex-shrink:0}
  .slide[data-active="true"] .actions{display:flex}
  .cta{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;background:linear-gradient(130deg,#125c36,#1c8048);border:1px solid #63cd91;color:#fff;padding:12px 10px;font-weight:740;font-size:clamp(13px,1.2vw,16px);min-height:44px;flex:1;white-space:nowrap;box-shadow:0 6px 20px #0b642b4d}
  .cta:hover{background:#248746}
  .detail{font-size:13px;border-radius:12px;border:1px solid #ffffff33;padding:10px 12px;min-height:44px;white-space:nowrap}
  .detail:hover{background:#fff1}
  .controls{display:flex;flex-direction:column;align-items:center;gap:9px;padding:0 20px 5px}
  .nav{display:flex;align-items:center;gap:10px}
  .arrow{border-radius:50%;width:40px;height:40px;display:grid;place-items:center;font-size:22px;border:1px solid #ffffff24;background:#ffffff08}
  .dots{display:flex;align-items:center;gap:0}
  .dot{height:36px;width:29px;display:grid;place-items:center}
  .dot::after{content:"";width:9px;height:9px;background:#b5a6c56c;border-radius:20px;transition:width .25s,background .25s}
  .dot[aria-current="true"]::after{width:22px;background:#d49bff;box-shadow:0 0 14px #c763ff88}
  .hint{font-size:13px;color:#c5b6d6;letter-spacing:.01em;margin:0;text-align:center}
  .panel{position:absolute;inset:0;z-index:12;background:#0f0b1af5;display:grid;place-items:center;padding:20px;overflow:auto;border-radius:25px}
  .panel[hidden]{display:none}
  .detail-modal{width:min(100%,520px);margin:auto;padding:clamp(20px,4vw,32px);border:1px solid #b681f65c;background:#241a30;border-radius:20px;box-shadow:0 15px 50px #0008;display:flex;flex-direction:column;gap:14px}
  .detail-modal .pane-top{display:flex;justify-content:space-between;align-items:center;gap:12px}
  .detail-modal h3{font-size:clamp(25px,4vw,36px);letter-spacing:-.04em;margin:0}
  .detail-modal p{font-size:16px;line-height:1.5;margin:0;color:#e0d7ea}
  .detail-modal .price{color:white;font-size:36px}
  .price-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .catalog-link{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 16px;background:#f00;color:white;border-radius:10px;text-decoration:none;font-weight:750;font-size:15px;white-space:nowrap;box-shadow:0 4px 14px #ff000035;transition:background .18s,transform .18s}
  .catalog-link:hover{background:#d80000;transform:translateY(-1px)}
  .catalog-link svg{display:block;flex-shrink:0;width:30px;height:23px}
  @media(max-width:380px){.catalog-link{padding:8px 10px;font-size:13px;gap:5px}.catalog-link svg{width:27px}.detail-modal .price{font-size:30px}}
  .detail-modal .cta{width:100%;flex:auto}
  .detail-modal .small{font-size:13px;color:#c1b1d2}.detail-modal .condition{font-size:14px;line-height:1.45;color:#e3d6f4;border-left:3px solid #b580ee;background:#ffffff09;padding:10px 12px;border-radius:4px}
  .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
  @media(max-width:900px){dialog{width:calc(100vw - 16px);max-height:96dvh;border-radius:22px}.shell{padding-top:20px;padding-bottom:15px}header{padding:0 17px}h2{font-size:37px}.close{width:42px;height:42px}.stage{height:min(568px,68dvh);min-height:385px;margin-top:5px}.slide{width:min(75vw,345px);aspect-ratio:.73;border-radius:18px}.photo{height:42%}.content{padding:10px 13px;gap:5px}.service{font-size:22px}.headline{font-size:25px}.sub{font-size:13px}.price{font-size:34px}.detail{padding:9px 10px}.cta{padding:12px 8px}.hint{font-size:12px}.nav{gap:5px}.dot{width:26px}.arrow{width:38px;height:38px}}
  @media(max-height:670px) and (max-width:900px){.stage{height:370px;min-height:370px}.slide{width:min(73vw,262px)}.photo{height:36%}.headline{font-size:20px}.price{font-size:29px}.content{gap:5px}.cta,.detail{min-height:40px}.hint{font-size:11px}}
  @media(max-height:690px) and (min-width:901px){.stage{height:420px}.slide{width:min(34vw,340px)}.photo{height:39%}.headline{font-size:23px}.price{font-size:31px}.content{gap:4px}}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
  `;
  const icon = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.4 11.7a8.4 8.4 0 0 1-12.3 7.4L4 20.2l1.1-4A8.4 8.4 0 1 1 20.4 11.7Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 8.1c-.4-.8-1.3-.8-1.7 0-.5 1 .2 2.7 1.6 4.2 1.7 1.8 3.8 2.7 4.9 2.1.6-.3 1.2-1.2.6-1.6l-1.6-.8c-.3-.1-.6 0-.8.3l-.4.4c-1.4-.7-2.4-1.7-3-3l.4-.5c.2-.2.3-.6 0-.9Z" fill="currentColor"/></svg>';
  const host = document.createElement('div');
  host.id = 'plus-powers-root';
  const shadow = host.attachShadow({mode:'open'});
  shadow.innerHTML = '<style>'+css+'</style><dialog aria-labelledby="pp-title"><div class="shell"><header><h2 id="pp-title">Plus <span>Powers</span></h2><button class="close" aria-label="Cerrar Plus Powers">×</button></header><div class="stage" role="region" aria-label="Galería de cinco servicios" tabindex="0"></div><div class="controls"><div class="nav"><button class="arrow prev" aria-label="Anterior">‹</button><div class="dots"></div><button class="arrow next" aria-label="Siguiente">›</button></div><p class="hint">Desliza para explorar · toca para ampliar</p><span class="sr-only" aria-live="polite" id="pp-status"></span></div><div class="panel" hidden></div></div></dialog>';
  document.body.append(host);
  const q=s=>shadow.querySelector(s);
  const dialog=q('dialog'), stage=q('.stage'), dots=q('.dots'), panel=q('.panel'), status=q('#pp-status');
  let active=2, pos=2, target=2, frame=0, timer=0, drag=null, moved=false, lastTrigger=null, phone='', priorOverflow='', panelReturn=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cards = items.map((item,i)=>{
    const e=document.createElement('article');
    e.className='slide'; e.setAttribute('aria-label',item.name+', '+money(item.price));
    e.innerHTML='<div class="photo '+(item.promo?'promo':'')+'" role="img" aria-label="Imagen referencial de '+esc(item.name)+'"></div><div class="content"><div class="service">'+esc(item.name)+'</div><h3 class="headline">'+esc(item.headline)+'</h3><p class="sub">'+esc(item.sub)+'</p><p class="price">'+money(item.price)+'</p><div class="actions"><button class="cta">'+icon+' Me interesa</button><button class="detail">Ver detalles</button></div></div>';
    const photo=e.querySelector('.photo');photo.style.backgroundImage='url("'+(item.promo?IMAGES.promo:IMAGES.sheet)+'")';if(!item.promo)photo.style.backgroundPosition=item.pos;
    e.addEventListener('click',event=>{if(moved||event.target.closest('button'))return;stop();if(i!==active){go(i);play()}else details(i);});
    e.querySelector('.detail').addEventListener('click',()=>details(i));
    e.querySelector('.cta').addEventListener('click',()=>contact(i));
    stage.append(e);
    const dot=document.createElement('button');dot.className='dot';dot.setAttribute('aria-label','Mostrar '+item.name);dot.onclick=()=>{stop();go(i);play()};dots.append(dot);
    return e;
  });
  const mod=n=>((n%5)+5)%5;
  const wrap=n=>((n+2.5)%5+5)%5-2.5;
  function render(){
    const w=stage.clientWidth, mob=w<900, cardW=cards[0].offsetWidth;
    cards.forEach((el,i)=>{
      const d=wrap(i-pos), n=Math.abs(d), sign=Math.sign(d);
      const spacing=mob?cardW*.72:Math.min(w*.24,cardW*.86);
      const x=sign*(spacing*Math.min(n,1)+Math.max(0,n-1)*spacing*.86);
      const sc=1-Math.min(n,2.5)*(mob?.17:.19);
      const angle=mob?-d*10:-d*15;
      const z=-n*62;
      el.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+(n*12)+'px,'+z+'px) rotateY('+angle+'deg) scale('+sc+')';
      el.style.zIndex=String(100-Math.round(n*25));
      el.style.opacity=String(Math.max(.20,1-n*(mob?.28:.24)));
      el.style.filter='brightness('+Math.max(.55,1-n*.12)+')';
      el.dataset.active=String(i===active);
      el.querySelectorAll('button').forEach(b=>{b.tabIndex=i===active?0:-1;});
    });
  }
  function update(){
    active=mod(Math.round(target));
    cards.forEach((c,i)=>c.dataset.active=String(i===active));
    Array.from(dots.children).forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));
    status.textContent=items[active].name+', '+money(items[active].price)+', '+(active+1)+' de 5';
  }
  function animate(){cancelAnimationFrame(frame);if(reduced.matches){pos=target;render();return;}
    function step(){pos+=(target-pos)*.115; if(Math.abs(target-pos)<.005){pos=target;render();return;}render();frame=requestAnimationFrame(step)} frame=requestAnimationFrame(step);
  }
  function go(i){target=pos+wrap(i-mod(pos));update();animate();}
  function next(n){target=Math.round(target)+n;update();animate();}
  function stop(){clearTimeout(timer);timer=0;}
  function play(wait=3000){
    stop();
    if(reduced.matches||!dialog.open||document.hidden||!panel.hidden||drag)return;
    timer=setTimeout(()=>{
      timer=0;
      if(!dialog.open||!panel.hidden||drag||document.hidden||reduced.matches)return;
      if(!shadow.activeElement?.closest('.slide'))next(1);
      play(7200);
    },wait);
  }
  function closePanel(){panel.hidden=true;panel.replaceChildren();const selected=dots.children[active];if(selected)selected.focus({preventScroll:true});else stage.focus();play();}
  function showPanel(html){stop();panelReturn=shadow.activeElement;panel.innerHTML='<div class="detail-modal" role="group">'+html+'</div>';panel.hidden=false;panel.querySelector('.pane-close').onclick=closePanel;panel.querySelector('.pane-close').focus();}
  const youtube='<svg viewBox="0 0 30 23" aria-hidden="true"><rect x="1" y="2" width="28" height="19" rx="5" fill="white"/><path d="M12 7.5v8l8-4z" fill="#ff0000"/></svg>';
  const catalog='<a class="catalog-link" href="https://youtube.com/playlist?list=PL00NvWyPMWngaSYr4Tgxj3DUn9sTcE00W&amp;si=IVwtCPxvPcfRiOTB" target="_blank" rel="noopener noreferrer" aria-label="Catálogo de música en YouTube">'+youtube+'Catálogo</a>';
  const remoteCondition='La producción se realiza de forma remota. No incluye sesiones fotográficas ni grabaciones presenciales en tu establecimiento.';
  const conditions=['Delivery está incluido para todo el Perú.',remoteCondition,remoteCondition,remoteCondition,''];
  const messages=[
    'Hola Efra Extra Power, me interesa el libro 100pre Vendo por S/ 50 con delivery incluido para todo el Perú. Quisiera coordinar mi pedido.',
    'Hola Efra Extra Power, me interesa el servicio de 7 fotos por S/ 99 bajo la modalidad de producción digital. Quisiera conocer cómo enviarte las imágenes de mis productos.',
    'Hola Efra Extra Power, me interesa la promo de 9 fotos + 4 videos por S/ 200 bajo la modalidad de producción digital. Quisiera conocer cómo enviarte las imágenes de mis productos.',
    'Hola Efra Extra Power, me interesa el servicio de 3 videos por S/ 99 bajo la modalidad de producción digital. Quisiera conocer cómo enviarte las imágenes de mis productos.',
    'Hola Efra Extra Power, me interesa el servicio de música para negocio por S/ 199. Quisiera conocer cómo crear una canción personalizada para mi marca.'
  ];
  function details(i){const a=items[i];showPanel('<div class="pane-top"><h3>'+esc(a.headline)+'</h3><button class="close pane-close" aria-label="Volver a la galería">×</button></div><p class="small">'+esc(a.name)+' · '+esc(a.sub)+'</p><p>'+esc(a.desc)+'</p>'+(conditions[i]?'<p class="condition">'+esc(conditions[i])+'</p>':'')+'<div class="price-row"><p class="price">'+money(a.price)+'</p>'+(a.name==='Música para negocio'?catalog:'')+'</div><button class="cta">'+icon+' Me interesa</button>');panel.querySelector('.cta').onclick=()=>contact(i);}
  function contact(i){stop();const message=messages[i];
    if(/^\d{8,15}$/.test(phone)){window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');play();return;}
    showPanel('<div class="pane-top"><h3>Tu consulta</h3><button class="close pane-close" aria-label="Volver a la galería">×</button></div><p>'+esc(message)+'</p><p class="small">Modo de prueba. Configura tu número de WhatsApp al integrar Plus Powers a tu web.</p><button class="cta copy">Copiar mensaje</button>');
    panel.querySelector('.copy').onclick=async()=>{try{await navigator.clipboard.writeText(message);panel.querySelector('.copy').textContent='Mensaje copiado';}catch{panel.querySelector('.copy').textContent='Selecciona el texto para copiarlo';}};
  }
  function detectPhone(){for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.href);if(u.hostname==='wa.me'){const n=u.pathname.replace(/\D/g,'');if(/^\d{8,15}$/.test(n))return n;}if(u.hostname==='api.whatsapp.com'){const n=(u.searchParams.get('phone')||'').replace(/\D/g,'');if(/^\d{8,15}$/.test(n))return n;}}catch{}}return '';}
  function open(opts={}){if(dialog.open)return;lastTrigger=document.activeElement;phone=String(opts.whatsapp||window.PlusPowersConfig?.whatsapp||detectPhone()).replace(/\D/g,'');active=2;pos=target=2;panel.hidden=true;priorOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();update();render();q('.close').focus({preventScroll:true});if(reduced.matches)stop();else play(7200);}
  function close(){if(dialog.open)dialog.close();}
  dialog.addEventListener('close',()=>{stop();cancelAnimationFrame(frame);drag=null;stage.classList.remove('dragging');panel.hidden=true;document.body.style.overflow=priorOverflow;lastTrigger?.focus?.({preventScroll:true});});
  dialog.addEventListener('cancel',e=>{if(!panel.hidden){e.preventDefault();closePanel();}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
  q('.close').onclick=close;q('.prev').onclick=()=>{stop();next(-1);play()};q('.next').onclick=()=>{stop();next(1);play()};
  dialog.addEventListener('keydown',e=>{if(!panel.hidden)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stop();next(e.key==='ArrowRight'?1:-1);play()}});
  stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&dialog.open)play()});
  stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;stop();cancelAnimationFrame(frame);moved=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos};});
  stage.addEventListener('pointermove',e=>{if(!drag){if(e.pointerType==='mouse')play();return;}if(e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.abs(dx)<8)return;if(!moved&&Math.abs(dy)>Math.abs(dx))return;if(!moved){moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('dragging')}const step=Math.max(115,stage.clientWidth*(stage.clientWidth<900?.48:.23));pos=drag.start-dx/step;render();});
  function endDrag(e){if(!drag||e.pointerId!==drag.id)return;if(moved){target=Math.round(pos);update();animate();setTimeout(()=>moved=false,80)}drag=null;stage.classList.remove('dragging');if(!moved)animate();play();}
  stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);stage.addEventListener('pointerleave',e=>{if(drag&&!moved)endDrag(e)});
  new ResizeObserver(()=>{if(dialog.open)render()}).observe(stage);
  reduced.addEventListener('change',()=>{if(reduced.matches)stop();else play()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else play()});
  dialog.addEventListener('focusin',()=>play());
  dialog.addEventListener('focusout',()=>play());
  document.addEventListener('click',e=>{const t=e.target.closest?.('[data-plus-powers]');if(t){e.preventDefault();open({whatsapp:t.dataset.whatsapp});}});
  window.PlusPowers={open,close};
})();
