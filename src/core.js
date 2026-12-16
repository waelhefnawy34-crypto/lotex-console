// ===== Lotex core: data model and business rules (no DOM) =====
const KEYS=['branches','taxes','categories','items','suppliers','products','modifiers','combos','customers','promos','zones','reasons','orders','purchases','transfers','counts','productions','waste','moves'];
let S=blank();
function blank(){const o={};KEYS.forEach(k=>o[k]=[]);o.meta={seq:{}};return o}
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const r2=n=>Math.round((+n||0)*100)/100;
const r3=n=>Math.round((+n||0)*1000)/1000;
function localDate(d=new Date()){const p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function localStamp(d=new Date()){const p=n=>String(n).padStart(2,'0');return localDate(d)+' '+p(d.getHours())+':'+p(d.getMinutes())}
function nextRef(prefix){const s=S.meta.seq;s[prefix]=(s[prefix]||0)+1;return prefix+'-'+String(s[prefix]).padStart(5,'0')}
const byId=(k,id)=>S[k].find(x=>x.id===id);
const nameOf=(k,id)=>(byId(k,id)||{}).name||'';

// ---- stock ledger ----
function stock(item,branch){let q=0;for(const m of S.moves)if(m.item===item&&(!branch||m.branch===branch))q+=m.qty;return r3(q)}
function move(branch,item,qty,type,ref,date){if(!qty)return;const it=byId('items',item);S.moves.push({id:uid(),date:date||localStamp(),branch,item,qty:r3(qty),cost:it?it.cost:0,type,ref})}
// weighted average cost on incoming stock
function inbound(branch,item,qty,unitCost,type,ref,date){const it=byId('items',item);if(!it)return;const have=Math.max(0,stock(item));const tot=have+qty;if(tot>0)it.cost=r3((have*it.cost+qty*unitCost)/tot);move(branch,item,qty,type,ref,date)}

// ---- recipes and costing ----
// returns map item->qty consumed for one unit of a product
function productUsage(pid,mult=1,acc={}){const p=byId('products',pid);if(!p)return acc;for(const l of p.recipe||[])acc[l.item]=(acc[l.item]||0)+l.qty*mult;return acc}
function usageCost(acc){let c=0;for(const k in acc){const it=byId('items',k);if(it)c+=it.cost*acc[k]}return r2(c)}
function productCost(pid){return usageCost(productUsage(pid))}
function itemRecipeCost(it){let c=0;for(const l of it.recipe||[]){const x=byId('items',l.item);if(x)c+=x.cost*l.qty}return c/(it.yield||1)}
function lineUsage(l){const acc={};if(l.kind==='combo'){const c=byId('combos',l.pid);(c?c.products:[]).forEach(p=>productUsage(p,l.qty,acc))}else productUsage(l.pid,l.qty,acc);
 for(const o of l.mods||[])if(o.item)acc[o.item]=(acc[o.item]||0)+(o.qty||0)*l.qty;return acc}

// ---- sales ----
// draft: {branch,customer,source,zone,promo,date,lines:[{kind,pid,qty,mods:[{name,price,item,qty}]}],pay:[{method,amount}]}
function priceOrder(d){let sub=0,tax=0;const lines=d.lines.map(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);const unit=(src?+src.price:0)+(l.mods||[]).reduce((a,o)=>a+(+o.price||0),0);const gross=r2(unit*l.qty);sub+=gross;return{...l,name:src?src.name:'?',unit:r2(unit),gross}});
 const pr=d.promo?byId('promos',d.promo):null;let disc=0;if(pr&&pr.active)disc=pr.type==='percent'?r2(sub*pr.value/100):Math.min(sub,+pr.value);
 const ratio=sub?(sub-disc)/sub:0;
 lines.forEach(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);const t=byId('taxes',src&&src.tax);const rate=t?+t.rate:0;l.tax=r2(l.gross*ratio*rate/100);tax+=l.tax});
 const z=d.zone?byId('zones',d.zone):null;const fee=z?+z.fee:0;
 return{lines,sub:r2(sub),disc:r2(disc),tax:r2(tax),fee:r2(fee),total:r2(sub-disc+tax+fee)}}
