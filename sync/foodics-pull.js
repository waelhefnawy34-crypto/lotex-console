// Runs inside a signed-in Foodics Console tab (console.foodics.com). Read-only: it only lists data.
// window.__lxPull(day) -> compact data (same shape as fx.js importFoodics/fxSync) for business day `day` (YYYY-MM-DD).
window.__lxPull=async function(day,log=console.log){
 const tk=(document.querySelector('meta[name="csrf-token"]')||{}).content;const H={Accept:'application/json','X-Requested-With':'XMLHttpRequest','X-CSRF-TOKEN':tk};
 const q=(url,params)=>{const s=new URLSearchParams({url});for(const[k,v]of Object.entries(params||{}))(Array.isArray(v)?v:[v]).forEach(x=>s.append(k,x));return s};
 const get=async(path,url,params)=>{for(let t=0;t<4;t++){const r=await fetch(path+'?'+q(url,params),{headers:H,credentials:'include'});if(r.ok)return r.json();if(r.status===401||r.status===419)throw new Error('انتهت جلسة فودكس، سجّل الدخول من جديد');await new Promise(z=>setTimeout(z,1500*(t+1)))}throw new Error('تعذّر جلب '+url)};
 const all=async(url,params,path='/core-api/listing')=>{const out=[];for(let p=1;p<500;p++){const j=await get(path,url,{...params,page:p});const d=j.data||[];out.push(...d);if(!d.length||!(j.links&&j.links.next)&&!(j.meta&&j.meta.last_page>p))break}return out};
 const W=await all('/warehouses',{'filters[is_deleted]':'false'},'/core-api/select-listing'),BR=await all('/branches',{'filters[is_deleted]':'false'},'/core-api/select-listing');
 const branches=[...BR.map(b=>[b.id,b.name,b.reference||'',0]),...W.map(w=>[w.id,w.name,w.reference||'',1])];const bix={};branches.forEach((b,i)=>bix[b[0]]=i);log('branches',branches.length);
 const taxes=(await all('/taxes')).map(t=>[t.id,t.name,+t.rate,t.inactive_in_order_types||[]]);
 const taxgroups=(await all('/tax_groups',{'include[]':'taxes'})).map(g=>[g.id,g.name,g.reference||'',(g.taxes||[]).map(t=>t.id)]);
 const cats=(await all('/categories')).filter(c=>!c.deleted_at).map(c=>[c.id,c.name,c.reference||'']);
 const icats=(await all('/inventory_item_categories')).filter(c=>!c.deleted_at).map(c=>[c.id,c.name]);
 const suppliers=(await all('/suppliers')).filter(c=>!c.deleted_at).map(s=>[s.id,s.name,s.code||'',s.contact_name||'',s.phone||'',s.email||'']);
 const RI=(await all('/inventory_items',{'include[]':['category','suppliers']})).filter(i=>!i.deleted_at);const iix={};RI.forEach((it,i)=>iix[it.id]=i);
 const items=RI.map(i=>[i.id,i.name,i.sku||'',i.barcode||'',+i.cost||0,+i.minimum_level||0,i.storage_unit||'',i.ingredient_unit||'',+i.storage_to_ingredient_factor||1,i.costing_method,i.category?i.category.id:'',(i.suppliers||[]).map(s=>s.id)]);log('items',items.length);
 const ing=list=>(list||[]).filter(x=>x.id in iix).map(x=>[iix[x.id],+(x.pivot&&x.pivot.quantity)||0,(x.pivot&&x.pivot.inactive_in_order_types)||[]]);
 const modifiers=(await all('/modifiers')).filter(m=>!m.deleted_at).map(m=>[m.id,m.name,m.reference||'']);
 const RO=(await all('/modifier_options',{'include[]':['modifier','ingredients']})).filter(o=>!o.deleted_at);const oix={};RO.forEach((o,i)=>oix[o.id]=i);
 const options=RO.map(o=>[o.id,o.name,o.sku||'',+o.price||0,o.modifier?o.modifier.id:'',ing(o.ingredients).map(x=>[x[0],x[1]]),o.is_active?1:0]);
 const RP=(await all('/products',{'include[]':['ingredients','modifiers','category','tax_group']})).filter(p=>!p.deleted_at);const pix={};RP.forEach((p,i)=>pix[p.id]=i);
 const products=RP.map(p=>[p.id,p.name,p.sku||'',p.barcode||'',+p.price||0,p.category?p.category.id:'',p.tax_group?p.tax_group.id:'',p.is_active?1:0,p.pricing_method,p.selling_method,p.costing_method,+p.cost||0,+p.preparation_time||0,+p.calories||0,ing(p.ingredients),(p.modifiers||[]).map(m=>m.id)]);log('products',products.length);
 const zones=(await all('/delivery_zones',{'include[]':'branches'})).filter(z=>!z.deleted_at).map(z=>[z.id,z.name,z.reference||'',(z.branches||[]).map(b=>b.id)]);
 const tags=(await all('/tags')).filter(t=>!t.deleted_at).map(t=>[t.id,t.name,t.type]);
 const reasons=(await all('/reasons')).filter(t=>!t.deleted_at).map(t=>[t.id,t.name,t.type]);
 // stock levels per branch/warehouse (storage units, cost per storage unit)
 const levels={};for(const b of branches){const rows=[];for(let p=1;p<200;p++){const r=await fetch('/reports-api/reading',{method:'POST',headers:{...H,'Content-Type':'application/json'},credentials:'include',body:JSON.stringify({url:'/inventory-levels',filters:{branches:[b[0]]},page:p})});if(!r.ok)throw new Error('تعذّر جلب مستويات المخزون');const j=await r.json();const d=j.data||[];d.forEach(x=>{if(x.inventory_item_id in iix)rows.push([iix[x.inventory_item_id],+x.quantity||0,+x.cost_per_unit||0])});if(!d.length||!(j.links&&j.links.next)&&!(j.meta&&j.meta.last_page>p))break}levels[bix[b[0]]]=rows}log('levels done');
 // orders of the business day (filters are exclusive on both ends)
 const d0=new Date(day+'T12:00:00Z'),f=n=>{const x=new Date(d0);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
 const RS=await all('/orders',{'filters[business_date_after]':f(-1),'filters[business_date_before]':f(1),'include[]':['branch','products.product','products.options.modifier_option','payments.payment_method']});
 const o=RS.filter(x=>x.business_date===day&&x.branch&&x.branch.id in bix).map(x=>[(x.opened_at||x.created_at),bix[x.branch.id],x.type,x.source,x.status,x.number,x.guests||1,
  (x.products||[]).map(l=>[l.product&&l.product.id in pix?pix[l.product.id]:-1,+l.quantity||0,+l.unit_price||0,+l.returned_quantity||0,(l.options||[]).map(op=>[op.modifier_option&&op.modifier_option.id in oix?oix[op.modifier_option.id]:-1,+op.quantity||1])]),
  (x.payments||[]).map(p=>[p.payment_method?p.payment_method.name:'',+p.amount||0]),+x.discount_amount||0,+x.total_price||0,x.id]);log('orders',o.length);
 return{day,m:{v:1,branches,taxes,taxgroups,cats,icats,items,suppliers,modifiers,options,products,zones,tags,reasons,levels},o}};
