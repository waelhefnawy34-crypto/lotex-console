// ===== Lotex manage: users, roles, branches, devices, payment methods, charges, discounts, "more" hub, settings tabs =====
const cfg=t=>((S.meta&&S.meta.cfg)||{})[t]||{};
// ---------- grouped permissions ----------
// each permission grants pages and/or actions; older roles that stored page keys keep working
const PGROUPS=[
 ['صلاحيات الطلبات',[['o.read','قراءة الطلبات',['orders','invoices'],'عرض الطلبات والفواتير الإلكترونية'],['o.manage','إدارة الطلبات',['orders','invoices','act.return'],'إرجاع الطلبات وتعديلها'],['o.tags','إدارة وسوم الطلبات',['tags']]]],
 ['صلاحيات العملاء',[['c.read','قراءة العملاء',['customers']],['c.report','قراءة تقرير تحليلات العملاء',['r-biz']],['c.manage','إدارة العملاء',['customers']],['c.credit','إدارة الحساب الآجل للعملاء',['customers']]]],
 ['صلاحيات المخزون',[['i.read','قراءة مواد المخزون',['items','r-inv']],['i.manage','إدارة مواد المخزون',['items','sheets']],['s.read','قراءة الموردين',['suppliers']],['s.manage','إدارة الموردين',['suppliers']],
  ['po.create','إنشاء طلبات الشراء',['purchases']],['po.send','إرسال طلبات الشراء',['purchases']],['po.approve','تأكيد طلبات الشراء',['purchases','act.approve']],['po.receive','استقبال طلبات الشراء المؤكدة',['purchases','act.approve']],
  ['tr.create','إنشاء طلبات التحويل',['transfers']],['tr.send','إرسال طلبات التحويل',['transfers','act.approve']],['xf.create','إنشاء عمليات التحويل',['xfers','transfers']],['xf.send','إرسال عمليات التحويل',['xfers','transfers']],
  ['pu.create','إنشاء عمليات الشراء',['purchasing']],['pu.send','إرسال عمليات الشراء',['purchasing','act.close']],['pu.fromPo','انشاء عمليات الشراء من طلبات الشراء',['purchasing','purchases']],['pu.direct','انشاء عملية شراء مباشرة',['purchasing']],
  ['pr.manage','إنشاء عمليات الإنتاج',['productions','waste']],['qa.manage','إنشاء تعديلات الكمية',['qadjust','act.close']],['ca.manage','إنشاء تعديلات التكلفة',['cadjust','act.close']],
  ['ct.manage','جرد المخزون',['counts','sheets','spots']],['ct.close','إغلاق الجرد',['counts','act.close']],['ot.read','قراءة عمليات الطلب',['otx']]]],
 ['صلاحيات قائمة المنتجات',[['m.read','قراءة قائمة المنتجات',['categories','products','modifiers','combos']],['m.manage','إدارة قائمة المنتجات',['categories','products','modifiers','combos']]]],
 ['صلاحيات التقارير',[['r.dash','عرض الملخص',['dashboard']],['r.sales','تقارير المبيعات',['r-sales']],['r.pay','تقارير المدفوعات',['r-pay']],['r.inv','تقارير المخزون',['r-inv']],['r.biz','تقارير الأعمال',['r-biz']],['r.cost','تقارير التحليل',['r-cost']]]],
 ['صلاحيات الإدارة',[['a.branches','إدارة الفروع',['branches']],['a.users','إدارة المستخدمين والأدوار',['users','roles']],['a.devices','إدارة الأجهزة',['devices']],
  ['a.settings','إدارة الإعدادات',['manage','taxes','taxgroups','paymethods','charges','tags','reasons','stations','zones','settings','act.data']],['a.delete','حذف السجلات',['act.delete']]]],
 ['صلاحيات التسويق',[['k.discounts','إدارة الخصومات',['promos']],['k.apply','تطبيق الخصومات في الكاشير',['act.discount']]]],
 ['صلاحيات التطبيق',[['p.pos','الوصول إلى شاشة الكاشير',['pos']],['p.kds','الوصول إلى شاشة المطبخ',['kds']],['p.return','إرجاع الطلبات من الكاشير',['act.return']]]]];
const PGR={};PGROUPS.forEach(([,ps])=>ps.forEach(([k,,g])=>PGR[k]=g));
const APP_PAGES=['pos','kds'];
can=function(p){const u=curUser();if(!u||u.owner)return true;if(APP_PAGES.includes(p)&&u.app===false)return false;if(!p.startsWith('act.')&&!APP_PAGES.includes(p)&&!ALWAYS.includes(p)&&u.dash===false)return false;
 const r=roleOf(u);if(!r)return false;if(r.all)return true;const ps=r.perms||[];return ps.includes(p)||ps.some(x=>(PGR[x]||[]).includes(p))};
const permField={k:'perms',l:'الصلاحيات',t:'custom',
 html:(v,id,ro)=>{const vs=v||[];const dis=ro?' disabled':'';const legacy=vs.filter(x=>!PGR[x]);const allOn=PGROUPS.every(([,ps])=>ps.every(p=>vs.includes(p[0])));
  return `<fieldset class="perms full" id="${id}" data-legacy="${esc(JSON.stringify(legacy))}"><legend>الصلاحيات</legend><label class="chk pall"><input type="checkbox" data-pall${allOn?' checked':''}${dis}> <b>تحديد الكل</b></label>${PGROUPS.map(([g,ps],gi)=>`<div class="pg"><label class="chk pgh"><input type="checkbox" data-pg="${gi}"${ps.every(p=>vs.includes(p[0]))?' checked':''}${dis}> <b>${esc(g)}</b></label>${ps.map(([k,l,,h])=>`<label class="chk"><input type="checkbox" name="${id}" value="${k}" data-pgi="${gi}"${vs.includes(k)?' checked':''}${dis}> ${esc(l)}${h?`<span class="tip" tabindex="0" role="note" aria-label="${esc(h)}" data-tip="${esc(h)}">${INFO}</span>`:''}</label>`).join('')}</div>`).join('')}</fieldset>`},
 read:id=>[...JSON.parse($('#'+id).dataset.legacy||'[]'),...[...document.querySelectorAll(`[name="${id}"]:checked`)].map(x=>x.value)]};
document.addEventListener('change',e=>{const t=e.target;const box=t.closest('fieldset.perms');if(!box)return;
 if(t.hasAttribute('data-pall'))box.querySelectorAll('input[type=checkbox]').forEach(x=>x.checked=t.checked);
 else if(t.dataset.pg!=null)box.querySelectorAll(`[data-pgi="${t.dataset.pg}"]`).forEach(x=>x.checked=t.checked);
 box.querySelectorAll('[data-pg]').forEach(g=>g.checked=[...box.querySelectorAll(`[data-pgi="${g.dataset.pg}"]`)].every(x=>x.checked));
 const a=box.querySelector('[data-pall]');a.checked=[...box.querySelectorAll('[data-pgi]')].every(x=>x.checked)});