function placeOrder(d){const p=priceOrder(d);if(!p.lines.length)throw new Error('الطلب فارغ');const ref=nextRef('OR');const date=d.date||localStamp();let cost=0;
 for(const l of p.lines){const acc=lineUsage(l);l.cost=usageCost(acc);cost+=l.cost;for(const k in acc)move(d.branch,k,-acc[k],'sale',ref,date)}
 const pay=(d.pay&&d.pay.length)?d.pay.map(x=>({...x,amount:+x.amount||p.total})):[{method:'نقدي',amount:p.total}];
 const o={id:uid(),ref,branch:d.branch,customer:d.customer||'',source:d.source||'كاشير',zone:d.zone||'',promo:d.promo||'',date,status:'تم',...p,cost:r2(cost),pay,refund:0};
 S.orders.push(o);
 if(o.customer){const c=byId('customers',o.customer);if(c){const paid=pay.filter(x=>x.method!=='آجل').reduce((a,x)=>a+ +x.amount,0);c.balance=r2((+c.balance||0)-(o.total-paid))}}
 return o}
function returnOrder(id,restock,reason){const o=byId('orders',id);if(!o||o.status!=='تم')throw new Error('لا يمكن إرجاع هذا الطلب');o.status='مرتجع';o.refund=o.total;o.reason=reason||'';
 if(restock)for(const m of S.moves.filter(m=>m.ref===o.ref&&m.type==='sale'))move(m.branch,m.item,-m.qty,'return',o.ref);return o}

// ---- purchasing, transfers, counts, production, waste ----
function receivePurchase(id){const po=byId('purchases',id);if(!po||po.status!=='مسودة')throw new Error('الطلب ليس مسودة');for(const l of po.lines)inbound(po.branch,l.item,+l.qty,+l.cost,'purchase',po.ref);po.status='مستلم';po.received=localStamp();return po}
function poTotal(po){return r2(po.lines.reduce((a,l)=>a+l.qty*l.cost,0))}
function sendTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='مسودة')throw new Error('التحويل ليس مسودة');if(t.from===t.to)throw new Error('اختر مستودعًا ووجهة مختلفين');if(!t.lines.length)throw new Error('أضف مواد للتحويل');
 if(!t.ref)t.ref=nextRef('TO');t.date=t.date||localDate();for(const l of t.lines)move(t.from,l.item,-l.qty,'transfer-out',t.ref);t.status='معلق';t.sent=localStamp();return t}
function acceptTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='معلق')throw new Error('التحويل ليس معلقًا');for(const l of t.lines)move(t.to,l.item,+l.qty,'transfer-in',t.ref);t.status='مقبول';t.done=localStamp();return t}
function rejectTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='معلق')throw new Error('التحويل ليس معلقًا');for(const l of t.lines)move(t.from,l.item,+l.qty,'transfer-back',t.ref);t.status='مرفوض';t.done=localStamp();return t}
function closeTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='مقبول')throw new Error('يُغلق التحويل بعد قبوله');t.status='مغلق';t.closed=localStamp();return t}
function completeTransfer(id){sendTransfer(id);acceptTransfer(id);return closeTransfer(id)}
function newCount(branch){const c={id:uid(),ref:nextRef('IC'),branch,status:'مسودة',date:localDate(),created:localStamp(),lines:S.items.filter(i=>!i.deleted).map(i=>({item:i.id,expected:stock(i.id,branch),counted:stock(i.id,branch)}))};S.counts.push(c);return c}
function closeCount(id){const c=byId('counts',id);if(!c||c.status!=='مسودة')throw new Error('الجرد مغلق');let v=0;
 for(const l of c.lines){l.expected=stock(l.item,c.branch);const diff=r3(l.counted-l.expected);l.diff=diff;const it=byId('items',l.item);l.value=r2(diff*(it?it.cost:0));v+=l.value;move(c.branch,l.item,diff,'count',c.ref)}
 c.status='مغلق';c.variance=r2(v);c.closed=localStamp();return c}
function produce(branch,item,qty){const it=byId('items',item);if(!it||!(it.recipe||[]).length)throw new Error('المادة ليس لها وصفة إنتاج');const ref=nextRef('PR');const f=qty/(it.yield||1);let cost=0;
 for(const l of it.recipe){const x=byId('items',l.item);cost+=(x?x.cost:0)*l.qty*f;move(branch,l.item,-l.qty*f,'production-use',ref)}
 inbound(branch,item,qty,qty?cost/qty:0,'production',ref);const p={id:uid(),ref,branch,item,qty,cost:r2(cost),date:localStamp()};S.productions.push(p);return p}
function recordWaste(branch,item,qty,reason){const it=byId('items',item);const ref=nextRef('WS');move(branch,item,-qty,'waste',ref);const w={id:uid(),ref,branch,item,qty,reason,value:r2(qty*(it?it.cost:0)),date:localStamp()};S.waste.push(w);return w}

