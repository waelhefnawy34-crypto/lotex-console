// ===== Lotex UI =====
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(+n||0).toLocaleString('ar-SA-u-nu-latn',{minimumFractionDigits:2,maximumFractionDigits:2})+' ر.س';
const num=n=>(+n||0).toLocaleString('ar-SA-u-nu-latn',{maximumFractionDigits:3});
const pct=n=>(+n||0).toLocaleString('ar-SA-u-nu-latn',{maximumFractionDigits:1})+'%';
let BR='';// global branch filter
let cart={branch:'',customer:'',source:'كاشير',type:'محلي',guests:1,zone:'',promo:'',method:'نقدي',lines:[]};
let ui={dashTab:'general',period:'day',tabs:{},q:{},of:{},rep:{},page:{},chart:{}};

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
 ['المخزون',[['items','مواد المخزون'],['suppliers','الموردون'],['purchases','طلبات الشراء'],['transfers','طلبات التحويل'],['purchasing','الشراء'],['xfers','التحويلات'],['productions','الإنتاج'],['waste','الهدر'],['counts','جرد المخزون'],['sheets','نماذج الجرد'],['qadjust','تعديل الكمية'],['cadjust','تعديل التكلفة'],['otx','عمليات الطلب']]],
 ['قائمة المنتجات',[['categories','التصنيفات'],['products','المنتجات'],['modifiers','الإضافات'],['combos','الكومبو']]],
 ['التقارير',[['r-sales','تقارير المبيعات'],['r-pay','تقارير المدفوعات'],['r-inv','تقارير المخزون'],['r-biz','تقارير الأعمال'],['r-cost','تقارير التحليل']]],
 ['الإدارة والتسويق',[['branches','الفروع'],['taxes','الضرائب'],['taxgroups','المجموعات الضريبية'],['zones','مناطق التوصيل'],['tags','الوسوم'],['reasons','الأسباب'],['promos','العروض الترويجية'],['settings','الإعدادات والبيانات']]]];
