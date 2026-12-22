// ===== Lotex manage: users, roles, branches, devices, payment methods, charges, discounts, "more" hub, settings tabs =====
const cfg=t=>((S.meta&&S.meta.cfg)||{})[t]||{};
// ---------- grouped permissions ----------
// each permission grants pages and/or actions; older roles that stored page keys keep working
const PGROUPS=[
 ['صلاحيات الطلبات',[['o.read','قراءة الطلبات',['orders','invoices'],'عرض الطلبات والفواتير الإلكترونية'],['o.manage','إدارة الطلبات',['orders','invoices','act.return'],'إرجاع الطلبات وتعديلها'],['o.tags','إدارة وسوم الطلبات',['tags']]]],
 ['صلاحيات العملاء',[['c.read','قراءة العملاء',['customers']],['c.report','قراءة تقرير تحليلات العملاء',['r-biz']],['c.manage','إدارة العملاء',['customers']],['c.credit','إدارة الحساب الآجل للعملاء',['customers']]]],
 ['صلاحيات المخزون',[['i.read','قراءة مواد المخزون',['items','icats','r-inv']],['i.manage','إدارة مواد المخزون',['items','icats','sheets']],['s.read','قراءة الموردين',['suppliers']],['s.manage','إدارة الموردين',['suppliers']],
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
sendTransfer=txn(sendTransfer);acceptTransfer=txn(acceptTransfer);produce=txn(produce);recordWaste=txn(recordWaste);closeWaste=txn(closeWaste);closeQty=txn(closeQty);closePurchasing=txn(closePurchasing);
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
 return _price2({...d,lines:d.lines.map(l=>{const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);return{...l,price:l.ptag?l.price:r2((l.price!=null?+l.price:src?+src.price:0)*f),mods:(l.mods||[]).map(m=>({...m,price:r2((+m.price||0)*f)}))}})})};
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

// ---------- dashboard (الملخص) like the console: عام / الفروع / المطبخ ----------
ui.db=ui.db||{tab:'general',per:'day',date:'',cmp:false,cdate:'',br:'',tag:''};
const PAL=['#123b6d','#f08a24','#5b2fc2','#7cc6e0','#f4d03f','#2e9e6b','#c0392b','#8e8e8e'];
const ymd=d=>localDate(d),pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
function dbRange(per,anchor){const d=pd(anchor);if(per==='day')return[anchor,anchor];if(per==='week'){const w=(d.getDay()+6)%7;const s=new Date(d);s.setDate(d.getDate()-w);const e=new Date(s);e.setDate(s.getDate()+6);return[ymd(s),ymd(e)]}
 const s=new Date(d.getFullYear(),d.getMonth(),1),e=new Date(d.getFullYear(),d.getMonth()+1,0);return[ymd(s),ymd(e)]}
function prevAnchor(per,anchor){const d=pd(anchor);if(per==='day')d.setDate(d.getDate()-1);else if(per==='week')d.setDate(d.getDate()-7);else d.setMonth(d.getMonth()-1,1);return ymd(d)}
function buckets(per,from,to){if(per==='day')return Array.from({length:24},(_,h)=>({k:String(h).padStart(2,'0'),l:(h%12||12)+(h<12?'ص':'م')}));
 const out=[];for(let d=pd(from);ymd(d)<=to;d.setDate(d.getDate()+1))out.push({k:ymd(d),l:ymd(d).slice(5)});return out}
const bkey=(per,o)=>per==='day'?o.date.slice(11,13):o.date.slice(0,10);
function dbBranches(){const D=ui.db;if(D.br)return[D.br];if(D.tag)return S.branches.filter(b=>(b.tags||[]).includes(D.tag)).map(b=>b.id);const ub=userBranches();return BR?[BR]:ub||null}
function dbOrders(from,to){const bs=dbBranches();return S.orders.filter(o=>{const d=o.date.slice(0,10);return d>=from&&d<=to&&(!bs||bs.includes(o.branch))})}
const MET=[['orders','الطلبات',l=>l.length,num,'orders'],['net','صافي المبيعات',l=>kpis(l).net,money,'r-sales'],['payments','صافي المدفوعات',l=>kpis(l).payments,money,'r-pay'],['refund','مبلغ الإرجاع',l=>kpis(l).refund,money,'r-biz'],['disc','مبلغ الخصم',l=>kpis(l).disc,money,'r-sales']];
function lineSvg(series,labels,h=150,opt={}){const W=600,H=h,P=8,B=8;const all=series.flatMap(s=>s.v);const mx=Math.max(1,...all);const n=labels.length;const x=i=>P+(n<2?0:(W-2*P)*i/(n-1));const y=v=>P+(H-B-P)*(1-v/mx);
 const step=n===24?3:n>16?Math.ceil(n/8):1;
 return `<svg class="lch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img"><defs><linearGradient id="lxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9e6a" stop-opacity=".22"/><stop offset="1" stop-color="#2f9e6a" stop-opacity="0"/></linearGradient></defs>${series.map(s=>(s.dash?'':`<polygon fill="url(#lxg)" stroke="none" points="${x(0).toFixed(1)},${y(0).toFixed(1)} ${s.v.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')} ${x(s.v.length-1).toFixed(1)},${y(0).toFixed(1)}"/>`)+`<polyline fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="${s.c}" stroke-width="${s.dash?1.4:1.8}"${s.dash?' stroke-dasharray="4 3"':''} points="${s.v.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')}"/>${s.v.map((v,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.2" fill="${s.c}"><title>${esc(labels[i])}: ${esc(String(s.f?s.f(v):v))}</title></circle>`).join('')}`).join('')}
 </svg>${opt.noAxis?'':`<div class="lax">${labels.map((l,i)=>i%step?'':`<span style="left:${(n<2?0:i/(n-1)*100).toFixed(2)}%">${esc(l)}</span>`).join('')}</div>`}`}
function barSvg(vals,labels){const W=900,H=230,P=28,B=26;const mx=Math.max(1,...vals);const n=labels.length;const bw=(W-2*P)/n;const y=v=>P+(H-B-P)*(1-v/mx);
 const ticks=5;return `<svg class="bch" viewBox="0 0 ${W} ${H}" role="img">${Array.from({length:ticks+1},(_,i)=>{const v=mx*i/ticks;return `<line x1="${P}" x2="${W-P/2}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${P-4}" y="${y(v)+3}" font-size="9" fill="#999" text-anchor="end">${Math.round(v)}</text>`}).join('')}
 ${vals.map((v,i)=>{const bx=P+i*bw+bw*.18,w=bw*.64;return `${v?`<rect x="${bx.toFixed(1)}" y="${y(v).toFixed(1)}" width="${w.toFixed(1)}" height="${(H-B-y(v)).toFixed(1)}" fill="var(--g)"><title>${esc(labels[i])}: ${money(v)}</title></rect><text x="${(bx+w/2).toFixed(1)}" y="${(y(v)-4).toFixed(1)}" font-size="9" text-anchor="middle" fill="#555">${r2(v)}</text>`:''}<text x="${(bx+w/2).toFixed(1)}" y="${H-8}" font-size="9" text-anchor="middle" fill="#888">${esc(labels[i])}</text>`}).join('')}</svg>`}
function pieSvg(rows){const tot=rows.reduce((a,r)=>a+r[1],0);if(!tot)return '<div class="hint">لا توجد بيانات لعرضها</div>';let a0=-Math.PI/2;const R=60,C=64;
 const segs=rows.map(([l,v],i)=>{const a1=a0+2*Math.PI*v/tot;const large=a1-a0>Math.PI?1:0;const p=v/tot>=.9999?`<circle cx="${C}" cy="${C}" r="${R}" fill="${PAL[i%PAL.length]}"/>`:`<path d="M${C},${C} L${C+R*Math.cos(a0)},${C+R*Math.sin(a0)} A${R},${R} 0 ${large} 1 ${C+R*Math.cos(a1)},${C+R*Math.sin(a1)} Z" fill="${PAL[i%PAL.length]}" stroke="#fff" stroke-width="1"><title>${esc(l)}: ${money(v)}</title></path>`;a0=a1;return p}).join('');
 return `<div class="pie"><svg viewBox="0 0 128 128" width="128" height="128" role="img">${segs}</svg><ul>${rows.map(([l,v],i)=>`<li><i style="background:${PAL[i%PAL.length]}"></i><span>${esc(l)}</span><b>${pct(v/tot*100)}</b></li>`).join('')}</ul></div>`}
const top=(m,n=5)=>{const e=Object.entries(m).sort((a,b)=>b[1]-a[1]);return e.length>n?[...e.slice(0,n),['أخرى',e.slice(n).reduce((a,x)=>a+x[1],0)]]:e};
const repLink=(k,by,extra='')=>`<a class="rlink" href="#${k}/${(String(extra).match(/data-tab="(\d+)"/)||[0,0])[1]}" data-act="dbrep" data-k="${k}" data-by="${by||''}"${extra}>عرض التقرير</a>`;
function dbGeneral(){const D=ui.db;const anchor=D.date||localDate();const[f,t]=dbRange(D.per,anchor);const ca=D.cdate||prevAnchor(D.per,anchor);const[cf,ct]=dbRange(D.per,ca);
 const cur=dbOrders(f,t),prv=D.cmp?dbOrders(cf,ct):null;const bk=buckets(D.per,f,t),cbk=D.cmp?buckets(D.per,cf,ct):null;
 const byB=(list,bks)=>{const m={};list.forEach(o=>{(m[bkey(D.per,o)]=m[bkey(D.per,o)]||[]).push(o)});return bks.map(b=>m[b.k]||[])};
 const cb=byB(cur,bk),pb=D.cmp?byB(prv,cbk):null;const lbl=bk.map(b=>b.l);const rl=t===f?f:f+' - '+t,crl=ct===cf?cf:cf+' - '+ct;
 const card=([k,l,fn,fmt,rep])=>{const v=fn(cur);const pv=D.cmp?fn(prv):null;const d=D.cmp&&pv?(v-pv)/Math.abs(pv)*100:null;
  const ser=[{v:cb.map(fn),c:'var(--g)',f:fmt}];if(D.cmp)ser.unshift({v:pb.map(fn).concat(Array(Math.max(0,cb.length-pb.length)).fill(0)).slice(0,cb.length),c:'#7aa6d8',dash:1,f:fmt});
  return `<div class="card dbc"><div class="dbh"><span>${l}</span>${repLink(rep,'',k==='refund'?' data-tab="1"':'')}</div><div class="dbv">${D.cmp&&d!=null?`<small dir="ltr" class="${d>=0?'up':'down'}">(${d>=0?'+':''}${r2(d)}%)</small> `:''}${fmt(v)}</div>${lineSvg(ser,lbl)}
   ${D.cmp?`<div class="dbl"><span><i class="dsh"></i>${crl}</span><b>${fmt(pv)}</b><span><i></i>${rl}</span><b>${fmt(v)}</b></div>`:''}</div>`};
 const TYP=[['توصيل','طلبات التوصيل'],['محلي','الطلبات المحلية'],['استلام','طلبات الاستلام'],['سيارة','طلبات السيارة']];
 const types=TYP.map(([ty,l],i)=>({v:cb.map(x=>x.filter(o=>(o.type||'محلي')===ty).length),c:PAL[i],f:num,l}));
 const ok=cur.filter(o=>o.status==='تم');const hrs=Array(24).fill(0);ok.forEach(o=>{hrs[+o.date.slice(11,13)]+=o.sub-o.disc});
 const bs=dbBranches();const b0=byId('branches',(bs&&bs[0])||(S.branches[0]||{}).id)||{};const h0=b0.open?+String(b0.open).slice(0,2):0;const ord=Array.from({length:24},(_,i)=>(h0+i)%24);
 const pm={},bm={},prm={};ok.forEach(o=>{o.pay.forEach(p=>pm[p.method]=(pm[p.method]||0)+ +p.amount);bm[nameOf('branches',o.branch)]=(bm[nameOf('branches',o.branch)]||0)+o.sub-o.disc});
 productSales(cur).forEach(r=>prm[r.name]=(prm[r.name]||0)+r.sales);
 const filt=(D.br||D.tag)?1:0;
 return `<div class="dbbar"><div class="dbt"><div class="seg">${[['day','يوم'],['week','الأسبوع'],['month','شهر']].map(([v,l])=>`<button data-act="dbper" data-v="${v}" class="${D.per===v?'on':''}">${l}</button>`).join('')}</div>
  <label class="dbd" title="${rl}"><input type="date" id="db-date" value="${anchor}" aria-label="التاريخ">${D.per==='day'?'':`<span>${rl}</span>`}</label>
  <label class="tgl"><input type="checkbox" id="db-cmp"${D.cmp?' checked':''}> مقارنة</label>${D.cmp?`<label class="dbd"><input type="date" id="db-cdate" value="${ca}" aria-label="تاريخ المقارنة">${D.per==='day'?'':`<span>${crl}</span>`}</label>`:''}</div>
  <button class="ghost ib2" data-act="dbflt" aria-label="تصفية">${svg(FUN)}${filt?' <small class="badge">1</small>':''}</button></div>
  <div class="dbg">${MET.slice(0,3).map(card).join('')}<div></div>${MET.slice(3).map(card).join('')}</div>
  <div class="card dbc wide"><div class="dbh"><span>أنواع الطلب</span>${repLink('r-sales','type')}</div>${lineSvg(types,lbl,170)}<div class="lgd">${types.map(s=>`<span><i style="background:${s.c}"></i>${s.l}</span>`).join('')}</div></div>
  <div class="card dbc wide"><div class="dbh"><span>المبيعات لكل ساعة</span>${repLink('r-sales','hour')}</div>${barSvg(ord.map(h=>hrs[h]),ord.map(h=>(h%12||12)+(h<12?'ص':'م')))}</div>
  <div class="dbg3"><div class="card dbc"><div class="dbh"><span>أعلى المنتجات حسب صافي البيع (ر.س)</span>${repLink('r-sales','product')}</div>${pieSvg(top(prm))}</div>
  <div class="card dbc"><div class="dbh"><span>أعلى المدفوعات (ر.س)</span>${repLink('r-pay','method')}</div>${pieSvg(top(pm))}</div>
  <div class="card dbc"><div class="dbh"><span>أعلى الفروع حسب صافي المبيعات (ر.س)</span>${repLink('r-sales','branch')}</div>${pieSvg(top(bm))}</div></div>`}
function dbBranchesTab(){const bs=dbBranches();const list=S.branches.filter(b=>!b.deleted&&(!bs||bs.includes(b.id)));
 const held=b=>S.held.filter(h=>h.branch===b);const hv=h=>{try{return priceOrder(h).total}catch(e){return 0}};const tables=b=>new Set(held(b).filter(h=>(h.type||'محلي')==='محلي'&&h.table).map(h=>h.table)).size;
 const cashiers=b=>S.devices.filter(d=>!d.deleted&&d.branch===b&&['الكاشير','كاشير فرعي'].includes(d.type));const off=b=>cashiers(b).filter(d=>!d.used).length;
 const last=b=>{const o=S.orders.filter(o=>o.branch===b);return o.length?o[o.length-1].date:'—'};const sum=f=>list.reduce((a,b)=>a+f(b.id),0);
 return `<div class="dbbar"><div></div><button class="ghost ib2" data-act="dbflt" aria-label="تصفية">${svg(FUN)}</button></div><div class="dbg4">${[['عدد الطلبات النشطة',num(sum(b=>held(b).length))],['قيمة الطلبات النشطة',money(sum(b=>held(b).reduce((a,h)=>a+hv(h),0)))],['الطاولات المشغولة',num(sum(tables))],['أجهزة الكاشير الغير متصلة',num(sum(off))]].map(([l,v])=>`<div class="card dbc"><div class="dbh"><span>${l}</span></div><div class="dbv">${v}</div></div>`).join('')}</div>
  <h3 class="sth0">إحصائيات الفروع</h3><div class="card">${tblH(['الفرع','الطلبات النشطة','قيمة الطلبات النشطة','الطاولات المشغولة','أجهزة الكاشير الغير متصلة','آخر مزامنة','آخر طلب'],list.map(b=>[brName(b.id),held(b.id).length,money(held(b.id).reduce((a,h)=>a+hv(h),0)),tables(b.id),off(b.id)+'/'+cashiers(b.id).length,lastSync||'—',last(b.id)]))}</div>
  <p class="muted">الطلبات النشطة هي الطلبات المعلقة في شاشة الكاشير ولم تُدفع بعد.</p>`}
function dbKitchen(){const D=ui.db;const anchor=D.date||localDate();const[f,t]=dbRange(D.per,anchor);const list=dbOrders(f,t).filter(o=>o.kds);
 if(!list.length)return `<div class="card hero"><div><h2>لا توجد طلبات مطبخ في هذه الفترة</h2><p>عند استخدام شاشة المطبخ تظهر هنا مدة التحضير والطلبات المتأخرة لكل فرع ومسار تحضير.</p></div><a class="btn" href="#kds">فتح شاشة المطبخ</a></div>`;
 const done=list.filter(o=>o.kds.ready);const mins=o=>(o.kds.ready-o.kds.t0)/60000;const avg=done.length?done.reduce((a,o)=>a+mins(o),0)/done.length:0;const late=done.filter(o=>mins(o)>=15).length;
 const m={};list.forEach(o=>{const x=m[o.branch]||(m[o.branch]={n:0,d:0,t:0,late:0,open:0});x.n++;if(o.kds.ready){x.d++;x.t+=mins(o);if(mins(o)>=15)x.late++}else if(o.kds.st!=='تم التسليم')x.open++});
 return `<div class="dbg4">${[['طلبات المطبخ',num(list.length)],['متوسط مدة التحضير',num(r2(avg))+' د'],['الطلبات المتأخرة (15 د+)',num(late)],['قيد التحضير الآن',num(list.filter(o=>!o.kds.ready&&o.kds.st!=='تم التسليم').length)]].map(([l,v])=>`<div class="card dbc"><div class="dbh"><span>${l}</span></div><div class="dbv">${v}</div></div>`).join('')}</div>
  <h3 class="sth0">أداء المطبخ حسب الفرع</h3><div class="card">${tblH(['الفرع','الطلبات','تم تجهيزها','متوسط التحضير (د)','المتأخرة','قيد التحضير'],Object.entries(m).map(([b,x])=>[brName(b),x.n,x.d,x.d?r2(x.t/x.d):'—',x.late,x.open]))}</div>`}
VIEWS.dashboard=()=>{const D=ui.db;const tabs=[['general','عام'],['branches','الفروع'],['kitchen','المطبخ']];
 const hr=new Date().getHours();const gr=hr<12?'صباح الخير':hr<17?'نهارك سعيد':'مساء الخير';const dd=new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 return `<div class="head hello"><div><h1>${gr}، ${esc(ME||'')} <span class="wave">👋</span></h1><p class="muted">${dd} · خلّينا نبدأ يوم شغل موفق</p></div></div><div class="tabs ul">${tabs.map(([k,l])=>`<button data-act="dbtab" data-v="${k}" class="${D.tab===k?'on':''}">${l}</button>`).join('')}</div>`
  +(D.tab==='branches'?dbBranchesTab():D.tab==='kitchen'?dbKitchen():dbGeneral())};
let lastSync='';
function dbFilterDlg(){const D=ui.db;form=null;const byTag=ui.dbByTag;
 $('#dlg').innerHTML=`<form id="dbffrm"><h2>تصفية</h2><label class="fld"><span class="fl">الفرع <button type="button" class="link" data-act="dbbytag">${byTag?'تحديد حسب الفروع':'تحديد حسب الوسوم'}</button></span>${byTag?selHtml('dbf-tag',S.tags.filter(t=>t.kind==='الفروع').map(t=>[t.id,t.name]),D.tag,'غير محدد'):selHtml('dbf-br',S.branches.filter(b=>!b.deleted&&(!userBranches()||userBranches().includes(b.id))).map(b=>[b.id,brName(b.id)]),D.br,'غير محدد')}</label>
 <div class="btns"><button type="button" class="link" data-act="dbfclr">مسح الكل</button><button type="submit">تطبيق</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;dlgSize('sm');if(!$('#dlg').open)$('#dlg').showModal();
 $('#dbffrm').onsubmit=e=>{e.preventDefault();if(ui.dbByTag){D.tag=$('#dbf-tag').value;D.br=''}else{D.br=$('#dbf-br').value;D.tag=''}$('#dlg').close();render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,D=ui.db;
 if(a==='dbtab'){D.tab=b.dataset.v;render()}else if(a==='dbper'){D.per=b.dataset.v;D.cdate='';render()}else if(a==='dbflt')dbFilterDlg();else if(a==='dbbytag'){ui.dbByTag=!ui.dbByTag;dbFilterDlg()}else if(a==='dbfclr'){D.br='';D.tag='';$('#dlg').close();render()}
 else if(a==='dbrep'){const k=b.dataset.k;const[f,t]=dbRange(D.per,D.date||localDate());if(k.startsWith('r-')){ui.flt[k]={...(ui.flt[k]||{}),from:f,to:t};if(b.dataset.by)ui.flt[k].by=b.dataset.by;if(D.br)ui.flt[k].branch=D.br;ui.tabs[k]=b.dataset.tab?+b.dataset.tab:0}}});
document.addEventListener('change',e=>{const t=e.target,D=ui.db;if(t.id==='db-date'&&t.value){D.date=t.value;D.cdate='';render()}else if(t.id==='db-cdate'&&t.value){D.cdate=t.value;render()}else if(t.id==='db-cmp'){D.cmp=t.checked;render()}});
const _setSync=setSync;setSync=function(t){if(/محفوظ/.test(t))lastSync=localStamp();return _setSync(t)};

// ---------- cashier screen: polished layout with 3D-style icons ----------
const G3=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6df"/></linearGradient>
<linearGradient id="gBr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a0612f"/><stop offset="1" stop-color="#5a2e12"/></linearGradient>
<linearGradient id="gAm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#d8812a"/></linearGradient>
<linearGradient id="gPk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffc1d6"/><stop offset="1" stop-color="#e5658f"/></linearGradient>
<linearGradient id="gCr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e8"/><stop offset="1" stop-color="#efd9a8"/></linearGradient>
<linearGradient id="gGr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be15d"/><stop offset="1" stop-color="#2e9e4f"/></linearGradient>
<linearGradient id="gBl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#2f7fd8"/></linearGradient>
<linearGradient id="gRd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a7a"/><stop offset="1" stop-color="#d23a2a"/></linearGradient>
<linearGradient id="gSl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3f5f8"/><stop offset="1" stop-color="#9aa6b4"/></linearGradient>
<linearGradient id="gTh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--g)"/><stop offset="1" stop-color="#0d2b25"/></linearGradient>
<radialGradient id="gHi" cx=".35" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>`;
const I3={
 hot:'<ellipse cx="32" cy="52" rx="24" ry="6" fill="url(#gSl)"/><path d="M14 24h32v14a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill="url(#gW)"/><path d="M46 28h4a7 7 0 0 1 0 14h-4" fill="none" stroke="url(#gSl)" stroke-width="4"/><ellipse cx="30" cy="24" rx="16" ry="4.5" fill="url(#gBr)"/><path d="M24 16c-3-4 3-6 0-10M32 16c-3-4 3-6 0-10M40 16c-3-4 3-6 0-10" fill="none" stroke="#c9d1db" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="22" cy="34" rx="4" ry="8" fill="url(#gHi)"/>',
 cold:'<path d="M18 18h28l-4 38a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill="url(#gAm)"/><path d="M18 18h28l-1 10H19z" fill="#fff" opacity=".35"/><path d="M15 14h34a2 2 0 0 1 0 6H15a2 2 0 0 1 0-6z" fill="url(#gSl)"/><path d="M36 14l6-12" stroke="url(#gRd)" stroke-width="4" stroke-linecap="round"/><rect x="24" y="30" width="7" height="7" rx="1.5" fill="#fff" opacity=".55"/><rect x="33" y="38" width="6" height="6" rx="1.5" fill="#fff" opacity=".45"/><ellipse cx="24" cy="44" rx="3" ry="9" fill="url(#gHi)"/>',
 cake:'<path d="M8 40l40-20 8 10v16L16 58l-8-6z" fill="url(#gCr)"/><path d="M8 40l40-20 8 10-40 18z" fill="url(#gPk)"/><path d="M10 47l44-16" stroke="#e5658f" stroke-width="3"/><path d="M16 48v10" stroke="#d9bf86" stroke-width="2"/><circle cx="44" cy="18" r="6" fill="url(#gRd)"/><path d="M44 12c1-4 4-6 6-6" stroke="#2e9e4f" stroke-width="2" fill="none"/><circle cx="42" cy="16" r="2" fill="#fff" opacity=".7"/>',
 burger:'<path d="M10 30a22 16 0 0 1 44 0z" fill="url(#gAm)"/><ellipse cx="22" cy="20" rx="2" ry="1.2" fill="#fff8e8"/><ellipse cx="32" cy="17" rx="2" ry="1.2" fill="#fff8e8"/><ellipse cx="42" cy="21" rx="2" ry="1.2" fill="#fff8e8"/><path d="M8 32c4 4 8-2 12 2s8-2 12 2 8-2 12 2 8-2 12 0" stroke="url(#gGr)" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="9" y="36" width="46" height="8" rx="4" fill="url(#gBr)"/><path d="M10 46h44v4a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="url(#gAm)"/><ellipse cx="22" cy="24" rx="6" ry="3" fill="url(#gHi)"/>',
 pizza:'<path d="M8 14q24-10 48 0L32 58z" fill="url(#gAm)"/><path d="M8 14q24-10 48 0l-3 6q-21-8-42 0z" fill="url(#gBr)" opacity=".75"/><circle cx="26" cy="26" r="4.5" fill="url(#gRd)"/><circle cx="38" cy="30" r="4" fill="url(#gRd)"/><circle cx="31" cy="42" r="3.5" fill="url(#gRd)"/><circle cx="24" cy="25" r="1.4" fill="#fff" opacity=".6"/>',
 salad:'<path d="M6 32h52a26 22 0 0 1-52 0z" fill="url(#gW)"/><path d="M14 32c-2-10 10-14 14-8 2-10 16-10 16 0 6-4 14 2 10 8z" fill="url(#gGr)"/><circle cx="24" cy="28" r="3.5" fill="url(#gRd)"/><circle cx="40" cy="27" r="3" fill="url(#gRd)"/><ellipse cx="18" cy="40" rx="5" ry="3" fill="url(#gHi)"/>',
 water:'<path d="M26 4h12v6l4 6v40a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4V16l4-6z" fill="url(#gBl)"/><rect x="25" y="2" width="14" height="5" rx="1.5" fill="url(#gSl)"/><rect x="22" y="28" width="20" height="12" fill="#fff" opacity=".6"/><ellipse cx="27" cy="22" rx="2.5" ry="8" fill="url(#gHi)"/>',
 tea:'<path d="M18 22h28l-3 28a6 6 0 0 1-6 5H27a6 6 0 0 1-6-5z" fill="url(#gW)" opacity=".95"/><path d="M20 30h24l-2 20a5 5 0 0 1-5 4H27a5 5 0 0 1-5-4z" fill="url(#gRd)" opacity=".85"/><ellipse cx="32" cy="58" rx="20" ry="4" fill="url(#gSl)"/><path d="M38 22l8-14" stroke="#c9d1db" stroke-width="2"/><rect x="42" y="4" width="8" height="6" rx="1" fill="url(#gAm)"/>',
 dish:'<ellipse cx="32" cy="50" rx="28" ry="7" fill="url(#gSl)"/><path d="M8 48a24 24 0 0 1 48 0z" fill="url(#gW)"/><circle cx="32" cy="22" r="4" fill="url(#gSl)"/><ellipse cx="22" cy="36" rx="6" ry="8" fill="url(#gHi)"/>',
 sweet:'<circle cx="32" cy="32" r="22" fill="url(#gAm)"/><circle cx="32" cy="32" r="8" fill="#fff8e8"/><path d="M14 26c6-10 30-10 36 0-2 6-34 6-36 0z" fill="url(#gPk)"/><circle cx="22" cy="24" r="1.6" fill="#2f7fd8"/><circle cx="36" cy="21" r="1.6" fill="#2e9e4f"/><circle cx="44" cy="26" r="1.6" fill="#fff"/><ellipse cx="24" cy="38" rx="5" ry="3" fill="url(#gHi)"/>',
 all:'<rect x="8" y="8" width="21" height="21" rx="6" fill="url(#gTh)"/><rect x="35" y="8" width="21" height="21" rx="6" fill="url(#gAm)"/><rect x="8" y="35" width="21" height="21" rx="6" fill="url(#gBl)"/><rect x="35" y="35" width="21" height="21" rx="6" fill="url(#gPk)"/><ellipse cx="15" cy="14" rx="5" ry="3" fill="url(#gHi)"/>',
 combo:'<path d="M6 36h30l-3 22H9z" fill="url(#gRd)"/><path d="M12 36l2-10h10l2 10" fill="url(#gAm)"/><path d="M36 20h20l-3 38H39z" fill="url(#gBl)"/><path d="M34 16h24v5H34z" fill="url(#gSl)"/><path d="M48 16l4-12" stroke="url(#gRd)" stroke-width="3" stroke-linecap="round"/><ellipse cx="42" cy="34" rx="2.5" ry="8" fill="url(#gHi)"/>',
 dine:'<ellipse cx="32" cy="36" rx="22" ry="20" fill="url(#gW)"/><ellipse cx="32" cy="36" rx="13" ry="12" fill="url(#gSl)" opacity=".5"/><path d="M6 12v16M3 12v8a3 3 0 0 0 6 0v-8M6 28v26" stroke="url(#gSl)" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M58 12c-6 4-6 14 0 18v24" stroke="url(#gSl)" stroke-width="3.4" stroke-linecap="round" fill="none"/>',
 pick:'<path d="M12 22h40l-3 34a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z" fill="url(#gAm)"/><path d="M22 26v-8a10 10 0 0 1 20 0v8" fill="none" stroke="url(#gBr)" stroke-width="3.5" stroke-linecap="round"/><path d="M12 22h40l-1 8H13z" fill="#fff" opacity=".3"/><ellipse cx="20" cy="40" rx="3" ry="10" fill="url(#gHi)"/>',
 deliv:'<rect x="30" y="14" width="22" height="20" rx="3" fill="url(#gAm)"/><path d="M10 40h34l6-6h6v8H40l-4 6H14z" fill="url(#gRd)"/><circle cx="18" cy="50" r="7" fill="#2b2f36"/><circle cx="18" cy="50" r="3" fill="url(#gSl)"/><circle cx="50" cy="50" r="7" fill="#2b2f36"/><circle cx="50" cy="50" r="3" fill="url(#gSl)"/><path d="M8 34h14" stroke="url(#gSl)" stroke-width="4" stroke-linecap="round"/><ellipse cx="36" cy="20" rx="4" ry="3" fill="url(#gHi)"/>',
 car:'<path d="M6 40l6-14a6 6 0 0 1 6-4h28a6 6 0 0 1 6 4l6 14v10H6z" fill="url(#gBl)"/><path d="M16 26h32l4 10H12z" fill="#e8f4ff"/><circle cx="18" cy="50" r="7" fill="#2b2f36"/><circle cx="18" cy="50" r="3" fill="url(#gSl)"/><circle cx="46" cy="50" r="7" fill="#2b2f36"/><circle cx="46" cy="50" r="3" fill="url(#gSl)"/><rect x="8" y="40" width="7" height="4" rx="2" fill="#ffd27a"/><rect x="49" y="40" width="7" height="4" rx="2" fill="#ffd27a"/><ellipse cx="22" cy="30" rx="6" ry="2.5" fill="url(#gHi)"/>',
 held:'<circle cx="32" cy="32" r="24" fill="url(#gAm)"/><circle cx="32" cy="32" r="18" fill="url(#gW)"/><path d="M32 20v13l8 6" stroke="url(#gBr)" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cx="24" cy="22" rx="6" ry="4" fill="url(#gHi)"/>',
 full:'<rect x="8" y="12" width="48" height="34" rx="5" fill="url(#gTh)"/><rect x="12" y="16" width="40" height="26" rx="3" fill="#e8f4ff"/><path d="M24 54h16M32 46v8" stroke="url(#gSl)" stroke-width="4" stroke-linecap="round"/><path d="M18 22v-2h6M46 22v-2h-6M18 36v2h6M46 36v2h-6" stroke="var(--g)" stroke-width="2.4" fill="none"/>'};
const ic3=(k,s=44)=>`<svg class="i3" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true">${I3[k]||I3.dish}</svg>`;
function iconFor(t){t=String(t||'').toLowerCase();const R=[[/(ايس|آيس|بارد|iced|cold|عصير|juice|سموذي|smooth|موهيتو|ميلك|شيك|frapp|فرابي|مشروبات باردة)/,'cold'],[/(ماء|مياه|water|صودا|soda|بيبسي|كولا|cola)/,'water'],[/(شاي|tea|كرك|karak)/,'tea'],[/(قهوة|coffee|اسبريسو|إسبريسو|espresso|لاتيه|لاتي|latte|كابتشينو|cappuc|موكا|mocha|امريكانو|americano|فلات|flat|كورتادو|مشروبات ساخنة|hot)/,'hot'],
 [/(كيك|cake|تشيز|cheese|بودينغ|بودنج|pudding|حلويات|حلى|dessert|براونيز|brown|تيراميسو)/,'cake'],[/(دونات|donut|كوكيز|cookie|كرواسون|croiss|مافن|muffin|معجنات|pastr|وافل|waffle|بان كيك|pancake|شوكولات|chocolate)/,'sweet'],[/(برجر|برغر|burger|ساندويتش|ساندوتش|sandwich|شاورما|shawarma|تورتيلا|wrap|راب)/,'burger'],[/(بيتزا|pizza|فطاير|فطائر|مناقيش)/,'pizza'],[/(سلطة|salad|خضار|صحي|healthy)/,'salad']];
 for(const[re,k]of R)if(re.test(t))return k;return 'dish'}
const CATC=['#e9f6f1','#fff1df','#eef2ff','#ffe9ef','#e8f6ff','#f3ecff','#fff8d9','#eaf7e4'];
const hueOf=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return CATC[h%CATC.length]};
const OTI={'محلي':'dine','استلام':'pick','توصيل':'deliv','سيارة':'car'};
VIEWS.pos=function(){const ub=userBranches();if(!cart.branch||!byId('branches',cart.branch)||(ub&&!ub.includes(cart.branch)))cart.branch=BR||(ub?ub[0]:(S.branches[0]||{}).id)||'';const cat=ui.posCat||'';const q=(ui.posQ||'').trim();
 const prods=S.products.filter(p=>p.active&&!p.deleted&&(!cat||p.cat===cat)&&(!q||p.name.includes(q)||(p.code||'').includes(q)||(p.barcode||'')===q));const cats=S.categories.filter(c=>!c.deleted&&S.products.some(p=>p.cat===c.id&&p.active&&!p.deleted));
 const d=cart.lines.length?priceOrder(cart):{lines:[],sub:0,disc:0,tax:0,fee:0,chg:0,total:0};const held=S.held.filter(h=>!h.branch||h.branch===cart.branch);const type=cart.type||'محلي';
 const inCart={};cart.lines.forEach(l=>{inCart[l.pid]=(inCart[l.pid]||0)+l.qty});const catName=id=>nameOf('categories',id);
 const nItems=cart.lines.reduce((a,l)=>a+l.qty,0);const fs=document.body.classList.contains('fs');
 return G3+`<div class="px"><div class="pxtop"><div class="pxt"><h1>شاشة الكاشير</h1><span class="muted">${esc(nameOf('branches',cart.branch)||'')} · ${esc(ME||'')}</span></div>
  <div class="pxot" role="group" aria-label="نوع الطلب">${OTYPES.map(t=>`<button data-act="ctype" data-v="${t}" class="${t===type?'on':''}">${ic3(OTI[t],30)}<span>${t}</span></button>`).join('')}</div>
  <div class="pxa"><button class="pxb" data-act="held">${ic3('held',28)}<span>الطلبات المعلقة</span>${held.length?`<i class="bdg">${held.length}</i>`:''}</button><button class="pxb" data-act="fs">${ic3('full',28)}<span>${fs?'إنهاء ملء الشاشة':'ملء الشاشة'}</span></button></div></div>
 <div class="pxg"><nav class="pxc" aria-label="التصنيفات">${[['','الكل','all'],...cats.map(c=>[c.id,c.name,iconFor(c.name+' '+S.products.filter(p=>p.cat===c.id).slice(0,3).map(p=>p.name).join(' '))])].map(([v,l,k])=>`<button data-act="poscat" data-v="${v}" class="${v===cat?'on':''}">${ic3(k,40)}<span>${esc(l)}</span></button>`).join('')}</nav>
  <section class="pxp"><div class="pxs">${svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}<input id="pos-q" data-act="posq" placeholder="ابحث بالاسم أو الكود أو امسح الباركود" value="${esc(ui.posQ||'')}" aria-label="بحث المنتجات"></div>
  <div class="pxtiles">${prods.map(p=>`<button class="pt" data-act="padd" data-id="${p.id}" style="--bg:${hueOf(p.cat||p.name)}">${inCart[p.id]?`<i class="q">${inCart[p.id]}</i>`:''}<span class="pti">${ic3(iconFor(p.name+' '+catName(p.cat)),58)}</span><b>${esc(p.name)}</b><span class="pp">${p.priceMethod==='open'?'سعر مفتوح':money(p.price)}</span></button>`).join('')}
  ${!q&&!cat?S.combos.filter(c=>c.active!==false&&!c.deleted).map(c=>`<button class="pt combo" data-act="cadd" data-id="${c.id}" style="--bg:#fff3e6"><span class="pti">${ic3('combo',58)}</span><b>${esc(c.name)}</b><span class="pp">كومبو · ${money(c.price)}</span></button>`).join(''):''}${prods.length?'':'<div class="hint">لا توجد منتجات مطابقة</div>'}</div></section>
  <aside class="card pxk"><div class="pxkh"><div><b>الطلب الحالي</b><small>${nItems} صنف · ${esc(type)}</small></div>${ic3(OTI[type],36)}</div>
   <div class="pxf">${selHtml('c-branch',opts('branches')().filter(([id])=>!ub||ub.includes(id)),cart.branch,null).replace('<select','<select aria-label="الفرع"')}${selHtml('c-source',srcOpts(cart.branch),cart.source,null).replace('<select','<select aria-label="المصدر"')}
   ${selHtml('c-customer',opts('customers')().filter(([id])=>!byId('customers',id).black),cart.customer,'بدون عميل').replace('<select','<select aria-label="العميل"')}${can('act.discount')?selHtml('c-promo',S.promos.filter(p=>p.active!==false&&!p.deleted).map(p=>[p.id,p.name]),cart.promo,'بدون خصم').replace('<select','<select aria-label="الخصم"'):''}
   ${type==='محلي'?`<input id="c-table" value="${esc(cart.table||'')}" placeholder="رقم الطاولة" aria-label="رقم الطاولة">`:''}${type==='توصيل'?selHtml('c-zone',opts('zones')(),cart.zone,'منطقة التوصيل').replace('<select','<select aria-label="منطقة التوصيل"'):''}<label class="gst" title="عدد الزوار">الزوار<input id="c-guests" type="number" min="1" value="${esc(cart.guests||1)}" aria-label="عدد الزوار"></label></div>
   <ul class="pxl">${d.lines.map((l,i)=>`<li><span class="li3">${ic3(iconFor(l.name),34)}</span><div class="lin"><b>${esc(l.name)}</b>${(l.mods||[]).map(m=>`<small>+ ${esc(m.name)}</small>`).join('')}<small class="muted">${money(l.unit)}</small></div><div class="stp"><button data-act="cq" data-i="${i}" data-d="-1" aria-label="إنقاص">−</button><span>${l.qty}</span><button data-act="cq" data-i="${i}" data-d="1" aria-label="زيادة">+</button></div><b class="lt2">${money(l.gross)}</b></li>`).join('')||`<li class="empty0">${ic3('dish',64)}<span>اختر منتجًا لإضافته إلى الطلب</span></li>`}</ul>
   <input id="c-notes" value="${esc(cart.notes||'')}" placeholder="ملاحظات المطبخ" aria-label="ملاحظات المطبخ">
   <div class="pxsum"><span>المجموع الفرعي</span><b>${money(d.sub)}</b>${d.disc?`<span>الخصم</span><b class="neg">-${money(d.disc)}</b>`:''}<span>الضريبة</span><b>${money(d.tax)}</b>${d.fee?`<span>التوصيل</span><b>${money(d.fee)}</b>`:''}${d.chg?`<span>الرسوم</span><b>${money(d.chg)}</b>`:''}</div>
   <div class="pxtot"><span>الإجمالي</span><b>${money(d.total)}</b></div>
   <div class="pxbtn"><button class="ghost" data-act="hold"${d.lines.length?'':' disabled'}>تعليق</button><button class="ghost" data-act="cclear"${d.lines.length?'':' disabled'}>إلغاء</button><button class="pay" data-act="checkout"${d.lines.length?'':' disabled'}>الدفع <b>${money(d.total)}</b></button></div></aside></div></div>`};

/* ===== تصنيفات المخزون منفصلة عن تصنيفات المنيو ===== */
// الموردون: الأصناف المرتبطة وعمليات الشراء والمرتجعات
{const supItems=id=>{const s=new Set(S.items.filter(i=>!i.deleted&&(i.supplier===id||(i.sups||[]).includes(id))).map(i=>i.id));for(const p of S.purchasing||[])if(p.supplier===id)for(const l of p.lines||[])if(l.item)s.add(l.item);return s};
 const itemSups=it=>{const s=new Set([it.supplier,...(it.sups||[])].filter(Boolean));for(const p of S.purchasing||[])if(p.supplier&&(p.lines||[]).some(l=>l.item===it.id))s.add(p.supplier);return [...s]};
 const pc=(id,ret)=>(S.purchasing||[]).filter(p=>p.supplier===id&&((p.type==='مرتجع للمورد')===ret)).length;
 const lnk=(n,act,id,t)=>n?`<a href="#" class="numlnk" data-act="${act}" data-id="${id}" title="${t}">${n}</a>`:'0';
 const c=CRUD.suppliers;if(c&&!c.cols.some(x=>x[0]==='الأصناف المرتبطة'))c.cols.push(['الأصناف المرتبطة',r=>supItems(r.id).size,null,r=>lnk(supItems(r.id).size,'supitems',r.id,'عرض أصناف المورد')],['عمليات الشراء',r=>pc(r.id,false),null,r=>lnk(pc(r.id,false),'suppur',r.id,'عرض عمليات الشراء')],['المرتجعات',r=>pc(r.id,true),null,r=>lnk(pc(r.id,true),'supret',r.id,'عرض المرتجعات للمورد')]);
 {const _f=CRUD.items.flt;CRUD.items.flt=()=>_f().map(d=>d.k==='supplier'?{...d,get:itemSups}:d)}
 document.addEventListener('click',e=>{const a=e.target.closest('[data-act=supitems],[data-act=suppur],[data-act=supret]');if(!a)return;e.preventDefault();e.stopPropagation();const id=a.dataset.id,t=a.dataset.act;
  if(t==='supitems'){ui.flt.items={supplier:id};ui.tabs.items=0;location.hash='items'}
  else{const T=(CRUD.purchasing.tabs||[]).map(x=>x[0]);ui.flt.purchasing={supplier:id};ui.tabs.purchasing=Math.max(0,T.indexOf(t==='supret'?'مرتجع للمورد':'الشراء'));location.hash='purchasing'}
  render()},true)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act=catitems]');if(!a)return;e.preventDefault();e.stopPropagation();ui.flt.items={cat:a.dataset.id};ui.tabs.items=0;location.hash='items';render()},true);
CRUD.icats={title:'تصنيفات المخزون',one:'تصنيف',add:'إنشاء تصنيف',soft:1,io:1,tabs:[['الكل',r=>!r.deleted],['محذوف',r=>r.deleted]],
 cols:[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code||'—'],['مواد المخزون',r=>S.items.filter(p=>!p.deleted&&p.cat===r.id).length,null,r=>{const n=S.items.filter(p=>!p.deleted&&p.cat===r.id).length;return n?`<a href="#items" class="numlnk" data-act="catitems" data-id="${r.id}" title="عرض مواد التصنيف">${n}</a>`:'0'}],['تم الإنشاء',r=>r.created||'—']],
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم تصنيف مواد المخزون مثل الخضروات أو مواد التغليف'},{k:'name2',l:'الاسم الثانوي',h:'أدخل الاسم باللغة الثانوية بحسب اختيارك'},{k:'code',l:'الرقم المرجعي',auto:()=>genCode('icats','IC-')}],
 flt:()=>[fT('name','الاسم'),fT('code','الرقم المرجعي')]};
function ensureIcats(){if(!S.branches.length||!S.icats)return;const ch=new Set();const has=new Set(S.icats.map(c=>c.id));
 for(const it of S.items){if(!it.cat||has.has(it.cat))continue;const c=byId('categories',it.cat);
  if(c){S.icats.push({id:c.id,name:c.name,name2:c.name2||'',code:c.code||'',created:c.created||localStamp()});has.add(c.id);ch.add('icats')}else{it.cat='';ch.add('items')}}
 for(const c of S.categories){if(c.moved)continue;const menu=S.products.some(p=>p.cat===c.id)||S.combos.some(p=>p.cat===c.id);
  if(!menu&&(c.inv||has.has(c.id))){c.moved=true;c.deleted=true;ch.add('categories')}}
 if(ch.size)persist(...ch)}
{const _r=render;render=function(){ensureIcats();return _r()}}

/* ===== اختيار المواد (بحث + تحديد متعدد) في كل العمليات ===== */
function pickBranch(){for(const k of ['branch','from'])if($('#f-'+k)&&$('#f-'+k).value)return $('#f-'+k).value;const r=form&&form.rec;return r&&(r.branch||r.from)||''}
function pickItems(fk){const f=form.fields.find(x=>x.k===fk);const tb=$('#f-'+fk+' tbody');const have=new Set([...tb.querySelectorAll('[data-c=item]')].map(e=>e.value));
 let D=$('#pk');if(!D){D=document.createElement('dialog');D.id='pk';document.body.appendChild(D)}
 addUnitsDlg(null,null,{D,ex:have,save:list=>{const hasCost=f.cols.some(c=>c.k==='cost');const br=pickBranch();
  list.forEach(i=>{const r={item:i.id};if(hasCost)r.cost=i.cost||0;if(f.cols.some(c=>c.k==='qty')&&form&&/الجديدة/.test((f.cols.find(c=>c.k==='qty')||{}).l||'')&&br)r.qty=r3(stock(i.id,br));tb.insertAdjacentHTML('beforeend',lineRow(f,r))});
  toast('أُضيفت '+list.length+' مادة');const inp=tb.querySelector('tr:last-child input:not([type=hidden])');inp&&inp.focus()}})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=pickitems]');if(b&&form){e.preventDefault();pickItems(b.dataset.f)}});

/* ===== إضافة وحدات / استيراد الوحدات من صفحة المستند (مثل فودكس) ===== */
function lineDefaults(k,r,i){const c=CRUD[k];const lf=c.fields.find(f=>f.k==='lines');const o={item:i.id};const br=r.branch||r.from;
 lf.cols.forEach(cl=>{if(cl.k==='cost')o.cost=i.cost||0;else if(cl.k==='qty')o.qty=k==='qadjust'&&br?r3(stock(i.id,br)):0});return o}
function addLinesTo(k,id,items){const r=byId(k,id);const have=new Set(r.lines.map(l=>l.item));let n=0;
 items.forEach(i=>{if(have.has(i.id))return;have.add(i.id);r.lines.push(lineDefaults(k,r,i));n++});r.updated=localStamp();persist(k);return n}
function addUnitsDlg(k,id,o={}){if(!o.D)form=null;const D=o.D||$('#dlg');let mode='items';const sel=new Set(),csel=new Set();let q='',open=false;
 const inDoc=o.ex||new Set(((byId(k,id)||{}).lines||[]).map(l=>l.item));const its=()=>S.items.filter(i=>!i.deleted&&!inDoc.has(i.id)&&(k!=='productions'||(i.recipe||[]).length));const lbl=i=>i.name+(i.code?' ('+i.code+')':'');
 const ddHtml=()=>{const L=its().filter(i=>!sel.has(i.id)).filter(i=>!q||[i.name,i.name2,i.code,i.barcode].some(x=>String(x||'').toLowerCase().includes(q)));
  return L.slice(0,200).map(i=>`<div class="cbo${sel.has(i.id)?' on':''}" data-pk="${i.id}">${esc(lbl(i))}</div>`).join('')||`<div class="muted" style="padding:10px">${k==='productions'&&!q?'لا توجد مواد مصنعة لها مكونات. أضف المكونات من صفحة المادة أولاً':'لا توجد نتائج'}</div>`};
 const chips=()=>sel.size?[...sel].map(x=>{const i=byId('items',x);return i?`<span class="chipx">${esc(lbl(i))}<button type="button" data-rm="${x}" aria-label="إزالة">×</button></span>`:''}).join(''):'<span class="ph">اختر</span>';
 const place=()=>{const b=$('#au-box'),d=$('#au-dd');if(!b||!d)return;const r=b.getBoundingClientRect();d.style.top=(r.bottom+4)+'px';d.style.left=r.left+'px';d.style.width=r.width+'px'};
 const openDD=()=>{open=true;let d=$('#au-dd');if(!d){d=document.createElement('div');d.id='au-dd';d.className='cbx-dd';D.appendChild(d)}
  d.innerHTML=`<input id="au-q" placeholder="ابدأ الكتابة للبحث" value="${esc(q)}" autocomplete="off"><div class="cbx-l">${ddHtml()}</div>`;place();const qi=$('#au-q');qi.focus();
  qi.oninput=()=>{q=qi.value.trim().toLowerCase();d.querySelector('.cbx-l').innerHTML=ddHtml()};
  qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const f=d.querySelector('.cbo:not(.on)');f&&f.click()}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeDD()}};
  d.onclick=e=>{const o=e.target.closest('.cbo');if(!o)return;const v=o.dataset.pk;sel.has(v)?sel.delete(v):sel.add(v);o.remove();$('#au-chips').innerHTML=chips();place();qi.focus()}};
 const closeDD=()=>{open=false;const d=$('#au-dd');d&&d.remove()};
 const draw=()=>{closeDD();const lab=mode==='items'?'مواد المخزون':mode==='tags'?'الوسوم':mode==='cats'?'التصنيف':'الموردون';
  const alt=[['items','مواد المخزون'],['cats','التصنيف'],['tags','الوسوم'],['sups','الموردون']].filter(([m])=>m!==mode);
  let ctl;if(mode==='items')ctl=`<div class="cbx-in" id="au-box" tabindex="0"><div id="au-chips" class="cbx-ch">${chips()}</div><span class="car">▾</span></div>`;
  else{const o=mode==='tags'?(S.tags||[]).filter(t=>!t.deleted&&(!t.kind||t.kind==='مواد المخزون')).map(t=>[t.id,t.name]):mode==='cats'?opts('icats')():opts('suppliers')();
   ctl=`<select id="au-s"><option value="">اختر</option>${o.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select><p class="muted" id="au-n" style="margin-top:6px"></p>`}
  D.innerHTML=`<div><h2>إضافة وحدات</h2><div><div class="aulab"><b>${lab}</b><span>تحديد حسب ${alt.map(([m,l])=>`<a href="#" data-au="${m}">${l}</a>`).join(' أو ')}</span></div>${ctl}</div>
   <div class="btns"><button type="button" id="au-go">حفظ</button><button type="button" class="ghost" ${o.D?'id="au-cl"':'data-act="close"'}>إغلاق</button></div></div>`;
  if(o.D){D.dataset.w='md';const c=$('#au-cl');c.onclick=()=>D.close();D.querySelector('h2').insertAdjacentHTML('beforeend','<button type="button" class="xb" aria-label="إغلاق">×</button>');D.querySelector('h2 .xb').onclick=()=>D.close()}else dlgSize('md');if(!D.open)D.showModal();
  D.querySelectorAll('[data-au]').forEach(a=>a.onclick=e=>{e.preventDefault();mode=a.dataset.au;q='';draw()});
  if(mode==='items'){const bx=$('#au-box');bx.onclick=e=>{const rm=e.target.closest('[data-rm]');if(rm){sel.delete(rm.dataset.rm);$('#au-chips').innerHTML=chips();if(open){openDD()}return}open?closeDD():openDD()};
   bx.onkeydown=e=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'){e.preventDefault();openDD()}}}
  else{const s=$('#au-s');s.onchange=()=>{if(mode!=='cats'){const n=pickGroup().length;$('#au-n').textContent=s.value?`سيتم إضافة ${n} مادة`:'';return}
   const box=$('#au-n');csel.clear();if(!s.value){box.innerHTML='';return}const all=S.items.filter(i=>!i.deleted&&i.cat===s.value),av=new Set(its().map(i=>i.id));
   if(!all.length){box.innerHTML='لا توجد مواد مخزون في هذا التصنيف';return}
   all.filter(i=>av.has(i.id)).forEach(i=>csel.add(i.id));
   const cnt=()=>{const c=box.querySelector('.auc-n');c&&(c.textContent=`تم تحديد ${csel.size} من ${all.filter(i=>av.has(i.id)).length}`)};
   box.innerHTML=`<div class="auc-h"><label><input type="checkbox" class="auc-all" ${csel.size?'checked':''}> تحديد الكل</label><span class="auc-n"></span></div><input class="auc-q" placeholder="بحث داخل التصنيف" autocomplete="off"><div class="auc-l">${all.map(i=>{const ok=av.has(i.id);return `<label class="auc-i${ok?'':' off'}" data-nm="${esc((i.name+' '+(i.code||'')).toLowerCase())}"><input type="checkbox" value="${i.id}" ${ok?'checked':'disabled'}> <span>${esc(lbl(i))}</span>${ok?'':'<em>مضافة مسبقاً</em>'}</label>`}).join('')}</div>`;cnt();
   box.querySelector('.auc-all').onchange=e=>{box.querySelectorAll('.auc-i:not(.off) input').forEach(c=>{if(c.closest('.auc-i').style.display==='none')return;c.checked=e.target.checked;c.checked?csel.add(c.value):csel.delete(c.value)});cnt()};
   box.querySelectorAll('.auc-i input').forEach(c=>c.onchange=()=>{c.checked?csel.add(c.value):csel.delete(c.value);cnt()});
   const qq=box.querySelector('.auc-q');qq.oninput=()=>{const v=qq.value.trim().toLowerCase();box.querySelectorAll('.auc-i').forEach(l=>l.style.display=!v||l.dataset.nm.includes(v)?'':'none')}}}
  $('#au-go').onclick=()=>{const list=mode==='items'?its().filter(i=>sel.has(i.id)):mode==='cats'?its().filter(i=>csel.has(i.id)):pickGroup();if(!list.length){toast('اختر مادة واحدة على الأقل');return}
   if(o.save){D.close();o.save(list);return}const n=addLinesTo(k,id,list);D.close();toast(n?`أُضيفت ${n} مادة`:'المواد مضافة مسبقاً');render()}};
 const pickGroup=()=>{const v=($('#au-s')||{}).value;if(!v)return[];const bought=new Set([...(S.purchasing||[]),...(S.purchases||[])].filter(p=>p.supplier===v).flatMap(p=>(p.lines||[]).map(l=>l.item)));return its().filter(i=>mode==='tags'?(i.tags||[]).includes(v):mode==='cats'?i.cat===v:(i.supplier===v||(i.sups||[]).includes(v)||bought.has(i.id)||(i.suppliers||[]).some(s=>(s.id||s.supplier||s)===v)))};
 D.addEventListener('mousedown',e=>{if(open&&!e.target.closest('#au-dd,#au-box'))closeDD()});D.addEventListener('close',closeDD,{once:true});
 draw()}
