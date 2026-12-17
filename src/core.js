// ===== Lotex core: data model and business rules (no DOM) =====
const KEYS=['branches','taxes','categories','items','suppliers','products','modifiers','combos','customers','promos','zones','reasons','orders','purchases','transfers','counts','productions','waste','moves','purchasing','qadjust','cadjust','taxgroups','tags','sheets','users','roles','stations','invoices','held','spots','devices','paymethods','charges','apps','icats'];
let ME='المدير';const OTYPES=['محلي','استلام','توصيل','سيارة'];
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
function inbound(branch,item,qty,unitCost,type,ref,date){const it=byId('items',item);if(!it)return;const have=Math.max(0,stock(item));const tot=have+qty;if(tot>0&&it.costMethod!=='fixed')it.cost=r3((have*it.cost+qty*unitCost)/tot);move(branch,item,qty,type,ref,date)}

// ---- recipes and costing ----
// returns map item->qty consumed for one unit of a product
function productUsage(pid,mult=1,acc={},otype){const p=byId('products',pid);if(!p)return acc;for(const l of p.recipe||[]){if(otype&&(Array.isArray(l.on)?!l.on.includes(otype):(l.on1&&l.on1!==otype)))continue;acc[l.item]=(acc[l.item]||0)+l.qty*mult}return acc}
function usageCost(acc){let c=0;for(const k in acc){const it=byId('items',k);if(it)c+=it.cost*acc[k]}return r2(c)}
function productCost(pid){const p=byId('products',pid);if(p&&p.costMethod==='fixed')return r2(+p.fcost||0);return usageCost(productUsage(pid))}
function taxRate(id,otype){const t=byId('taxes',id);if(t)return (!otype||!(t.on||[]).length||t.on.includes(otype))?+t.rate||0:0;const g=byId('taxgroups',id);return g?(g.taxes||[]).reduce((a,x)=>a+taxRate(x,otype),0):0}
function itemRecipeCost(it){let c=0;for(const l of it.recipe||[]){const x=byId('items',l.item);if(x)c+=x.cost*l.qty}return c/(it.yield||1)}
function lineUsage(l,otype){const acc={};if(l.kind==='combo'){const c=byId('combos',l.pid);(c?c.products:[]).forEach(p=>productUsage(p,l.qty,acc,otype))}else productUsage(l.pid,l.qty,acc,otype);
 for(const o of l.mods||[]){if(o.recipe)o.recipe.forEach(x=>acc[x.item]=(acc[x.item]||0)+(x.qty||0)*l.qty);else if(o.item)acc[o.item]=(acc[o.item]||0)+(o.qty||0)*l.qty}return acc}

// ---- sales ----
// draft: {branch,customer,source,zone,promo,date,lines:[{kind,pid,qty,mods:[{name,price,item,qty}]}],pay:[{method,amount}]}
function priceOrder(d){let sub=0,tax=0;const inc=S.meta.taxInclusive;const lines=d.lines.map(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);let unit=(l.price!=null?+l.price:src?+src.price:0)+(l.mods||[]).reduce((a,o)=>a+(+o.price||0),0);if(inc)unit=unit/(1+taxRate(src&&src.tax,d.type||'محلي')/100);const gross=r2(unit*l.qty);sub+=gross;return{...l,name:src?src.name:'?',unit:r2(unit),gross}});
 const pr=d.promo?byId('promos',d.promo):null;let disc=0;if(pr&&pr.active)disc=pr.type==='percent'?r2(sub*pr.value/100):Math.min(sub,+pr.value);if(d.discAmt){const gr=lines.reduce((a,l)=>a+l.gross,0);const rt=inc&&gr?lines.reduce((a,l)=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);return a+l.gross*taxRate(src&&src.tax,d.type||'محلي')/100},0)/gr:0;disc=Math.min(sub,r2(+d.discAmt/(1+rt)))}
 const ratio=sub?(sub-disc)/sub:0;
 lines.forEach(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);const rate=taxRate(src&&src.tax,d.type||'محلي');l.tax=r2(l.gross*ratio*rate/100);tax+=l.tax});
 const z=d.zone?byId('zones',d.zone):null;const fee=z?+z.fee:0;const ot=d.type||'محلي';let chg=0;const chl=[];
 if(!d.noCharges)for(const c of (S.charges||[])){if(c.deleted||c.active===false||!c.auto)continue;if((c.on||[]).length&&!c.on.includes(ot))continue;if((c.branches||[]).length&&!c.branches.includes(d.branch))continue;const a=r2(c.type==='percent'?(sub-disc)*(+c.value||0)/100:+c.value||0);if(a){chg+=a;chl.push({name:c.name,amount:a})}}
 return{lines,sub:r2(sub),disc:r2(disc),tax:r2(tax),fee:r2(fee),chg:r2(chg),charges:chl,total:r2(sub-disc+tax+fee+chg)}}
