// ===== Lotex ops: cashier screen, kitchen display, users/roles, e-invoices =====
// ---------- users & permissions ----------
const ULS='lotex.user';
const acctEmail=()=>(SBX&&SBX.email&&SBX.email())||'';
// the signed-in account is always the owner: full permissions, cannot be removed, demoted or limited
function ensureOwner(){let r=S.roles.find(x=>x.owner),ch=false;if(!r){r={id:uid(),name:'المالك',all:true,owner:true,perms:[]};S.roles.unshift(r);ch=true}
 if(!r.all){r.all=true;ch=true}let u=S.users.find(x=>x.owner);const em=SBX&&SBX.member&&SBX.member()?'':acctEmail();
 if(!u){u={id:uid(),name:'المالك',email:em,pin:'',role:r.id,branches:[],active:true,owner:true,created:localStamp()};S.users.unshift(u);ch=true}
 if(em&&u.email!==em){u.email=em;ch=true}if(u.role!==r.id||u.active===false||(u.branches||[]).length){u.role=r.id;u.active=true;u.branches=[];ch=true}
 if(ch&&S.branches.length)persist('users','roles');return u}
function curUser(){const id=localStorage.getItem(ULS);const act=S.users.filter(u=>u.active!==false&&!u.deleted);return act.find(u=>u.id===id)||act.find(u=>u.owner)||null}
function roleOf(u){return u?byId('roles',u.role):null}
function can(p){const u=curUser();if(!u||u.owner)return true;const r=roleOf(u);return !!r&&(r.all||(r.perms||[]).includes(p))}
const ALWAYS=['settings'];
const canPage=k=>k==='dashboard'&&!curUser()?true:ALWAYS.includes(k)||can(k);
function need(p){if(!can(p))throw new Error('لا تملك الصلاحية: '+((PERMS.find(x=>x[0]===p)||[])[1]||p))}
function userBranches(){const u=curUser();return u&&(u.branches||[]).length?u.branches:null}
const permOpts=()=>[...NAV.flatMap(([g,xs])=>xs.filter(x=>!ALWAYS.includes(x[0])).map(([k,l])=>[k,'صفحة: '+l])),...PERMS.map(([k,l])=>[k,'إجراء: '+l])];
Object.assign(CRUD,{
 users:{title:'المستخدمون',one:'المستخدم',add:'إضافة مستخدم',editable:r=>!r.owner,delIf:r=>!r.owner,tabs:[['الكل',r=>1],['نشط',r=>r.active!==false],['غير نشط',r=>r.active===false]],
  cols:[['الاسم',r=>r.name+(r.owner?' (المالك)':'')],['البريد الإلكتروني',r=>r.email||'—'],['الدور',r=>nameOf('roles',r.role)],['الفروع',r=>(r.branches||[]).map(b=>nameOf('branches',b)).join('، ')||'كل الفروع'],['رمز الدخول',r=>r.pin?'••••':'بدون'],['الحالة',r=>r.active===false?'غير نشط':'نشط',r=>r.active===false?'tag':'tag ok']],
  fields:[{k:'name',l:'الاسم',req:1},{k:'email',l:'البريد الإلكتروني'},{k:'pin',l:'رمز الدخول (PIN) من 4 أرقام'},{k:'role',l:'الدور',t:'sel',o:opts('roles'),req:1},{k:'active',l:'نشط',t:'chk',def:true},{k:'branches',l:'الفروع المسموحة (اتركها فارغة لكل الفروع)',t:'multi',o:opts('branches')}]},
 roles:{title:'الأدوار والصلاحيات',one:'الدور',add:'إنشاء دور',editable:r=>!r.owner,delIf:r=>!r.owner&&!S.users.some(u=>u.role===r.id),cols:[['الدور',r=>r.name+(r.owner?' (حساب المالك)':'')],['الصلاحيات',r=>r.all?'كل الصلاحيات':(r.perms||[]).length+' صلاحية'],['المستخدمون',r=>S.users.filter(u=>u.role===r.id).length]],
  fields:[{k:'name',l:'اسم الدور',req:1},{k:'all',l:'كل الصلاحيات (مدير النظام)',t:'chk'},{k:'perms',l:'الصلاحيات',t:'multi',o:permOpts}]},
 stations:{title:'محطات المطبخ',one:'المحطة',add:'إنشاء محطة',cols:[['المحطة',r=>r.name],['التصنيفات',r=>(r.cats||[]).map(c=>nameOf('categories',c)).join('، ')]],
  fields:[{k:'name',l:'اسم المحطة',req:1},{k:'cats',l:'تصنيفات المنتجات التي تظهر فيها',t:'multi',o:opts('categories')}]},
 invoices:{title:'الفواتير الإلكترونية',one:'الفاتورة',ro:1,doc:1,branchKey:'branch',tabs:[['الكل',r=>1],['فواتير ضريبية مبسطة',r=>r.kind==='فاتورة ضريبية مبسطة'],['إشعارات دائنة',r=>r.kind==='إشعار دائن']],
  cols:[['رقم الفاتورة',r=>r.num],['مرجع الطلب',r=>r.order],['النوع',r=>r.kind],['الفرع',r=>nameOf('branches',r.branch)],['المصدر',r=>r.source],['الإجمالي شامل الضريبة',r=>money(r.total)],['الضريبة',r=>money(r.tax)],['حالة الربط',r=>r.status,r=>r.status==='جاهزة للربط'?'tag ok':'tag'],['تاريخ العمل',r=>r.date]],
  fields:[{k:'num',l:'رقم الفاتورة'},{k:'order',l:'مرجع الطلب'},{k:'kind',l:'النوع',t:'sel',o:()=>[['فاتورة ضريبية مبسطة','فاتورة ضريبية مبسطة'],['إشعار دائن','إشعار دائن']]},{k:'branch',l:'الفرع',t:'sel',o:opts('branches')}],
  doc:r=>({info:[['رقم الفاتورة',r.num],['النوع',r.kind],['مرجع الطلب',r.order],['الفاتورة الأصلية',r.ref0],['الفرع',brName(r.branch)],['تاريخ الإصدار',r.date],['عداد الفواتير (ICV)',r.icv],['المعرّف (UUID)',r.uuid],['الإجمالي بدون ضريبة',money(r.net)],['ضريبة القيمة المضافة',money(r.tax)],['الإجمالي شامل الضريبة',money(r.total)],['حالة الربط',r.status],['بصمة الفاتورة',r.hash],['بصمة الفاتورة السابقة (PIH)',r.pih]],
   title:'بنود الفاتورة',...(()=>{const od=S.orders.find(x=>x.ref===r.order);const ls=od?od.lines:[];return{head:['الصنف','الكمية','سعر الوحدة','الضريبة','الإجمالي'],rows:ls.map(l=>[l.name,l.qty,money(l.unit),money(l.tax),money(l.gross)]),foot:['الإجمالي','','',money(r.tax),money(r.total)]}})(),extra:`<div class="card qrbox">${qrSvg(r.qr,4)}<div><h3>رمز الاستجابة السريعة</h3><p class="muted">يحتوي اسم البائع والرقم الضريبي ووقت الفاتورة والإجمالي والضريبة بصيغة TLV كما تطلب هيئة الزكاة والضريبة والجمارك في المرحلة الأولى.</p><button data-act="pinv" data-id="${r.id}">طباعة الفاتورة</button></div></div>`})}
});
// ---------- QR & receipt ----------
function qrSvg(text,cell=3){try{const q=qrcode(0,'M');q.addData(text);q.make();return q.createSvgTag({cellSize:cell,margin:2})}catch(e){return '<span class="muted">تعذّر إنشاء الرمز</span>'}}
function receiptHtml(o,inv){const co=S.meta.co||{};const C=cfg('inv');const b=byId('branches',o.branch)||{};const credit=inv&&inv.kind==='إشعار دائن';
 return `<div class="rc">${C.logo?`<img class="rlogo" src="${esc(C.logo)}" alt="">`:''}<h2>${esc(co.name||'لوتكس كونسول')}</h2>${C.head?`<p class="rpre">${esc(C.head)}</p>`:''}<p>${esc(b.name||'')}${co.address?' · '+esc(co.address):''}</p><p>الرقم الضريبي: ${esc(co.vat||'—')}${co.cr?' · س.ت: '+esc(co.cr):''}</p>
 <h3>${credit?'إشعار دائن':esc(C.title||'فاتورة ضريبية مبسطة')}</h3><p>رقم الفاتورة: <b>${esc(inv?inv.num:'—')}</b>${credit?'<br>الفاتورة الأصلية: '+esc(inv.ref0||''):''}<br>${C.showCheck!==false?'الطلب: '+esc(o.ref)+' · ':''}${C.showNum!==false?'رقم '+esc(o.num||'')+' · ':''}${esc(o.type||'')}${o.table?' · طاولة '+esc(o.table):''}<br>التاريخ: ${esc(inv?inv.date:o.date)}${C.showCreator!==false?'<br>الكاشير: '+esc(o.createdBy||''):''}${C.showCloser?'<br>أغلق بواسطة: '+esc(o.closedBy||o.createdBy||''):''}${C.custPhone&&o.type==='استلام'&&o.customer?'<br>هاتف العميل: '+esc((byId('customers',o.customer)||{}).phone||''):''}</p>
 <table><thead><tr><th>الصنف</th><th>الكمية</th><th>الإجمالي</th></tr></thead><tbody>${o.lines.map(l=>`<tr><td>${esc(l.name)}${(l.mods||[]).filter(m=>!(C.hideFree&&!(+m.price))).map(m=>'<br><small>+ '+esc(m.name)+'</small>').join('')}</td><td>${l.qty}</td><td>${money(l.gross)}</td></tr>`).join('')}</tbody></table>
 <div class="sum">${C.showSub!==false?`<span>المجموع</span><b>${money(o.sub)}</b>`:''}${o.disc?`<span>الخصم</span><b>-${money(o.disc)}</b>`:''}${o.fee?`<span>رسوم التوصيل</span><b>${money(o.fee)}</b>`:''}${(o.charges||[]).map(c=>`<span>${esc(c.name)}</span><b>${money(c.amount)}</b>`).join('')}<span>الإجمالي بدون ضريبة</span><b>${money(o.total-o.tax)}</b><span>ضريبة القيمة المضافة</span><b>${money(o.tax)}</b><span class="big">الإجمالي شامل الضريبة</span><b class="big">${money(credit?inv.total:o.total)}</b>
 ${o.pay.map(p=>`<span>${esc(p.method)}</span><b>${money(p.amount)}</b>`).join('')}${o.tendered?`<span>المبلغ المستلم</span><b>${money(o.tendered)}</b><span>الباقي</span><b>${money(o.change)}</b>`:''}</div>
 ${inv?`<div class="rqr">${qrSvg(inv.qr,3)}</div>`:''}<p class="muted">${esc(C.foot||'شكرًا لزيارتكم')}</p></div>`}
