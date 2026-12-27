(()=>{
 const section=document.getElementById('galeria');
 const rail=document.getElementById('homeRail');
 const controls=document.getElementById('homeControls');
 const viewer=document.getElementById('homeViewer');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=false, visible=false, custom=false;
 const step=()=>rail.children[1]?.offsetLeft-rail.firstElementChild?.offsetLeft||1;
 function update(){
   const pages=Math.ceil((rail.scrollWidth-rail.clientWidth)/step()-.01)+1;
   controls.hidden=pages<=1;
   const current=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-1?pages:Math.round(rail.scrollLeft/step())+1;
   document.getElementById('homeCount').textContent=current+' / '+pages;
 }
 function move(direction){
   const end=rail.scrollWidth-rail.clientWidth;
   if(end<=0)return;
   if(direction>0&&rail.scrollLeft>=end-1)rail.scrollLeft=0;
   else if(direction<0&&rail.scrollLeft<=1)rail.scrollLeft=end;
   else rail.scrollBy({left:direction*step()});
 }
 rail.onscroll=update;
 new ResizeObserver(update).observe(rail);
 new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(rail);
 document.getElementById('homePrev').onclick=()=>move(-1);
 document.getElementById('homeNext').onclick=()=>move(1);
 const toggle=document.getElementById('homePlay');
 function playback(){
   toggle.hidden=motion.matches;
   toggle.textContent=paused?'▶':'Ⅱ';
   toggle.setAttribute('aria-label',paused?'Reanudar galería':'Pausar galería');
 }
 toggle.onclick=()=>{paused=!paused;playback()};
 motion.addEventListener('change',playback);
 playback();
 setInterval(()=>{
   if(visible&&!document.hidden&&!paused&&!motion.matches&&!viewer.open&&!rail.matches(':hover,:focus-within,:active'))move(1);
 },4500);
 viewer.onclick=event=>{if(event.target!==viewer.querySelector('img'))viewer.close()};
 function render(rows){
   rail.replaceChildren();
   const seen=new Set();
   for(const row of rows){
     const src=row.image_url||row.pic;
     if(!src||seen.has(src)||(!custom&&seen.size>=12))continue;
     seen.add(src);
     const button=document.createElement('button');
     const image=new Image();
     image.loading='lazy';
     image.alt=custom?'Foto de producto '+seen.size:row.name;
     image.onerror=()=>{
       button.remove();
       if(!rail.childElementCount&&custom){custom=false;render(samples)}
       update();
     };
     image.src=src;
     button.append(image);
     if(!custom){
       button.className='sample';
       const label=document.createElement('span');
       label.textContent=row.name;
       button.append(label);
     }
     button.onclick=()=>{
       const full=viewer.querySelector('img');
       full.src=src;full.alt=image.alt;viewer.showModal();
     };
     rail.append(button);
   }
   update();
 }
 const samples=window.homeSamples;
 render(samples);
 window.USCI_CATALOG_READY.then(()=>{
   const rows=window.homePhotos||[];
   if(rows.length){custom=true;render(rows)}
 });
})();