function placeOrder(d){const p=priceOrder(d);if(!p.lines.length)throw new Error('الطلب فارغ');const ref=nextRef('OR');const date=d.date||localStamp();let cost=0;
 const otype=d.type||(d.zone?'توصيل':'محلي');for(const l of p.lines){const acc=lineUsage(l,otype);const pr=l.kind==='product'?byId('products',l.pid):null;l.cost=pr&&pr.costMethod==='fixed'?r2((+pr.fcost||0)*l.qty):usageCost(acc);cost+=l.cost;for(const k in acc)move(d.branch,k,-acc[k],'sale',ref,date)}
 const pay=(d.pay&&d.pay.length)?d.pay.map(x=>({...x,amount:+x.amount||p.total})):[{method:'نقدي',amount:p.total}];
 const day=date.slice(0,10);const numb=S.orders.filter(x=>x.branch===d.branch&&x.date.slice(0,10)===day).length+1;
 const o={id:uid(),ref,num:numb,table:d.table||'',notes:d.notes||'',tendered:+d.tendered||0,change:+d.change||0,kds:d.kitchen===false?null:{st:'جديد',t0:Date.now()},type:otype,guests:+d.guests||1,createdBy:d.createdBy||ME,closedBy:d.createdBy||ME,branch:d.branch,customer:d.customer||'',source:d.source||'كاشير',zone:d.zone||'',promo:d.promo||'',date,status:'تم',...p,cost:r2(cost),pay,refund:0};
 S.orders.push(o);issueInvoice(o);
 if(o.customer){const c=byId('customers',o.customer);if(c){const paid=pay.filter(x=>!(typeof isCredit==='function'?isCredit(x.method):x.method==='آجل')).reduce((a,x)=>a+ +x.amount,0);c.balance=r2((+c.balance||0)-(o.total-paid))}}
 return o}
function returnOrder(id,restock,reason){const o=byId('orders',id);if(!o||o.status!=='تم')throw new Error('لا يمكن إرجاع هذا الطلب');o.status='مرتجع';o.refund=o.total;o.reason=reason||'';o.returned=localStamp();o.returnedBy=ME;o.wasted=!restock;issueInvoice(o,true);if(o.kds&&o.kds.st!=='تم التسليم')o.kds.st='تم التسليم';
 if(restock)for(const m of S.moves.filter(m=>m.ref===o.ref&&m.type==='sale'))move(m.branch,m.item,-m.qty,'return',o.ref);return o}

// ---- purchasing, transfers, counts, production, waste ----
const stampDoc=(r,extra)=>Object.assign(r,{updated:localStamp()},extra||{});
function sendPurchase(id){const po=byId('purchases',id);if(!po||po.status!=='مسودة')throw new Error('الطلب ليس مسودة');if(!po.lines.length)throw new Error('أضف مواد لطلب الشراء');return stampDoc(po,{status:'معلق',sent:localStamp(),sentBy:ME})}
function approvePurchase(id){const po=byId('purchases',id);if(!po||po.status!=='معلق')throw new Error('الطلب ليس معلقًا');return stampDoc(po,{status:'مؤكد',approvedBy:ME})}
function rejectPurchase(id){const po=byId('purchases',id);if(!po||po.status!=='معلق')throw new Error('الطلب ليس معلقًا');return stampDoc(po,{status:'مرفوض',rejectedBy:ME})}
// receiving a PO creates a closed purchasing document (PUR) and posts stock
function receivePurchase(id){const po=byId('purchases',id);if(!po||!['مسودة','معلق','مؤكد'].includes(po.status))throw new Error('لا يمكن استلام هذا الطلب');if(!po.lines.length)throw new Error('أضف مواد لطلب الشراء');
 const pu={id:uid(),ref:nextRef('PUR'),type:'الشراء',supplier:po.supplier,branch:po.branch,po:po.ref,invoice:'',status:'مسودة',date:localDate(),created:localStamp(),createdBy:ME,lines:po.lines.map(l=>({...l}))};S.purchasing.push(pu);closePurchasing(pu.id);
 return stampDoc(po,{status:'مغلق',received:localStamp(),pur:pu.ref})}
