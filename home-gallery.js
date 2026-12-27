(()=>{
 const rail=document.getElementById('homeRail');
 const controls=document.getElementById('homeControls');
 const viewer=document.getElementById('homeViewer');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const toggle=document.getElementById('homePlay');
 const count=document.getElementById('homeCount');
 const wrap=(x,n)=>((x%n)+n)%n;
 let paused=false,visible=false,hover=false;
 let position=0,target=null,step=1,frame=0,last=0,drag=null,moved=false;
 let cards=[],total=0;
 function draw(){
   if(!total)return;
   const radius=rail.clientWidth/2;
   const center=wrap(Math.round(position),total);
   const label=(center+1)+' / '+total;
   if(count.textContent!==label)count.textContent=label;
   cards.forEach((card,i)=>{
     const offset=wrap(i-position+cards.length/2,cards.length)-cards.length/2;
     const x=offset*step;
     const hidden=Math.abs(x)>radius+step*.65;
     if(card.hidden!==hidden)card.hidden=hidden;
     if(hidden)return;
     const distance=Math.min(1,Math.abs(x)/radius);
     const bend=motion.matches?0:distance*distance;
     card.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+bend*30+'px,0) rotate('+Math.sign(x)*bend*6+'deg) scale('+(1-bend*.12)+')';
     card.style.opacity=1-distance*.33;
   });
 }
 function wake(){
   if(visible&&!frame&&!viewer.open)frame=requestAnimationFrame(tick);
 }
 function tick(now){
   frame=0;
   const dt=last?Math.min(50,now-last):0;
   last=now;
   if(!visible||viewer.open||drag||total<2)return;
   if(target!==null){
     position+=(target-position)*(1-Math.exp(-dt/145));
     if(motion.matches||Math.abs(target-position)<.001){position=target;target=null}
   }else if(paused||motion.matches||hover||rail.matches(':focus-visible'))return;
   else position+=dt*.038/step;
   draw();
   wake();
 }
 function layout(){
   cards=Array.from(rail.children);
   total=cards.filter(card=>!card.hasAttribute('data-copy')).length;
   controls.hidden=total<2;
   if(!total)return;
   for(const card of cards)card.hidden=false;
   step=cards[0].offsetWidth+Math.max(12,rail.clientWidth*.014);
   draw();
   wake();
 }
 new ResizeObserver(layout).observe(rail);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(rail);
 function move(direction){
   target=Math.round(target??position)+direction;
   wake();
 }
 document.getElementById('homePrev').onclick=()=>move(-1);
 document.getElementById('homeNext').onclick=()=>move(1);
 rail.tabIndex=0;
 rail.setAttribute('aria-label','Galería de fotos. Usá las flechas para navegar y Enter para ampliar.');
 rail.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Enter'&&total)cards[wrap(Math.round(position),total)].click();
 };
 rail.onblur=wake;
 rail.onpointerover=e=>{hover=e.pointerType==='mouse'&&!!e.target.closest('button');wake()};
 rail.onpointerleave=()=>{hover=false;wake()};
 rail.onpointerdown=e=>{
   if(!e.isPrimary)return;
   moved=false;target=null;
   drag={x:e.clientX,start:position,id:e.pointerId};
 };
 rail.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||total<2)return;
   const delta=drag.x-e.clientX;
   if(!moved&&Math.abs(delta)<6)return;
   moved=true;
   rail.setPointerCapture(e.pointerId);
   position=drag.start+delta/step;
   draw();
 };
 function release(e){
   if(drag?.id!==e.pointerId)return;
   if(moved)target=Math.round(position);
   drag=null;wake();
 }
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 rail.addEventListener('click',e=>{if(moved&&e.detail)e.stopPropagation()},true);
 function playback(){
   toggle.hidden=motion.matches;
   toggle.textContent=paused?'▶':'Ⅱ';
   toggle.setAttribute('aria-label',paused?'Reanudar galería':'Pausar galería');
   draw();wake();
 }
 toggle.onclick=()=>{paused=!paused;playback()};
 motion.addEventListener('change',playback);
 playback();
 viewer.onclose=wake;
 viewer.onclick=event=>{if(event.target!==viewer.querySelector('img'))viewer.close()};
 function render(rows){
   rail.replaceChildren();position=0;target=null;
   const seen=new Set();
   for(const row of rows){
     const src=row.image_url||row.pic;
     if(!src||seen.has(src))continue;
     seen.add(src);
     const button=document.createElement('button');
     const image=new Image();
     button.tabIndex=-1;
     image.alt=row.alt||'Foto de producto '+seen.size;
     image.onerror=()=>{
       if(!button.isConnected)return;
       const valid=rows.filter(item=>(item.image_url||item.pic)!==src);
       if(!valid.length&&rows.some(item=>!item.alt))render(originalsLocal)
       else render(valid);
     };
     image.src=src;
     button.append(image);
     button.onclick=()=>{
       const full=viewer.querySelector('img');
       full.src=src;full.alt=image.alt;viewer.showModal();
     };
     rail.append(button);
   }
   const originals=Array.from(rail.children);
   // Repeat complete sets so the wrap happens outside the visible area.
   if(originals.length>1){
     while(rail.childElementCount<8){
       for(const original of originals){
         const copy=original.cloneNode(true);
         copy.dataset.copy='';
         copy.setAttribute('aria-hidden','true');
         copy.onclick=original.onclick;
         rail.append(copy);
       }
     }
   }
   layout();
 }
 const originalsLocal=[
   'iPhone dorado sobre equipos violetas',
   'Cajas de iPhone en rosa, verde y azul',
   'Lote de iPhone con cámaras triples',
   'iPhone en rojo, azul, verde, blanco y negro',
   'Cajas de iPhone en su embalaje de transporte',
   'Filas de iPhone rosas y blancos',
   'Detalle de las cámaras de un iPhone gris',
   'Cinco iPhone de distintos colores sobre un lote embalado'
 ].map((alt,i)=>({alt,image_url:'./galeria/lote-'+(i+1)+'.jpg'}));
 render(originalsLocal);
 window.USCI_CATALOG_READY.then(()=>{
   if(window.homePhotos?.length)render(window.homePhotos);
 });
})();
