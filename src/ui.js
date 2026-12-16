// ===== Lotex UI =====
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(+n||0).toLocaleString('ar-SA-u-nu-latn',{minimumFractionDigits:2,maximumFractionDigits:2})+' ر.س';
const num=n=>(+n||0).toLocaleString('ar-SA-u-nu-latn',{maximumFractionDigits:3});
const pct=n=>(+n||0).toLocaleString('ar-SA-u-nu-latn',{maximumFractionDigits:1})+'%';
let BR='';// global branch filter
let cart={branch:'',customer:'',source:'كاشير',zone:'',promo:'',method:'نقدي',lines:[]};
let ui={dashTab:'general',period:'day',tabs:{},q:{},of:{},rep:{},page:{}};

// ---------- persistence ----------
const LS='lotex.v1';let db=null,dirty=new Set(),saveT=null,lastSaved={},syncState='محلي';
function saveLocal(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
function persist(...keys){keys.forEach(k=>dirty.add(k));saveLocal();clearTimeout(saveT);saveT=setTimeout(flush,600)}
const CH=400;
async function flush(){if(SBX){const ks=[...dirty];dirty.clear();return SBX.flush(ks)}if(!db){dirty.clear();return}const keys=[...dirty];dirty.clear();setSync('جارٍ الحفظ…');
 try{for(const k of keys){const rows=k==='meta'?[S.meta]:S[k];const n=Math.max(1,Math.ceil(rows.length/CH));
  for(let i=0;i<n;i++){const part=rows.slice(i*CH,(i+1)*CH);const js=JSON.stringify(part);const id=k+'_'+i;if(lastSaved[id]===js)continue;await db.doc('lotex/'+id).set({rows:part});lastSaved[id]=js}
  const man={...(lastSaved._man||{})};if(man[k]!==n){man[k]=n;await db.doc('lotex/_manifest').set({chunks:man});lastSaved._man=man}}
  setSync('محفوظ')}catch(e){setSync('تعذّر الحفظ');console.error(e);keys.forEach(k=>dirty.add(k))}}
function setSync(t){syncState=t;const e=$('#sync');if(e)e.textContent=t}
async function loadDb(){try{db=await window.claude?.use?.('db')}catch(e){db=null}
 if(!db){setSync('محلي فقط');return}
 try{const m=await db.doc('lotex/_manifest').get();if(m.metadata&&m.metadata.fromCache){setSync('غير متصل');}
  if(!m.exists){setSync(S.orders.length?'محلي':'جاهز');if(S.items.length&&!(m.metadata&&m.metadata.fromCache))persist(...KEYS,'meta');return}
  const man=m.data().chunks||{};lastSaved._man={...man};const N=blank();
  for(const k of [...KEYS,'meta']){const n=man[k]||0;const rows=[];for(let i=0;i<n;i++){const d=await db.doc('lotex/'+k+'_'+i).get();if(d.exists){const r=d.data().rows||[];lastSaved[k+'_'+i]=JSON.stringify(r);rows.push(...r)}}
   if(k==='meta')N.meta=rows[0]?JSON.parse(JSON.stringify(rows[0])):{seq:{}};else N[k]=JSON.parse(JSON.stringify(rows))}
  S=N;saveLocal();setSync('محفوظ');render()}catch(e){console.error(e);setSync('تعذّر التحميل')}}

// ---------- nav ----------
const NAV=[['الملخص',[['dashboard','الملخص']]],
 ['البيع والعملاء',[['pos','نقطة البيع'],['orders','الطلبات'],['customers','العملاء']]],
 ['المخزون والشراء',[['items','مواد المخزون'],['suppliers','الموردون'],['purchases','طلبات الشراء'],['transfers','طلبات التحويل'],['counts','جرد المخزون'],['productions','الإنتاج'],['waste','الهدر']]],
 ['قائمة المنتجات',[['categories','التصنيفات'],['products','المنتجات'],['modifiers','الإضافات'],['combos','الكومبو']]],
 ['التقارير',[['r-sales','تقرير المبيعات'],['r-pay','تقرير المدفوعات'],['r-inv','تقرير المخزون'],['r-cost','تقرير التكاليف']]],
 ['الإدارة والتسويق',[['branches','الفروع'],['taxes','الضرائب'],['zones','مناطق التوصيل'],['reasons','الأسباب'],['promos','العروض الترويجية'],['settings','الإعدادات والبيانات']]]];
const route=()=>{const h=location.hash.slice(1);return NAV.some(g=>g[1].some(x=>x[0]===h))?h:'dashboard'};
const IC={'الملخص':'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>','البيع والعملاء':'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>','المخزون والشراء':'<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>','قائمة المنتجات':'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>','التقارير':'<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>','الإدارة والتسويق':'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'};
const svg=(p,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const CHEV='<path d="m6 9 6 6 6-6"/>';ui.open={};
const groupOf=r=>NAV.find(g=>g[1].some(x=>x[0]===r));
function navHtml(){const r=route();const cg=groupOf(r)[0];return NAV.map(([g,xs])=>{if(xs.length===1)return `<div class="ng"><a href="#${xs[0][0]}" class="gh${xs[0][0]===r?' on':''}">${svg(IC[g])}${xs[0][1]}</a></div>`;
 const open=ui.open[g]??(g===cg);return `<div class="ng${open?' open':''}${g===cg?' cur':''}"><button class="gh" data-act="grp" data-g="${g}" aria-expanded="${open}">${svg(IC[g])}${g}${svg(CHEV,'chev')}</button><div class="sub">${xs.map(([k,l])=>`<a href="#${k}" class="${k===r?'on':''}">${l}</a>`).join('')}</div></div>`}).join('')}
function crumbHtml(){const r=route();const g=groupOf(r);const l=g[1].find(x=>x[0]===r)[1];if(g[1].length<2)return '';return `<div class="crumb">${g[0]} / <b>${l}</b></div>${g[1].length>1?`<div class="mnav">${g[1].map(([k,x])=>`<a href="#${k}" class="${k===r?'on':''}">${x}</a>`).join('')}</div>`:''}`}

// ---------- option helpers ----------
const opts=k=>()=>S[k].filter(x=>!x.deleted).map(x=>[x.id,x.name]);
const itemOpts=()=>S.items.filter(x=>!x.deleted).map(x=>[x.id,x.name+' ('+(x.unit||'')+')']);
const selHtml=(id,list,val,blankLabel)=>`<select id="${id}">${blankLabel!=null?`<option value="">${esc(blankLabel)}</option>`:''}${list.map(([v,l])=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const custOrders=id=>S.orders.filter(o=>o.customer===id).length;
const lastOrder=id=>{const l=S.orders.filter(o=>o.customer===id);return l.length?l[l.length-1].date:''};
const stockValue=b=>r2(S.items.reduce((a,i)=>a+Math.max(0,stock(i.id,b))*i.cost,0));

// ---------- CRUD configs ----------
const DRAFT=r=>r.status==='مسودة';
const CRUD={
 customers:{title:'العملاء',add:'إضافة عميل',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['لديه طلبات',r=>!r.deleted&&custOrders(r.id)>0],['لديه رصيد سالب',r=>!r.deleted&&r.balance<0],['القائمة السوداء',r=>!r.deleted&&r.black],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name+(r.black?' (محظور)':'')],['الهاتف',r=>r.phone],['البريد الإلكتروني',r=>r.email],['إجمالي الطلبات',r=>custOrders(r.id)],['آخر طلب',r=>lastOrder(r.id)],['رصيد الحساب',r=>money(r.balance)]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'phone',l:'الهاتف'},{k:'email',l:'البريد الإلكتروني'},{k:'balance',l:'رصيد الحساب',t:'num'},{k:'black',l:'في القائمة السوداء',t:'chk'}]},
 items:{title:'مواد المخزون',add:'إنشاء مادة',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['مواد خام',r=>!r.deleted&&!(r.recipe||[]).length],['مواد مصنعة',r=>!r.deleted&&(r.recipe||[]).length],['أقل من الحد',r=>!r.deleted&&stock(r.id,BR)<r.min],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name],['كود التعريف',r=>r.code],['التصنيف',r=>nameOf('categories',r.cat)],['الوحدة',r=>r.unit],['متوسط التكلفة',r=>money(r.cost)],['الرصيد'+'',r=>num(stock(r.id,BR)),r=>stock(r.id,BR)<r.min?'warn':''],['الحد الأدنى',r=>num(r.min)],['قيمة الرصيد',r=>money(Math.max(0,stock(r.id,BR))*r.cost)]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'code',l:'كود التعريف',auto:()=>'IT-'+String(S.items.length+1).padStart(4,'0')},{k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'unit',l:'وحدة القياس'},{k:'cost',l:'تكلفة الوحدة (افتتاحية)',t:'num'},{k:'min',l:'الحد الأدنى للطلب',t:'num'},
   {k:'yield',l:'ناتج وصفة الإنتاج (عدد الوحدات)',t:'num',def:1},{k:'recipe',l:'وصفة الإنتاج (للمواد المصنعة فقط)',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'}]}]},
 suppliers:{title:'الموردون',add:'إضافة مورد',cols:[['الاسم',r=>r.name],['الهاتف',r=>r.phone],['البريد',r=>r.email],['طلبات الشراء',r=>S.purchases.filter(p=>p.supplier===r.id).length],['إجمالي المشتريات',r=>money(S.purchases.filter(p=>p.supplier===r.id&&p.status==='مستلم').reduce((a,p)=>a+poTotal(p),0))]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'phone',l:'الهاتف'},{k:'email',l:'البريد الإلكتروني'}]},
 purchases:{title:'طلبات الشراء',add:'طلب شراء جديد',ref:'PO',editable:DRAFT,delIf:DRAFT,branchKey:'branch',tabs:[['الكل',r=>1],['مسودة',DRAFT],['مستلم',r=>r.status==='مستلم']],
  cols:[['الرقم المرجعي',r=>r.ref],['المورد',r=>nameOf('suppliers',r.supplier)],['الفرع',r=>nameOf('branches',r.branch)],['الحالة',r=>r.status,r=>DRAFT(r)?'tag':'tag ok'],['تاريخ العمل',r=>r.date],['الإجمالي',r=>money(poTotal(r))]],
  fields:[{k:'supplier',l:'المورد',t:'sel',o:opts('suppliers'),req:1},{k:'branch',l:'الفرع المستلم',t:'sel',o:opts('branches'),req:1},{k:'date',l:'تاريخ العمل',t:'date',def:()=>localDate()},{k:'lines',l:'المواد',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'},{k:'cost',l:'سعر الوحدة',t:'num'}]}],
  init:r=>{r.status='مسودة'},actions:[{l:'استلام',show:DRAFT,run:id=>receivePurchase(id),msg:'تم الاستلام وزاد الرصيد وتحدّثت متوسطات التكلفة'}]},
 transfers:{title:'طلبات التحويل',add:'طلب تحويل جديد',editable:DRAFT,delIf:DRAFT,tabs:[['الكل',r=>1],['مسودة',DRAFT],['معلق',r=>r.status==='معلق'],['مقبول',r=>r.status==='مقبول'],['مرفوض',r=>r.status==='مرفوض'],['مغلق',r=>r.status==='مغلق'||r.status==='مكتمل']],
  cols:[['الرقم المرجعي',r=>r.ref||'—'],['المستودع',r=>nameOf('branches',r.from)],['الوجهة',r=>nameOf('branches',r.to)],['الحالة',r=>r.status==='مكتمل'?'مغلق':r.status,r=>({'مسودة':'tag','معلق':'tag','مرفوض':'tag bad'})[r.status]||'tag ok'],['تاريخ العمل',r=>r.status==='مسودة'?'—':r.date],['تم الإنشاء',r=>r.created||r.date],['عدد المواد',r=>r.lines.length]],
  fields:[{k:'from',l:'المستودع (من)',t:'sel',o:opts('branches'),req:1},{k:'to',l:'الوجهة (إلى)',t:'sel',o:opts('branches'),req:1},{k:'date',l:'تاريخ العمل',t:'date',def:()=>localDate()},{k:'lines',l:'المواد',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'}]}],
  init:r=>{r.status='مسودة';r.created=localStamp()},actions:[{l:'إرسال',show:DRAFT,run:id=>sendTransfer(id),msg:'أُرسل التحويل وخُصمت المواد من المستودع'},{l:'قبول',show:r=>r.status==='معلق',run:id=>acceptTransfer(id),msg:'قُبل التحويل وأُضيفت المواد للوجهة'},{l:'رفض',show:r=>r.status==='معلق',run:id=>rejectTransfer(id),msg:'رُفض التحويل وأُعيدت المواد للمستودع'},{l:'إغلاق',show:r=>r.status==='مقبول',run:id=>closeTransfer(id),msg:'أُغلق التحويل'}]},
 counts:{title:'جرد المخزون',add:'جرد جديد',editable:DRAFT,delIf:DRAFT,branchKey:'branch',tabs:[['الكل',r=>1],['مسودة',DRAFT],['مغلق',r=>r.status==='مغلق']],
  cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['الحالة',r=>r.status,r=>DRAFT(r)?'tag':'tag ok'],['تاريخ العمل',r=>r.date],['تاريخ الإنشاء',r=>r.created],['قيمة الفرق',r=>r.status==='مغلق'?money(r.variance):'—',r=>r.variance<0?'warn':'']],
  createFields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1}],create:v=>newCount(v.branch),
  fields:[{k:'date',l:'تاريخ العمل',t:'date'},{k:'lines',l:'الكميات المعدودة',t:'lines',fixed:1,cols:[{k:'item',l:'المادة',t:'ro',f:v=>nameOf('items',v)},{k:'expected',l:'الرصيد الدفتري',t:'ro',f:num},{k:'counted',l:'الكمية الفعلية',t:'num'}]}],
  actions:[{l:'إغلاق الجرد',show:DRAFT,run:id=>closeCount(id),msg:'أُغلق الجرد وصُححت الأرصدة'}]},
 productions:{title:'الإنتاج',add:'عملية إنتاج',ro:1,branchKey:'branch',cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['المادة المصنعة',r=>nameOf('items',r.item)],['الكمية',r=>num(r.qty)],['تكلفة الإنتاج',r=>money(r.cost)],['التاريخ',r=>r.date]],
  createFields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'item',l:'المادة المصنعة',t:'sel',o:()=>S.items.filter(i=>(i.recipe||[]).length&&!i.deleted).map(i=>[i.id,i.name]),req:1},{k:'qty',l:'الكمية المنتجة',t:'num',req:1}],create:v=>produce(v.branch,v.item,+v.qty)},
 waste:{title:'الهدر',add:'تسجيل هدر',ro:1,branchKey:'branch',cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['المادة',r=>nameOf('items',r.item)],['الكمية',r=>num(r.qty)],['السبب',r=>r.reason],['القيمة',r=>money(r.value)],['التاريخ',r=>r.date]],
  createFields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'item',l:'المادة',t:'sel',o:itemOpts,req:1},{k:'qty',l:'الكمية',t:'num',req:1},{k:'reason',l:'السبب',t:'sel',o:()=>S.reasons.filter(r=>r.kind==='هدر').map(r=>[r.name,r.name])}],create:v=>recordWaste(v.branch,v.item,+v.qty,v.reason)},
 categories:{title:'التصنيفات',add:'إضافة تصنيف',cols:[['الاسم',r=>r.name],['المنتجات',r=>S.products.filter(p=>p.cat===r.id).length],['المواد',r=>S.items.filter(p=>p.cat===r.id).length]],fields:[{k:'name',l:'الاسم',req:1}]},
 products:{title:'المنتجات',add:'إنشاء منتج',io:1,tabs:[['الكل',r=>1],['نشط',r=>r.active],['غير نشط',r=>!r.active]],
  cols:[['الاسم',r=>r.name],['كود التعريف',r=>r.code],['التصنيف',r=>nameOf('categories',r.cat)],['السعر',r=>money(r.price)],['تكلفة الوصفة',r=>money(productCost(r.id))],['تكلفة الطعام',r=>pct(r.price?productCost(r.id)/r.price*100:0),r=>r.price&&productCost(r.id)/r.price>0.35?'warn':''],['المجموعة الضريبية',r=>nameOf('taxes',r.tax)],['الحالة',r=>r.active?'نشط':'غير نشط',r=>r.active?'tag ok':'tag']],
  fields:[{k:'name',l:'الاسم',req:1},{k:'code',l:'كود التعريف',auto:()=>'sk-'+String(S.products.length+1).padStart(4,'0')},{k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'price',l:'السعر',t:'num',req:1},{k:'tax',l:'المجموعة الضريبية',t:'sel',o:opts('taxes')},{k:'active',l:'نشط',t:'chk',def:true},
   {k:'mods',l:'مجموعات الإضافات',t:'multi',o:opts('modifiers')},{k:'recipe',l:'الوصفة (المكونات لكل وحدة)',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'}]}]},
 modifiers:{title:'الإضافات',add:'مجموعة إضافات',cols:[['الاسم',r=>r.name],['الخيارات',r=>r.options.map(o=>o.name).join('، ')],['منتجات مرتبطة',r=>S.products.filter(p=>(p.mods||[]).includes(r.id)).length]],
  fields:[{k:'name',l:'اسم المجموعة',req:1},{k:'options',l:'الخيارات',t:'lines',cols:[{k:'name',l:'الخيار',t:'text'},{k:'price',l:'السعر',t:'num'},{k:'item',l:'مادة مستهلكة',t:'sel',o:itemOpts,blank:'—'},{k:'qty',l:'الكمية',t:'num'}]}]},
 combos:{title:'وجبات الكومبو',add:'إنشاء كومبو',cols:[['الاسم',r=>r.name],['المنتجات',r=>r.products.map(p=>nameOf('products',p)).join(' + ')],['السعر',r=>money(r.price)],['السعر المنفصل',r=>money(r.products.reduce((a,p)=>a+(+(byId('products',p)||{}).price||0),0))],['تكلفة الوصفات',r=>money(r.products.reduce((a,p)=>a+productCost(p),0))]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'price',l:'سعر الكومبو',t:'num',req:1},{k:'tax',l:'المجموعة الضريبية',t:'sel',o:opts('taxes')},{k:'products',l:'المنتجات',t:'multi',o:opts('products')}]},
 branches:{title:'الفروع',add:'إضافة فرع',cols:[['الاسم',r=>r.name],['الطلبات',r=>S.orders.filter(o=>o.branch===r.id).length],['قيمة المخزون',r=>money(stockValue(r.id))]],fields:[{k:'name',l:'الاسم',req:1}]},
 taxes:{title:'الضرائب والمجموعات',add:'إضافة ضريبة',cols:[['الاسم',r=>r.name],['النسبة',r=>pct(r.rate)]],fields:[{k:'name',l:'الاسم',req:1},{k:'rate',l:'النسبة %',t:'num'}]},
 zones:{title:'مناطق التوصيل',add:'إضافة منطقة',cols:[['المنطقة',r=>r.name],['رسوم التوصيل',r=>money(r.fee)],['الطلبات',r=>S.orders.filter(o=>o.zone===r.id).length]],fields:[{k:'name',l:'المنطقة',req:1},{k:'fee',l:'رسوم التوصيل',t:'num'}]},
 reasons:{title:'الأسباب',add:'إضافة سبب',cols:[['السبب',r=>r.name],['النوع',r=>r.kind]],fields:[{k:'name',l:'السبب',req:1},{k:'kind',l:'النوع',t:'sel',o:()=>['إرجاع','هدر','جرد'].map(x=>[x,x])}]},
 promos:{title:'العروض الترويجية',add:'عرض جديد',cols:[['العرض',r=>r.name],['النوع',r=>r.type==='percent'?'نسبة':'مبلغ ثابت'],['القيمة',r=>r.type==='percent'?pct(r.value):money(r.value)],['الحالة',r=>r.active?'نشط':'متوقف',r=>r.active?'tag ok':'tag'],['استخدامات',r=>S.orders.filter(o=>o.promo===r.id).length],['إجمالي الخصم',r=>money(S.orders.filter(o=>o.promo===r.id).reduce((a,o)=>a+o.disc,0))]],
  fields:[{k:'name',l:'اسم العرض',req:1},{k:'type',l:'النوع',t:'sel',o:()=>[['percent','نسبة مئوية'],['fixed','مبلغ ثابت']]},{k:'value',l:'القيمة',t:'num'},{k:'active',l:'نشط',t:'chk',def:true}]}
};

function pager(k,pg,n,PS){if(n<=PS)return '';const last=Math.ceil(n/PS)-1;return `<div class="pager"><span>عرض ${pg*PS+1}–${Math.min(n,pg*PS+PS)} من ${n}</span><span class="btns"><button class="sm ghost" data-act="pg" data-k="${k}" data-v="${pg-1}"${pg?'':' disabled'}>السابق</button><button class="sm ghost" data-act="pg" data-k="${k}" data-v="${pg+1}"${pg<last?'':' disabled'}>التالي</button></span></div>`}
function rowActs(k,r){const c=CRUD[k];let h='';(c.actions||[]).forEach((a,i)=>{if(a.show(r))h+=`<button class="sm" data-act="run" data-k="${k}" data-id="${r.id}" data-i="${i}">${a.l}</button>`});
 if(!c.ro)h+=`<button class="sm ghost" data-act="edit" data-k="${k}" data-id="${r.id}">${!c.editable||c.editable(r)?'تعديل':'عرض'}</button>`;
 if(c.soft)h+=`<button class="sm ghost" data-act="soft" data-k="${k}" data-id="${r.id}">${r.deleted?'استعادة':'حذف'}</button>`;
 else if(!c.ro&&(!c.delIf||c.delIf(r)))h+=`<button class="sm ghost" data-act="del" data-k="${k}" data-id="${r.id}">حذف</button>`;return h}

// ---------- forms ----------
let form=null;// {k,id,fields,onSave}
function fieldHtml(f,v,ro){const id='f-'+f.k;const dis=ro?' disabled':'';
 if(f.t==='sel')return `<label>${f.l}${selHtml(id,f.o(),v??'',f.req?null:'—').replace('<select','<select'+dis)}</label>`;
 if(f.t==='chk')return `<label class="chk"><input type="checkbox" id="${id}"${v?' checked':''}${dis}> ${f.l}</label>`;
 if(f.t==='multi'){const vs=v||[];return `<fieldset><legend>${f.l}</legend><div class="multi">${f.o().map(([o,l])=>`<label class="chk"><input type="checkbox" name="${id}" value="${esc(o)}"${vs.includes(o)?' checked':''}${dis}> ${esc(l)}</label>`).join('')||'<span class="muted">لا يوجد</span>'}</div></fieldset>`}
 if(f.t==='lines'){const rows=v||[];return `<fieldset><legend>${f.l}</legend><div class="scroll"><table class="lines" id="${id}"><thead><tr>${f.cols.map(c=>`<th>${c.l}</th>`).join('')}${f.fixed?'':'<th></th>'}</tr></thead><tbody>${rows.map(r=>lineRow(f,r,ro)).join('')}</tbody></table></div>${ro||f.fixed?'':`<button type="button" class="sm ghost" data-act="addline" data-f="${f.k}">+ إضافة سطر</button>`}</fieldset>`}
 return `<label>${f.l}<input id="${id}" type="${f.t==='num'?'number':f.t==='date'?'date':'text'}"${f.t==='num'?' step="any" inputmode="decimal"':''} value="${esc(v??'')}"${dis}></label>`}
function lineRow(f,r,ro){const dis=ro?' disabled':'';return `<tr data-raw="${esc(JSON.stringify(r))}">${f.cols.map(c=>{const v=r[c.k];if(c.t==='ro')return `<td>${esc(c.f?c.f(v):v)}</td>`;
 if(c.t==='sel')return `<td>${selHtml('',c.o(),v||'',c.blank??null).replace('<select','<select data-c="'+c.k+'"'+dis)}</td>`;
 return `<td><input data-c="${c.k}" type="${c.t==='num'?'number':'text'}" step="any" value="${esc(v??'')}"${dis}></td>`}).join('')}${f.fixed?'':`<td>${ro?'':'<button type="button" class="sm ghost" data-act="rmline">✕</button>'}</td>`}</tr>`}
function openForm(title,fields,rec,onSave,ro,extra=''){form={fields,onSave};
 $('#dlg').innerHTML=`<form id="frm"><h2>${title}</h2><div class="grid">${fields.map(f=>fieldHtml(f,rec[f.k],ro)).join('')}</div>${extra}<div class="btns">${ro?'':'<button type="submit">حفظ</button>'}<button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;$('#dlg').showModal()}
function readForm(){const v={};for(const f of form.fields){const id='f-'+f.k;
 if(f.t==='chk')v[f.k]=$('#'+id).checked;else if(f.t==='multi')v[f.k]=[...document.querySelectorAll(`[name="${id}"]:checked`)].map(x=>x.value);
 else if(f.t==='lines'){v[f.k]=[...document.querySelectorAll('#'+id+' tbody tr')].map(tr=>{const o=JSON.parse(tr.dataset.raw||'{}');tr.querySelectorAll('[data-c]').forEach(e=>{const c=f.cols.find(x=>x.k===e.dataset.c);o[c.k]=c.t==='num'?(+e.value||0):e.value});return o}).filter(o=>f.fixed||Object.values(o).some(x=>x))}
 else{const e=$('#'+id);v[f.k]=f.t==='num'?(e.value===''?'':+e.value):e.value.trim()}
 if(f.req&&(v[f.k]===''||v[f.k]==null))throw new Error('الحقل مطلوب: '+f.l)}return v}
function editRec(k,id){const c=CRUD[k];const r=id?byId(k,id):{};const ro=id&&c.editable&&!c.editable(r);
 if(!id&&c.createFields){openForm(c.add,c.createFields,{},v=>{c.create(v);persist(...KEYS)});return}
 const rec=id?r:Object.fromEntries(c.fields.map(f=>[f.k,typeof f.def==='function'?f.def():f.def??(f.auto?f.auto():f.t==='lines'||f.t==='multi'?[]:'')]));
 let extra='';if(k==='counts'&&r.status==='مغلق')extra=`<p>قيمة الفرق: <b>${money(r.variance)}</b></p>`;
 openForm((id?(ro?'عرض ':'تعديل ')+(r.ref||r.name||''):c.add),c.fields,rec,v=>{if(id)Object.assign(r,v);else{const n={id:uid(),...v};if(c.ref)n.ref=nextRef(c.ref);if(c.init)c.init(n);S[k].push(n)}persist(k,'meta')},ro,extra)}

// ---------- orders ----------
function showOrder(id){const o=byId('orders',id);form=null;
 $('#dlg').innerHTML=`<div><h2>طلب ${esc(o.ref)} <span class="${o.status==='تم'?'tag ok':'tag bad'}">${o.status}</span></h2><p class="muted">${esc(nameOf('branches',o.branch))} · ${esc(o.source)} · ${esc(o.date)}${o.customer?' · '+esc(nameOf('customers',o.customer)):''}</p>
 <table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>التكلفة</th></tr></thead><tbody>${o.lines.map(l=>`<tr><td>${esc(l.name)}${(l.mods||[]).map(m=>`<br><small>+ ${esc(m.name)}</small>`).join('')}</td><td>${l.qty}</td><td>${money(l.unit)}</td><td>${money(l.gross)}</td><td>${money(l.cost)}</td></tr>`).join('')}</tbody></table>
 <div class="sum"><span>المجموع الفرعي</span><b>${money(o.sub)}</b><span>الخصم${o.promo?' ('+esc(nameOf('promos',o.promo))+')':''}</span><b>${money(o.disc)}</b><span>الضريبة</span><b>${money(o.tax)}</b>${o.fee?`<span>رسوم التوصيل</span><b>${money(o.fee)}</b>`:''}<span>الإجمالي</span><b>${money(o.total)}</b><span>تكلفة المواد</span><b>${money(o.cost)}</b><span>الدفع</span><b>${o.pay.map(p=>esc(p.method)+' '+money(p.amount)).join('، ')}</b>${o.refund?`<span>مبلغ الإرجاع</span><b>${money(o.refund)} ${esc(o.reason||'')}</b>`:''}</div>
 ${o.status==='تم'?`<fieldset><legend>إرجاع الطلب</legend><div class="grid">${selHtml('ret-reason',S.reasons.filter(r=>r.kind==='إرجاع').map(r=>[r.name,r.name]),'',null).replace('<select','<select aria-label="سبب الإرجاع"')}<label class="chk"><input type="checkbox" id="ret-stock"> إعادة المواد إلى المخزون</label></div><button class="danger" data-act="return" data-id="${o.id}">إرجاع الطلب</button></fieldset>`:''}
 <div class="btns"><button class="ghost" data-act="close">إغلاق</button></div></div>`;$('#dlg').showModal()}

// ---------- POS ----------
function posView(){if(!cart.branch||!byId('branches',cart.branch))cart.branch=BR||(S.branches[0]||{}).id||'';const cat=ui.posCat||'';
 const prods=S.products.filter(p=>p.active&&(!cat||p.cat===cat));const cats=S.categories.filter(c=>S.products.some(p=>p.cat===c.id&&p.active));
 const d=cart.lines.length?priceOrder(cart):{lines:[],sub:0,disc:0,tax:0,fee:0,total:0};
 return `<div class="head"><h1>نقطة البيع</h1></div><div class="pos"><div><div class="tabs">${[['','الكل'],...cats.map(c=>[c.id,c.name])].map(([v,l])=>`<button data-act="poscat" data-v="${v}" class="${v===cat?'on':''}">${esc(l)}</button>`).join('')}</div>
 <div class="tiles">${prods.map(p=>`<button class="tile" data-act="padd" data-id="${p.id}"><b>${esc(p.name)}</b><span>${money(p.price)}</span></button>`).join('')}${S.combos.map(c=>`<button class="tile combo" data-act="cadd" data-id="${c.id}"><b>${esc(c.name)}</b><span>كومبو · ${money(c.price)}</span></button>`).join('')}</div></div>
 <div class="card cart"><div class="grid">${selHtml('c-branch',opts('branches')(),cart.branch,null).replace('<select','<select aria-label="الفرع"')}${selHtml('c-source',['كاشير','هنقرستيشن','جاهز','مرسول','طلب هاتفي'].map(x=>[x,x]),cart.source,null).replace('<select','<select aria-label="المصدر"')}${selHtml('c-customer',opts('customers')().filter(([id])=>!byId('customers',id).black),cart.customer,'بدون عميل')}${selHtml('c-zone',opts('zones')(),cart.zone,'بدون توصيل')}${selHtml('c-promo',S.promos.filter(p=>p.active).map(p=>[p.id,p.name]),cart.promo,'بدون عرض')}${selHtml('c-method',['نقدي','مدى','بطاقة ائتمان','آبل باي','تطبيق التوصيل','آجل'].map(x=>[x,x]),cart.method,null).replace('<select','<select aria-label="طريقة الدفع"')}</div>
 <ul class="cl">${d.lines.map((l,i)=>`<li><div><b>${esc(l.name)}</b>${(l.mods||[]).map(m=>`<small> + ${esc(m.name)}</small>`).join('')}<br><small>${money(l.unit)}</small></div><div class="qty"><button class="sm ghost" data-act="cq" data-i="${i}" data-d="-1">−</button><span>${l.qty}</span><button class="sm ghost" data-act="cq" data-i="${i}" data-d="1">+</button></div><b>${money(l.gross)}</b></li>`).join('')||'<li class="empty">اختر منتجًا لإضافته</li>'}</ul>
 <div class="sum"><span>المجموع الفرعي</span><b>${money(d.sub)}</b><span>الخصم</span><b>${money(d.disc)}</b><span>الضريبة</span><b>${money(d.tax)}</b><span>التوصيل</span><b>${money(d.fee)}</b><span class="big">الإجمالي</span><b class="big">${money(d.total)}</b></div>
 <button class="wide" data-act="checkout"${d.lines.length?'':' disabled'}>إتمام الطلب</button></div></div>`}
function addProduct(pid){const p=byId('products',pid);const mods=(p.mods||[]).map(m=>byId('modifiers',m)).filter(Boolean);
 if(!mods.length){cart.lines.push({kind:'product',pid,qty:1,mods:[]});render();return}
 form=null;$('#dlg').innerHTML=`<form id="modfrm"><h2>${esc(p.name)}</h2>${mods.map((m,mi)=>`<fieldset><legend>${esc(m.name)}</legend><div class="multi">${m.options.map((o,oi)=>`<label class="chk"><input type="checkbox" name="mod" value="${mi}:${oi}"> ${esc(o.name)} ${o.price?'(+'+money(o.price)+')':''}</label>`).join('')}</div></fieldset>`).join('')}<div class="btns"><button type="submit">إضافة</button><button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;
 $('#dlg').showModal();$('#modfrm').onsubmit=e=>{e.preventDefault();const sel=[...document.querySelectorAll('[name=mod]:checked')].map(x=>{const[a,b]=x.value.split(':');return{...mods[a].options[b]}});cart.lines.push({kind:'product',pid,qty:1,mods:sel});$('#dlg').close();render()}}

// ---------- dashboard ----------
function range(period,back=0){const t=new Date();let from,to;if(period==='day'){t.setDate(t.getDate()-back);from=to=localDate(t)}else{const n=period==='week'?7:30;const e=new Date();e.setDate(e.getDate()-back*n);const s=new Date(e);s.setDate(s.getDate()-n+1);from=localDate(s);to=localDate(e)}return[from,to]}
const bars=(list,fmt=money)=>{const mx=Math.max(1,...list.map(x=>x[1]));return `<div class="bars">${list.map(([l,v])=>`<div class="br"><span>${esc(l)}</span><i style="width:${(v/mx*100).toFixed(1)}%"></i><b>${fmt(v)}</b></div>`).join('')||'<p class="muted">لا توجد بيانات</p>'}</div>`};
function delta(a,b){if(!b)return '';const d=(a-b)/Math.abs(b)*100;return `<small class="${d>=0?'up':'down'}">${d>=0?'▲':'▼'} ${pct(Math.abs(d))}</small>`}
function dashView(){const tab=ui.dashTab;const [f,t]=range(ui.period),[pf,pt]=range(ui.period,1);const cur=ordersIn(f,t,BR);const nowT=localStamp().slice(11);let prev=ordersIn(pf,pt,BR);if(ui.period==='day')prev=prev.filter(o=>o.date.slice(11)<=nowT);const k=kpis(cur),p=kpis(prev);
 const per=`<div class="seg">${[['day','اليوم'],['week','آخر 7 أيام'],['month','آخر 30 يومًا']].map(([v,l])=>`<button data-act="period" data-v="${v}" class="${ui.period===v?'on':''}">${l}</button>`).join('')}</div>`;
 const tabs=`<div class="bar"><div class="tabs">${[['general','عام'],['branches','الفروع'],['inventory','المخزون']].map(([v,l])=>`<button data-act="dtab" data-v="${v}" class="${tab===v?'on':''}">${l}</button>`).join('')}</div></div>`;
 let body='';
 if(tab==='general'){const hrs=Array.from({length:24},(_,h)=>[h,0]);cur.forEach(o=>{if(o.status==='تم')hrs[+o.date.slice(11,13)][1]+=o.sub-o.disc});const used=hrs.filter(([h,v])=>v||(h>=7&&h<=22));const mx=Math.max(1,...used.map(x=>x[1]));
  const ok=cur.filter(o=>o.status==='تم');
  body=`<div class="kpis">${[['الطلبات',k.orders,p.orders,num],['صافي المبيعات',k.net,p.net,money],['صافي المدفوعات',k.payments,p.payments,money],['مبلغ الإرجاع',k.refund,p.refund,money],['مبلغ الخصم',k.disc,p.disc,money],['تكلفة المواد',k.cost,p.cost,money],['نسبة تكلفة الطعام',k.foodcost,p.foodcost,pct],['هامش الربح الإجمالي',k.margin,p.margin,pct]].map(([l,v,pv,fm])=>`<div class="kpi"><span>${l}</span><b>${fm(v)}</b>${delta(v,pv)}</div>`).join('')}</div>
  <div class="card"><h3>المبيعات لكل ساعة</h3><div class="hours">${used.map(([h,v])=>`<div title="${money(v)}"><i style="height:${(v/mx*100).toFixed(1)}%"></i><span>${h}</span></div>`).join('')}</div></div>
  <div class="cols"><div class="card"><h3>أعلى المنتجات</h3>${bars(productSales(cur).slice(0,6).map(r=>[r.name,r.sales]))}</div><div class="card"><h3>طرق الدفع</h3>${bars(groupSum(ok.flatMap(o=>o.pay),x=>x.method,x=>+x.amount))}</div>
  <div class="card"><h3>الفروع</h3>${bars(groupSum(ok,o=>nameOf('branches',o.branch),o=>o.sub-o.disc))}</div><div class="card"><h3>أنواع الطلب</h3>${bars(groupSum(cur,o=>o.source,()=>1),num)}</div></div>`}
 else if(tab==='branches'){body=`<div class="scroll card"><table><thead><tr><th>الفرع</th><th>الطلبات</th><th>صافي المبيعات</th><th>التغير</th><th>متوسط الطلب</th><th>تكلفة الطعام</th><th>الإرجاع</th><th>قيمة المخزون</th></tr></thead><tbody>${S.branches.map(b=>{const a=kpis(ordersIn(f,t,b.id)),z=kpis(ordersIn(pf,pt,b.id));return `<tr><td>${esc(b.name)}</td><td>${a.orders}</td><td>${money(a.net)}</td><td>${delta(a.net,z.net)||'—'}</td><td>${money(a.orders?a.net/a.orders:0)}</td><td>${pct(a.foodcost)}</td><td>${money(a.refund)}</td><td>${money(stockValue(b.id))}</td></tr>`}).join('')}</tbody></table></div>`}
 else{const low=S.items.filter(i=>!i.deleted&&stock(i.id,BR)<i.min);const mv=S.moves.filter(m=>m.date.slice(0,10)>=f&&m.date.slice(0,10)<=t&&(!BR||m.branch===BR));
  const byType=groupSum(mv,m=>TYPE[m.type]||m.type,m=>Math.abs(m.qty*m.cost));
  body=`<div class="kpis"><div class="kpi"><span>قيمة المخزون</span><b>${money(stockValue(BR))}</b></div><div class="kpi"><span>مواد تحت الحد الأدنى</span><b class="${low.length?'down':''}">${low.length}</b></div><div class="kpi"><span>طلبات شراء مسودة</span><b>${S.purchases.filter(DRAFT).length}</b></div><div class="kpi"><span>قيمة الهدر في الفترة</span><b>${money(S.waste.filter(w=>w.date.slice(0,10)>=f&&(!BR||w.branch===BR)).reduce((a,w)=>a+w.value,0))}</b></div></div>
  <div class="cols"><div class="card"><h3>مواد تحت الحد الأدنى</h3><table><thead><tr><th>المادة</th><th>الرصيد</th><th>الحد</th></tr></thead><tbody>${low.map(i=>`<tr><td>${esc(i.name)}</td><td class="warn">${num(stock(i.id,BR))} ${esc(i.unit)}</td><td>${num(i.min)}</td></tr>`).join('')||'<tr><td colspan="3" class="empty">كل الأرصدة فوق الحد</td></tr>'}</tbody></table></div><div class="card"><h3>حركة المخزون حسب النوع (بالقيمة)</h3>${bars(byType)}</div></div>`}
 return `<div class="head"><h1>الملخص</h1>${per}</div><p class="muted">المقارنة مع ${ui.period==='day'?'أمس حتى الساعة نفسها':'الفترة السابقة بنفس الطول'}</p>${tabs}${body}`}
const TYPE={sale:'استهلاك المبيعات',purchase:'استلام مشتريات','transfer-out':'تحويل صادر','transfer-in':'تحويل وارد','transfer-back':'تحويل مرفوض (مُعاد)',count:'فروقات الجرد',production:'إنتاج','production-use':'استهلاك الإنتاج',waste:'هدر',return:'مرتجع للمخزون'};

// ---------- reports ----------
// ---------- unified list shell: tabs + filter button + import/export ----------
const FUN='<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',CLOUD='<path d="M17.5 19H7a5 5 0 1 1 1-9.9A6 6 0 0 1 19.6 11 4 4 0 0 1 17.5 19z"/>';
ui.flt=ui.flt||{};ui.sel={};
function ioMenu(items){return `<details class="dd"><summary class="btn ghost">${svg(CLOUD)} استيراد / تصدير ${svg(CHEV,'chev')}</summary><div class="menu">${items.map(([a,l,k])=>`<button class="ghost" data-act="${a}" data-k="${k||''}">${l}</button>`).join('')}</div></details>`}
function pageHead(title,btns){return `<div class="head"><h1>${title}</h1><div class="btns">${btns}</div></div>`}
function fval(d,v){if(d.t==='sel'){const m=d.o().find(([x])=>x===v);return m?m[1]:v}if(d.t==='yn')return v==='1'?'نعم':'لا';return v}
function listCard(k,tabs,ti,defs,body){const F=ui.flt[k]||{};const act=defs.filter(d=>F[d.k]!==undefined&&F[d.k]!=='');
 return `<div class="card list"><div class="lt"><div class="tabs">${tabs.map((t,i)=>`<button data-act="tab" data-k="${k}" data-i="${i}" class="${i===ti?'on':''}">${t[0]}${t[1]!=null?` <small>${t[1]}</small>`:''}</button>`).join('')}</div>${defs.length?`<button class="ghost" data-act="flt" data-k="${k}">${svg(FUN)} تصفية${act.length?` <small class="badge">${act.length}</small>`:''}</button>`:''}</div>
 ${act.length?`<div class="chips">${act.map(d=>`<span class="chip">${esc(d.l)}: <b>${esc(fval(d,F[d.k]))}</b><button class="x" data-act="fx" data-k="${k}" data-f="${esc(d.k)}" aria-label="إزالة">×</button></span>`).join('')}<button class="sm ghost" data-act="fclear" data-k="${k}">مسح الكل</button></div>`:''}${body}</div>`}
function applyF(rows,defs,F,cols){for(const d of defs){const v=F[d.k];if(v===undefined||v==='')continue;const op=d.k.slice(-1);const key=/[><≥≤]/.test(op)?d.k.slice(0,-1):d.k;
 rows=rows.filter(r=>{if(d.k==='_q')return cols.some(([,f])=>String(f(r)).includes(v));const x=d.get?d.get(r):r[key];
  if(op==='>')return String(x||'').slice(0,10)>=v;if(op==='<')return String(x||'').slice(0,10)<=v;if(op==='≥')return +x>=+v;if(op==='≤')return +x<=+v;
  if(d.t==='sel')return x===v;if(d.t==='yn')return !!x===(v==='1');return String(x??'').includes(v)})}return rows}
function crudDefs(k){const c=CRUD[k];const seen=new Set(),out=[{k:'_q',l:'بحث',t:'text'}];
 for(const f of [...(c.createFields||[]),...(c.fields||[])]){if(seen.has(f.k)||f.auto&&f.k!=='code')continue;seen.add(f.k);
  if(f.t==='sel')out.push({k:f.k,l:f.l,t:'sel',o:f.o});else if(f.t==='date')out.push({k:f.k+'>',l:f.l+' من',t:'date'},{k:f.k+'<',l:f.l+' إلى',t:'date'});
  else if(f.t==='chk')out.push({k:f.k,l:f.l,t:'yn'});else if(f.t==='num'&&f.k!=='yield')out.push({k:f.k+'≥',l:f.l+' من',t:'num'},{k:f.k+'≤',l:f.l+' إلى',t:'num'});else if(!f.t||f.t==='text')out.push({k:f.k,l:f.l,t:'text'})}
 if(!seen.has('date')&&S[k].some(r=>r.date))out.push({k:'date>',l:'التاريخ من',t:'date'},{k:'date<',l:'التاريخ إلى',t:'date'});return out}
function crudView(k){const c=CRUD[k];const tabs=c.tabs||[['الكل',r=>1]];const ti=ui.tabs[k]||0;const defs=crudDefs(k);
 let base=S[k];if(c.branchKey&&BR)base=base.filter(r=>r[c.branchKey]===BR);base=applyF(base,defs,ui.flt[k]||{},c.cols);
 let rows=base.filter(tabs[ti]?tabs[ti][1]:()=>1).slice().reverse();
 const PS=20;const pg=Math.min(ui.page[k]||0,Math.max(0,Math.ceil(rows.length/PS)-1));const shown=rows.slice(pg*PS,pg*PS+PS);const sel=ui.sel[k]||(ui.sel[k]=new Set());
 const bulk=sel.size?`<div class="bulk"><b>${sel.size} محدد</b><button class="sm ghost" data-act="bcsv" data-k="${k}">نسخ المحدد كـ CSV</button>${c.soft||(!c.ro&&!c.delIf)?`<button class="sm ghost" data-act="bdel" data-k="${k}">${c.soft?'حذف المحدد':'حذف المحدد نهائيًا'}</button>`:''}<button class="sm ghost" data-act="bnone" data-k="${k}">إلغاء التحديد</button></div>`:'';
 const allOn=shown.length&&shown.every(r=>sel.has(r.id));
 const table=`${bulk}<div class="scroll"><table id="tbl"><thead><tr><th class="cb"><input type="checkbox" data-act="selall" data-k="${k}" aria-label="تحديد الكل"${allOn?' checked':''}></th>${c.cols.map(x=>`<th>${x[0]}</th>`).join('')}<th></th></tr></thead><tbody>${shown.map(r=>`<tr><td class="cb"><input type="checkbox" data-act="sel" data-k="${k}" data-id="${r.id}" aria-label="تحديد"${sel.has(r.id)?' checked':''}></td>${c.cols.map(([,f,cl])=>`<td class="${cl?cl(r):''}">${esc(f(r))}</td>`).join('')}<td class="act">${rowActs(k,r)}</td></tr>`).join('')||`<tr><td colspan="${c.cols.length+2}" class="empty">لا توجد سجلات مطابقة</td></tr>`}</tbody></table></div>${pager(k,pg,rows.length,PS)}`;
 return pageHead(c.title,ioMenu([...(c.io?[['import','استيراد من CSV',k]]:[]),['csv','تصدير الجدول (نسخ CSV)',k],['backup','نسخة احتياطية كاملة (JSON)']])+`<button data-act="new" data-k="${k}">${c.add}</button>`)
  +listCard(k,tabs.map(([l,f])=>[l,base.filter(f).length]),ti,defs,table)}
// ---------- orders ----------
function orderDefs(){return[{k:'ref',l:'الرقم المرجعي',t:'text'},{k:'branch',l:'الفرع',t:'sel',o:opts('branches')},{k:'customer',l:'العميل',t:'sel',o:opts('customers')},{k:'source',l:'المصدر',t:'sel',o:()=>[...new Set(S.orders.map(o=>o.source))].map(s=>[s,s])},{k:'promo',l:'العرض',t:'sel',o:opts('promos')},{k:'total≥',l:'الإجمالي من',t:'num'},{k:'total≤',l:'الإجمالي إلى',t:'num'},{k:'date>',l:'تاريخ العمل من',t:'date'},{k:'date<',l:'تاريخ العمل إلى',t:'date'}]}
const OTABS=[['الكل',o=>1],['تم',o=>o.status==='تم'],['مرتجع',o=>o.status==='مرتجع'],['كاشير',o=>o.source==='كاشير'],['تطبيقات التوصيل',o=>o.source!=='كاشير']];
function ordersView(){const defs=orderDefs();const ti=ui.tabs.orders||0;let base=S.orders;if(BR)base=base.filter(o=>o.branch===BR);base=applyF(base,defs,ui.flt.orders||{},[]);
 const rows=base.filter(OTABS[ti][1]).slice().reverse();const k=kpis(rows);const pg=Math.min(ui.page.orders||0,Math.max(0,Math.ceil(rows.length/20)-1));
 const body=`<div class="sumline">${rows.length} طلب · صافي المبيعات <b>${money(k.net)}</b> · المدفوعات <b>${money(k.payments)}</b> · التكلفة <b>${money(k.cost)}</b></div><div class="scroll"><table id="tbl"><thead><tr><th>الرقم المرجعي</th><th>الفرع</th><th>العميل</th><th>الحالة</th><th>المصدر</th><th>الإجمالي</th><th>التكلفة</th><th>تاريخ العمل</th></tr></thead><tbody>${rows.slice(pg*20,pg*20+20).map(o=>`<tr class="click" data-act="order" data-id="${o.id}"><td>${esc(o.ref)}</td><td>${esc(nameOf('branches',o.branch))}</td><td>${esc(nameOf('customers',o.customer)||'—')}</td><td class="${o.status==='تم'?'tag ok':'tag bad'}">${o.status}</td><td>${esc(o.source)}</td><td>${money(o.total)}</td><td>${money(o.cost)}</td><td>${esc(o.date)}</td></tr>`).join('')||'<tr><td colspan="8" class="empty">لا توجد طلبات مطابقة</td></tr>'}</tbody></table></div>${pager('orders',pg,rows.length,20)}`;
 return pageHead('الطلبات',ioMenu([['csv','تصدير كل الطلبات (نسخ CSV)','orders'],['csvtbl','تصدير الصفحة الحالية']])+`<a class="btn" href="#pos">طلب جديد</a>`)+listCard('orders',OTABS.map(([l,f])=>[l,base.filter(f).length]),ti,defs,body)}
// ---------- reports ----------
const RTABS={'r-sales':['المنتجات','التصنيفات','الأيام','الفروع','المصادر'],'r-pay':['طرق الدفع','الأيام','الفروع'],'r-inv':['الأرصدة','حركات المخزون','تحت الحد الأدنى'],'r-cost':['تكلفة الوصفات','النظري مقابل الفعلي','الهدر']};
function repDefs(k){const d=[{k:'from',l:'من تاريخ',t:'date'},{k:'to',l:'إلى تاريخ',t:'date'},{k:'branch',l:'الفرع',t:'sel',o:opts('branches')}];
 if(k==='r-sales')d.push({k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'source',l:'المصدر',t:'sel',o:()=>[...new Set(S.orders.map(o=>o.source))].map(s=>[s,s])});
 if(k==='r-inv')d.push({k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'type',l:'نوع الحركة',t:'sel',o:()=>Object.entries(TYPE)});
 if(k==='r-cost')d.push({k:'cat',l:'التصنيف',t:'sel',o:opts('categories')});return d}
function table(head,rows,foot){return `<div class="scroll"><table id="tbl"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}" class="empty">لا توجد بيانات</td></tr>`}</tbody>${foot&&rows.length?`<tfoot><tr>${foot.map(c=>`<td>${esc(c)}</td>`).join('')}</tr></tfoot>`:''}</table></div>`}
function repView(k){const F=ui.flt[k]||(ui.flt[k]={});if(!F.from){const[a,b]=range('month');F.from=a;F.to=b}const br=F.branch||BR;const ti=ui.tabs[k]||0;const defs=repDefs(k);
 let list=ordersIn(F.from,F.to||'9999',br);if(F.source)list=list.filter(o=>o.source===F.source);const ok=list.filter(o=>o.status==='تم');const K=kpis(list);
 const title={'r-sales':'تقرير المبيعات','r-pay':'تقرير المدفوعات','r-inv':'تقرير المخزون','r-cost':'تقرير التكاليف'}[k];let kp='',body='';
 const catOK=(cat)=>!F.cat||cat===F.cat;
 if(k==='r-sales'){kp=[['صافي المبيعات',money(K.net)],['الطلبات',K.orders],['متوسط الطلب',money(K.orders?K.net/K.orders:0)],['الضريبة',money(K.tax)],['الخصومات',money(K.disc)],['المرتجعات',money(K.refund)]];
  let ps=productSales(list).map(r=>{const p=S.products.find(x=>x.name===r.name)||S.combos.find(x=>x.name===r.name)||{};return{...r,cat:p.cat}}).filter(r=>catOK(r.cat));
  const sum=a=>a.reduce((x,y)=>x+y,0);
  if(ti===0)body=table(['المنتج','الكمية','صافي المبيعات','التكلفة','الربح','تكلفة الطعام'],ps.map(r=>[r.name,r.qty,money(r.sales),money(r.cost),money(r.profit),pct(r.pct)]),['الإجمالي',sum(ps.map(r=>r.qty)),money(sum(ps.map(r=>r.sales))),money(sum(ps.map(r=>r.cost))),money(sum(ps.map(r=>r.profit))),'']);
  else if(ti===1){const m={};ps.forEach(r=>{const c=nameOf('categories',r.cat)||'كومبو';const x=m[c]||(m[c]={qty:0,sales:0,cost:0});x.qty+=r.qty;x.sales+=r.sales;x.cost+=r.cost});const rows=Object.entries(m).sort((a,b)=>b[1].sales-a[1].sales);body=`<div class="pad">${bars(rows.map(([c,x])=>[c,x.sales]))}</div>`+table(['التصنيف','الكمية','صافي المبيعات','التكلفة','الربح'],rows.map(([c,x])=>[c,x.qty,money(x.sales),money(x.cost),money(x.sales-x.cost)]))}
  else{const key=[,,o=>o.date.slice(0,10),o=>nameOf('branches',o.branch),o=>o.source][ti];const m={};list.forEach(o=>{const g=key(o);const x=m[g]||(m[g]={n:0,net:0,cost:0,ref:0});x.n++;if(o.status==='تم'){x.net+=o.sub-o.disc;x.cost+=o.cost}x.ref+=o.refund||0});let rows=Object.entries(m);rows.sort(ti===2?(a,b)=>a[0]<b[0]?1:-1:(a,b)=>b[1].net-a[1].net);
   body=(ti===2?'':`<div class="pad">${bars(rows.map(([g,x])=>[g,x.net]))}</div>`)+table([['','','اليوم','الفرع','المصدر'][ti],'الطلبات','صافي المبيعات','التكلفة','تكلفة الطعام','المرتجعات'],rows.map(([g,x])=>[g,x.n,money(x.net),money(x.cost),pct(x.net?x.cost/x.net*100:0),money(x.ref)]),['الإجمالي',list.length,money(K.net),money(K.cost),pct(K.foodcost),money(K.refund)])}}
 else if(k==='r-pay'){kp=[['صافي المدفوعات',money(K.payments)],['عدد العمليات',ok.reduce((a,o)=>a+o.pay.length,0)],['المرتجعات',money(K.refund)]];
  const key=[p=>p.method,p=>p.date.slice(0,10),p=>nameOf('branches',p.branch)][ti];const m={};ok.forEach(o=>o.pay.forEach(p=>{const g=key({...p,date:o.date,branch:o.branch});const x=m[g]||(m[g]={n:0,a:0});x.n++;x.a+=+p.amount}));
  let rows=Object.entries(m);rows.sort(ti===1?(a,b)=>a[0]<b[0]?1:-1:(a,b)=>b[1].a-a[1].a);body=(ti===1?'':`<div class="pad">${bars(rows.map(([g,x])=>[g,x.a]))}</div>`)+table([['طريقة الدفع','اليوم','الفرع'][ti],'عدد العمليات','المبلغ','النسبة'],rows.map(([g,x])=>[g,x.n,money(x.a),pct(K.payments?x.a/K.payments*100:0)]),['الإجمالي',rows.reduce((a,r)=>a+r[1].n,0),money(K.payments),'100%'])}
 else if(k==='r-inv'){const items=S.items.filter(i=>!i.deleted&&catOK(i.cat)&&(!F.item||i.id===F.item));kp=[['قيمة المخزون',money(items.reduce((a,i)=>a+Math.max(0,stock(i.id,br))*i.cost,0))],['عدد المواد',items.length],['تحت الحد الأدنى',items.filter(i=>stock(i.id,br)<i.min).length]];
  if(ti===0)body=table(['المادة','كود التعريف','التصنيف','الوحدة','الرصيد','متوسط التكلفة','القيمة'],items.map(i=>{const q=stock(i.id,br);return[i.name,i.code,nameOf('categories',i.cat),i.unit,num(q),money(i.cost),money(Math.max(0,q)*i.cost)]}),['الإجمالي','','','','','',kp[0][1]]);
  else if(ti===1){const ids=new Set(items.map(i=>i.id));const mv=S.moves.filter(m=>ids.has(m.item)&&m.date.slice(0,10)>=F.from&&m.date.slice(0,10)<=(F.to||'9999')&&(!br||m.branch===br)&&(!F.type||m.type===F.type)).slice().reverse();
   body=`<div class="sumline">${mv.length} حركة${mv.length>500?' · يظهر أحدث 500':''}</div>`+table(['التاريخ','المرجع','النوع','الفرع','المادة','الكمية','القيمة'],mv.slice(0,500).map(m=>[m.date,m.ref,TYPE[m.type]||m.type,nameOf('branches',m.branch),nameOf('items',m.item),num(m.qty),money(m.qty*m.cost)]))}
  else body=table(['المادة','الرصيد','الحد الأدنى','النقص','آخر سعر شراء'],items.filter(i=>stock(i.id,br)<i.min).map(i=>{const q=stock(i.id,br);const l=S.purchases.filter(p=>p.status==='مستلم').flatMap(p=>p.lines).filter(x=>x.item===i.id).pop();return[i.name+' ('+i.unit+')',num(q),num(i.min),num(i.min-q),l?money(l.cost):'—']}))}
 else{const mv=S.moves.filter(m=>m.date.slice(0,10)>=F.from&&m.date.slice(0,10)<=(F.to||'9999')&&(!br||m.branch===br));
  const rows=S.items.filter(i=>!i.deleted&&catOK(i.cat)).map(i=>{const g=t=>-mv.filter(m=>m.item===i.id&&t.includes(m.type)).reduce((a,m)=>a+m.qty,0);const theo=g(['sale','return']),w=g(['waste']),v=g(['count']);return{i,theo,w,v,act:theo+w+v}}).filter(r=>r.theo||r.w||r.v);
  const tv=rows.reduce((a,r)=>a+r.theo*r.i.cost,0),av=rows.reduce((a,r)=>a+r.act*r.i.cost,0);kp=[['تكلفة الطعام النظرية',pct(K.net?tv/K.net*100:0)],['تكلفة الطعام الفعلية',pct(K.net?av/K.net*100:0)],['الفرق بالقيمة',money(av-tv)]];
  if(ti===0)body=table(['المنتج','التصنيف','السعر','تكلفة الوصفة','الربح للوحدة','تكلفة الطعام'],S.products.filter(p=>catOK(p.cat)).map(p=>{const c=productCost(p.id);return[p.name,nameOf('categories',p.cat),money(p.price),money(c),money(p.price-c),pct(p.price?c/p.price*100:0)]}));
  else if(ti===1)body=table(['المادة','الاستهلاك حسب الوصفات','الهدر','فروقات الجرد','الاستهلاك الفعلي','قيمة الفرق'],rows.map(r=>[r.i.name+' ('+r.i.unit+')',num(r.theo),num(r.w),num(r.v),num(r.act),money((r.act-r.theo)*r.i.cost)]),['الإجمالي','','','','',money(av-tv)]);
  else{const ws=S.waste.filter(w=>w.date.slice(0,10)>=F.from&&w.date.slice(0,10)<=(F.to||'9999')&&(!br||w.branch===br));body=table(['التاريخ','المرجع','الفرع','المادة','الكمية','السبب','القيمة'],ws.map(w=>[w.date,w.ref,nameOf('branches',w.branch),nameOf('items',w.item),num(w.qty),w.reason,money(w.value)]),['الإجمالي','','','','','',money(ws.reduce((a,w)=>a+w.value,0))])}}
 return pageHead(title,ioMenu([['csvtbl','تصدير الجدول (نسخ CSV)']]))+`<div class="kpis">${kp.map(([l,v])=>`<div class="kpi"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`+listCard(k,RTABS[k].map(l=>[l,null]),ti,defs,body)}
// ---------- filter drawer ----------
function defsFor(k){return k==='orders'?orderDefs():k.startsWith('r-')?repDefs(k):crudDefs(k)}
function openFilter(k){const defs=defsFor(k);const F=ui.flt[k]||{};form=null;
 $('#dlg').innerHTML=`<form id="ffrm"><h2>تصفية</h2><div class="grid">${defs.map((d,i)=>{const id='ff-'+i,v=F[d.k]??'';
  if(d.t==='sel')return `<label>${esc(d.l)}${selHtml(id,d.o(),v,'الكل')}</label>`;if(d.t==='yn')return `<label>${esc(d.l)}${selHtml(id,[['1','نعم'],['0','لا']],v,'الكل')}</label>`;
  return `<label>${esc(d.l)}<input id="${id}" type="${d.t==='date'?'date':d.t==='num'?'number':'text'}" step="any" value="${esc(v)}"></label>`}).join('')}</div>
 <div class="btns"><button type="submit">تطبيق</button><button type="button" class="ghost" data-act="fclear" data-k="${k}">مسح الكل</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;
 $('#dlg').showModal();$('#ffrm').onsubmit=e=>{e.preventDefault();const N={};defs.forEach((d,i)=>{const v=$('#ff-'+i).value.trim();if(v!=='')N[d.k]=v});if(k.startsWith('r-')&&!N.from){const[a,b]=range('month');N.from=a;N.to=N.to||b}ui.flt[k]=N;ui.page[k]=0;$('#dlg').close();render()}}

// ---------- settings ----------
function settingsView(){return `<div class="head"><h1>الإعدادات والبيانات</h1></div><div class="cols"><div class="card"><h3>حالة الحفظ</h3><p>${SBX?'تُحفظ البيانات في قاعدة بيانات Supabase السحابية على حساب '+esc(SBX.email()||'')+'، مع نسخة في هذا المتصفح.':'تُحفظ البيانات في قاعدة بيانات هذه الصفحة على حسابك، مع نسخة في هذا المتصفح.'} الحالة الآن: <b id="sync2">${esc(syncState)}</b></p>
 <p>${S.orders.length} طلب · ${S.items.length} مادة · ${S.products.length} منتج · ${S.moves.length} حركة مخزون</p>${SBX?'<button class="ghost" data-act="logout">تسجيل الخروج</button>':''}</div>
 <div class="card"><h3>بيانات تجريبية</h3><p>تحميل مقهى تجريبي بأربعة فروع وشهر من الطلبات. سيحل محل كل البيانات الحالية.</p><button data-act="demo" class="ghost">تحميل البيانات التجريبية</button> <button data-act="wipe" class="danger">مسح كل البيانات</button></div>
 <div class="card"><h3>نسخة احتياطية</h3><p>انسخ البيانات كـ JSON واحفظها، أو الصقها هنا لاستعادتها.</p><button data-act="backup" class="ghost">نسخ النسخة الاحتياطية</button><textarea id="restore" rows="4" placeholder="الصق JSON هنا"></textarea><button data-act="restore" class="ghost">استعادة</button></div></div>`}

// ---------- render & events ----------
function render(){const r=route();$('#nav').innerHTML=navHtml();const low=S.items.filter(i=>!i.deleted&&stock(i.id,BR)<i.min).length;$('#bell').innerHTML=`<a class="ib" href="#items" data-act="lowtab" title="تنبيهات المخزون: ${low} مادة تحت الحد" aria-label="تنبيهات المخزون">${svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>')}${low?`<i>${low}</i>`:''}</a>`;$('#gb').innerHTML=selHtml('g-branch',S.branches.map(b=>[b.id,b.name]),BR,'كل الفروع').replace('<select','<select aria-label="الفرع"');
 const m=$('#main');const empty=!S.branches.length&&r!=='settings'?`<div class="card hero"><div><h2>ابدأ بإعداد مطعمك</h2><p>أضف فروعك ومواد المخزون ومنتجاتك من القائمة، أو حمّل مقهى تجريبيًا لتجربة كل الدورات: البيع واستهلاك الوصفات والشراء والتحويل والجرد.</p></div><button data-act="demo">تحميل البيانات التجريبية</button></div>`:'';
 m.innerHTML=crumbHtml()+empty+(r==='dashboard'?dashView():r==='orders'?ordersView():r==='pos'?posView():r.startsWith('r-')?repView(r):r==='settings'?settingsView():crudView(r));
 const q=ui.focus&&document.getElementById(ui.focus);if(q){q.focus();q.setSelectionRange?.(q.value.length,q.value.length)}ui.focus=null}
function toast(t,bad){const e=$('#toast');e.textContent=t;e.className=bad?'show bad':'show';clearTimeout(e._t);e._t=setTimeout(()=>e.className='',3200)}
function tableCsv(){const t=$('#tbl');if(!t)return'';return [...t.rows].map(r=>[...r.cells].filter((c,i,a)=>!(c.classList.contains('act'))&&!(r.parentNode.tagName==='THEAD'&&i===a.length-1&&!c.textContent)).map(c=>'"'+c.textContent.replace(/"/g,'""').trim()+'"').join(',')).join('\n')}
async function copy(text,label){try{await navigator.clipboard.writeText(text);toast(label||'تم النسخ')}catch(e){$('#dlg').innerHTML=`<div><h2>انسخ النص</h2><textarea rows="12" readonly>${esc(text)}</textarea><div class="btns"><button class="ghost" data-act="close">إغلاق</button></div></div>`;$('#dlg').showModal()}}
function ask(msg,ok){form=null;$('#dlg').innerHTML=`<div><h2>تأكيد</h2><p>${msg}</p><div class="btns"><button class="danger" data-act="yes">نعم، متابعة</button><button class="ghost" data-act="close">إلغاء</button></div></div>`;$('#dlg')._yes=ok;$('#dlg').showModal()}
function importCsv(k){const c=CRUD[k];const simple=c.fields.filter(f=>!['lines','multi'].includes(f.t));form=null;
 $('#dlg').innerHTML=`<div><h2>استيراد ${c.title}</h2><p class="muted">الصق CSV بصف عناوين يطابق: ${simple.map(f=>f.l).join('، ')}. للحقول المرتبطة استخدم الاسم كما هو (مثل اسم التصنيف).</p><textarea id="imp" rows="10"></textarea><div class="btns"><button data-act="doimport" data-k="${k}">استيراد</button><button class="ghost" data-act="close">إلغاء</button></div></div>`;$('#dlg').showModal()}
function parseCsv(t){const out=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'&&t[i+1]==='"'){f+='"';i++}else if(ch==='"')q=false;else f+=ch}else if(ch==='"')q=true;else if(ch===','||ch==='\t'){row.push(f);f=''}else if(ch==='\n'){row.push(f);out.push(row);row=[];f=''}else if(ch!=='\r')f+=ch}if(f||row.length){row.push(f);out.push(row)}return out.filter(r=>r.some(x=>x.trim()))}

document.addEventListener('click',async e=>{document.querySelectorAll('details.dd[open]').forEach(d=>{if(!d.contains(e.target)||e.target.closest('.menu'))d.open=false});const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,k=b.dataset.k,id=b.dataset.id;
 try{switch(a){
 case 'close':$('#dlg').close();break;
 case 'yes':{const f=$('#dlg')._yes;$('#dlg').close();f&&f();break}
 case 'tab':ui.tabs[k]=+b.dataset.i;ui.page[k]=0;ui.sel[k]=new Set();render();break;
 case 'pg':ui.page[k]=+b.dataset.v;render();scrollTo(0,0);break;
 case 'grp':{const g=b.dataset.g;const el=b.parentNode;ui.open[g]=!el.classList.contains('open');render();break}
 case 'lowtab':ui.tabs.items=3;ui.page.items=0;if(location.hash==='#items'){e.preventDefault();render()}break;
 case 'new':editRec(k);break;case 'edit':editRec(k,id);break;
 case 'soft':{const r=byId(k,id);r.deleted=!r.deleted;persist(k);render();break}
 case 'del':ask('حذف هذا السجل نهائيًا؟',()=>{S[k]=S[k].filter(x=>x.id!==id);persist(k);render()});break;
 case 'run':{const c=CRUD[k].actions[+b.dataset.i];c.run(id);persist(...KEYS);toast(c.msg);render();break}
 case 'addline':{const f=form.fields.find(x=>x.k===b.dataset.f);$('#f-'+f.k+' tbody').insertAdjacentHTML('beforeend',lineRow(f,{}));break}
 case 'rmline':b.closest('tr').remove();break;
 case 'csv':if(k==='orders'){const rows=[['الرقم المرجعي','الفرع','العميل','الحالة','المصدر','المجموع','الخصم','الضريبة','الإجمالي','التكلفة','التاريخ'],...S.orders.map(o=>[o.ref,nameOf('branches',o.branch),nameOf('customers',o.customer),o.status,o.source,o.sub,o.disc,o.tax,o.total,o.cost,o.date])];copy(rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n'),'نُسخت كل الطلبات كـ CSV')}else copy(tableCsv(),'نُسخ الجدول كـ CSV');break;
 case 'csvtbl':copy(tableCsv(),'نُسخ الجدول كـ CSV');break;
 case 'import':importCsv(k);break;
 case 'doimport':{const c=CRUD[k];const rows=parseCsv($('#imp').value);if(rows.length<2)throw new Error('لا توجد صفوف');const hd=rows[0].map(x=>x.trim());let n=0;
  for(const r of rows.slice(1)){const o={id:uid()};c.fields.forEach(f=>{const i=hd.indexOf(f.l);let v=i>=0?(r[i]||'').trim():'';if(f.t==='num')v=+v||0;else if(f.t==='chk')v=/^(1|نعم|true|yes)$/i.test(v);else if(f.t==='sel'){const m=f.o().find(([id,l])=>l===v||id===v||l.startsWith(v+' ('));v=m?m[0]:''}else if(f.t==='lines'||f.t==='multi')v=[];else if(!v&&f.auto)v=f.auto();o[f.k]=v});if(k==='products'&&o.active===false&&!hd.includes('نشط'))o.active=true;if(o.name){S[k].push(o);n++}}
  persist(k);$('#dlg').close();toast('استُورد '+n+' سجل');render();break}
 case 'order':showOrder(id);break;
 case 'return':{returnOrder(id,$('#ret-stock').checked,$('#ret-reason').value);persist('orders','moves');$('#dlg').close();toast('تم إرجاع الطلب');render();break}
 case 'flt':openFilter(k);break;
 case 'fx':{const F={...(ui.flt[k]||{})};delete F[b.dataset.f];if(k.startsWith('r-')&&!F.from){const[a1,b1]=range('month');F.from=a1;F.to=b1}ui.flt[k]=F;ui.page[k]=0;render();break}
 case 'fclear':ui.flt[k]={};ui.page[k]=0;if($('#dlg').open)$('#dlg').close();render();break;
 case 'sel':{const s=ui.sel[k]||(ui.sel[k]=new Set());b.checked?s.add(id):s.delete(id);render();break}
 case 'selall':{const s=ui.sel[k]||(ui.sel[k]=new Set());document.querySelectorAll('[data-act=sel]').forEach(x=>b.checked?s.add(x.dataset.id):s.delete(x.dataset.id));render();break}
 case 'bnone':ui.sel[k]=new Set();render();break;
 case 'bcsv':{const c=CRUD[k];const rows=S[k].filter(r=>ui.sel[k].has(r.id));copy([c.cols.map(x=>x[0]),...rows.map(r=>c.cols.map(([,f])=>f(r)))].map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n'),'نُسخ '+rows.length+' سجل كـ CSV');break}
 case 'bdel':{const c=CRUD[k];const ids=ui.sel[k];ask((c.soft?'حذف ':'حذف نهائي لـ ')+ids.size+' سجل؟',()=>{if(c.soft)S[k].forEach(r=>{if(ids.has(r.id))r.deleted=true});else S[k]=S[k].filter(r=>!ids.has(r.id));ui.sel[k]=new Set();persist(k);render()});break}
 case 'poscat':ui.posCat=b.dataset.v;render();break;
 case 'padd':addProduct(id);break;
 case 'cadd':cart.lines.push({kind:'combo',pid:id,qty:1,mods:[]});render();break;
 case 'cq':{const l=cart.lines[+b.dataset.i];l.qty+=+b.dataset.d;if(l.qty<=0)cart.lines.splice(+b.dataset.i,1);render();break}
 case 'checkout':{const o=placeOrder({...cart,pay:[{method:cart.method,amount:0}]});
  persist('orders','moves','customers','meta');cart.lines=[];toast('تم الطلب '+o.ref+' · '+money(o.total)+' · خُصمت المواد من المخزون');render();break}
 case 'logout':SBX&&SBX.logout();break;
 case 'period':ui.period=b.dataset.v;render();break;case 'dtab':ui.dashTab=b.dataset.v;render();break;
 case 'demo':ask('سيحل المقهى التجريبي محل كل البيانات الحالية. متابعة؟',()=>{seedDemo();BR='';persist(...KEYS,'meta');render();toast('حُمّلت البيانات التجريبية')});break;
 case 'wipe':ask('مسح كل البيانات نهائيًا؟ لا يمكن التراجع.',()=>{S=blank();BR='';persist(...KEYS,'meta');render()});break;
 case 'backup':copy(JSON.stringify(S),'نُسخت النسخة الاحتياطية');break;
 case 'restore':{const v=JSON.parse($('#restore').value);if(!v.items||!v.orders)throw new Error('ملف غير صالح');ask('استبدال كل البيانات بالنسخة الملصقة؟',()=>{S={...blank(),...v};persist(...KEYS,'meta');render();toast('تمت الاستعادة')});break}
 }}catch(err){toast(err.message||String(err),true)}});
document.addEventListener('submit',e=>{if(e.target.id!=='frm')return;e.preventDefault();try{const v=readForm();form.onSave(v);$('#dlg').close();toast('تم الحفظ');render()}catch(err){toast(err.message,true)}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.act==='search'){ui.q[t.dataset.k]=t.value;ui.page[t.dataset.k]=0;ui.focus=t.id;render()}});
document.addEventListener('change',e=>{const t=e.target;const id=t.id;
 if(id==='g-branch'){BR=t.value;cart.branch=BR||cart.branch;render()}
 else if(id.startsWith('of-')){ui.of[id.slice(3)]=t.value;ui.page.orders=0;render()}
 else if(id.startsWith('rp-')){ui.rep[id.slice(3)]=t.value;render()}
 else if(id.startsWith('c-')){cart[id.slice(2)]=t.value;if(id==='c-source'&&t.value!=='كاشير'&&t.value!=='طلب هاتفي')cart.method='تطبيق التوصيل';render()}});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
// boot
try{const raw=localStorage.getItem(LS);if(raw)S={...blank(),...JSON.parse(raw)}}catch(e){}
const h=window.claude?.hot;if(h){h.snapshot(()=>({cart,ui:{period:ui.period,dashTab:ui.dashTab}}))}
const start=d=>{if(d&&d.cart)cart=d.cart;if(d&&d.ui)Object.assign(ui,d.ui);render();SBX?SBX.boot():loadDb()};
h?.ready?h.ready(start):start(h?.data??{});
