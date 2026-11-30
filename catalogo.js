// Catálogo independiente de US Cellular Import. Los precios se cotizan de forma privada.
window.USCI_PRODUCTS=[];
window.USCI_CART_KEY='usci-cart-v1';
window.USCI_MIN_ORDER_QTY=50;
window.USCI_CATALOG_READY=(async()=>{
 const url='https://hogpmfyvatvoivbbxdrm.supabase.co/rest/v1/catalog_products';
 const key='sb_publishable_QIDIu8x0ZU-SI3JetHy1DQ_rcIMTFio';
 let photoRows=[];
 try{const photoRes=await fetch(url.replace('/catalog_products','/catalog_photo_library')+'?'+new URLSearchParams({select:'model,image_url,sort_order',order:'sort_order.asc',limit:'500'}),{headers:{apikey:key,Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(5000)});if(photoRes.ok){const data=await photoRes.json();if(Array.isArray(data))photoRows=data;}}catch(error){console.warn('Photo library unavailable; using product images',error);}
 const photoMap={};for(const ph of photoRows){if(!ph.model||!ph.image_url||!ph.image_url.includes('/usci-iphone-photos/'))continue;const current=photoMap[ph.model]||'';const isUploaded=ph.image_url.includes('/usci-iphone-photos/');const currentUploaded=current.includes('/usci-iphone-photos/');if(!current||isUploaded&&!currentUploaded)photoMap[ph.model]=ph.image_url;}
 const fallback={'iPhone 11 Pro':'iPhone 11 Pro Max','iPhone 12 Pro':'iPhone 12 Pro Max','iPhone 13 Pro':'iPhone 13 Pro Max','iPhone 14 Pro':'iPhone 14 Pro Max','iPhone 15 Pro':'iPhone 15 Pro Max','iPhone 16 Pro':'iPhone 16 Pro Max','iPhone 17 Pro':'iPhone 17 Pro Max','iPhone 18 Pro':'iPhone 18 Pro Max','iPhone 14 Plus':'iPhone 14','iPhone 15 Plus':'iPhone 15','iPhone 16 Plus':'iPhone 16','iPhone 13 mini':'iPhone 13','iPhone Air':'iPhone 17 Air','iPhone Duo':'iPhone 18 Pro Max','iPhone X':'iPhone 11','iPhone XS':'iPhone 11','iPhone XS Max':'iPhone 11','iPhone XR':'iPhone 11'};
 const all=[];let offset=0;
 for(;;){
  const query=new URLSearchParams({select:'id,name,category,storage,color,price_usd,image_url,description,specifications,benefits,sort_order,created_at',is_active:'eq.true',order:'sort_order.asc,created_at.desc,id.asc',limit:'500',offset:String(offset)});
  const res=await fetch(url+'?'+query,{headers:{apikey:key,Accept:'application/json'},cache:'no-store',...(typeof AbortSignal.timeout==='function'?{signal:AbortSignal.timeout(15000)}:{})});
  if(!res.ok)throw new Error('Catálogo no disponible');
  const rows=await res.json();if(!Array.isArray(rows))throw new Error('Respuesta inválida');
  all.push(...rows);if(rows.length<500)break;offset+=rows.length;
 }
 window.USCI_PRODUCTS.splice(0,window.USCI_PRODUCTS.length,...all.map(r=>({id:r.id,name:r.name,storage:r.storage,priceUsd:Number(r.price_usd),cat:r.category==='sellado'?'sellados':'seminuevos',tag:r.category==='sellado'?'Sellados':'Seminuevos',desc:[r.storage,r.color,r.description].filter(Boolean).join(' · '),pic:photoMap[r.name]||photoMap[fallback[r.name]]||(/^https:\/\//i.test(r.image_url||'')?r.image_url:''),specs:r.specifications||{},benefits:r.benefits||[]})));
 return true;
})().catch(error=>{console.error('USCI catalog',error);return false;});

window.USCI_PRICE=p=>Number.isFinite(p?.priceUsd)&&p.priceUsd>0?'USD '+p.priceUsd.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'Consultar precio';
