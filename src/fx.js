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

// ===== daily incremental sync from Foodics (same compact format as importFoodics, orders carry their total at [10] and Foodics id at [11]) =====
// Updates master data in place (matched by Foodics id, then code, then name), adds only orders not seen before,
// then posts "تسوية فودكس" moves so every branch's stock equals the Foodics stock level.
function fxSync(D){const M=D.m,O=D.o||[];const fx=S.meta.fx||(S.meta.fx={map:{}});const map=fx.map||(fx.map={});const st={added:0,updated:0,orders:0,skipped:0,adj:0};const ch=new Set(['meta']);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(!S.meta.taxInclusive){S.meta.taxInclusive=true}S.meta.source=S.meta.source||'foodics';
 // reference counters must be above every ref already used (they were found reset), and synced orders get their own ref
 {const mx={};for(const k of KEYS){const L=S[k];if(!Array.isArray(L))continue;for(const r of L){const m=/^([A-Z]+)-(\d+)$/.exec((r&&r.ref)||'');if(m)mx[m[1]]=Math.max(mx[m[1]]||0,+m[2])}}
  const sq=S.meta.seq||(S.meta.seq={});for(const p in mx)if((sq[p]||0)<mx[p])sq[p]=mx[p];
  const cnt={};S.orders.forEach(o=>cnt[o.ref]=(cnt[o.ref]||0)+1);
  for(const o of S.orders)if(o.fxid&&cnt[o.ref]>1){const old=o.ref,nr=nextRef('OR');for(const m of S.moves)if(m.ref===old&&m.date===o.date&&(m.type==='sale'||m.type==='return'))m.ref=nr;cnt[old]--;o.ref=nr;st.reref=(st.reref||0)+1;ch.add('orders');ch.add('moves')}}
 for(const k of KEYS){const L=S[k];if(!Array.isArray(L))continue;const seen=new Set();const keep=L.filter(r=>!r||!r.id||(seen.has(r.id)?false:(seen.add(r.id),true)));if(keep.length!==L.length){S[k]=keep;ch.add(k)}}
 const up=(k,fid,code,name,obj,pred)=>{let r=map[fid]&&byId(k,map[fid]);const ok=x=>!x.deleted&&(!pred||pred(x));if(!r&&code)r=S[k].find(x=>x.code===code&&ok(x));if(!r&&name)r=S[k].find(x=>x.name===name&&ok(x));
  if(r){const was=JSON.stringify(r);Object.assign(r,obj);if(JSON.stringify(r)!==was){st.updated++;ch.add(k)}}else{r={id:uid(),created:localStamp(),...obj};S[k].push(r);st.added++;ch.add(k)}map[fid]=r.id;return r};
 const L=fid=>map[fid]||'';
 const B=M.branches.map(([id,name,code,wh])=>up('branches',id,code,name,{name,code,warehouse:!!wh}).id);
 M.taxes.forEach(([id,name,rate,inactive])=>{const on=OTYPES.filter((t,i)=>!(inactive||[]).includes(i+1));up('taxes',id,'',name,{name,rate:+rate,on:on.length===4?[]:on})});
 M.taxgroups.forEach(([id,name,code,taxes])=>up('taxgroups',id,code,name,{name,code,taxes:taxes.map(L).filter(Boolean)}));
 M.cats.forEach(([id,name,code])=>up('categories',id,code,name,{name,code},x=>!x.inv));
 const ic=S.icats?'icats':'categories';M.icats.forEach(([id,name])=>up(ic,id,'',name,ic==='icats'?{name}:{name,code:'',inv:true}));
 M.suppliers.forEach(([id,name,code,contact,phone,email])=>up('suppliers',id,code,name,{name,code,contact,phone,email}));
 const lc={};Object.values(M.levels).forEach(rows=>rows.forEach(([ii,q,c])=>{if(ii>=0&&c>0){const x=lc[ii]||(lc[ii]={q:0,v:0});x.q+=Math.max(q,0.0001);x.v+=Math.max(q,0.0001)*c}}));
 const items=M.items.map(([id,name,sku,barcode,cost,min,su,iu,factor,cm,cat,sups],i)=>{const f=+factor||1;const c=cost?+cost:lc[i]?lc[i].v/lc[i].q:null;const o={name,code:sku,barcode,min:r3((+min||0)*f),sunit:su,unit:iu||su,factor:f,costMethod:cm===1?'fixed':'ops',cat:L(cat),supplier:L((sups||[])[0])};if(c!=null)o.cost=r3(c/f);
  const r=up('items',id,sku,name,o);if(!r.recipe)r.recipe=[];if(!r.yield)r.yield=1;if(r.cost==null)r.cost=0;return r});
 const mods=M.modifiers.map(([id,name,code])=>{const m=up('modifiers',id,code,name,{name,code});if(!m.options)m.options=[];return m});
 const opts=M.options.map(([id,name,sku,price,mod,ings,active])=>{const m=byId('modifiers',L(mod));const recipe=ings.filter(x=>x[0]>=0).map(([ii,q])=>({item:items[ii].id,qty:+q}));const v={name,price:+price,recipe,active:!!active,item:recipe[0]?recipe[0].item:'',qty:recipe[0]?recipe[0].qty:0};
  if(!m)return v;let o=m.options.find(x=>x.fid===id)||m.options.find(x=>!x.fid&&x.name===name);if(o){if(!same({...o,...v},o)){Object.assign(o,v);ch.add('modifiers')}}else{o={id:uid(),fid:id,...v};m.options.push(o);ch.add('modifiers')}o.fid=id;return o});
 const prods=M.products.map(([id,name,sku,barcode,price,cat,tax,active,pm,sm,cm,cost,prep,cal,ings,pmods])=>{
  const recipe=ings.filter(x=>x[0]>=0).map(([ii,q,inact])=>{const on=OTYPES.filter((t,k)=>!(inact||[]).includes(k+1));return{item:items[ii].id,qty:+q,on1:on.length===1?on[0]:''}});
  const p=up('products',id,sku,name,{name,code:sku,barcode,price:+price,cat:L(cat),tax:L(tax),active:!!active,priceMethod:pm===2?'open':'fixed',sellBy:sm===2?'weight':'unit',costMethod:cm===1?'fixed':'ingredients',fcost:+cost||0,prep:+prep||'',cal:+cal||'',mods:(pmods||[]).map(L).filter(Boolean)});
  // keep a recipe edited in Lotex (lines with order-type chips) unless Foodics changed the ingredients
  const key=JSON.stringify(recipe.map(l=>[l.item,l.qty]));if(p.fxr!==key){p.recipe=recipe;p.fxr=key;ch.add('products')}return p});
 // orders: skip the ones already in Lotex (by Foodics id, or branch+number+time for the first import)
 const seen=new Set();for(const o of S.orders){if(o.fxid)seen.add(o.fxid);if(o.ext==='foodics')seen.add(o.branch+'|'+o.num+'|'+o.date)}
 const sorted=O.slice().sort((a,b)=>a[0]<b[0]?-1:1);NOINV=true;GUARD_OFF=(typeof GUARD_OFF==='number'?GUARD_OFF:0)+1;
 try{for(const o of sorted){const[at,bi,type,src,status,num,guests,lines,pays,disc,tot,fid]=o;const date=fxStamp(at);
  if(status!==4&&status!==5){st.skipped++;continue}
  // an order synced earlier with a different total (e.g. before prices were treated as tax-inclusive) is replaced once
  if(fid&&seen.has(fid)){const ex=S.orders.find(x=>x.fxid===fid);if(ex&&ex.fxtot!==tot&&Math.abs((ex.total||0)-(+tot||0))>0.05){const ref=ex.ref;S.orders.splice(S.orders.indexOf(ex),1);S.moves=S.moves.filter(m=>!(m.ref===ref&&m.date===ex.date&&(m.type==='sale'||m.type==='return')));seen.delete(fid);seen.delete(ex.branch+'|'+ex.num+'|'+ex.date);st.fixed=(st.fixed||0)+1;ch.add('orders');ch.add('moves')}}
  if((fid&&seen.has(fid))||seen.has(B[bi]+'|'+num+'|'+date)){const ex=S.orders.find(x=>x.fxid===fid||(x.ext==='foodics'&&x.branch===B[bi]&&x.num===num&&x.date===date));if(ex&&status===5&&ex.status==='تم'){returnOrder(ex.id,false,'مرتجع من فودكس');ex.returnedBy='فودكس';ch.add('orders');ch.add('moves')}if(ex&&fid&&!ex.fxid){ex.fxid=fid;ch.add('orders')}continue}
  const ls=lines.filter(l=>l[0]>=0&&l[1]>0).map(([pi,q,price,ret,os])=>({kind:'product',pid:prods[pi].id,qty:q,price,mods:os.filter(x=>x[0]>=0).flatMap(([oi,oq])=>Array(Math.max(1,oq|0)).fill(0).map(()=>{const op=opts[oi];return op.recipe.length>1?{name:op.name,price:op.price,recipe:op.recipe}:{name:op.name,price:op.price,item:op.item,qty:op.qty}}))}));
  if(!ls.length){st.skipped++;continue}const app=(pays||[]).map(p=>p[0]).find(m=>FX_APPS.includes(m));
  try{const ord=placeOrder({noCharges:1,branch:B[bi],type:FX_OT[type]||'محلي',source:app||'كاشير',guests,date,lines:ls,discAmt:+disc||0,pay:(pays||[]).length?pays.map(([m,a])=>({method:m||'نقدي',amount:+a})):[{method:'نقدي',amount:0}],kitchen:false,createdBy:'فودكس'});
   ord.num=num;ord.kds={st:'تم التسليم',t0:new Date(ord.date.replace(' ','T')).getTime()};ord.ext='foodics';if(fid){ord.fxid=fid;ord.fxtot=tot;seen.add(fid)}if(status===5){returnOrder(ord.id,false,'مرتجع من فودكس');ord.returned=ord.date;ord.returnedBy='فودكس'}st.orders++;ch.add('orders');ch.add('moves')}catch(e){st.skipped++}}
 }finally{NOINV=false;GUARD_OFF--}
 // stock: Foodics also records purchases, transfers, waste and counts; post the difference so Lotex shows the same levels
 if(M.levels&&Object.keys(M.levels).length){const real={};Object.entries(M.levels).forEach(([bi,rows])=>rows.forEach(([ii,q])=>{if(ii>=0)real[B[bi]+'|'+items[ii].id]=(+q||0)*items[ii].factor}));
  const have={};for(const m of S.moves){if(m.type==='sinv')continue;const k=m.branch+'|'+m.item;have[k]=(have[k]||0)+m.qty}
  let ref='';const date=localStamp();const lb=new Set(Object.keys(M.levels).map(bi=>B[bi]));
  for(const b of lb)for(const it of items){const k=b+'|'+it.id;const d=r3((real[k]||0)-(have[k]||0));if(Math.abs(d)>1e-6){ref=ref||nextRef('FX');S.moves.push({id:uid(),date,branch:b,item:it.id,qty:d,cost:it.cost,type:'fxsync',ref});st.adj++;ch.add('moves')}}}
 fx.last=localStamp();fx.lastStats=st;fx.lastDay=D.day||'';(fx.log||(fx.log=[])).push({at:fx.last,day:fx.lastDay,...st});if(fx.log.length>60)fx.log.splice(0,fx.log.length-60);
 persist(...ch);return st}
// The Foodics tab opens Lotex and posts the pulled data here (only from the Foodics console, only for the signed-in owner)
window.addEventListener('message',async e=>{if(e.origin!=='https://console.foodics.com'||!e.data||e.data.lotexFx!==1)return;const reply=m=>{try{e.source.postMessage({lotexFxAck:1,...m},e.origin)}catch(x){}};
 const loaded=()=>!!(S.branches&&S.branches.length)&&(!window.LOTEX_SB||/^متصل/.test(syncState));
 if(e.data.ping)return reply({ready:loaded(),owner:!!(typeof curUser==='function'?(curUser()||{}).owner:true)});
 try{if(typeof curUser==='function'&&!(curUser()||{}).owner)throw new Error('المزامنة لحساب المالك فقط');if(!loaded())throw new Error('البرنامج لسه بيحمّل البيانات من السحابة');window.__lxSyncing=1;const st=fxSync(e.data.D);if(typeof render==='function')render();clearTimeout(saveT);await flush();reply({ok:1,st,sync:syncState})}catch(err){reply({error:String(err.message||err)})}finally{window.__lxSyncing=0}});
