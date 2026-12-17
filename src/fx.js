// ===== import of a Foodics console export (master data, stock levels, recent orders) =====
// The data file is private to the user and is never part of this build.
const FX_OT={1:'محلي',2:'استلام',3:'توصيل',4:'سيارة'};
const FX_APPS=['هنقرستيشن','كيتا','نينجا','ذا شيفز','جاهز','مرسول','تويو','شقردي'];
const fxStamp=utc=>{const d=new Date(String(utc).replace(' ','T')+'Z');return isNaN(d)?localStamp():localStamp(d)};
function importFoodics(D){const M=D.m,O=D.o||[];const keepUsers=S.users.filter(u=>u.owner),keepRoles=S.roles.filter(r=>r.owner),co=S.meta.co;S=blank();S.meta.co=co||{};S.meta.taxInclusive=true;S.meta.source='foodics';
 const map={};const put=(k,o)=>{S[k].push(o);return o};
 M.branches.forEach(([id,name,code,wh])=>put('branches',{id,name,code,warehouse:!!wh}));
 M.taxes.forEach(([id,name,rate,inactive])=>put('taxes',{id,name,rate:+rate,on:OTYPES.filter((t,i)=>!(inactive||[]).includes(i+1))}).on.length===4&&(S.taxes[S.taxes.length-1].on=[]));
 M.taxgroups.forEach(([id,name,code,taxes])=>put('taxgroups',{id,name,code,taxes}));
 M.cats.forEach(([id,name,code])=>put('categories',{id,name,code}));M.icats.forEach(([id,name])=>put('categories',{id,name,code:'',inv:true}));
 M.suppliers.forEach(([id,name,code,contact,phone,email])=>put('suppliers',{id,name,code,contact,phone,email}));
 // unit cost: Foodics gives cost per storage unit in the levels report; Lotex keeps stock and cost per ingredient unit
 const lc={};Object.values(M.levels).forEach(rows=>rows.forEach(([ii,q,c])=>{if(ii>=0&&c>0){const x=lc[ii]||(lc[ii]={q:0,v:0});x.q+=Math.max(q,0.0001);x.v+=Math.max(q,0.0001)*c}}));
 const items=M.items.map(([id,name,sku,barcode,cost,min,su,iu,factor,cm,cat,sups],i)=>{const f=+factor||1;const c=cost?+cost:lc[i]?lc[i].v/lc[i].q:0;
  return put('items',{id,name,code:sku,barcode,cost:r3(c/f),min:r3((+min||0)*f),sunit:su,unit:iu||su,factor:f,costMethod:cm===1?'fixed':'ops',cat,supplier:(sups||[])[0]||'',recipe:[],yield:1})});
 M.modifiers.forEach(([id,name,code])=>put('modifiers',{id,name,code,options:[]}));
 const opts=M.options.map(([id,name,sku,price,mod,ings,active])=>{const o={id,name,price:+price,recipe:ings.filter(x=>x[0]>=0).map(([ii,q])=>({item:items[ii].id,qty:+q})),active:!!active};o.item=o.recipe[0]?o.recipe[0].item:'';o.qty=o.recipe[0]?o.recipe[0].qty:0;const m=byId('modifiers',mod);if(m)m.options.push(o);return o});
 const prods=M.products.map(([id,name,sku,barcode,price,cat,tax,active,pm,sm,cm,cost,prep,cal,ings,mods])=>put('products',{id,name,code:sku,barcode,price:+price,cat,tax,active:!!active,priceMethod:pm===2?'open':'fixed',sellBy:sm===2?'weight':'unit',costMethod:cm===1?'fixed':'ingredients',fcost:+cost||0,prep:+prep||'',cal:+cal||'',
  recipe:ings.filter(x=>x[0]>=0).map(([ii,q,inact])=>{const on=OTYPES.filter((t,k)=>!(inact||[]).includes(k+1));return{item:items[ii].id,qty:+q,on1:on.length===1?on[0]:''}}),mods:mods||[]}));
 M.zones.forEach(([id,name,code,branches])=>put('zones',{id,name,code,fee:0,branches}));
 M.tags.forEach(([id,name,t])=>{const kind={1:'العملاء',2:'الفروع',3:'مواد المخزون'}[t];if(kind)put('tags',{id,name,kind})});
 M.reasons.forEach(([id,name,t])=>put('reasons',{id,name,kind:t===2?'تعديل الكمية':t===3?'هدر':'إرجاع'}));
 keepRoles.forEach(r=>S.roles.push(r));keepUsers.forEach(u=>S.users.push(u));
 const RC=put('roles',{id:uid(),name:'كاشير',perms:['pos','orders','customers','kds','act.discount']}).id;put('roles',{id:uid(),name:'مشرف فرع',perms:['dashboard','pos','orders','customers','kds','items','transfers','counts','waste','r-sales','r-pay','act.return','act.discount','act.approve','act.close']});put('roles',{id:uid(),name:'موظف مخزون',perms:['items','suppliers','purchases','transfers','purchasing','xfers','productions','waste','counts','sheets','qadjust','r-inv','act.close']});
 // orders: replayed through the normal sale flow so recipes deduct stock and invoices are issued
 const B=M.branches.map(b=>b[0]);let n=0,skipped=0;NOINV=true;const sorted=O.slice().sort((a,b)=>a[0]<b[0]?-1:1);
 for(const o of sorted){const[at,bi,type,src,status,num,guests,lines,pays,disc]=o;if(status!==4&&status!==5){skipped++;continue}
  const ls=lines.filter(l=>l[0]>=0&&l[1]>0).map(([pi,q,price,ret,os])=>({kind:'product',pid:prods[pi].id,qty:q,price,mods:os.filter(x=>x[0]>=0).flatMap(([oi,oq])=>Array(Math.max(1,oq|0)).fill(0).map(()=>{const op=opts[oi];return op.recipe.length>1?{name:op.name,price:op.price,recipe:op.recipe}:{name:op.name,price:op.price,item:op.item,qty:op.qty}}))}));
  if(!ls.length){skipped++;continue}const app=(pays||[]).map(p=>p[0]).find(m=>FX_APPS.includes(m));
  try{const ord=placeOrder({noCharges:1,branch:B[bi],type:FX_OT[type]||'محلي',source:app||'كاشير',guests,date:fxStamp(at),lines:ls,discAmt:+disc||0,pay:(pays||[]).length?pays.map(([m,a])=>({method:m||'نقدي',amount:+a})):[{method:'نقدي',amount:0}],kitchen:false,createdBy:'فودكس'});
   ord.num=num;ord.kds={st:'تم التسليم',t0:new Date(ord.date.replace(' ','T')).getTime()};ord.ext='foodics';if(status===5){returnOrder(ord.id,false,'مرتجع من فودكس');ord.returned=ord.date;ord.returnedBy='فودكس'}n++}catch(e){skipped++}}
 NOINV=false;
 // opening balance so that the stock after the replayed orders equals today's Foodics levels
 const first=sorted.length?fxStamp(sorted[0][0]):localStamp();const od=new Date(first.replace(' ','T'));od.setMinutes(od.getMinutes()-1);const ost=localStamp(od);
 const real={};Object.entries(M.levels).forEach(([bi,rows])=>rows.forEach(([ii,q])=>{if(ii>=0)real[B[bi]+'|'+items[ii].id]=(+q||0)*items[ii].factor}));
 const ref=nextRef('OP');for(const b of B)for(const it of items){const want=real[b+'|'+it.id]||0;const have=stock(it.id,b);const d=r3(want-have);if(Math.abs(d)>1e-6)S.moves.push({id:uid(),date:ost,branch:b,item:it.id,qty:d,cost:it.cost,type:'opening',ref})}
 // Foodics ids are long UUIDs repeated in every order line and stock move: swap them for short ids to keep the data small
 const short={};const txt=JSON.stringify(S).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,u=>short[u]||(short[u]=uid()));S=JSON.parse(txt);
 return{orders:n,skipped,items:items.length,products:prods.length}}