function closePurchasing(id){const p=byId('purchasing',id);if(!p||p.status!=='مسودة')throw new Error('المستند مغلق');if(!p.lines.length)throw new Error('أضف مواد');
 for(const l of p.lines){if(p.type==='مرتجع للمورد')move(p.branch,l.item,-l.qty,'supplier-return',p.ref);else inbound(p.branch,l.item,+l.qty,+l.cost,'purchase',p.ref)}
 return stampDoc(p,{status:'مغلق',date:p.date||localDate(),sent:localStamp(),sentBy:ME})}
function closeQty(id){const q=byId('qadjust',id);if(!q||q.status!=='مسودة')throw new Error('المستند مغلق');if(!q.lines.length)throw new Error('أضف مواد');
 for(const l of q.lines){const have=stock(l.item,q.branch);l.before=have;l.diff=r3(+l.qty-have);move(q.branch,l.item,l.diff,'adjust',q.ref)}return stampDoc(q,{status:'مغلق',date:q.date||localDate(),sent:localStamp(),sentBy:ME})}
function closeCost(id){const c=byId('cadjust',id);if(!c||c.status!=='مسودة')throw new Error('المستند مغلق');if(!c.lines.length)throw new Error('أضف مواد');
 for(const l of c.lines){const it=byId('items',l.item);if(!it)continue;l.old=it.cost;it.cost=r3(+l.cost)}return stampDoc(c,{status:'مغلق',date:c.date||localDate(),sent:localStamp(),sentBy:ME})}
function poTotal(po){return r2((po.lines||[]).reduce((a,l)=>a+(+l.qty||0)*(+l.cost||0),0))}
function sendTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='مسودة')throw new Error('التحويل ليس مسودة');if(t.from===t.to)throw new Error('اختر مستودعًا ووجهة مختلفين');if(!t.lines.length)throw new Error('أضف مواد للتحويل');
 if(!t.ref)t.ref=nextRef('TO');t.date=t.date||localDate();for(const l of t.lines)move(t.from,l.item,-l.qty,'transfer-out',t.ref);t.status='معلق';t.sent=localStamp();t.sentBy=ME;t.updated=t.sent;return t}
function acceptTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='معلق')throw new Error('التحويل ليس معلقًا');for(const l of t.lines)move(t.to,l.item,+l.qty,'transfer-in',t.ref);t.status='مقبول';t.done=localStamp();t.updated=t.done;t.acceptedBy=ME;return t}
function rejectTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='معلق')throw new Error('التحويل ليس معلقًا');for(const l of t.lines)move(t.from,l.item,+l.qty,'transfer-back',t.ref);t.status='مرفوض';t.done=localStamp();t.updated=t.done;t.rejectedBy=ME;return t}
function closeTransfer(id){const t=byId('transfers',id);if(!t||t.status!=='مقبول')throw new Error('يُغلق التحويل بعد قبوله');t.status='مغلق';t.closed=localStamp();return t}
function completeTransfer(id){sendTransfer(id);acceptTransfer(id);return closeTransfer(id)}
function newCount(branch,sheet){const sh=sheet?byId('sheets',sheet):null;const c={id:uid(),ref:nextRef('IC'),branch,sheet:sheet||'',status:'مسودة',date:localDate(),created:localStamp(),createdBy:ME,lines:S.items.filter(i=>!i.deleted&&(!sh||(sh.lines?sh.lines.map(l=>l.item):sh.items||[]).includes(i.id))).map(i=>({item:i.id,expected:stock(i.id,branch),counted:stock(i.id,branch)}))};S.counts.push(c);return c}
function closeCount(id){const c=byId('counts',id);if(!c||c.status!=='مسودة')throw new Error('الجرد مغلق');let v=0;
 for(const l of c.lines){l.expected=stock(l.item,c.branch);const diff=r3(l.counted-l.expected);l.diff=diff;const it=byId('items',l.item);l.value=r2(diff*(it?it.cost:0));v+=l.value;move(c.branch,l.item,diff,'count',c.ref)}
 c.status='مغلق';c.variance=r2(v);c.closed=localStamp();c.updated=c.closed;c.sentBy=ME;return c}
