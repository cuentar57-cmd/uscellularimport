// Catálogo independiente de US Cellular Import. Los precios se cotizan de forma privada.
window.USCI_PRODUCTS=[];
window.USCI_CART_KEY='usci-cart-v1';
window.USCI_MIN_ORDER_QTY=50;
window.USCI_CATALOG_READY=(async()=>{
 const url='https://hogpmfyvatvoivbbxdrm.supabase.co/rest/v1/catalog_products';
 const key='sb_publishable_QIDIu8x0ZU-SI3JetHy1DQ_rcIMTFio';
 const all=[];let offset=0;
 for(;;){
  const query=new URLSearchParams({select:'id,name,category,storage,color,price_usd,image_url,description,specifications,benefits,sort_order,created_at',is_active:'eq.true',order:'sort_order.asc,created_at.desc,id.asc',limit:'500',offset:String(offset)});
  const res=await fetch(url+'?'+query,{headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw new Error('Catálogo no disponible');
  const rows=await res.json();if(!Array.isArray(rows))throw new Error('Respuesta inválida');
  all.push(...rows);if(rows.length<500)break;offset+=rows.length;
 }
 window.USCI_PRODUCTS.splice(0,window.USCI_PRODUCTS.length,...all.map(r=>({id:r.id,name:r.name,storage:r.storage,priceUsd:Number(r.price_usd),cat:r.category==='sellado'?'sellados':'seminuevos',tag:r.category==='sellado'?'Sellados':'Seminuevos',desc:[r.storage,r.color,r.description].filter(Boolean).join(' · '),pic:/^https:\/\//i.test(r.image_url||'')?r.image_url:'',specs:r.specifications||{},benefits:r.benefits||[]})));
 return true;
})().catch(error=>{console.error('USCI catalog',error);return false;});

window.USCI_PRICE=p=>Number.isFinite(p?.priceUsd)&&p.priceUsd>0?'USD '+p.priceUsd.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'Consultar precio';