function impUnitsDlg(k,id){form=null;const D=$('#dlg');const lf=CRUD[k].fields.find(f=>f.k==='lines');const cs=lf.cols.filter(c=>c.k!=='item');
 D.innerHTML=`<div><h2>استيراد الوحدات</h2><div><p class="muted">الصق صفوف CSV بالترتيب: كود التعريف، ${cs.map(c=>c.l).join('، ')}. يمكن الاكتفاء بكود التعريف.</p><textarea id="iu" rows="9" dir="ltr" placeholder="sk-0001,5"></textarea></div>
  <div class="btns"><button type="button" id="iu-go">استيراد</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></div>`;dlgSize('md');D.showModal();
 $('#iu-go').onclick=()=>{const r=byId(k,id);let n=0,bad=[];$('#iu').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).forEach(line=>{const p=line.split(/[,;\t]/).map(x=>x.trim());
   const i=S.items.find(x=>!x.deleted&&(x.code===p[0]||x.barcode===p[0]||x.name===p[0]));if(!i){if(!/كود|code/i.test(p[0]))bad.push(p[0]);return}
   let l=r.lines.find(x=>x.item===i.id);if(!l){l=lineDefaults(k,r,i);r.lines.push(l)}cs.forEach((c,j)=>{if(p[j+1]!==undefined&&p[j+1]!=='')l[c.k]=c.t==='num'?(+p[j+1]||0):p[j+1]});n++});
  r.updated=localStamp();persist(k);D.close();toast(`استُورد ${n} سطر`+(bad.length?` · غير معروف: ${bad.slice(0,5).join('، ')}`:''));render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=addunits],[data-act=impunits]');if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.k,id=b.dataset.id,add=b.dataset.act==='addunits';
 try{(add?addUnitsDlg:impUnitsDlg)(k,id);if(!$('#dlg').open)throw new Error('لم تفتح النافذة')}catch(err){console.error(err);toast('تعذّر فتح نافذة إضافة الوحدات: '+(err.message||err)+' · سيتم فتح التعديل بدلاً منها',true);
  try{const D=$('#dlg');if(D.open)D.close();editRec(k,id);setTimeout(()=>{const pb=$('#frm [data-act=pickitems]');pb&&pb.click()},50)}catch(x){toast(String(x.message||x),true)}}},true);

/* ===== أيقونات 3D للقائمة الجانبية ===== */
{const d=document.createElement('div');d.innerHTML=G3;document.body.appendChild(d.firstElementChild)}
const N3={
 dash:'<rect x="6" y="34" width="12" height="24" rx="3" fill="url(#gBl)"/><rect x="26" y="20" width="12" height="38" rx="3" fill="url(#gGr)"/><rect x="46" y="8" width="12" height="50" rx="3" fill="url(#gAm)"/><rect x="6" y="34" width="12" height="24" rx="3" fill="url(#gHi)"/><rect x="26" y="20" width="12" height="38" rx="3" fill="url(#gHi)"/><rect x="46" y="8" width="12" height="50" rx="3" fill="url(#gHi)"/>',
 bag:'<path d="M12 20h40l-3 36a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z" fill="url(#gRd)"/><path d="M12 20h40l-1 8H13z" fill="#0002"/><path d="M23 24v-8a9 9 0 0 1 18 0v8" fill="none" stroke="#7a1d14" stroke-width="4" stroke-linecap="round"/><path d="M15 22h30l-3 30H18z" fill="url(#gHi)"/>',
 box:'<path d="M32 4 58 16v32L32 60 6 48V16z" fill="url(#gAm)"/><path d="M32 28 58 16v32L32 60z" fill="#b8641c"/><path d="M6 16 32 28v32L6 48z" fill="#e0952e"/><path d="M32 4 58 16 32 28 6 16z" fill="#ffe0a0"/><path d="M19 10 45 22v8l-6 3v-8L13 13z" fill="#fff6" />',
 menu:'<rect x="10" y="6" width="42" height="52" rx="5" fill="url(#gGr)"/><rect x="14" y="6" width="38" height="52" rx="4" fill="url(#gCr)"/><path d="M22 20h22M22 30h22M22 40h14" stroke="#8a6a2a" stroke-width="3.5" stroke-linecap="round"/><rect x="10" y="6" width="8" height="52" rx="3" fill="url(#gGr)"/><rect x="14" y="8" width="36" height="20" rx="3" fill="url(#gHi)"/>',
 chart:'<rect x="6" y="6" width="52" height="52" rx="10" fill="url(#gBl)"/><path d="M16 42l10-12 8 8 14-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="6" y="6" width="52" height="30" rx="10" fill="url(#gHi)"/>',
 gear:'<path d="M28 4h8l2 8 6 3 7-4 6 6-4 7 3 6 8 2v8l-8 2-3 6 4 7-6 6-7-4-6 3-2 8h-8l-2-8-6-3-7 4-6-6 4-7-3-6-8-2v-8l8-2 3-6-4-7 6-6 7 4 6-3z" fill="url(#gSl)"/><circle cx="32" cy="32" r="10" fill="#5b6675"/><circle cx="32" cy="32" r="6" fill="url(#gW)"/><path d="M28 4h8l2 8 6 3 7-4 6 6-4 7H13l-4-7 6-6 7 4 6-3z" fill="url(#gHi)"/>',
 tag:'<path d="M34 6h22v22L28 56a4 4 0 0 1-6 0L8 42a4 4 0 0 1 0-6z" fill="url(#gPk)"/><circle cx="46" cy="16" r="5" fill="#fff"/><circle cx="46" cy="16" r="2.5" fill="#b2335c"/><path d="M34 6h22v10L22 50 12 40z" fill="url(#gHi)"/>'};
const NMAP={'الملخص':'dash','البيع والعملاء':'bag','المخزون':'box','قائمة المنتجات':'menu','التقارير':'chart','الإدارة':'gear','الإدارة والتسويق':'gear','التسويق':'tag','الخصومات':'tag'};
navIc=g=>`<svg class="n3" viewBox="0 0 64 64" aria-hidden="true">${N3[NMAP[g]]||N3.gear}</svg>`;

/* ===== بحث داخل أي قائمة اختيار طويلة (أكثر من 10 خيارات) ===== */
{let ss=null;const shut=()=>{if(ss){ss.el.remove();ss=null}};
 const openSS=sel=>{shut();const r=sel.getBoundingClientRect();const host=sel.closest('dialog')||document.body;const el=document.createElement('div');el.className='cbx-dd ssd';
  const opts=[...sel.options].map((o,i)=>({i,t:o.textContent,v:o.value,d:o.disabled}));
  el.innerHTML=`<input placeholder="ابدأ الكتابة للبحث" autocomplete="off"><div class="cbx-l"></div>`;host.appendChild(el);ss={el,sel};
  const below=innerHeight-r.bottom>300||r.top<300;el.style.left=r.left+'px';el.style.width=Math.max(r.width,240)+'px';if(below)el.style.top=(r.bottom+4)+'px';else el.style.bottom=(innerHeight-r.top+4)+'px';
  const L=el.querySelector('.cbx-l'),q=el.querySelector('input');let hi=0,shown=[];
  const draw=()=>{const s=q.value.trim().toLowerCase();shown=opts.filter(o=>!o.d&&(!s||o.t.toLowerCase().includes(s)));hi=Math.min(hi,Math.max(0,shown.length-1));
   L.innerHTML=shown.slice(0,300).map((o,j)=>`<div class="cbo${o.v===sel.value?' on':''}${j===hi?' hi':''}" data-i="${o.i}">${esc(o.t)}</div>`).join('')||'<div class="muted" style="padding:10px">لا توجد نتائج</div>';const h=L.querySelector('.hi');h&&h.scrollIntoView({block:'nearest'})};
  const pick=i=>{sel.selectedIndex=i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));shut();sel.focus()};
  q.oninput=()=>{hi=0;draw()};q.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(hi+1,shown.length-1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();hi=Math.max(hi-1,0);draw()}else if(e.key==='Enter'){e.preventDefault();shown[hi]&&pick(shown[hi].i)}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut();sel.focus()}else if(e.key==='Tab')shut()};
  L.onmousedown=e=>{const o=e.target.closest('.cbo');if(o){e.preventDefault();pick(+o.dataset.i)}};
  draw();setTimeout(()=>q.focus(),0)};
 const big=t=>t&&t.tagName==='SELECT'&&!t.multiple&&!t.disabled&&t.options.length>10&&!t.closest('.px');
 document.addEventListener('mousedown',e=>{const t=e.target;if(ss&&!ss.el.contains(t)&&t!==ss.sel)shut();if(big(t)){e.preventDefault();ss&&ss.sel===t?shut():openSS(t)}},true);
 document.addEventListener('keydown',e=>{const t=e.target;if(big(t)&&(e.key===' '||e.key==='Enter'||(e.altKey&&e.key==='ArrowDown'))){e.preventDefault();openSS(t)}},true);
 addEventListener('scroll',e=>{if(ss&&!ss.el.contains(e.target))shut()},true);addEventListener('resize',shut);}