function produce(branch,item,qty){const it=byId('items',item);if(!it||!(it.recipe||[]).length)throw new Error('المادة «'+(it?it.name:'')+'» ليس لها مكونات. افتح صفحة المادة من مواد المخزون وأضف المكونات (وصفة الإنتاج) ثم أعد المحاولة');const ref=nextRef('PR');const f=qty/(it.yield||1);let cost=0;
 for(const l of it.recipe){const x=byId('items',l.item);cost+=(x?x.cost:0)*l.qty*f;move(branch,l.item,-l.qty*f,'production-use',ref)}
 inbound(branch,item,qty,qty?cost/qty:0,'production',ref);const p={id:uid(),ref,type:'إنتاج',status:'مغلق',branch,item,qty,cost:r2(cost),date:localStamp(),createdBy:ME};S.productions.push(p);return p}
function recordWaste(branch,item,qty,reason){const ref=nextRef('WS');const w={id:uid(),ref,branch,reason,status:'مسودة',date:'',created:localStamp(),createdBy:ME,lines:[{item,qty}]};S.waste.push(w);closeWaste(w.id);return w}
function wasteVal(w){if(!w.lines)return w.value||0;const ic=i=>((byId('items',i)||{}).cost||0);let v=w.lines.reduce((a,l)=>a+(+l.qty||0)*(l.cost!=null?l.cost:ic(l.item)),0);if(w.status==='مسودة')(w.plines||[]).forEach(l=>{const u=productUsage(l.product,+l.qty||0);for(const i in u)v+=u[i]*ic(i)});return r2(v)}
function wasteRows(){return S.waste.flatMap(w=>!w.lines?[w]:w.status!=='مغلق'?[]:w.lines.map(l=>({date:w.date,ref:w.ref,branch:w.branch,item:l.item,qty:l.qty,reason:w.reason,value:r2((+l.qty||0)*(l.cost||0))})))}
function closeWaste(id){const w=byId('waste',id);if(!w||w.status!=='مسودة')throw new Error('المستند مغلق');const ls=(w.lines||[]).filter(l=>l.item&&+l.qty>0);if(!ls.length)throw new Error('أضف مواد وكميات أكبر من صفر');
 w.lines=ls;const d=localStamp();ls.forEach(l=>{const it=byId('items',l.item);l.cost=it?it.cost:0;move(w.branch,l.item,-(+l.qty),'waste',w.ref,d)});w.date=d;w.sentBy=ME;w.status='مغلق';return w}

// ---- e-invoicing (ZATCA phase 1 QR + local hash chain) ----
function sha256(str){const b=[...unescape(encodeURIComponent(str))].map(c=>c.charCodeAt(0));const K=[],H=[];let n=2,c=0;const isP=x=>{for(let i=2;i*i<=x;i++)if(x%i===0)return false;return true};const fr=x=>((x-Math.floor(x))*4294967296)|0;
 while(c<64){if(isP(n)){if(c<8)H[c]=fr(Math.pow(n,1/2));K[c++]=fr(Math.pow(n,1/3))}n++}
 const l=b.length*8;b.push(0x80);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:(l>>>(i*8))&255);
 const W=new Array(64),r=(x,k)=>(x>>>k)|(x<<(32-k));
 for(let j=0;j<b.length;j+=64){for(let i=0;i<16;i++)W[i]=(b[j+i*4]<<24)|(b[j+i*4+1]<<16)|(b[j+i*4+2]<<8)|b[j+i*4+3];
  for(let i=16;i<64;i++){const s0=r(W[i-15],7)^r(W[i-15],18)^(W[i-15]>>>3),s1=r(W[i-2],17)^r(W[i-2],19)^(W[i-2]>>>10);W[i]=(W[i-16]+s0+W[i-7]+s1)|0}
  let [a,bb,cc,d,e,f,g,h]=H;for(let i=0;i<64;i++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&cc)^(bb&cc)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=bb;bb=a;a=(t1+t2)|0}
  H[0]=(H[0]+a)|0;H[1]=(H[1]+bb)|0;H[2]=(H[2]+cc)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const b64=bytes=>{let s='';bytes.forEach(x=>s+=String.fromCharCode(x));return typeof btoa!=='undefined'?btoa(s):Buffer.from(s,'binary').toString('base64')};
