/* ===== الأمان: قفل الشاشة، حماية حساب المالك، منع رفع الصلاحيات، فحص الأمان ===== */
{const isM=()=>!!(SBX&&SBX.member&&SBX.member());
 const isOwnerNow=()=>{const u=curUser();return !!(u&&u.owner)&&!isM()};
 const secCfg=()=>Object.assign({lock:15},(S.meta&&S.meta.sec)||{});
 // ---------- رمز المالك مشفّر (PBKDF2) حتى لا يُقرأ من البيانات ----------
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 async function pinHash(pin,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(String(pin)),'PBKDF2',false,['deriveBits']);
  return 'p1$'+hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode('lotex:'+salt),iterations:60000,hash:'SHA-256'},k,256))}
 const hasPin=u=>!!(u&&(u.pin||u.pinh));
 async function pinOk(u,v){if(!u||!v)return false;if(u.pinh)return (await pinHash(v,u.id))===u.pinh;return !!u.pin&&String(v)===String(u.pin)}
 async function migrateOwnerPin(){if(isM()||!crypto.subtle)return;const o=S.users.find(u=>u.owner);if(!o||!o.pin)return;o.pinh=await pinHash(o.pin,o.id);delete o.pin;persist('users')}
 // ---------- مقارنة الصلاحيات (لا يرفع أحد صلاحياته) ----------
 const rp=u=>{if(!u)return{all:false,p:[]};if(u.owner)return{all:true,p:[]};const r=roleOf(u);return{all:!!(r&&r.all),p:(r&&r.perms)||[]}};
 const permsWithin=(t,c)=>c.all||(!t.all&&t.p.every(x=>c.p.includes(x)));
 const brWithin=(t,c)=>{const tb=(t&&t.branches)||[],cb=(c&&c.branches)||[];return !cb.length||(tb.length&&tb.every(b=>cb.includes(b)))};
 const lower=(t,c)=>!t.owner&&permsWithin(rp(t),rp(c))&&brWithin(t,c);
 // ---------- محاولات خاطئة ----------
 let bad=0,until=0;const slow=()=>{if(Date.now()<until)throw new Error('محاولات كثيرة خاطئة. انتظر '+Math.ceil((until-Date.now())/1000)+' ثانية');};
 const fail=()=>{bad++;if(bad>=5){until=Date.now()+60000*Math.min(10,bad-4)}};
 async function acctOk(v){if(!SBX||!v||v.length<6)return false;try{await SBX.verify(v);return true}catch(e){return false}}
 // يقرر هل يسمح بالدخول باسم مستخدم x بالقيمة v (رمز أو كلمة مرور الحساب)
 async function allowAs(x,v,cur){slow();
  if(cur&&x.id===cur.id&&!v)return true;
  if(x.owner){if(await pinOk(x,v))return true;if(!isM()&&await acctOk(v))return true;fail();throw new Error(isM()?'أدخل رمز دخول المالك':'أدخل رمز دخول المالك أو كلمة مرور الحساب')}
  if(hasPin(x)){if(await pinOk(x,v))return true;if(!isM()&&v&&v.length>=6&&await acctOk(v))return true;fail();throw new Error('رمز الدخول غير صحيح')}
  if(isM())throw new Error('هذا المستخدم ليس له رمز دخول. اطلب من المالك إضافة رمز له');
  if(cur&&lower(x,cur))return true;if(await acctOk(v))return true;fail();throw new Error('هذا المستخدم بدون رمز دخول وصلاحياته أعلى. أدخل كلمة مرور الحساب')}
 const afterSwitch=x=>{bad=0;localStorage.setItem(ULS,x.id);toast('مرحبًا '+x.name);if(!canPage(route()))location.hash=NAV.flatMap(g=>g[1]).map(x=>x[0]).find(canPage)||'settings';render()};
 const userOpts=()=>S.users.filter(u=>u.active!==false&&!u.deleted).map(x=>[x.id,x.name+' · '+(x.owner?'المالك':nameOf('roles',x.role)||'بدون دور')]);
 // ---------- تبديل المستخدم ----------
 userDialog=function(){const us=userOpts();const u=curUser();form=null;
  $('#dlg').innerHTML=`<form id="ufrm"><h2>تبديل المستخدم</h2><p class="muted">المستخدم الحالي: <b>${esc(u?u.name:'المدير')}</b>${u?' · '+esc(u.owner?'المالك':nameOf('roles',u.role)):''}</p><div class="grid"><label>المستخدم${selHtml('u-id',us,u&&u.id,null)}</label><label>رمز الدخول (PIN)${isM()?'':' أو كلمة مرور الحساب'}<input id="u-pin" type="password" autocomplete="off"></label><p id="u-err" class="warn" style="grid-column:1/-1"></p></div>
  <div class="btns"><button type="submit">دخول</button><button type="button" class="ghost" data-act="close">إغلاق</button></div></form>`;dlgSize('sm');$('#dlg').showModal();setTimeout(()=>{const p=$('#u-pin');if(p)p.focus()},0);
  $('#ufrm').onsubmit=async e=>{e.preventDefault();const x=byId('users',$('#u-id').value),er=$('#u-err');if(!x)return;er.textContent='جارٍ التحقق…';
   try{await allowAs(x,$('#u-pin').value.trim(),curUser());$('#dlg').close();afterSwitch(x)}catch(err){er.textContent=err.message}}};
 // ---------- الأعضاء (دخول بالبريد) يرون المستخدمين والأدوار فقط ----------
 ['users','roles'].forEach(k=>{if(CRUD[k])Object.defineProperty(CRUD[k],'ro',{get:isM,configurable:true})});
 const _cu=curUser;curUser=function(){const u=_cu();if(!isM())return u;const sel=S.users.find(x=>x.id===localStorage.getItem(ULS)&&x.active!==false&&!x.deleted);
  if(sel&&sel.pinh&&u&&u.id!==sel.id)return sel;return u};
 // ---------- منع رفع الصلاحيات عند تعديل المستخدمين والأدوار ----------
 const _of=openForm;openForm=function(title,fields,rec,onSave,...rest){const isU=fields.some(f=>CRUD.users.fields.includes(f)),isR=!isU&&fields.some(f=>CRUD.roles.fields.includes(f));
  if((isU||isR)&&onSave){const o=onSave;onSave=v=>{if(isM())throw new Error('إدارة المستخدمين والأدوار من حساب المالك فقط');const c=curUser();
   if(c&&!c.owner){if(isU){const t={...rec,...v};if(rec&&rec.id===c.id&&v.role!==undefined&&v.role!==rec.role)throw new Error('لا يمكنك تغيير دورك بنفسك');
     if(t.role&&!permsWithin(rp(t),rp(c)))throw new Error('لا يمكنك إعطاء دور صلاحياته أعلى من صلاحياتك');if(!brWithin(t,c))throw new Error('لا يمكنك إعطاء فروع خارج فروعك')}
    else{const t={all:!!v.all,p:v.perms||[]};if(!permsWithin(t,rp(c)))throw new Error('لا يمكنك إنشاء دور بصلاحيات أعلى من صلاحياتك')}}
   return o(v)}}
  return _of.call(this,title,fields,rec,onSave,...rest)};
 // النسخ الكامل للبيانات يحتاج صلاحية إدارة البيانات
 if(window.lxBackup){const b=window.lxBackup;window.lxBackup=()=>{need('act.data');b()}}
 // حفظ رمز المالك مشفّراً
 document.addEventListener('click',async e=>{const b=e.target.closest('[data-act=ownerpin],[data-act=secpin]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  try{const u=curUser();if(!u||!u.owner||isM())throw new Error('هذا الإعداد للمالك فقط');const pe=$('#own-pin'),ne=$('#own-name');const v=pe?pe.value.trim():'',n=ne?ne.value.trim():'';
   if(v&&!/^\d{4,8}$/.test(v))throw new Error('رمز الدخول من 4 إلى 8 أرقام');if(v&&v!=='••••'){u.pinh=await pinHash(v,u.id);delete u.pin}if(n)u.name=n;persist('users');toast('حُفظ رمز دخول المالك');render()}catch(x){toast(x.message,true)}},true);
 // ---------- قفل الشاشة ----------
 const LK='lotex.locked',LA='lotex.act';let lastW=0;
 const authed=()=>document.body.classList.contains('lx-auth')&&SBX&&SBX.authed&&SBX.authed();
 const touchAct=()=>{const n=Date.now();if(n-lastW>10000){lastW=n;try{localStorage.setItem(LA,String(n))}catch(e){}}};
 ['pointerdown','keydown','touchstart','wheel'].forEach(ev=>addEventListener(ev,()=>{if(!document.getElementById('lxlock'))touchAct()},{passive:true,capture:true}));
 const exempt=()=>route()==='kds';
 function lock(){if(!authed()||document.getElementById('lxlock'))return;try{localStorage.setItem(LK,'1')}catch(e){}document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(x){}});closeH&&closeH();
  const app=$('.app');if(app)app.inert=true;const u=curUser();const L=document.createElement('div');L.id='lxlock';L.setAttribute('role','dialog');L.setAttribute('aria-label','الشاشة مقفلة');
  const pinOnly=hasPin(u)&&!u.owner;
  L.innerHTML=`<form class="lkbox" id="lkf"><img class="lklogo" src="icon-192.png" alt="" onerror="this.remove()"><h2>الشاشة مقفلة</h2><p class="muted">للحفاظ على بياناتك قُفلت الشاشة. أدخل ${pinOnly?'رمز الدخول':'رمز الدخول أو كلمة مرور الحساب'} للمتابعة.</p>
   <div class="lkuser" id="lk-wrap"><b>${esc(u?u.name:'')}</b><small>${esc(u?(u.owner?'المالك':nameOf('roles',u.role)||''):'')}${SBX.email()?' · '+esc(SBX.email()):''}</small></div>
   <label class="lksel" hidden>المستخدم${selHtml('lk-u',userOpts(),u&&u.id,null)}</label>
   <input id="lk-p" type="password" autocomplete="off" placeholder="${pinOnly?'رمز الدخول (PIN)':'الرمز أو كلمة المرور'}" aria-label="رمز الدخول أو كلمة المرور"><p id="lk-e" class="warn"></p>
   <button type="submit" class="wide">فتح</button><div class="lkln"><button type="button" class="link" id="lk-sw">تبديل المستخدم</button><button type="button" class="link" id="lk-out">تسجيل الخروج</button></div></form>`;
  document.body.appendChild(L);setTimeout(()=>{const p=$('#lk-p');if(p)p.focus()},30);
  $('#lk-sw').onclick=()=>{L.querySelector('.lksel').hidden=false;$('#lk-wrap').hidden=true;$('#lk-p').placeholder='رمز دخول المستخدم';$('#lk-p').focus()};
  $('#lk-out').onclick=()=>{unlock(true);SBX.logout()};
  $('#lkf').onsubmit=async e=>{e.preventDefault();const er=$('#lk-e'),v=$('#lk-p').value.trim();const sw=!L.querySelector('.lksel').hidden;const c=curUser();const x=sw?byId('users',$('#lk-u').value):c;if(!x)return;
   if(!v){er.textContent='أدخل الرمز';return}er.textContent='جارٍ التحقق…';
   try{if(!sw&&x){slow();let ok=await pinOk(x,v);if(!ok&&v.length>=6&&(ok=await acctOk(v))&&isM())localStorage.removeItem(ULS);if(!ok){fail();throw new Error('الرمز أو كلمة المرور غير صحيحة')}bad=0;unlock()}
    else{await allowAs(x,v,null);unlock();afterSwitch(x)}}catch(err){er.textContent=err.message;$('#lk-p').select()}}}
 function unlock(silent){try{localStorage.removeItem(LK);localStorage.setItem(LA,String(Date.now()))}catch(e){}lastW=Date.now();const L=document.getElementById('lxlock');if(L)L.remove();const app=$('.app');if(app)app.inert=false;if(!silent)render()}
 window.lxLock=lock;
 const check=()=>{if(!authed()){const L=document.getElementById('lxlock');if(L){L.remove();const a=$('.app');if(a)a.inert=false}return}const m=+secCfg().lock||0;
  if(localStorage.getItem(LK)==='1')return lock();if(!m||exempt())return;const a=+localStorage.getItem(LA)||0;if(a&&Date.now()-a>m*60000)lock()};
 setInterval(check,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 new MutationObserver(()=>{if(authed()){const a=+localStorage.getItem(LA)||0,m=+secCfg().lock||0;if(m&&a&&Date.now()-a>m*60000&&!exempt())localStorage.setItem(LK,'1');check();if(!a)touchAct();migrateOwnerPin().catch(console.error)}else check()}).observe(document.body,{attributes:true,attributeFilter:['class']});
 // ---------- قائمة الحساب ----------
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=lxlock],[data-act=lxoutall]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();closeH();
  if(b.dataset.act==='lxlock'){try{localStorage.setItem(LK,'1')}catch(x){}return lock()}
  form=null;const D=$('#dlg');D.innerHTML=`<div><h2>تسجيل الخروج من كل الأجهزة</h2><p>سيُطلب الدخول من جديد بكلمة المرور على كل جهاز فتح فيه هذا الحساب <b dir="ltr">${esc(SBX.email()||'')}</b>، بما فيها هذا الجهاز. استخدمه لو نسيت البرنامج مفتوحاً على جهاز آخر أو شككت أن أحداً يعرف كلمة المرور (ويُفضّل تغييرها بعد ذلك).</p><div class="btns"><button class="danger" id="lxoa-go">تسجيل الخروج من كل الأجهزة</button><button class="ghost" data-act="close">إلغاء</button></div></div>`;dlgSize('sm');D.showModal();
  $('#lxoa-go').onclick=async()=>{D.close();await SBX.logoutAll();toast('تم تسجيل الخروج من كل الأجهزة')}},true);
 // ---------- تبويب الأمان في الإعدادات ----------
 let probe=null;async function runProbe(){const url=window.LOTEX_SB_URL,key=window.LOTEX_SB_KEY;const R={};if(!url||!key)return R;
  try{const r=await fetch(url+'/auth/v1/settings',{headers:{apikey:key}});const j=await r.json();R.signup=j.disable_signup===true}catch(e){R.signup=null}
  try{const r=await fetch(url+'/rest/v1/lotex_records?select=id&limit=1',{headers:{apikey:key,Authorization:'Bearer '+key}});const t=await r.text();R.anon=!r.ok||t.trim()==='[]'}catch(e){R.anon=null}
  try{R.rules=await SBX.secVersion()}catch(e){R.rules=0}return R}
 const row=(ok,t,h)=>`<li class="${ok===true?'ok':ok===false?'bad':'na'}"><span class="dot"></span><div><b>${t}</b>${h?`<small>${h}</small>`:''}</div></li>`;
 function secCard(){const cfg=secCfg(),own=isOwnerNow(),o=S.users.find(u=>u.owner),act=S.users.filter(u=>!u.owner&&!u.deleted&&u.active!==false),noPin=act.filter(u=>!hasPin(u)),P=probe||{};
  return `<div class="cols seccols"><div class="card" style="padding:20px"><h3>فحص الأمان</h3><ul class="secl">
   ${row(P.signup,'إنشاء الحسابات مقفول','لا يقدر أحد يسجل حساباً جديداً بنفسه. الحسابات يضيفها المالك من Supabase فقط.')}
   ${row(P.anon,'البيانات محمية من غير المسجّلين','أي شخص يفتح الرابط بدون تسجيل دخول لا يرى أي بيانات، والقاعدة ترفض طلباته.')}
   ${row(P.rules===undefined?undefined:P.rules>=2,'قواعد الموظفين على الخادم',P.rules>=2?'الموظف الذي يدخل ببريده لا يقدر يعدّل المستخدمين أو الأدوار حتى لو حاول من خارج البرنامج.':'لم تُفعّل بعد: شغّل ملف supabase/security.sql مرة واحدة في Supabase ← SQL Editor.')}
   ${row(!!(o&&hasPin(o)),'رمز دخول المالك',o&&hasPin(o)?'مضبوط ومحفوظ مشفّراً.':'غير مضبوط: أي موظف على جهازك يقدر يرجع لحسابك بكلمة مرور الحساب فقط. اضبط رمزاً من الأسفل.')}
   ${row(+cfg.lock>0,'القفل التلقائي للشاشة',+cfg.lock>0?'تُقفل بعد '+cfg.lock+' دقيقة بدون استخدام (عدا شاشة المطبخ).':'متوقف.')}
   ${row(!noPin.length,'رموز دخول المستخدمين',noPin.length?noPin.length+' مستخدم بدون رمز دخول: '+noPin.slice(0,6).map(u=>esc(u.name)).join('، ')+'. التبديل لهم يحتاج كلمة مرور الحساب إن كانت صلاحياتهم أعلى.':'كل المستخدمين لهم رموز دخول.')}
  </ul>${probe?'':'<p class="muted">جارٍ الفحص…</p>'}<p class="muted" style="margin-top:8px">الصلاحيات (الصفحات والإجراءات والفروع) تُطبَّق على كل مستخدم داخل البرنامج، والمالك محمي: لا يُحذف ولا يُعدَّل دوره، ولا يقدر أي مستخدم يعطي نفسه أو غيره صلاحيات أعلى من صلاحياته.</p></div>
  <div><div class="card" style="padding:20px"><h3>القفل التلقائي</h3><p class="muted">تُقفل الشاشة عند ترك الجهاز، وتُفتح برمز المستخدم أو كلمة مرور الحساب. يُحفظ لكل أجهزة المطعم.</p>
   <div class="grid"><label>القفل بعد${selHtml('sec-lock',[['0','بدون قفل'],['5','5 دقائق'],['10','10 دقائق'],['15','15 دقيقة'],['30','30 دقيقة'],['60','ساعة']],String(cfg.lock),null)}</label></div>
   <div class="dbtns" style="margin-top:10px">${own?'<button data-act="seclock">حفظ</button>':''}<button class="ghost" data-act="lxlock">قفل الشاشة الآن</button></div></div>
   ${own?`<div class="card" style="padding:20px;margin-top:16px"><h3>رمز دخول المالك</h3><p class="muted">يُطلب عند الرجوع لحسابك من مستخدم آخر وعند فتح القفل. يُحفظ مشفّراً فلا يظهر لأحد.</p><div class="grid"><label>رمز جديد (4 إلى 8 أرقام)<input id="own-pin" type="password" inputmode="numeric" autocomplete="new-password" placeholder="${o&&hasPin(o)?'مضبوط · اكتب رمزاً جديداً لتغييره':''}"></label></div><div class="dbtns" style="margin-top:10px"><button data-act="secpin">حفظ الرمز</button></div></div>`:''}
   <div class="card" style="padding:20px;margin-top:16px"><h3>الأجهزة والجلسات</h3><p class="muted">لو البرنامج مفتوح على جهاز لا تثق فيه، سجّل الخروج من كل الأجهزة ثم غيّر كلمة المرور.</p><div class="dbtns"><button class="ghost" data-act="chpw">تغيير كلمة المرور</button><button class="danger" data-act="lxoutall">تسجيل الخروج من كل الأجهزة</button></div></div></div></div>`}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act=seclock]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  try{if(!isOwnerNow())throw new Error('هذا الإعداد للمالك فقط');S.meta.sec={...(S.meta.sec||{}),lock:+$('#sec-lock').value};persist('meta');touchAct();toast('حُفظ إعداد القفل');render()}catch(x){toast(x.message,true)}},true);
 const _vs=VIEWS.settings;VIEWS.settings=function(){const on=ui.stab==='sec';if(on)ui.stab='fxi';let h=_vs.apply(this,arguments);if(on)ui.stab='sec';
  const a=h.indexOf('<div class="tabs ul">'),e=h.indexOf('</div>',a);if(a<0)return h;let tb=h.slice(a,e)+`<button data-act="stab" data-v="sec" class="${on?'on':''}">الأمان</button>`;if(on)tb=tb.replace(/ class="on"/g,' class=""').replace('data-v="sec" class=""','data-v="sec" class="on"');
  if(on&&!probe&&SBX)runProbe().then(r=>{probe=r;if(ui.stab==='sec'&&route()==='settings'&&!document.querySelector('dialog[open]'))render()});
  return h.slice(0,a)+tb+(on?'</div>'+(SBX?secCard():'<div class="card" style="padding:20px">إعدادات الأمان متاحة في النسخة السحابية فقط.</div>'):h.slice(e))};
 Object.assign(window.__lx,{lock,unlock,pinHash,allowAs,secCfg});
}