/* ===== اختيار متعدد بالبحث (نموذج الجرد وغيره) ===== */
function msHtml(f,vs,id,ro,cls){const O=f.o();const L=new Map(O);const isItems=O.length&&byId('items',O[0][0]);
 const chip=v=>`<span class="chipx" data-v="${esc(v)}"><input type="checkbox" name="${id}" value="${esc(v)}" checked hidden>${esc(L.get(v)||v)}${ro?'':`<button type="button" data-msrm aria-label="إزالة">×</button>`}</span>`;
 return `<fieldset class="${cls} msf"><legend>${esc(f.l)}</legend>${isItems&&!ro?`<div class="aulab"><span class="muted" data-msn="${id}">${vs.length?'تم تحديد '+vs.length:''}</span><span>تحديد حسب <a href="#" data-msby="tags" data-ms="${id}">الوسوم</a> أو <a href="#" data-msby="sups" data-ms="${id}">الموردون</a> أو <a href="#" data-msby="cats" data-ms="${id}">التصنيفات</a></span></div>`:''}
  <div class="cbx-in msel" id="ms-${id}" data-ms="${id}" data-k="${f.k}" tabindex="0"><div class="cbx-ch">${vs.map(chip).join('')||'<span class="ph">اختر</span>'}</div>${ro?'':'<span class="car">▾</span>'}</div></fieldset>`}
{let st=null;const fld=id=>form&&form.fields.find(f=>'f-'+f.k===id);
 const chipsOf=box=>[...box.querySelectorAll('input[type=checkbox]')].map(i=>i.value);
 const setVals=(box,vals)=>{const id=box.dataset.ms,f=fld(id);if(!f)return;const L=new Map(f.o());const u=[...new Set(vals)];
  box.querySelector('.cbx-ch').innerHTML=u.map(v=>`<span class="chipx" data-v="${esc(v)}"><input type="checkbox" name="${id}" value="${esc(v)}" checked hidden>${esc(L.get(v)||v)}<button type="button" data-msrm aria-label="إزالة">×</button></span>`).join('')||'<span class="ph">اختر</span>';
  const n=document.querySelector(`[data-msn="${id}"]`);if(n)n.textContent=u.length?'تم تحديد '+u.length:''};
 const shut=()=>{if(st){st.el.remove();st=null}};
 const open=box=>{shut();const f=fld(box.dataset.ms);if(!f)return;const O=f.o();const el=document.createElement('div');el.className='cbx-dd ssd';
  el.innerHTML=`<input placeholder="ابدأ الكتابة للبحث" autocomplete="off"><div class="cbx-l"></div>`;(box.closest('dialog')||document.body).appendChild(el);st={el,box};
  const pos=()=>{const r=box.getBoundingClientRect();el.style.left=r.left+'px';el.style.width=r.width+'px';el.style.top='';el.style.bottom='';if(innerHeight-r.bottom>300||r.top<300)el.style.top=(r.bottom+4)+'px';else el.style.bottom=(innerHeight-r.top+4)+'px'};pos();
  const q=el.querySelector('input'),Ls=el.querySelector('.cbx-l');let hi=0,shown=[];
  const draw=()=>{const s=q.value.trim().toLowerCase();const have=new Set(chipsOf(box));shown=O.filter(([v,l])=>!have.has(v)&&(!s||String(l).toLowerCase().includes(s)||String((byId('items',v)||{}).code||'').toLowerCase().includes(s)));hi=Math.min(hi,Math.max(0,shown.length-1));
   Ls.innerHTML=shown.slice(0,300).map(([v,l],j)=>{const it=byId('items',v);return `<div class="cbo${j===hi?' hi':''}" data-v="${esc(v)}">${esc(l)}${it&&it.code&&!String(l).includes(it.code)?' ('+esc(it.code)+')':''}</div>`}).join('')||'<div class="muted" style="padding:10px">لا توجد نتائج</div>';const h=Ls.querySelector('.hi');h&&h.scrollIntoView({block:'nearest'})};
  const add=v=>{setVals(box,[...chipsOf(box),v]);pos();draw();q.focus()};
  q.oninput=()=>{hi=0;draw()};q.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(hi+1,shown.length-1);draw()}else if(e.key==='ArrowUp'){e.preventDefault();hi=Math.max(hi-1,0);draw()}else if(e.key==='Enter'){e.preventDefault();shown[hi]&&add(shown[hi][0])}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut();box.focus()}else if(e.key==='Tab')shut()};
  Ls.onmousedown=e=>{const o=e.target.closest('.cbo');if(o){e.preventDefault();add(o.dataset.v)}};draw();setTimeout(()=>q.focus(),0)};
 document.addEventListener('mousedown',e=>{if(st&&!st.el.contains(e.target)&&!st.box.contains(e.target))shut()},true);
 document.addEventListener('click',e=>{const rm=e.target.closest('[data-msrm]');if(rm){const box=rm.closest('.msel');rm.closest('.chipx').remove();setVals(box,chipsOf(box));if(st)open(box);return}
  const by=e.target.closest('[data-msby]');if(by){e.preventDefault();const id=by.dataset.ms,m=by.dataset.msby,box=$('#ms-'+id);
   const O=m==='tags'?(S.tags||[]).filter(t=>!t.deleted&&(!t.kind||t.kind==='مواد المخزون')).map(t=>[t.id,t.name]):m==='sups'?opts('suppliers')():opts('icats')();
   const w=document.createElement('div');w.className='msby';w.innerHTML=`<select><option value="">اختر ${m==='tags'?'الوسم':m==='sups'?'المورد':'التصنيف'}</option>${O.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`;
   const old=box.parentNode.querySelector('.msby');old&&old.remove();box.before(w);const s=w.querySelector('select');s.focus();
   s.onchange=()=>{const v=s.value;if(!v)return;const L=S.items.filter(i=>!i.deleted&&(m==='tags'?(i.tags||[]).includes(v):m==='sups'?(i.supplier===v||(i.sups||[]).includes(v)||(i.suppliers||[]).some(x=>(x.id||x.supplier||x)===v)):i.cat===v)).map(i=>i.id);
    setVals(box,[...chipsOf(box),...L]);w.remove();toast(L.length?`أُضيفت ${L.length} مادة`:'لا توجد مواد مطابقة')};return}
  const box=e.target.closest('.msel');if(box&&!e.target.closest('.chipx')&&box.querySelector('.car')){st&&st.box===box?shut():open(box)}});
 document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.msel');if(b&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown')){e.preventDefault();open(b)}});
 addEventListener('scroll',e=>{if(st&&!st.el.contains(e.target))shut()},true)}

/* ===== نموذج الجرد كصفحة مستند مثل فودكس ===== */
Object.assign(CRUD.sheets,{doc:1,cf:['name','name2'],editable:()=>true,
 fields:[{k:'name',l:'الاسم',req:1,h:'اسم نموذج الجرد'},{k:'name2',l:'الاسم الثانوي',h:'اسم نموذج الجرد الثانوي'},{k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts}]}],
 cols:[['الرقم المرجعي',r=>r.ref],['الاسم',r=>r.name],['عدد المواد',r=>(r.lines||[]).length],['تم الإنشاء في',r=>r.created]],
 doc:r=>({info:[['الاسم',r.name],['الرقم المرجعي',r.ref],['الاسم الثانوي',r.name2],['تم الإنشاء في',r.created],['عدد المواد',(r.lines||[]).length]],
  head:['الاسم','كود التعريف','التصنيف','وحدة التخزين'],rows:(r.lines||[]).map(l=>{const i=byId('items',l.item)||{};return[i.name||'—',i.code||'',nameOf('icats',i.cat)||'—',i.sunit||i.unit||'']})})});
{const _r=render;render=function(){let ch=0;for(const s of S.sheets||[]){if(!s.lines){s.lines=(s.items||[]).map(item=>({item}));ch=1}const ids=s.lines.map(l=>l.item);if(JSON.stringify(ids)!==JSON.stringify(s.items||[])){s.items=ids;ch=1}}if(ch)persist('sheets');return _r()}}

/* ===== ألوان تطبيقات التوصيل (دائرة 3D) ===== */
const APPC={'هنقرستيشن':'#ffd21f','كيتا':'#d99a00','جاهز':'#e53935','ذا شيفز':'#7b4a2a','نينجا':'#1b5e20','تويو':'#1e88e5','مرسول':'#00a3a3'};
const appColor=a=>a&&(a.color||APPC[a.name])||'#9aa6b4';
const dot3=(c,s=14)=>`<i class="dot3" style="--c:${c};width:${s}px;height:${s}px"></i>`;
const appDot=n=>{const a=appOf(n);return a?dot3(appColor(a)):''};
const emo=c=>{const h=c.replace('#','');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
 const P=[['🔴',229,57,53],['🟡',255,210,31],['🟠',217,154,0],['🟤',123,74,42],['🟢',27,94,32],['🔵',30,136,229],['🟣',142,36,170],['⚫',30,30,30],['⚪',230,230,230]];
 return P.map(p=>[p[0],(p[1]-r)**2+(p[2]-g)**2+(p[3]-b)**2]).sort((x,y)=>x[1]-y[1])[0][0]};
CRUD.apps.fields.splice(3,0,{k:'color',l:'لون التطبيق',t:'custom',h:'لون الدائرة التي تميز التطبيق في الكاشير والطلبات والتقارير',
 html:(v,id,ro)=>`<label class="full">لون التطبيق<span style="display:flex;align-items:center;gap:10px"><input type="color" id="${id}" value="${esc(v||'#9aa6b4')}" style="width:56px;height:38px;padding:2px"${ro?' disabled':''}><span class="muted">يظهر كدائرة بجانب اسم التطبيق</span></span></label>`,read:id=>$('#'+id).value});
{const _c=CRUD.apps.cards;CRUD.apps.cards=r=>_c(r).replace('<b>','<b class="appn">'+dot3(appColor(r),18));
 CRUD.apps.cols[0]=['الاسم',r=>r.name,null,r=>`<span class="appn">${dot3(appColor(r))}${esc(r.name)}</span>`];}
{const so=srcOpts;srcOpts=function(b){return so(b).map(([v,l])=>{const a=appOf(v);return[v,a?emo(appColor(a))+' '+l:l]})}}
{const ar=appReport;appReport=function(list,ok){const R=ar(list,ok);for(const a of S.apps||[])R.body=R.body.split(`<td>${esc(a.name)}</td>`).join(`<td><span class="appn">${dot3(appColor(a))}${esc(a.name)}</span></td>`);return R}}
if(CRUD.orders){const i=CRUD.orders.cols.findIndex(c=>c[0]==='المصدر');if(i>=0)CRUD.orders.cols[i]=['المصدر',r=>r.source,null,r=>`<span class="appn">${appDot(r.source)}${esc(r.source||'')}</span>`]}
{const _r=render;render=function(){let ch=0;for(const a of S.apps||[])if(!a.color&&APPC[a.name]){a.color=APPC[a.name];ch=1}if(ch)persist('apps');return _r()}}