const utf8=s=>[...unescape(encodeURIComponent(String(s)))].map(c=>c.charCodeAt(0));
function zatcaTLV(seller,vat,iso,total,tax){const out=[];[seller,vat,iso,total,tax].forEach((v,i)=>{const d=utf8(v);out.push(i+1,d.length,...d)});return b64(out)}
const PIH0='NWZlY2ViNjZmZmM4NmYzOGQ5NTI3ODZjNmQ2OTZjNzljMmRiYzIzOWRkNGU5MWI0NjcyOWQ3M2EyN2ZiNTdlOQ==';
const uuid4=()=>'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
let NOINV=false;
function issueInvoice(o,credit){if(NOINV)return;const co=S.meta.co||{};const prev=S.invoices[S.invoices.length-1];const icv=(prev?prev.icv:0)+1;const total=credit?o.refund:o.total;const tax=o.tax;
 const iso=o.date.replace(' ','T')+':00';const inv={id:uid(),num:nextRef(credit?'CN':'INV'),icv,uuid:uuid4(),kind:credit?'إشعار دائن':'فاتورة ضريبية مبسطة',order:o.ref,branch:o.branch,source:o.source,date:credit?(o.returned||localStamp()):o.date,total:r2(total),tax:r2(tax),net:r2(total-tax),pih:prev?prev.hash:PIH0,status:co.vat?'جاهزة للربط':'ينقصها الرقم الضريبي'};
 if(credit)inv.ref0=o.invoice;inv.qr=zatcaTLV(co.name||'',co.vat||'',iso,inv.total.toFixed(2),inv.tax.toFixed(2));inv.hash=(sha256([inv.num,inv.uuid,inv.icv,inv.pih,inv.date,inv.total,inv.tax,co.vat||''].join('|')));
 S.invoices.push(inv);if(credit)o.creditNote=inv.num;else o.invoice=inv.num;return inv}