const HP=()=>decodeURIComponent(location.hash.slice(1)).split('/');
const route=()=>{const p=HP();const h=p[0]==='doc'?p[1]:p[0]==='order'?'orders':p[0]==='product'?'products':p[0];return NAV.some(g=>g[1].some(x=>x[0]===h))?h:'dashboard'};
const IC={'الملخص':'<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z"/>','البيع والعملاء':'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>','المخزون':'<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>','قائمة المنتجات':'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>','التقارير':'<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>','الإدارة والتسويق':'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'};
const svg=(p,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const CHEV='<path d="m6 9 6 6 6-6"/>';ui.open={};
const groupOf=r=>NAV.find(g=>g[1].some(x=>x[0]===r));
function navHtml(){const r=route();const cg=groupOf(r)[0];return NAV.map(([g,xs])=>{if(xs.length===1)return `<div class="ng"><a href="#${xs[0][0]}" class="gh${xs[0][0]===r?' on':''}">${svg(IC[g])}${xs[0][1]}</a></div>`;
 const open=ui.open[g]??(g===cg);return `<div class="ng${open?' open':''}${g===cg?' cur':''}"><button class="gh" data-act="grp" data-g="${g}" aria-expanded="${open}">${svg(IC[g])}${g}${svg(CHEV,'chev')}</button><div class="sub">${xs.map(([k,l])=>`<a href="#${k}" class="${k===r?'on':''}">${l}</a>`).join('')}</div></div>`}).join('')}
function crumbHtml(){const r=route();const g=groupOf(r);const l=g[1].find(x=>x[0]===r)[1];if(g[1].length<2||HP().length>1)return '';return `<div class="crumb">${g[0]} / <b>${l}</b></div>${g[1].length>1?`<div class="mnav">${g[1].map(([k,x])=>`<a href="#${k}" class="${k===r?'on':''}">${x}</a>`).join('')}</div>`:''}`}

// ---------- option helpers ----------
const opts=k=>()=>S[k].filter(x=>!x.deleted).map(x=>[x.id,x.name]);
const itemOpts=()=>S.items.filter(x=>!x.deleted).map(x=>[x.id,x.name+' ('+(x.unit||'')+')']);
const selHtml=(id,list,val,blankLabel)=>`<select id="${id}">${blankLabel!=null?`<option value="">${esc(blankLabel)}</option>`:''}${list.map(([v,l])=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const custOrders=id=>S.orders.filter(o=>o.customer===id).length;
const lastOrder=id=>{const l=S.orders.filter(o=>o.customer===id);return l.length?l[l.length-1].date:''};
const stockValue=b=>r2(S.items.reduce((a,i)=>a+Math.max(0,stock(i.id,b))*i.cost,0));

// ---------- CRUD configs ----------
const DRAFT=r=>r.status==='مسودة';
const STC={'مسودة':'tag','معلق':'tag','مؤكد':'tag ok','مقبول':'tag ok','مغلق':'tag ok','مستلم':'tag ok','مكتمل':'tag ok','مرفوض':'tag bad','تم':'tag ok','مرتجع':'tag bad','نشط':'tag ok','غير نشط':'tag'};
const stc=r=>STC[r.status]||'tag';
const brName=id=>{const b=byId('branches',id);return b?b.name+(b.code?' ('+b.code+')':''):''};
const OTO=()=>OTYPES.map(x=>[x,x]);
const tagOpts=kind=>()=>S.tags.filter(t=>t.kind===kind).map(t=>[t.id,t.name]);
const taxOpts=()=>[...S.taxes.map(t=>[t.id,t.name]),...S.taxgroups.map(g=>[g.id,'مجموعة: '+g.name])];
const CM={ops:'من العمليات',fixed:'تكلفة ثابتة',ingredients:'من المكونات'};
const lineCost=l=>money((+l.qty||0)*(+l.cost||0));
const iCode=id=>(byId('items',id)||{}).code||'';
const iUnit=id=>{const i=byId('items',id)||{};return i.sunit||i.unit||''};
const docQtyCost=lines=>money(lines.reduce((a,l)=>a+(+l.qty||0)*((byId('items',l.item)||{}).cost||0),0));
// derived (read-only) collections built from the stock ledger
function xferRows(){const m={};for(const x of S.moves){if(!/^transfer-/.test(x.type))continue;const t=S.transfers.find(t=>t.ref===x.ref);const key=x.ref+':'+x.type;
  const r=m[key]||(m[key]={id:key,ref:(x.type==='transfer-in'?'TRR-':x.type==='transfer-out'?'TRS-':'TRB-')+x.ref.split('-')[1],to:x.ref,type:x.type==='transfer-out'?'صادر':x.type==='transfer-in'?'وارد':'إرجاع طلب التحويل',
   from:t?t.from:'',dest:t?t.to:'',branch:x.branch,status:'مغلق',date:x.date,created:x.date,createdBy:t?(t.sentBy||t.createdBy||ME):ME,moveRef:x.ref,moveType:x.type,n:0,value:0});r.n++;r.value+=Math.abs(x.qty*x.cost)}return Object.values(m)}
function otxRows(){const m={};for(const x of S.moves){if(x.type!=='sale'&&x.type!=='return')continue;const key=x.ref+':'+x.type;
  const r=m[key]||(m[key]={id:key,ref:'OC-'+x.ref.split('-')[1]+(x.type==='return'?'R':''),order:x.ref,type:x.type==='sale'?'إستهلاك':'مرتجع',branch:x.branch,status:'مغلق',date:x.date,created:x.date,moveRef:x.ref,moveType:x.type,n:0,value:0});r.n++;r.value+=Math.abs(x.qty*x.cost)}return Object.values(m)}
const moveTable=r=>{const mv=S.moves.filter(m=>m.ref===r.moveRef&&m.type===r.moveType);return{head:['الاسم','كود التعريف','الوحدة','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows:mv.map(m=>[nameOf('items',m.item),iCode(m.item),iUnit(m.item),num(m.qty),money(m.cost),money(Math.abs(m.qty*m.cost))]),foot:['الإجمالي','','','','',money(mv.reduce((a,m)=>a+Math.abs(m.qty*m.cost),0))]}};
const CRUD={
 customers:{title:'العملاء',one:'عميل',add:'إضافة عميل',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['لديه طلبات',r=>!r.deleted&&custOrders(r.id)>0],['لديه رصيد سالب',r=>!r.deleted&&r.balance<0],['في القائمة السوداء',r=>!r.deleted&&r.black],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name+(r.black?' (محظور)':'')],['الهاتف',r=>r.phone],['البريد الإلكتروني',r=>r.email],['إجمالي الطلبات',r=>custOrders(r.id)],['آخر طلب',r=>lastOrder(r.id)],['رصيد الحساب',r=>money(r.balance)]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'phone',l:'رقم الهاتف'},{k:'email',l:'البريد الإلكتروني'},{k:'balance',l:'رصيد الحساب',t:'num'},{k:'credit',l:'الحساب الآجل مفعل',t:'chk'},{k:'black',l:'في القائمة السوداء',t:'chk'},{k:'tags',l:'الوسوم',t:'multi',o:tagOpts('العملاء')},{k:'notes',l:'ملاحظات العميل'}]},
 items:{title:'مواد المخزون',one:'مادة',add:'إنشاء مادة',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['مواد خام',r=>!r.deleted&&!(r.recipe||[]).length],['مواد مصنعة',r=>!r.deleted&&(r.recipe||[]).length],['أقل من الحد',r=>!r.deleted&&stock(r.id,BR)<r.min],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name],['كود التعريف',r=>r.code],['التصنيف',r=>nameOf('categories',r.cat)],['وحدة التخزين',r=>r.sunit||r.unit],['طريقة حساب التكلفة',r=>CM[r.costMethod||'ops']],['متوسط التكلفة',r=>money(r.cost)],['الرصيد',r=>num(stock(r.id,BR))+' '+(r.unit||''),r=>stock(r.id,BR)<r.min?'warn':''],['الحد الأدنى',r=>num(r.min)],['قيمة الرصيد',r=>money(Math.max(0,stock(r.id,BR))*r.cost)]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'code',l:'كود التعريف',auto:()=>'IT-'+String(S.items.length+1).padStart(4,'0')},{k:'barcode',l:'باركود'},{k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'supplier',l:'المورد',t:'sel',o:opts('suppliers')},
   {k:'sunit',l:'وحدة التخزين'},{k:'unit',l:'وحدة المكون'},{k:'factor',l:'معامل التحويل بين التخزين والمكون',t:'num',def:1},{k:'costMethod',l:'طريقة حساب التكلفة',t:'sel',req:1,o:()=>[['ops','من العمليات'],['fixed','تكلفة ثابتة']],def:'ops'},{k:'cost',l:'التكلفة',t:'num'},{k:'min',l:'الحد الأدنى للطلب',t:'num'},
   {k:'retail',l:'منتج يباع بالتجزئة',t:'chk'},{k:'tags',l:'الوسوم',t:'multi',o:tagOpts('مواد المخزون')},
   {k:'yield',l:'ناتج وصفة الإنتاج (عدد الوحدات)',t:'num',def:1},{k:'recipe',l:'وصفة الإنتاج (للمواد المصنعة فقط)',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'}]}]},
 suppliers:{title:'الموردون',one:'مورد',add:'إضافة مورد',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name],['كود',r=>r.code],['جهة الاتصال',r=>r.contact],['الهاتف',r=>r.phone],['البريد',r=>r.email],['طلبات الشراء',r=>S.purchases.filter(p=>p.supplier===r.id).length],['إجمالي المشتريات',r=>money(S.purchasing.filter(p=>p.supplier===r.id&&p.status==='مغلق').reduce((a,p)=>a+(p.type==='مرتجع للمورد'?-1:1)*poTotal(p),0))]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'code',l:'كود',auto:()=>'SUP-'+String(S.suppliers.length+1).padStart(3,'0')},{k:'contact',l:'اسم جهة الاتصال'},{k:'phone',l:'الهاتف'},{k:'email',l:'البريد الإلكتروني'}]},
 purchases:{title:'طلبات الشراء',one:'طلب الشراء',add:'إنشاء طلب شراء',ref:'PO',doc:1,editable:DRAFT,delIf:DRAFT,branchKey:'branch',
  tabs:[['الكل',r=>1],['مسودة',DRAFT],['معلق',r=>r.status==='معلق'],['مؤكد',r=>r.status==='مؤكد'],['مرفوض',r=>r.status==='مرفوض'],['مغلق',r=>r.status==='مغلق'||r.status==='مستلم']],
  cols:[['الرقم المرجعي',r=>r.ref],['المورد',r=>nameOf('suppliers',r.supplier)],['الوجهة',r=>nameOf('branches',r.branch)],['الحالة',r=>r.status==='مستلم'?'مغلق':r.status,stc],['تاريخ العمل',r=>r.date],['تاريخ التسليم',r=>r.delivery||'—'],['تم الإنشاء',r=>r.created||r.date],['التكلفة الإجمالية',r=>money(poTotal(r))]],
  fields:[{k:'supplier',l:'المورد',t:'sel',o:opts('suppliers'),req:1},{k:'branch',l:'الوجهة',t:'sel',o:opts('branches'),req:1},{k:'delivery',l:'تاريخ التسليم',t:'date'},{k:'dtime',l:'وقت التسليم',t:'time'},{k:'date',l:'تاريخ العمل',t:'date',def:()=>localDate()},{k:'notes',l:'ملاحظات'},
   {k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'},{k:'cost',l:'تكلفة الوحدة',t:'num'}]}],
  init:r=>{r.status='مسودة'},
  actions:[{l:'إرسال',show:DRAFT,run:id=>sendPurchase(id),msg:'أُرسل طلب الشراء للمورد وأصبح معلقًا'},{l:'تأكيد',show:r=>r.status==='معلق',run:id=>approvePurchase(id),msg:'تم تأكيد طلب الشراء'},{l:'رفض',show:r=>r.status==='معلق',run:id=>rejectPurchase(id),msg:'رُفض طلب الشراء'},
   {l:'استلام',show:r=>['مسودة','معلق','مؤكد'].includes(r.status),run:id=>receivePurchase(id),msg:'تم الاستلام: أُنشئ مستند شراء وزاد الرصيد وتحدّث متوسط التكلفة'}],
  doc:r=>({info:[['المورد',nameOf('suppliers',r.supplier)],['الوجهة',brName(r.branch)],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['تأكيد بواسطة',r.approvedBy],['رفض بواسطة',r.rejectedBy],['تم الإنشاء في',r.created],['وقت الإرسال',r.sent],['تاريخ التسليم',[r.delivery,r.dtime].filter(Boolean).join(' ')],['التكلفة الإجمالية لطلب الشراء',money(poTotal(r))],['عدد الأصناف',r.lines.length],['مستند الاستلام',r.pur],['ملاحظات',r.notes]],
   head:['الاسم','كود التعريف','الكمية المتوفرة','تكلفة الوحدة','الكمية','إجمالي التكلفة'],rows:r.lines.map(l=>[nameOf('items',l.item),iCode(l.item),num(stock(l.item,r.branch))+' '+iUnit(l.item),money(l.cost),num(l.qty),lineCost(l)]),foot:['الإجمالي','','','','',money(poTotal(r))]})},
 transfers:{title:'طلبات التحويل',one:'طلب التحويل',add:'إنشاء طلب تحويل',doc:1,editable:DRAFT,delIf:DRAFT,tabs:[['الكل',r=>1],['مسودة',DRAFT],['معلق',r=>r.status==='معلق'],['مقبول',r=>r.status==='مقبول'],['مرفوض',r=>r.status==='مرفوض'],['مغلق',r=>r.status==='مغلق'||r.status==='مكتمل']],
  cols:[['الرقم المرجعي',r=>r.ref||'—'],['المستودع',r=>nameOf('branches',r.from)],['الوجهة',r=>nameOf('branches',r.to)],['الحالة',r=>r.status==='مكتمل'?'مغلق':r.status,stc],['تاريخ العمل',r=>r.status==='مسودة'?'—':r.date],['تم الإنشاء',r=>r.created||r.date],['عدد المواد',r=>r.lines.length]],
  fields:[{k:'from',l:'المستودع',t:'sel',o:opts('branches'),req:1},{k:'to',l:'الوجهة',t:'sel',o:opts('branches'),req:1},{k:'date',l:'تاريخ العمل',t:'date',def:()=>localDate()},{k:'notes',l:'ملاحظات'},{k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'}]}],
  init:r=>{r.status='مسودة'},actions:[{l:'إرسال',show:DRAFT,run:id=>sendTransfer(id),msg:'أُرسل التحويل وخُصمت المواد من المستودع'},{l:'قبول',show:r=>r.status==='معلق',run:id=>acceptTransfer(id),msg:'قُبل التحويل وأُضيفت المواد للوجهة'},{l:'رفض',show:r=>r.status==='معلق',run:id=>rejectTransfer(id),msg:'رُفض التحويل وأُعيدت المواد للمستودع'},{l:'إغلاق',show:r=>r.status==='مقبول',run:id=>closeTransfer(id),msg:'أُغلق التحويل'}],
  doc:r=>({info:[['المستودع',brName(r.from)],['الوجهة',brName(r.to)],['تاريخ العمل',r.status==='مسودة'?'':r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['وقت الإرسال',r.sent],['قبول بواسطة',r.acceptedBy],['رفض بواسطة',r.rejectedBy],['تم الإنشاء في',r.created],['عدد الاصناف',r.lines.length],['إجمالي التكلفة',docQtyCost(r.lines)],['ملاحظات',r.notes]],
   warn:DRAFT(r)&&r.lines.some(l=>l.qty>stock(l.item,r.from))?'الكمية المراد تحويلها أكثر من الكمية المتوفرة في المستودع لبعض المواد':'',
   head:['الاسم','كود التعريف','الكمية','الكمية المتوفرة','تكلفة الوحدة','إجمالي التكلفة'],rows:r.lines.map(l=>{const c=(byId('items',l.item)||{}).cost||0;return[nameOf('items',l.item),iCode(l.item),num(l.qty)+' '+iUnit(l.item),num(stock(l.item,r.from)),money(c),money(c*l.qty)]})})},
 purchasing:{title:'الشراء',one:'الشراء',add:'إنشاء شراء',doc:1,editable:DRAFT,delIf:DRAFT,branchKey:'branch',tabs:[['الكل',r=>1],['مسودة',DRAFT],['الشراء',r=>r.type==='الشراء'],['مرتجع للمورد',r=>r.type==='مرتجع للمورد']],
  cols:[['الرقم المرجعي',r=>r.ref],['المورد',r=>nameOf('suppliers',r.supplier)],['الوجهة',r=>nameOf('branches',r.branch)],['النوع',r=>r.type],['مرجع طلب الشراء',r=>r.po||'—'],['الحالة',r=>r.status,stc],['تاريخ العمل',r=>r.date||'—'],['تم الإنشاء',r=>r.created],['الإجمالي',r=>money(poTotal(r))]],
  fields:[{k:'type',l:'النوع',t:'sel',req:1,o:()=>[['الشراء','الشراء'],['مرتجع للمورد','مرتجع للمورد']]},{k:'supplier',l:'المورد',t:'sel',o:opts('suppliers'),req:1},{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'invoice',l:'رقم الفاتورة'},{k:'date',l:'تاريخ العمل',t:'date',def:()=>localDate()},{k:'notes',l:'ملاحظات'},
   {k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'},{k:'cost',l:'تكلفة الوحدة',t:'num'}]}],
  init:r=>{r.status='مسودة';r.ref=nextRef(r.type==='مرتجع للمورد'?'SR':'PUR')},actions:[{l:'إرسال وإغلاق',show:DRAFT,run:id=>closePurchasing(id),msg:'أُغلق المستند وتحدّث المخزون'}],
  doc:r=>({info:[['المورد',nameOf('suppliers',r.supplier)],['الفرع',brName(r.branch)],['النوع',r.type],['مرجع طلب الشراء',r.po],['رقم الفاتورة',r.invoice],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['تم الإنشاء في',r.created],['عدد الاصناف',r.lines.length],['الإجمالي',money(poTotal(r))],['ملاحظات',r.notes]],
   head:['الاسم','كود التعريف','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows:r.lines.map(l=>[nameOf('items',l.item),iCode(l.item),num(l.qty)+' '+iUnit(l.item),money(l.cost),lineCost(l)]),foot:['الإجمالي','','','',money(poTotal(r))]})},
 xfers:{title:'التحويلات',one:'التحويل',ro:1,virtual:xferRows,doc:1,tabs:[['الكل',r=>1],['صادر',r=>r.type==='صادر'],['وارد',r=>r.type==='وارد'],['إرجاع طلب التحويل',r=>r.type==='إرجاع طلب التحويل']],branchKey:'branch',
  cols:[['الرقم المرجعي',r=>r.ref],['المصدر',r=>nameOf('branches',r.from)],['الوجهة',r=>nameOf('branches',r.dest)],['مرجع طلب التحويل',r=>r.to],['النوع',r=>r.type],['الحالة',r=>r.status,stc],['تاريخ العمل',r=>r.date.slice(0,10)],['تم الإنشاء',r=>r.created]],
  fields:[{k:'type',l:'النوع',t:'sel',o:()=>['صادر','وارد','إرجاع طلب التحويل'].map(x=>[x,x])},{k:'branch',l:'الفرع',t:'sel',o:opts('branches')},{k:'to',l:'مرجع طلب التحويل'}],
  doc:r=>({info:[['المصدر',brName(r.from)],['الوجهة',brName(r.dest)],['النوع',r.type],['مرجع طلب التحويل',r.to],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['عدد الاصناف',r.n],['إجمالي التكلفة',money(r.value)]],...moveTable(r)})},
 productions:{title:'الإنتاج',one:'الإنتاج',add:'عملية إنتاج',ro:1,doc:1,branchKey:'branch',tabs:[['الكل',r=>1],['إنتاج',r=>1]],cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['النوع',r=>r.type||'إنتاج'],['المادة المصنعة',r=>nameOf('items',r.item)],['الكمية',r=>num(r.qty)],['إجمالي التكلفة',r=>money(r.cost)],['الحالة',r=>r.status||'مغلق',r=>'tag ok'],['تاريخ العمل',r=>r.date]],
  createFields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'item',l:'المادة المصنعة',t:'sel',o:()=>S.items.filter(i=>(i.recipe||[]).length&&!i.deleted).map(i=>[i.id,i.name]),req:1},{k:'qty',l:'الكمية المنتجة',t:'num',req:1}],create:v=>produce(v.branch,v.item,+v.qty),
  doc:r=>{const mv=S.moves.filter(m=>m.ref===r.ref);return{info:[['الفرع',brName(r.branch)],['النوع',r.type||'إنتاج'],['المادة المصنعة',nameOf('items',r.item)],['الكمية المنتجة',num(r.qty)],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['إجمالي التكلفة',money(r.cost)]],
   head:['الاسم','كود التعريف','النوع','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows:mv.map(m=>[nameOf('items',m.item),iCode(m.item),m.qty>0?'ناتج':'مستهلك',num(m.qty),money(m.cost),money(Math.abs(m.qty*m.cost))])}}},
 waste:{title:'الهدر',one:'الهدر',add:'تسجيل هدر',ro:1,branchKey:'branch',cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['المادة',r=>nameOf('items',r.item)],['الكمية',r=>num(r.qty)],['السبب',r=>r.reason],['القيمة',r=>money(r.value)],['تاريخ العمل',r=>r.date]],
  createFields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'item',l:'المادة',t:'sel',o:itemOpts,req:1},{k:'qty',l:'الكمية',t:'num',req:1},{k:'reason',l:'السبب',t:'sel',o:()=>S.reasons.filter(r=>r.kind==='هدر').map(r=>[r.name,r.name])}],create:v=>recordWaste(v.branch,v.item,+v.qty,v.reason)},
 counts:{title:'جرد المخزون',one:'جرد المخزون',add:'إنشاء جرد',doc:1,editable:DRAFT,delIf:DRAFT,branchKey:'branch',tabs:[['الكل',r=>1],['مسودة',DRAFT],['مغلق',r=>r.status==='مغلق']],
  cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['الحالة',r=>r.status,stc],['تاريخ العمل',r=>r.date],['تم الإنشاء',r=>r.created],['إجمالي تكلفة التباين',r=>r.status==='مغلق'?money(r.variance):'—',r=>r.variance<0?'warn':'']],
  createFields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'sheet',l:'نموذج الجرد (اختياري)',t:'sel',o:opts('sheets')}],create:v=>newCount(v.branch,v.sheet),
  fields:[{k:'date',l:'تاريخ العمل',t:'date'},{k:'lines',l:'الكميات المعدودة',t:'lines',fixed:1,cols:[{k:'item',l:'المادة',t:'ro',f:v=>nameOf('items',v)},{k:'expected',l:'الرصيد الدفتري',t:'ro',f:num},{k:'counted',l:'الكمية المدخلة',t:'num'}]}],
  actions:[{l:'إغلاق الجرد',show:DRAFT,run:id=>closeCount(id),msg:'أُغلق الجرد وصُححت الأرصدة'}],
  doc:r=>{const rows=r.lines.map(l=>{const it=byId('items',l.item)||{};const exp=r.status==='مغلق'?l.expected:stock(l.item,r.branch);const d=r3(l.counted-exp);return[it.name,it.code,it.sunit||it.unit,num(l.counted),num(exp),num(d),pct(exp?d/exp*100:0),money(d*(it.cost||0))]});
   return{info:[['الفرع',brName(r.branch)],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['تم الإنشاء في',r.created],['نموذج الجرد',nameOf('sheets',r.sheet)],['عدد الاصناف',r.lines.length],['إجمالي تكلفة التباين',money(r.status==='مغلق'?r.variance:r.lines.reduce((a,l)=>a+(l.counted-stock(l.item,r.branch))*((byId('items',l.item)||{}).cost||0),0))]],
   head:['الاسم','كود التعريف','وحدة التخزين','الكمية المدخلة','الكمية الأصلية','كمية التباين','نسبة التباين','تكلفة التباين'],rows}}},
 sheets:{title:'نماذج الجرد',one:'نموذج الجرد',add:'إنشاء نموذج',ref:'CS',cols:[['الرقم المرجعي',r=>r.ref],['الاسم',r=>r.name],['عدد المواد',r=>(r.items||[]).length],['تم الإنشاء في',r=>r.created]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'items',l:'مواد المخزون',t:'multi',o:opts('items')}]},
 qadjust:{title:'تعديل الكمية',one:'تعديل الكمية',add:'إنشاء تعديل كمية',ref:'QA',doc:1,editable:DRAFT,delIf:DRAFT,branchKey:'branch',tabs:[['الكل',r=>1],['مسودة',DRAFT],['مغلق',r=>r.status==='مغلق']],
  cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['السبب',r=>r.reason],['الحالة',r=>r.status,stc],['تاريخ العمل',r=>r.date||'—'],['تم الإنشاء',r=>r.created]],
  fields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'reason',l:'السبب',t:'sel',o:()=>S.reasons.filter(r=>r.kind==='تعديل الكمية').map(r=>[r.name,r.name])},{k:'notes',l:'ملاحظات'},{k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية الجديدة',t:'num'}]}],
  init:r=>{r.status='مسودة'},actions:[{l:'إرسال وإغلاق',show:DRAFT,run:id=>closeQty(id),msg:'عُدّلت الكميات وسُجّل الفرق في حركة المخزون'}],
  doc:r=>({info:[['الفرع',brName(r.branch)],['السبب',r.reason],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['تم الإنشاء في',r.created],['عدد الاصناف',r.lines.length],['ملاحظات',r.notes]],
   head:['الاسم','كود التعريف','الوحدة','الكمية الجديدة','الكمية قبل التعديل','الفرق'],rows:r.lines.map(l=>{const b=r.status==='مغلق'?l.before:stock(l.item,r.branch);return[nameOf('items',l.item),iCode(l.item),iUnit(l.item),num(l.qty),num(b),num(r3(l.qty-b))]})})},
 cadjust:{title:'تعديل التكلفة',one:'تعديل التكلفة',add:'إنشاء تعديل تكلفة',ref:'CA',doc:1,editable:DRAFT,delIf:DRAFT,branchKey:'branch',tabs:[['الكل',r=>1],['مسودة',DRAFT],['مغلق',r=>r.status==='مغلق']],
  cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['الحالة',r=>r.status,stc],['تاريخ العمل',r=>r.date||'—'],['تم الإنشاء',r=>r.created]],
  fields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'notes',l:'ملاحظات'},{k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'cost',l:'التكلفة الجديدة للوحدة',t:'num'}]}],
  init:r=>{r.status='مسودة'},actions:[{l:'إرسال وإغلاق',show:DRAFT,run:id=>closeCost(id),msg:'حُدّثت تكلفة المواد'}],
  doc:r=>({info:[['الفرع',brName(r.branch)],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['تم الإنشاء في',r.created],['عدد الاصناف',r.lines.length],['ملاحظات',r.notes]],
   head:['الاسم','كود التعريف','الوحدة','التكلفة السابقة','التكلفة الجديدة','الفرق'],rows:r.lines.map(l=>{const o=r.status==='مغلق'?l.old:(byId('items',l.item)||{}).cost;return[nameOf('items',l.item),iCode(l.item),iUnit(l.item),money(o),money(l.cost),money(l.cost-o)]})})},
 otx:{title:'عمليات الطلب',one:'عملية الطلب',ro:1,virtual:otxRows,doc:1,branchKey:'branch',tabs:[['الكل',r=>1],['إستهلاك',r=>r.type==='إستهلاك'],['مرتجع',r=>r.type==='مرتجع']],
  cols:[['الرقم المرجعي',r=>r.ref],['الفرع',r=>nameOf('branches',r.branch)],['مرجع الطلب',r=>r.order],['النوع',r=>r.type],['عدد المواد',r=>r.n],['التكلفة',r=>money(r.value)],['تاريخ العمل',r=>r.date.slice(0,10)],['تم الإنشاء',r=>r.created]],
  fields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches')},{k:'type',l:'النوع',t:'sel',o:()=>[['إستهلاك','إستهلاك'],['مرتجع','مرتجع']]},{k:'order',l:'مرجع الطلب'}],
  doc:r=>({info:[['الفرع',brName(r.branch)],['مرجع الطلب',r.order],['النوع',r.type],['تاريخ العمل',r.date],['عدد الاصناف',r.n],['إجمالي التكلفة',money(r.value)]],...moveTable(r)})},
 categories:{title:'التصنيفات',one:'تصنيف',add:'إنشاء تصنيف',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['محذوف',r=>r.deleted]],cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code],['المنتجات',r=>S.products.filter(p=>p.cat===r.id).length],['وجبات الكومبو',r=>S.combos.filter(p=>p.cat===r.id).length],['مواد المخزون',r=>S.items.filter(p=>p.cat===r.id).length]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'code',l:'الرقم المرجعي'}]},
 products:{title:'المنتجات',one:'المنتج',add:'إنشاء منتج',io:1,soft:1,page:'product',tabs:[['الكل',r=>!r.deleted],['نشط',r=>!r.deleted&&r.active],['غير نشط',r=>!r.deleted&&!r.active],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name],['كود التعريف',r=>r.code],['التصنيف',r=>nameOf('categories',r.cat)],['السعر',r=>r.priceMethod==='open'?'سعر مفتوح':money(r.price)],['التكلفة',r=>money(productCost(r.id))],['تكلفة الطعام',r=>pct(r.price?productCost(r.id)/r.price*100:0),r=>r.price&&productCost(r.id)/r.price>0.35?'warn':''],['مجموعة ضريبية',r=>nameOf('taxes',r.tax)||nameOf('taxgroups',r.tax)],['نشط',r=>r.active?'نشط':'غير نشط',r=>r.active?'tag ok':'tag']],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'code',l:'كود التعريف',auto:()=>'sk-'+String(S.products.length+1).padStart(4,'0')},{k:'barcode',l:'باركود'},
   {k:'priceMethod',l:'طريقة التسعير',t:'sel',req:1,o:()=>[['fixed','السعر الثابت'],['open','سعر مفتوح']],def:'fixed'},{k:'price',l:'السعر',t:'num',req:1},{k:'tax',l:'مجموعة ضريبية',t:'sel',o:taxOpts},
   {k:'costMethod',l:'طريقة حساب التكلفة',t:'sel',req:1,o:()=>[['ingredients','من المكونات'],['fixed','تكلفة ثابتة']],def:'ingredients'},{k:'fcost',l:'التكلفة الثابتة',t:'num'},{k:'sellBy',l:'طريقة البيع',t:'sel',req:1,o:()=>[['unit','الوحدة'],['weight','الوزن']],def:'unit'},
   {k:'prep',l:'وقت التحضير (دقيقة)',t:'num'},{k:'cal',l:'السعرات الحرارية',t:'num'},{k:'retail',l:'منتج يباع بالتجزئة',t:'chk'},{k:'active',l:'نشط',t:'chk',def:true},
   {k:'mods',l:'الإضافات',t:'multi',o:opts('modifiers')},{k:'recipe',l:'المكونات (لكل وحدة)',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'},{k:'on1',l:'تطبيق على',t:'sel',o:OTO,blank:'كل أنواع الطلب'}]}]},
 modifiers:{title:'الإضافات',one:'مجموعة الإضافات',add:'إنشاء مجموعة إضافات',cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code],['الخيارات',r=>r.options.length+' · '+r.options.map(o=>o.name).join('، ')],['المنتجات المرتبطة',r=>S.products.filter(p=>(p.mods||[]).includes(r.id)).length]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'code',l:'الرقم المرجعي'},{k:'options',l:'خيارات الإضافات',t:'lines',cols:[{k:'name',l:'الخيار',t:'text'},{k:'price',l:'السعر',t:'num'},{k:'item',l:'مادة مستهلكة',t:'sel',o:itemOpts,blank:'—'},{k:'qty',l:'الكمية',t:'num'}]}]},
 combos:{title:'وجبات الكومبو',one:'الكومبو',add:'إنشاء كومبو',soft:1,tabs:[['الكل',r=>!r.deleted],['نشط',r=>!r.deleted&&r.active!==false],['غير نشط',r=>!r.deleted&&r.active===false],['محذوف',r=>r.deleted]],
  cols:[['الاسم',r=>r.name],['كود التعريف',r=>r.code],['التصنيف',r=>nameOf('categories',r.cat)],['المنتجات',r=>r.products.map(p=>nameOf('products',p)).join(' + ')],['السعر',r=>money(r.price)],['السعر المنفصل',r=>money(r.products.reduce((a,p)=>a+(+(byId('products',p)||{}).price||0),0))],['تكلفة الوصفات',r=>money(r.products.reduce((a,p)=>a+productCost(p),0))],['الحالة',r=>r.active===false?'غير نشط':'نشط',r=>r.active===false?'tag':'tag ok']],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'code',l:'كود التعريف',auto:()=>'cb-'+String(S.combos.length+1).padStart(4,'0')},{k:'price',l:'سعر الكومبو',t:'num',req:1},{k:'tax',l:'مجموعة ضريبية',t:'sel',o:taxOpts},{k:'active',l:'نشط',t:'chk',def:true},{k:'products',l:'المنتجات',t:'multi',o:opts('products')}]},
 branches:{title:'الفروع',one:'الفرع',add:'إنشاء فرع',cols:[['الاسم',r=>r.name],['مرجع الفرع',r=>r.code],['الطلبات',r=>S.orders.filter(o=>o.branch===r.id).length],['قيمة المخزون',r=>money(stockValue(r.id))]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'code',l:'مرجع الفرع'},{k:'phone',l:'الهاتف'},{k:'tags',l:'الوسوم',t:'multi',o:tagOpts('الفروع')}]},
 taxes:{title:'الضرائب',one:'الضريبة',add:'إنشاء ضريبة',cols:[['الاسم',r=>r.name],['النسبة',r=>pct(r.rate)],['تطبيق على',r=>(r.on||[]).length?r.on.join('، '):'كل أنواع الطلب'],['المجموعات',r=>S.taxgroups.filter(g=>(g.taxes||[]).includes(r.id)).length]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'rate',l:'النسبة %',t:'num',req:1},{k:'on',l:'تطبيق على (اتركه فارغًا لكل الأنواع)',t:'multi',o:OTO}]},
 taxgroups:{title:'المجموعات الضريبية',one:'المجموعة الضريبية',add:'إنشاء مجموعة ضريبية',cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code],['الضرائب',r=>(r.taxes||[]).map(t=>nameOf('taxes',t)).join('، ')],['النسبة الإجمالية',r=>pct(taxRate(r.id))],['المنتجات',r=>S.products.filter(p=>p.tax===r.id).length]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'code',l:'الرقم المرجعي'},{k:'taxes',l:'الضرائب',t:'multi',o:opts('taxes')}]},
 zones:{title:'مناطق التوصيل',one:'منطقة التوصيل',add:'إنشاء منطقة',cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code],['رسوم التوصيل',r=>money(r.fee)],['الفروع',r=>(r.branches||[]).map(b=>nameOf('branches',b)).join('، ')||'كل الفروع'],['الطلبات',r=>S.orders.filter(o=>o.zone===r.id).length]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'code',l:'الرقم المرجعي'},{k:'fee',l:'رسوم التوصيل',t:'num'},{k:'branches',l:'الفروع',t:'multi',o:opts('branches')}]},
 tags:{title:'الوسوم',one:'الوسم',add:'إنشاء وسم',tabs:[['الكل',r=>1],['وسوم العملاء',r=>r.kind==='العملاء'],['وسوم الفروع',r=>r.kind==='الفروع'],['وسوم مواد المخزون',r=>r.kind==='مواد المخزون']],
  cols:[['الاسم',r=>r.name],['النوع',r=>r.kind],['الاستخدام',r=>({'العملاء':S.customers,'الفروع':S.branches,'مواد المخزون':S.items}[r.kind]||[]).filter(x=>(x.tags||[]).includes(r.id)).length]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'kind',l:'النوع',t:'sel',req:1,o:()=>['العملاء','الفروع','مواد المخزون'].map(x=>[x,x])}]},
 reasons:{title:'الأسباب',one:'السبب',add:'إنشاء سبب',tabs:[['الكل',r=>1],['أسباب الإلغاء والإرجاع',r=>r.kind==='إرجاع'],['أسباب تعديل الكمية',r=>r.kind==='تعديل الكمية'],['أسباب الهدر',r=>r.kind==='هدر']],cols:[['السبب',r=>r.name],['النوع',r=>r.kind]],
  fields:[{k:'name',l:'الاسم',req:1},{k:'name2',l:'الاسم الثانوي'},{k:'kind',l:'النوع',t:'sel',req:1,o:()=>['إرجاع','تعديل الكمية','هدر','جرد'].map(x=>[x,x])}]},
 promos:{title:'العروض الترويجية',one:'العرض',add:'إنشاء عرض',tabs:[['الكل',r=>1],['نشط',r=>r.active],['غير نشط',r=>!r.active]],cols:[['العرض',r=>r.name],['النوع',r=>r.type==='percent'?'نسبة':'مبلغ ثابت'],['القيمة',r=>r.type==='percent'?pct(r.value):money(r.value)],['الفترة',r=>[r.from,r.to].filter(Boolean).join(' ← ')||'مفتوحة'],['الحالة',r=>r.active?'نشط':'غير نشط',r=>r.active?'tag ok':'tag'],['استخدامات',r=>S.orders.filter(o=>o.promo===r.id).length],['إجمالي الخصم',r=>money(S.orders.filter(o=>o.promo===r.id).reduce((a,o)=>a+o.disc,0))]],
  fields:[{k:'name',l:'اسم العرض',req:1},{k:'type',l:'النوع',t:'sel',o:()=>[['percent','نسبة مئوية'],['fixed','مبلغ ثابت']]},{k:'value',l:'القيمة',t:'num'},{k:'from',l:'من تاريخ',t:'date'},{k:'to',l:'إلى تاريخ',t:'date'},{k:'active',l:'نشط',t:'chk',def:true}]}
};

function pager(k,pg,n,PS){if(n<=PS)return '';const last=Math.ceil(n/PS)-1;return `<div class="pager"><span>عرض ${pg*PS+1}–${Math.min(n,pg*PS+PS)} من ${n}</span><span class="btns"><button class="sm ghost" data-act="pg" data-k="${k}" data-v="${pg-1}"${pg?'':' disabled'}>السابق</button><button class="sm ghost" data-act="pg" data-k="${k}" data-v="${pg+1}"${pg<last?'':' disabled'}>التالي</button></span></div>`}
function rowActs(k,r){const c=CRUD[k];let h='';(c.actions||[]).forEach((a,i)=>{if(a.show(r))h+=`<button class="sm" data-act="run" data-k="${k}" data-id="${r.id}" data-i="${i}">${a.l}</button>`});
 if(c.doc||c.page)h+=`<a class="btn sm ghost" href="#${c.page?c.page+'/'+encodeURIComponent(r.id):'doc/'+k+'/'+encodeURIComponent(r.id)}">عرض</a>`;
 if(!c.ro&&!(c.doc&&!(c.editable&&c.editable(r))))h+=`<button class="sm ghost" data-act="edit" data-k="${k}" data-id="${r.id}">${!c.editable||c.editable(r)?'تعديل':'عرض'}</button>`;
 if(c.soft)h+=`<button class="sm ghost" data-act="soft" data-k="${k}" data-id="${r.id}">${r.deleted?'استعادة':'حذف'}</button>`;
 else if(!c.ro&&(!c.delIf||c.delIf(r)))h+=`<button class="sm ghost" data-act="del" data-k="${k}" data-id="${r.id}">حذف</button>`;return h}

// ---------- forms ----------
let form=null;// {k,id,fields,onSave}
function fieldHtml(f,v,ro){const id='f-'+f.k;const dis=ro?' disabled':'';
 if(f.t==='sel')return `<label>${f.l}${selHtml(id,f.o(),v??'',f.req?null:'—').replace('<select','<select'+dis)}</label>`;
 if(f.t==='chk')return `<label class="chk"><input type="checkbox" id="${id}"${v?' checked':''}${dis}> ${f.l}</label>`;
 if(f.t==='multi'){const vs=v||[];return `<fieldset><legend>${f.l}</legend><div class="multi">${f.o().map(([o,l])=>`<label class="chk"><input type="checkbox" name="${id}" value="${esc(o)}"${vs.includes(o)?' checked':''}${dis}> ${esc(l)}</label>`).join('')||'<span class="muted">لا يوجد</span>'}</div></fieldset>`}
 if(f.t==='lines'){const rows=v||[];return `<fieldset><legend>${f.l}</legend><div class="scroll"><table class="lines" id="${id}"><thead><tr>${f.cols.map(c=>`<th>${c.l}</th>`).join('')}${f.fixed?'':'<th></th>'}</tr></thead><tbody>${rows.map(r=>lineRow(f,r,ro)).join('')}</tbody></table></div>${ro||f.fixed?'':`<button type="button" class="sm ghost" data-act="addline" data-f="${f.k}">+ إضافة سطر</button>`}</fieldset>`}
 return `<label>${f.l}<input id="${id}" type="${f.t==='num'?'number':f.t==='date'?'date':f.t==='time'?'time':'text'}"${f.t==='num'?' step="any" inputmode="decimal"':''} value="${esc(v??'')}"${dis}></label>`}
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
 if(!id&&c.createFields){openForm(c.add,c.createFields,{},v=>{const n=c.create(v);persist(...KEYS);if(c.doc&&n)ui.go='doc/'+k+'/'+n.id});return}
 if(!id&&c.doc){const hf=c.fields.filter(f=>f.t!=='lines');openForm(c.add,hf,Object.fromEntries(hf.map(f=>[f.k,typeof f.def==='function'?f.def():f.def??''])),v=>{const n={id:uid(),...v,lines:[],created:localStamp(),createdBy:ME,updated:localStamp()};if(c.ref)n.ref=nextRef(c.ref);if(c.init)c.init(n);S[k].push(n);persist(k,'meta');ui.go='doc/'+k+'/'+n.id});return}
 const rec=id?r:Object.fromEntries(c.fields.map(f=>[f.k,typeof f.def==='function'?f.def():f.def??(f.auto?f.auto():f.t==='lines'||f.t==='multi'?[]:'')]));
 let extra='';if(k==='counts'&&r.status==='مغلق')extra=`<p>قيمة الفرق: <b>${money(r.variance)}</b></p>`;
 openForm((id?(ro?'عرض ':'تعديل ')+(r.ref||r.name||''):c.add),c.fields,rec,v=>{if(id)Object.assign(r,v,{updated:localStamp()});else{const n={id:uid(),...v,created:localStamp(),createdBy:ME,updated:localStamp()};if(c.ref)n.ref=nextRef(c.ref);if(c.init)c.init(n);S[k].push(n)}persist(k,'meta')},ro,extra)}

// ---------- orders ----------
function showOrder(id){const o=byId('orders',id);form=null;
 $('#dlg').innerHTML=`<div><h2>طلب ${esc(o.ref)} <span class="${o.status==='تم'?'tag ok':'tag bad'}">${o.status}</span></h2><p class="muted">${esc(nameOf('branches',o.branch))} · ${esc(o.source)} · ${esc(o.date)}${o.customer?' · '+esc(nameOf('customers',o.customer)):''}</p>
 <table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>التكلفة</th></tr></thead><tbody>${o.lines.map(l=>`<tr><td>${esc(l.name)}${(l.mods||[]).map(m=>`<br><small>+ ${esc(m.name)}</small>`).join('')}</td><td>${l.qty}</td><td>${money(l.unit)}</td><td>${money(l.gross)}</td><td>${money(l.cost)}</td></tr>`).join('')}</tbody></table>
 <div class="sum"><span>المجموع الفرعي</span><b>${money(o.sub)}</b><span>الخصم${o.promo?' ('+esc(nameOf('promos',o.promo))+')':''}</span><b>${money(o.disc)}</b><span>الضريبة</span><b>${money(o.tax)}</b>${o.fee?`<span>رسوم التوصيل</span><b>${money(o.fee)}</b>`:''}<span>الإجمالي</span><b>${money(o.total)}</b><span>تكلفة المواد</span><b>${money(o.cost)}</b><span>الدفع</span><b>${o.pay.map(p=>esc(p.method)+' '+money(p.amount)).join('، ')}</b>${o.refund?`<span>مبلغ الإرجاع</span><b>${money(o.refund)} ${esc(o.reason||'')}</b>`:''}</div>
 ${o.status==='تم'?`<fieldset><legend>إرجاع الطلب</legend><div class="grid">${selHtml('ret-reason',S.reasons.filter(r=>r.kind==='إرجاع').map(r=>[r.name,r.name]),'',null).replace('<select','<select aria-label="سبب الإرجاع"')}<label class="chk"><input type="checkbox" id="ret-stock"> إعادة المواد إلى المخزون</label></div><button class="danger" data-act="return" data-id="${o.id}">إرجاع الطلب</button></fieldset>`:''}
 <div class="btns"><button class="ghost" data-act="close">إغلاق</button></div></div>`;$('#dlg').showModal()}

// ---------- POS ----------
function posView(){if(!cart.branch||!byId('branches',cart.branch))cart.branch=BR||(S.branches[0]||{}).id||'';const cat=ui.posCat||'';
 const prods=S.products.filter(p=>p.active&&!p.deleted&&(!cat||p.cat===cat));const cats=S.categories.filter(c=>S.products.some(p=>p.cat===c.id&&p.active));
 const d=cart.lines.length?priceOrder(cart):{lines:[],sub:0,disc:0,tax:0,fee:0,total:0};
 return `<div class="head"><h1>نقطة البيع</h1></div><div class="pos"><div><div class="tabs">${[['','الكل'],...cats.map(c=>[c.id,c.name])].map(([v,l])=>`<button data-act="poscat" data-v="${v}" class="${v===cat?'on':''}">${esc(l)}</button>`).join('')}</div>
 <div class="tiles">${prods.map(p=>`<button class="tile" data-act="padd" data-id="${p.id}"><b>${esc(p.name)}</b><span>${money(p.price)}</span></button>`).join('')}${S.combos.filter(c=>c.active!==false&&!c.deleted).map(c=>`<button class="tile combo" data-act="cadd" data-id="${c.id}"><b>${esc(c.name)}</b><span>كومبو · ${money(c.price)}</span></button>`).join('')}</div></div>
 <div class="card cart"><div class="grid">${selHtml('c-branch',opts('branches')(),cart.branch,null).replace('<select','<select aria-label="الفرع"')}${selHtml('c-source',['كاشير','هنقرستيشن','جاهز','مرسول','طلب هاتفي'].map(x=>[x,x]),cart.source,null).replace('<select','<select aria-label="المصدر"')}${selHtml('c-type',OTO(),cart.type||'محلي',null).replace('<select','<select aria-label="نوع الطلب"')}<input id="c-guests" type="number" min="1" value="${esc(cart.guests||1)}" aria-label="عدد الزوار" placeholder="الزوار">${selHtml('c-customer',opts('customers')().filter(([id])=>!byId('customers',id).black),cart.customer,'بدون عميل')}${selHtml('c-zone',opts('zones')(),cart.zone,'بدون توصيل')}${selHtml('c-promo',S.promos.filter(p=>p.active).map(p=>[p.id,p.name]),cart.promo,'بدون عرض')}${selHtml('c-method',['نقدي','مدى','بطاقة ائتمان','آبل باي','تطبيق التوصيل','آجل'].map(x=>[x,x]),cart.method,null).replace('<select','<select aria-label="طريقة الدفع"')}</div>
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
  body=`<div class="kpis">${[['الطلبات',k.orders,p.orders,num,'orders'],['صافي المبيعات',k.net,p.net,money,'r-sales'],['صافي المدفوعات',k.payments,p.payments,money,'r-pay'],['مبلغ الإرجاع',k.refund,p.refund,money,'r-biz'],['مبلغ الخصم',k.disc,p.disc,money,'r-sales'],['تكلفة المواد',k.cost,p.cost,money,'r-cost'],['نسبة تكلفة الطعام',k.foodcost,p.foodcost,pct,'r-cost'],['هامش الربح الإجمالي',k.margin,p.margin,pct,'r-cost']].map(([l,v,pv,fm,h])=>`<div class="kpi"><span>${l}</span><b>${fm(v)}</b>${delta(v,pv)}<a class="rl" href="#${h}" data-act="dashrep" data-k="${h}">عرض التقرير</a></div>`).join('')}</div>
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
  if(d.t==='sel')return Array.isArray(x)?x.includes(v):x===v;if(d.t==='yn')return !!x===(v==='1');return String(x??'').includes(v)})}return rows}
const rowsOf=k=>CRUD[k]&&CRUD[k].virtual?CRUD[k].virtual():S[k];
const uniq=(k,f)=>()=>[...new Set(rowsOf(k).map(f).filter(Boolean))].map(x=>[x,x]);
function crudDefs(k){const c=CRUD[k];const seen=new Set(),out=[{k:'_q',l:'بحث',t:'text'}];if(rowsOf(k).some(r=>r.ref))out.push({k:'ref',l:'الرقم المرجعي',t:'text'});
 for(const f of [...(c.createFields||[]),...(c.fields||[])]){if(seen.has(f.k)||f.auto&&f.k!=='code')continue;seen.add(f.k);
  if(f.t==='sel')out.push({k:f.k,l:f.l,t:'sel',o:f.o});else if(f.t==='date')out.push({k:f.k+'>',l:f.l+' من',t:'date'},{k:f.k+'<',l:f.l+' إلى',t:'date'});
  else if(f.t==='chk')out.push({k:f.k,l:f.l,t:'yn'});else if(f.t==='num'&&f.k!=='yield')out.push({k:f.k+'≥',l:f.l+' من',t:'num'},{k:f.k+'≤',l:f.l+' إلى',t:'num'});else if((!f.t||f.t==='text')&&f.k!=='notes'&&f.k!=='name2')out.push({k:f.k,l:f.l,t:'text'});else if(f.t==='multi'&&f.k==='tags')out.push({k:'tags',l:'الوسم',t:'sel',o:f.o,get:r=>r.tags||[]})}
 const rs=rowsOf(k);if(!seen.has('date')&&rs.some(r=>r.date))out.push({k:'date>',l:'تاريخ العمل من',t:'date'},{k:'date<',l:'تاريخ العمل إلى',t:'date'});
 if(rs.some(r=>r.status))out.push({k:'status',l:'الحالة',t:'sel',o:uniq(k,r=>r.status)});if(rs.some(r=>r.createdBy))out.push({k:'createdBy',l:'المنشئ',t:'sel',o:uniq(k,r=>r.createdBy)});if(rs.some(r=>r.sentBy))out.push({k:'sentBy',l:'المرسل',t:'sel',o:uniq(k,r=>r.sentBy)});
 if(c.soft)out.push({k:'deleted',l:'محذوف',t:'yn'});if(!c.virtual)out.push({k:'updated>',l:'تم تحديثه بعد',t:'date',get:r=>r.updated||r.created||r.date});return out}
function crudView(k){const c=CRUD[k];const tabs=c.tabs||[['الكل',r=>1]];const ti=ui.tabs[k]||0;const defs=crudDefs(k);
 let base=rowsOf(k);if(c.branchKey&&BR)base=base.filter(r=>r[c.branchKey]===BR);base=applyF(base,defs,ui.flt[k]||{},c.cols);
 let rows=base.filter(tabs[ti]?tabs[ti][1]:()=>1).slice().reverse();
 const PS=20;const pg=Math.min(ui.page[k]||0,Math.max(0,Math.ceil(rows.length/PS)-1));const shown=rows.slice(pg*PS,pg*PS+PS);const sel=ui.sel[k]||(ui.sel[k]=new Set());
 const bulk=sel.size?`<div class="bulk"><b>${sel.size} محدد</b><button class="sm ghost" data-act="bcsv" data-k="${k}">نسخ المحدد كـ CSV</button>${c.soft||(!c.ro&&!c.delIf&&!c.virtual)?`<button class="sm ghost" data-act="bdel" data-k="${k}">${c.soft?'حذف المحدد':'حذف المحدد نهائيًا'}</button>`:''}<button class="sm ghost" data-act="bnone" data-k="${k}">إلغاء التحديد</button></div>`:'';
 const allOn=shown.length&&shown.every(r=>sel.has(r.id));
 const table=`${bulk}<div class="scroll"><table id="tbl"><thead><tr><th class="cb"><input type="checkbox" data-act="selall" data-k="${k}" aria-label="تحديد الكل"${allOn?' checked':''}></th>${c.cols.map(x=>`<th>${x[0]}</th>`).join('')}<th></th></tr></thead><tbody>${shown.map(r=>`<tr${c.doc||c.page?` class="click" data-act="go" data-h="${c.page?c.page+'/'+encodeURIComponent(r.id):'doc/'+k+'/'+encodeURIComponent(r.id)}"`:''}><td class="cb"><input type="checkbox" data-act="sel" data-k="${k}" data-id="${r.id}" aria-label="تحديد"${sel.has(r.id)?' checked':''}></td>${c.cols.map(([,f,cl])=>`<td class="${cl?cl(r):''}">${esc(f(r))}</td>`).join('')}<td class="act">${rowActs(k,r)}</td></tr>`).join('')||`<tr><td colspan="${c.cols.length+2}" class="empty">لا توجد سجلات مطابقة</td></tr>`}</tbody></table></div>${pager(k,pg,rows.length,PS)}`;
 return pageHead(c.title,ioMenu([...(c.io?[['import','استيراد من CSV',k]]:[]),['csv','تصدير الجدول (نسخ CSV)',k],['backup','نسخة احتياطية كاملة (JSON)']])+(c.add?`<button data-act="new" data-k="${k}">${c.add}</button>`:''))
  +listCard(k,tabs.map(([l,f])=>[l,base.filter(f).length]),ti,defs,table)}
// ---------- orders ----------
function orderDefs(){return[{k:'ref',l:'الرقم المرجعي',t:'text'},{k:'num',l:'الرقم',t:'text'},{k:'branch',l:'الفرع',t:'sel',o:opts('branches')},{k:'status',l:'الحالة',t:'sel',o:()=>['تم','مرتجع'].map(x=>[x,x])},{k:'type',l:'النوع',t:'sel',o:OTO},{k:'source',l:'المصدر',t:'sel',o:()=>[...new Set(S.orders.map(o=>o.source))].map(s=>[s,s])},
 {k:'customer',l:'العميل',t:'sel',o:opts('customers')},{k:'promo',l:'إسم الخصم',t:'sel',o:opts('promos')},{k:'zone',l:'منطقة التوصيل',t:'sel',o:opts('zones')},{k:'createdBy',l:'أنشئ بواسطة',t:'sel',o:()=>[...new Set(S.orders.map(o=>o.createdBy).filter(Boolean))].map(s=>[s,s])},
 {k:'total≥',l:'الإجمالي من',t:'num'},{k:'total≤',l:'الإجمالي إلى',t:'num'},{k:'date>',l:'تاريخ العمل من',t:'date'},{k:'date<',l:'تاريخ العمل إلى',t:'date'}]}
const OTABS=[['الكل',o=>1],['اليوم',o=>o.date.slice(0,10)===localDate()],['تم',o=>o.status==='تم'],['مرتجع',o=>o.status==='مرتجع'],['محلي',o=>o.type==='محلي'],['استلام',o=>o.type==='استلام'],['توصيل',o=>o.type==='توصيل'],['سيارة',o=>o.type==='سيارة'],['تطبيقات التوصيل',o=>o.source!=='كاشير'&&o.source!=='طلب هاتفي']];
function ordersView(){const defs=orderDefs();const ti=ui.tabs.orders||0;let base=S.orders;if(BR)base=base.filter(o=>o.branch===BR);base=applyF(base,defs,ui.flt.orders||{},[]);
 const rows=base.filter(OTABS[ti][1]).slice().reverse();const k=kpis(rows);const pg=Math.min(ui.page.orders||0,Math.max(0,Math.ceil(rows.length/20)-1));
 const body=`<div class="sumline">${rows.length} طلب · صافي المبيعات <b>${money(k.net)}</b> · المدفوعات <b>${money(k.payments)}</b> · التكلفة <b>${money(k.cost)}</b></div><div class="scroll"><table id="tbl"><thead><tr><th>الرقم المرجعي</th><th>الرقم</th><th>الفرع</th><th>العميل</th><th>الحالة</th><th>النوع</th><th>المصدر</th><th>الإجمالي</th><th>تاريخ العمل</th><th>وقت الفتح</th></tr></thead><tbody>${rows.slice(pg*20,pg*20+20).map(o=>{const c=byId('customers',o.customer);return `<tr class="click" data-act="order" data-id="${o.id}"><td>${esc(o.ref)}</td><td>${esc(o.num||'')}</td><td>${esc(nameOf('branches',o.branch))}</td><td>${c?esc(c.name)+'<br><small class="muted">'+esc(c.phone||'')+'</small>':'—'}</td><td class="${o.status==='تم'?'tag ok':'tag bad'}">${o.status}</td><td>${esc(o.type||'محلي')}</td><td>${esc(o.source)}</td><td>${money(o.total)}</td><td>${esc(o.date.slice(0,10))}</td><td>${esc(o.date.slice(11))}</td></tr>`}).join('')||'<tr><td colspan="10" class="empty">لا توجد طلبات مطابقة</td></tr>'}</tbody></table></div>${pager('orders',pg,rows.length,20)}`;
 return pageHead('الطلبات',ioMenu([['csv','تصدير كل الطلبات (نسخ CSV)','orders'],['csvtbl','تصدير الصفحة الحالية']])+`<a class="btn" href="#pos">طلب جديد</a>`)+listCard('orders',OTABS.map(([l,f])=>[l,base.filter(f).length]),ti,defs,body)}

// ---------- detail pages ----------
function table(head,rows,foot){return `<div class="scroll"><table id="tbl"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}" class="empty">لا توجد بيانات</td></tr>`}</tbody>${foot&&rows.length?`<tfoot><tr>${foot.map(c=>`<td>${esc(c)}</td>`).join('')}</tr></tfoot>`:''}</table></div>`}