function printHtml(html){let el=document.getElementById('rcpt');if(!el){el=document.createElement('div');el.id='rcpt';document.body.appendChild(el)}el.innerHTML=html;document.body.classList.add('printing');window.print();setTimeout(()=>document.body.classList.remove('printing'),500)}
function printOrder(o,credit){const inv=S.invoices.find(i=>i.num===(credit?o.creditNote:o.invoice));printHtml(receiptHtml(o,inv))}

// ---------- cashier screen ----------
const PAYM0=[['نقدي','نقد'],['مدى','بطاقة'],['بطاقة ائتمان','بطاقة'],['آبل باي','بطاقة'],['تطبيق التوصيل','أخرى'],['آجل','حساب آجل']];
const pmOf=n=>(S.paymethods||[]).find(x=>x.name===n);
const isCash=n=>{const m=pmOf(n);return m?m.type==='نقد':n==='نقدي'};
const isCredit=n=>{const m=pmOf(n);return m?m.type==='حساب آجل':n==='آجل'};
function payNames(b){const l=(S.paymethods||[]).filter(x=>!x.deleted&&x.active!==false);if(!l.length)return PAYM0.map(x=>x[0]);const br=byId('branches',b);const off=(br&&br.inactivePays)||[];return l.filter(x=>!off.includes(x.id)).sort((a,c)=>(a.sort??999)-(c.sort??999)).map(x=>x.name)}
function posView(){const ub=userBranches();if(!cart.branch||!byId('branches',cart.branch)||(ub&&!ub.includes(cart.branch)))cart.branch=BR||(ub?ub[0]:(S.branches[0]||{}).id)||'';const cat=ui.posCat||'';const q=(ui.posQ||'').trim();
 const prods=S.products.filter(p=>p.active&&!p.deleted&&(!cat||p.cat===cat)&&(!q||p.name.includes(q)||(p.code||'').includes(q)||(p.barcode||'')===q));const cats=S.categories.filter(c=>!c.deleted&&S.products.some(p=>p.cat===c.id&&p.active&&!p.deleted));
 const d=cart.lines.length?priceOrder(cart):{lines:[],sub:0,disc:0,tax:0,fee:0,chg:0,total:0};const held=S.held.filter(h=>!h.branch||h.branch===cart.branch);const type=cart.type||'محلي';
 return `<div class="head"><h1>شاشة الكاشير</h1><div class="btns"><div class="seg">${OTYPES.map(t=>`<button data-act="ctype" data-v="${t}" class="${t===type?'on':''}">${t}</button>`).join('')}</div><button class="ghost" data-act="held">الطلبات المعلقة <small class="badge">${held.length}</small></button><button class="ghost" data-act="fs">${document.body.classList.contains('fs')?'إنهاء ملء الشاشة':'ملء الشاشة'}</button></div></div>
 <div class="pos"><div><div class="posbar"><input id="pos-q" data-act="posq" placeholder="ابحث بالاسم أو الكود أو امسح الباركود" value="${esc(ui.posQ||'')}" aria-label="بحث المنتجات"></div><div class="tabs">${[['','الكل'],...cats.map(c=>[c.id,c.name])].map(([v,l])=>`<button data-act="poscat" data-v="${v}" class="${v===cat?'on':''}">${esc(l)}</button>`).join('')}</div>
 <div class="tiles">${prods.map(p=>`<button class="tile" data-act="padd" data-id="${p.id}"><b>${esc(p.name)}</b><span>${p.priceMethod==='open'?'سعر مفتوح':money(p.price)}</span></button>`).join('')}${!q&&!cat?S.combos.filter(c=>c.active!==false&&!c.deleted).map(c=>`<button class="tile combo" data-act="cadd" data-id="${c.id}"><b>${esc(c.name)}</b><span>كومبو · ${money(c.price)}</span></button>`).join(''):''}</div></div>
 <div class="card cart"><div class="grid">${selHtml('c-branch',opts('branches')().filter(([id])=>!ub||ub.includes(id)),cart.branch,null).replace('<select','<select aria-label="الفرع"')}${selHtml('c-source',srcOpts(cart.branch),cart.source,null).replace('<select','<select aria-label="المصدر"')}
 ${type==='محلي'?`<input id="c-table" value="${esc(cart.table||'')}" placeholder="رقم الطاولة" aria-label="رقم الطاولة">`:''}<input id="c-guests" type="number" min="1" value="${esc(cart.guests||1)}" aria-label="عدد الزوار" title="عدد الزوار">
 ${selHtml('c-customer',opts('customers')().filter(([id])=>!byId('customers',id).black),cart.customer,'بدون عميل')}${type==='توصيل'?selHtml('c-zone',opts('zones')(),cart.zone,'منطقة التوصيل'):''}
 ${can('act.discount')?selHtml('c-promo',S.promos.filter(p=>p.active!==false&&!p.deleted).map(p=>[p.id,p.name]),cart.promo,'بدون خصم'):''}</div>
 <ul class="cl">${d.lines.map((l,i)=>`<li><div><b>${esc(l.name)}</b>${(l.mods||[]).map(m=>`<small> + ${esc(m.name)}</small>`).join('')}<br><small>${money(l.unit)}</small></div><div class="qty"><button class="sm ghost" data-act="cq" data-i="${i}" data-d="-1" aria-label="إنقاص">−</button><span>${l.qty}</span><button class="sm ghost" data-act="cq" data-i="${i}" data-d="1" aria-label="زيادة">+</button></div><b>${money(l.gross)}</b></li>`).join('')||'<li class="empty">اختر منتجًا لإضافته</li>'}</ul>
 <input id="c-notes" value="${esc(cart.notes||'')}" placeholder="ملاحظات المطبخ" aria-label="ملاحظات المطبخ">
 <div class="sum"><span>المجموع الفرعي</span><b>${money(d.sub)}</b><span>الخصم</span><b>${money(d.disc)}</b><span>الضريبة</span><b>${money(d.tax)}</b>${d.fee?`<span>التوصيل</span><b>${money(d.fee)}</b>`:''}${d.chg?`<span>الرسوم</span><b>${money(d.chg)}</b>`:''}<span class="big">الإجمالي</span><b class="big">${money(d.total)}</b></div>
 <div class="pbtns"><button class="ghost" data-act="hold"${d.lines.length?'':' disabled'}>تعليق</button><button class="ghost" data-act="cclear"${d.lines.length?'':' disabled'}>إلغاء</button><button class="wide" data-act="checkout"${d.lines.length?'':' disabled'}>الدفع · ${money(d.total)}</button></div></div></div>`}