// ---- analytics ----
function ordersIn(from,to,branch){return S.orders.filter(o=>o.date.slice(0,10)>=from&&o.date.slice(0,10)<=to&&(!branch||o.branch===branch))}
function kpis(list){const ok=list.filter(o=>o.status==='تم');const net=ok.reduce((a,o)=>a+o.sub-o.disc,0);const cost=ok.reduce((a,o)=>a+o.cost,0);
 return{orders:list.length,net:r2(net),payments:r2(list.reduce((a,o)=>a+(o.status==='تم'?o.total:0),0)),refund:r2(list.reduce((a,o)=>a+(o.refund||0),0)),disc:r2(list.reduce((a,o)=>a+o.disc,0)),tax:r2(ok.reduce((a,o)=>a+o.tax,0)),cost:r2(cost),margin:net?r2((net-cost)/net*100):0,foodcost:net?r2(cost/net*100):0}}
function groupSum(list,keyFn,valFn){const m={};for(const x of list){const k=keyFn(x);m[k]=(m[k]||0)+valFn(x)}return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function productSales(list){const m={};for(const o of list)if(o.status==='تم'){const ratio=o.sub?(o.sub-o.disc)/o.sub:0;for(const l of o.lines){const k=l.kind+':'+l.pid;const r=m[k]||(m[k]={name:l.name,qty:0,sales:0,cost:0});r.qty+=l.qty;r.sales+=l.gross*ratio;r.cost+=l.cost||0}}
 return Object.values(m).map(r=>({...r,sales:r2(r.sales),cost:r2(r.cost),profit:r2(r.sales-r.cost),pct:r.sales?r2(r.cost/r.sales*100):0})).sort((a,b)=>b.sales-a.sales)}

// ---- demo data ----
function seedDemo(now=new Date()){S=blank();let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const pick=a=>a[Math.floor(rnd()*a.length)];
 const add=(k,o)=>{o.id=o.id||uid();S[k].push(o);return o.id};
 const B=['الفرع الرئيسي','فرع العليا','عربة الطعام','المخزن المركزي'].map(n=>add('branches',{name:n}));
 const T15=add('taxes',{name:'ضريبة القيمة المضافة 15%',rate:15}),T0=add('taxes',{name:'معفى',rate:0});
 const C={};[['مشروبات ساخنة'],['مشروبات باردة'],['حلويات'],['ساندويتشات'],['مواد خام'],['مواد مصنعة']].forEach(([n])=>C[n]=add('categories',{name:n}));
 const I={};let ic=0;const item=(n,cat,unit,cost,min)=>I[n]=add('items',{name:n,code:'IT-'+String(++ic).padStart(4,'0'),cat:C[cat],unit,cost,min,recipe:[],yield:1});
 item('بن إسبريسو','مواد خام','كجم',95,3);item('حليب طازج','مواد خام','لتر',6.5,20);item('سكر','مواد خام','كجم',4,5);item('شوكولاتة سائلة','مواد خام','لتر',38,2);
 item('أكواب ورقية','مواد خام','حبة',0.35,300);item('ثلج','مواد خام','كجم',1.2,20);item('خبز توست','مواد خام','حبة',0.6,60);item('جبن شيدر','مواد خام','كجم',42,3);
 item('صدر دجاج','مواد خام','كجم',28,5);item('دقيق','مواد خام','كجم',3,10);item('زبدة','مواد خام','كجم',36,3);item('بيض','مواد خام','حبة',0.7,60);item('شاي','مواد خام','كجم',60,1);
 item('عجينة كرواسون','مواد مصنعة','حبة',0,30);const cr=byId('items',I['عجينة كرواسون']);cr.recipe=[{item:I['دقيق'],qty:2},{item:I['زبدة'],qty:1},{item:I['بيض'],qty:6}];cr.yield=40;
 const sup=[['شركة البن الذهبي','0551112233'],['ألبان المراعي للتوزيع','0552223344'],['مؤسسة التموين الشامل','0553334455']].map(([n,p])=>add('suppliers',{name:n,phone:p,email:''}));
 let sk=0;const prod=(n,cat,price,rec,mods=[])=>add('products',{name:n,code:'sk-'+String(++sk).padStart(4,'0'),cat:C[cat],price,tax:T15,active:true,recipe:rec.map(([i,q])=>({item:I[i],qty:q})),mods});
 const M1=add('modifiers',{name:'الحليب',options:[{name:'حليب إضافي',price:2,item:I['حليب طازج'],qty:0.1},{name:'بدون حليب',price:0,item:'',qty:0}]});
 const M2=add('modifiers',{name:'الإضافات',options:[{name:'شوت إسبريسو',price:4,item:I['بن إسبريسو'],qty:0.018},{name:'صوص شوكولاتة',price:3,item:I['شوكولاتة سائلة'],qty:0.03}]});
 const P={};[['إسبريسو','مشروبات ساخنة',10,[['بن إسبريسو',0.018],['أكواب ورقية',1]],[M2]],['لاتيه','مشروبات ساخنة',16,[['بن إسبريسو',0.018],['حليب طازج',0.25],['أكواب ورقية',1]],[M1,M2]],
  ['كابتشينو','مشروبات ساخنة',15,[['بن إسبريسو',0.018],['حليب طازج',0.2],['أكواب ورقية',1]],[M1,M2]],['موكا','مشروبات ساخنة',18,[['بن إسبريسو',0.018],['حليب طازج',0.2],['شوكولاتة سائلة',0.04],['أكواب ورقية',1]],[M1]],
  ['شاي','مشروبات ساخنة',7,[['شاي',0.005],['سكر',0.01],['أكواب ورقية',1]]],['آيس لاتيه','مشروبات باردة',19,[['بن إسبريسو',0.018],['حليب طازج',0.25],['ثلج',0.2],['أكواب ورقية',1]],[M1,M2]],
  ['آيس موكا','مشروبات باردة',21,[['بن إسبريسو',0.018],['حليب طازج',0.2],['شوكولاتة سائلة',0.05],['ثلج',0.2],['أكواب ورقية',1]]],
  ['كرواسون زبدة','حلويات',9,[['عجينة كرواسون',1]]],['ساندويتش دجاج','ساندويتشات',24,[['خبز توست',2],['صدر دجاج',0.12],['جبن شيدر',0.03]]],['توست جبن','ساندويتشات',14,[['خبز توست',2],['جبن شيدر',0.05],['زبدة',0.01]]]
 ].forEach(a=>P[a[0]]=prod(...a));
 const CB=add('combos',{name:'فطور لاتيه وكرواسون',price:22,tax:T15,products:[P['لاتيه'],P['كرواسون زبدة']]});
 const cust=[['عبدالله السبيعي','0501234567'],['نورة القحطاني','0502345678'],['فهد الدوسري','0503456789'],['سارة العتيبي','0504567890'],['خالد الشهري','0505678901'],['ريم الزهراني','0506789012']].map(([n,p])=>add('customers',{name:n,phone:p,email:'',balance:0,black:false,deleted:false}));
 const PR=add('promos',{name:'خصم الصباح 10%',type:'percent',value:10,active:true});add('promos',{name:'خصم 5 ريال',type:'fixed',value:5,active:false});
 const Z=[['حي الملقا',8],['حي النرجس',10],['حي الياسمين',12]].map(([n,f])=>add('zones',{name:n,fee:f}));
 [['خطأ في الطلب','إرجاع'],['تأخر التوصيل','إرجاع'],['انتهاء صلاحية','هدر'],['تلف أثناء التحضير','هدر'],['فرق جرد','جرد']].forEach(([n,k])=>add('reasons',{name:n,kind:k}));
 const day=o=>{const d=new Date(now);d.setDate(d.getDate()-o);return d};
 // opening stock: purchase 32 days ago for every branch except truck gets transfer
 const stamp=(d,h,m)=>{const x=new Date(d);x.setHours(h,m,0,0);return localStamp(x)};
 const buy=(b,dd,lines,s)=>{const po={id:uid(),ref:nextRef('PO'),supplier:s,branch:b,status:'مسودة',date:localDate(dd),lines};S.purchases.push(po);receivePurchase(po.id);po.received=stamp(dd,9,0);S.moves.filter(m=>m.ref===po.ref).forEach(m=>m.date=stamp(dd,9,0))};
 for(const b of [B[0],B[1],B[3]]){buy(b,day(32),[['بن إسبريسو',16,92],['شاي',4,58],['شوكولاتة سائلة',9,37]].map(([i,q,c])=>({item:I[i],qty:q,cost:c})),sup[0]);
  buy(b,day(32),[['حليب طازج',160,6.4],['زبدة',14,35],['جبن شيدر',8,41],['بيض',600,0.7]].map(([i,q,c])=>({item:I[i],qty:q,cost:c})),sup[1]);
  buy(b,day(32),[['سكر',20,4],['أكواب ورقية',4000,0.34],['ثلج',120,1.2],['خبز توست',900,0.6],['صدر دجاج',30,27.5],['دقيق',40,3]].map(([i,q,c])=>({item:I[i],qty:q,cost:c})),sup[2])}
 const tr={id:uid(),created:localStamp(day(31)),from:B[3],to:B[2],status:'مسودة',date:localDate(day(31)),lines:[['بن إسبريسو',4],['حليب طازج',50],['أكواب ورقية',800],['ثلج',40],['شوكولاتة سائلة',3],['خبز توست',140],['صدر دجاج',6],['جبن شيدر',3],['سكر',2],['شاي',0.5],['زبدة',1]].map(([i,q])=>({item:I[i],qty:q}))};S.transfers.push(tr);completeTransfer(tr.id);
 for(const b of [B[0],B[1],B[3]]){produce(b,I['عجينة كرواسون'],320)}
 const tr2={id:uid(),created:localStamp(day(31)),from:B[3],to:B[2],status:'مسودة',date:localDate(day(31)),lines:[{item:I['عجينة كرواسون'],qty:80}]};S.transfers.push(tr2);completeTransfer(tr2.id);
 const plist=Object.values(P);const pay=['نقدي','مدى','بطاقة ائتمان','آبل باي'];
 for(let o=29;o>=0;o--){const d=day(o);const n=9+Math.floor(rnd()*10);for(let k=0;k<n;k++){const h=7+Math.floor(rnd()*rnd()*15);if(o===0&&h>now.getHours())continue;
  const b=pick([B[0],B[0],B[1],B[1],B[2]]);const lines=[];const nl=1+Math.floor(rnd()*3);for(let j=0;j<nl;j++){if(rnd()<0.08)lines.push({kind:'combo',pid:CB,qty:1,mods:[]});else{const pid=pick(plist);const p=byId('products',pid);const mods=[];if(p.mods.length&&rnd()<0.3){const md=byId('modifiers',pick(p.mods));mods.push({...pick(md.options)})}lines.push({kind:'product',pid,qty:1+(rnd()<0.2?1:0),mods})}}
  const src=rnd()<0.22?pick(['هنقرستيشن','جاهز','مرسول']):'كاشير';const zone=src!=='كاشير'?pick(Z):'';
  placeOrder({branch:b,customer:rnd()<0.35?pick(cust):'',source:src,zone,promo:h<10&&rnd()<0.4?PR:'',date:stamp(d,h,Math.floor(rnd()*60)),lines,pay:[{method:src==='كاشير'?pick(pay):'تطبيق التوصيل',amount:0}]});
  const ord=S.orders[S.orders.length-1];
  if(rnd()<0.02)returnOrder(ord.id,false,'خطأ في الطلب')}}
 S.moves.forEach(m=>{if(m.type==='sale'){const o=S.orders.find(x=>x.ref===m.ref);if(o)m.date=o.date}});
 // a closed count last week and a draft PO
 const c=newCount(B[0]);c.lines.forEach(l=>{if(rnd()<0.4)l.counted=r3(l.expected*(0.95+rnd()*0.04))});closeCount(c.id);
 S.purchases.push({id:uid(),ref:nextRef('PO'),supplier:sup[1],branch:B[0],status:'مسودة',date:localDate(now),lines:[{item:I['حليب طازج'],qty:60,cost:6.6},{item:I['جبن شيدر'],qty:4,cost:42}]});
 recordWaste(B[1],I['حليب طازج'],3,'انتهاء صلاحية');
 const tr3={id:uid(),created:localStamp(),from:B[3],to:B[1],status:'مسودة',date:localDate(now),lines:[{item:I['أكواب ورقية'],qty:500},{item:I['سكر'],qty:3}]};S.transfers.push(tr3);sendTransfer(tr3.id);
 S.transfers.push({id:uid(),created:localStamp(),from:B[3],to:B[2],status:'مسودة',date:'',lines:[{item:I['حليب طازج'],qty:20}]});
 return S}
if(typeof module!=='undefined')module.exports={get S(){return S},set S(v){S=v},KEYS,blank,seedDemo,stock,placeOrder,returnOrder,receivePurchase,completeTransfer,sendTransfer,acceptTransfer,newCount,closeCount,produce,recordWaste,kpis,ordersIn,productSales,productCost,priceOrder,localDate};