const infoGrid=list=>`<div class="card"><div class="info">${list.map(([l,v])=>`<div><span>${esc(l)}</span><b>${esc(v===''||v==null?'—':v)}</b></div>`).join('')}</div></div>`;
const section=(title,body,btns='')=>`<div class="card list"><div class="lt"><h3 class="lth">${title}</h3><div class="btns">${btns}</div></div>${body}</div>`;
const dhead=(back,title,st,btns)=>`<div class="dhead"><a class="btn ghost" href="#${back}">→ رجوع</a><h1>${title}</h1>${st?`<span class="${STC[st]||'tag'}">${esc(st)}</span>`:''}<div class="btns">${btns}</div></div>`;
function docView(k,id){const c=CRUD[k];const r=rowsOf(k).find(x=>x.id===id);if(!c||!r)return dhead(k,'المستند غير موجود','','');
 const d=c.doc(r);const st=r.status==='مستلم'||r.status==='مكتمل'?'مغلق':r.status;let b='';
 (c.actions||[]).forEach((a,i)=>{if(a.show(r))b+=`<button data-act="run" data-k="${k}" data-id="${r.id}" data-i="${i}">${a.l}</button>`});
 const canEdit=c.editable&&c.editable(r);if(canEdit)b+=`<button class="ghost" data-act="edit" data-k="${k}" data-id="${r.id}">${k==='counts'?'تعديل الكميات':'تعديل المواد'}</button>`;
 if(!c.virtual&&!c.ro&&k!=='counts')b+=`<button class="ghost" data-act="dup" data-k="${k}" data-id="${r.id}">تكرار</button>`;
 b+=`<button class="ghost" data-act="print">طباعة</button>`;if(!c.ro&&!c.virtual&&(!c.delIf||c.delIf(r)))b+=`<button class="ghost" data-act="del" data-k="${k}" data-id="${r.id}">حذف</button>`;
 const empty=!d.rows.length&&canEdit?`<div class="empty">لا توجد مواد بعد. <button class="sm" data-act="edit" data-k="${k}" data-id="${r.id}">+ إضافة مواد</button></div>`:table(d.head,d.rows,d.foot);
 return dhead(k,`${esc(c.one)} (${esc(r.ref||'مسودة')})`,st,b)+(d.warn?`<div class="note">${esc(d.warn)}</div>`:'')+infoGrid(d.info)+section(k==='productions'?'المواد':'مواد المخزون',empty,`<button class="sm ghost" data-act="csvtbl">تصدير</button>`)}