function addProduct(pid){const p=byId('products',pid);const mods=(p.mods||[]).map(m=>byId('modifiers',m)).filter(Boolean);
 if(!mods.length&&p.priceMethod!=='open'){cart.lines.push({kind:'product',pid,qty:1,mods:[]});render();return}
 form=null;$('#dlg').innerHTML=`<form id="modfrm"><h2>${esc(p.name)}</h2>${p.priceMethod==='open'?`<label class="lbl">السعر<input id="open-price" type="number" step="any" required value="${esc(p.price||'')}"></label>`:''}${mods.map((m,mi)=>`<fieldset><legend>${esc(m.name)}</legend><div class="multi">${m.options.map((o,oi)=>`<label class="chk"><input type="checkbox" name="mod" value="${mi}:${oi}"> ${esc(o.name)} ${o.price?'(+'+money(o.price)+')':''}</label>`).join('')}</div></fieldset>`).join('')}<div class="btns"><button type="submit">إضافة</button><button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;
 $('#dlg').showModal();$('#modfrm').onsubmit=e=>{e.preventDefault();const sel=[...document.querySelectorAll('[name=mod]:checked')].map(x=>{const[a,b]=x.value.split(':');return{...mods[a].options[b]}});
  if(p.priceMethod==='open'){const v=+$('#open-price').value;if(!(v>=0))return;sel.unshift({name:'سعر مفتوح',price:v-(+p.price||0),item:'',qty:0})}cart.lines.push({kind:'product',pid,qty:1,mods:sel});$('#dlg').close();render()}}
let pay=null;// {lines:[{method,amount}],method}
function payDialog(){const d=priceOrder(cart);pay=pay||{lines:[],method:appPay(cart.source)||payNames(cart.branch).find(isCash)||payNames(cart.branch)[0]};const paid=r2(pay.lines.reduce((a,x)=>a+x.amount,0));const rem=r2(Math.max(0,d.total-paid));const change=r2(Math.max(0,paid-d.total));
 const pre=String(cfg('pos').presets||'').split(/[,،\s]+/).map(Number).filter(x=>x>0);const quick=rem?[rem,...(pre.length?pre:[10,50,100,200,500]).filter(x=>x>rem)].slice(0,6):[];form=null;
 $('#dlg').innerHTML=`<div class="paydlg"><h2>الدفع · ${money(d.total)}</h2><div class="pm">${payNames(cart.branch).map(m=>`<button class="${pay.method===m?'':'ghost'}" data-act="pmeth" data-v="${m}">${m}</button>`).join('')}</div>
 <label class="lbl">المبلغ<input id="pay-amt" type="number" step="any" inputmode="decimal" value="${rem||''}"></label><div class="quick">${isCash(pay.method)?quick.map(v=>`<button class="ghost sm" data-act="pquick" data-v="${v}">${money(v)}</button>`).join(''):''}</div><button class="ghost" data-act="padd2"${rem?'':' disabled'}>إضافة الدفعة</button>
 <table><tbody>${pay.lines.map((x,i)=>`<tr><td>${esc(x.method)}</td><td>${money(x.amount)}</td><td><button class="sm ghost" data-act="prm" data-i="${i}" aria-label="حذف">✕</button></td></tr>`).join('')||'<tr><td class="empty">لم تُضف دفعات بعد</td></tr>'}</tbody></table>
 <div class="sum"><span>المدفوع</span><b>${money(paid)}</b><span>المتبقي</span><b class="${rem?'warn':''}">${money(rem)}</b><span class="big">الباقي للعميل</span><b class="big">${money(change)}</b></div>
 <div class="btns"><button data-act="pdone"${rem&&!(pay.lines.length===0)?' disabled':''}>${pay.lines.length?'إتمام الطلب':'دفع المبلغ كاملًا وإتمام الطلب'}</button><button class="ghost" data-act="pclose">رجوع</button></div></div>`;if(!$('#dlg').open)$('#dlg').showModal();const a=$('#pay-amt');a&&a.focus()}
function finishPay(){const d=priceOrder(cart);if(!pay.lines.length)pay.lines=[{method:pay.method,amount:d.total}];
 if(pay.lines.some(x=>isCredit(x.method))&&!cart.customer)throw new Error('الدفع الآجل يحتاج اختيار عميل');
 const paid=pay.lines.reduce((a,x)=>a+x.amount,0);const change=r2(Math.max(0,paid-d.total));const lines=pay.lines.map(x=>({...x}));if(change){const c=lines.find(x=>isCash(x.method));if(c)c.amount=r2(c.amount-change)}
 const o=placeOrder({...cart,pay:lines,tendered:change?paid:0,change,createdBy:ME});persist('orders','moves','customers','invoices','meta','held');
 cart.lines=[];cart.notes='';cart.table='';cart.promo='';pay=null;
 $('#dlg').innerHTML=`<div><h2>تم الطلب ${esc(o.ref)}</h2><p>رقم الطلب <b class="bignum">${esc(o.num)}</b></p><div class="sum"><span>الإجمالي</span><b>${money(o.total)}</b>${change?`<span class="big">الباقي للعميل</span><b class="big">${money(change)}</b>`:''}<span>الفاتورة</span><b>${esc(o.invoice||'')}</b></div><p class="muted">أُرسل الطلب إلى شاشة المطبخ وخُصمت المواد من المخزون.</p>
 <div class="btns"><button data-act="pord" data-id="${o.id}">طباعة الفاتورة</button><button class="ghost" data-act="close">طلب جديد</button></div></div>`;render()}
function heldDialog(){const held=S.held.slice().reverse();form=null;$('#dlg').innerHTML=`<div><h2>الطلبات المعلقة</h2>${table(['المرجع','الفرع','الأصناف','الإجمالي','الوقت','بواسطة'],[])
 .replace(/<tbody>.*<\/tbody>/s,`<tbody>${held.map(h=>`<tr class="click" data-act="resume" data-id="${h.id}"><td>${esc(h.ref)}</td><td>${esc(nameOf('branches',h.cart.branch))}</td><td>${h.cart.lines.length}</td><td>${money(priceOrder(h.cart).total)}</td><td>${esc(h.created)}</td><td>${esc(h.by||'')}</td></tr>`).join('')||'<tr><td colspan="6" class="empty">لا توجد طلبات معلقة</td></tr>'}</tbody>`)}<div class="btns"><button class="ghost" data-act="close">إغلاق</button></div></div>`;$('#dlg').showModal()}

// ---------- kitchen display ----------
const mins=t=>Math.max(0,Math.floor((Date.now()-t)/60000));
function kdsView(){const st=ui.kdsSt||'';const stn=st?byId('stations',st):null;const show=ui.kdsAll;
 let list=S.orders.filter(o=>o.kds&&o.status==='تم'&&(!BR||o.branch===BR)&&(show||o.kds.st!=='تم التسليم'));if(show)list=list.filter(o=>o.kds.st!=='تم التسليم'||Date.now()-(o.kds.served||0)<3*3600e3);
 const lineOK=l=>{if(!stn)return true;const src=l.kind==='combo'?byId('combos',l.pid):byId('products',l.pid);if(l.kind==='combo')return (src?src.products:[]).some(p=>(stn.cats||[]).includes((byId('products',p)||{}).cat));return (stn.cats||[]).includes(src&&src.cat)};
 const card=o=>{const ls=o.lines.filter(lineOK);if(!ls.length)return '';const m=mins(o.kds.t0);const cls=o.kds.st==='جاهز'||o.kds.st==='تم التسليم'?'':m>=15?' late':m>=8?' slow':'';const next={'جديد':'بدء التحضير','قيد التحضير':'جاهز','جاهز':'تم التسليم'}[o.kds.st];
  return `<div class="kcard${cls}"><div class="kh"><b>#${esc(o.num)}</b><span>${esc(o.type||'')}${o.table?' · طاولة '+esc(o.table):''}</span><span class="km">${m} د</span></div><div class="ksub">${esc(o.ref)} · ${esc(nameOf('branches',o.branch))}${o.customer?' · '+esc(nameOf('customers',o.customer)):''} · ${esc(o.source)}</div>
  <ul>${ls.map(l=>`<li><b>${l.qty}×</b> ${esc(l.name)}${(l.mods||[]).map(x=>`<small>+ ${esc(x.name)}</small>`).join('')}</li>`).join('')}</ul>${o.notes?`<div class="knote">${esc(o.notes)}</div>`:''}
  ${next?`<button class="wide" data-act="kds" data-id="${o.id}">${next}</button>`:''}</div>`};
 const colsD=[['جديد','جديد'],['قيد التحضير','قيد التحضير'],['جاهز','جاهز للتسليم']].concat(show?[['تم التسليم','تم التسليم (آخر 3 ساعات)']]:[]);
 return `<div class="head"><h1>شاشة المطبخ</h1><div class="btns">${selHtml('kds-st',opts('stations')(),st,'كل المحطات').replace('<select','<select aria-label="المحطة"')}<label class="chk"><input type="checkbox" id="kds-all"${show?' checked':''}> عرض المسلّمة</label><button class="ghost" data-act="fs">${document.body.classList.contains('fs')?'إنهاء ملء الشاشة':'ملء الشاشة'}</button></div></div>
 <p class="muted">تتحدث الشاشة تلقائيًا كل 30 ثانية. يتحول الكرت للأصفر بعد 8 دقائق وللأحمر بعد 15 دقيقة.</p>
 <div class="kds">${colsD.map(([s,l])=>{const xs=list.filter(o=>o.kds.st===s).sort((a,b)=>a.kds.t0-b.kds.t0).map(card).filter(Boolean);return `<div class="kcol"><h3>${l} <small class="badge">${xs.length}</small></h3>${xs.join('')||'<p class="muted empty">لا توجد طلبات</p>'}</div>`}).join('')}</div>`}
setInterval(()=>{if(route()==='kds'&&!$('#dlg').open)render()},30000);

// ---------- user switch ----------
function userDialog(){const us=S.users.filter(u=>u.active!==false);const u=curUser();form=null;
 $('#dlg').innerHTML=`<form id="ufrm"><h2>تبديل المستخدم</h2><p class="muted">المستخدم الحالي: <b>${esc(u?u.name:'المدير')}</b>${u?' · '+esc(nameOf('roles',u.role)):''}</p>${us.length?`<div class="grid"><label>المستخدم${selHtml('u-id',us.map(x=>[x.id,x.name+' · '+nameOf('roles',x.role)]),u&&u.id,null)}</label><label>رمز الدخول (PIN)<input id="u-pin" type="password" inputmode="numeric" autocomplete="off"></label></div>`:'<p>لا يوجد مستخدمون بعد. أضفهم من الإدارة ← المستخدمون.</p>'}
 <div class="btns">${us.length?'<button type="submit">دخول</button>':''}<button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;$('#dlg').showModal();
 const f=$('#ufrm');f.onsubmit=e=>{e.preventDefault();const x=byId('users',$('#u-id').value);if(x.pin&&$('#u-pin').value!==x.pin){toast('رمز الدخول غير صحيح',true);return}localStorage.setItem(ULS,x.id);$('#dlg').close();toast('مرحبًا '+x.name);if(!canPage(route()))location.hash=NAV.flatMap(g=>g[1]).map(x=>x[0]).find(canPage)||'settings';render()}}