/* ===== الشراء: الضريبة والتكلفة الإضافية منفصلة (المواد بالتكلفة فقط) ===== */
{const P=CRUD.purchasing;const fi=P.fields.findIndex(f=>f.k==='date');
 P.fields.splice(fi,0,{k:'invdate',l:'تاريخ الفاتورة',t:'date',h:'تاريخ فاتورة المورد'});
 P.fields.splice(P.fields.findIndex(f=>f.k==='lines'),0,{k:'tax',l:'إجمالي الضريبة',t:'num',def:0,h:'مبلغ ضريبة فاتورة المورد. يُضاف للإجمالي فقط ولا يدخل في تكلفة المواد'},{k:'extra',l:'التكلفة الإضافية',t:'num',def:0,h:'مصاريف إضافية على الفاتورة مثل النقل. تُضاف للإجمالي فقط ولا تدخل في تكلفة المواد'});
 const tot=r=>r2(poTotal(r)+(+r.tax||0)+(+r.extra||0));
 const i=P.cols.findIndex(c=>c[0]==='تاريخ العمل');P.cols.splice(i,0,['الإجمالي',r=>money(tot(r))]);
 P.doc=r=>({info:[['المورد',nameOf('suppliers',r.supplier)],['الفرع',brName(r.branch)],['رقم الفاتورة',r.invoice],['تاريخ الفاتورة',r.invdate],['تاريخ العمل',r.date],['عدد الاصناف',r.lines.length],['النوع',r.type],['مرجع طلب الشراء',r.po],['المنشئ',r.createdBy],['المرسل',r.sentBy],['تم الإنشاء في',r.created],['ملاحظات',r.notes]],
  extra:infoGrid([['المجموع الفرعي',money(poTotal(r))],['إجمالي الضريبة',money(+r.tax||0)],['التكلفة الإضافية',money(+r.extra||0)],['الإجمالي',money(tot(r))]]),
  head:['الاسم','كود التعريف','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows:r.lines.map(l=>[nameOf('items',l.item),iCode(l.item),num(l.qty)+' '+iUnit(l.item),money(l.cost),lineCost(l)]),foot:['المجموع الفرعي','','','',money(poTotal(r))]})}

/* ===== مطابقة فيديو الشراء/التحويلات/الإنتاج ===== */
// وحدة العرض: وحدة التخزين أو وحدة المكون
ui.unitMode=ui.unitMode||'s';
const uQ=(item,q)=>{const i=byId('items',item)||{};const f=+i.factor||1;return ui.unitMode==='i'?[r3(q*f),i.iunit||i.unit||'']:[r3(q),i.sunit||i.unit||'']};
const qTxt=(item,q)=>{const[a,u]=uQ(item,q);return u+' '+num(a)};
const unitSel=()=>`<select class="usel" data-act="unitmode"><option value="s"${ui.unitMode==='s'?' selected':''}>وحدة التخزين</option><option value="i"${ui.unitMode==='i'?' selected':''}>وحدة المكون</option></select>`;
document.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('.usel')){ui.unitMode=e.target.value;render()}});
{const _dv=docView;docView=function(k,id){let h=_dv(k,id);if(k==='xfers'){const r=(CRUD.xfers.virtual()||[]).find(x=>x.id===id);if(r)h=h.replace('التحويل (','تحويل '+r.type+' (')}if(['purchasing','xfers','productions','transfers','purchases'].includes(k))h=h.replace(/(<h3 class="lth">مواد المخزون<\/h3><div class="btns">)/,'$1'+unitSel());return h}}

// الشراء: ترتيب البيانات مثل فودكس + إرجاع الوحدات
{const P=CRUD.purchasing;const tot=r=>r2(poTotal(r)+(+r.tax||0)+(+r.extra||0));
 P.doc=r=>({info:[['المورد',nameOf('suppliers',r.supplier)],['الفرع',brName(r.branch)],['رقم الفاتورة',r.invoice],['تاريخ الفاتورة',r.invdate],['تاريخ العمل',r.date],['المنشئ',r.createdBy],['المرسل',r.sentBy],['وقت الإرسال',r.sent],['تم الإنشاء في',r.created],['عدد الاصناف',r.lines.length],...(r.po?[['مرجع طلب الشراء',r.po]]:[]),...(r.retOf?[['مرجع الشراء',r.retOf]]:[]),...(r.notes?[['ملاحظات',r.notes]]:[])],
  extra:infoGrid([['المجموع الفرعي',money(poTotal(r))],['إجمالي الضريبة',money(+r.tax||0)],['التكلفة الإضافية',money(+r.extra||0)],['الإجمالي',money(tot(r))]]),
  head:['الاسم','كود التعريف','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows:r.lines.map(l=>[nameOf('items',l.item),iCode(l.item),qTxt(l.item,+l.qty||0),money(l.cost),lineCost(l)])});
 P.actions.push({l:'إرجاع الوحدات',show:r=>r.status==='مغلق'&&r.type!=='مرتجع للمورد',run:id=>{const r=byId('purchasing',id);
  const n={id:uid(),supplier:r.supplier,branch:r.branch,type:'مرتجع للمورد',invoice:r.invoice,date:localDate(),notes:'',tax:0,extra:0,lines:r.lines.map(l=>({...l})),retOf:r.ref,created:localStamp(),createdBy:ME,updated:localStamp()};
  P.init(n);S.purchasing.push(n);setTimeout(()=>{location.hash='doc/purchasing/'+n.id},0)},msg:'أُنشئ مرتجع للمورد كمسودة، عدّل الكميات ثم أرسله'});}

// التحويلات: أعمدة وبيانات مثل فودكس
{const X=CRUD.xfers;const T=r=>S.transfers.find(t=>t.ref===r.moveRef)||{};
 X.cols=[['الرقم المرجعي',r=>r.ref],['المصدر',r=>nameOf('branches',r.from)],['الوجهة',r=>nameOf('branches',r.dest)],['مرجع طلب التحويل',r=>T(r).ref||'—'],['النوع',r=>'تحويل '+r.type],['الحالة',r=>r.status,stc],['تاريخ العمل',r=>String(r.date).slice(0,10)],['التاريخ المحدد للاستلام',r=>T(r).delivery||'—'],['تم الإنشاء',r=>r.created]];
 X.doc=r=>{const t=T(r);const mv=S.moves.filter(m=>m.ref===r.moveRef&&m.type===r.moveType);const out=S.moves.filter(m=>m.ref===r.moveRef&&m.type==='transfer-out');
  const sentQ=it=>-out.filter(m=>m.item===it).reduce((a,m)=>a+m.qty,0);const inn=r.moveType!=='transfer-out';
  const info=[['المصدر',brName(r.from)],['الوجهة',brName(r.dest)],['تاريخ العمل',String(r.date).slice(0,10)],['المنشئ',r.createdBy],
   ...(inn?[['المستلم',t.acceptedBy||t.rejectedBy||'—'],['وقت الاستلام',t.done||'—'],['مرجع التحويل الصادر','TRS-'+String(r.moveRef).split('-')[1]]]:[['المرسل',t.sentBy||'—'],['وقت الإرسال',t.sent||'—'],['مرجع طلب التحويل',t.ref||'—']]),
   ['تم الإنشاء في',r.created],['إجمالي التكلفة',money(r.value)],['عدد الاصناف',r.n]];
  return{info,head:inn?['الاسم','كود التعريف','الكمية','الكمية المرسلة','الفرق']:['الاسم','كود التعريف','الكمية','تكلفة الوحدة','إجمالي التكلفة'],
   rows:mv.map(m=>{const q=Math.abs(m.qty);if(!inn)return[nameOf('items',m.item),iCode(m.item),qTxt(m.item,q),money(m.cost),money(q*m.cost)];const s=sentQ(m.item)||q;return[nameOf('items',m.item),iCode(m.item),qTxt(m.item,q),qTxt(m.item,s),qTxt(m.item,r3(q-s))]})}};
 X.tabs=[['الكل',r=>1],['صادر',r=>r.type==='صادر'],['وارد',r=>r.type==='وارد'],['إرجاع طلب التحويل',r=>r.type==='إرجاع طلب التحويل']];}

// الإنتاج: مستند بعدة مواد (مسودة → إرسال) ويولّد مستند استهلاك من الإنتاج PC-
{const PR=CRUD.productions;const isP=r=>(r.type||'إنتاج')==='إنتاج';
 const recOk=it=>(it.recipe||[]).length;
 const itemsWithRec=()=>S.items.filter(i=>!i.deleted&&recOk(i)).map(i=>[i.id,i.name]);
 delete PR.ro;delete PR.createFields;delete PR.create;
 Object.assign(PR,{add:'إنتاج جديد',cf:['branch'],editable:r=>isP(r)&&r.status==='مسودة',delIf:r=>r.status==='مسودة',ref:null,
  tabs:[['الكل',r=>1],['إنتاج',r=>isP(r)],['إستهلاك',r=>r.type==='استهلاك من الإنتاج'||r.type==='إستهلاك'],['هدر',r=>r.type==='هدر']],
  cols:[['الرقم المرجعي',r=>r.ref||'مسودة'],['الفرع',r=>nameOf('branches',r.branch)],['النوع',r=>r.type||'إنتاج'],['الحالة',r=>r.status||'مغلق',stc],['تاريخ العمل',r=>String(r.date||'').slice(0,10)||'—'],['تم الإنشاء',r=>r.created||r.date]],
  fields:[{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1,h:'مكان إنتاج مواد المخزون'},{k:'date',l:'تاريخ العمل',t:'date',def:()=>localDate()},{k:'notes',l:'ملاحظات'},
   {k:'lines',l:'مواد المخزون',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemsWithRec},{k:'qty',l:'الكمية',t:'num'}]}],
  init:r=>{r.type='إنتاج';r.status='مسودة';r.lines=r.lines||[]},
  actions:[{l:'إرسال',show:r=>isP(r)&&r.status==='مسودة',run:id=>sendProduction(id),msg:'تم الإنتاج وخُصمت المكونات من المخزون'}],
  doc:r=>{const L=r.lines||(r.item?[{item:r.item,qty:r.qty}]:[]);const mv=S.moves.filter(m=>m.ref===(r.mref||r.ref));
   const rows=r.type==='استهلاك من الإنتاج'?(r.lines||[]).map(l=>[nameOf('items',l.item),iCode(l.item),qTxt(l.item,l.qty),money(l.cost),money(l.qty*l.cost)])
    :L.map(l=>{const m=mv.find(x=>x.item===l.item&&x.qty>0);const c=m?m.cost:(byId('items',l.item)||{}).cost||0;return[nameOf('items',l.item),iCode(l.item),qTxt(l.item,+l.qty||0),money(c),money((+l.qty||0)*c)]});
   const info=[['الفرع',brName(r.branch)],['تاريخ العمل',String(r.date||'').slice(0,10)],['المنشئ',r.createdBy],['المرسل',r.sentBy||'—'],['وقت الإرسال',r.sent||'—'],['تم الإنشاء في',r.created||r.date],['إجمالي التكلفة',money(r.cost||0)],['عدد الاصناف',(r.type==='استهلاك من الإنتاج'?r.lines:L).length],...(r.pc?[['مستند الاستهلاك',r.pc]]:[]),...(r.prd?[['مستند الإنتاج',r.prd]]:[])];
   return{title:'مواد المخزون',info,head:['الاسم','كود التعريف','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rows}}});
 const _mk=PR.doc;
 window.sendProduction=function(id){const r=byId('productions',id);if(!r||r.status!=='مسودة')throw new Error('المستند مغلق');const L=(r.lines||[]).filter(l=>+l.qty>0);if(!L.length)throw new Error('أضف مواد وكميات للإنتاج');
  for(const l of L){const it=byId('items',l.item);if(!recOk(it||{}))throw new Error('المادة «'+(it?it.name:'')+'» ليس لها مكونات. أضف المكونات من صفحة المادة أولاً')}
  const ref=nextRef('PRD');const pcRef='PC-'+ref.split('-')[1];const use={};let total=0;
  for(const l of L){const it=byId('items',l.item);const f=(+l.qty)/(it.yield||1);let cost=0;
   for(const x of it.recipe){const xi=byId('items',x.item);const q=x.qty*f;const c=xi?xi.cost||0:0;cost+=c*q;move(r.branch,x.item,-q,'production-use',ref);const u=use[x.item]||(use[x.item]={item:x.item,qty:0,cost:c});u.qty=r3(u.qty+q)}
   inbound(r.branch,l.item,+l.qty,cost/(+l.qty),'production',ref);total+=cost}
  const now=localStamp();Object.assign(r,{ref,status:'مغلق',sent:now,sentBy:ME,cost:r2(total),date:r.date||localDate(),updated:now,pc:pcRef});
  S.productions.push({id:uid(),ref:pcRef,type:'استهلاك من الإنتاج',status:'مغلق',branch:r.branch,date:r.date,created:now,createdBy:ME,sent:now,sentBy:ME,mref:ref,prd:ref,cost:r2(total),lines:Object.values(use)});return r};
}

/* ===== شريط علوي: بحث شامل + أيقونات (المستخدم، التطبيقات، التنبيهات) ===== */
const FI=p=>`<svg class="fi" viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="${p}"/></svg>`;
const FIC={user:'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5.3 0-9 2.6-9 5.6V22h18v-2.4C21 16.6 17.3 14 12 14z',
 grid:'M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 10h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 16h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z',
 bell:'M12 22.5a2.6 2.6 0 0 0 2.5-2h-5a2.6 2.6 0 0 0 2.5 2zm7.5-6V11a7.5 7.5 0 0 0-5.8-7.3V3a1.7 1.7 0 0 0-3.4 0v.7A7.5 7.5 0 0 0 4.5 11v5.5L2.5 18.5v1h19v-1z',
 search:'M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z'};
const QUICK=[['pos','شاشة الكاشير','dine'],['kds','شاشة المطبخ','hot'],['orders','الطلبات','held'],['items','مواد المخزون','dish'],['purchasing','الشراء','pick'],['transfers','طلبات التحويل','deliv'],['counts','جرد المخزون','all'],['productions','إنتاج','cake'],['r-sales','تقارير المبيعات','combo'],['customers','العملاء','burger'],['users','المستخدمون','sweet'],['settings','الإعدادات','tea']];
function hdrTools(){const R=document.querySelector('header .r:last-child');if(!R)return;
 if(!$('#gsearch')){const L=document.querySelector('header .r');L.insertAdjacentHTML('afterbegin',`<div class="gs" id="gsearch">${FI(FIC.search)}<input id="gs-q" placeholder="ابحث عن صفحة أو مادة أو منتج أو طلب" autocomplete="off"><div class="gsd" id="gs-d" hidden></div></div>`)}
 if(!$('#hgrid')){const av=R.querySelector('.av');R.insertAdjacentHTML('beforeend',`<span class="hpop"><button class="ib" id="hgrid" aria-label="التطبيقات" title="التطبيقات">${FI(FIC.grid)}</button><div class="hmenu" id="hgrid-m" hidden></div></span><span class="hpop"><button class="ib" id="huser" aria-label="الحساب" title="الحساب">${FI(FIC.user)}</button><div class="hmenu" id="huser-m" hidden></div></span>`);if(av)av.style.display='none'}
 const b=$('#bell .ib');if(b&&!b.dataset.f){const s=b.querySelector('svg');if(s)s.outerHTML=FI(FIC.bell);b.dataset.f=1}
 // ترتيب مثل الصورة: المستخدم، التطبيقات، التنبيهات (من اليسار)
 const bell=$('#bell'),g=$('#hgrid').parentNode,u=$('#huser').parentNode;R.appendChild(bell);R.appendChild(g);R.appendChild(u)}
{const _r=render;render=function(){const x=_r();try{hdrTools()}catch(e){console.error(e)}return x}}
const closeH=()=>document.querySelectorAll('.hmenu').forEach(m=>m.hidden=true);
document.addEventListener('click',e=>{const g=e.target.closest('#hgrid'),u=e.target.closest('#huser');
 if(g){const m=$('#hgrid-m');const o=m.hidden;closeH();if(o){m.innerHTML=`<div class="qg">${QUICK.filter(([k])=>typeof canPage!=='function'||canPage(k)).map(([k,l,i])=>`<a href="#${k}" class="qt">${ic3(i,34)}<span>${l}</span></a>`).join('')}</div>`;m.hidden=false}return}
 if(u){const m=$('#huser-m');const o=m.hidden;closeH();if(o){const cu=typeof curUser==='function'?curUser():null;
  m.innerHTML=`<div class="um"><b>${esc(ME||'')}</b><small>${esc(cu?nameOf('roles',cu.role)||(cu.owner?'المالك':''):'')}${SBX&&SBX.email()?' · '+esc(SBX.email()):''}</small></div><button class="mi" data-act="user">تبديل المستخدم</button><a class="mi" href="#settings">الإعدادات</a><a class="mi" href="#users">المستخدمون</a>${SBX?'<button class="mi" data-act="lxlock">قفل الشاشة</button><button class="mi" data-act="chpw">تغيير كلمة المرور</button><a class="mi" href="#settings" data-act="stab" data-v="sec">الأمان</a><button class="mi danger" data-act="logout">تسجيل الخروج</button>':''}`;m.hidden=false}return}
 if(!e.target.closest('.hmenu'))closeH();if(e.target.closest('.hmenu a,.hmenu button'))closeH();
 if(!e.target.closest('#gsearch'))$('#gs-d')&&($('#gs-d').hidden=true)});
document.addEventListener('input',e=>{if(e.target.id!=='gs-q')return;const q=e.target.value.trim().toLowerCase();const D=$('#gs-d');if(!q){D.hidden=true;return}
 const hit=s=>String(s||'').toLowerCase().includes(q);const R=[];
 NAV.forEach(([g,xs])=>xs.forEach(([k,l])=>{if(hit(l)&&(typeof canPage!=='function'||canPage(k)))R.push(['صفحة',l,'#'+k])}));
 S.items.filter(i=>!i.deleted&&(hit(i.name)||hit(i.code)||hit(i.barcode))).slice(0,8).forEach(i=>R.push(['مادة مخزون',i.name+(i.code?' ('+i.code+')':''),'#item/'+i.id]));
 S.products.filter(p=>!p.deleted&&(hit(p.name)||hit(p.code))).slice(0,6).forEach(p=>R.push(['منتج',p.name,'#product/'+p.id]));
 S.suppliers.filter(s=>!s.deleted&&hit(s.name)).slice(0,4).forEach(s=>R.push(['مورد',s.name,'#suppliers']));
 S.orders.filter(o=>hit(o.ref)||hit(o.num)).slice(0,5).forEach(o=>R.push(['طلب',o.ref,'#order/'+o.id]));
 for(const k of ['purchasing','purchases','transfers','counts','productions','qadjust','cadjust'])(S[k]||[]).filter(r=>hit(r.ref)).slice(0,3).forEach(r=>R.push([CRUD[k].one,r.ref,'#doc/'+k+'/'+r.id]));
 D.innerHTML=R.slice(0,25).map(([t,l,h])=>`<a href="${h}" class="gsr"><span>${esc(l)}</span><small>${esc(t)}</small></a>`).join('')||'<div class="muted" style="padding:10px">لا توجد نتائج</div>';D.hidden=false});
document.addEventListener('keydown',e=>{if(e.target.id==='gs-q'&&e.key==='Enter'){const a=document.querySelector('#gs-d a');if(a){location.hash=a.getAttribute('href').slice(1);e.target.value='';$('#gs-d').hidden=true}}if(e.target.id==='gs-q'&&e.key==='Escape'){$('#gs-d').hidden=true}});
document.addEventListener('click',e=>{if(e.target.closest('.gsr')){$('#gs-q').value='';$('#gs-d').hidden=true}});

/* ===== تعديل رأس الحركة + الشراء مثل فودكس (فيديو 2) + صفحة التحويلات ===== */
{const P=CRUD.purchasing;
 P.cf=['supplier','branch'];
 P.init=r=>{r.status='مسودة';r.type=r.type||'الشراء';r.lines=r.lines||[]};
 const recv=id=>{const r=byId('purchasing',id);if(r&&!r.ref)r.ref=nextRef(r.type==='مرتجع للمورد'?'SR':'PUR');return closePurchasing(id)};
 P.actions[0]={l:'استلام الوحدات',show:r=>DRAFT(r)&&r.type!=='مرتجع للمورد',run:recv,msg:'تم استلام الوحدات وتحدّث المخزون'};
 P.actions.splice(1,0,{l:'إرسال',show:r=>DRAFT(r)&&r.type==='مرتجع للمورد',run:recv,msg:'أُرسل المرتجع للمورد وتحدّث المخزون'});
 const rc=P.cols.find(c=>c[0]==='الرقم المرجعي');if(rc)rc[1]=r=>r.ref||'—';
 P.hfields=()=>[{k:'supplier',l:'المورد',t:'sel',o:opts('suppliers'),req:1},{k:'branch',l:'الفرع',t:'sel',o:opts('branches'),req:1},{k:'invdate',l:'تاريخ الفاتورة',t:'date'},{k:'invoice',l:'رقم الفاتورة'},
  {k:'extra',l:'التكلفة الإضافية (ر.س)',t:'num',h:'تُضاف للإجمالي فقط ولا تدخل في تكلفة المواد'},{k:'tax',l:'الضريبة المدفوعة (ر.س)',t:'num',h:'تُضاف للإجمالي فقط ولا تدخل في تكلفة المواد'},{k:'notes',l:'ملاحظات',t:'area'}];
 const _d=P.doc;P.doc=r=>{const d=_d(r);if(!r.ref){d.info=d.info.filter(x=>!['المرسل','وقت الإرسال'].includes(x[0]))}return d};}

const hFields=k=>{const c=CRUD[k];return c.hfields?c.hfields():(c.fields||[]).filter(f=>f.t!=='lines')};
function headEdit(k,id){const r=byId(k,id);if(!r)return;openForm('تعديل العملية',hFields(k),r,v=>{Object.assign(r,v,{updated:localStamp()});persist(k,'meta')});
 if(k==='purchasing'){const inp=$('#f-invoice');if(inp){const dl=document.createElement('datalist');dl.id='inv-dl';dl.innerHTML=[...new Set(S.purchasing.map(p=>p.invoice).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('');inp.setAttribute('list','inv-dl');inp.after(dl)}}}
function qcDlg(k,id){form=null;const r=byId(k,id);const D=$('#dlg');
 D.innerHTML=`<div><h2>تحديث كميات الوحدات</h2><div class="qcl">${r.lines.map((l,i)=>{const it=byId('items',l.item)||{};const q=+l.qty||0;return`<div class="qcc"><h4>${esc(it.name||'')} (${esc(it.code||'')})</h4><div class="grid">
  <label>الكمية (${esc(iUnit(l.item))}) <b class="req">*</b><input type="number" step="any" min="0" id="qc-q${i}" value="${q}"></label><label>إجمالي التكلفة <b class="req">*</b><input type="number" step="any" min="0" id="qc-t${i}" value="${r2(q*(+l.cost||0))}"></label></div></div>`}).join('')||'<div class="empty">لا توجد مواد</div>'}</div>
  <div class="btns"><button type="button" id="qc-go">حفظ</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></div>`;dlgSize('md');D.showModal();
 $('#qc-go').onclick=()=>{for(let i=0;i<r.lines.length;i++){const q=+$('#qc-q'+i).value,t=+$('#qc-t'+i).value;if(!(q>0)||!(t>=0)){toast('أدخل الكمية وإجمالي التكلفة لكل مادة',true);return}}
  r.lines.forEach((l,i)=>{const q=+$('#qc-q'+i).value,t=+$('#qc-t'+i).value;l.qty=q;l.cost=r3(t/q)});r.updated=localStamp();persist(k);D.close();toast('تم تحديث الكميات والتكلفة');render()}}
// استيراد الوحدات: ملف + تحميل القالب
{const _iu=impUnitsDlg;impUnitsDlg=function(k,id){_iu(k,id);const lf=CRUD[k].fields.find(f=>f.k==='lines');const cs=lf.cols.filter(c=>c.k!=='item');
 const hdr=k==='purchasing'?'sku,quantity,total_cost':['sku',...cs.map(c=>c.k==='qty'?'quantity':c.k)].join(',');
 const box=$('#iu');box.insertAdjacentHTML('beforebegin',`<div class="iuf"><input type="file" id="iu-f" accept=".csv,text/csv,.txt"><a href="#" id="iu-t">تحميل القالب</a></div>`);
 if(k==='purchasing')$('#dlg p.muted').textContent='ملف CSV بالأعمدة: كود التعريف (sku)، الكمية، إجمالي التكلفة. أو الصق الصفوف هنا.';
 $('#iu-t').onclick=e=>{e.preventDefault();const r=byId(k,id);const rows=(r.lines||[]).map(l=>[iCode(l.item),l.qty||'',k==='purchasing'?r2((+l.qty||0)*(+l.cost||0))||'':''].slice(0,hdr.split(',').length).join(','));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[hdr,...rows].join('\n')],{type:'text/csv'}));a.download=(k==='purchasing'?'purchasing':k)+'.csv';document.body.appendChild(a);a.click();a.remove()};
 $('#iu-f').onchange=e=>{const f=e.target.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{box.value=String(fr.result).replace(/^\ufeff/,'')};fr.readAsText(f)};
 if(k==='purchasing'){const go=$('#iu-go');const old=go.onclick;go.onclick=()=>{const r=byId(k,id);
   box.value=box.value.split(/\r?\n/).map(line=>{const p=line.split(/[,;\t]/).map(x=>x.trim());if(p.length>=3&&+p[1]>0&&p[2]!==''&&!isNaN(+p[2]))p[2]=String(r3(+p[2]/+p[1]));return p.join(',')}).join('\n');old()}}}}
// كل المستندات: زر تعديل الرأس، تعديل الكميات، الحذف بشكل نهائي
{const _dv=docView;docView=function(k,id){let h=_dv(k,id);const c=CRUD[k];if(!c||c.virtual)return h;const r=byId(k,id);if(!r)return h;
 const can=c.editable&&c.editable(r);
 h=h.replace(/>حذف<\/button>/,'>الحذف بشكل نهائي</button>');
 if(can){const eb=`<button class="ghost" data-act="edit" data-k="${k}" data-id="${id}">${k==='counts'?'تعديل الكميات':'تعديل المواد'}</button>`;
  const hb=hFields(k).length?`<button class="ghost" data-act="hedit" data-k="${k}" data-id="${id}">تعديل</button>`:'';
  if(k==='purchasing'){h=h.replace(eb,hb);h=h.replace(/(<button class="sm ghost" data-act="impunits"[^>]*>استيراد الوحدات<\/button>)/,`<button class="sm ghost" data-act="qcost" data-k="${k}" data-id="${id}">تعديل الكميات والتكلفة</button>$1`)}
  else h=h.replace(eb,hb+eb.replace('تعديل المواد','تعديل الكميات'))}
 return h}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=hedit],[data-act=qcost],[data-act=new][data-k=xfers]');if(!b)return;e.preventDefault();e.stopPropagation();
 try{const a=b.dataset.act;if(a==='hedit')headEdit(b.dataset.k,b.dataset.id);else if(a==='qcost')qcDlg(b.dataset.k,b.dataset.id);else editRec('transfers')}catch(err){toast(String(err.message||err),true)}},true);
// صفحة تحويلات المخزون مثل فودكس
{const X=CRUD.xfers;X.add='تحويل جديد';
 const MO=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
 const fmtC=s=>{const m=String(s||'').match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/);if(!m)return s||'—';if(!m[4])return MO[+m[2]-1]+' '+(+m[3]);let H=+m[4];const pm=H>=12;H=H%12||12;return `${MO[+m[2]-1]} ${+m[3]}، ${H}:${m[5]}${pm?'م':'ص'}`};
 const ci=X.cols.findIndex(c=>c[0]==='تم الإنشاء');if(ci>=0){const f=X.cols[ci][1];X.cols[ci]=['تم الإنشاء',r=>fmtC(f(r))]}
 window.__fmtC=fmtC;}
// أسباب الهدر المنطقية
{const WR=['منتهي الصلاحية','تالف / فاسد','سقوط أو كسر','خطأ في التحضير','طلب ملغي بعد التحضير','إرجاع من العميل','سوء التخزين / انقطاع التبريد','زيادة إنتاج غير مباع','تذوق وتجربة','تلف أثناء النقل','أخرى'];
 const ensureWR=()=>{let ch=0;(S.reasons||[]).forEach(r=>{if(r.kind==='هدر'&&/نقود|صندوق|كاش|سحب|إيداع|دفع/.test(r.name||'')){r.kind='الصندوق';ch=1}});
  WR.forEach(n=>{if(!S.reasons.some(r=>r.kind==='هدر'&&!r.deleted&&r.name===n)){S.reasons.push({id:uid(),name:n,kind:'هدر'});ch=1}});if(ch)persist('reasons')};
 const f=CRUD.waste.fields.find(x=>x.k==='reason');f.o=()=>{ensureWR();const a=S.reasons.filter(r=>r.kind==='هدر'&&!r.deleted).map(r=>r.name);return[...new Set([...WR,...a])].map(n=>[n,n])};f.req=1;
 const migW=()=>{let ch=0;(S.waste||[]).forEach(w=>{if(w.lines)return;const q=+w.qty||0;w.lines=[{item:w.item,qty:q,cost:q?r2((w.value||0)/q):0}];w.status='مغلق';w.created=w.created||w.date;w.sentBy=w.sentBy||w.createdBy;delete w.item;delete w.qty;delete w.value;ch=1});if(ch)persist('waste')};
 const _r=render;render=function(){if(S.reasons)try{ensureWR()}catch(e){}if(S.waste)try{migW()}catch(e){}return _r.apply(this,arguments)};}

/* ===== صفحة المنتج مثل فودكس (فيديو المنتجات) ===== */
{const OT=()=>OTYPES.slice();const table=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c??''}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="empty">لا توجد بيانات</td></tr>`}</tbody></table></div>`;
 const NUT=[['cal','السعرات الحرارية','كيلو كالوري'],['protein','البروتين','غرام'],['fat','الدهون الكلية','غرام'],['sat','الدهون المشبعة','غرام'],['trans','الدهون المتحولة','غرام'],['chol','الكوليسترول','ملغرام'],['carb','الكربوهيدرات','غرام'],['fiber','الألياف','غرام'],['sugar','السكر','غرام'],['sodium','الصوديوم','ملغرام']];
 const dot=c=>`<span class="pdot" style="background:${c||'#3b82f6'}"></span>`;
 const ms=(p,m)=>{p.modset=p.modset||{};const d=p.modset[m.id]||{};return{min:d.min??0,max:d.max??m.options.length,free:d.free??0,def:d.def||[],excl:d.excl||[],uniq:!!d.uniq}};
 window.__ms=ms;
 const onArr=l=>Array.isArray(l.on)?l.on:(l.on1?[l.on1]:OT());
 const brTable=(p,key,lnk)=>{const ids=p[key]||[];return ids.length?table(['الفرع','الرقم المرجعي',''],ids.map(b=>{const B=byId('branches',b)||{};return[esc(B.name||'—'),esc(B.code||''),`<a href="#" class="glink" style="color:#16a34a" data-act="pp-unbr" data-key="${key}" data-b="${b}" data-id="${p.id}">${lnk}</a>`]})):''};
 productPage=function(id){const p=byId('products',id);if(!p)return dhead('products','المنتج غير موجود','','');const cost=productCost(p.id);p.nutr=p.nutr||{};
  const tx=nameOf('taxes',p.tax)||nameOf('taxgroups',p.tax);
  const info=[['الاسم',p.name],['الاسم الثانوي',p.name2],['التصنيف',nameOf('categories',p.cat)],['كود التعريف',p.code],['باركود',p.barcode],['مجموعة ضريبية',tx],['طريقة التسعير',p.priceMethod==='open'?'سعر مفتوح':'السعر الثابت'],['طريقة البيع',p.sellBy==='weight'?'الوزن':'الوحدة'],
   ['طريقة حساب التكلفة',p.costMethod==='fixed'?'تكلفة ثابتة':'من المكونات'],['وقت التحضير',p.prep?p.prep+' دقيقة':''],['السعر',p.priceMethod==='open'?'سعر مفتوح':money(p.price)],['تكلفة المكونات',money(cost)],['السعرات الحرارية',p.cal||p.nutr.cal],['يحتوي على نسبة عالية من الملح',p.salt?'نعم':'لا'],['التكلفة %',pct(p.price?cost/p.price*100:0)],['وقت المنتج',p.ptime||'']];
  const tags=(p.tags||[]).map(t=>byId('tags',t)).filter(Boolean);
  const mods=(p.mods||[]).map(m=>byId('modifiers',m)).filter(Boolean);
  const B=(a,l,x='')=>`<button class="sm ghost" data-act="${a}" data-id="${p.id}"${x}>${l}</button>`;
  const recRows=(p.recipe||[]).map((l,i)=>{const it=byId('items',l.item)||{};const on=onArr(l);
   return[`${dot('#3b82f6')} ${it.id?`<a class="glink" href="#item/${it.id}">${esc(it.name)}</a>`:'?'}`,esc(it.code||''),num(l.qty)+' '+esc(it.iunit||it.unit||''),money((it.cost||0)*l.qty),`<span class="otc">${OT().map(t=>`<button type="button" class="otb${on.includes(t)?' on':''}" data-act="pp-on" data-id="${p.id}" data-i="${i}" data-t="${t}">${t}</button>`).join('')}</span>`]});
  const ptags=Object.entries(p.ptags||{}).map(([a,v])=>{const ap=byId('apps',a);return ap?[`<a href="#" class="glink" data-act="pp-ptag" data-id="${p.id}" data-a="${a}">${esc(ap.name)}</a>`,money(v)]:null}).filter(Boolean);
  const bp=Object.entries(p.bprice||{}).filter(([b,v])=>v!==''&&v!=null).map(([b,v])=>[esc(nameOf('branches',b)),money(v)]);
  const T=(h,rows,cls)=>table(h,rows).replace('<table','<table class="'+(cls||'')+'"');
  return dhead('products',esc(p.name),p.active?'نشط':'غير نشط',`<button class="ghost" data-act="ptog" data-id="${p.id}">${p.active?'إلغاء تنشيط المنتج':'تنشيط المنتج'}</button><button data-act="edit" data-k="products" data-id="${p.id}">تعديل المنتج</button>`)+infoGrid(info)
   +section('الوسوم',tags.length?`<div class="tagrow">${tags.map(t=>`<span class="chipx">${esc(t.name)}</span>`).join('')}</div>`:hint('أضف وسوم لمساعدتك على تصفية المنتجات و تجميعهم بسهولة. يمكنك إنشاء وسوم مثل منتجات صحية، عضوية إلخ.'),B('pp-tags','إضافة وسوم'))
   +section('الإضافات',mods.length?T(['الاسم','أقل خيارات','أقصى خيارات','الخيارات المجانية'],mods.map(m=>{const d=ms(p,m);return[`<a href="#" class="glink" data-act="pp-mod" data-id="${p.id}" data-m="${m.id}">${dot('#3b82f6')} <a class="glink" href="#categories/${p.cat}/o/${m.id}/${p.id}">${esc(m.name)}</a></a>`,d.min,d.max,d.free]})):hint('اربط الإضافات بهذا المنتج لتظهر للكاشير عند البيع.'),B('pp-copymods','نسخ الإضافات')+B('pp-addmods','إضافة إضافة'))
   +section('المكونات',recRows.length?table(['الاسم','كود التعريف','الكمية','التكلفة','تطبق على'],recRows):hint('أضف مكونات المنتج من مواد المخزون لحساب تكلفته وخصمها من المخزون عند البيع.'),(recRows.length?B('pp-rq','تعديل الكميات'):'')+B('pp-addrec','إضافة مكونات'))
   +section('سعر مخصص',bp.length?table(['الفرع','السعر'],bp):hint('يمكنك تعيين سعر مختلف لهذا المنتج في الفرع الذي تختاره هنا.'),B('pp-bprice','تحديد الفروع'))
   +section('غير نشط في الفروع',brTable(p,'offIn','تغير للحالة النشطة')||hint('حدد الفروع التي لا يظهر فيها هذا المنتج للكاشير.'),B('pp-br','تحديد الفروع',' data-key="offIn"'))
   +section('نفذ من المخزون',brTable(p,'oos','تغير للحالة المتوفرة')||hint('قم بتعيين هذا المنتج كمنتج انتهى مخزونه في الفروع التي تحددها هنا، يمكن للكاشير بيع المنتجات التي انتهى مخزونها.'),B('pp-br','تحديد الفروع',' data-key="oos"'))
   +section('ينطبق على وسم السعر',ptags.length?table(['الاسم','السعر'],ptags):hint('حدد سعرًا خاصًا لهذا المنتج في تطبيقات التوصيل.'),B('pp-ptag','إضافة وسم سعر'))
   +section('المجموعات',hint('أضف هذا المنتج لأحد مجموعات قائمة المنتجات (اذهب إلى قائمة المنتجات > المجموعات) لتصميم قائمة المنتجات الخاصة بك و تعين الأجهزة التي يمكن من خلالها بيع هذا المنتج.'))
   +section('القيم الغذائية',table(['المكون','القيمة','الوحدة'],NUT.map(([k,l,u])=>[l,p.nutr[k]!=null&&p.nutr[k]!==''?num(p.nutr[k]):(k==='cal'&&p.cal?num(p.cal):'-'),u])),B('pp-nutr','تعديل القيم الغذائية'))};
 const save=p=>{p.updated=localStamp();persist('products');render()};
 const F=(title,fields,rec,cb)=>openForm(title,fields,rec,v=>{cb(v)});
 const modDlg=(p,m)=>{const d=ms(p,m);const oo=()=>m.options.map((o,i)=>[String(i),o.name]);
  F('تحديث الإضافة: '+esc(m.name),[{k:'min',l:'أقل خيارات',t:'num',req:1,h:'أقل عدد خيارات يجب اختياره'},{k:'max',l:'أقصى خيارات',t:'num',req:1,h:'أقصى عدد خيارات يمكن اختياره'},{k:'free',l:'الخيارات المجانية',t:'num',req:1,h:'عدد الخيارات التي تضاف مجاناً'},
   {k:'def',l:'الخيارات الإفتراضية',t:'multi',o:oo,h:'الخيارات المختارة تلقائياً'},{k:'excl',l:'الخيارات الغير مضمنة',t:'multi',o:oo,h:'خيارات لا تظهر مع هذا المنتج'},{k:'uniq',l:'خيارات فريدة',t:'chk',h:'عند تفعيل هذا الخيار يمكن إضافة كل خيار من خيارات هذه الإضافة مرة واحدة فقط.'}],
   {min:d.min,max:d.max,free:d.free,def:d.def.map(String),excl:d.excl.map(String),uniq:d.uniq},v=>{if(+v.min>+v.max)throw new Error('أقل خيارات أكبر من أقصى خيارات');p.modset[m.id]={min:+v.min||0,max:+v.max||0,free:+v.free||0,def:v.def.map(Number),excl:v.excl.map(Number),uniq:!!v.uniq};save(p)});
  const fb=$('#frm .btns');fb&&fb.insertAdjacentHTML('afterbegin',`<button type="button" class="link danger" data-act="pp-unmod" data-id="${p.id}" data-m="${m.id}">حذف</button>`)};
 const qtyDlg=p=>{form=null;const D=$('#dlg');D.innerHTML=`<div><h2>تعديل الكميات</h2><div class="qcl">${(p.recipe||[]).map((l,i)=>{const it=byId('items',l.item)||{};return`<div class="qcc"><h4>${esc(it.name||'')} (${esc(it.code||'')})</h4><label>الكمية (${esc(it.iunit||it.unit||'')}) <b class="req">*</b><input type="number" step="any" min="0" id="rq${i}" value="${+l.qty||0}"></label><button type="button" class="link danger" data-rmi="${i}">حذف المكون</button></div>`}).join('')}</div><div class="btns"><button type="button" id="rq-go">حفظ</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></div>`;dlgSize('md');D.showModal();
  const rm=new Set();D.querySelectorAll('[data-rmi]').forEach(b=>b.onclick=()=>{rm.add(+b.dataset.rmi);b.closest('.qcc').style.display='none'});
  $('#rq-go').onclick=()=>{p.recipe=p.recipe.map((l,i)=>({...l,qty:+$('#rq'+i).value||0})).filter((l,i)=>!rm.has(i)&&l.qty>0);D.close();save(p);toast('تم تحديث الكميات')}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="pp-"]');if(!b)return;e.preventDefault();e.stopPropagation();const p=byId('products',b.dataset.id);if(!p)return;const a=b.dataset.act;
  try{
  if(a==='pp-on'){const l=p.recipe[+b.dataset.i];let on=onArr(l);const t=b.dataset.t;on=on.includes(t)?on.filter(x=>x!==t):[...on,t];l.on=on;delete l.on1;save(p)}
  else if(a==='pp-tags')F('إضافة وسوم',[{k:'tags',l:'الوسوم',t:'multi',o:tagOpts('المنتجات')},{k:'nt',l:'وسم جديد',h:'اكتب اسم وسم جديد لإنشائه وإضافته'}],{tags:p.tags||[]},v=>{const t=v.tags||[];if(v.nt&&v.nt.trim()){const n={id:uid(),name:v.nt.trim(),kind:'المنتجات'};S.tags.push(n);t.push(n.id);persist('tags')}p.tags=t;save(p)});
  else if(a==='pp-addmods')F('إضافة إضافة',[{k:'mods',l:'الإضافات',t:'multi',o:opts('modifiers')}],{mods:p.mods||[]},v=>{p.mods=v.mods;save(p)});
  else if(a==='pp-copymods')F('نسخ الإضافات',[{k:'src',l:'المنتج',t:'sel',req:1,o:()=>S.products.filter(x=>!x.deleted&&x.id!==p.id&&(x.mods||[]).length).map(x=>[x.id,x.name]),h:'انسخ إضافات منتج آخر وإعداداتها إلى هذا المنتج'}],{},v=>{const s=byId('products',v.src);p.mods=[...new Set([...(p.mods||[]),...(s.mods||[])])];p.modset={...(p.modset||{}),...JSON.parse(JSON.stringify(s.modset||{}))};save(p)});
  else if(a==='pp-mod'){const m=byId('modifiers',b.dataset.m);m&&modDlg(p,m)}
  else if(a==='pp-unmod'){p.mods=(p.mods||[]).filter(x=>x!==b.dataset.m);if(p.modset)delete p.modset[b.dataset.m];$('#dlg').close();save(p)}
  else if(a==='pp-addrec')addUnitsDlg('products',p.id,{ex:new Set((p.recipe||[]).map(l=>l.item)),save:list=>{p.recipe=[...(p.recipe||[]),...list.map(i=>({item:i.id,qty:1,on:OT()}))];save(p);setTimeout(()=>qtyDlg(p),0)}});
  else if(a==='pp-rq')qtyDlg(p);
  else if(a==='pp-bprice')F('سعر مخصص',S.branches.filter(x=>!x.deleted).map(x=>({k:'b_'+x.id,l:x.name+' (ر.س)',t:'num',h:'اتركه فارغاً لاستخدام السعر الأساسي'})),Object.fromEntries(Object.entries(p.bprice||{}).map(([k,v])=>['b_'+k,v])),v=>{p.bprice={};for(const k in v)if(v[k]!==''&&v[k]!=null&&!isNaN(+v[k])&&String(v[k]).trim()!=='')p.bprice[k.slice(2)]=+v[k];save(p)});
  else if(a==='pp-br'){const key=b.dataset.key;F('تحديد الفروع',[{k:'br',l:'الفروع',t:'multi',o:opts('branches')}],{br:p[key]||[]},v=>{p[key]=v.br;save(p)})}
  else if(a==='pp-unbr'){const key=b.dataset.key;p[key]=(p[key]||[]).filter(x=>x!==b.dataset.b);save(p)}
  else if(a==='pp-ptag'){const ap=b.dataset.a;F(ap?'تعديل وسم السعر':'إضافة وسم سعر',[{k:'app',l:'الوسم (تطبيق التوصيل)',t:'sel',req:1,o:()=>S.apps.filter(x=>!x.deleted).map(x=>[x.id,x.name])},{k:'price',l:'السعر (ر.س)',t:'num',req:1}],ap?{app:ap,price:p.ptags[ap]}:{},v=>{p.ptags=p.ptags||{};if(ap&&ap!==v.app)delete p.ptags[ap];p.ptags[v.app]=+v.price||0;save(p)});
   if(ap){const fb=$('#frm .btns');fb&&fb.insertAdjacentHTML('afterbegin',`<button type="button" class="link danger" id="ptag-del">حذف</button>`);$('#ptag-del').onclick=()=>{delete p.ptags[ap];$('#dlg').close();save(p)}}}
  else if(a==='pp-nutr')F('تعديل القيم الغذائية',[...NUT.map(([k,l,u])=>({k,l:l+' ('+u+')',t:'num'})),{k:'salt',l:'يحتوي على نسبة عالية من الملح',t:'chk'}],{...(p.nutr||{}),cal:(p.nutr||{}).cal??p.cal,salt:!!p.salt},v=>{p.salt=!!v.salt;delete v.salt;p.nutr=v;if(v.cal!==''&&v.cal!=null)p.cal=v.cal;save(p)});
  }catch(err){toast(String(err.message||err),true)}},true);
 // التسعير: سعر الفرع ووسم السعر لتطبيقات التوصيل
 const _po=priceOrder;priceOrder=function(d){const ap=!d.noCharges&&appOf(d.source);
  return _po({...d,lines:(d.lines||[]).map(l=>{if(l.kind==='combo'||l.price!=null)return l;const p=byId('products',l.pid);if(!p)return l;
   if(ap&&p.ptags&&p.ptags[ap.id]!=null)return{...l,price:+p.ptags[ap.id],ptag:1};const bp=p.bprice&&p.bprice[d.branch];return bp!=null?{...l,price:+bp}:l})})};
 // الكاشير: إخفاء غير النشط في الفرع، وتمييز النافذ
 const _pv=VIEWS.pos;if(_pv)VIEWS.pos=function(){const keep=S.products;const b=cart&&cart.branch||BR;S.products=keep.filter(p=>!(p.offIn||[]).includes(b));try{let h=_pv.apply(this,arguments);return h}finally{S.products=keep}};
 // إضافات الكاشير: الحد الأدنى والأقصى والمجاني والافتراضي والمستبعد
 const _ap=addProduct;addProduct=function(pid){const p=byId('products',pid);const b=cart&&cart.branch||BR;if(p&&(p.oos||[]).includes(b))toast('تنبيه: هذا المنتج نافذ من المخزون في هذا الفرع');
  const mods=(p.mods||[]).map(m=>byId('modifiers',m)).filter(Boolean);if(!mods.length||!p.modset)return _ap(pid);
  form=null;$('#dlg').innerHTML=`<form id="modfrm"><h2>${esc(p.name)}</h2>${p.priceMethod==='open'?`<label class="lbl">السعر<input id="open-price" type="number" step="any" required value="${esc(p.price||'')}"></label>`:''}${mods.map((m,mi)=>{const d=ms(p,m);return`<fieldset data-mi="${mi}"><legend>${esc(m.name)} <small class="muted">${d.min?'اختر '+d.min+' على الأقل':''}${d.max?' · حتى '+d.max:''}${d.free?' · '+d.free+' مجاناً':''}</small></legend><div class="multi">${m.options.map((o,oi)=>d.excl.includes(oi)?'':`<label class="chk"><input type="checkbox" name="mod" value="${mi}:${oi}"${d.def.includes(oi)?' checked':''}> ${esc(o.name)} ${o.price?'(+'+money(o.price)+')':''}</label>`).join('')}</div></fieldset>`}).join('')}<div class="btns"><button type="submit">إضافة</button><button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;
  $('#dlg').showModal();$('#modfrm').onsubmit=e=>{e.preventDefault();const sel=[];
   for(let mi=0;mi<mods.length;mi++){const m=mods[mi],d=ms(p,m);const ch=[...document.querySelectorAll(`fieldset[data-mi="${mi}"] [name=mod]:checked`)].map(x=>+x.value.split(':')[1]);
    if(ch.length<d.min){toast(`«${m.name}»: اختر ${d.min} على الأقل`,true);return}if(d.max&&ch.length>d.max){toast(`«${m.name}»: الحد الأقصى ${d.max}`,true);return}
    ch.map(oi=>({...m.options[oi]})).sort((a,b2)=>(+b2.price||0)-(+a.price||0)).forEach((o,k)=>{if(k>=ch.length-d.free)o.price=0;sel.push(o)})}
   if(p.priceMethod==='open'){const v=+$('#open-price').value;if(!(v>=0))return;sel.unshift({name:'سعر مفتوح',price:v-(+p.price||0),item:'',qty:0})}cart.lines.push({kind:'product',pid,qty:1,mods:sel});$('#dlg').close();render()}};
 // حقل الملح في نموذج المنتج
 const pf=CRUD.products.fields;if(!pf.some(f=>f.k==='salt'))pf.splice(pf.findIndex(f=>f.k==='cal')+1,0,{k:'salt',l:'يحتوي على نسبة عالية من الملح',t:'chk',adv:1});
}

/* ===== دورة طلب التحويل: الطلب ← تجهيز أمين المخزن (الكمية المرسلة/لا يوجد) ← إرسال ← استلام الفرع الطالب ===== */
{const C=CRUD.transfers;const sq=l=>l.sent!=null?+l.sent:+l.qty||0;
 const mig=()=>{for(const t of S.transfers||[])if(t.status==='معلق'&&t.sent&&!t.v2){t.status='مرسل';t.v2=1}};
 window.reqTransfer=id=>{const t=byId('transfers',id);if(!t||t.status!=='مسودة')throw new Error('الطلب ليس مسودة');if(t.from===t.to)throw new Error('اختر مستودعًا ووجهة مختلفين');if(!t.lines.length)throw new Error('أضف مواد للطلب');
  if(!t.ref)t.ref=nextRef('TO');t.v2=1;t.status='معلق';t.returned=false;t.requested=localStamp();t.requestedBy=ME;t.lines.forEach(l=>{if(l.sent==null)l.sent=+l.qty||0});t.updated=t.requested;return t};
 window.issueTransfer=id=>{const t=byId('transfers',id);if(!t||t.status!=='معلق')throw new Error('الطلب ليس معلقًا');const L=t.lines.filter(l=>sq(l)>0);if(!L.length)throw new Error('كل الكميات المرسلة صفر. استخدم «إرجاع طلب التحويل» بدلاً من الإرسال');
  t.date=localDate();for(const l of L)move(t.from,l.item,-sq(l),'transfer-out',t.ref);t.status='مرسل';t.sent=localStamp();t.sentBy=ME;t.updated=t.sent;return t};
 window.returnTransferReq=id=>{const t=byId('transfers',id);if(!t||t.status!=='معلق')throw new Error('الطلب ليس معلقًا');t.status='مسودة';t.returned=true;t.returnedBy=ME;t.returnedAt=localStamp();t.updated=t.returnedAt;return t};
 window.receiveTransfer=id=>{const t=byId('transfers',id);if(!t||t.status!=='مرسل')throw new Error('التحويل لم يُرسل بعد');for(const l of t.lines)if(sq(l)>0)move(t.to,l.item,sq(l),'transfer-in',t.ref);t.status='مغلق';t.done=localStamp();t.acceptedBy=ME;t.updated=t.done;return t};
 window.rejectTransfer2=id=>{const t=byId('transfers',id);if(!t||t.status!=='مرسل')throw new Error('التحويل لم يُرسل بعد');for(const l of t.lines)if(sq(l)>0)move(t.from,l.item,sq(l),'transfer-back',t.ref);t.status='مرفوض';t.done=localStamp();t.rejectedBy=ME;t.updated=t.done;return t};
 C.tabs=[['الكل',r=>1],['مسودة',r=>r.status==='مسودة'],['معلق',r=>r.status==='معلق'],['مرسل',r=>r.status==='مرسل'],['مُرجع للتعديل',r=>r.status==='مسودة'&&r.returned],['مرفوض',r=>r.status==='مرفوض'],['مغلق',r=>['مغلق','مكتمل','مقبول'].includes(r.status)]];
 const ac=(l,show,run,msg)=>({l,show,run,msg});
 C.actions=[ac('إرسال الطلب',r=>r.status==='مسودة',id=>reqTransfer(id),'أُرسل الطلب إلى المستودع وينتظر التجهيز'),
  ac('إرسال التحويل',r=>r.status==='معلق',id=>issueTransfer(id),'أُرسل التحويل للفرع الطالب وخُصمت الكميات المرسلة من المستودع'),
  ac('إرجاع طلب التحويل',r=>r.status==='معلق',id=>returnTransferReq(id),'أُرجع الطلب للفرع الطالب للتعديل'),
  ac('استلام',r=>r.status==='مرسل',id=>receiveTransfer(id),'تم الاستلام وأُضيفت الكميات للفرع'),
  ac('رفض',r=>r.status==='مرسل',id=>rejectTransfer2(id),'رُفض التحويل وأُعيدت الكميات للمستودع'),
  ac('إغلاق',r=>r.status==='مقبول',id=>closeTransfer(id),'أُغلق التحويل')];
 C.doc=r=>{const pend=r.status==='معلق';const done=!['مسودة','معلق'].includes(r.status);
  const info=[['المستودع',brName(r.from)],['الوجهة (الفرع الطالب)',brName(r.to)],['تاريخ العمل',r.status==='مسودة'?'':r.date],['المنشئ',r.createdBy],['وقت الطلب',r.requested],['المرسل',r.sentBy],['وقت الإرسال',r.sent],['المستلم',r.acceptedBy||r.rejectedBy],['وقت الاستلام',r.done],...(r.returned?[['أُرجع للتعديل بواسطة',r.returnedBy+' · '+r.returnedAt]]:[]),['تم الإنشاء في',r.created],['عدد الاصناف',r.lines.length],['ملاحظات',r.notes]];
  const cost=l=>(byId('items',l.item)||{}).cost||0;
  return{info,warn:r.returned&&r.status==='مسودة'?'أُرجع هذا الطلب من المستودع للتعديل. راجع الكميات والملاحظات ثم أعد إرسال الطلب':pend&&r.lines.some(l=>sq(l)>stock(l.item,r.from))?'الكمية المرسلة أكثر من المتوفر في المستودع لبعض المواد':'',
   head:['الاسم','كود التعريف','الكمية المطلوبة','الكمية المرسلة','الملاحظة','الكمية المتوفرة','تكلفة الوحدة','إجمالي التكلفة'],
   rows:r.lines.map(l=>[nameOf('items',l.item),iCode(l.item),qTxt(l.item,+l.qty||0),r.status==='مسودة'&&l.sent==null?'—':qTxt(l.item,sq(l)),l.note||(sq(l)===0&&r.status!=='مسودة'?'لا يوجد':'—'),num(stock(l.item,r.from)),money(cost(l)),money(cost(l)*(r.status==='مسودة'?+l.qty||0:sq(l)))])}};
 function sentDlg(id){form=null;const r=byId('transfers',id);const D=$('#dlg');
  D.innerHTML=`<div><h2>تعديل الكميات المرسلة</h2><p class="muted">عدّل الكمية المرسلة لكل مادة. لو المادة غير موجودة اكتب صفر واكتب «لا يوجد» في الملاحظة.</p><div class="qcl">${r.lines.map((l,i)=>{const it=byId('items',l.item)||{};return`<div class="qcc"><h4>${esc(it.name||'')} (${esc(it.code||'')})</h4><div class="muted">المطلوب: ${qTxt(l.item,+l.qty||0)} · المتوفر في المستودع: ${num(stock(l.item,r.from))}</div><div class="grid">
   <label>الكمية المرسلة (${esc(iUnit(l.item))}) <b class="req">*</b><input type="number" step="any" min="0" id="sx-q${i}" value="${sq(l)}"></label><label>الملاحظة<div style="display:flex;gap:6px"><input id="sx-n${i}" value="${esc(l.note||'')}" placeholder="مثال: لا يوجد"><button type="button" class="sm ghost" data-nx="${i}">لا يوجد</button></div></label></div></div>`}).join('')}</div>
   <div class="btns"><button type="button" id="sx-go">حفظ</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></div>`;dlgSize('md');D.showModal();
  D.querySelectorAll('[data-nx]').forEach(b=>b.onclick=()=>{const i=b.dataset.nx;$('#sx-q'+i).value=0;$('#sx-n'+i).value='لا يوجد'});
  $('#sx-go').onclick=()=>{for(let i=0;i<r.lines.length;i++)if(!(+$('#sx-q'+i).value>=0)){toast('أدخل الكمية المرسلة لكل مادة',true);return}
   r.lines.forEach((l,i)=>{l.sent=+$('#sx-q'+i).value||0;l.note=$('#sx-n'+i).value.trim();if(l.sent===0&&!l.note)l.note='لا يوجد'});r.updated=localStamp();persist('transfers');D.close();toast('تم حفظ الكميات المرسلة');render()}}
 {const _dv=docView;docView=function(k,id){let h=_dv(k,id);if(k!=='transfers')return h;const r=byId('transfers',id);if(r&&r.status==='معلق')h=h.replace(/(<h3 class="lth">مواد المخزون<\/h3><div class="btns">)/,`$1<button class="sm" data-act="sentq" data-id="${id}">تعديل الكميات المرسلة</button>`);return h}}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=sentq]');if(!b)return;e.preventDefault();e.stopPropagation();try{sentDlg(b.dataset.id)}catch(err){toast(String(err.message||err),true)}},true);
 const X=CRUD.xfers;const T=r=>S.transfers.find(t=>t.ref===r.moveRef)||{};const si=X.cols.findIndex(c=>c[0]==='الحالة');if(si>=0)X.cols[si]=['الحالة',r=>r.moveType==='transfer-out'&&T(r).status==='مرسل'?'معلق':'مغلق',stc];
 const _r=render;render=function(){try{mig()}catch(e){}return _r.apply(this,arguments)};}

/* ===== التصنيفات: المنتجات والإضافات وخيارات الإضافات مع التفاصيل ===== */
{const C=CRUD.categories;const PR=r=>S.products.filter(p=>p.cat===r.id&&!p.deleted);const MD=r=>[...new Set(PR(r).flatMap(p=>p.mods||[]))].map(m=>byId('modifiers',m)).filter(Boolean);
 const OP=r=>MD(r).flatMap(m=>(m.options||[]).map(o=>({m,o})));const CB=r=>S.combos.filter(c=>c.cat===r.id&&!c.deleted);
 const L=(r,w,n)=>`<a href="#categories/${r.id}/${w}" class="numlnk">${n}</a>`;
 C.cols=[['الاسم',r=>r.name],['الرقم المرجعي',r=>r.code||'—'],['المنتجات',r=>PR(r).length,null,r=>L(r,'p',PR(r).length)],['الإضافات',r=>MD(r).length,null,r=>L(r,'m',MD(r).length)],['خيارات الإضافات',r=>OP(r).length,null,r=>L(r,'o',OP(r).length)],['وجبات الكومبو',r=>CB(r).length,null,r=>L(r,'c',CB(r).length)],['تم الإنشاء',r=>r.created||'—']];
 const T=(h,rows)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="empty">لا توجد بيانات</td></tr>`}</tbody></table></div>`;
 const pl=p=>`<a class="glink" href="#product/${p.id}" data-cl="1">${esc(p.name)}</a>`;
 document.addEventListener('click',e=>{const a=e.target.closest('a[data-cl]');if(a&&$('#dlg').open)$('#dlg').close();const b=e.target.closest('[data-act=catd]');if(!b)return;e.preventDefault();e.stopPropagation();
  const r=byId('categories',b.dataset.id);if(!r)return;const w=b.dataset.w;let t,body;
  if(w==='p'){t='المنتجات';body=T(['الاسم','كود التعريف','السعر','الإضافات','الحالة'],PR(r).map(p=>[pl(p),esc(p.code||''),p.priceMethod==='open'?'سعر مفتوح':money(p.price),esc((p.mods||[]).map(m=>nameOf('modifiers',m)).filter(Boolean).join('، ')||'—'),p.active?'نشط':'غير نشط']))}
  else if(w==='m'){t='الإضافات';body=T(['الإضافة','عدد الخيارات','المنتجات المرتبطة في التصنيف'],MD(r).map(m=>[esc(m.name),(m.options||[]).length,PR(r).filter(p=>(p.mods||[]).includes(m.id)).map(pl).join('، ')]))}
  else if(w==='o'){t='خيارات الإضافات';body=T(['الخيار','الإضافة','السعر','مادة مستهلكة','الكمية'],OP(r).map(({m,o})=>[esc(o.name),esc(m.name),money(+o.price||0),esc(nameOf('items',o.item)||'—'),o.qty?num(o.qty):'—']))}
  else{t='وجبات الكومبو';body=T(['الاسم','كود التعريف','السعر'],CB(r).map(c=>[esc(c.name),esc(c.code||''),money(c.price)]))}
  form=null;const D=$('#dlg');D.innerHTML=`<div><h2>${t}: ${esc(r.name)}</h2><div>${body}</div><div class="btns"><button type="button" class="ghost" data-act="close">إغلاق</button></div></div>`;dlgSize('lg');D.showModal()},true);
 // صفحات كاملة: التصنيف ← المنتجات ← الإضافات ← خيارات الإضافات
 const optRec=o=>o.recipe&&o.recipe.length?o.recipe:o.item?[{item:o.item,qty:o.qty||0}]:[];
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=optrec]');if(!b)return;e.preventDefault();e.stopPropagation();const mm=byId('modifiers',b.dataset.m);const o=mm&&mm.options[+b.dataset.i];if(!o)return;
  openForm('مكونات الخيار: '+o.name,[{k:'lines',l:'المكونات',t:'lines',cols:[{k:'item',l:'المادة',t:'sel',o:itemOpts},{k:'qty',l:'الكمية',t:'num'}]}],{lines:optRec(o).map(l=>({...l}))},v=>{const ls=(v.lines||[]).filter(l=>l.item&&+l.qty>0).map(l=>({item:l.item,qty:+l.qty}));
   if(ls.length===1){o.item=ls[0].item;o.qty=ls[0].qty;delete o.recipe}else if(ls.length){o.recipe=ls;o.item=ls[0].item;o.qty=ls[0].qty}else{delete o.recipe;o.item='';o.qty=0}persist('modifiers');toast('حُفظت مكونات الخيار')})},true);
 document.addEventListener('click',e=>{const a=e.target.closest('a.numlnk[href^="#categories/"],a.numlnk[href^="#modifiers/"],.crumbs2 a');if(!a)return;e.preventDefault();e.stopPropagation();location.hash=a.getAttribute('href').slice(1)},true);
 const NL=(h,n)=>`<a href="#${h}" class="numlnk">${n}</a>`;
 const page=(crumbs,title,back,body,n)=>`<div class="crumbs2">${crumbs.map(([l,h])=>h?`<a href="#${h}">${esc(l)}</a>`:`<b>${esc(l)}</b>`).join('<span>›</span>')}</div>
  <div class="dhead"><a class="btn ghost" href="#${back}">→ رجوع</a><h1>${title}</h1><span class="tag">${n}</span><div class="btns"><input class="cpq" placeholder="بحث..." oninput="this.closest('main').querySelectorAll('tbody tr').forEach(tr=>tr.style.display=tr.textContent.includes(this.value)?'':'none')"></div></div><div class="card list">${body}</div>`;
 const _cv=VIEWS.categories;VIEWS.categories=function(){const p=HP();const r=p[1]&&byId('categories',p[1]);if(!r)return _cv?_cv.apply(this,arguments):crudView('categories');
  const w=p[2]||'p',x=p[3];const base='categories/'+r.id;const cr=[['التصنيفات','categories'],[r.name,base+'/p']];
  if(w==='p'){const ps=PR(r);return page([...cr,['المنتجات']],'منتجات التصنيف: '+esc(r.name),'categories',T(['الاسم','كود التعريف','السعر','الإضافات','خيارات الإضافات','الحالة'],ps.map(q=>{const ms=(q.mods||[]).map(id=>byId('modifiers',id)).filter(Boolean);
    return[pl(q),esc(q.code||'—'),q.priceMethod==='open'?'سعر مفتوح':money(q.price),NL(base+'/m/'+q.id,ms.length),NL(base+'/o/p'+q.id,ms.reduce((a,mm)=>a+(mm.options||[]).length,0)),q.active?'نشط':'غير نشط']})),ps.length)}
  if(w==='m'){const q=x&&byId('products',x);const ms=q?(q.mods||[]).map(id=>byId('modifiers',id)).filter(Boolean):MD(r);
   const crumbs=q?[...cr,['المنتجات',base+'/p'],[q.name,'product/'+q.id],['الإضافات']]:[...cr,['الإضافات']];
   return page(crumbs,q?'إضافات المنتج: '+esc(q.name):'إضافات التصنيف: '+esc(r.name),q?base+'/p':'categories',T(['الإضافة','الرقم المرجعي','عدد الخيارات','المنتجات المرتبطة في التصنيف'],ms.map(mm=>[NL(base+'/o/'+mm.id+(q?'/'+q.id:''),esc(mm.name)),esc(mm.code||'—'),NL(base+'/o/'+mm.id+(q?'/'+q.id:''),(mm.options||[]).length),PR(r).filter(pp=>(pp.mods||[]).includes(mm.id)).map(pl).join('، ')||'—'])),ms.length)}
  if(w==='o'){let rows,crumbs,title,back;
   if(x&&x[0]==='p'&&byId('products',x.slice(1))){const q=byId('products',x.slice(1));rows=(q.mods||[]).map(id=>byId('modifiers',id)).filter(Boolean).flatMap(mm=>(mm.options||[]).map(o=>({m:mm,o})));crumbs=[...cr,['المنتجات',base+'/p'],[q.name,'product/'+q.id],['خيارات الإضافات']];title='خيارات إضافات المنتج: '+esc(q.name);back=base+'/p'}
   else if(x&&byId('modifiers',x)){const mm=byId('modifiers',x);const q=p[4]&&byId('products',p[4]);rows=(mm.options||[]).map(o=>({m:mm,o}));crumbs=q?[...cr,['المنتجات',base+'/p'],[q.name,'product/'+q.id],['الإضافات',base+'/m/'+q.id],[mm.name]]:[...cr,['الإضافات',base+'/m'],[mm.name]];title='خيارات الإضافة: '+esc(mm.name);back=q?base+'/m/'+q.id:base+'/m';var minfo=`<div class="card" style="margin:0 0 16px"><div class="ogrid">${[['الإضافة',esc(mm.name)],['الاسم الثانوي',esc(mm.name2||'—')],['الرقم المرجعي',esc(mm.code||'—')],['عدد الخيارات',(mm.options||[]).length],['المنتجات المرتبطة',S.products.filter(pp=>!pp.deleted&&(pp.mods||[]).includes(mm.id)).length],...(q?(()=>{const d=(q.modset||{})[mm.id]||{};return[['أقل خيارات',d.min??0],['أقصى خيارات',d.max??(mm.options||[]).length],['الخيارات المجانية',d.free??0]]})():[])].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><div class="plinks">${S.products.filter(pp=>!pp.deleted&&(pp.mods||[]).includes(mm.id)).map(pp=>`<a class="glink" href="#product/${pp.id}">${esc(pp.name)}</a>`).join('')}</div></div>`}
   else{rows=OP(r);crumbs=[...cr,['خيارات الإضافات']];title='خيارات إضافات التصنيف: '+esc(r.name);back='categories'}
   const mi=typeof minfo!=='undefined'?minfo:'';return page(crumbs,title,back,mi+T(['الخيار','الإضافة','السعر','التكلفة','المكونات'],rows.map(({m:mm,o})=>[NL(base+'/r/'+mm.id+'/'+mm.options.indexOf(o)+(p[4]&&byId('products',p[4])?'/'+p[4]:''),esc(o.name)),NL(base+'/o/'+mm.id,esc(mm.name)),money(+o.price||0),money(r2(optRec(o).reduce((a,l)=>a+((byId('items',l.item)||{}).cost||0)*(+l.qty||0),0))),optRec(o).map(l=>esc(nameOf('items',l.item))+' × '+num(+l.qty||0)).join('، ')||'—'])),rows.length)}
  if(w==='r'){const mm=byId('modifiers',x);const oi=+p[4];const o=mm&&mm.options[oi];if(!o)return page(cr,'الخيار غير موجود',base+'/m','',0);const q=p[5]&&byId('products',p[5]);
   const rec=optRec(o);const ic=it=>(byId('items',it)||{}).cost||0;const cost=r2(rec.reduce((a,l)=>a+ic(l.item)*(+l.qty||0),0));const pr=+o.price||0;
   const crumbs=q?[...cr,['المنتجات',base+'/p'],[q.name,'product/'+q.id],['الإضافات',base+'/m/'+q.id],[mm.name,base+'/o/'+mm.id+'/'+q.id],[o.name]]:[...cr,['الإضافات',base+'/m'],[mm.name,base+'/o/'+mm.id],[o.name]];
   const info=`<div class="card"><div class="ogrid">${[['الخيار',esc(o.name)],['الإضافة',esc(mm.name)],['السعر',money(pr)],['التكلفة',money(cost)],['الربح',money(r2(pr-cost))],['نسبة التكلفة',pr?(cost/pr*100).toFixed(1)+'%':'—'],['عدد المكونات',rec.length]].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>`;
   const tbl=`<div class="lt" style="padding:14px 16px"><h3>المكونات (الوصفة)</h3>${can('m.manage')||can('modifiers')?`<button class="sm" data-act="optrec" data-m="${mm.id}" data-i="${oi}">تعديل المكونات</button>`:''}</div>`+T(['المادة','كود التعريف','الوحدة','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rec.map(l=>{const it=byId('items',l.item)||{};return[it.id?`<a href="#item/${it.id}">${esc(it.name)}</a>`:'—',esc(it.code||''),esc(it.unit||''),num(+l.qty||0),money(ic(l.item)),money(r2(ic(l.item)*(+l.qty||0)))]}));
   return page(crumbs,'خيار الإضافة: '+esc(o.name),q?base+'/o/'+mm.id+'/'+q.id:base+'/o/'+mm.id,info+'</div><div class="card list" style="margin-top:16px">'+tbl,rec.length)}
  const cb=CB(r);return page([...cr,['وجبات الكومبو']],'وجبات الكومبو: '+esc(r.name),'categories',T(['الاسم','كود التعريف','السعر'],cb.map(c=>[esc(c.name),esc(c.code||''),money(c.price)])),cb.length)};
 // صفحات الإضافات: الخيارات والمنتجات المرتبطة وصفحة الخيار
 const MC=CRUD.modifiers;const LP=mm=>S.products.filter(pp=>!pp.deleted&&(pp.mods||[]).includes(mm.id));
 MC.cols=MC.cols.map(c=>c[0]==='خيارات'?['خيارات',r=>(r.options||[]).length,null,r=>`<a href="#modifiers/${r.id}" class="numlnk">${(r.options||[]).length}</a>`]:c[0]==='المنتجات المرتبطه'?['المنتجات المرتبطه',r=>LP(r).length,null,r=>`<a href="#modifiers/${r.id}/p" class="numlnk">${LP(r).length}</a>`]:c);
 const icst=i=>(byId('items',i)||{}).cost||0;const oc=o=>r2(optRec(o).reduce((a,l)=>a+icst(l.item)*(+l.qty||0),0));
 const _mv=VIEWS.modifiers;VIEWS.modifiers=function(){const p=HP();const mm=p[1]&&byId('modifiers',p[1]);if(!mm)return _mv?_mv.apply(this,arguments):crudView('modifiers');
  const base='modifiers/'+mm.id;const cr=[['الإضافات','modifiers'],[mm.name,base]];const lp=LP(mm);
  if(p[2]==='p')return page([...cr,['المنتجات المرتبطة']],'المنتجات المرتبطة بالإضافة: '+esc(mm.name),base,T(['المنتج','التصنيف','السعر','تكلفة المنتج','أقل خيارات','أقصى خيارات','الخيارات المجانية'],lp.map(q=>{const d=(q.modset||{})[mm.id]||{};return[pl(q),esc(nameOf('categories',q.cat)||'—'),q.priceMethod==='open'?'سعر مفتوح':money(q.price),money(productCost(q.id)),d.min??0,d.max??(mm.options||[]).length,d.free??0]})),lp.length);
  if(p[2]==='r'){const oi=+p[3];const o=mm.options[oi];if(!o)return page(cr,'الخيار غير موجود',base,'',0);const rec=optRec(o);const cost=oc(o);const pr=+o.price||0;
   const info=`<div class="card"><div class="ogrid">${[['الخيار',esc(o.name)],['الإضافة',esc(mm.name)],['السعر',money(pr)],['التكلفة',money(cost)],['الربح',money(r2(pr-cost))],['نسبة التكلفة',pr?(cost/pr*100).toFixed(1)+'%':'—'],['عدد المكونات',rec.length]].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>`;
   const tbl=`<div class="lt" style="padding:14px 16px"><h3>المكونات (الوصفة)</h3><button class="sm" data-act="optrec" data-m="${mm.id}" data-i="${oi}">تعديل المكونات</button></div>`+T(['المادة','كود التعريف','الوحدة','الكمية','تكلفة الوحدة','إجمالي التكلفة'],rec.map(l=>{const it=byId('items',l.item)||{};return[it.id?`<a href="#item/${it.id}">${esc(it.name)}</a>`:'—',esc(it.code||''),esc(it.unit||''),num(+l.qty||0),money(icst(l.item)),money(r2(icst(l.item)*(+l.qty||0)))]}));
   return page([...cr,[o.name]],'خيار الإضافة: '+esc(o.name),base,info+'</div><div class="card list" style="margin-top:16px">'+tbl,rec.length)}
  const info=`<div class="card" style="margin:0 0 16px"><div class="ogrid">${[['الإضافة',esc(mm.name)],['الاسم الثانوي',esc(mm.name2||'—')],['الرقم المرجعي',esc(mm.code||'—')],['عدد الخيارات',(mm.options||[]).length],['المنتجات المرتبطة',`<a href="#${base}/p" class="numlnk">${lp.length}</a>`]].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div><div class="plinks">${lp.map(q=>`<a class="glink" href="#product/${q.id}">${esc(q.name)}</a>`).join('')}</div></div>`;
  return page([...cr,['الخيارات']],'خيارات الإضافة: '+esc(mm.name),'modifiers',info+T(['الخيار','السعر','التكلفة','الربح','المكونات'],(mm.options||[]).map((o,oi)=>[NL(base+'/r/'+oi,esc(o.name)),money(+o.price||0),money(oc(o)),money(r2((+o.price||0)-oc(o))),optRec(o).map(l=>esc(nameOf('items',l.item))+' × '+num(+l.qty||0)).join('، ')||'—'])),(mm.options||[]).length)};
}

/* ===== التقارير مثل فودكس: صفحات رئيسية بالبطاقات + صفحة تقرير بشريط أدوات ===== */
{RTABS['r-inv'].push('التحويلات');RTABS['r-biz'].push('قائمة فواتير هيئة الزكاة');RTITLE['r-cost']='تقارير التحليلات';
 {const g=NAV.find(x=>x[0]==='التقارير');if(g){const p=g[1].find(x=>x[0]==='r-pay');if(p)p[2]=1;const c=g[1].find(x=>x[0]==='r-cost');if(c)c[1]='تقارير التحليلات'}}
 // تجميع زمني إضافي
 const q=o=>o.date.slice(0,4)+' - الربع '+(Math.floor((+o.date.slice(5,7)-1)/3)+1);
 GB.push(['quarter','الربع',q],['year','سنة',o=>o.date.slice(0,4)],['dom','يوم من الشهر',o=>String(+o.date.slice(8,10)).padStart(2,'0')]);TIMEK.push('quarter','year','dom');
 const TIMES=[['','بدون'],['day','يوم'],['week','الأسبوع'],['month','شهر'],['quarter','الربع'],['year','سنة'],['hour','ساعات اليوم'],['dow','يوم من الأسبوع'],['dom','يوم من الشهر']];
 const DIMS=[['app','التطبيق'],['branch','الفرع'],['createdBy','الكاشير'],['category','التصنيف'],['product','المنتج'],['customer','العميل'],['zone','منطقة التوصيل'],['type','نوع الطلب'],['promo','عرض ترويجي'],['source','مصدر الطلب']];
 if(!GB.some(g=>g[0]==='app'))GB.push(['app','التطبيق',o=>{const a=appOf(o.source);return a?a.name:'بدون تطبيق'}]);
 const HUBS={'r-sales':[['تقارير المبيعات','r-sales/0'],['تقارير المدفوعات','r-pay/0']],
  'r-inv':[['مستويات المخزون','r-inv/0'],['حركة المخزون','r-inv/1'],['تاريخ المخزون','r-inv/2'],['طلبات الشراء','r-inv/3'],['طلبات التحويل','r-inv/4'],['التحويلات','r-inv/7'],['الشراء','r-inv/5'],['تاريخ تعديل التكلفة','r-inv/6']],
  'r-biz':[['الضرائب','r-biz/0'],['أيام العمل','r-biz/2'],['الإلغاءات والمرتجعات','r-biz/1'],['قائمة فواتير هيئة الزكاة','r-biz/6'],['ملخص فواتير هيئة الزكاة','r-biz/3'],['تطبيقات التوصيل','r-biz/5']],
  'r-cost':[['تحليل القائمة','r-cost/0'],['تحليل تكلفة المخزون','r-cost/5'],['تحليل الفروع','r-cost/4'],['سرعة الخدمة','r-biz/4'],['تكلفة المنتجات','r-cost/1'],['تكلفة خيارات الإضافات','r-cost/3'],['تكلفة مواد المخزون','r-cost/2'],['الهدر','r-cost/6']]};
 const HUBOF=k=>k==='r-pay'?'r-sales':k;
 const CHV='<svg class="chv" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
 const hub=k=>`<div class="head"><h1>${RTITLE[k]}</h1></div><div class="rhub">${HUBS[k].map(([l,h])=>`<a class="rcard" href="#${h}"><span>${l}</span>${CHV}</a>`).join('')}</div>`;
 // نطاقات التاريخ
 const ld=d=>localDate(d);const D0=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
 const PRE=[['اليوم',()=>{const a=D0();return[ld(a),ld(a)]}],['الأمس',()=>{const a=D0();a.setDate(a.getDate()-1);return[ld(a),ld(a)]}],['هذا الأسبوع',()=>{const a=D0();a.setDate(a.getDate()-a.getDay());const b=new Date(a);b.setDate(b.getDate()+6);return[ld(a),ld(b)]}],
  ['الأسبوع السابق',()=>{const a=D0();a.setDate(a.getDate()-a.getDay()-7);const b=new Date(a);b.setDate(b.getDate()+6);return[ld(a),ld(b)]}],['هذا الشهر',()=>{const a=D0();a.setDate(1);const b=new Date(a.getFullYear(),a.getMonth()+1,0);return[ld(a),ld(b)]}],
  ['الشهر السابق',()=>{const a=D0();a.setDate(1);a.setMonth(a.getMonth()-1);const b=new Date(a.getFullYear(),a.getMonth()+1,0);return[ld(a),ld(b)]}],['هذه السنة',()=>{const y=new Date().getFullYear();return[y+'-01-01',y+'-12-31']}]];
 ui.hcols=ui.hcols||{};ui.rsort=ui.rsort||{};
 const numv=s=>{const t=String(s).replace(/[^\d.\-]/g,'');return t&&!isNaN(+t)?+t:null};
 function shapeTable(root,key){const t=root.querySelector('table');if(!t)return;const ths=[...t.querySelectorAll('thead th')];const hid=new Set(ui.hcols[key]||[]);const srt=ui.rsort[key];
  ths.forEach((th,i)=>{th.dataset.ci=i;th.classList.add('srt');th.dataset.act='rsort';th.dataset.key=key;th.insertAdjacentHTML('beforeend',`<i class="sind">${srt&&srt.i===i?(srt.d>0?'▲':'▼'):'○'}</i>`)});
  const tb=t.querySelector('tbody');if(srt&&tb){const rows=[...tb.rows].filter(r=>!r.querySelector('.empty'));rows.sort((a,b)=>{const x=a.cells[srt.i]?a.cells[srt.i].textContent:'',y=b.cells[srt.i]?b.cells[srt.i].textContent:'';const nx=numv(x),ny=numv(y);return srt.d*(nx!=null&&ny!=null?nx-ny:x.localeCompare(y,'ar'))});rows.forEach(r=>tb.appendChild(r))}
  const idx=ths.map((th,i)=>hid.has(th.firstChild?th.firstChild.textContent.trim():'')?i:-1).filter(i=>i>=0);
  if(idx.length)t.querySelectorAll('tr').forEach(tr=>{[...idx].sort((a,b)=>b-a).forEach(i=>{if(tr.cells[i]&&!tr.cells[i].hasAttribute('colspan'))tr.deleteCell(i)})});
  t.querySelector('tfoot tr')?.classList.add('tot')}
 function colMenu(key,heads){const hid=new Set(ui.hcols[key]||[]);return `<details class="dd colm"><summary class="btn ghost round" title="الأعمدة" aria-label="الأعمدة">＋</summary><div class="menu"><label class="chk"><input type="checkbox" data-act="colall" data-key="${key}"${hid.size?'':' checked'}> ${hid.size?'تحديد الكل':'إلغاء تحديد الكل'}</label>${heads.map((h,i)=>`<label class="chk"><input type="checkbox" data-act="colt" data-key="${key}" data-h="${esc(h)}"${hid.has(h)?'':' checked'}${i===0?' disabled':''}> ${esc(h)}</label>`).join('')}</div></details>`}
 function customBody(k,ti,F){const to=F.to||'9999';const inR=d=>String(d||'').slice(0,10)>=F.from&&String(d||'').slice(0,10)<=to;const br=F.branch||BR;
  if(k==='r-inv'&&ti===7){const rs=S.transfers.filter(t=>t.sent&&inR(t.sent)&&(!br||t.from===br||t.to===br)).flatMap(t=>t.lines.map(l=>{const it=byId('items',l.item)||{};const s=l.sent!=null?+l.sent:+l.qty||0;const rec=['مغلق','مقبول','مكتمل'].includes(t.status)?s:0;return[esc(it.name||''),esc(it.code||''),esc(it.barcode||'—'),esc(it.sunit||it.unit||''),esc(nameOf('branches',t.from)),esc(nameOf('branches',t.to)),esc(t.ref||''),num(+l.qty||0),num(s),num(rec),esc(l.note||'—'),esc(t.status)]}));
   return table(['الاسم','كود التعريف','باركود','وحدة التخزين','من','إلى','الرقم المرجعي','الكمية المطلوبة','الكمية المرسلة','الكمية المستلمة','الملاحظة','الحالة'],rs)}
  if(k==='r-biz'&&ti===6){const rs=S.invoices.filter(v=>inR(v.date)&&(!br||v.branch===br)).slice().reverse();return table(['رقم الفاتورة','النوع','مرجع الطلب','الفرع','التاريخ','صافي المبلغ','الضريبة','الإجمالي','الحالة'],rs.map(v=>[v.num,v.kind,v.order||'—',nameOf('branches',v.branch),v.date,money(v.net),money(v.tax),money(v.total),v.status]),['المجموع','','','','',money(rs.reduce((a,v)=>a+(v.kind==='إشعار دائن'?-1:1)*v.net,0)),money(rs.reduce((a,v)=>a+(v.kind==='إشعار دائن'?-1:1)*v.tax,0)),money(rs.reduce((a,v)=>a+(v.kind==='إشعار دائن'?-1:1)*v.total,0)),''])}
  if(window.__rbody){const x=window.__rbody(k,ti,F,inR,br);if(x)return x}
  return null}
 let S_REAL=null;const S0b=()=>(S_REAL||S).branches;
 const SCOPE={orders:'branch',moves:'branch',purchases:'branch',purchasing:'branch',cadjust:'branch',qadjust:'branch',waste:'branch',invoices:'branch',counts:'branch',productions:'branch',shifts:'branch',spots:'branch',branches:'id'};
 function repPage(k,ti){const F=ui.flt[k]||(ui.flt[k]={});const bs=(F.brs||[]).filter(id=>S.branches.some(b=>b.id===id));if(bs.length<2){if(bs.length===1){F.branch=bs[0]}delete F.brs;return repPage0(k,ti)}
  const set=new Set(bs),S0=S,n=Object.assign({},S0);for(const[c,f]of Object.entries(SCOPE))if(Array.isArray(S0[c]))n[c]=S0[c].filter(r=>set.has(r[f]));n.transfers=(S0.transfers||[]).filter(t=>set.has(t.from)||set.has(t.to));
  delete F.branch;const B0=BR;BR='';S_REAL=S0;S=n;try{return repPage0(k,ti)}finally{S=S0;S_REAL=null;BR=B0}}
 function repPage0(k,ti){const F=ui.flt[k]||(ui.flt[k]={});if(!F.from){const[a,b]=PRE[4][1]();F.from=a;F.to=b}
  const real=Math.min(ti,RTABS[k].length-1);ui.tabs[k]=ti<RTABS[k].length&&!customBody(k,ti,F)?ti:0;
  let dim='',tm='';if(k==='r-sales'){const by=F.by||'branch';[dim,tm]=by.includes('|')?by.split('|'):TIMEK.includes(by)?['',by]:[by,''];if(!dim&&!tm)dim='branch';
   if(dim&&tm){const g1=GB.find(x=>x[0]===dim),g2=GB.find(x=>x[0]===tm);if(g1&&g1[2]&&g2&&!GB.some(x=>x[0]===by))GB.push([by,g1[1]+' · '+g2[1],o=>g1[2](o)+' · '+g2[2](o)])}}
  const html=repView(k);const T=document.createElement('template');T.innerHTML=html;const R=T.content;
  const card=R.querySelector('.card.list');const fb=card&&card.querySelector('[data-act=flt]');const chips=card&&card.querySelector('.chips');
  let body;const cb=customBody(k,ti,F);
  if(cb){const t2=document.createElement('template');t2.innerHTML=cb;body=t2.content}else{body=document.createDocumentFragment();if(card){card.querySelector('.lt')?.remove();card.querySelector('.chips')?.remove();card.querySelector('.rtools')?.remove();[...card.childNodes].forEach(n=>body.appendChild(n))}}
  const key=k+'/'+ti;const wrap=document.createElement('div');wrap.appendChild(body);shapeTable(wrap,key);
  const heads=[...(wrap.querySelectorAll('table thead th'))].map(th=>th.firstChild?th.firstChild.textContent.trim():'');const allHeads=[...new Set([...heads,...(ui.hcols[key]||[])])];
  const title=k==='r-sales'?`المبيعات حسب <select id="rp-dim" class="tsel">${DIMS.map(([v,l])=>`<option value="${v}"${v===dim?' selected':''}>${l}</option>`).join('')}</select>`:k==='r-pay'?'المدفوعات':esc(RTABS[k][real]||RTABS[k][0]);
  const hl=(HUBS[HUBOF(k)]||[]).find(x=>x[1]===k+'/'+ti);const lbl=k==='r-sales'||k==='r-pay'?null:hl?hl[0]:null;
  const brs=S.branches.filter(b=>!b.deleted);
  const tools=`<div class="dwrap"><button class="ghost" data-act="rdate">${esc(F.from)} - ${esc(F.to||F.from)}</button></div>
   ${(()=>{const all=S0b().filter(b=>!b.deleted);const sel=F.brs&&F.brs.length?F.brs:F.branch?[F.branch]:[];const lb=!sel.length?'كل الفروع':sel.length===1?(all.find(b=>b.id===sel[0])||{}).name||'فرع':sel.length+' فروع';
    return `<details class="brm"><summary class="rsel">${esc(lb)}</summary><div class="menu"><label class="chk"><input type="checkbox" data-act="brall"${sel.length?'':' checked'}> كل الفروع</label>${all.map(b=>`<label class="chk"><input type="checkbox" data-act="brt" data-id="${b.id}"${sel.includes(b.id)?' checked':''}> ${esc(b.name)}${b.code?' ('+esc(b.code)+')':''}</label>`).join('')}</div></details>`})()}
   ${k==='r-sales'||k==='r-pay'?`<label class="rsl">تجميع بـ <select id="rp-time" class="rsel">${TIMES.filter(t=>k==='r-sales'||['','day','month'].includes(t[0])).map(([v,l])=>`<option value="${v}"${v===(k==='r-pay'?(['day','month'].includes(F.by)?F.by:''):tm)?' selected':''}>${l}</option>`).join('')}</select></label>`:''}
   ${ioMenu([['csvtbl','تصدير الجدول (نسخ CSV)'],['print','طباعة']])}`;
  const showChart=k==='r-sales'||k==='r-pay';
  return `<a class="rback" href="#${HUBOF(k)}">→ رجوع</a><div class="head rhead"><h1>${lbl||title} <span class="qh" title="اختر الفترة والفروع ثم صفِّ النتائج">?</span></h1><div class="btns">${tools}</div></div>
   <div class="rbtns">${showChart?`<button data-act="chart" data-k="${k}">${ui.chart[k]?'إخفاء الرسم البياني':'عرض الرسم البياني'}</button>`:''}<button class="ghost" data-act="print">طباعة</button></div>
   ${k==='r-inv'&&real===1&&ui.mvc?`<div class="tabs ul">${[['','الكل',ui.mvc.all],['move','المتحركة',ui.mvc.move],['still','غير المتحركة',ui.mvc.all-ui.mvc.move]].map(([v,l,n])=>`<button data-act="rmv" data-v="${v}" class="${(F.mv||'')===v?'on':''}">${l} <span class="cnt">${n}</span></button>`).join('')}</div>`:''}<div class="card list"><div class="lt"><span></span><div class="btns">${fb?fb.outerHTML:''}${colMenu(key,allHeads)}</div></div>${chips?(chips.querySelectorAll('[data-f=from],[data-f=to]').forEach(x=>x.closest('.chip').remove()),chips.querySelector('.chip')?chips.outerHTML:''):''}${wrap.innerHTML}</div>`}
 window.__HUBS=HUBS;for(const k of Object.keys(HUBS))VIEWS[k]=()=>{const p=HP();return p[1]==null||p[1]===''?hub(k):repPage(k,+p[1]||0)};
 VIEWS['r-pay']=()=>repPage('r-pay',0);
 // الأحداث
 document.addEventListener('change',e=>{const t=e.target;const k=route();if(!/^r-/.test(k))return;const F=ui.flt[k]||(ui.flt[k]={});
  if(t.dataset.act==='brall'||t.dataset.act==='brt'){let sel=F.brs&&F.brs.length?[...F.brs]:F.branch?[F.branch]:[];if(t.dataset.act==='brall')sel=[];else{sel=sel.filter(x=>x!==t.dataset.id);if(t.checked)sel.push(t.dataset.id)}
   delete F.branch;delete F.brs;if(sel.length===1)F.branch=sel[0];else if(sel.length>1)F.brs=sel;render();setTimeout(()=>{const d=$('.brm');if(d)d.open=true},0)}
  else if(t.id==='rp-dim'||t.id==='rp-time'){if(k==='r-pay'){F.by=$('#rp-time').value||'method'}else{const d=$('#rp-dim').value,tm=$('#rp-time').value;F.by=tm&&!['category','product'].includes(d)?d+'|'+tm:d}render()}
  else if(t.dataset.act==='colt'||t.dataset.act==='colall'){const key=t.dataset.key;let h=new Set(ui.hcols[key]||[]);
   if(t.dataset.act==='colall'){const all=[...t.closest('.menu').querySelectorAll('[data-act=colt]')].map(x=>x.dataset.h).slice(1);h=h.size?new Set():new Set(all)}else{t.checked?h.delete(t.dataset.h):h.add(t.dataset.h)}
   ui.hcols[key]=[...h];render();setTimeout(()=>{const d=$('.colm');if(d)d.open=true},0)}},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=rmv]');if(!b)return;e.preventDefault();e.stopPropagation();const F=ui.flt[route()]||{};F.mv=b.dataset.v;if(!F.mv)delete F.mv;render()},true);
 document.addEventListener('click',e=>{const th=e.target.closest('th[data-act=rsort]');if(th){const key=th.dataset.key,i=+th.dataset.ci;const s=ui.rsort[key];ui.rsort[key]=s&&s.i===i?(s.d>0?{i,d:-1}:null):{i,d:1};if(!ui.rsort[key])delete ui.rsort[key];render();return}
  const b=e.target.closest('[data-act=rdate],[data-pre],#rd-go');if(!b)return;e.preventDefault();e.stopPropagation();const k=route();const F=ui.flt[k]||(ui.flt[k]={});
  if(b.dataset.act==='rdate'){const w=b.parentNode;const ex=w.querySelector('.dpop');if(ex){ex.remove();return}w.insertAdjacentHTML('beforeend',`<div class="dpop"><div class="dpre">${PRE.map(([l],i)=>`<button type="button" class="ghost sm" data-pre="${i}">${l}</button>`).join('')}</div><div class="dcus"><label>من<input type="date" id="rd-f" value="${esc(F.from||'')}"></label><label>إلى<input type="date" id="rd-t" value="${esc(F.to||'')}"></label><button type="button" id="rd-go">تطبيق</button></div></div>`)}
  else if(b.dataset.pre!=null){const[a,c]=PRE[+b.dataset.pre][1]();F.from=a;F.to=c;render()}
  else{const a=$('#rd-f').value,c=$('#rd-t').value;if(!a){toast('اختر تاريخ البداية',true);return}F.from=a;F.to=c&&c>=a?c:a;render()}},true);
}

/* ===== الورديات والصندوق + الإكراميات + صلاحيات التحويل + إدارة البيانات ===== */
if(!KEYS.includes('shifts'))KEYS.push('shifts');
{const ensure=()=>{if(!S.shifts)S.shifts=[]};
 CFG.pos[2].push({k:'reqShift',l:'إلزام فتح الوردية قبل البيع',t:'chk',def:true,h:'لا يمكن إتمام أي طلب من شاشة الكاشير قبل فتح وردية للمستخدم في الفرع'});
 const reqShift=()=>cfg('pos').reqShift!==false;
 const myShift=b=>(S.shifts||[]).find(s=>s.status==='مفتوحة'&&s.user===ME&&s.branch===b);
 const cashOf=o=>(o.pay||[]).filter(x=>isCash(x.method)).reduce((a,x)=>a+(+x.amount||0),0);
 const calc=sh=>{const os=S.orders.filter(o=>o.shift===sh.id);const sales=os.reduce((a,o)=>a+cashOf(o),0);
  const ref=S.orders.filter(o=>o.retShift===sh.id).reduce((a,o)=>a+(o.total?cashOf(o)/o.total*(o.refund||0):0),0);
  const tips=os.filter(o=>o.tip&&isCash(o.tipMethod||'')).reduce((a,o)=>a+(+o.tip||0),0);
  const cin=sh.ops.filter(x=>x.type==='إيداع').reduce((a,x)=>a+x.amount,0),cout=sh.ops.filter(x=>x.type==='سحب').reduce((a,x)=>a+x.amount,0);
  const all=os.reduce((a,o)=>a+(o.status==='تم'?o.total:0),0);
  return{n:os.length,sales:r2(sales),ref:r2(ref),tips:r2(tips),cin:r2(cin),cout:r2(cout),all:r2(all),exp:r2(sh.openCash+sales-ref+tips+cin-cout)}};
 window.__shiftCalc=calc;
 const openDlg=b=>{openForm('فتح الوردية',[{k:'cash',l:'النقدية الافتتاحية في الصندوق (ر.س)',t:'num',req:1,def:0,h:'المبلغ الموجود في الدرج عند بداية الوردية'}],{cash:0},v=>{ensure();if(myShift(b))throw new Error('لديك وردية مفتوحة بالفعل');
   S.shifts.push({id:uid(),ref:nextRef('SH'),branch:b,user:ME,opened:localStamp(),openCash:+v.cash||0,ops:[],status:'مفتوحة'});persist('shifts','meta');toast('تم فتح الوردية')})};
 const opsDlg=sh=>openForm('عملية صندوق',[{k:'type',l:'النوع',t:'sel',req:1,o:()=>[['إيداع','إيداع نقدية'],['سحب','سحب نقدية']],def:'سحب'},{k:'amount',l:'المبلغ (ر.س)',t:'num',req:1},{k:'reason',l:'السبب',t:'sel',o:()=>S.reasons.filter(r=>r.kind==='الصندوق'&&!r.deleted).map(r=>[r.name,r.name])},{k:'note',l:'ملاحظات'}],{type:'سحب'},v=>{if(!(+v.amount>0))throw new Error('أدخل مبلغاً صحيحاً');
   sh.ops.push({id:uid(),type:v.type,amount:+v.amount,reason:v.reason||'',note:v.note||'',at:localStamp(),by:ME});persist('shifts');toast(v.type==='إيداع'?'تم إيداع النقدية':'تم سحب النقدية')});
 const closeDlg=sh=>{const c=calc(sh);openForm('قفل الوردية',[{k:'counted',l:'النقدية الفعلية في الصندوق (ر.س)',t:'num',req:1,h:'عدّ النقدية الموجودة في الدرج الآن'},{k:'note',l:'ملاحظات',t:'area'}],{},v=>{sh.counted=+v.counted||0;sh.expected=c.exp;sh.diff=r2(sh.counted-c.exp);sh.note=v.note||'';sh.closed=localStamp();sh.closedBy=ME;sh.status='مغلقة';persist('shifts');toast('أُغلقت الوردية · الفرق '+money(sh.diff))},0,
   `<div class="shsum">${[['النقدية الافتتاحية',sh.openCash],['المبيعات النقدية',c.sales],['المرتجعات النقدية',-c.ref],['الإكراميات النقدية',c.tips],['الإيداعات',c.cin],['السحوبات',-c.cout]].map(([l,v])=>`<div><span>${l}</span><b>${money(v)}</b></div>`).join('')}<div class="tot"><span>النقدية المتوقعة</span><b>${money(c.exp)}</b></div></div>`)};
 // شريط الوردية في الكاشير
 const _pv=VIEWS.pos;VIEWS.pos=function(){ensure();const h=_pv.apply(this,arguments);const b=cart.branch||BR;const sh=myShift(b);
  const bar=sh?`<div class="shbar on"><span class="dotg"></span><b>الوردية مفتوحة</b><span class="muted">${esc(sh.ref)} · منذ ${esc(sh.opened.slice(11))} · النقدية المتوقعة ${money(calc(sh).exp)}</span><span class="sp"></span><button class="sm ghost" data-act="shops" data-id="${sh.id}">عمليات الصندوق</button><button class="sm danger" data-act="shclose" data-id="${sh.id}">قفل الوردية</button></div>`
   :`<div class="shbar"><b>لا توجد وردية مفتوحة</b><span class="muted">${reqShift()?'افتح الوردية لتبدأ البيع':'البيع متاح بدون وردية حسب الإعدادات'}</span><span class="sp"></span><button class="sm" data-act="shopen" data-b="${b}">فتح الوردية</button></div>`;
  return bar+h};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=shopen],[data-act=shops],[data-act=shclose]');if(!b)return;e.preventDefault();e.stopPropagation();ensure();
  try{const a=b.dataset.act;if(a==='shopen')openDlg(b.dataset.b||cart.branch||BR);else{const sh=S.shifts.find(x=>x.id===b.dataset.id);if(!sh)return;a==='shops'?opsDlg(sh):closeDlg(sh)}}catch(err){toast(String(err.message||err),true)}},true);
 window.addEventListener('click',e=>{const b=e.target.closest('[data-act=checkout],[data-act=pdone]');if(!b||!location.hash.startsWith('#pos')||!reqShift())return;ensure();const br=cart.branch||BR;if(myShift(br))return;
  e.preventDefault();e.stopImmediatePropagation();if($('#dlg').open)$('#dlg').close();toast('افتح الوردية أولاً: أدخل النقدية الافتتاحية ثم أكمل الطلب',true);openDlg(br)},true);
 // ربط الطلب بالوردية + الإكرامية
 const _po=placeOrder;placeOrder=function(d){ensure();let sh=null;if(!GUARD_OFF&&!d.date&&!d.noCharges){sh=myShift(d.branch);if(!sh&&reqShift()&&location.hash.startsWith('#pos'))throw new Error('افتح الوردية أولاً من شريط الوردية أعلى شاشة الكاشير')}
  const tip=typeof pay!=='undefined'&&pay&&+pay.tip>0?r2(+pay.tip):0;const tm=tip?((pay.lines&&pay.lines[0]&&pay.lines[0].method)||pay.method):'';
  const o=_po.apply(this,arguments);if(o){if(sh)o.shift=sh.id;if(tip){o.tip=tip;o.tipMethod=tm}}return o};
 const _ro=returnOrder;returnOrder=function(id){const r=_ro.apply(this,arguments);const o=byId('orders',id);if(o){const sh=myShift(o.branch);if(sh)o.retShift=sh.id}return r};
 const _pd=payDialog;payDialog=function(){_pd.apply(this,arguments);const s=$('#dlg .paydlg .sum');if(s&&!$('#pay-tip')){s.insertAdjacentHTML('beforebegin',`<label class="lbl">إكرامية (اختياري)<input id="pay-tip" type="number" step="any" min="0" inputmode="decimal" value="${pay&&pay.tip?pay.tip:''}" placeholder="0"></label>`);$('#pay-tip').oninput=e=>{pay.tip=+e.target.value||0}}};
 // التقارير: الورديات، عمليات الصندوق، الإكراميات
 RTABS['r-biz'].push('ورديات الموظفين','عمليات الصندوق','الإكراميات');const H=window.__HUBS['r-biz'];H.splice(1,0,['الإكراميات','r-biz/9'],['ورديات الموظفين','r-biz/7'],['عمليات الصندوق','r-biz/8']);
 window.__rbody=(k,ti,F,inR,br)=>{if(k!=='r-biz'||ti<7)return null;ensure();
  if(ti===7){const rs=S.shifts.filter(s=>inR(s.opened)&&(!br||s.branch===br)).slice().reverse();return table(['المرجع','الفرع','المستخدم','وقت الفتح','وقت الإغلاق','الحالة','عدد الطلبات','إجمالي المبيعات','النقدية الافتتاحية','المبيعات النقدية','المرتجعات النقدية','الإكراميات النقدية','الإيداعات','السحوبات','النقدية المتوقعة','النقدية الفعلية','الفرق'],
   rs.map(s=>{const c=calc(s);return[s.ref,nameOf('branches',s.branch),s.user,s.opened,s.closed||'—',s.status,c.n,money(c.all),money(s.openCash),money(c.sales),money(c.ref),money(c.tips),money(c.cin),money(c.cout),money(s.status==='مغلقة'?s.expected:c.exp),s.status==='مغلقة'?money(s.counted):'—',s.status==='مغلقة'?money(s.diff):'—']}))}
  if(ti===8){const rs=S.shifts.filter(s=>!br||s.branch===br).flatMap(s=>s.ops.filter(x=>inR(x.at)).map(x=>[s.ref,nameOf('branches',s.branch),x.type,money(x.amount),x.reason||'—',x.note||'—',x.by,x.at])).reverse();
   return table(['الوردية','الفرع','النوع','المبلغ','السبب','ملاحظات','بواسطة','الوقت'],rs)}
  const os=S.orders.filter(o=>o.tip&&inR(o.date)&&(!br||o.branch===br));const m={};os.forEach(o=>{const key=o.createdBy||ME;const x=m[key]||(m[key]={u:key,n:0,t:0,cash:0});x.n++;x.t+=o.tip;if(isCash(o.tipMethod||''))x.cash+=o.tip});
  return table(['الموظف','عدد الطلبات','إجمالي الإكراميات','نقدية','غير نقدية'],Object.values(m).map(x=>[x.u,x.n,money(x.t),money(x.cash),money(x.t-x.cash)]),['المجموع',os.length,money(os.reduce((a,o)=>a+o.tip,0)),'',''])};
 // صلاحيات خطوات التحويل
 const G=PGROUPS.find(g=>g[0]==='صلاحيات المخزون');G[1].push(['tr.issue','تجهيز وإرسال التحويلات وإرجاع الطلبات (أمين المخزن)',['transfers','act.tr.issue']],['tr.recv','استلام ورفض التحويلات (الفرع الطالب)',['transfers','act.tr.recv']]);PGR['tr.issue']=['transfers','act.tr.issue'];PGR['tr.recv']=['transfers','act.tr.recv'];
 const ubOK=b=>{const ub=userBranches();return!ub||ub.includes(b)};
 const C=CRUD.transfers;const guard=(i,perm,side,msg)=>{const a=C.actions[i];if(!a||a._g)return;const run=a.run,show=a.show;a._g=1;
  a.show=r=>show(r)&&can(perm)&&ubOK(r[side]);a.run=id=>{const r=byId('transfers',id);if(!can(perm))throw new Error('ليست لديك صلاحية '+msg);if(r&&!ubOK(r[side]))throw new Error('هذه الخطوة لمستخدمي فرع '+nameOf('branches',r[side]));return run(id)}};
 guard(1,'act.tr.issue','from','تجهيز وإرسال التحويلات');guard(2,'act.tr.issue','from','إرجاع طلبات التحويل');guard(3,'act.tr.recv','to','استلام التحويلات');guard(4,'act.tr.recv','to','رفض التحويلات');
 {const _dv=docView;docView=function(k,id){let h=_dv(k,id);if(k==='transfers'){const r=byId('transfers',id);if(r&&r.status==='معلق'&&!(can('act.tr.issue')&&ubOK(r.from)))h=h.replace(/<button class="sm" data-act="sentq"[^>]*>[^<]*<\/button>/,'')}return h}}
 // إدارة البيانات
 const TXN=['orders','moves','purchases','transfers','counts','productions','waste','purchasing','qadjust','cadjust','invoices','held','spots','shifts'];
 const dl=(name,txt)=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove()}catch(e){}};
 const typed=(title,msg,word,ok,extra='')=>{form=null;const D=$('#dlg');D.innerHTML=`<div><h2>${title}</h2><p>${msg}</p>${extra}<label class="lbl">للتأكيد اكتب كلمة «${word}»<input id="cf-w" autocomplete="off"></label><div class="btns"><button class="danger" id="cf-go" disabled>${title}</button><button class="ghost" data-act="close">إلغاء</button></div></div>`;dlgSize('sm');D.showModal();
  $('#cf-w').oninput=e=>{$('#cf-go').disabled=e.target.value.trim()!==word};$('#cf-go').onclick=()=>{try{ok();D.close()}catch(err){toast(String(err.message||err),true)}}};
 const stamp=()=>localStamp().replace(/[: ]/g,'-');
 window.lxBackup=()=>{const txt=JSON.stringify(S);dl('lotex-backup-'+stamp()+'.json',txt);copy(txt,'نُسخت البيانات (ونزل ملف النسخة إن كان التحميل متاحاً)')};
 window.lxWipeAll=()=>{need('act.data');typed('تفريغ البيانات كاملة','سيتم حذف كل شيء: الفروع والمواد والمنتجات والموردون والعملاء والطلبات وكل الحركات. يُنصح بنسخ البيانات أولاً. لا يمكن التراجع.','تفريغ',()=>{const keep=(S.users||[]).filter(u=>u.owner),kr=(S.roles||[]).filter(r=>r.owner);const th=S.meta&&S.meta.theme;S=blank();S.users=keep;S.roles=kr;if(th)S.meta.theme=th;BR='';persist(...KEYS,'meta');render();toast('تم تفريغ البيانات كاملة')})};
 window.lxWipeTxn=()=>{need('act.data');typed('تفريغ الحركات','سيتم حذف الطلبات والفواتير وكل حركات المخزون والمستندات (الشراء، التحويلات، الجرد، الإنتاج، الهدر، التعديلات، الورديات). تبقى البيانات الأساسية: الفروع والمواد والمنتجات والموردون والعملاء والمستخدمون والإعدادات.','تفريغ',()=>{
   const keepStock=$('#cf-ks')&&$('#cf-ks').checked;const snap=keepStock?S.branches.flatMap(b=>S.items.filter(i=>!i.deleted).map(i=>[b.id,i.id,stock(i.id,b.id),i.cost])).filter(x=>x[2]):[];
   TXN.forEach(k=>S[k]=[]);const seq=S.meta.seq||{};['OR','INV','CN','PUR','SR','PO','TO','IC','PRD','PC','QA','CA','WS','SC','SH'].forEach(p=>delete seq[p]);(S.customers||[]).forEach(c=>{c.balance=0});
   if(keepStock){GUARD_OFF++;try{snap.forEach(([b,i,q,c])=>move(b,i,q,'opening','OPEN',localStamp()))}finally{GUARD_OFF--}}
   persist(...KEYS,'meta');render();toast('تم تفريغ الحركات'+(keepStock?' مع الإبقاء على أرصدة المخزون':''))},`<label class="chk" style="margin:8px 0"><input type="checkbox" id="cf-ks" checked> الإبقاء على أرصدة المخزون الحالية كرصيد افتتاحي</label>`)};
 const card=`<div class="card dcard"><h3>إدارة البيانات</h3><p class="muted">انسخ بياناتك قبل أي تفريغ. التفريغ لا يمكن التراجع عنه.</p><div class="dbtns"><button data-act="lxbk">نسخ البيانات</button><label class="btn ghost" style="cursor:pointer">استعادة نسخة<input type="file" id="lxrs" accept=".json,application/json" hidden></label><button class="ghost" data-act="lxwt">تفريغ الحركات</button><button class="danger" data-act="lxwa">تفريغ البيانات كاملة</button></div><p class="muted" style="margin-top:8px">${S.orders?S.orders.length:0} طلب · ${S.moves?S.moves.length:0} حركة مخزون · ${S.items?S.items.length:0} مادة · ${S.products?S.products.length:0} منتج</p></div>`;
 const dmCard=()=>card.replace(/\d+ طلب · \d+ حركة مخزون · \d+ مادة · \d+ منتج/,`${S.orders.length} طلب · ${S.moves.length} حركة مخزون · ${S.items.length} مادة · ${S.products.length} منتج`);
 const cloudCard=()=>{const u=curUser();if(!window.LOTEX_SB||!(u&&u.owner))return'';const on=localStorage.getItem('lotex.showcfg')==='1';
  return `<div class="card" style="padding:20px;margin-top:16px"><h3>إعدادات الربط السحابي (للمالك فقط)</h3><p class="muted">زر «تغيير إعدادات الربط» مخفي من شاشة الدخول. يمكنك إظهاره على هذا الجهاز فقط عند الحاجة، أو تغيير الربط من هنا مباشرة.</p>
   <label class="chk" style="margin:10px 0"><input type="checkbox" id="lx-showcfg"${on?' checked':''}> إظهار زر «تغيير إعدادات الربط» في شاشة الدخول على هذا الجهاز</label>
   <div class="dbtns"><button class="ghost" data-act="lxcfg">تغيير إعدادات الربط الآن</button></div></div>`};
 document.addEventListener('change',e=>{if(e.target.id!=='lx-showcfg')return;const u=curUser();if(!(u&&u.owner))return;e.target.checked?localStorage.setItem('lotex.showcfg','1'):localStorage.removeItem('lotex.showcfg');toast(e.target.checked?'سيظهر الزر في شاشة الدخول على هذا الجهاز':'أُخفي الزر من شاشة الدخول')},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=lxcfg]');if(!b)return;e.preventDefault();e.stopPropagation();const u=curUser();if(!(u&&u.owner))return toast('هذا الإعداد للمالك فقط',true);
  form=null;const D=$('#dlg');D.innerHTML=`<div><h2>تغيير إعدادات الربط</h2><p>ستُفتح شاشة ربط قاعدة البيانات لتعديل رابط المشروع أو المفتاح. بياناتك المحفوظة في السحابة لا تُحذف.</p><div class="btns"><button id="lxcfg-go">متابعة</button><button class="ghost" data-act="close">إلغاء</button></div></div>`;dlgSize('sm');D.showModal();
  $('#lxcfg-go').onclick=()=>{sessionStorage.setItem('lotex.forcesetup','1');location.reload()}},true);
 const _vs=VIEWS.settings;VIEWS.settings=function(){const dm=ui.stab==='dm';if(dm)ui.stab='data';let h=_vs.apply(this,arguments);if(dm)ui.stab='dm';
  const a=h.indexOf('<div class="tabs ul">'),e=h.indexOf('</div>',a);if(a<0)return h;let tb=h.slice(a,e)+`<button data-act="stab" data-v="dm" class="${dm?'on':''}">إدارة البيانات</button>`;if(dm)tb=tb.replace(/ class="on"/g,' class=""').replace('data-v="dm" class=""','data-v="dm" class="on"');
  return h.slice(0,a)+tb+(dm?'</div>'+dmCard()+cloudCard():h.slice(e))};
 document.addEventListener('change',e=>{if(e.target.id!=='lxrs')return;const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{need('act.data');const d=JSON.parse(rd.result);if(!d||!Array.isArray(d.items)||!Array.isArray(d.orders)||!d.meta)throw new Error('الملف ليس نسخة بيانات من لوتكس');
  typed('استعادة نسخة','سيتم استبدال كل البيانات الحالية بمحتوى الملف «'+esc(f.name)+'» ('+d.orders.length+' طلب، '+d.items.length+' مادة).','استعادة',()=>{const n=blank();KEYS.forEach(k=>{if(Array.isArray(d[k]))n[k]=d[k]});n.meta=d.meta;S=n;persist(...KEYS,'meta');render();toast('تمت استعادة النسخة')})}catch(err){toast(String(err.message||err),true)}};rd.readAsText(f);e.target.value=''},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=lxbk],[data-act=lxwt],[data-act=lxwa]');if(!b)return;e.preventDefault();e.stopPropagation();try{({lxbk:lxBackup,lxwt:lxWipeTxn,lxwa:lxWipeAll})[b.dataset.act]()}catch(err){toast(String(err.message||err),true)}},true);
 // قائمة الحساب: روابط البيانات
 const _r=render;render=function(){ensure();return _r.apply(this,arguments)};
}

/* ===== نموذج الهدر: حفظ كمسودة ===== */
{const _dv=docView;docView=function(k,id){let h=_dv(k,id);if(k==='waste'){const r=byId('waste',id);if(r&&r.status==='مسودة')h=h.replace(/(<button[^>]*data-act="run" data-k="waste"[^>]*>)/,'<button class="ghost" data-act="wdraft">حفظ كمسودة</button>$1')}return h};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=wdraft]');if(!b)return;e.preventDefault();e.stopPropagation();persist('waste');toast('حُفظ نموذج الهدر كمسودة');location.hash='waste'},true);}

/* ===== نموذج الهدر: هدر منتجات (يُخصم بمكوناتها) ===== */
{const T=(h,rows,foot)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c??''}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="empty">لم تُضف منتجات</td></tr>`}</tbody>${foot?`<tfoot><tr>${foot.map(c=>`<td>${c??''}</td>`).join('')}</tr></tfoot>`:''}</table></div>`;
 const pcost=pid=>{const u=productUsage(pid,1);return r2(Object.entries(u).reduce((a,[i,q])=>a+q*((byId('items',i)||{}).cost||0),0))};
 const _cw=closeWaste;closeWaste=function(id){const w=byId('waste',id);if(w&&w.status==='مسودة'&&(w.plines||[]).length){const pl=w.plines.filter(l=>+l.qty>0);
   for(const l of pl){const u=productUsage(l.product,+l.qty);if(!Object.keys(u).length)throw new Error('المنتج «'+nameOf('products',l.product)+'» ليس له مكونات (وصفة)، أضف وصفته أولاً');
    for(const[i,q]of Object.entries(u))w.lines.push({item:i,qty:r3(q),prod:l.product})}
   w.plines=pl}return _cw.apply(this,arguments)};
 const _dv=docView;docView=function(k,id){let h=_dv(k,id);if(k!=='waste')return h;const r=byId('waste',id);if(!r)return h;const dr=r.status==='مسودة';const pl=r.plines||[];
  if(!dr&&!pl.length)return h;
  // تمييز المواد القادمة من منتج
  if(!dr)h=h.replace(/<h3>مواد المخزون<\/h3>/,'<h3>مواد المخزون (شاملة مكونات المنتجات)</h3>');
  const sec=`<div class="card dsec"><div class="lt"><h3>المنتجات</h3><div class="btns">${dr?`<button class="sm" data-act="wpadd" data-id="${r.id}">إضافة منتجات</button>`:''}</div></div>
   ${T(['المنتج','الكمية','المكونات التي ستُخصم','تكلفة الوحدة','إجمالي التكلفة',...(dr?['']:[])],pl.map((l,i)=>{const u=productUsage(l.product,+l.qty||0);const c=pcost(l.product);
     return[esc(nameOf('products',l.product)),dr?`<input type="number" step="any" min="0" class="wpq" data-id="${r.id}" data-i="${i}" value="${l.qty}" style="width:90px">`:num(l.qty),Object.entries(u).map(([it,q])=>esc(nameOf('items',it))+' × '+num(r3(q))).join('، ')||'<span class="muted">بدون مكونات</span>',money(c),money(r2(c*(+l.qty||0))),...(dr?[`<button class="sm ghost" data-act="wpdel" data-id="${r.id}" data-i="${i}">حذف</button>`]:[])]}),
     pl.length?['الإجمالي',num(pl.reduce((a,l)=>a+(+l.qty||0),0)),'','',money(pl.reduce((a,l)=>a+pcost(l.product)*(+l.qty||0),0)),...(dr?['']:[])]:null)}</div>`;
  const i=h.lastIndexOf('<div class="card');return i>0?h.slice(0,i)+sec+h.slice(i):h+sec};
 const dlg=id=>{const r=byId('waste',id);form=null;const D=$('#dlg');const ps=S.products.filter(p=>!p.deleted);let q='';const sel=new Map();
  const draw=()=>{const list=ps.filter(p=>!q||(p.name+' '+(p.sku||'')).toLowerCase().includes(q));$('#wp-list').innerHTML=list.map(p=>`<label class="chk wpr"><input type="checkbox" data-p="${p.id}"${sel.has(p.id)?' checked':''}> <span>${esc(p.name)}</span><span class="muted">${(p.recipe||[]).length?(p.recipe.length+' مكون'):'بدون مكونات'}</span><input type="number" step="any" min="0" data-q="${p.id}" value="${sel.get(p.id)||1}" style="width:80px"></label>`).join('')||'<div class="empty">لا توجد منتجات</div>'};
  D.innerHTML=`<div><div class="dh"><h2>إضافة منتجات</h2></div><input id="wp-q" placeholder="ابحث باسم المنتج" autocomplete="off"><div id="wp-list" class="wplist"></div><div class="btns"><button id="wp-go">إضافة</button><button class="ghost" data-act="close">إغلاق</button></div></div>`;dlgSize('md');D.showModal();draw();
  $('#wp-q').oninput=e=>{q=e.target.value.trim().toLowerCase();draw()};
  $('#wp-list').onchange=e=>{const t=e.target;if(t.dataset.p){t.checked?sel.set(t.dataset.p,+($(`[data-q="${t.dataset.p}"]`).value)||1):sel.delete(t.dataset.p)}else if(t.dataset.q&&sel.has(t.dataset.q))sel.set(t.dataset.q,+t.value||1)};
  $('#wp-go').onclick=()=>{if(!sel.size){toast('اختر منتجاً واحداً على الأقل',true);return}r.plines=r.plines||[];for(const[p,n]of sel){const ex=r.plines.find(l=>l.product===p);if(ex)ex.qty=r3((+ex.qty||0)+n);else r.plines.push({product:p,qty:n})}persist('waste');D.close();render();toast('أُضيفت المنتجات')}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=wpadd],[data-act=wpdel]');if(!b)return;e.preventDefault();e.stopPropagation();const r=byId('waste',b.dataset.id);if(!r||r.status!=='مسودة')return;
  if(b.dataset.act==='wpadd')dlg(r.id);else{r.plines.splice(+b.dataset.i,1);persist('waste');render()}},true);
 document.addEventListener('change',e=>{const t=e.target;if(!t.classList.contains('wpq'))return;const r=byId('waste',t.dataset.id);if(!r||r.status!=='مسودة')return;r.plines[+t.dataset.i].qty=+t.value||0;persist('waste');render()},true);
 // عمود عدد الأصناف يشمل المنتجات
 const C=CRUD.waste.cols.find(c=>c[0]==='عدد الأصناف');if(C){C[1]=r=>(r.lines||[]).filter(l=>!l.prod).length+(r.plines||[]).length}}

/* ===== تقرير تكلفة البضاعة المباعة حسب التصنيف ===== */
{RTABS['r-cost'].push('تكلفة البضاعة المباعة');const H=window.__HUBS['r-cost'];H.unshift(['تكلفة البضاعة المباعة حسب التصنيف','r-cost/7']);
 const modCost=l=>(l.mods||[]).reduce((a,o)=>{if(o.recipe)return a+o.recipe.reduce((x,y)=>x+((byId('items',y.item)||{}).cost||0)*(+y.qty||0),0);return a+(o.item?((byId('items',o.item)||{}).cost||0)*(+o.qty||0):0)},0);
 const pct=(a,b)=>b?(a/b*100).toFixed(1)+'%':'—';
 const _rb=window.__rbody;window.__rbody=(k,ti,F,inR,br)=>{if(!(k==='r-cost'&&ti===7))return _rb?_rb(k,ti,F,inR,br):null;
  const os=S.orders.filter(o=>o.status==='تم'&&inR(o.date)&&(!br||o.branch===br));const cats={};let N=0,C=0,A=0,Q=0;
  for(const o of os){const ratio=o.sub?(o.sub-o.disc)/o.sub:0;for(const l of o.lines){const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);const cid=src&&src.cat||'_';
   const ck=cats[cid]||(cats[cid]={name:cid==='_'?'بدون تصنيف':nameOf('categories',cid)||'بدون تصنيف',q:0,n:0,c:0,a:0,ps:{}});
   const unit=l.kind==='combo'?(l.cost&&l.qty?l.cost/l.qty:0):productCost(l.pid);const std=r2(unit*l.qty+modCost(l)*l.qty);const net=(l.gross||0)*ratio;
   const pk=l.kind+':'+l.pid;const pr=ck.ps[pk]||(ck.ps[pk]={name:l.name,id:l.kind==='product'?l.pid:'',q:0,n:0,c:0,a:0,u:unit});
   for(const x of [ck,pr]){x.q+=l.qty;x.n+=net;x.c+=std;x.a+=(l.cost||0)}N+=net;C+=std;A+=(l.cost||0);Q+=l.qty}}
  const rows=Object.values(cats).sort((a,b)=>b.n-a.n);
  const kp=`<div class="kpis cogk">${[['صافي المبيعات',money(N)],['تكلفة البضاعة المباعة',money(C)],['مجمل الربح',money(N-C)],['نسبة التكلفة',pct(C,N)],['هامش الربح',pct(N-C,N)],['الكمية المباعة',num(Q)]].map(([l,v])=>`<div class="kpi"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
  const tr=(x,cls,lbl,extra='')=>`<tr class="${cls}"${extra}><td>${lbl}</td><td>${num(r3(x.q))}</td><td>${money(x.n)}</td><td>${money(x.q?x.c/x.q:0)}</td><td><b>${money(x.c)}</b></td><td>${money(x.a)}</td><td>${money(x.n-x.c)}</td><td><span class="fc ${x.n&&x.c/x.n>.35?'hi':''}">${pct(x.c,x.n)}</span></td><td>${pct(x.n,N)}</td></tr>`;
  const body=rows.map((c,i)=>tr(c,'cgc',`<button type="button" class="cgt" onclick="this.closest('tbody').querySelectorAll('.cg${i}').forEach(r=>r.hidden=!r.hidden);this.classList.toggle('op')">▸</button> <b>${esc(c.name)}</b> <span class="muted">(${Object.keys(c.ps).length})</span>`)+Object.values(c.ps).sort((a,b)=>b.n-a.n).map(p=>tr(p,'cgp cg'+i,p.id?`<a class="glink" href="#product/${p.id}">${esc(p.name)}</a>`:esc(p.name),' hidden')).join('')).join('');
  return kp+`<div class="scroll"><table id="tbl" class="cogs"><thead><tr><th>التصنيف / المنتج</th><th>الكمية المباعة</th><th>صافي المبيعات</th><th>متوسط تكلفة الوحدة</th><th>تكلفة البضاعة المباعة</th><th>التكلفة المسجلة وقت البيع</th><th>مجمل الربح</th><th>نسبة التكلفة</th><th>من المبيعات</th></tr></thead><tbody>${body||'<tr><td colspan="9" class="empty">لا توجد مبيعات في هذه الفترة</td></tr>'}</tbody>${rows.length?`<tfoot><tr><td>الإجمالي</td><td>${num(r3(Q))}</td><td>${money(N)}</td><td>${money(Q?C/Q:0)}</td><td>${money(C)}</td><td>${money(A)}</td><td>${money(N-C)}</td><td>${pct(C,N)}</td><td>100%</td></tr></tfoot>`:''}</table></div>
   <p class="muted cgn">تكلفة البضاعة المباعة = تكلفة مكونات المنتج (الوصفة الحالية) + مكونات خيارات الإضافات × الكمية المباعة. «التكلفة المسجلة وقت البيع» هي التكلفة المحفوظة مع الطلب بأسعار المواد يوم البيع. اضغط ▸ لعرض منتجات التصنيف.</p>`}}

/* ===== تقرير استخدامات المواد الخام: المكون داخل في أي منتج / إضافة ===== */
{RTABS['r-cost'].push('استخدامات المواد في المنتجات');const H=window.__HUBS['r-cost'];H.splice(1,0,['استخدامات المواد الخام في المنتجات والإضافات','r-cost/8']);
 const ic=i=>(byId('items',i)||{}).cost||0;
 const optR=o=>o.recipe&&o.recipe.length?o.recipe:o.item?[{item:o.item,qty:o.qty||0}]:[];
 const uses=id=>{const P=S.products.filter(p=>!p.deleted).flatMap(p=>(p.recipe||[]).filter(l=>l.item===id).map(l=>({p,l})));
  const O=S.modifiers.filter(m=>!m.deleted).flatMap(m=>(m.options||[]).flatMap((o,oi)=>optR(o).filter(l=>l.item===id).map(l=>({m,o,oi,l}))));
  const I=S.items.filter(i=>!i.deleted).flatMap(i=>(i.recipe||[]).filter(l=>l.item===id).map(l=>({i,l})));return{P,O,I}};
 const T=(h,rows,emp)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c??''}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="empty">${emp}</td></tr>`}</tbody></table></div>`;
 const _rb=window.__rbody;window.__rbody=(k,ti,F,inR,br)=>{if(!(k==='r-cost'&&ti===8))return _rb?_rb(k,ti,F,inR,br):null;
  const items=S.items.filter(i=>!i.deleted);const it=F.wu&&byId('items',F.wu);
  const pick=`<div class="wubar"><label class="lbl">اكتب اسم المادة الخام أو كودها<select id="wu-item"><option value="">— كل المواد —</option>${items.map(i=>`<option value="${i.id}"${it&&it.id===i.id?' selected':''}>${esc(i.name)}${i.code?' ('+esc(i.code)+')':''}</option>`).join('')}</select></label>${it?`<button type="button" class="ghost sm" data-act="wuclr">عرض كل المواد</button>`:''}</div>`;
  if(!it){const rows=items.map(i=>{const u=uses(i.id);return[i,u]}).sort((a,b)=>(b[1].P.length+b[1].O.length)-(a[1].P.length+a[1].O.length));
   return pick+T(['المادة','كود التعريف','الوحدة','التكلفة','عدد المنتجات','عدد خيارات الإضافات','عدد المواد المصنعة'],rows.map(([i,u])=>[`<a href="#" class="numlnk" data-act="wusel" data-id="${i.id}">${esc(i.name)}</a>`,esc(i.code||''),esc(i.unit||''),money(i.cost||0),u.P.length,u.O.length,u.I.length]),'لا توجد مواد')}
  const u=uses(it.id);const c=it.cost||0;
  const head=`<div class="card" style="margin:16px"><div class="ogrid">${[['المادة',`<a class="glink" href="#item/${it.id}">${esc(it.name)}</a>`],['كود التعريف',esc(it.code||'—')],['الوحدة',esc(it.unit||'—')],['تكلفة الوحدة',money(c)],['داخلة في منتجات',u.P.length],['داخلة في خيارات إضافات',u.O.length],['داخلة في مواد مصنعة',u.I.length]].map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')}</div></div>`;
  const P=T(['المنتج','التصنيف','الكمية في الوحدة','تكلفة المادة في المنتج','تكلفة المنتج','نسبتها من تكلفة المنتج','سعر المنتج','تطبق على'],u.P.map(({p,l})=>{const pc=productCost(p.id);const v=r2(c*(+l.qty||0));
    return[`<a class="glink" href="#product/${p.id}">${esc(p.name)}</a>`,esc(nameOf('categories',p.cat)||'—'),num(+l.qty||0)+' '+esc(it.unit||''),money(v),money(pc),pc?(v/pc*100).toFixed(1)+'%':'—',p.priceMethod==='open'?'سعر مفتوح':money(p.price),Array.isArray(l.on)&&l.on.length?esc(l.on.join('، ')):'كل الأنواع']}),'هذه المادة غير داخلة في أي منتج');
  const O=T(['خيار الإضافة','الإضافة','الكمية','تكلفة المادة في الخيار','سعر الخيار','المنتجات المرتبطة بالإضافة'],u.O.map(({m,o,oi,l})=>{const ps=S.products.filter(p=>!p.deleted&&(p.mods||[]).includes(m.id));const cat=ps[0]&&ps[0].cat;
    return[cat?`<a class="glink" href="#categories/${cat}/r/${m.id}/${oi}">${esc(o.name)}</a>`:esc(o.name),cat?`<a class="glink" href="#categories/${cat}/o/${m.id}">${esc(m.name)}</a>`:esc(m.name),num(+l.qty||0)+' '+esc(it.unit||''),money(r2(c*(+l.qty||0))),money(+o.price||0),ps.map(p=>`<a class="glink" href="#product/${p.id}">${esc(p.name)}</a>`).join('، ')||'—']}),'هذه المادة غير داخلة في أي خيار إضافة');
  const I=T(['المادة المصنعة','الكمية','الكمية المنتجة (العائد)'],u.I.map(({i,l})=>[`<a class="glink" href="#item/${i.id}">${esc(i.name)}</a>`,num(+l.qty||0)+' '+esc(it.unit||''),num(i.yield||1)+' '+esc(i.unit||'')]),'هذه المادة غير داخلة في أي مادة مصنعة');
  return pick+head+`<h3 class="wuh">المنتجات (${u.P.length})</h3>`+P+`<h3 class="wuh">خيارات الإضافات (${u.O.length})</h3>`+O+`<h3 class="wuh">المواد المصنعة (${u.I.length})</h3>`+I};
 document.addEventListener('change',e=>{if(e.target.id!=='wu-item')return;e.stopPropagation();const F=ui.flt['r-cost']||(ui.flt['r-cost']={});F.wu=e.target.value;if(!F.wu)delete F.wu;render()},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=wusel],[data-act=wuclr]');if(!b)return;e.preventDefault();e.stopPropagation();const F=ui.flt['r-cost']||(ui.flt['r-cost']={});if(b.dataset.act==='wusel')F.wu=b.dataset.id;else delete F.wu;render()},true);}

/* ===== تقرير تحليل تطبيقات التوصيل: المبيعات والتكلفة بالتصنيف والمنتج والفرع واليوم والساعة ===== */
{RTABS['r-biz'].push('تحليل تطبيقات التوصيل');const H=window.__HUBS['r-biz'];H.unshift(['تحليل مبيعات وتكلفة تطبيقات التوصيل','r-biz/10']);
 const ic=i=>(byId('items',i)||{}).cost||0;
 const modC=l=>(l.mods||[]).reduce((a,o)=>a+(o.recipe?o.recipe.reduce((x,y)=>x+ic(y.item)*(+y.qty||0),0):o.item?ic(o.item)*(+o.qty||0):0),0);
 const lineCost=l=>r2(((l.kind==='combo'?(l.cost&&l.qty?l.cost/l.qty:0):productCost(l.pid))+modC(l))*l.qty);
 const DIM=[['app','التطبيق'],['category','التصنيف'],['product','المنتج'],['branch','الفرع'],['day','اليوم'],['hour','الساعة'],['app|category','التطبيق · التصنيف'],['app|product','التطبيق · المنتج'],['app|branch','التطبيق · الفرع'],['app|day','التطبيق · اليوم']];
 const DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 const pc=(a,b)=>b?(a/b*100).toFixed(1)+'%':'—';
 const _rb=window.__rbody;window.__rbody=(k,ti,F,inR,br)=>{if(!(k==='r-biz'&&ti===10))return _rb?_rb(k,ti,F,inR,br):null;
  const apps=(S.apps||[]).filter(a=>!a.deleted);const dim=F.ad||'app';const fa=F.aa||'';
  const os=S.orders.filter(o=>o.status==='تم'&&inR(o.date)&&(!br||o.branch===br)).map(o=>[o,appOf(o.source)]).filter(([o,a])=>a&&(!fa||a.id===fa));
  const key=(d,o,a,l)=>{if(d==='app')return a.name;if(d==='branch')return nameOf('branches',o.branch)||'—';if(d==='day')return o.date.slice(0,10);if(d==='hour')return o.date.slice(11,13)+':00';
   const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);if(d==='category')return nameOf('categories',src&&src.cat)||'بدون تصنيف';return l.name};
  const m={};let T0={n:new Set(),q:0,g:0,net:0,tax:0,c:0,cm:0};
  for(const[o,a]of os){const ratio=o.sub?(o.sub-o.disc)/o.sub:0;const comm=r2(o.total*(+a.comm||0)/100+(+a.fee||0));const tr=o.sub?o.tax/(o.sub-o.disc||1):0;
   for(const l of o.lines){const sh=o.sub?l.gross/o.sub:0;const net=(l.gross||0)*ratio;const k2=dim.split('|').map(d=>key(d,o,a,l)).join(' · ');
    const x=m[k2]||(m[k2]={k:k2,n:new Set(),q:0,g:0,net:0,tax:0,c:0,cm:0,col:a.color});
    for(const y of [x,T0]){y.n.add(o.id);y.q+=l.qty;y.net+=net;y.tax+=o.tax*sh;y.g+=o.total*sh;y.c+=lineCost(l);y.cm+=comm*sh}}}
  let rows=Object.values(m);rows.sort(['day','hour'].includes(dim)?(a,b)=>a.k<b.k?-1:1:(a,b)=>b.net-a.net);
  const sel=(id,v,opts)=>`<select id="${id}" class="rsel">${opts.map(([a,b])=>`<option value="${a}"${a===v?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
  const bar=`<div class="wubar"><label class="lbl">التطبيق ${sel('ad-app',fa,[['','كل التطبيقات'],...apps.map(a=>[a.id,a.name])])}</label><label class="lbl">تجميع بـ ${sel('ad-dim',dim,DIM)}</label></div>`;
  const prof=x=>x.net-x.c-x.cm;
  const kp=`<div class="kpis cogk">${[['طلبات التطبيقات',num(T0.n.size)],['إجمالي المبيعات (شامل الضريبة)',money(T0.g)],['صافي المبيعات',money(T0.net)],['تكلفة البضاعة المباعة',money(T0.c)],['عمولات التطبيقات',money(T0.cm)],['صافي الربح بعد العمولة',money(prof(T0))]].map(([l,v])=>`<div class="kpi"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
  const lbl=DIM.find(d=>d[0]===dim)[1];
  const td=x=>[num(x.n.size),num(r3(x.q)),money(x.g),money(x.net),money(x.c),`<span class="fc ${x.net&&x.c/x.net>.35?'hi':''}">${pc(x.c,x.net)}</span>`,money(x.cm),pc(x.cm,x.g),`<b>${money(prof(x))}</b>`,pc(prof(x),x.net),pc(x.net,T0.net)];
  const tbl=`<div class="scroll"><table id="tbl" class="cogs"><thead><tr><th>${lbl}</th><th>الطلبات</th><th>الكمية</th><th>إجمالي المبيعات</th><th>صافي المبيعات</th><th>تكلفة البضاعة المباعة</th><th>نسبة التكلفة</th><th>العمولة</th><th>نسبة العمولة</th><th>صافي الربح</th><th>هامش الربح</th><th>من المبيعات</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.k)}${dim==='day'?' <span class="muted">'+DAYS[new Date(x.k).getDay()]+'</span>':''}</td>${td(x).map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="12" class="empty">لا توجد طلبات من تطبيقات التوصيل في هذه الفترة</td></tr>'}</tbody>${rows.length?`<tfoot><tr><td>الإجمالي</td>${td(T0).map(c=>`<td>${c}</td>`).join('')}</tr></tfoot>`:''}</table></div>`;
  return bar+kp+tbl+`<p class="muted cgn">الطلبات تُنسب للتطبيق من «مصدر الطلب». التكلفة = مكونات الوصفة الحالية + مكونات خيارات الإضافات × الكمية. العمولة = نسبة التطبيق × إجمالي الطلب + الرسوم الثابتة، وتوزَّع على أصناف الطلب حسب قيمتها. صافي الربح = صافي المبيعات − التكلفة − العمولة.</p>`};
 document.addEventListener('change',e=>{const t=e.target;if(t.id!=='ad-app'&&t.id!=='ad-dim')return;e.stopPropagation();const F=ui.flt['r-biz']||(ui.flt['r-biz']={});if(t.id==='ad-app'){F.aa=t.value;if(!F.aa)delete F.aa}else F.ad=t.value;render()},true);}

/* ===== الإعدادات: استيراد البيانات من فودكس بقوالب (CSV / Excel) ===== */
{const N=s=>String(s??'').trim();const low=s=>N(s).toLowerCase().replace(/[\s_\-]+/g,' ');
 // الأنواع: الأعمدة [مفتاح, عنوان القالب, أسماء بديلة مقبولة]
 const TY=[
  ['items','مواد المخزون',[['name','name (الاسم)',['name','الاسم','اسم المادة','item name']],['name2','name_localized (الاسم الثانوي)',['name localized','name2','الاسم الثانوي']],['sku','sku (كود التعريف)',['sku','code','كود التعريف','الكود','reference']],['category','category (التصنيف)',['category','التصنيف','inventory category']],['storage_unit','storage_unit (وحدة التخزين)',['storage unit','وحدة التخزين']],['unit','ingredient_unit (وحدة المكون)',['ingredient unit','unit','وحدة المكون','الوحدة']],['factor','storage_to_ingredient_factor (معامل التحويل)',['storage to ingredient factor','factor','معامل التحويل']],['cost','cost (التكلفة)',['cost','التكلفة','unit cost']],['min','minimum_level (أدنى مستوى)',['minimum level','min','أدنى مستوى','ادنى مستوى']],['par','par_level (مستوى إعادة الطلب)',['par level','par','مستوى إعادة الطلب']],['barcode','barcode (باركود)',['barcode','باركود']],['yield','production_quantity (الكمية المنتجة للمادة المصنعة)',['production quantity','yield','الكمية المنتجة']]]],
  ['itemrec','مكونات المواد المصنعة',[['item','inventory_item_sku (كود المادة المصنعة)',['inventory item sku','item sku','item','المادة المصنعة','كود المادة المصنعة']],['ing','ingredient_sku (كود المكون)',['ingredient sku','ingredient','المكون','كود المكون']],['qty','quantity (الكمية)',['quantity','qty','الكمية']]]],
  ['products','المنتجات',[['name','name (الاسم)',['name','الاسم','اسم المنتج','product name']],['name2','name_localized (الاسم الثانوي)',['name localized','name2','الاسم الثانوي']],['sku','sku (كود التعريف)',['sku','code','كود التعريف','الكود']],['category','category (التصنيف)',['category','التصنيف']],['price','price (السعر)',['price','السعر']],['barcode','barcode (باركود)',['barcode','باركود']],['active','is_active (نشط: 1 أو 0)',['is active','active','نشط','الحالة']]]],
  ['prodrec','مكونات المنتجات',[['product','product_sku (كود المنتج)',['product sku','product','المنتج','كود المنتج']],['ing','ingredient_sku (كود المكون)',['ingredient sku','ingredient','inventory item sku','المكون','كود المكون']],['qty','quantity (الكمية)',['quantity','qty','الكمية']]]],
  ['modifiers','الإضافات',[['name','name (الاسم)',['name','الاسم','اسم الإضافة','modifier name']],['name2','name_localized (الاسم الثانوي)',['name localized','name2','الاسم الثانوي']],['code','reference (الرقم المرجعي)',['reference','code','الرقم المرجعي','sku']]]],
  ['options','خيارات الإضافات',[['modifier','modifier_reference (الرقم المرجعي للإضافة)',['modifier reference','modifier','الإضافة','modifier name']],['name','name (اسم الخيار)',['name','الخيار','اسم الخيار','option name']],['price','price (السعر)',['price','السعر']],['ing','ingredient_sku (كود المكون)',['ingredient sku','ingredient','المكون','كود المكون','inventory item sku']],['qty','quantity (الكمية)',['quantity','qty','الكمية']]]],
  ['prodmods','ربط الإضافات بالمنتجات',[['product','product_sku (كود المنتج)',['product sku','product','المنتج','كود المنتج']],['modifier','modifier_reference (الرقم المرجعي للإضافة)',['modifier reference','modifier','الإضافة']],['min','minimum_options (أقل خيارات)',['minimum options','min','أقل خيارات']],['max','maximum_options (أقصى خيارات)',['maximum options','max','أقصى خيارات']],['free','free_options (خيارات مجانية)',['free options','free','الخيارات المجانية','خيارات مجانية']]]]];
 const EX={items:[['حليب طازج','Fresh Milk','IT-1001','ألبان','كرتون','لتر',12,4.5,10,30,'',''],['صوص كراميل','Caramel Sauce','IT-1002','مواد مصنعة','لتر','لتر',1,0,2,5,'',1]],itemrec:[['IT-1002','IT-1001',0.5]],products:[['لاتيه كراميل','Caramel Latte','SK-1001','مشروبات ساخنة',18,'',1]],prodrec:[['SK-1001','IT-1001',0.25],['SK-1001','IT-1002',0.03]],modifiers:[['الحليب','Milk','MOD-1']],options:[['MOD-1','حليب إضافي',2,'IT-1001',0.1]],prodmods:[['SK-1001','MOD-1',0,1,0]]};
 const colmap=(hd,cols)=>{const H=hd.map(h=>{const t=low(h);const parts=[t,...t.split(/[()\/]/).map(x=>x.trim()).filter(Boolean)];return parts});const map={};
  cols.forEach(([k,,al])=>{const A=al.map(low);const i=H.findIndex(ps=>ps.some(p=>A.includes(p)));if(i>=0)map[k]=i});return map};
 const detect=hd=>{let best=null,sc=0;for(const[t,,cols]of TY){const m=colmap(hd,cols);const n=Object.keys(m).length;const need=t==='itemrec'?m.item!=null&&m.ing!=null:t==='prodrec'?m.product!=null&&m.ing!=null:t==='options'?m.modifier!=null&&m.name!=null:t==='prodmods'?m.product!=null&&m.modifier!=null:m.name!=null;if(need&&n>sc){sc=n;best=t}}return best};
 const readFile=f=>new Promise((ok,no)=>{const rd=new FileReader();rd.onerror=()=>no(new Error('تعذر قراءة الملف'));
  if(/\.(xlsx|xls)$/i.test(f.name)){rd.onload=()=>{try{const wb=XLSX.read(new Uint8Array(rd.result),{type:'array'});ok(wb.SheetNames.map(n=>({name:n,rows:XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:''})})))}catch(e){no(e)}};rd.readAsArrayBuffer(f)}
  else{rd.onload=()=>ok([{name:f.name,rows:parseCsv(String(rd.result).replace(/^\uFEFF/,''))}]);rd.readAsText(f)}});
 const num_=v=>{const x=+String(v??'').replace(/,/g,'');return isFinite(x)?x:0};
 const findI=v=>{const s=N(v);if(!s)return null;return S.items.find(i=>!i.deleted&&(N(i.code)===s||N(i.barcode)===s))||S.items.find(i=>!i.deleted&&N(i.name)===s)};
 const findP=v=>{const s=N(v);if(!s)return null;return S.products.find(i=>!i.deleted&&(N(i.code)===s||N(i.barcode)===s))||S.products.find(i=>!i.deleted&&N(i.name)===s)};
 const findM=v=>{const s=N(v);if(!s)return null;return S.modifiers.find(m=>!m.deleted&&N(m.code)===s)||S.modifiers.find(m=>!m.deleted&&N(m.name)===s)};
 const catOf=(coll,name)=>{const s=N(name);if(!s)return'';let c=S[coll].find(x=>!x.deleted&&N(x.name)===s);if(!c){c={id:uid(),name:s,created:localStamp()};S[coll].push(c)}return c.id};
 // تنفيذ نوع واحد: يرجع {add,upd,err[]}
 const run=(t,rows,dry)=>{const cols=TY.find(x=>x[0]===t)[2];const hd=rows[0]||[];const m=colmap(hd,cols);const R={add:0,upd:0,err:[]};const g=(r,k)=>m[k]!=null?r[m[k]]:'';
  const body=rows.slice(1).filter(r=>r.some(c=>N(c)!==''));const rec={};
  body.forEach((r,ix)=>{const line=ix+2;try{
   if(t==='items'){const nm=N(g(r,'name'));if(!nm)throw new Error('الاسم فارغ');let it=(N(g(r,'sku'))&&S.items.find(i=>!i.deleted&&N(i.code)===N(g(r,'sku'))))||S.items.find(i=>!i.deleted&&N(i.name)===nm);const isNew=!it;
    if(dry){isNew?R.add++:R.upd++;return}if(!it){it={id:uid(),name:nm,code:'',cost:0,min:0,unit:'',recipe:[],created:localStamp()};S.items.push(it)}
    it.name=nm;if(m.name2!=null)it.name2=N(g(r,'name2'));if(N(g(r,'sku')))it.code=N(g(r,'sku'));if(N(g(r,'category')))it.cat=catOf('icats',g(r,'category'));
    if(N(g(r,'unit')))it.unit=N(g(r,'unit'));if(N(g(r,'storage_unit')))it.sunit=N(g(r,'storage_unit'));if(N(g(r,'factor')))it.factor=num_(g(r,'factor'))||1;if(N(g(r,'cost'))!=='')it.cost=num_(g(r,'cost'));
    if(N(g(r,'min'))!=='')it.min=num_(g(r,'min'));if(N(g(r,'par'))!=='')it.par=num_(g(r,'par'));if(N(g(r,'barcode')))it.barcode=N(g(r,'barcode'));if(N(g(r,'yield'))!=='')it.yield=num_(g(r,'yield'))||1;isNew?R.add++:R.upd++}
   else if(t==='itemrec'||t==='prodrec'){const P=t==='itemrec'?findI(g(r,'item')):findP(g(r,'product'));if(!P)throw new Error((t==='itemrec'?'المادة المصنعة':'المنتج')+' «'+N(g(r,t==='itemrec'?'item':'product'))+'» غير موجود');
    const I=findI(g(r,'ing'));if(!I)throw new Error('المكون «'+N(g(r,'ing'))+'» غير موجود في مواد المخزون');if(I.id===P.id)throw new Error('المادة لا يمكن أن تكون مكوناً لنفسها');
    if(dry){R.add++;return}if(!rec[P.id]){rec[P.id]=1;P.recipe=[]}const ex=P.recipe.find(l=>l.item===I.id);if(ex)ex.qty=r3(ex.qty+num_(g(r,'qty')));else P.recipe.push({item:I.id,qty:num_(g(r,'qty'))});R.add++}
   else if(t==='products'){const nm=N(g(r,'name'));if(!nm)throw new Error('الاسم فارغ');let p=(N(g(r,'sku'))&&S.products.find(i=>!i.deleted&&N(i.code)===N(g(r,'sku'))))||S.products.find(i=>!i.deleted&&N(i.name)===nm);const isNew=!p;
    if(dry){isNew?R.add++:R.upd++;return}if(!p){p={id:uid(),name:nm,code:'',price:0,active:true,recipe:[],mods:[],tax:(S.taxgroups||[])[0]?S.taxgroups[0].id:'',created:localStamp()};S.products.push(p)}
    p.name=nm;if(m.name2!=null)p.name2=N(g(r,'name2'));if(N(g(r,'sku')))p.code=N(g(r,'sku'));if(N(g(r,'category')))p.cat=catOf('categories',g(r,'category'));if(N(g(r,'price'))!=='')p.price=num_(g(r,'price'));
    if(N(g(r,'barcode')))p.barcode=N(g(r,'barcode'));if(N(g(r,'active'))!=='')p.active=!/^(0|false|no|لا|غير نشط)$/i.test(N(g(r,'active')));isNew?R.add++:R.upd++}
   else if(t==='modifiers'){const nm=N(g(r,'name'));if(!nm)throw new Error('الاسم فارغ');let md=(N(g(r,'code'))&&S.modifiers.find(x=>!x.deleted&&N(x.code)===N(g(r,'code'))))||S.modifiers.find(x=>!x.deleted&&N(x.name)===nm);const isNew=!md;
    if(dry){isNew?R.add++:R.upd++;return}if(!md){md={id:uid(),name:nm,options:[],created:localStamp()};S.modifiers.push(md)}md.name=nm;if(m.name2!=null)md.name2=N(g(r,'name2'));if(N(g(r,'code')))md.code=N(g(r,'code'));isNew?R.add++:R.upd++}
   else if(t==='options'){const md=findM(g(r,'modifier'));if(!md)throw new Error('الإضافة «'+N(g(r,'modifier'))+'» غير موجودة');const nm=N(g(r,'name'));if(!nm)throw new Error('اسم الخيار فارغ');
    const I=N(g(r,'ing'))?findI(g(r,'ing')):null;if(N(g(r,'ing'))&&!I)throw new Error('المكون «'+N(g(r,'ing'))+'» غير موجود');let o=md.options.find(x=>N(x.name)===nm);const isNew=!o;if(dry){isNew?R.add++:R.upd++;return}
    if(!o){o={name:nm,price:0,item:'',qty:0};md.options.push(o)}if(N(g(r,'price'))!=='')o.price=num_(g(r,'price'));if(I){const k=md.id+'|'+nm;if(!rec[k]){rec[k]=1;o.recipe=[];o.item=I.id;o.qty=num_(g(r,'qty'))}else{o.recipe=o.recipe&&o.recipe.length?o.recipe:[{item:o.item,qty:o.qty}];o.recipe.push({item:I.id,qty:num_(g(r,'qty'))})}if(o.recipe&&o.recipe.length<2)delete o.recipe}isNew?R.add++:R.upd++}
   else if(t==='prodmods'){const P=findP(g(r,'product'));if(!P)throw new Error('المنتج «'+N(g(r,'product'))+'» غير موجود');const md=findM(g(r,'modifier'));if(!md)throw new Error('الإضافة «'+N(g(r,'modifier'))+'» غير موجودة');
    if(dry){R.add++;return}P.mods=P.mods||[];if(!P.mods.includes(md.id))P.mods.push(md.id);P.modset=P.modset||{};const d=P.modset[md.id]||{};if(N(g(r,'min'))!=='')d.min=num_(g(r,'min'));if(N(g(r,'max'))!=='')d.max=num_(g(r,'max'));if(N(g(r,'free'))!=='')d.free=num_(g(r,'free'));P.modset[md.id]=d;R.add++}
  }catch(e){R.err.push('سطر '+line+': '+(e.message||e))}});return R};
 const ORDER=TY.map(x=>x[0]);
 const tplRows=t=>{const T_=TY.find(x=>x[0]===t);return[T_[2].map(c=>c[1]),...(EX[t]||[])]};
 const dlTpl=t=>{try{const wb=XLSX.utils.book_new();(t?[t]:ORDER).forEach(k=>{const ws=XLSX.utils.aoa_to_sheet(tplRows(k));ws['!cols']=tplRows(k)[0].map(()=>({wch:26}));XLSX.utils.book_append_sheet(wb,ws,TY.find(x=>x[0]===k)[1].slice(0,31))});
   XLSX.writeFile(wb,t?'lotex-template-'+t+'.xlsx':'lotex-import-template-all.xlsx');toast('تم تحميل القالب')}catch(e){copy(tplRows(t||'items').map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'),'التحميل غير متاح هنا، نُسخ القالب كنص CSV')}};
 let PEND=null;
 const preview=async(files,forced)=>{const jobs=[];for(const f of files){const sh=await readFile(f);for(const s of sh){if(!s.rows.length)continue;const hd=s.rows[0].map(N);
    const t=forced||TY.find(x=>N(x[1])===N(s.name))?.[0]||detect(hd);if(!t){jobs.push({f:f.name+(sh.length>1?' / '+s.name:''),t:null,rows:s.rows});continue}jobs.push({f:f.name+(sh.length>1?' / '+s.name:''),t,rows:s.rows})}}
  jobs.sort((a,b)=>ORDER.indexOf(a.t)-ORDER.indexOf(b.t));
  // تجربة جافة على نسخة حتى تُحسب المراجع بين الأنواع
  const snap=JSON.stringify(S);let res;try{res=jobs.map(j=>j.t?{...j,r:run(j.t,j.rows,false)}:{...j,r:null})}finally{S=JSON.parse(snap)}
  PEND=jobs;const D=$('#dlg');form=null;
  D.innerHTML=`<div><div class="dh"><h2>مراجعة الاستيراد</h2></div><p class="muted">راجع ما سيتم قبل التنفيذ. يتم التحديث حسب كود التعريف أو الاسم، والجديد يُضاف.</p>
   <div class="scroll"><table><thead><tr><th>الملف / الورقة</th><th>النوع</th><th>الصفوف</th><th>جديد / مضاف</th><th>تحديث</th><th>أخطاء</th></tr></thead><tbody>${res.map(j=>`<tr><td>${esc(j.f)}</td><td>${j.t?esc(TY.find(x=>x[0]===j.t)[1]):'<span class="tag bad">غير معروف</span>'}</td><td>${Math.max(0,j.rows.length-1)}</td><td>${j.r?j.r.add:'—'}</td><td>${j.r?j.r.upd:'—'}</td><td>${j.r&&j.r.err.length?`<span class="tag bad">${j.r.err.length}</span>`:'0'}</td></tr>`).join('')}</tbody></table></div>
   ${res.some(j=>j.r&&j.r.err.length)?`<details class="fxerr"><summary>عرض الأخطاء</summary><ul>${res.flatMap(j=>(j.r?j.r.err:[]).slice(0,50).map(e=>`<li>${esc(TY.find(x=>x[0]===j.t)[1])} · ${esc(e)}</li>`)).join('')}</ul></details>`:''}
   ${res.some(j=>!j.t)?'<p class="muted">الورقة غير المعروفة سيتم تجاهلها. تأكد أن أسماء الأعمدة مطابقة للقالب.</p>':''}
   <div class="btns"><button id="fx-go"${res.some(j=>j.t)?'':' disabled'}>استيراد الآن</button><button class="ghost" data-act="close">إلغاء</button></div></div>`;dlgSize('lg');D.showModal();
  $('#fx-go').onclick=()=>{try{need('act.data');const out=PEND.filter(j=>j.t).map(j=>[j.t,run(j.t,j.rows,false)]);persist(...KEYS,'meta');D.close();render();
    const a=out.reduce((s,[,r])=>s+r.add,0),u=out.reduce((s,[,r])=>s+r.upd,0),e=out.reduce((s,[,r])=>s+r.err.length,0);toast(`تم الاستيراد: ${a} جديد/مضاف، ${u} تحديث${e?'، '+e+' سطر به خطأ تم تجاهله':''}`)}catch(err){toast(String(err.message||err),true)}}};
 const syncCard=()=>{const f=(S.meta.fx||{});const lg=(f.log||[]).slice(-7).reverse();return `<div class="card fxcard" style="padding:20px;margin-bottom:16px"><h3>المزامنة اليومية مع فودكس</h3><p class="muted">كل يوم الصبح بتتسحب طلبات اليوم اللي فات من فودكس كونسول، وبتتحدث المنتجات والمواد والموردين، وبيتطابق رصيد المخزون في كل فرع مع رصيد فودكس (حركة "تسوية فودكس").</p>${f.last?`<p><b>آخر مزامنة:</b> ${esc(f.last)}${f.lastDay?` · يوم العمل ${esc(f.lastDay)}`:''}</p><div class="scroll"><table><thead><tr><th>وقت المزامنة</th><th>يوم العمل</th><th>طلبات جديدة</th><th>بيانات جديدة</th><th>بيانات محدثة</th><th>تسويات المخزون</th></tr></thead><tbody>${lg.map(x=>`<tr><td>${esc(x.at)}</td><td>${esc(x.day||'')}</td><td>${x.orders}</td><td>${x.added}</td><td>${x.updated}</td><td>${x.adj}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">لم تتم أي مزامنة بعد.</p>'}</div>`};
 const card=()=>syncCard()+`<div class="card fxcard" style="padding:20px"><h3>استيراد البيانات من فودكس</h3><p class="muted">صدّر البيانات من فودكس كونسول (ملفات Excel أو CSV)، أو املأ قوالب لوتكس، ثم ارفعها هنا. يُطابق البرنامج الأعمدة تلقائياً بالإنجليزية أو العربية، ويحدّث الموجود حسب كود التعريف أو الاسم ويضيف الجديد. ارفع الملفات بالترتيب أو كلها مرة واحدة.</p>
  <div class="fxall"><button data-act="fxtpl" data-t="">تحميل القالب الشامل (كل الأوراق)</button><label class="btn ghost" style="cursor:pointer">رفع ملف أو عدة ملفات<input type="file" class="fxin" data-t="" accept=".xlsx,.xls,.csv" multiple hidden></label></div>
  <div class="scroll"><table><thead><tr><th>#</th><th>البيانات</th><th>الأعمدة</th><th></th></tr></thead><tbody>${TY.map(([t,l,cols],i)=>`<tr><td>${i+1}</td><td><b>${l}</b></td><td class="muted">${cols.map(c=>esc(c[1].split(' (')[0])).join('، ')}</td><td class="nowrap"><button class="sm ghost" data-act="fxtpl" data-t="${t}">القالب</button> <label class="btn sm" style="cursor:pointer">رفع<input type="file" class="fxin" data-t="${t}" accept=".xlsx,.xls,.csv" hidden></label></td></tr>`).join('')}</tbody></table></div>
  <p class="muted" style="margin-top:8px">الترتيب المهم: مواد المخزون أولاً، ثم مكونات المواد المصنعة، ثم المنتجات ومكوناتها، ثم الإضافات وخياراتها، ثم ربط الإضافات بالمنتجات. التصنيفات تُنشأ تلقائياً إن لم تكن موجودة.</p></div>`;
 const _vs=VIEWS.settings;VIEWS.settings=function(){const fx=ui.stab==='fxi';if(fx)ui.stab='dm';let h=_vs.apply(this,arguments);if(fx)ui.stab='fxi';
  const a=h.indexOf('<div class="tabs ul">'),e=h.indexOf('</div>',a);if(a<0)return h;let tb=h.slice(a,e)+`<button data-act="stab" data-v="fxi" class="${fx?'on':''}">استيراد من فودكس</button>`;if(fx)tb=tb.replace(/ class="on"/g,' class=""').replace('data-v="fxi" class=""','data-v="fxi" class="on"');
  return h.slice(0,a)+tb+(fx?'</div>'+card():h.slice(e))};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=fxtpl]');if(!b)return;e.preventDefault();e.stopPropagation();dlTpl(b.dataset.t)},true);
 document.addEventListener('change',e=>{const t=e.target;if(!t.classList||!t.classList.contains('fxin'))return;const fs=[...t.files];t.value='';if(!fs.length)return;preview(fs,t.dataset.t||null).catch(err=>toast(String(err.message||err),true))},true);
 window.__fxImp={run,detect,TY};}

/* ===== الجوال: فتح وإغلاق القائمة الجانبية ===== */
{const mq=()=>matchMedia('(max-width:900px)').matches;const set=v=>document.body.classList.toggle('navon',v);
 document.addEventListener('click',e=>{if(e.target.closest('#mbtn')){e.preventDefault();set(!document.body.classList.contains('navon'));return}
  if(e.target.closest('#mback'))return set(false);if(mq()&&e.target.closest('.app>aside a[href^="#"]'))setTimeout(()=>set(false),60)},true);
 addEventListener('hashchange',()=>{if(mq())set(false)});addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
 let x0=null;addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});addEventListener('touchend',e=>{if(x0==null||!mq())return;const dx=e.changedTouches[0].clientX-x0;if(document.body.classList.contains('navon')&&dx>70)set(false);x0=null},{passive:true});}
/* ===== الجوال: شريط السلة العائم في الكاشير ===== */
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{let f=document.getElementById('pxfab');const k=document.querySelector('#main .pxk');const n=typeof cart!=='undefined'&&cart&&cart.lines?cart.lines.reduce((a,l)=>a+(+l.qty||0),0):0;
  if(!k||!n||!matchMedia('(max-width:1180px)').matches){if(f)f.remove();return x}
  const t=(k.querySelector('.pxtot b')||{}).textContent||'';if(!f){f=document.createElement('button');f.id='pxfab';f.type='button';f.onclick=()=>document.querySelector('#main .pxk')?.scrollIntoView({behavior:'smooth',block:'start'});document.body.appendChild(f)}
  f.innerHTML=`<span class="c">${n}</span><span>عرض الطلب</span><b>${esc(t)}</b>`}catch(e){}return x}}

/* ===== التنبيهات فوق النوافذ (مهم للجوال) + الكاشير بدون وردية ===== */
{const _t=toast;toast=function(){const r=_t.apply(this,arguments);try{const e=$('#toast');if(e.showPopover){if(e.matches(':popover-open'))e.hidePopover();e.showPopover()}}catch(err){}return r}}

/* ===== شعار البرنامج في رأس الصفحة على الجوال ===== */
{const fill=()=>{const a=document.getElementById('mlogo'),l=document.querySelector('.app>aside .brand .logo');if(a&&l&&!a.firstChild)a.innerHTML=l.outerHTML.replace(/id="lg([A-Z])"/g,'id="mlg$1"').replace(/url\(#lg([A-Z])\)/g,'url(#mlg$1)')+'<b>لوتكس كونسول</b>'};fill();const _r=render;render=function(){const x=_r.apply(this,arguments);try{fill()}catch(e){}return x}}

/* ===== مركز الإشعارات (الجرس) + إشعارات المتصفح ===== */
{const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},SV=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const NT=[['stock','المخزون (تحت الحد الأدنى والرصيد السالب)'],['xfer','التحويلات (وارد للاستلام، طلبات بانتظار الإرسال، مُرجعة)'],['po','أوامر الشراء (بانتظار الموافقة أو الاستلام)'],['shift','الورديات المفتوحة من أيام سابقة'],['draft','المستندات المسودة القديمة']];
 const on=t=>(LS('lotex.ntypes',{})[t]!==false);
 const inB=b=>!BR||b===BR;const can=k=>typeof canPage!=='function'||canPage(k);const today=localDate();
 const old=r=>String(r.date||r.created||'').slice(0,10)<today;
 window.lxNotifs=()=>{const N=[];const add=(t,id,sig,lvl,title,sub,href)=>{if(on(t))N.push({key:t+':'+id+':'+sig,t,lvl,title,sub,href})};
  try{if(can('items')){const it=S.items.filter(i=>!i.deleted);const bs=BR?[BR]:S.branches.filter(b=>!b.deleted).map(b=>b.id);
   const low=it.filter(i=>i.min>0&&bs.some(b=>stock(i.id,b)<i.min)),neg=it.filter(i=>bs.some(b=>stock(i.id,b)<0));
   if(low.length)add('stock','low',low.length,'warn',`${low.length} مادة تحت الحد الأدنى`,low.slice(0,3).map(i=>i.name).join('، ')+(low.length>3?' …':''),'#items');
   if(neg.length)add('stock','neg',neg.length,'bad',`${neg.length} مادة رصيدها سالب`,neg.slice(0,3).map(i=>i.name).join('، ')+(neg.length>3?' …':''),'#items')}
  if(can('transfers'))for(const t of S.transfers||[]){const h='#doc/transfers/'+t.id,fr=nameOf('branches',t.from),to=nameOf('branches',t.to);
   if(t.status==='مرسل'&&inB(t.to))add('xfer',t.id,'sent','info',`تحويل وارد بانتظار الاستلام ${t.ref||''}`,`من ${fr} إلى ${to}`,h);
   else if(t.status==='معلق'&&inB(t.from))add('xfer',t.id,'req','info',`طلب تحويل بانتظار الإرسال ${t.ref||''}`,`طلبه ${to} من ${fr}`,h);
   else if(t.status==='مسودة'&&t.returned&&inB(t.to))add('xfer',t.id,'ret','warn',`طلب تحويل مُرجع للتعديل ${t.ref||''}`,`أرجعه ${fr}`,h)}
  if(can('purchases'))for(const p of S.purchases||[]){if(!inB(p.branch))continue;const h='#doc/purchases/'+p.id,su=nameOf('suppliers',p.supplier)||'';
   if(p.status==='معلق')add('po',p.id,'p','info',`أمر شراء بانتظار الموافقة ${p.ref||''}`,su,h);
   else if(p.status==='مؤكد')add('po',p.id,'c','info',`أمر شراء مؤكد بانتظار الاستلام ${p.ref||''}`,su,h)}
  for(const s of S.shifts||[])if(s.status==='مفتوحة'&&inB(s.branch)&&String(s.opened||'').slice(0,10)<today)add('shift',s.id,'o','warn',`وردية مفتوحة من ${String(s.opened).slice(0,10)} ${s.ref||''}`,`${nameOf('branches',s.branch)} · ${s.user||''}`,'#pos');
  for(const k of ['purchasing','transfers','counts','productions','waste','qadjust','cadjust']){if(!CRUD[k]||!can(k))continue;const d=(S[k]||[]).filter(r=>r.status==='مسودة'&&!r.returned&&old(r)&&inB(r.branch||r.to||r.from));
   if(d.length)add('draft',k,d.length,'mute',`${d.length} ${CRUD[k].one||k} مسودة من أيام سابقة`,'لم تُحفظ نهائيًا بعد','#'+k)}}catch(e){console.error(e)}
  return N};
 const seen=()=>new Set(LS('lotex.nseen',[]));
 const bellHtml=(N,u)=>`<span class="hpop"><button class="ib" id="hbell" type="button" aria-label="الإشعارات" title="الإشعارات">${FI(FIC.bell)}${u?`<i>${u>99?'99+':u}</i>`:''}</button><div class="hmenu nmenu" id="hbell-m" hidden></div></span>`;
 const perm=()=>typeof Notification==='undefined'?'none':Notification.permission;
 const panel=()=>{const N=lxNotifs(),sn=seen();const P=perm(),en=LS('lotex.npush',false)&&P==='granted';
  const pb=P==='none'?'<small class="muted">المتصفح لا يدعم الإشعارات</small>':P==='denied'?'<small class="muted">الإشعارات محظورة من المتصفح: فعّلها من إعدادات الموقع (رمز القفل بجانب الرابط)</small>':`<label class="nsw"><input type="checkbox" id="n-push"${en?' checked':''}> إشعارات على سطح المكتب والجوال</label>`;
  return `<div class="nh"><b>الإشعارات</b>${N.length?'<button class="sm ghost" data-act="nread">تحديد الكل كمقروء</button>':''}</div>
  <div class="nl">${N.map(n=>`<a class="ni n-${n.lvl}${sn.has(n.key)?'':' new'}" href="${n.href}" data-nk="${esc(n.key)}"><span class="nd"></span><span><b>${esc(n.title)}</b><small>${esc(n.sub||'')}</small></span></a>`).join('')||'<div class="ne">لا توجد إشعارات جديدة ✓</div>'}</div>
  <div class="nf">${pb}<details><summary>أنواع الإشعارات</summary>${NT.map(([k,l])=>`<label class="nsw"><input type="checkbox" data-nt="${k}"${on(k)?' checked':''}> ${l}</label>`).join('')}</details></div>`};
 const push=N=>{if(!LS('lotex.npush',false)||perm()!=='granted')return;const done=new Set(LS('lotex.npushed',[])),sn=seen();let c=0;
  for(const n of N){if(done.has(n.key)||sn.has(n.key))continue;done.add(n.key);if(c++<3)try{const x=new Notification('لوتكس · '+n.title,{body:n.sub||'',icon:'icon-192.png',tag:n.key,lang:'ar',dir:'rtl'});x.onclick=()=>{window.focus();location.hash=n.href.slice(1);x.close()}}catch(e){}}
  SV('lotex.npushed',[...done].slice(-500))};
 const paint=()=>{const B=$('#bell');if(!B)return;const N=lxNotifs(),sn=seen(),u=N.filter(n=>!sn.has(n.key)).length;const m=$('#hbell-m'),open=m&&!m.hidden;
  B.innerHTML=bellHtml(N,u);if(open){const m2=$('#hbell-m');m2.innerHTML=panel();m2.hidden=false}push(N)};
 window.lxBell=paint;
 {const _r=render;render=function(){const x=_r();try{paint()}catch(e){console.error(e)}return x}}
 setInterval(()=>{try{if(!document.hidden)paint()}catch(e){}},60000);
 const markAll=()=>{SV('lotex.nseen',[...new Set([...seen(),...lxNotifs().map(n=>n.key)])].slice(-1000))};
 document.addEventListener('click',e=>{if(e.target.closest('#hbell')){const m=$('#hbell-m');const o=m.hidden;closeH();if(o){m.innerHTML=panel();m.hidden=false}e.stopPropagation();return}
  const a=e.target.closest('.ni[data-nk]');if(a){const s=seen();s.add(a.dataset.nk);SV('lotex.nseen',[...s].slice(-1000));setTimeout(paint,0);return}
  if(e.target.closest('[data-act=nread]')){markAll();paint();const m=$('#hbell-m');m.innerHTML=panel();m.hidden=false;e.stopPropagation();return}
  if(e.target.closest('#hbell-m'))e.stopPropagation()},true);
 document.addEventListener('change',async e=>{const t=e.target;if(t.dataset&&t.dataset.nt){const o=LS('lotex.ntypes',{});o[t.dataset.nt]=t.checked;SV('lotex.ntypes',o);paint();$('#hbell-m').innerHTML=panel();$('#hbell-m').hidden=false;return}
  if(t.id==='n-push'){if(t.checked){let p=perm();if(p==='default'){try{p=await Notification.requestPermission()}catch(err){}}
    if(p==='granted'){SV('lotex.npush',true);SV('lotex.npushed',lxNotifs().map(n=>n.key));toast('تم تفعيل الإشعارات على هذا الجهاز');try{new Notification('لوتكس كونسول',{body:'الإشعارات مفعّلة. هيوصلك تنبيه لما يحصل جديد.',icon:'icon-192.png'})}catch(err){}}
    else{t.checked=false;toast(p==='denied'?'الإشعارات محظورة من المتصفح: فعّلها من إعدادات الموقع':'لم يتم السماح بالإشعارات')}}
   else{SV('lotex.npush',false);toast('أُوقفت إشعارات الجهاز')}const m=$('#hbell-m');m.innerHTML=panel();m.hidden=false}});
}

/* ===== طباعة الفاتورة على الجوال (آيفون من الشاشة الرئيسية لا يدعم window.print) ===== */
{const IOSPWA=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches&&/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)&&'ontouchend' in document;
 const touch=()=>matchMedia('(pointer:coarse)').matches;
 const rcPng=async el=>{const R=el.getBoundingClientRect(),P=14,k=3;const W=Math.ceil(R.width)+P*2,H=Math.ceil(R.height)+P*2;const c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,W,H);const ox=R.left-P,oy=R.top-P;
  for(const e of el.querySelectorAll('*')){if(e.closest('svg'))continue;const cs=getComputedStyle(e),r=e.getBoundingClientRect();for(const[s,yy]of[['Top',r.top],['Bottom',r.bottom]]){const w=parseFloat(cs['border'+s+'Width']);const st=cs['border'+s+'Style'];if(w>0&&st!=='none'&&st!=='hidden'){x.strokeStyle=cs['border'+s+'Color'];x.lineWidth=w;x.setLineDash(st==='dashed'?[4,3]:st==='dotted'?[1,2]:[]);x.beginPath();x.moveTo(r.left-ox,yy-oy);x.lineTo(r.right-ox,yy-oy);x.stroke()}}}
  x.setLineDash([]);x.textBaseline='middle';x.textAlign='center';const rg=document.createRange();const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
  while(n=tw.nextNode()){const t=n.nodeValue;if(!t.trim())continue;const p=n.parentElement;if(!p||p.closest('svg'))continue;const cs=getComputedStyle(p);if(cs.visibility==='hidden'||cs.display==='none')continue;x.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;x.fillStyle=cs.color;try{x.direction=cs.direction}catch(e){}
   const re=/\S+/g;let m;while(m=re.exec(t)){rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const rr=rg.getBoundingClientRect();if(!rr.width)continue;x.fillText(m[0],rr.left-ox+rr.width/2,rr.top-oy+rr.height/2)}}
  for(const s of el.querySelectorAll('svg')){const r=s.getBoundingClientRect();if(!r.width)continue;const cl=s.cloneNode(true);cl.setAttribute('xmlns','http://www.w3.org/2000/svg');cl.setAttribute('width',r.width);cl.setAttribute('height',r.height);const im=new Image();await new Promise(res=>{im.onload=res;im.onerror=res;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(cl))});try{x.drawImage(im,r.left-ox,r.top-oy,r.width,r.height)}catch(e){}}
  return new Promise(res=>c.toBlob(res,'image/png'))};
 window.__rcPng=rcPng;
 const sysPrint=html=>{let el=document.getElementById('rcpt');if(!el){el=document.createElement('div');el.id='rcpt';document.body.appendChild(el)}el.innerHTML=html;document.body.classList.add('printing');
  const done=()=>{document.body.classList.remove('printing');removeEventListener('afterprint',done)};addEventListener('afterprint',done);window.print();setTimeout(done,touch()?60000:1500)};
 const preview=html=>{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}});let d=document.getElementById('rcdlg');if(!d){d=document.createElement('dialog');d.id='rcdlg';d.className='md';document.body.appendChild(d)}
  const ios=IOSPWA();d.innerHTML=`<h2 style="padding:14px 16px 0;margin:0">معاينة الفاتورة</h2><div class="rcwrap"><div id="rcbox">${html}</div></div>
  <div class="rcbtns">${ios?'':'<button type="button" data-rc="print">طباعة</button>'}<button type="button" class="${ios?'':'ghost'}" data-rc="share" disabled>مشاركة / طباعة كصورة</button><button type="button" class="ghost" data-rc="x">إغلاق</button></div>
  ${ios?'<p class="muted rcnote">من زر المشاركة اختار "طباعة" أو أرسلها واتساب أو احفظها في الصور.</p>':''}`;
  d.showModal();let blob=null;const sb=d.querySelector('[data-rc=share]');setTimeout(async()=>{try{blob=await rcPng(d.querySelector('#rcbox .rc')||d.querySelector('#rcbox'))}catch(e){console.error(e)}if(blob)sb.disabled=false},120);
  d.onclick=async e=>{const b=e.target.closest('[data-rc]');if(!b)return;const a=b.dataset.rc;if(a==='x'){d.close();return}
   if(a==='print'){d.close();sysPrint(html);return}
   if(a==='share'&&blob){const ref=(html.match(/(INV|CN|OR)-\d+/)||['فاتورة'])[0];const f=new File([blob],'lotex-'+ref+'.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'فاتورة '+ref})}catch(err){}}
    else{const u=URL.createObjectURL(blob);d.querySelector('.rcwrap').innerHTML=`<img src="${u}" alt="الفاتورة" style="width:100%;max-width:320px;display:block;margin:auto">`;toast('اضغط مطولاً على الصورة لحفظها أو مشاركتها')}}}};
 printHtml=function(html){if(touch()||IOSPWA())preview(html);else{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}});sysPrint(html)}};
}