function orderPage(id){const o=byId('orders',id);if(!o)return dhead('orders','الطلب غير موجود','','');const c=byId('customers',o.customer)||{};
 const info=[['تاريخ العمل',o.date.slice(0,10)],['الرقم',o.num],['النوع',o.type||'محلي'],['المصدر',o.source],['الفرع',brName(o.branch)],['وقت الفتح',o.date.slice(11)],['وقت الإغلاق',o.date.slice(11)],['الزوار',o.guests],['أنشئ بواسطة',o.createdBy],['أغلق بواسطة',o.closedBy],
  ['العميل',c.name],['رقم هاتف العميل',c.phone],['منطقة التوصيل',nameOf('zones',o.zone)],['الخصم',nameOf('promos',o.promo)],['المجموع الفرعي',money(o.sub)],['مبلغ الخصم',money(o.disc)],['إجمالي الرسوم',money(o.fee)],['إجمالي الضرائب',money(o.tax)],['السعر النهائي',money(o.total)],['تكلفة المواد',money(o.cost)],['الربح',money(o.sub-o.disc-o.cost)]];
 if(o.status==='مرتجع')info.push(['مبلغ الإرجاع',money(o.refund)],['سبب الإرجاع',o.reason],['وقت الإرجاع',o.returned],['أُكد بواسطة',o.returnedBy],['هل تم إهداره',o.wasted?'نعم':'لا']);
 const mv=S.moves.filter(m=>m.ref===o.ref);
 return dhead('orders',`الطلب (${esc(o.ref)})`,o.status,`<button class="ghost" data-act="print">طباعة</button>`)+infoGrid(info)
  +section('المنتجات',table(['المنتج','الكمية','الإضافات','سعر الوحدة','الإجمالي','الضريبة','التكلفة'],o.lines.map(l=>[l.name,l.qty,(l.mods||[]).map(m=>m.name).join('، ')||'—',money(l.unit),money(l.gross),money(l.tax),money(l.cost)]),['الإجمالي',o.lines.reduce((a,l)=>a+l.qty,0),'','',money(o.sub),money(o.tax),money(o.cost)]))
  +`<div class="cols"><div class="card list"><div class="lt"><h3 class="lth">المدفوعات</h3></div>${table(['طريقة الدفع','المبلغ','وقت الدفع'],o.pay.map(p=>[p.method,money(p.amount),o.date]))}</div>
   <div class="card list"><div class="lt"><h3 class="lth">عمليات المخزون</h3></div>${table(['المادة','الكمية','النوع','التكلفة'],mv.map(m=>[nameOf('items',m.item),num(m.qty)+' '+iUnit(m.item),TYPE[m.type]||m.type,money(Math.abs(m.qty*m.cost))]))}</div></div>`
  +(o.status==='تم'?`<div class="card"><h3>إرجاع الطلب</h3><div class="grid">${selHtml('ret-reason',S.reasons.filter(r=>r.kind==='إرجاع').map(r=>[r.name,r.name]),'',null).replace('<select','<select aria-label="سبب الإرجاع"')}<label class="chk"><input type="checkbox" id="ret-stock"> إعادة المواد إلى المخزون (وإلا تُسجل كهدر)</label></div><p><button class="danger" data-act="return" data-id="${o.id}">إرجاع الطلب</button></p></div>`:'')}