const permCount=r=>r.all?Object.keys(PGR).length:(r.perms||[]).filter(x=>PGR[x]).length;

// ---------- users & roles ----------
const CC=[['+966','السعودية (+966)'],['+20','مصر (+20)'],['+971','الإمارات (+971)'],['+965','الكويت (+965)'],['+974','قطر (+974)'],['+973','البحرين (+973)'],['+968','عمان (+968)'],['+962','الأردن (+962)']];
const genPin=()=>{const have=new Set(S.users.map(u=>String(u.pin||'')));let p;do{p=String(1000+Math.floor(Math.random()*9000))}while(have.has(p));return p};
const dashOk=u=>u.owner||u.dash!==false;
Object.assign(CRUD.users,{soft:1,tabs:[['الكل',r=>!r.deleted],['الوصول للوحة التحكم',r=>!r.deleted&&dashOk(r)],['الوصول للتطبيق',r=>!r.deleted&&r.app!==false&&!!(r.pin||r.owner)],['محذوف',r=>r.deleted]],
 cols:[['الاسم',r=>r.name+' '+(r.email||''),null,r=>`${esc(r.name)}${r.email?`<br><small class="muted">${esc(r.email)}</small>`:''}`],['الوصول للوحة التحكم',r=>dashOk(r)?'نشط':'غير نشط'],['الوصول للتطبيق',r=>r.app!==false&&(r.pin||r.owner)?'نشط':'غير نشط'],
  ['الأدوار',r=>r.owner?'مالك الحساب':nameOf('roles',r.role)||'—',null,r=>`<span class="chip0">${esc(r.owner?'مالك الحساب':nameOf('roles',r.role)||'بدون دور')}</span>`]],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم المستخدم كما يظهر في الطلبات والتقارير'},{k:'lang',l:'اللغة',t:'sel',req:1,def:'العربية',o:()=>[['العربية','العربية'],['English','English']],h:'لغة واجهة المستخدم'},
  {k:'cc',l:'رمز الدولة',t:'sel',def:'+966',o:()=>CC},{k:'phone',l:'رقم الهاتف',req:1,h:'رقم الجوال بدون رمز الدولة'},{k:'email',l:'البريد الإلكتروني',h:'البريد المستخدم للدخول إلى لوحة التحكم'},
  {k:'pin',l:'رمز تسجيل الدخول',auto:genPin,h:'رمز من 4 أرقام لتسجيل الدخول إلى تطبيق الكاشير وتبديل المستخدم'},{k:'show2',l:'عرض الأسماء الثانوية',t:'chk'},
  {k:'role',l:'الدور',t:'sel',o:()=>S.roles.filter(r=>!r.owner&&!r.deleted).map(r=>[r.id,r.name]),h:'يحدد صلاحيات المستخدم'},
  {k:'dash',l:'الوصول للوحة التحكم',t:'yn',def:true,adv:1},{k:'app',l:'الوصول للتطبيق',t:'yn',def:true,adv:1},{k:'empno',l:'رقم الموظف',adv:1},
  {k:'branches',l:'الفروع (اتركها فارغة لكل الفروع)',t:'multi',o:opts('branches'),adv:1},{k:'tags',l:'الوسوم',t:'multi',o:tagOpts('المستخدمين'),adv:1}],
 flt:()=>[fT('name','الاسم'),fT('empno','رقم الموظف'),fT('email','البريد الإلكتروني'),fT('phone','الهاتف'),fS('branches','الفرع',opts('branches'),r=>r.branches||[]),fS('role','الدور',opts('roles')),fS('tags','الوسم',tagOpts('المستخدمين'),r=>r.tags||[]),
  fY('hasBr','لديه فروع',r=>(r.branches||[]).length>0),fY('hasRole','لديه أدوار',r=>!!r.role),fY('hasDash','لديه وصول للوحة التحكم',dashOk),fY('hasApp','لديه وصول للتطبيق',r=>r.app!==false&&!!r.pin),DEL]});
Object.assign(CRUD.roles,{title:'الأدوار',soft:1,sortBy:(a,c)=>(c.owner?1:0)-(a.owner?1:0),tabs:[['الكل',r=>!r.deleted],['محذوف',r=>r.deleted]],delIf:r=>!r.owner&&!S.users.some(u=>u.role===r.id&&!u.deleted),
 cols:[['الاسم',r=>r.name],['الصلاحيات',r=>permCount(r)+' صلاحية'],['المستخدمون',r=>S.users.filter(u=>u.role===r.id&&!u.deleted).length]],
 cards:r=>`<b>${esc(r.name)}</b><small>${r.owner?'مالك الحساب · كل الصلاحيات':permCount(r)+' صلاحية'}</small><small class="muted">${S.users.filter(u=>u.role===r.id&&!u.deleted).length} مستخدم</small>`,
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم الدور مثل مدير أو كاشير'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},permField],flt:()=>[fT('name','الاسم'),DEL]});

// ---------- branches ----------
const genBr=()=>{const have=new Set(S.branches.map(b=>b.code));let n=S.branches.length+1,c;do{c='B'+String(n++).padStart(2,'0')}while(have.has(c));return c};
Object.assign(CRUD.branches,{page:'branch',delIf:r=>!S.orders.some(o=>o.branch===r.id)&&!S.moves.some(m=>m.branch===r.id),
 cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code||'—'],['مجموعة ضريبية',r=>nameOf('taxgroups',r.taxgroup)||'—'],['تم الإنشاء',r=>r.created||'—']],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم الفرع أو المستودع'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},{k:'code',l:'الرقم المرجعي',req:1,auto:genBr,h:'كود مميز للفرع يظهر في التقارير والفواتير'},
  {k:'taxgroup',l:'مجموعة ضريبية',t:'sel',o:opts('taxgroups'),h:'المجموعة الضريبية الافتراضية لهذا الفرع'},{k:'open',l:'بداية العمل',t:'time',def:'05:00',h:'وقت بداية يوم العمل في الفرع'},{k:'close',l:'نهاية العمل',t:'time',def:'04:00',h:'وقت نهاية يوم العمل، وقد يكون بعد منتصف الليل'},
  {k:'invEnd',l:'نهاية يوم المخزون',t:'time',def:'00:00',h:'الوقت الذي تُحتسب عنده حركات المخزون في اليوم التالي'},{k:'phone',l:'الهاتف',adv:1},{k:'address',l:'العنوان',adv:1},{k:'cr',l:'رقم السجل التجاري',adv:1},
  {k:'tags',l:'الوسوم',t:'multi',o:tagOpts('الفروع'),part:1},{k:'inactivePays',l:'طرق دفع غير نشطة',t:'multi',o:()=>S.paymethods.filter(x=>!x.deleted).map(x=>[x.id,x.name]),part:1}],
 flt:()=>[fT('name','الاسم'),fT('code','الرقم المرجعي'),fS('taxgroup','مجموعة ضريبية',opts('taxgroups')),fS('tags','الوسم',tagOpts('الفروع'),r=>r.tags||[]),UPD]});