/* ===== أكثر من بريد على بيانات المطعم (أعضاء الحساب السحابي) ===== */
{const isM=()=>!!(SBX&&SBX.member&&SBX.member());
 const _cu=curUser;curUser=function(){if(!isM())return _cu();const em=(SBX.email()||'').toLowerCase();const act=S.users.filter(u=>u.active!==false&&!u.deleted);
  const me=act.find(u=>!u.owner&&(u.email||'').trim().toLowerCase()===em);const sel=act.find(u=>u.id===localStorage.getItem(ULS));
  if(sel&&me&&sel.id!==me.id&&sel.pin)return sel;return me||{id:'_none',name:em||'مستخدم',role:'_none',branches:[],dash:false,app:false}};
 addEventListener('lotex-member',()=>{try{localStorage.removeItem(ULS)}catch(e){}});
 // تنبيه في صفحة المستخدمين لشرح الدخول بالبريد
 const _r=render;render=function(){const x=_r();try{if(route()==='users'&&SBX&&!isM()){const m=$('#main');if(m&&!$('#cloudnote')){const h=m.querySelector('.head');const miss=SBX.membersMissing&&SBX.membersMissing();
   const html=`<div id="cloudnote" class="cnote${miss?' bad':''}">${miss?'<b>دخول الموظفين بالبريد غير مفعّل بعد:</b> شغّل ملف الإعداد في قاعدة البيانات مرة واحدة (Supabase ← SQL Editor). بعدها أي مستخدم له بريد إلكتروني ووصول للوحة التحكم يقدر يدخل بإيميله على نفس بيانات المطعم.':'<b>دخول الموظفين بالبريد:</b> أي مستخدم نشط له بريد إلكتروني و"الوصول للوحة التحكم" مفعّل يقدر يسجل دخول بإيميله ويشوف بيانات المطعم حسب صلاحيات دوره. أنشئ له حساب الدخول من Supabase ← Authentication ← Users ← Add user بنفس البريد.'}</div>`;
   if(h)h.insertAdjacentHTML('afterend',html);else m.insertAdjacentHTML('afterbegin',html)}}}catch(e){console.error(e)}return x}}