function productPage(id){const p=byId('products',id);if(!p)return dhead('products','المنتج غير موجود','','');const cost=productCost(p.id);
 const [f,t]=range('month');const ps=productSales(ordersIn(f,t,BR)).find(r=>r.name===p.name)||{qty:0,sales:0};
 const info=[['الاسم',p.name],['الاسم الثانوي',p.name2],['التصنيف',nameOf('categories',p.cat)],['كود التعريف',p.code],['باركود',p.barcode],['مجموعة ضريبية',nameOf('taxes',p.tax)||nameOf('taxgroups',p.tax)],['طريقة التسعير',p.priceMethod==='open'?'سعر مفتوح':'السعر الثابت'],['طريقة البيع',p.sellBy==='weight'?'الوزن':'الوحدة'],
  ['طريقة حساب التكلفة',p.costMethod==='fixed'?'تكلفة ثابتة':'من المكونات'],['وقت التحضير',p.prep?p.prep+' دقيقة':''],['السعر',money(p.price)],['تكلفة المكونات',money(cost)],['السعرات',p.cal],['التكلفة %',pct(p.price?cost/p.price*100:0)],['المبيعات آخر 30 يومًا',money(ps.sales)],['الكمية المباعة',num(ps.qty)]];
 const rec=(p.recipe||[]).map(l=>{const it=byId('items',l.item)||{};return[it.name,it.code,num(l.qty),it.unit,l.on1||'كل أنواع الطلب',money((it.cost||0)*l.qty)]});
 const mods=(p.mods||[]).map(m=>byId('modifiers',m)).filter(Boolean);
 return dhead('products',esc(p.name),p.active?'نشط':'غير نشط',`<button class="ghost" data-act="ptog" data-id="${p.id}">${p.active?'إلغاء تنشيط المنتج':'تنشيط المنتج'}</button><button data-act="edit" data-k="products" data-id="${p.id}">تعديل المنتج</button>`)+infoGrid(info)
  +section('المكونات',table(['الاسم','كود التعريف','الكمية','الوحدة','تطبيق على','التكلفة'],rec,['الإجمالي','','','','',money(usageCost(productUsage(p.id)))]),`<button class="sm ghost" data-act="edit" data-k="products" data-id="${p.id}">تعديل الكميات</button>`)
  +`<div class="cols">${section('الإضافات',table(['المجموعة','الخيارات'],mods.map(m=>[m.name,m.options.map(o=>o.name+(o.price?' (+'+money(o.price)+')':'')).join('، ')])))}${section('وجبات الكومبو',table(['الكومبو','السعر'],S.combos.filter(c=>c.products.includes(p.id)).map(c=>[c.name,money(c.price)])))}</div>`}