PARTS.btags=[['tags'],'إضافة وسوم'];PARTS.bpays=[['inactivePays'],'طرق دفع غير نشطة'];
const tblH=(head,rows,empty)=>rows.length?`<div class="scroll"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c&&c.h!=null?c.h:esc(c??'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<div class="hint">${empty||'لا توجد بيانات لعرضها'}</div>`;
const secH=(t,btn,body)=>`<div class="sec"><div class="sech"><h3>${t}</h3>${btn||''}</div><div class="card">${body}</div></div>`;
function branchPage(id){const b=byId('branches',id);if(!b)return dhead('branches','الفرع غير موجود','','');const P=(p,l)=>`<button class="sm ghost" data-act="part" data-p="${p}" data-k="branches" data-id="${b.id}">${l}</button>`;
 const info=[['الاسم',b.name],['الاسم الثانوي',b.name2||'—'],['الرقم المرجعي',b.code||'—'],['بداية العمل',b.open||'—'],['نهاية العمل',b.close||'—'],['نهاية يوم المخزون',b.invEnd||'00:00'],['مجموعة ضريبية',nameOf('taxgroups',b.taxgroup)||'—'],['الهاتف',b.phone||'—']];
 const users=S.users.filter(u=>!u.deleted&&(!(u.branches||[]).length||u.branches.includes(b.id)));const devs=S.devices.filter(d=>!d.deleted&&d.branch===b.id);
 const disc=S.promos.filter(p=>!p.deleted&&(!(p.branches||[]).length||p.branches.includes(b.id)));const chg=S.charges.filter(c=>!c.deleted&&(!(c.branches||[]).length||c.branches.includes(b.id)));
 const off=(b.inactivePays||[]).map(x=>byId('paymethods',x)).filter(Boolean);const tags=(b.tags||[]).map(t=>nameOf('tags',t)).filter(Boolean);
 const chips=a=>({h:a.map(x=>`<span class="chip0">${esc(x)}</span>`).join(' ')});
 return dhead('branches',esc(b.name),'',`<button class="ghost" data-act="bcopy" data-id="${b.id}">نسخ الإعدادات</button><button data-act="edit" data-k="branches" data-id="${b.id}">تعديل الفرع</button>`)+infoGrid(info)
  +secH('الوسوم',P('btags','إضافة وسوم'),tags.length?`<div class="chips0">${tags.map(t=>`<span class="chip0">${esc(t)}</span>`).join('')}</div>`:'<div class="hint">لا يوجد بيانات لعرضها</div>')
  +secH('المستخدمين','',tblH(['الاسم','البريد الإلكتروني','رقم الموظف','الهاتف'],users.map(u=>[u.name,u.email||'—',u.empno||'—',u.phone?{h:`<span dir="ltr">${esc((u.cc||'')+' '+u.phone)}</span>`}:'—'])))
  +secH('الأجهزة المعينة','',tblH(['الاسم','الرقم المرجعي','النوع','الحالة'],devs.map(d=>[d.name,d.code,d.type,d.used?'مستخدم':'غير مستخدم'])))
  +secH('الخصومات المعينة','',tblH(['الاسم','القيمة','تطبيق على'],disc.map(p=>[p.name,discVal(p),chips((p.otypes||[]).length?p.otypes:OTYPES)])))
  +secH('الرسوم المعينة','',tblH(['الاسم','القيمة','تطبيق على'],chg.map(c=>[c.name,c.type==='percent'?pct(c.value):money(c.value),chips((c.on||[]).length?c.on:OTYPES)])))
  +secH('طرق دفع غير نشطة',P('bpays','تعديل'),tblH(['الاسم','النوع'],off.map(p=>[p.name,p.type])))}