Object.defineProperties(window.__lx,{persist:{value:(...k)=>persist(...k)},render:{value:()=>render()},ME:{get(){return ME}},SBX:{get(){return SBX}}});

/* ===== تحديث تلقائي للنسخة (الموقع فقط) ===== */
if(window.LOTEX_VER&&/^https?:/.test(location.protocol)){const chk=async()=>{if(document.hidden)return;try{const r=await fetch(location.pathname+'?v='+Date.now(),{cache:'no-store'});const t=await r.text();const m=t.match(/LOTEX_VER="(\d+)"/);
  if(m&&m[1]>window.LOTEX_VER){const busy=window.__lxSyncing||document.querySelector('dialog[open]')||(typeof cart!=='undefined'&&cart.lines&&cart.lines.length);if(!busy){location.reload();return}
   if(!document.getElementById('updbar')){document.body.insertAdjacentHTML('beforeend','<button id="updbar" type="button" onclick="location.reload()">يوجد تحديث جديد للبرنامج · اضغط للتحديث</button>')}}}catch(e){}};
 setTimeout(chk,4000);setInterval(chk,5*60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()})}

/* ===== تغيير كلمة مرور حساب الدخول ===== */
document.addEventListener('click',e=>{if(!e.target.closest('[data-act=chpw]')||!SBX)return;e.stopPropagation();closeH();
 const d=$('#dlg');d.innerHTML=`<form id="pwfrm"><h2>تغيير كلمة المرور</h2><div class="grid"><p class="muted" style="grid-column:1/-1">الحساب: <b dir="ltr">${esc(SBX.email()||'')}</b></p>
 <label style="grid-column:1/-1">كلمة المرور الجديدة<input id="pw1" type="password" dir="ltr" autocomplete="new-password" minlength="6" required></label>
 <label style="grid-column:1/-1">تأكيد كلمة المرور<input id="pw2" type="password" dir="ltr" autocomplete="new-password" minlength="6" required></label><p id="pwerr" class="warn" style="grid-column:1/-1"></p></div>
 <div class="btns"><button type="submit">حفظ</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;dlgSize('sm');d.showModal();setTimeout(()=>$('#pw1').focus(),0);
 $('#pwfrm').onsubmit=async ev=>{ev.preventDefault();const a=$('#pw1').value,b=$('#pw2').value,er=$('#pwerr');if(a.length<6){er.textContent='كلمة المرور لازم تكون 6 أحرف على الأقل';return}if(a!==b){er.textContent='كلمتا المرور غير متطابقتين';return}
  er.textContent='جارٍ الحفظ…';try{await SBX.changePassword(a);d.close();toast('تم تغيير كلمة المرور. استخدمها في الدخول القادم')}catch(x){er.textContent='تعذّر التغيير: '+(x.message||x)}}},true);

/* ===== التكلفة الثابتة للمنتج: حقل ظاهر عند اختيار "تكلفة ثابتة" + قسم في صفحة المنتج ===== */
{const F=(CRUD.products.fields||[]).find(f=>f.k==='fcost');if(F){delete F.adv;F.h='تكلفة المنتج للوحدة. تُستخدم بدل تكلفة المكونات عند اختيار طريقة حساب التكلفة: تكلفة ثابتة';F.l='التكلفة الثابتة (ر.س)'}
 const sync=()=>{const s=document.getElementById('f-costMethod'),f=document.getElementById('f-fcost');if(!s||!f)return;const opts=[...s.options].map(o=>o.value);if(!opts.includes('ingredients'))return;
  const w=f.closest('label,.fld,.field,div');if(w)w.style.display=s.value==='fixed'?'':'none';if(s.value==='fixed'&&w)f.required=true;else f.required=false};
 document.addEventListener('change',e=>{if(e.target.id==='f-costMethod')sync()});
 const _of=openForm;openForm=function(){const r=_of.apply(this,arguments);try{sync()}catch(e){}return r};
 const _pp=productPage;productPage=function(id){let h=_pp(id);const p=byId('products',id);if(!p)return h;const fixed=p.costMethod==='fixed';
  const body=fixed?`<div class="kvs" style="padding:14px 16px;display:flex;gap:28px;flex-wrap:wrap"><div><small class="muted">التكلفة الثابتة للوحدة</small><div style="font-size:20px;font-weight:800">${money(+p.fcost||0)}</div></div><div><small class="muted">نسبة التكلفة من السعر</small><div style="font-size:20px;font-weight:800">${pct(p.price?(+p.fcost||0)/p.price*100:0)}</div></div><div><small class="muted">الربح للوحدة</small><div style="font-size:20px;font-weight:800">${money((+p.price||0)-(+p.fcost||0))}</div></div></div><p class="muted" style="padding:0 16px 14px;margin:0">تكلفة المنتج في الطلبات والتقارير = التكلفة الثابتة. المكونات (إن وجدت) تُخصم من المخزون فقط.</p>`
   :`<p class="muted" style="padding:14px 16px;margin:0">التكلفة محسوبة من المكونات. لتحديد تكلفة ثابتة بدلها اضغط «تحديد تكلفة ثابتة».</p>`;
  const sec=section('التكلفة',body,`<button class="sm ghost" data-act="pp-fcost" data-id="${p.id}">${fixed?'تعديل التكلفة الثابتة':'تحديد تكلفة ثابتة'}</button>`);
  const i=h.indexOf('<div class="card list"><div class="lt"><h3 class="lth">المكونات</h3>');h=i>=0?h.slice(0,i)+sec+h.slice(i):h+sec;
  if(fixed)h=h.replace(/(<[^>]*>)تكلفة المكونات(<)/,'$1التكلفة الثابتة$2');return h};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=pp-fcost]');if(!b)return;e.stopPropagation();const p=byId('products',b.dataset.id);if(!p)return;
  openForm('التكلفة الثابتة · '+esc(p.name),[{k:'costMethod',l:'طريقة حساب التكلفة',t:'sel',req:1,o:()=>[['fixed','تكلفة ثابتة'],['ingredients','من المكونات']]},{k:'fcost',l:'التكلفة الثابتة (ر.س)',t:'num',h:'تكلفة الوحدة الواحدة من المنتج'}],{costMethod:p.costMethod||'ingredients',fcost:p.fcost||''},v=>{p.costMethod=v.costMethod;p.fcost=+v.fcost||0;if(p.costMethod==='fixed'&&!(p.fcost>0))throw new Error('أدخل التكلفة الثابتة');p.updated=localStamp();persist('products');toast('تم حفظ التكلفة');render()})},true);
}