// ---------- reports ----------
const DOW=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const wkStart=d=>{const x=new Date(d.slice(0,10)+'T00:00');x.setDate(x.getDate()-x.getDay());return 'أسبوع '+localDate(x)};
// group-by options: [key,label,order-level key fn] ; product/category are line-level
const GB=[['branch','الفرع',o=>brName(o.branch)],['product','المنتج',null],['category','التصنيف',null],['createdBy','الكاشير / المنشئ',o=>o.createdBy||'—'],['customer','العميل',o=>nameOf('customers',o.customer)||'بدون عميل'],['zone','منطقة التوصيل',o=>nameOf('zones',o.zone)||'بدون منطقة'],
 ['promo','الخصم / عرض ترويجي',o=>nameOf('promos',o.promo)||'بدون خصم'],['source','مصدر الطلب',o=>o.source],['type','نوع الطلب',o=>o.type||'محلي'],['day','يوم',o=>o.date.slice(0,10)],['week','الأسبوع',o=>wkStart(o.date)],['month','شهر',o=>o.date.slice(0,7)],['hour','ساعات اليوم',o=>o.date.slice(11,13)+':00'],['dow','يوم من الأسبوع',o=>DOW[new Date(o.date.slice(0,10)+'T00:00').getDay()]]];
const TIMEK=['day','week','month','hour','dow'];
function salesGroups(list,by){const g=GB.find(x=>x[0]===by)||GB[0];const m={};const G=k=>m[k]||(m[k]={k,gross:0,disc:0,net:0,tax:0,fee:0,orders:new Set(),guests:0,cust:new Set(),qty:0,cost:0,refund:0,rq:0});
 for(const o of list){const ok=o.status==='تم';
  if(g[2]){const x=G(g[2](o));x.orders.add(o.id);if(o.customer)x.cust.add(o.customer);x.guests+=o.guests||1;if(ok){x.gross+=o.sub;x.disc+=o.disc;x.net+=o.sub-o.disc;x.tax+=o.tax;x.fee+=o.fee||0;x.cost+=o.cost;x.qty+=o.lines.reduce((a,l)=>a+l.qty,0)}else{x.refund+=o.refund||0;x.rq++}}
  else for(const l of o.lines){const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);const key=by==='product'?l.name:(nameOf('categories',src&&src.cat)||(l.kind==='combo'?'كومبو':'بدون تصنيف'));const x=G(key);const sh=o.sub?l.gross/o.sub:0;
   x.orders.add(o.id);if(o.customer)x.cust.add(o.customer);if(ok){x.gross+=l.gross;x.disc+=o.disc*sh;x.net+=l.gross-o.disc*sh;x.tax+=l.tax||0;x.fee+=(o.fee||0)*sh;x.cost+=l.cost||0;x.qty+=l.qty}else{x.refund+=(o.refund||0)*sh;x.rq+=l.qty}}}
 const rows=Object.values(m);rows.sort(TIMEK.includes(by)?(a,b)=>by==='dow'?DOW.indexOf(a.k)-DOW.indexOf(b.k):a.k<b.k?-1:1:(a,b)=>b.net-a.net);return rows}
function gbSel(k,list,v){return `<label class="gb">تجميع بـ ${selHtml('gb-'+k,list,v,null)}</label>`}
function repTools(k,F,gbList){return `<div class="rtools">${gbList?gbSel(k,gbList,F.by||gbList[0][0]):''}<span class="muted">${esc(F.from)} ← ${esc(F.to||'')}</span><span class="sp"></span>${gbList?`<button class="sm ghost${ui.chart[k]?' on':''}" data-act="chart" data-k="${k}">عرض الرسم البياني</button>`:''}<button class="sm ghost" data-act="print">طباعة</button></div>`}
const RTABS={'r-sales':['المبيعات'],'r-pay':['مدفوعات الطلبات'],'r-inv':['مستويات المخزون','حركة المخزون','تاريخ المخزون','طلبات الشراء','طلبات التحويل','الشراء','تاريخ تعديل التكلفة'],'r-biz':['الضرائب','الإلغاءات والمرتجعات','أيام العمل'],'r-cost':['هندسة القائمة','تكلفة المنتجات','تكلفة مواد المخزون','تكلفة خيارات الإضافات','تحليل الفروع','النظري مقابل الفعلي','الهدر']};
function repDefs(k){const d=[{k:'from',l:'من تاريخ',t:'date'},{k:'to',l:'إلى تاريخ',t:'date'},{k:'branch',l:'الفروع',t:'sel',o:opts('branches')}];
 if(k==='r-sales')d.push({k:'cat',l:'التصنيف',t:'sel',o:opts('categories')},{k:'source',l:'مصدر الطلب',t:'sel',o:()=>[...new Set(S.orders.map(o=>o.source))].map(s=>[s,s])},{k:'type',l:'نوع الطلب',t:'sel',o:OTO});
 if(k==='r-pay')d.push({k:'method',l:'طريقة الدفع',t:'sel',o:()=>[...new Set(S.orders.flatMap(o=>o.pay.map(p=>p.method)))].map(s=>[s,s])},{k:'type',l:'نوع الطلب',t:'sel',o:OTO});
 if(k==='r-inv')d.push({k:'item',l:'مواد المخزون',t:'sel',o:itemOpts},{k:'cat',l:'التصنيفات',t:'sel',o:opts('categories')},{k:'low',l:'مستوى منخفض فقط',t:'yn'},{k:'cm',l:'طريقة حساب التكلفة',t:'sel',o:()=>[['ops','من العمليات'],['fixed','تكلفة ثابتة']]},{k:'mtype',l:'نوع العملية',t:'sel',o:()=>Object.entries(TYPE)});
 if(k==='r-cost'||k==='r-biz')d.push({k:'cat',l:'التصنيف',t:'sel',o:opts('categories')});return d}