function copyBranchDlg(id){const b=byId('branches',id);const others=S.branches.filter(x=>x.id!==id&&!x.deleted);form=null;
 $('#dlg').innerHTML=`<form id="bcfrm"><h2>نسخ إعدادات ${esc(b.name)}</h2><fieldset><legend>إلى الفروع</legend><div class="multi">${others.map(o=>`<label class="chk"><input type="checkbox" name="bc-to" value="${o.id}"> ${esc(o.name)}</label>`).join('')||'<span class="muted">لا توجد فروع أخرى</span>'}</div></fieldset>
 <fieldset><legend>الإعدادات المنسوخة</legend><div class="multi">${[['hours','أوقات العمل ونهاية يوم المخزون'],['taxgroup','المجموعة الضريبية'],['tags','الوسوم'],['inactivePays','طرق الدفع غير النشطة']].map(([v,l])=>`<label class="chk"><input type="checkbox" name="bc-what" value="${v}" checked> ${l}</label>`).join('')}</div></fieldset>
 <div class="btns"><button type="submit"${others.length?'':' disabled'}>نسخ</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;dlgSize('md');$('#dlg').showModal();
 $('#bcfrm').onsubmit=e=>{e.preventDefault();const to=[...document.querySelectorAll('[name=bc-to]:checked')].map(x=>x.value);const what=[...document.querySelectorAll('[name=bc-what]:checked')].map(x=>x.value);if(!to.length){toast('اختر فرعًا واحدًا على الأقل',1);return}
  for(const t of to){const x=byId('branches',t);if(what.includes('hours'))Object.assign(x,{open:b.open,close:b.close,invEnd:b.invEnd});if(what.includes('taxgroup'))x.taxgroup=b.taxgroup;if(what.includes('tags'))x.tags=[...(b.tags||[])];if(what.includes('inactivePays'))x.inactivePays=[...(b.inactivePays||[])];x.updated=localStamp()}
  persist('branches');$('#dlg').close();toast('تم نسخ الإعدادات إلى '+to.length+' فرع');render()}}

// ---------- devices, payment methods, charges, preparation paths, discounts ----------
const DTYPES=['الكاشير','شاشة المطبخ','إشعار الطلبات','عارض الطلبات','كاشير فرعي'];
CRUD.devices={title:'الأجهزة',one:'الجهاز',add:'جهاز جديد',soft:1,tabs:[['الكل',r=>!r.deleted],...DTYPES.map(t=>[t,r=>!r.deleted&&r.type===t]),['محذوف',r=>r.deleted]],
 cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code],['الحالة',r=>r.used?'مستخدم':'غير مستخدم',r=>r.used?'tag ok':'tag'],['حالة تفعيل Zatca',r=>r.zatca?'مفعل':'غير مفعل',r=>r.zatca?'tag ok':'tag'],['النوع',r=>r.type],['الفرع',r=>nameOf('branches',r.branch)||'—']],
 fields:[{k:'type',l:'النوع',t:'sel',req:1,o:()=>DTYPES.map(x=>[x,x]),h:'نوع الجهاز: كاشير أو شاشة مطبخ أو عارض طلبات'},{k:'name',l:'الاسم',req:1,h:'اسم يميز الجهاز مثل كاشير 1'},{k:'code',l:'الرقم المرجعي',req:1,auto:()=>genCode('devices','D'),h:'كود مميز للجهاز'},
  {k:'branch',l:'الفرع',t:'sel',o:opts('branches'),h:'الفرع الذي يعمل فيه الجهاز'},{k:'station',l:'مسار التحضير',t:'sel',o:opts('stations'),adv:1,h:'لشاشات المطبخ: المسار الذي تعرض طلباته'},{k:'used',l:'قيد الاستخدام',t:'chk',adv:1},{k:'zatca',l:'مفعل لدى هيئة الزكاة',t:'chk',adv:1},{k:'notes',l:'ملاحظات',t:'area',adv:1}],
 flt:()=>[fT('name','الاسم'),fT('code','الرقم المرجعي'),fS('type','النوع',()=>DTYPES.map(x=>[x,x])),fS('branch','الفرع',opts('branches')),fY('used','مستخدم'),fY('zatca','مفعل لدى الهيئة'),DEL,UPD]};
const PMT=['نقد','بطاقة','حساب آجل','أخرى'];
CRUD.paymethods={title:'طرق الدفع',one:'طريقة الدفع',add:'إضافة طريقة دفع',soft:1,tabs:[['الكل',r=>!r.deleted],['نشط',r=>!r.deleted&&r.active!==false],['غير نشط',r=>!r.deleted&&r.active===false],['محذوف',r=>r.deleted]],
 btns:()=>`<button class="ghost" data-act="pmsort">ترتيب طرق الدفع</button>`,
 cards:r=>`<b>${esc(r.name)}${r.name2?' - '+esc(r.name2):''}</b><span class="cm"><small>${esc(r.type||'')}</small><i class="${r.active===false?'tag bad':'tag ok'}">${r.active===false?'غير نشط':'نشط'}</i></span>`,
 cols:[['الاسم',r=>r.name],['النوع',r=>r.type],['كود',r=>r.code||''],['الحالة',r=>r.active===false?'غير نشط':'نشط']],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم طريقة الدفع كما يظهر للكاشير'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},{k:'type',l:'النوع',t:'sel',req:1,o:()=>PMT.map(x=>[x,x]),h:'النقد يُحسب منه الباقي، والحساب الآجل يُسجل على رصيد العميل'},
  {k:'code',l:'كود',h:'كود مميز لطريقة الدفع'},{k:'drawer',l:'فتح درج النقود تلقائياً',t:'chk'},{k:'active',l:'نشط',t:'chk',def:true,adv:1}],
 init:n=>{n.sort=S.paymethods.length},sortBy:(a,c)=>(a.sort??999)-(c.sort??999),flt:()=>[fT('name','الاسم'),fS('type','النوع',()=>PMT.map(x=>[x,x])),fT('code','كود'),DEL]};
CRUD.charges={title:'الرسوم',one:'الرسوم',add:'إنشاء رسوم',soft:1,tabs:[['عام',r=>!r.deleted],['محذوف',r=>r.deleted]],
 cols:[['الاسم',r=>r.name],['النوع',r=>r.type==='percent'?'نسبة':'ثابت'],['القيمة',r=>r.type==='percent'?pct(r.value):money(r.value)],['يطبق على',r=>(r.on||[]).length?r.on.join('، '):'كل أنواع الطلب'],['الحالة',r=>r.active===false?'غير نشط':'نشط',r=>r.active===false?'tag':'tag ok']],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم الرسوم مثل رسوم الخدمة'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},{k:'type',l:'النوع',t:'sel',req:1,def:'fixed',o:()=>[['fixed','ثابت'],['percent','نسبة']]},{k:'value',l:'القيمة',t:'num',req:1,h:'مبلغ ثابت أو نسبة من الطلب بعد الخصم'},
  {k:'on',l:'أنواع الطلب (اتركها فارغة لكل الأنواع)',t:'multi',o:OTO},{k:'auto',l:'تطبيق تلقائي على الطلبات',t:'chk',def:true,h:'تُضاف تلقائيًا إلى كل طلب مطابق في شاشة الكاشير'},{k:'branches',l:'الفروع (اتركها فارغة لكل الفروع)',t:'multi',o:opts('branches'),adv:1},{k:'active',l:'نشط',t:'chk',def:true,adv:1}],
 flt:()=>[fT('name','الاسم'),fS('type','النوع',()=>[['fixed','ثابت'],['percent','نسبة']]),fS('on','نوع الطلب',OTO,r=>r.on||[]),DEL]};
Object.assign(CRUD.stations,{title:'مسارات التحضير',one:'مسار التحضير',add:'إنشاء مسار تحضير',tabs:[['الكل',r=>1],['نشط',r=>r.active!==false]],
 cols:[['الاسم',r=>r.name],['التصنيفات',r=>(r.cats||[]).map(c=>nameOf('categories',c)).join('، ')||'—'],['تم الإنشاء',r=>r.created||'—']],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم مسار التحضير مثل المطبخ الساخن أو البار'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},{k:'cats',l:'تصنيفات المنتجات التي تُرسل لهذا المسار',t:'multi',o:opts('categories'),adv:1},{k:'active',l:'نشط',t:'chk',def:true,adv:1}],
 flt:()=>[fT('name','الاسم'),fS('cats','التصنيف',opts('categories'),r=>r.cats||[])]});
const discVal=p=>p.type==='percent'?pct(p.value):money(p.value);
Object.assign(CRUD.promos,{title:'الخصومات',one:'الخصم',add:'إنشاء خصم',soft:1,tabs:[['عام',r=>!r.deleted],['محذوف',r=>r.deleted]],
 cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code||'—'],['يطبق على',r=>r.on||'الطلب'],['الخصم',discVal],['استخدامات',r=>S.orders.filter(o=>o.promo===r.id).length]],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم الخصم كما سيظهر للكاشير وفي التقارير'},{k:'on',l:'يطبق على',t:'sel',req:1,def:'الطلب',o:()=>['الطلب','المنتج','الطلب و المنتج'].map(x=>[x,x]),h:'على إجمالي الطلب أو على منتجات محددة'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},
  {k:'type',l:'نوع الخصم',t:'sel',req:1,def:'fixed',o:()=>[['fixed','ثابت'],['percent','نسبة']]},{k:'value',l:'مبلغ الخصم',t:'num',req:1,h:'المبلغ أو النسبة المئوية للخصم'},{k:'code',l:'الرقم المرجعي',h:'كود مميز للخصم'},{k:'taxable',l:'خاضع للضريبة',t:'chk',def:true,h:'عند التفعيل تُحتسب الضريبة على المبلغ بعد الخصم'},
  {k:'products',l:'المنتجات (للخصم على المنتج)',t:'multi',o:opts('products'),adv:1},{k:'otypes',l:'أنواع الطلب (اتركها فارغة لكل الأنواع)',t:'multi',o:OTO,adv:1},{k:'branches',l:'الفروع (اتركها فارغة لكل الفروع)',t:'multi',o:opts('branches'),adv:1},
  {k:'from',l:'من تاريخ',t:'date',adv:1},{k:'to',l:'إلى تاريخ',t:'date',adv:1},{k:'active',l:'نشط',t:'chk',def:true,adv:1}],
 flt:()=>[fT('name','الاسم'),fT('code','الرقم المرجعي'),fS('on','يطبق على',()=>['الطلب','المنتج','الطلب و المنتج'].map(x=>[x,x]),r=>r.on||'الطلب'),fS('type','نوع الخصم',()=>[['fixed','ثابت'],['percent','نسبة']]),fY('taxable','خاضع للضريبة'),fS('branches','الفرع',opts('branches'),r=>r.branches||[]),DEL]});
CRUD.tags.fields.find(f=>f.k==='kind').o=()=>TKINDS.map(([k])=>[k,k]);
CRUD.reasons.fields.find(f=>f.k==='kind').o=()=>RKINDS.map(([k])=>[k,k]);

// ---------- nav like the console: الإدارة + التسويق, the rest under "المزيد" ----------
NAV.splice(NAV.findIndex(g=>g[0]==='الإدارة والتسويق'),1,
 ['الإدارة',[['users','المستخدمون'],['roles','الأدوار'],['branches','الفروع'],['devices','الأجهزة'],['manage','المزيد'],['taxes','الضرائب والمجموعات',1],['taxgroups','المجموعات الضريبية',1],['paymethods','طرق الدفع',1],['charges','الرسوم',1],['tags','الوسوم',1],['reasons','الأسباب',1],['stations','مسارات التحضير',1],['zones','مناطق التوصيل',1],['settings','الإعدادات',1]]],
 ['التسويق',[['promos','الخصومات']]]);
IC['الإدارة']=IC['الإدارة والتسويق'];IC['التسويق']='<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01"/>';
const MORE=[['taxes','الضرائب والمجموعات'],['paymethods','طرق الدفع'],['charges','الرسوم'],['tags','الوسوم'],['reasons','الأسباب'],['stations','مسارات التحضير'],['zones','مناطق التوصيل'],['settings','الإعدادات']];
VIEWS.manage=()=>`<div class="head"><h1>إدارة</h1></div><div class="tiles2">${MORE.filter(([k])=>canPage(k)).map(([k,l])=>`<a class="tile2" href="#${k}"><span>${l}</span>${svg('<path d="m15 18-6-6 6-6"/>')}</a>`).join('')}</div>`;
const back='';
// sectioned pages (taxes & groups, tags, reasons) like the console's card sections
const addBtn=(k,l,preset)=>`<button class="sm ghost" data-act="newp" data-k="${k}" data-p="${esc(JSON.stringify(preset||{}))}">${l}</button>`;
const rowList=(rs,empty)=>rs.length?`<div class="rlist">${rs.map(([k,r,side])=>`<div role="button" tabindex="0" class="rl" data-act="edit" data-k="${k}" data-id="${r.id}"><span>${esc(r.name)}</span>${side?`<small>${side}</small>`:''}</div>`).join('')}</div>`:`<div class="hint">${empty}</div>`;
VIEWS.taxes=()=>{const tx=S.taxes.filter(t=>!t.deleted),gs=S.taxgroups.filter(g=>!g.deleted);return back+`<div class="head"><h1>الضرائب والمجموعات</h1></div>`
 +`<div class="sec"><div class="sech"><h3>الضرائب</h3><button data-act="new" data-k="taxes">إنشاء ضريبة</button></div><div class="cards">${tx.map(t=>`<div role="button" tabindex="0" class="ccard" data-act="edit" data-k="taxes" data-id="${t.id}"><b>${esc(t.name)}</b><small>${pct(t.rate)}</small></div>`).join('')||'<div class="hint">أنشئ الضرائب التي تُطبق على منتجاتك مثل ضريبة القيمة المضافة.</div>'}</div></div>`
 +`<div class="sec"><div class="sech"><h3>مجموعات ضريبية</h3><button data-act="new" data-k="taxgroups">إنشاء مجموعة ضريبية</button></div><div class="cards">${gs.map(g=>`<div role="button" tabindex="0" class="ccard" data-act="edit" data-k="taxgroups" data-id="${g.id}"><b>${esc(g.name)}</b><span class="chips0">${(g.taxes||[]).map(t=>`<span class="chip0">${esc(nameOf('taxes',t))}</span>`).join('')}</span><small class="muted">${pct(taxRate(g.id))}</small></div>`).join('')||'<div class="hint">اجمع عدة ضرائب في مجموعة واحدة لتعيينها للمنتجات والفروع.</div>'}</div></div>`};
const TKINDS=[['العملاء','وسوم العملاء',()=>S.customers],['الفروع','وسوم الفروع',()=>S.branches],['مواد المخزون','وسوم مواد المخزون',()=>S.items],['المستخدمين','وسوم المستخدمين',()=>S.users],['الطلبات','وسوم الطلبات',()=>S.orders]];
VIEWS.tags=()=>back+`<div class="head"><h1>الوسوم</h1></div>`+TKINDS.map(([k,l,src])=>`<div class="sec"><div class="sech"><h3>${l}</h3>${addBtn('tags','إنشاء وسم',{kind:k})}</div><div class="card">${rowList(S.tags.filter(t=>t.kind===k&&!t.deleted).map(t=>['tags',t,`العناصر (${src().filter(x=>(x.tags||[]).includes(t.id)).length})`]),'أنشئ وسوم لتصنيف '+k.replace('وسوم ','')+' وتصفيتها بسهولة في القوائم والتقارير.')}</div></div>`).join('');
const RKINDS=[['إرجاع','أسباب الإلغاء والإرجاع'],['تعديل الكمية','أسباب تعديل الكمية'],['الصندوق','أسباب عمليات الصندوق'],['هدر','أسباب الهدر'],['جرد','أسباب الجرد']];
VIEWS.reasons=()=>back+`<div class="head"><h1>الأسباب</h1></div>`+RKINDS.map(([k,l])=>`<div class="sec"><div class="sech"><h3>${l}</h3>${addBtn('reasons','إنشاء سبب',{kind:k})}</div><div class="card">${rowList(S.reasons.filter(r=>r.kind===k&&!r.deleted).map(r=>['reasons',r,'']),'لا توجد أسباب بعد.')}</div></div>`).join('');

// ---------- settings with tabs ----------
const logoField={k:'logo',l:'إضافة شعار',t:'custom',html:(v,id)=>`<div class="logo fld full" id="${id}" data-v="${esc(v||'')}"><span class="fl">إضافة شعار</span><label class="lbox">${v?`<img src="${esc(v)}" alt="الشعار">`:svg('<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>')}<input type="file" accept="image/*" data-logo="${id}" hidden></label>${v?`<button type="button" class="link dl" data-act="logorm" data-f="${id}">إزالة الشعار</button>`:''}</div>`,read:id=>$('#'+id).dataset.v||''};
const CFG={inv:['الفاتورة','إعدادات الفاتورة',[logoField,{k:'head',l:'أعلى الفاتورة',t:'area',h:'نص يُطبع أعلى الفاتورة'},{k:'foot',l:'أسفل الفاتورة',t:'area',h:'نص يُطبع أسفل الفاتورة مثل سياسة الاسترجاع'},{k:'title',l:'عنوان الفاتورة',def:'فاتورة ضريبية مبسطة'},
  {k:'showNum',l:'عرض رقم الطلب',t:'chk',def:true},{k:'showCheck',l:'عرض الرقم المرجعي للطلب',t:'chk',def:true},{k:'showSub',l:'عرض المجموع الفرعي',t:'chk',def:true},{k:'showCloser',l:'عرض اسم المستخدم الخاص بالمغلق.',t:'chk'},{k:'showCreator',l:'عرض اسم المستخدم الخاص بالمنشئ.',t:'chk',def:true},
  {k:'hideFree',l:'اخفاء الاضافات المجانية',t:'chk'},{k:'custPhone',l:'طباعة رقم هاتف العميل في طلبات الاستلام',t:'chk'}]],
 pos:['تطبيق الكاشير','إعدادات تطبيق الكاشير',[{k:'presets',l:'مبالغ الدفع المحددة مسبقاً',def:'50,100',h:'أزرار سريعة عند الدفع النقدي، افصل بين المبالغ بفاصلة'},{k:'retMode',l:'فترة الإرجاع',t:'sel',def:'open',o:()=>[['limited','فترة إرجاع محدودة (دقائق)'],['none','الإرجاع غير مسموح'],['open','فترة إرجاع غير محدودة']]},{k:'retMin',l:'فترة الإرجاع المحدودة (دقائق)',t:'num',def:60},
  {k:'discCust',l:'الخصومات و الكوبونات تتطلب معلومات العميل',t:'chk'},{k:'cancelCust',l:'الإلغاء يتطلب معلومات العميل',t:'chk'},{k:'tableReq',l:'اختيار الطاولة و عدد الزوار إلزامي للطلبات المحلية',t:'chk'},{k:'askReason',l:'السؤال دائماً عن سبب الإلغاء',t:'chk'},
  {k:'noOOS',l:'منع بيع المنتجات الغير متوفرة في المخزون',t:'chk'},{k:'reqCust',l:'يتوجب ادخال معلومات العميل قبل اغلاق الطلب',t:'chk'}]],
 stock:['عمليات المخزون','عمليات المخزون',[{k:'noNeg',l:'تقييد عمليات المخزون إلى الكميات المتاحة (منع الرصيد السالب)',t:'chk',h:'يمنع التحويل والهدر والإنتاج وتعديل الكمية إذا كانت الكمية أكبر من الرصيد المتاح'}]]};
const cfgF=t=>CFG[t][2].map(f=>({...f,k:'cfg_'+f.k,_k:f.k}));
const settingsBase=settingsView;
VIEWS.settings=()=>{const tabs=[...Object.entries(CFG).map(([k,v])=>[k,v[0]]),['data','المظهر والبيانات']];const t=ui.stab&&tabs.some(x=>x[0]===ui.stab)?ui.stab:'inv';
 const tb=`<div class="tabs ul">${tabs.map(([k,l])=>`<button data-act="stab" data-v="${k}" class="${k===t?'on':''}">${l}</button>`).join('')}</div>`;
 if(t==='data')return back+`<div class="head"><h1>الإعدادات</h1></div>`+tb+settingsBase().replace(/^<div class="head">.*?<\/div>/,'');
 const C=cfg(t);const fs=cfgF(t);
 return back+`<div class="head"><h1>الإعدادات</h1></div>`+tb+`<h3 class="sth">${CFG[t][1]}</h3><div class="card cfg"><div class="grid">${fs.map(f=>fieldHtml(f,C[f._k]!==undefined?C[f._k]:f.def)).join('')}</div><div class="btns"><button data-act="cfgsave" data-v="${t}">حفظ التغييرات</button></div></div>`};
function saveCfg(t){need('act.data');const v={};for(const f of cfgF(t)){const id='f-'+f.k,e=$('#'+id);v[f._k]=f.t==='chk'?e.checked:f.t==='custom'?f.read(id):f.t==='num'?(e.value===''?'':+e.value):e.value.trim()}
 S.meta.cfg={...(S.meta.cfg||{}),[t]:v};persist('meta');toast('تم حفظ التغييرات');render()}
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.logo)return;const f=t.files[0];if(!f)return;if(f.size>200*1024){toast('حجم الشعار كبير، الحد 200 كيلوبايت',1);return}
 const rd=new FileReader();rd.onload=()=>{const box=$('#'+t.dataset.logo);box.dataset.v=rd.result;const l=box.querySelector('.lbox');l.querySelector('svg,img')?.remove();l.insertAdjacentHTML('afterbegin',`<img src="${rd.result}" alt="الشعار">`)};rd.readAsDataURL(f)});

// ---------- payment-method ordering ----------
function pmSortDlg(){ui.pmord=ui.pmord||S.paymethods.filter(x=>!x.deleted).sort((a,c)=>(a.sort??999)-(c.sort??999)).map(x=>x.id);form=null;
 $('#dlg').innerHTML=`<div><h2>ترتيب طرق الدفع</h2><div class="pmsort">${ui.pmord.map((id,i)=>`<div class="pmi"><span>${esc(nameOf('paymethods',id))}</span><span><button class="sm ghost" data-act="pmmv" data-i="${i}" data-d="-1"${i?'':' disabled'} aria-label="تقديم">▲</button><button class="sm ghost" data-act="pmmv" data-i="${i}" data-d="1"${i<ui.pmord.length-1?'':' disabled'} aria-label="تأخير">▼</button></span></div>`).join('')||'<div class="hint">لا توجد طرق دفع</div>'}</div>
 <div class="btns"><button data-act="pmsave">حفظ</button><button type="button" class="ghost" data-act="pmclose">إغلاق</button></div></div>`;dlgSize('lg');if(!$('#dlg').open)$('#dlg').showModal()}

// ---------- guards from settings (transactional: on refusal nothing is changed) ----------
let GUARD_OFF=0;
const _move=move;
move=function(branch,item,qty,type,ref,date){if(!GUARD_OFF&&qty<0&&!['count','opening'].includes(type)){const sale=type==='sale';if(sale?cfg('pos').noOOS:cfg('stock').noNeg){const have=stock(item,branch);if(have+qty<-1e-9){const it=byId('items',item);
 throw new Error((sale?'لا يمكن بيع منتج غير متوفر في المخزون: ':'الكمية غير متوفرة في المخزون: ')+(it?it.name:'')+' · المتوفر '+num(have)+' '+((it&&it.unit)||''))}}}return _move(branch,item,qty,type,ref,date)};
const txn=fn=>function(...a){if(GUARD_OFF||!(cfg('pos').noOOS||cfg('stock').noNeg))return fn.apply(this,a);const snap=JSON.stringify(S);try{return fn.apply(this,a)}catch(e){S=JSON.parse(snap);throw e}};
sendTransfer=txn(sendTransfer);acceptTransfer=txn(acceptTransfer);produce=txn(produce);recordWaste=txn(recordWaste);closeQty=txn(closeQty);closePurchasing=txn(closePurchasing);
const _place=txn(placeOrder);
placeOrder=function(d){if(!GUARD_OFF){const P=cfg('pos');if(P.reqCust&&!d.customer)throw new Error('يتوجب إدخال معلومات العميل قبل إغلاق الطلب');if(P.discCust&&(d.promo||d.discAmt)&&!d.customer)throw new Error('الخصومات تتطلب معلومات العميل');
 if(P.tableReq&&(d.type||'محلي')==='محلي'&&!d.table)throw new Error('اختيار الطاولة وعدد الزوار إلزامي للطلبات المحلية')}return _place(d)};
const _ret=returnOrder;
returnOrder=function(id,restock,reason){if(!GUARD_OFF){const P=cfg('pos');const o=byId('orders',id);if(o){if(P.retMode==='none')throw new Error('الإرجاع غير مسموح حسب إعدادات تطبيق الكاشير');
 if(P.retMode==='limited'){const t=new Date(String(o.date).replace(' ','T'));if(!isNaN(t)&&(Date.now()-t)/60000>(+P.retMin||0))throw new Error('انتهت فترة الإرجاع المسموحة ('+(+P.retMin||0)+' دقيقة)')}
 if(P.askReason&&!reason)throw new Error('اختر سبب الإلغاء (أضف الأسباب من الإدارة ← المزيد ← الأسباب)');if(P.cancelCust&&!o.customer)throw new Error('الإلغاء يتطلب معلومات العميل')}}return _ret(id,restock,reason)};
const _seed=seedDemo;seedDemo=function(...a){GUARD_OFF++;try{return _seed(...a)}finally{GUARD_OFF--}};
const _imp=importFoodics;importFoodics=function(...a){GUARD_OFF++;try{return _imp(...a)}finally{GUARD_OFF--}};
// discount scope: branches, order types, dates, products
const _price=priceOrder;
priceOrder=function(d){const pr=d.promo?byId('promos',d.promo):null;if(pr&&!promoOk(pr,d))d={...d,promo:''};const p=_price(d);
 if(pr&&promoOk(pr,d)&&pr.on==='المنتج'&&(pr.products||[]).length&&p.disc){const base=p.lines.filter(l=>pr.products.includes(l.pid)).reduce((a,l)=>a+l.gross,0);const disc=r2(pr.type==='percent'?base*pr.value/100:Math.min(base,+pr.value));const dd=p.disc-disc;
  const ratio=p.sub?(p.sub-disc)/p.sub:0;let tax=0;p.lines.forEach(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);l.tax=r2(l.gross*ratio*taxRate(src&&src.tax,d.type||'محلي')/100);tax+=l.tax});p.disc=disc;p.tax=r2(tax);p.total=r2(p.sub-disc+p.tax+p.fee+(p.chg||0));void dd}
 if(pr&&promoOk(pr,d)&&pr.taxable===false&&p.disc){let tax=0;p.lines.forEach(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);l.tax=r2(l.gross*taxRate(src&&src.tax,d.type||'محلي')/100);tax+=l.tax});p.tax=r2(tax);p.total=r2(p.sub-p.disc+p.tax+p.fee+(p.chg||0))}
 return p};
function promoOk(p,d){if(p.deleted||p.active===false)return false;if((p.branches||[]).length&&d.branch&&!p.branches.includes(d.branch))return false;if((p.otypes||[]).length&&!p.otypes.includes(d.type||'محلي'))return false;
 const day=String(d.date||localStamp()).slice(0,10);if(p.from&&day<p.from)return false;if(p.to&&day>p.to)return false;return true}

// ---------- housekeeping on every render ----------
function ensureMgmt(){if(!S.branches.length)return;const ch=new Set();
 if(!S.paymethods.length){PAYM0.forEach(([n,t],i)=>S.paymethods.push({id:uid(),name:n,type:t,active:true,sort:i,drawer:t==='نقد',created:localStamp()}));ch.add('paymethods')}
 for(const r of S.roles)if(!r.owner&&r.all){r.perms=Object.keys(PGR);r.all=false;ch.add('roles')}
 const o=S.users.find(u=>u.owner);if(o&&o.deleted){o.deleted=false;ch.add('users')}
 if(ch.size)persist(...ch)}
const _render=render;render=function(){ensureMgmt();return _render()};

// ---------- actions ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 try{if(a==='newp'){ui.preset=JSON.parse(b.dataset.p||'{}');editRec(b.dataset.k)}
 else if(a==='bcopy')copyBranchDlg(b.dataset.id);
 else if(a==='stab'){ui.stab=b.dataset.v;render()}
 else if(a==='cfgsave')saveCfg(b.dataset.v);
 else if(a==='logorm'){const x=$('#'+b.dataset.f);x.dataset.v='';const t=Object.keys(CFG).find(k=>k===ui.stab)||'inv';const C=cfg(t);S.meta.cfg={...(S.meta.cfg||{}),[t]:{...C,logo:''}};persist('meta');render()}
 else if(a==='pmsort'){ui.pmord=null;pmSortDlg()}
 else if(a==='pmmv'){const i=+b.dataset.i,j=i+ +b.dataset.d;const o=ui.pmord;[o[i],o[j]]=[o[j],o[i]];pmSortDlg()}
 else if(a==='pmsave'){ui.pmord.forEach((id,i)=>{const p=byId('paymethods',id);if(p)p.sort=i});persist('paymethods');ui.pmord=null;$('#dlg').close();toast('تم حفظ الترتيب');render()}
 else if(a==='pmclose'){ui.pmord=null;$('#dlg').close()}}catch(err){toast(err.message,1)}});

// ---------- delivery apps (aggregators) ----------
const APPS0=['جاهز','هنقرستيشن','تويو','ذا شيفز','كيتا','نينجا'];
const appOf=n=>n&&(S.apps||[]).find(a=>!a.deleted&&(a.name===n||(a.aliases||[]).includes(n)));
const appPay=n=>{const a=appOf(n);return a&&a.active!==false?(byId('paymethods',a.pay)||{}).name||'':''};
function srcOpts(b){const base=[['كاشير','كاشير'],['طلب هاتفي','طلب هاتفي']];const l=(S.apps||[]).filter(a=>!a.deleted&&a.active!==false&&(!(a.branches||[]).length||!b||a.branches.includes(b)));return [...base,...l.map(a=>[a.name,a.name])]}
CRUD.apps={title:'تطبيقات التوصيل',one:'التطبيق',add:'إضافة تطبيق توصيل',soft:1,sortBy:(a,b)=>String(a.code||'').localeCompare(String(b.code||'')),tabs:[['الكل',r=>!r.deleted],['نشط',r=>!r.deleted&&r.active!==false],['غير نشط',r=>!r.deleted&&r.active===false],['محذوف',r=>r.deleted]],
 cards:r=>{const n=S.orders.filter(o=>appOf(o.source)===r&&o.status==='تم');return `<b>${esc(r.name)}${r.name2?' - '+esc(r.name2):''}</b><span class="cm"><small>العمولة ${pct(+r.comm||0)}${+r.fee?' + '+money(r.fee):''}</small><i class="${r.active===false?'tag bad':'tag ok'}">${r.active===false?'غير نشط':'نشط'}</i></span><small class="muted">${n.length} طلب · ${money(n.reduce((a,o)=>a+o.total,0))}</small>`},
 cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code||''],['نسبة العمولة',r=>pct(+r.comm||0)],['طريقة الدفع',r=>nameOf('paymethods',r.pay)||'—'],['الحالة',r=>r.active===false?'غير نشط':'نشط']],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم تطبيق التوصيل كما يظهر في مصدر الطلب والتقارير'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},{k:'code',l:'الرقم المرجعي',auto:()=>genCode('apps','APP-'),h:'كود مميز للتطبيق'},
  {k:'comm',l:'نسبة العمولة (%)',t:'num',def:0,h:'نسبة العمولة التي يخصمها التطبيق من قيمة الطلب شاملة الضريبة'},{k:'fee',l:'رسوم ثابتة لكل طلب',t:'num',def:0,h:'مبلغ يخصمه التطبيق عن كل طلب إضافة للعمولة'},
  {k:'pay',l:'طريقة الدفع',t:'sel',req:1,o:()=>S.paymethods.filter(x=>!x.deleted).map(x=>[x.id,x.name]),h:'تُختار تلقائيًا عند دفع طلبات هذا التطبيق في الكاشير'},
  {k:'otype',l:'نوع الطلب',t:'sel',def:'توصيل',o:OTO,h:'نوع الطلب الافتراضي لطلبات هذا التطبيق'},{k:'adj',l:'فرق السعر في التطبيق (%)',t:'num',def:0,adv:1,h:'زيادة أسعار المنتجات بهذه النسبة عند البيع عبر التطبيق، مثلاً 15 لتغطية العمولة'},
  {k:'branches',l:'الفروع (اتركها فارغة لكل الفروع)',t:'multi',o:opts('branches'),adv:1},{k:'store',l:'رقم المتجر في التطبيق',adv:1},{k:'contact',l:'مسؤول الحساب',adv:1},{k:'phone',l:'هاتف الدعم',adv:1},{k:'active',l:'نشط',t:'chk',def:true,adv:1}],
 flt:()=>[fT('name','الاسم'),fT('code','الرقم المرجعي'),fS('pay','طريقة الدفع',()=>S.paymethods.map(x=>[x.id,x.name])),fS('branches','الفرع',opts('branches'),r=>r.branches||[]),fY('active','نشط',r=>r.active!==false),DEL]};
{const g=NAV.find(x=>x[0]==='الإدارة');g[1].splice(g[1].findIndex(x=>x[0]==='manage'),0,['apps','تطبيقات التوصيل']);}
MORE.splice(1,0,['apps','تطبيقات التوصيل']);
PGROUPS.find(g=>g[0]==='صلاحيات الإدارة')[1].push(['a.apps','إدارة تطبيقات التوصيل',['apps']]);PGR['a.apps']=['apps'];
// app price difference (not for imported orders, which carry their real prices)
const _price2=priceOrder;
priceOrder=function(d){const a=!d.noCharges&&appOf(d.source);const adj=a&&a.active!==false?+a.adj||0:0;if(!adj)return _price2(d);const f=1+adj/100;
 return _price2({...d,lines:d.lines.map(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);return{...l,price:r2((l.price!=null?+l.price:src?+src.price:0)*f),mods:(l.mods||[]).map(m=>({...m,price:r2((+m.price||0)*f)}))}})})};
document.addEventListener('change',e=>{if(e.target.id!=='c-source')return;const a=appOf(e.target.value);if(a){cart.type=a.otype||'توصيل';render()}});
function appReport(list,ok){const m={};for(const o of list){const a=appOf(o.source);if(!a)continue;const x=m[a.id]||(m[a.id]={a,n:0,gross:0,net:0,tax:0,ret:0,rn:0});if(o.status==='مرتجع'){x.ret+=o.total;x.rn++;continue}x.n++;x.gross+=o.total;x.net+=o.total-o.tax;x.tax+=o.tax}
 const rows=Object.values(m).map(x=>({...x,comm:r2(x.gross*(+x.a.comm||0)/100+(+x.a.fee||0)*x.n)})).sort((a,b)=>b.gross-a.gross);const S_=(f)=>rows.reduce((s,r)=>s+f(r),0);const all=ok.reduce((s,o)=>s+o.total,0)||1;
 return{kp:[['مبيعات التطبيقات',money(S_(r=>r.gross))],['طلبات التطبيقات',num(S_(r=>r.n))],['العمولات',money(S_(r=>r.comm))],['الصافي بعد العمولة',money(S_(r=>r.gross-r.comm))],['حصة التطبيقات من المبيعات',pct(S_(r=>r.gross)/all*100)]],
  body:table(['التطبيق','عدد الطلبات','المبيعات شاملة الضريبة','صافي المبيعات','الضرائب','متوسط الطلب','نسبة العمولة','العمولة','الصافي بعد العمولة','المرتجعات','عدد المرتجعات'],
   rows.map(r=>[r.a.name,r.n,money(r.gross),money(r.net),money(r.tax),money(r.n?r.gross/r.n:0),pct(+r.a.comm||0),money(r.comm),money(r.gross-r.comm),money(r.ret),r.rn]),
   ['الإجمالي',S_(r=>r.n),money(S_(r=>r.gross)),money(S_(r=>r.net)),money(S_(r=>r.tax)),'','',money(S_(r=>r.comm)),money(S_(r=>r.gross-r.comm)),money(S_(r=>r.ret)),S_(r=>r.rn)])}}
function ensureApps(){if(!S.branches.length||S.apps.length)return;const pm=S.paymethods.find(p=>p.name==='تطبيق التوصيل')||S.paymethods.find(p=>p.type==='أخرى');
 const extra=[...new Set(S.orders.map(o=>o.source).filter(s=>s&&s!=='كاشير'&&s!=='طلب هاتفي'&&!APPS0.includes(s)))];
 [...APPS0,...extra].forEach((n,i)=>S.apps.push({id:uid(),name:n,code:'APP-'+String(i+1).padStart(4,'0'),comm:0,fee:0,pay:pm?pm.id:'',otype:'توصيل',adj:0,branches:[],active:true,created:localStamp()}));persist('apps')}
const _render2=render;render=function(){if(S.branches.length&&S.paymethods.length)ensureApps();return _render2()};