// ---------- events ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
 try{switch(a){
 case 'ctype':cart.type=b.dataset.v;if(cart.type!=='توصيل')cart.zone='';render();break;
 case 'fs':document.body.classList.toggle('fs');render();break;
 case 'checkout':e.stopImmediatePropagation();pay=null;payDialog();break;
 case 'pmeth':pay.method=b.dataset.v;payDialog();break;
 case 'pquick':$('#pay-amt').value=b.dataset.v;pay.lines.push({method:pay.method,amount:+b.dataset.v});payDialog();break;
 case 'padd2':{const v=+$('#pay-amt').value;if(!(v>0))throw new Error('أدخل مبلغًا');if(!isCash(pay.method)){const d=priceOrder(cart);const rem=d.total-pay.lines.reduce((x,y)=>x+y.amount,0);if(v>rem+0.001)throw new Error('المبلغ أكبر من المتبقي؛ الباقي يُعاد نقدًا فقط')}pay.lines.push({method:pay.method,amount:r2(v)});payDialog();break}
 case 'prm':pay.lines.splice(+b.dataset.i,1);payDialog();break;
 case 'pclose':$('#dlg').close();break;
 case 'pdone':finishPay();break;
 case 'pord':printOrder(byId('orders',id));break;
 case 'pinv':{const inv=byId('invoices',id);const o=S.orders.find(x=>x.ref===inv.order);printHtml(receiptHtml(o,inv));break}
 case 'oprint':{const o=byId('orders',id);printOrder(o,b.dataset.credit==='1');break}
 case 'hold':{S.held.push({id:uid(),ref:nextRef('HLD'),branch:cart.branch,cart:JSON.parse(JSON.stringify(cart)),created:localStamp(),by:ME});cart.lines=[];cart.notes='';cart.table='';persist('held','meta');toast('عُلّق الطلب');render();break}
 case 'cclear':cart.lines=[];cart.notes='';cart.promo='';render();break;
 case 'held':heldDialog();break;
 case 'resume':{const h=byId('held',id);if(cart.lines.length)throw new Error('أكمل أو علّق الطلب الحالي أولًا');cart=h.cart;S.held=S.held.filter(x=>x.id!==id);persist('held');$('#dlg').close();render();break}
 case 'kds':kdsAdvance(id);persist('orders');render();break;
 case 'user':userDialog();break;
 case 'ownerpin':{const u=curUser();if(!u||!u.owner)throw new Error('هذا الإعداد للمالك فقط');const v=$('#own-pin').value.trim(),n=$('#own-name').value.trim();if(v&&!/^\d{4,8}$/.test(v))throw new Error('رمز الدخول من 4 إلى 8 أرقام');u.pin=v;if(n)u.name=n;persist('users');toast('حُفظت بيانات حساب المالك');render();break}
 case 'saveco':{need('act.data');const v=k=>$('#co-'+k).value.trim();const vat=v('vat');if(vat&&!/^3\d{13}3$/.test(vat))throw new Error('الرقم الضريبي يجب أن يكون 15 رقمًا يبدأ وينتهي بـ 3');S.meta.co={name:v('name'),vat,cr:v('cr'),address:v('address')};persist('meta');toast('حُفظت بيانات الفوترة');render();break}
 }}catch(err){toast(err.message||String(err),true)}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.id==='pos-q'){ui.posQ=t.value;ui.focus='pos-q';render()}else if(t.id==='c-notes'||t.id==='c-table'){cart[t.id.slice(2)]=t.value}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='kds-st'){ui.kdsSt=t.value;render()}else if(t.id==='kds-all'){ui.kdsAll=t.checked;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pos-q'){const p=S.products.find(p=>p.active&&!p.deleted&&(p.barcode===e.target.value.trim()||p.code===e.target.value.trim()));if(p){ui.posQ='';addProduct(p.id)}}});


// ---------- Foodics import (file chosen in settings) ----------
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='tax-incl'){try{need('act.data')}catch(x){t.checked=!t.checked;return toast(x.message,true)}S.meta.taxInclusive=t.checked;persist('meta');toast(t.checked?'الأسعار الآن شاملة الضريبة':'الأسعار الآن غير شاملة الضريبة');return}
 if(t.id!=='fx-file'||!t.files[0])return;try{need('act.data')}catch(x){t.value='';return toast(x.message,true)}
 const f=t.files[0];toast('جارٍ قراءة الملف…');f.text().then(txt=>{txt=txt.replace(/^\uFEFF/,'').trim();let D;try{D=JSON.parse(txt)}catch(x){throw new Error('الملف ليس JSON صالحًا')}if(!D||!D.m||D.idx!=='compact-v1')throw new Error('هذا ليس ملف بيانات فودكس ('+f.name+')');
  ask('سيحل محتوى الملف محل كل البيانات الحالية. متابعة؟',()=>{try{const r=importFoodics(D);BR='';persist(...KEYS,'meta');render();toast(`استُورد ${r.items} مادة و${r.products} منتج و${r.orders} طلب`)}catch(x){toast('تعذّر الاستيراد: '+x.message,true)}})}).catch(x=>toast(x.message,true)).finally(()=>t.value='')},true);
window.__lx={NAV,CRUD,rowsOf,RTABS,GB,get S(){return S},can,curUser};

// boot
try{const raw=localStorage.getItem(LS);if(raw)S={...blank(),...JSON.parse(raw)}}catch(e){}
const h=window.claude?.hot;if(h){h.snapshot(()=>({cart,ui:{period:ui.period,dashTab:ui.dashTab}}))}
const start=d=>{if(d&&d.cart)cart=d.cart;if(d&&d.ui)Object.assign(ui,d.ui);render();SBX?SBX.boot():loadDb()};
h?.ready?h.ready(start):start(h?.data??{});