const RTITLE={'r-sales':'تقارير المبيعات','r-pay':'تقارير المدفوعات','r-inv':'تقارير المخزون','r-biz':'تقارير الأعمال','r-cost':'تقارير التحليل'};
function repView(k){const F=ui.flt[k]||(ui.flt[k]={});if(!F.from){const[a,b]=range('month');F.from=a;F.to=b}const br=F.branch||BR;const ti=Math.min(ui.tabs[k]||0,RTABS[k].length-1);const defs=repDefs(k);const to=F.to||'9999';
 let list=ordersIn(F.from,to,br);if(F.source)list=list.filter(o=>o.source===F.source);if(F.type)list=list.filter(o=>(o.type||'محلي')===F.type);const ok=list.filter(o=>o.status==='تم');const K=kpis(list);
 const inR=d=>String(d||'').slice(0,10)>=F.from&&String(d||'').slice(0,10)<=to;const catOK=cat=>!F.cat||cat===F.cat;const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
 let kp=[],body='',gb=null;
 if(k==='r-sales'){gb=GB.map(([v,l])=>[v,l]);const by=F.by||'branch';let rows=salesGroups(list,by);if(F.cat&&['product','category'].includes(by))rows=rows.filter(r=>{const p=S.products.find(x=>x.name===r.k);return by==='category'?r.k===nameOf('categories',F.cat):p&&p.cat===F.cat});
  const tn=sum(rows,r=>r.net)||1;kp=[['إجمالي المبيعات',money(sum(ok,o=>o.sub))],['صافي المبيعات',money(K.net)],['الطلبات',num(K.orders)],['متوسط الطلب',money(ok.length?K.net/ok.length:0)],['الضرائب',money(K.tax)],['مبلغ الخصم',money(sum(ok,o=>o.disc))],['مبلغ الإرجاع',money(K.refund)],['الربح',money(K.net-K.cost)]];
  const lbl=GB.find(x=>x[0]===by)[1];
  body=(ui.chart[k]?`<div class="pad">${bars(rows.slice(0,TIMEK.includes(by)?60:15).map(r=>[r.k,r.net]))}</div>`:'')+table([lbl,'إجمالي المبيعات','مبلغ الخصم','صافي المبيعات','صافي المبيعات %','الضرائب','صافي المبيعات مع الضريبة','عدد الطلبات','متوسط الطلب','عدد الزوار','المتوسط للزائر','عدد العملاء','صافي الكمية','التكلفة','الربح','الرسوم','مبلغ الإرجاع','كمية المرتجع'],
   rows.map(r=>[r.k,money(r.gross),money(r.disc),money(r.net),pct(r.net/tn*100),money(r.tax),money(r.net+r.tax),r.orders.size,money(r.orders.size?r.net/r.orders.size:0),r.guests,money(r.guests?r.net/r.guests:0),r.cust.size,num(r.qty),money(r.cost),money(r.net-r.cost),money(r.fee),money(r.refund),num(r.rq)]),
   ['الإجمالي',money(sum(rows,r=>r.gross)),money(sum(rows,r=>r.disc)),money(sum(rows,r=>r.net)),'100%',money(sum(rows,r=>r.tax)),money(sum(rows,r=>r.net+r.tax)),K.orders,'',sum(list,o=>o.guests||1),'',new Set(list.map(o=>o.customer).filter(Boolean)).size,num(sum(rows,r=>r.qty)),money(sum(rows,r=>r.cost)),money(sum(rows,r=>r.net-r.cost)),money(sum(rows,r=>r.fee)),money(sum(rows,r=>r.refund)),num(sum(rows,r=>r.rq))])}
 else if(k==='r-pay'){gb=[['method','طريقة الدفع'],['branch','الفرع'],['type','نوع الطلب'],['day','يوم'],['month','شهر']];const by=F.by||'method';const key={method:(p,o)=>p.method,branch:(p,o)=>brName(o.branch),type:(p,o)=>o.type||'محلي',day:(p,o)=>o.date.slice(0,10),month:(p,o)=>o.date.slice(0,7)}[by];const m={};
  list.forEach(o=>o.pay.forEach(p=>{if(F.method&&p.method!==F.method)return;const g=key(p,o);const x=m[g]||(m[g]={k:g,n:0,a:0,ra:0,rn:0});x.n++;x.a+=+p.amount;if(o.status==='مرتجع'){x.ra+=+p.amount;x.rn++}}));
  const rows=Object.values(m).sort(['day','month'].includes(by)?(a,b)=>a.k<b.k?-1:1:(a,b)=>b.a-a.a);const tot=sum(rows,r=>r.a-r.ra)||1;kp=[['قيمة المدفوعات',money(sum(rows,r=>r.a))],['عدد العمليات',num(sum(rows,r=>r.n))],['مبلغ الإرجاع',money(sum(rows,r=>r.ra))],['المبلغ الصافي',money(sum(rows,r=>r.a-r.ra))]];
  body=(ui.chart[k]?`<div class="pad">${bars(rows.map(r=>[r.k,r.a-r.ra]))}</div>`:'')+table([gb.find(x=>x[0]===by)[1],'القيمة','العدد','مبلغ الإرجاع','عدد المرتجعات','المبلغ الصافي','النسبة'],rows.map(r=>[r.k,money(r.a),r.n,money(r.ra),r.rn,money(r.a-r.ra),pct((r.a-r.ra)/tot*100)]),['الإجمالي',money(sum(rows,r=>r.a)),sum(rows,r=>r.n),money(sum(rows,r=>r.ra)),sum(rows,r=>r.rn),money(sum(rows,r=>r.a-r.ra)),'100%'])}
 else if(k==='r-inv'){const items=S.items.filter(i=>!i.deleted&&catOK(i.cat)&&(!F.item||i.id===F.item)&&(!F.cm||(i.costMethod||'ops')===F.cm));const ids=new Set(items.map(i=>i.id));
  kp=[['قيمة المخزون',money(sum(items,i=>Math.max(0,stock(i.id,br))*i.cost))],['عدد المواد',items.length],['مستوى منخفض',items.filter(i=>stock(i.id,br)<i.min).length]];
  if(ti===0){const rows=items.filter(i=>F.low!=='1'||stock(i.id,br)<i.min);body=table(['الاسم','كود التعريف','باركود','وحدة التخزين','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows.map(i=>{const q=stock(i.id,br);return[i.name,i.code,i.barcode||'—',i.sunit||i.unit,num(q),money(i.cost),money(Math.max(0,q)*i.cost)]}),['الإجمالي','','','','','',money(sum(rows,i=>Math.max(0,stock(i.id,br))*i.cost))])}
  else if(ti===1){const IN=[['purchase','المشتريات'],['transfer-in','التحويلات الواردة'],['production','الإنتاج'],['return','مرتجعات الطلب'],['transfer-back','التحويلات العكسية']],OUT=[['supplier-return','المرتجع إلى المورد'],['transfer-out','التحويلات الصادرة'],['sale','استهلاك المبيعات'],['production-use','استهلاك الإنتاج'],['waste','الهدر']];
   const rows=items.map(i=>{const mv=S.moves.filter(m=>m.item===i.id&&(!br||m.branch===br));const open=sum(mv.filter(m=>m.date.slice(0,10)<F.from),m=>m.qty);const r=mv.filter(m=>inR(m.date));const q=t=>sum(r.filter(m=>m.type===t),m=>m.qty);
    const ins=IN.map(([t])=>q(t)),outs=OUT.map(([t])=>-q(t)),adj=q('count')+q('adjust');const ti_=sum(ins,x=>x),to_=sum(outs,x=>x);const close=open+ti_-to_+adj;return{i,open,ins,outs,adj,ti:ti_,to:to_,close,moving:r.length>0}}).filter(x=>F.low!=='1'||x.close<x.i.min);
   body=table(['الاسم','كود التعريف','الوحدة','الكمية الإفتتاحية','التكلفة الإفتتاحية',...IN.map(x=>x[1]),'إجمالي الوارد',...OUT.map(x=>x[1]),'الجرد والتعديلات','إجمالي الصادر','الكمية الختامية','التكلفة الختامية'],
    rows.map(x=>[x.i.name,x.i.code,x.i.unit,num(x.open),money(x.open*x.i.cost),...x.ins.map(num),num(x.ti),...x.outs.map(num),num(x.adj),num(x.to),num(x.close),money(x.close*x.i.cost)]),['الإجمالي','','','',money(sum(rows,x=>x.open*x.i.cost)),...IN.map(()=>''),'',...OUT.map(()=>''),'','','',money(sum(rows,x=>x.close*x.i.cost))])}
  else if(ti===2){const docs={};['waste','qadjust','purchasing','transfers','counts','productions'].forEach(c=>S[c].forEach(d=>{if(d.ref)docs[d.ref]=d}));S.orders.forEach(o=>docs[o.ref]=o);
   const mv=S.moves.filter(m=>ids.has(m.item)&&inR(m.date)&&(!br||m.branch===br)&&(!F.mtype||m.type===F.mtype)).slice().reverse();
   body=`<div class="sumline">${mv.length} عملية${mv.length>500?' · يظهر أحدث 500':''}</div>`+table(['الاسم','كود التعريف','الوحدة','الفرع','نوع العملية','مرجع العملية','الكمية','التكلفة','السبب','أنشئ بواسطة','أرسل بواسطة','وقت العملية'],mv.slice(0,500).map(m=>{const d=docs[m.ref]||{};return[nameOf('items',m.item),iCode(m.item),iUnit(m.item),nameOf('branches',m.branch),TYPE[m.type]||m.type,m.ref,num(m.qty),money(Math.abs(m.qty*m.cost)),d.reason||'—',d.createdBy||ME,d.sentBy||d.closedBy||'—',m.date]}))}
  else if(ti===3){const rs=S.purchases.filter(p=>inR(p.created||p.date)&&(!br||p.branch===br));body=table(['الرقم المرجعي','المورد','الوجهة','الحالة','تاريخ العمل','تاريخ التسليم','عدد الأصناف','التكلفة الإجمالية'],rs.map(p=>[p.ref,nameOf('suppliers',p.supplier),nameOf('branches',p.branch),p.status,p.date,p.delivery||'—',p.lines.length,money(poTotal(p))]),['الإجمالي','','','','','',sum(rs,p=>p.lines.length),money(sum(rs,poTotal))])}
  else if(ti===4){const rs=S.transfers.filter(t=>inR(t.created||t.date)&&(!br||t.from===br||t.to===br));body=table(['الرقم المرجعي','المستودع','الوجهة','الحالة','تاريخ العمل','عدد الأصناف','إجمالي التكلفة'],rs.map(t=>[t.ref||'مسودة',nameOf('branches',t.from),nameOf('branches',t.to),t.status,t.date||'—',t.lines.length,docQtyCost(t.lines)]))}
  else if(ti===5){const rs=S.purchasing.filter(p=>inR(p.date||p.created)&&(!br||p.branch===br));body=table(['الرقم المرجعي','المورد','الفرع','النوع','مرجع طلب الشراء','رقم الفاتورة','الحالة','تاريخ العمل','الإجمالي'],rs.map(p=>[p.ref,nameOf('suppliers',p.supplier),nameOf('branches',p.branch),p.type,p.po||'—',p.invoice||'—',p.status,p.date,money((p.type==='مرتجع للمورد'?-1:1)*poTotal(p))]),['الإجمالي','','','','','','','',money(sum(rs,p=>(p.type==='مرتجع للمورد'?-1:1)*poTotal(p)))])}
  else{const rs=S.cadjust.filter(c=>c.status==='مغلق'&&inR(c.date)&&(!br||c.branch===br)).flatMap(c=>c.lines.filter(l=>ids.has(l.item)).map(l=>[c.date,c.ref,nameOf('branches',c.branch),nameOf('items',l.item),money(l.old),money(l.cost),money(l.cost-l.old),c.sentBy||'']));body=table(['التاريخ','المرجع','الفرع','المادة','التكلفة السابقة','التكلفة الجديدة','الفرق','بواسطة'],rs)}}
 else if(k==='r-biz'){kp=[['صافي المبيعات',money(K.net)],['الضرائب',money(K.tax)],['المرتجعات',money(K.refund)],['الطلبات',num(K.orders)]];
  if(ti===0){const m={};ok.forEach(o=>{const ratio=o.sub?(o.sub-o.disc)/o.sub:0;o.lines.forEach(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);const tid=src&&src.tax;const t=byId('taxes',tid);const g=byId('taxgroups',tid);const ts=t?[t]:g?(g.taxes||[]).map(x=>byId('taxes',x)).filter(Boolean):[];
    const tot=taxRate(tid,o.type||'محلي')||1;ts.forEach(tx=>{const x=m[tx.id]||(m[tx.id]={t:tx,v:0,net:0});const share=taxRate(tx.id,o.type||'محلي')/tot;x.v+=(l.tax||0)*share;x.net+=l.gross*ratio})})});
   const rows=Object.values(m);body=table(['الضريبة','النسبة','صافي مبيعات الطلبات','القيمة'],rows.map(x=>[x.t.name,pct(x.t.rate),money(x.net),money(x.v)]),['الإجمالي','','',money(sum(rows,x=>x.v))])}
  else if(ti===1){const rs=list.filter(o=>o.status==='مرتجع').flatMap(o=>o.lines.map(l=>[l.name,nameOf('branches',o.branch),(byId('branches',o.branch)||{}).code||'','مرتجع',o.createdBy||ME,o.returnedBy||ME,o.ref,o.returned||o.date,l.qty,money(l.gross),o.reason||'—',o.wasted?'نعم':'لا']));
   body=table(['المنتج','الفرع','مرجع الفرع','النوع','منشئ الطلب','أُكد بواسطة','مرجع الطلب','الوقت','الكمية','القيمة','السبب','هل تم إهداره'],rs)}
  else{const m={};list.forEach(o=>{const key=o.date.slice(0,10)+'|'+o.branch;const x=m[key]||(m[key]={d:o.date.slice(0,10),b:o.branch,open:o.date,close:o.date,n:0,net:0,by:o.createdBy});if(o.date<x.open)x.open=o.date;if(o.date>x.close)x.close=o.date;x.n++;if(o.status==='تم')x.net+=o.sub-o.disc});
   const rows=Object.values(m).sort((a,b)=>a.d<b.d?1:-1);body=table(['تاريخ العمل','الفرع','مرجع الفرع','وقت الفتح','وقت الإغلاق','عدد الطلبات','صافي المبيعات','تم الفتح بواسطة'],rows.map(x=>[x.d,nameOf('branches',x.b),(byId('branches',x.b)||{}).code||'',x.open.slice(11),x.close.slice(11),x.n,money(x.net),x.by||ME]),['الإجمالي','','','','',sum(rows,x=>x.n),money(sum(rows,x=>x.net)),''])}}
 else{const mv=S.moves.filter(m=>inR(m.date)&&(!br||m.branch===br));
  const crow=S.items.filter(i=>!i.deleted&&catOK(i.cat)).map(i=>{const g=t=>-sum(mv.filter(m=>m.item===i.id&&t.includes(m.type)),m=>m.qty);const theo=g(['sale','return']),w=g(['waste']),v=g(['count','adjust']);return{i,theo,w,v,act:theo+w+v}}).filter(r=>r.theo||r.w||r.v);
  const tv=sum(crow,r=>r.theo*r.i.cost),av=sum(crow,r=>r.act*r.i.cost);kp=[['تكلفة الطعام النظرية',pct(K.net?tv/K.net*100:0)],['تكلفة الطعام الفعلية',pct(K.net?av/K.net*100:0)],['الفرق بالقيمة',money(av-tv)]];
  if(ti===0){const ps=productSales(list).map(r=>{const p=S.products.find(x=>x.name===r.name)||S.combos.find(x=>x.name===r.name)||{};return{...r,cat:p.cat}}).filter(r=>catOK(r.cat));const n=ps.length||1;const tq=sum(ps,r=>r.qty)||1;const tp=sum(ps,r=>r.profit);const avgUnit=tp/tq;
   body=`<p class="muted pad">الشعبية مرتفعة إذا كانت حصة الصنف من الكمية ≥ 70% من المتوسط (${pct(70/n)}). الربحية مرتفعة إذا كان ربح الوحدة ≥ متوسط ربح الوحدة (${money(avgUnit)}).</p>`+table(['المنتج','المبيعات','الكمية','إجمالي التكلفة','ربح الصنف','إجمالي الربح','نسبة الربح %','الشعبية','تصنيف الربح','تصنيف الشعبية','الفئة'],
    ps.map(r=>{const up=r.qty?r.profit/r.qty:0;const pop=r.qty/tq*100;const hp=up>=avgUnit,hq=pop>=70/n;return[r.name,money(r.sales),num(r.qty),money(r.cost),money(up),money(r.profit),pct(r.sales?r.profit/r.sales*100:0),pct(pop),hp?'مرتفع':'منخفض',hq?'مرتفع':'منخفض',hp&&hq?'نجم':!hp&&hq?'حصان عمل':hp?'لغز':'ضعيف']}))}
  else if(ti===1)body=table(['الاسم','كود التعريف','التصنيف','طريقة حساب التكلفة','السعر','التكلفة','تكلفة الطعام','الربح للوحدة'],S.products.filter(p=>!p.deleted&&catOK(p.cat)).map(p=>{const c=productCost(p.id);return[p.name,p.code,nameOf('categories',p.cat),p.costMethod==='fixed'?'تكلفة ثابتة':'من المكونات',money(p.price),money(c),pct(p.price?c/p.price*100:0),money(p.price-c)]}));
  else if(ti===2)body=table(['الاسم','كود التعريف','التصنيف','طريقة حساب التكلفة','الوحدة','التكلفة'],S.items.filter(i=>!i.deleted&&catOK(i.cat)).map(i=>[i.name,i.code,nameOf('categories',i.cat),CM[i.costMethod||'ops'],i.unit,money(i.cost)]));
  else if(ti===3)body=table(['المجموعة','الخيار','السعر','المادة المستهلكة','الكمية','التكلفة','الربح'],S.modifiers.flatMap(m=>m.options.map(o=>{const it=byId('items',o.item);const c=it?it.cost*(o.qty||0):0;return[m.name,o.name,money(o.price),it?it.name:'—',o.qty?num(o.qty)+' '+it.unit:'—',money(c),money((+o.price||0)-c)]})));
  else if(ti===4)body=table(['الفرع','مرجع الفرع','الطلبات','صافي المبيعات','متوسط الطلب','التكلفة','تكلفة الطعام','الربح','المرتجعات','قيمة المخزون'],S.branches.filter(b=>!br||b.id===br).map(b=>{const a=kpis(ordersIn(F.from,to,b.id));return[b.name,b.code||'',a.orders,money(a.net),money(a.orders?a.net/a.orders:0),money(a.cost),pct(a.foodcost),money(a.net-a.cost),money(a.refund),money(stockValue(b.id))]}));
  else if(ti===5)body=table(['المادة','الاستهلاك حسب الوصفات','الهدر','فروقات الجرد والتعديل','الاستهلاك الفعلي','قيمة الفرق'],crow.map(r=>[r.i.name+' ('+r.i.unit+')',num(r.theo),num(r.w),num(r.v),num(r.act),money((r.act-r.theo)*r.i.cost)]),['الإجمالي','','','','',money(av-tv)]);
  else{const ws=S.waste.filter(w=>inR(w.date)&&(!br||w.branch===br));body=table(['التاريخ','المرجع','الفرع','المادة','الكمية','السبب','القيمة'],ws.map(w=>[w.date,w.ref,nameOf('branches',w.branch),nameOf('items',w.item),num(w.qty),w.reason,money(w.value)]),['الإجمالي','','','','','',money(sum(ws,w=>w.value))])}}
 return pageHead(RTITLE[k],ioMenu([['csvtbl','تصدير الجدول (نسخ CSV)']]))+`<div class="kpis">${kp.map(([l,v])=>`<div class="kpi"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`+listCard(k,RTABS[k].map(l=>[l,null]),ti,defs,repTools(k,F,gb)+body)}
// ---------- filter drawer ----------
function defsFor(k){return k==='orders'?orderDefs():k.startsWith('r-')?repDefs(k):crudDefs(k)}
function openFilter(k){const defs=defsFor(k);const F=ui.flt[k]||{};form=null;
 $('#dlg').innerHTML=`<form id="ffrm"><h2>تصفية</h2><div class="grid">${defs.map((d,i)=>{const id='ff-'+i,v=F[d.k]??'';
  if(d.t==='sel')return `<label>${esc(d.l)}${selHtml(id,d.o(),v,'الكل')}</label>`;if(d.t==='yn')return `<label>${esc(d.l)}${selHtml(id,[['1','نعم'],['0','لا']],v,'الكل')}</label>`;
  return `<label>${esc(d.l)}<input id="${id}" type="${d.t==='date'?'date':d.t==='num'?'number':'text'}" step="any" value="${esc(v)}"></label>`}).join('')}</div>
 <div class="btns"><button type="submit">تطبيق</button><button type="button" class="ghost" data-act="fclear" data-k="${k}">مسح الكل</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;
 $('#dlg').showModal();$('#ffrm').onsubmit=e=>{e.preventDefault();const N={};defs.forEach((d,i)=>{const v=$('#ff-'+i).value.trim();if(v!=='')N[d.k]=v});if(k.startsWith('r-')&&!N.from){const[a,b]=range('month');N.from=a;N.to=N.to||b}if(F.by)N.by=F.by;ui.flt[k]=N;ui.page[k]=0;$('#dlg').close();render()}}

// ---------- settings ----------
function settingsView(){return `<div class="head"><h1>الإعدادات والبيانات</h1></div><div class="cols"><div class="card"><h3>حالة الحفظ</h3><p>${SBX?'تُحفظ البيانات في قاعدة بيانات Supabase السحابية على حساب '+esc(SBX.email()||'')+'، مع نسخة في هذا المتصفح.':'تُحفظ البيانات في قاعدة بيانات هذه الصفحة على حسابك، مع نسخة في هذا المتصفح.'} الحالة الآن: <b id="sync2">${esc(syncState)}</b></p>
 <p>${S.orders.length} طلب · ${S.items.length} مادة · ${S.products.length} منتج · ${S.moves.length} حركة مخزون</p>${SBX?'<button class="ghost" data-act="logout">تسجيل الخروج</button>':''}</div>
 <div class="card"><h3>بيانات تجريبية</h3><p>تحميل مقهى تجريبي بأربعة فروع وشهر من الطلبات. سيحل محل كل البيانات الحالية.</p><button data-act="demo" class="ghost">تحميل البيانات التجريبية</button> <button data-act="wipe" class="danger">مسح كل البيانات</button></div>
 <div class="card"><h3>نسخة احتياطية</h3><p>انسخ البيانات كـ JSON واحفظها، أو الصقها هنا لاستعادتها.</p><button data-act="backup" class="ghost">نسخ النسخة الاحتياطية</button><textarea id="restore" rows="4" placeholder="الصق JSON هنا"></textarea><button data-act="restore" class="ghost">استعادة</button></div></div>`}

// ---------- render & events ----------
function render(){const r=route();$('#nav').innerHTML=navHtml();const low=S.items.filter(i=>!i.deleted&&stock(i.id,BR)<i.min).length;$('#bell').innerHTML=`<a class="ib" href="#items" data-act="lowtab" title="تنبيهات المخزون: ${low} مادة تحت الحد" aria-label="تنبيهات المخزون">${svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>')}${low?`<i>${low}</i>`:''}</a>`;$('#gb').innerHTML=selHtml('g-branch',S.branches.map(b=>[b.id,b.name]),BR,'كل الفروع').replace('<select','<select aria-label="الفرع"');
 const m=$('#main');const empty=!S.branches.length&&r!=='settings'?`<div class="card hero"><div><h2>ابدأ بإعداد مطعمك</h2><p>أضف فروعك ومواد المخزون ومنتجاتك من القائمة، أو حمّل مقهى تجريبيًا لتجربة كل الدورات: البيع واستهلاك الوصفات والشراء والتحويل والجرد.</p></div><button data-act="demo">تحميل البيانات التجريبية</button></div>`:'';
 const hp=HP();ME=(SBX&&SBX.email&&SBX.email())||'المدير';
 m.innerHTML=crumbHtml()+empty+(hp[0]==='doc'?docView(hp[1],hp[2]):hp[0]==='order'?orderPage(hp[1]):hp[0]==='product'?productPage(hp[1]):r==='dashboard'?dashView():r==='orders'?ordersView():r==='pos'?posView():r.startsWith('r-')?repView(r):r==='settings'?settingsView():crudView(r));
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
 case 'del':ask('حذف هذا السجل نهائيًا؟',()=>{S[k]=S[k].filter(x=>x.id!==id);persist(k);if(HP()[0]==='doc')location.hash=k;else render()});break;
 case 'run':{const c=CRUD[k].actions[+b.dataset.i];c.run(id);persist(...KEYS);toast(c.msg);render();break}
 case 'addline':{const f=form.fields.find(x=>x.k===b.dataset.f);$('#f-'+f.k+' tbody').insertAdjacentHTML('beforeend',lineRow(f,{}));break}
 case 'rmline':b.closest('tr').remove();break;
 case 'csv':if(k==='orders'){const rows=[['الرقم المرجعي','الفرع','العميل','الحالة','المصدر','المجموع','الخصم','الضريبة','الإجمالي','التكلفة','التاريخ'],...S.orders.map(o=>[o.ref,nameOf('branches',o.branch),nameOf('customers',o.customer),o.status,o.source,o.sub,o.disc,o.tax,o.total,o.cost,o.date])];copy(rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n'),'نُسخت كل الطلبات كـ CSV')}else copy(tableCsv(),'نُسخ الجدول كـ CSV');break;
 case 'csvtbl':copy(tableCsv(),'نُسخ الجدول كـ CSV');break;
 case 'import':importCsv(k);break;
 case 'doimport':{const c=CRUD[k];const rows=parseCsv($('#imp').value);if(rows.length<2)throw new Error('لا توجد صفوف');const hd=rows[0].map(x=>x.trim());let n=0;
  for(const r of rows.slice(1)){const o={id:uid()};c.fields.forEach(f=>{const i=hd.indexOf(f.l);let v=i>=0?(r[i]||'').trim():'';if(f.t==='num')v=+v||0;else if(f.t==='chk')v=/^(1|نعم|true|yes)$/i.test(v);else if(f.t==='sel'){const m=f.o().find(([id,l])=>l===v||id===v||l.startsWith(v+' ('));v=m?m[0]:''}else if(f.t==='lines'||f.t==='multi')v=[];else if(!v&&f.auto)v=f.auto();o[f.k]=v});if(k==='products'&&o.active===false&&!hd.includes('نشط'))o.active=true;if(o.name){S[k].push(o);n++}}
  persist(k);$('#dlg').close();toast('استُورد '+n+' سجل');render();break}
 case 'order':location.hash='order/'+id;break;
 case 'go':if(!e.target.closest('a,button,input'))location.hash=b.dataset.h;break;
 case 'print':window.print();break;
 case 'chart':ui.chart[k]=!ui.chart[k];render();break;
 case 'ptog':{const p=byId('products',id);p.active=!p.active;p.updated=localStamp();persist('products');render();break}
 case 'dup':{const c=CRUD[k];const r=byId(k,id);const n=JSON.parse(JSON.stringify(r));['sent','sentBy','done','closed','received','pur','acceptedBy','rejectedBy','approvedBy','variance'].forEach(x=>delete n[x]);Object.assign(n,{id:uid(),status:'مسودة',ref:'',created:localStamp(),createdBy:ME,updated:localStamp(),date:k==='transfers'?'':localDate()});
  if(c.ref)n.ref=nextRef(c.ref);if(k==='purchasing')n.ref=nextRef(n.type==='مرتجع للمورد'?'SR':'PUR');if(k==='purchases')n.ref=nextRef('PO');S[k].push(n);persist(k,'meta');toast('أُنشئت نسخة مسودة');location.hash='doc/'+k+'/'+n.id;break}
 case 'return':{returnOrder(id,$('#ret-stock').checked,$('#ret-reason').value);persist('orders','moves');if($('#dlg').open)$('#dlg').close();toast('تم إرجاع الطلب');render();break}
 case 'flt':openFilter(k);break;
 case 'fx':{const F={...(ui.flt[k]||{})};delete F[b.dataset.f];if(k.startsWith('r-')&&!F.from){const[a1,b1]=range('month');F.from=a1;F.to=b1}ui.flt[k]=F;ui.page[k]=0;render();break}
 case 'fclear':ui.flt[k]={};ui.page[k]=0;if($('#dlg').open)$('#dlg').close();render();break;
 case 'sel':{const s=ui.sel[k]||(ui.sel[k]=new Set());b.checked?s.add(id):s.delete(id);render();break}
 case 'selall':{const s=ui.sel[k]||(ui.sel[k]=new Set());document.querySelectorAll('[data-act=sel]').forEach(x=>b.checked?s.add(x.dataset.id):s.delete(x.dataset.id));render();break}
 case 'bnone':ui.sel[k]=new Set();render();break;
 case 'bcsv':{const c=CRUD[k];const rows=rowsOf(k).filter(r=>ui.sel[k].has(r.id));copy([c.cols.map(x=>x[0]),...rows.map(r=>c.cols.map(([,f])=>f(r)))].map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n'),'نُسخ '+rows.length+' سجل كـ CSV');break}
 case 'bdel':{const c=CRUD[k];const ids=ui.sel[k];ask((c.soft?'حذف ':'حذف نهائي لـ ')+ids.size+' سجل؟',()=>{if(c.soft)S[k].forEach(r=>{if(ids.has(r.id))r.deleted=true});else S[k]=S[k].filter(r=>!ids.has(r.id));ui.sel[k]=new Set();persist(k);render()});break}
 case 'poscat':ui.posCat=b.dataset.v;render();break;
 case 'padd':addProduct(id);break;
 case 'cadd':cart.lines.push({kind:'combo',pid:id,qty:1,mods:[]});render();break;
 case 'cq':{const l=cart.lines[+b.dataset.i];l.qty+=+b.dataset.d;if(l.qty<=0)cart.lines.splice(+b.dataset.i,1);render();break}
 case 'checkout':{const o=placeOrder({...cart,pay:[{method:cart.method,amount:0}]});
  persist('orders','moves','customers','meta');cart.lines=[];toast('تم الطلب '+o.ref+' · '+money(o.total)+' · خُصمت المواد من المخزون');render();break}
 case 'logout':SBX&&SBX.logout();break;
 case 'dashrep':{if(k.startsWith('r-')){const[a1,b1]=range(ui.period);ui.flt[k]={...(ui.flt[k]||{}),from:a1,to:b1};if(k==='r-biz')ui.tabs[k]=1}break}
 case 'period':ui.period=b.dataset.v;render();break;case 'dtab':ui.dashTab=b.dataset.v;render();break;
 case 'demo':ask('سيحل المقهى التجريبي محل كل البيانات الحالية. متابعة؟',()=>{seedDemo();BR='';persist(...KEYS,'meta');render();toast('حُمّلت البيانات التجريبية')});break;
 case 'wipe':ask('مسح كل البيانات نهائيًا؟ لا يمكن التراجع.',()=>{S=blank();BR='';persist(...KEYS,'meta');render()});break;
 case 'backup':copy(JSON.stringify(S),'نُسخت النسخة الاحتياطية');break;
 case 'restore':{const v=JSON.parse($('#restore').value);if(!v.items||!v.orders)throw new Error('ملف غير صالح');ask('استبدال كل البيانات بالنسخة الملصقة؟',()=>{S={...blank(),...v};persist(...KEYS,'meta');render();toast('تمت الاستعادة')});break}
 }}catch(err){toast(err.message||String(err),true)}});
document.addEventListener('submit',e=>{if(e.target.id!=='frm')return;e.preventDefault();try{const v=readForm();form.onSave(v);$('#dlg').close();toast('تم الحفظ');if(ui.go){const g=ui.go;ui.go=null;location.hash=g}else render()}catch(err){toast(err.message,true)}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.act==='search'){ui.q[t.dataset.k]=t.value;ui.page[t.dataset.k]=0;ui.focus=t.id;render()}});
document.addEventListener('change',e=>{const t=e.target;const id=t.id;
 if(id==='g-branch'){BR=t.value;cart.branch=BR||cart.branch;render()}
 else if(id.startsWith('of-')){ui.of[id.slice(3)]=t.value;ui.page.orders=0;render()}
 else if(id.startsWith('gb-')){const k=id.slice(3);(ui.flt[k]||(ui.flt[k]={})).by=t.value;render()}
 else if(id.startsWith('rp-')){ui.rep[id.slice(3)]=t.value;render()}
 else if(id.startsWith('c-')){cart[id.slice(2)]=t.value;if(id==='c-source'&&t.value!=='كاشير'&&t.value!=='طلب هاتفي'){cart.method='تطبيق التوصيل';cart.type='توصيل'}if(id==='c-zone'&&t.value)cart.type='توصيل';render()}});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
// boot
try{const raw=localStorage.getItem(LS);if(raw)S={...blank(),...JSON.parse(raw)}}catch(e){}
const h=window.claude?.hot;if(h){h.snapshot(()=>({cart,ui:{period:ui.period,dashTab:ui.dashTab}}))}
const start=d=>{if(d&&d.cart)cart=d.cart;if(d&&d.ui)Object.assign(ui,d.ui);render();SBX?SBX.boot():loadDb()};
h?.ready?h.ready(start):start(h?.data??{});
window.__lx={NAV,CRUD,rowsOf,RTABS,GB,get S(){return S}};