// ---- kitchen display ----
const KDS_ST=['جديد','قيد التحضير','جاهز','تم التسليم'];
function kdsAdvance(id){const o=byId('orders',id);if(!o||!o.kds)throw new Error('الطلب ليس في شاشة المطبخ');const i=KDS_ST.indexOf(o.kds.st);if(i>=3)return o;o.kds.st=KDS_ST[i+1];o.kds[['','started','ready','served'][i+1]]=Date.now();return o}
// ---- permissions ----
const PERMS=[['act.discount','تطبيق الخصومات في الكاشير'],['act.return','إرجاع الطلبات'],['act.approve','تأكيد ورفض واستلام طلبات الشراء والتحويل'],['act.close','إغلاق الجرد والتعديلات ومستندات الشراء'],['act.delete','حذف السجلات'],['act.data','إدارة البيانات والإعدادات']];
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
 S.meta.co={name:'مقهى لوتكس التجريبي',vat:'300000000000003',cr:'1010000000',address:'الرياض، حي الملقا'};
 const B=[['الفرع الرئيسي','B01'],['فرع العليا','B02'],['عربة الطعام','B03'],['المخزن المركزي','W01']].map(([n,c])=>add('branches',{name:n,code:c}));
 const T15=add('taxes',{name:'ضريبة القيمة المضافة 15%',rate:15,on:[]}),T0=add('taxes',{name:'معفى',rate:0,on:[]});add('taxgroups',{name:'المجموعة الأساسية',code:'TG-1',taxes:[T15]});
 ['مواد سريعة التلف','مواد جافة'].forEach(n=>add('tags',{name:n,kind:'مواد المخزون'}));['عميل مميز'].forEach(n=>add('tags',{name:n,kind:'العملاء'}));
 const C={};[['مشروبات ساخنة'],['مشروبات باردة'],['حلويات'],['ساندويتشات'],['مواد خام'],['مواد مصنعة']].forEach(([n])=>C[n]=add('categories',{name:n}));
 const I={};let ic=0;const item=(n,cat,unit,cost,min)=>I[n]=add('items',{name:n,code:'IT-'+String(++ic).padStart(4,'0'),cat:C[cat],unit,cost,min,recipe:[],yield:1});
 item('بن إسبريسو','مواد خام','كجم',95,3);item('حليب طازج','مواد خام','لتر',6.5,20);item('سكر','مواد خام','كجم',4,5);item('شوكولاتة سائلة','مواد خام','لتر',38,2);
 item('أكواب ورقية','مواد خام','حبة',0.35,300);item('ثلج','مواد خام','كجم',1.2,20);item('خبز توست','مواد خام','حبة',0.6,60);item('جبن شيدر','مواد خام','كجم',42,3);
 item('صدر دجاج','مواد خام','كجم',28,5);item('دقيق','مواد خام','كجم',3,10);item('زبدة','مواد خام','كجم',36,3);item('بيض','مواد خام','حبة',0.7,60);item('شاي','مواد خام','كجم',60,1);
 item('عجينة كرواسون','مواد مصنعة','حبة',0,30);const cr=byId('items',I['عجينة كرواسون']);cr.recipe=[{item:I['دقيق'],qty:2},{item:I['زبدة'],qty:1},{item:I['بيض'],qty:6}];cr.yield=40;
 const sup=[['شركة البن الذهبي','0551112233','أبو فيصل','SUP-001'],['ألبان المراعي للتوزيع','0552223344','مندوب المبيعات','SUP-002'],['مؤسسة التموين الشامل','0553334455','قسم الطلبات','SUP-003']].map(([n,p,c,code])=>add('suppliers',{name:n,phone:p,contact:c,code,email:''}));
 S.items.forEach(i=>{i.costMethod='ops';i.sunit=i.unit;i.factor=1;i.barcode='62'+String(1e9+Math.floor(rnd()*9e9))});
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
 const RA=add('roles',{name:'مدير النظام',all:true,perms:[]});const RC=add('roles',{name:'كاشير',perms:['pos','orders','customers','kds','act.discount']});add('roles',{name:'مشرف فرع',perms:['dashboard','pos','orders','customers','kds','items','transfers','counts','waste','r-sales','r-pay','act.return','act.discount','act.approve','act.close']});add('roles',{name:'موظف مخزون',perms:['items','suppliers','purchases','transfers','purchasing','xfers','productions','waste','counts','sheets','qadjust','r-inv','act.close']});
 add('users',{name:'المدير',email:'',pin:'',role:RA,branches:[],active:true});add('users',{name:'أحمد الكاشير',email:'',pin:'1234',role:RC,branches:[B[0]],active:true});
 add('stations',{name:'بار المشروبات',cats:[C['مشروبات ساخنة'],C['مشروبات باردة']]});add('stations',{name:'المطبخ',cats:[C['ساندويتشات'],C['حلويات']]});
 const PR=add('promos',{name:'خصم الصباح 10%',type:'percent',value:10,active:true});add('promos',{name:'خصم 5 ريال',type:'fixed',value:5,active:false});
 const Z=[['حي الملقا',8],['حي النرجس',10],['حي الياسمين',12]].map(([n,f])=>add('zones',{name:n,fee:f}));
 [['تصحيح رصيد','تعديل الكمية'],['خطأ في الطلب','إرجاع'],['تأخر التوصيل','إرجاع'],['انتهاء صلاحية','هدر'],['تلف أثناء التحضير','هدر'],['فرق جرد','جرد']].forEach(([n,k])=>add('reasons',{name:n,kind:k}));
 const day=o=>{const d=new Date(now);d.setDate(d.getDate()-o);return d};
 // opening stock: purchase 32 days ago for every branch except truck gets transfer
 const stamp=(d,h,m)=>{const x=new Date(d);x.setHours(h,m,0,0);return localStamp(x)};
 const buy=(b,dd,lines,s)=>{const po={id:uid(),ref:nextRef('PO'),supplier:s,branch:b,status:'مسودة',date:localDate(dd),created:stamp(dd,8,0),createdBy:ME,lines};S.purchases.push(po);receivePurchase(po.id);po.received=stamp(dd,9,0);const pu=S.purchasing[S.purchasing.length-1];pu.date=localDate(dd);pu.created=stamp(dd,9,0);S.moves.filter(m=>m.ref===pu.ref).forEach(m=>m.date=stamp(dd,9,0))};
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
  placeOrder({branch:b,customer:rnd()<0.35?pick(cust):'',source:src,zone,type:src!=='كاشير'?'توصيل':pick(['محلي','محلي','استلام','سيارة']),guests:1+Math.floor(rnd()*3),promo:h<10&&rnd()<0.4?PR:'',date:stamp(d,h,Math.floor(rnd()*60)),lines,pay:[{method:src==='كاشير'?pick(pay):'تطبيق التوصيل',amount:0}]});
  const ord=S.orders[S.orders.length-1];
  if(rnd()<0.02)returnOrder(ord.id,false,'خطأ في الطلب')}}
 S.orders.forEach(o=>{const t0=new Date(o.date.replace(' ','T')).getTime();const fi=S.orders.length-S.orders.indexOf(o);const fresh=fi<=7&&o.status==='تم';const t=fresh?Date.now()-fi*150000:t0;if(fresh){const k=rnd();o.kds={st:k<0.4?'جديد':k<0.75?'قيد التحضير':'جاهز',t0:t,started:k>=0.4?t+60000:null,ready:k>=0.75?t+5*60000:null}}else{const p=(3+rnd()*14)*60000;o.kds={st:'تم التسليم',t0:t,started:t+40000,ready:t+p,served:t+p+60000}}});
 S.moves.forEach(m=>{if(m.type==='sale'){const o=S.orders.find(x=>x.ref===m.ref);if(o)m.date=o.date}});
 // a closed count last week and a draft PO
 const c=newCount(B[0]);c.lines.forEach(l=>{if(rnd()<0.4)l.counted=r3(l.expected*(0.95+rnd()*0.04))});closeCount(c.id);
 S.sheets.push({id:uid(),ref:nextRef('CS'),name:'جرد يومي للمواد سريعة التلف',items:[I['حليب طازج'],I['بيض'],I['صدر دجاج'],I['خبز توست']],created:localStamp(day(10))});
 S.qadjust.push({id:uid(),ref:nextRef('QA'),branch:B[1],reason:'تصحيح رصيد',status:'مسودة',date:'',created:localStamp(),createdBy:ME,lines:[{item:I['سكر'],qty:15}]});
 S.purchases.push({id:uid(),ref:nextRef('PO'),supplier:sup[1],branch:B[0],status:'مسودة',created:localStamp(),createdBy:ME,delivery:localDate(new Date(now.getTime()+2*864e5)),date:localDate(now),lines:[{item:I['حليب طازج'],qty:60,cost:6.6},{item:I['جبن شيدر'],qty:4,cost:42}]});
 recordWaste(B[1],I['حليب طازج'],3,'انتهاء صلاحية');
 const po2={id:uid(),ref:nextRef('PO'),supplier:sup[0],branch:B[1],status:'مسودة',created:localStamp(),createdBy:ME,delivery:localDate(new Date(now.getTime()+864e5)),date:localDate(now),notes:'توريد أسبوعي',lines:[{item:I['بن إسبريسو'],qty:5,cost:93},{item:I['شاي'],qty:1,cost:58}]};S.purchases.push(po2);sendPurchase(po2.id);
 const tr3={id:uid(),created:localStamp(),from:B[3],to:B[1],status:'مسودة',date:localDate(now),lines:[{item:I['أكواب ورقية'],qty:500},{item:I['سكر'],qty:3}]};S.transfers.push(tr3);sendTransfer(tr3.id);
 S.transfers.push({id:uid(),created:localStamp(),from:B[3],to:B[2],status:'مسودة',date:'',lines:[{item:I['حليب طازج'],qty:20}]});
 return S}
if(typeof module!=='undefined')module.exports={sha256,zatcaTLV,kdsAdvance,issueInvoice,get S(){return S},set S(v){S=v},KEYS,sendPurchase,closePurchasing,closeQty,closeCost,taxRate,blank,seedDemo,stock,placeOrder,returnOrder,receivePurchase,completeTransfer,sendTransfer,acceptTransfer,newCount,closeCount,produce,recordWaste,kpis,ordersIn,productSales,productCost,priceOrder,localDate};
