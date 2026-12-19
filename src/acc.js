
/* ===== المحاسبة: دليل الحسابات والقيود اليومية والقيود التلقائية ودفتر الأستاذ والتقارير المالية ===== */
['accounts','journals','jover'].forEach(k=>{if(!KEYS.includes(k))KEYS.push(k)});
{
 const st=document.createElement('style');st.textContent=`
.acx td,.acx th{white-space:nowrap}.acx td.n,.acx th.n{text-align:end;font-variant-numeric:tabular-nums}.acx tr.g td{font-weight:700;background:#fafbfc}.acx tr.t td{font-weight:700;background:var(--soft);border-top:2px solid var(--line)}
.acx tr.click:hover td{background:var(--tint)}.acx td.nm{white-space:normal;min-width:220px}.acx .code{color:var(--mute);font-size:12px;margin-inline-end:8px;font-variant-numeric:tabular-nums}
.acbar{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-bottom:16px}.acbar label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mute)}.acbar input,.acbar select{min-width:150px}.acbar .sp{flex:1}
.acsec h3{margin:0;padding:14px 16px;border-bottom:1px solid var(--line)}.acsum{display:flex;gap:18px;flex-wrap:wrap;align-items:center;padding:10px 0;font-size:14px}.acsum b{font-variant-numeric:tabular-nums}
.acdiff{color:var(--coral);font-weight:700}.acok{color:var(--ok);font-weight:700}
table.jl td,table.jl th{padding:6px;white-space:nowrap}table.jl select{min-width:220px}table.jl input.n{width:120px;text-align:end}table.jl td.x{width:40px}
.tag.src{background:var(--soft);border-radius:12px;padding:1px 10px;font-size:12px}
.acph,.acsg{display:none}
@media print{.acph,.acph *,.acsg,.acsg *{color:#000!important;opacity:1!important}.acph{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:14px;color:#000}.acph>div{display:flex;flex-direction:column;gap:2px;font-size:12px}.acph h2{margin:0;font-size:18px;text-align:center}.acph>div:nth-child(2){text-align:center}
.acsg{display:grid;grid-template-columns:repeat(3,1fr);gap:30px;margin-top:60px;text-align:center;font-size:13px}.acsg div{border-top:1px solid #000;padding-top:6px}.acbar,.seg,.kpis button,.note,.dhead .btns,.acx td.act,.acx th:last-child:empty{display:none!important}.acx td,.acx th{color:#000}.acx tr.click:hover td{background:none}}
`;document.head.appendChild(st);

 // ---------- دليل الحسابات الافتراضي (مطعم / مقهى، السعودية) ----------
 // [code,name,type,parent,group,sys,contra]
 const COA0=[
  ['1','الأصول','asset','',1],['11','الأصول المتداولة','asset','1',1],
  ['1101','الصندوق','asset','11',0,'cash'],['1102','البنك','asset','11',0,'bank'],['1103','مدى ونقاط البيع','asset','11',0,'card'],['1104','ذمم تطبيقات التوصيل','asset','11',0,'apps'],
  ['1105','ذمم العملاء','asset','11',0,'ar'],['1106','المخزون','asset','11',0,'inv'],['1107','ضريبة القيمة المضافة - المدخلات','asset','11',0,'vatin'],['1108','مصروفات مدفوعة مقدمًا','asset','11',0],
  ['12','الأصول الثابتة','asset','1',1],['1201','المعدات والأجهزة','asset','12',0],['1202','الأثاث والديكور','asset','12',0],['1203','مجمع الإهلاك','asset','12',0,'',1],
  ['2','الخصوم','liab','',1],['21','الخصوم المتداولة','liab','2',1],
  ['2101','الموردون','liab','21',0,'ap'],['2102','ضريبة القيمة المضافة - المخرجات','liab','21',0,'vatout'],['2103','رواتب مستحقة','liab','21',0],['2104','مصروفات مستحقة','liab','21',0],
  ['3','حقوق الملكية','equity','',1],['3101','رأس المال','equity','3',0,'capital'],['3102','جاري المالك','equity','3',0],['3103','الأرباح المبقاة','equity','3',0,'retained'],['3104','أرصدة افتتاحية','equity','3',0,'opening'],
  ['4','الإيرادات','rev','',1],['4101','مبيعات الطعام والمشروبات','rev','4',0,'sales'],['4102','خصومات المبيعات','rev','4',0,'disc',1],['4103','مردودات المبيعات','rev','4',0,'ret',1],
  ['4104','رسوم التوصيل','rev','4',0,'fee'],['4105','رسوم الخدمة والرسوم الأخرى','rev','4',0,'chg'],['4106','إيرادات أخرى','rev','4',0],
  ['5','تكلفة المبيعات','cogs','',1],['5101','تكلفة البضاعة المباعة','cogs','5',0,'cogs'],['5102','الهدر والتالف','cogs','5',0,'waste'],['5103','فروقات الجرد','cogs','5',0,'var'],
  ['5104','تسويات المخزون','cogs','5',0,'adj'],['5105','مصاريف نقل المشتريات','cogs','5',0,'freight'],
  ['6','المصروفات التشغيلية','exp','',1],['6101','الرواتب والأجور','exp','6',0],['6102','الإيجار','exp','6',0],['6103','الكهرباء والماء','exp','6',0],['6104','عمولات تطبيقات التوصيل','exp','6',0],
  ['6105','رسوم بنكية وعمولات نقاط البيع','exp','6',0],['6106','تسويق وإعلان','exp','6',0],['6107','صيانة','exp','6',0],['6108','الإهلاك','exp','6',0],['6109','مصروفات أخرى','exp','6',0],['6110','فروقات التقريب','exp','6',0,'round']];
 const AT={asset:'أصول',liab:'خصوم',equity:'حقوق ملكية',rev:'إيرادات',cogs:'تكلفة المبيعات',exp:'مصروفات'};
 const DT=['asset','cogs','exp'];
 const MAPK=[['cash','النقدية (الصندوق)'],['bank','البنك'],['card','مدفوعات البطاقات ومدى'],['apps','مستحقات تطبيقات التوصيل'],['ar','ذمم العملاء (البيع الآجل)'],['inv','المخزون'],['vatin','ضريبة المدخلات (المشتريات)'],['ap','الموردون'],
  ['vatout','ضريبة المخرجات (المبيعات)'],['sales','إيراد المبيعات'],['disc','خصومات المبيعات'],['ret','مردودات المبيعات'],['fee','رسوم التوصيل'],['chg','الرسوم الأخرى على الطلب'],
  ['cogs','تكلفة البضاعة المباعة'],['waste','الهدر'],['var','فروقات الجرد'],['adj','تعديلات الكمية'],['freight','التكلفة الإضافية على المشتريات'],['opening','الأرصدة الافتتاحية للمخزون'],['round','فروقات التقريب']];
 const accId=c=>'acc-'+c;
 function ensureCoa(){if(!S.accounts)S.accounts=[];if(!S.journals)S.journals=[];if(S.accounts.length)return;
  S.accounts=COA0.map(([code,name,type,par,g,sys,contra])=>({id:accId(code),code,name,type,parent:par?accId(par):'',group:!!g,sys:sys||'',contra:!!contra,active:true}))}
 const A=()=>{ensureCoa();return S.accounts};
 const acc=id=>A().find(a=>a.id===id);
 const nat=a=>a?((DT.includes(a.type))!==!!a.contra?'d':'c'):'d';
 const accLabel=id=>{const a=acc(id);return a?a.code+' - '+a.name:'(حساب محذوف)'};
 const ACFG=()=>S.meta.acc||{};
 function mapAcc(k){const m=(ACFG().map||{})[k];if(m&&acc(m))return m;const a=A().find(x=>x.sys===k);return a?a.id:''}
 function payAcc(name){const o=(ACFG().pay||{})[name];if(o&&acc(o))return o;const pm=typeof pmOf==='function'?pmOf(name):null;const t=pm?pm.type:'';
  if(t==='نقد'||name==='نقدي')return mapAcc('cash');if(t==='حساب آجل'||name==='آجل')return mapAcc('ar');if(t==='بطاقة')return mapAcc('card');
  if(/تطبيق|توصيل/.test(name)||(typeof appOf==='function'&&appOf(name)))return mapAcc('apps');return mapAcc(t==='أخرى'?'bank':'cash')}
 const kids=id=>A().filter(a=>a.parent===id);
 const depth=a=>{let d=0,p=a;while(p&&p.parent&&d<8){p=acc(p.parent);d++}return d};
 function treeOrder(){const out=[];const walk=(par)=>A().filter(a=>(a.parent||'')===par).sort((x,y)=>String(x.code).localeCompare(String(y.code),'en',{numeric:true})).forEach(a=>{out.push(a);walk(a.id)});walk('');
  A().forEach(a=>{if(!out.includes(a))out.push(a)});return out}
 const leafOpts=sel=>treeOrder().filter(a=>!a.group&&(a.active!==false||a.id===sel)).map(a=>`<option value="${a.id}"${a.id===sel?' selected':''}>${esc(a.code+' - '+a.name)}</option>`).join('');
 const descOf=id=>{const s=new Set([id]);let grew=true;while(grew){grew=false;for(const a of A())if(a.parent&&s.has(a.parent)&&!s.has(a.id)){s.add(a.id);grew=true}}return s};

 // ---------- القيود التلقائية من عمليات لوتكس ----------
 const day=s=>String(s||'').slice(0,10);
 function mk(id,ref,date,branch,memo,src,link,L){const lines=[];const add=(a,d,c,note)=>{d=r2(d);c=r2(c);if(!a||(!d&&!c))return;if(d<0){c+=-d;d=0}if(c<0){d+=-c;c=0}lines.push({acc:a,debit:r2(d),credit:r2(c),note:note||''})};
  L.forEach(x=>add(...x));const df=r2(lines.reduce((s,l)=>s+l.debit-l.credit,0));if(Math.abs(df)>=0.005)add(mapAcc('round'),df<0?-df:0,df>0?df:0,'فروقات تقريب');
  return{id,ref,date,branch:branch||'',memo,src,link:link||'',lines:merge(lines),auto:true,status:'مرحّل'}}
 function merge(lines){const m=new Map();for(const l of lines){const k=l.acc+'|'+l.note;const x=m.get(k);if(x){x.debit+=l.debit;x.credit+=l.credit}else m.set(k,{...l})}
  return [...m.values()].map(l=>{const n=r2(l.debit-l.credit);return{...l,debit:n>0?n:0,credit:n<0?-n:0}}).filter(l=>l.debit||l.credit)}
 const SRC={manual:'قيد يدوي',sales:'مبيعات',returns:'مرتجعات المبيعات',cogs:'تكلفة المبيعات',purchase:'مشتريات',sreturn:'مرتجع للمورد',waste:'هدر',count:'جرد',adjust:'تعديل كمية',opening:'رصيد افتتاحي للمخزون'};
 function autoEntries(){const start=ACFG().start||'';const out=[];const ok=d=>!start||d>=start;const brCode=b=>((byId('branches',b)||{}).code||'');
  // المبيعات: قيد يومي لكل فرع
  const sg={},rg={};
  for(const o of S.orders){if(o.status!=='تم'&&o.status!=='مرتجع')continue;const d=day(o.date);if(ok(d)){const k=o.branch+'~'+d;(sg[k]||(sg[k]=[])).push(o)}
   if(o.status==='مرتجع'){const d2=day(o.returned||o.date);if(ok(d2)){const k=o.branch+'~'+d2;(rg[k]||(rg[k]=[])).push(o)}}}
  const saleLines=(os,f)=>{const L=[];for(const o of os){const tot=+o.total||0;const pays=(o.pay&&o.pay.length?o.pay:[{method:'نقدي',amount:tot}]);let ps=0;const pl=pays.map(p=>{const a=+p.amount||0;ps+=a;return[payAcc(p.method),a]});
    if(pl.length&&Math.abs(tot-ps)>=0.005)pl[0][1]+=tot-ps;const k=f?((+o.refund||tot)/(tot||1)):1;
    pl.forEach(([a,v])=>L.push(f?[a,0,v*k]:[a,v*k,0]));
    const sub=(+o.sub||0)*k,disc=(+o.disc||0)*k,tax=(+o.tax||0)*k,fee=(+o.fee||0)*k,chg=(+o.chg||0)*k;
    if(f){L.push([mapAcc('ret'),sub,0],[mapAcc('disc'),0,disc],[mapAcc('vatout'),tax,0],[mapAcc('fee'),fee,0],[mapAcc('chg'),chg,0])}
    else{L.push([mapAcc('sales'),0,sub],[mapAcc('disc'),disc,0],[mapAcc('vatout'),0,tax],[mapAcc('fee'),0,fee],[mapAcc('chg'),0,chg])}}return L};
  for(const k in sg){const[b,d]=k.split('~');const os=sg[k];out.push(mk('A~sal~'+k,'SAL-'+(brCode(b)||'B')+'-'+d.replace(/-/g,''),d,b,'مبيعات يوم '+d+' · '+os.length+' طلب','sales','',saleLines(os,false)))}
  for(const k in rg){const[b,d]=k.split('~');const os=rg[k];out.push(mk('A~ret~'+k,'RET-'+(brCode(b)||'B')+'-'+d.replace(/-/g,''),d,b,'مرتجعات يوم '+d+' · '+os.length+' طلب','returns','',saleLines(os,true)))}
  // حركات المخزون: تكلفة المبيعات يوميًا، والهدر والجرد والتعديلات بالمستند
  const SKIP=['purchase','supplier-return','production','production-use','transfer-out','transfer-in','transfer-back'];const CNT={waste:'waste',count:'var',adjust:'adj',opening:'opening'};const mg={};
  for(const m of S.moves){if(SKIP.includes(m.type))continue;const d=day(m.date);if(!ok(d))continue;const v=(+m.qty||0)*(+m.cost||0);if(!v)continue;
   const cogs=m.type==='sale'||m.type==='return';const k=cogs?'cogs~'+m.branch+'~'+d:(m.type in CNT?m.type:'adjust')+'~'+m.branch+'~'+m.ref;const g=mg[k]||(mg[k]={v:0,d,b:m.branch,ref:m.ref,t:cogs?'cogs':(m.type in CNT?m.type:'adjust')});g.v+=v;if(d<g.d)g.d=d}
  const docLink=(t,ref)=>{const k={waste:'waste',count:'counts',adjust:'qadjust'}[t];if(!k)return'';const r=(S[k]||[]).find(x=>x.ref===ref);return r?'doc/'+k+'/'+r.id:''};
  for(const k in mg){const g=mg[k];const v=r2(g.v);if(!v)continue;const c=g.t==='cogs'?mapAcc('cogs'):mapAcc(CNT[g.t]||'adj');const inv=mapAcc('inv');
   const memo=g.t==='cogs'?'تكلفة مبيعات يوم '+g.d:SRC[g.t==='adjust'?'adjust':g.t]+' '+(g.ref||'');
   out.push(mk('A~'+k,g.t==='cogs'?'COGS-'+(brCode(g.b)||'B')+'-'+g.d.replace(/-/g,''):(g.ref||'INV')+(g.t==='cogs'?'':''),g.d,g.b,memo,g.t==='cogs'?'cogs':g.t,g.t==='cogs'?'':docLink(g.t,g.ref),v>0?[[inv,v,0],[c,0,v]]:[[c,-v,0],[inv,0,-v]]))}
  // المشتريات ومرتجعات الموردين بالمستند
  for(const p of S.purchasing||[]){if(p.status!=='مغلق')continue;const d=day(p.date||p.sent);if(!ok(d))continue;const L0=typeof poTotal==='function'?poTotal(p):0,tx=+p.tax||0,ex=+p.extra||0,tot=L0+tx+ex;if(!tot)continue;
   const sn=nameOf('suppliers',p.supplier);const ret=p.type==='مرتجع للمورد';
   const L=ret?[[mapAcc('ap'),tot,0,sn],[mapAcc('inv'),0,L0],[mapAcc('vatin'),0,tx],[mapAcc('freight'),0,ex]]:[[mapAcc('inv'),L0,0],[mapAcc('vatin'),tx,0],[mapAcc('freight'),ex,0],[mapAcc('ap'),0,tot,sn]];
   const e=mk('A~pur~'+p.id,p.ref,d,p.branch,(ret?'مرتجع للمورد ':'فاتورة مشتريات ')+(sn||'')+(p.invoice?' · فاتورة '+p.invoice:''),ret?'sreturn':'purchase','doc/purchasing/'+p.id,L);e.supplier=p.supplier;out.push(e)}
  const ov=new Map((S.jover||[]).filter(x=>!x.deleted).map(x=>[x.id,x]));return ov.size?out.map(e=>{const o=ov.get(e.id);return o?{...e,lines:o.lines,memo:o.memo||e.memo,edited:o}:e}):out}
 function entries(allBr){ensureCoa();const man=S.journals.filter(j=>j.status==='مرحّل'&&!j.deleted).map(j=>({...j,src:'manual'}));return [...man,...autoEntries()].filter(e=>allBr||!BR||!e.branch||e.branch===BR).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:String(a.ref).localeCompare(String(b.ref)))}
 // balances: acc -> {od,oc,d,c}
 function balances(from,to,list){const m={};for(const e of list||entries()){if(to&&e.date>to)continue;const pre=from&&e.date<from;for(const l of e.lines){const x=m[l.acc]||(m[l.acc]={od:0,oc:0,d:0,c:0});if(pre){x.od+=l.debit;x.oc+=l.credit}else{x.d+=l.debit;x.c+=l.credit}}}
  const roll={};for(const a of A()){const s={od:0,oc:0,d:0,c:0};for(const id of descOf(a.id)){const x=m[id];if(x){s.od+=x.od;s.oc+=x.oc;s.d+=x.d;s.c+=x.c}}roll[a.id]=s}return{m,roll}}
 const am=n=>{n=r2(n);return n?n.toLocaleString('ar-SA-u-nu-latn',{minimumFractionDigits:2,maximumFractionDigits:2}):''};
 const am0=n=>r2(n).toLocaleString('ar-SA-u-nu-latn',{minimumFractionDigits:2,maximumFractionDigits:2});

 // ---------- حالة الواجهة ----------
 const Y0=()=>localDate().slice(0,4)+'-01-01';const M0=()=>localDate().slice(0,8)+'01';
 ui.acc=ui.acc||{};const U=()=>{const u=ui.acc;if(!u.from)u.from=M0();if(!u.to)u.to=localDate();return u};
 function presets(){const t=new Date();const p=n=>String(n).padStart(2,'0');const lm=new Date(t.getFullYear(),t.getMonth()-1,1),lme=new Date(t.getFullYear(),t.getMonth(),0);
  return[['هذا الشهر',M0(),localDate()],['الشهر الماضي',localDate(lm),localDate(lme)],['هذه السنة',Y0(),localDate()],['السنة الماضية',(t.getFullYear()-1)+'-01-01',(t.getFullYear()-1)+'-12-31'],['كل الفترات','2000-01-01',localDate()]]}
 const rangeBar=(extra,only)=>{const u=U();return `<div class="acbar">${only?'':`<label>من<input type="date" id="ac-from" value="${u.from}"></label>`}<label>${only?'حتى تاريخ':'إلى'}<input type="date" id="ac-to" value="${u.to}"></label>
  ${only?'':`<div class="seg">${presets().map(([l,f,t])=>`<button type="button" class="${u.from===f&&u.to===t?'on':''}" data-act="ac-pre" data-f="${f}" data-t="${t}">${l}</button>`).join('')}</div>`}${extra||''}<span class="sp"></span>
  <button class="ghost sm" data-act="csvtbl">نسخ CSV</button>${canPrint()?'<button class="ghost sm" data-act="ac-print">طباعة</button>':''}</div>`};
 const brNote=()=>BR?`<div class="note">تعرض البيانات لفرع <b>${esc(brName(BR))}</b> فقط. اختر «كل الفروع» من الأعلى لرؤية الحسابات كاملة.</div>`:'';
 const head=(t,btns)=>`<div class="head"><h1>${t}</h1><div class="btns">${btns||''}</div></div>`;
 const canAcc=()=>can('act.acc');const canPrint=()=>can('act.accprint');
 const ph=(t,sub)=>{const co=S.meta.co||{};return `<div class="acph"><div><b>${esc(co.name||'')}</b>${co.vat?`<span>الرقم الضريبي: ${esc(co.vat)}</span>`:''}</div><div><h2>${t}</h2>${sub?`<span>${sub}</span>`:''}</div><div><span>طُبع بواسطة: ${esc(ME)}</span><span>${localStamp()}</span></div></div>`};
 const signs=()=>`<div class="acsg"><div>المحاسب</div><div>المراجع</div><div>المدير المالي</div></div>`;

 // ---------- دليل الحسابات ----------
 VIEWS.coa=()=>{const{roll}=balances('',localDate());const rows=treeOrder();const q=(ui.acc.cq||'').trim();
  const show=q?rows.filter(a=>a.name.includes(q)||String(a.code).startsWith(q)):rows;
  return ph('دليل الحسابات','حتى '+localDate())+head('دليل الحسابات',canAcc()?`<button class="ghost" data-act="ac-acc" data-p="">إضافة حساب رئيسي</button><button data-act="ac-acc">إضافة حساب</button>`:'')+brNote()
  +`<div class="acbar"><label>بحث<input id="ac-cq" value="${esc(ui.acc.cq||'')}" placeholder="اسم الحساب أو رمزه"></label><span class="sp"></span><button class="ghost sm" data-act="csvtbl">نسخ CSV</button>${canPrint()?'<button class="ghost sm" data-act="ac-print">طباعة</button>':''}</div>`
  +`<div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th>رمز الحساب</th><th>اسم الحساب</th><th>النوع</th><th>الطبيعة</th><th>الحالة</th><th class="n">الرصيد</th><th></th></tr></thead><tbody>`
  +show.map(a=>{const s=roll[a.id];const bal=nat(a)==='d'?s.od+s.d-s.oc-s.c:s.oc+s.c-s.od-s.d;
   return `<tr class="${a.group?'g ':''}click" data-act="ac-acc" data-id="${a.id}"><td>${esc(a.code)}</td><td class="nm" style="padding-inline-start:${16+depth(a)*22}px">${esc(a.name)}${a.sys?' <span class="muted">· مرتبط</span>':''}</td><td>${AT[a.type]||''}${a.group?' · رئيسي':''}</td><td>${nat(a)==='d'?'مدين':'دائن'}</td><td>${a.active===false?'<span class="tag bad">غير نشط</span>':'<span class="tag ok">نشط</span>'}</td><td class="n">${am0(bal)}</td>
   <td class="act">${a.group&&canAcc()?`<button class="sm ghost" data-act="ac-acc" data-p="${a.id}">+ حساب فرعي</button>`:a.group?'':`<button class="sm ghost" data-act="ac-led" data-id="${a.id}">دفتر الأستاذ</button>`}</td></tr>`}).join('')
  +`</tbody></table></div>`};
 function accDlg(id,par,bankNew){if(!canAcc())need('act.acc');const a=id?acc(id):null;const p=par!=null?par:(a?a.parent:'');const pa=p?acc(p):null;const used=a&&usedAcc(a.id);
  const groups=treeOrder().filter(x=>x.group&&(!a||!descOf(a.id).has(x.id)));
  const sugg=()=>{if(!pa)return '';const cs=kids(pa.id).map(x=>x.code).filter(c=>/^\d+$/.test(c)).map(Number);if(cs.length)return String(Math.max(...cs)+1);return pa.code+(pa.code.length<2?'1':'01')};
  const d=$('#dlg');form=null;d.innerHTML=`<form id="accfrm"><h2>${a?'تعديل حساب':'إضافة حساب'}</h2><div class="grid">
  <label>الحساب الرئيسي<select id="af-parent"><option value="">— بدون (حساب رئيسي في أعلى الشجرة)</option>${groups.map(g=>`<option value="${g.id}"${g.id===p?' selected':''}>${esc(g.code+' - '+g.name)}</option>`).join('')}</select></label>
  <label>رمز الحساب<input id="af-code" required value="${esc(a?a.code:sugg())}" dir="ltr"></label>
  <label>اسم الحساب<input id="af-name" required value="${esc(a?a.name:'')}"></label>
  <label>نوع الحساب<select id="af-type"${pa?' disabled':''}>${Object.entries(AT).map(([k,l])=>`<option value="${k}"${(a?a.type:pa?pa.type:'exp')===k?' selected':''}>${l}</option>`).join('')}</select></label>
  <label class="chk"><input type="checkbox" id="af-group"${a&&a.group?' checked':''}${used?' disabled':''}> حساب رئيسي (تجميعي، لا تُسجل عليه قيود)</label>
  <label class="chk"><input type="checkbox" id="af-contra"${a&&a.contra?' checked':''}> حساب مقابل (طبيعته عكس نوعه، مثل الخصومات ومجمع الإهلاك)</label>
  <label class="chk"><input type="checkbox" id="af-bank"${(a?isBank(a):bankNew)?' checked':''}> حساب بنك أو صندوق (يظهر في البنوك والتسوية)</label><label class="chk"><input type="checkbox" id="af-active"${!a||a.active!==false?' checked':''}> نشط</label>
  ${a&&a.sys?`<p class="muted" style="grid-column:1/-1">هذا الحساب مرتبط بالقيود التلقائية (${esc((MAPK.find(x=>x[0]===a.sys)||[])[1]||a.sys)}). يمكنك تغيير الربط من إعدادات المحاسبة.</p>`:''}
  ${used?`<p class="muted" style="grid-column:1/-1">على هذا الحساب قيود، لذلك لا يمكن تحويله لحساب رئيسي أو حذفه.</p>`:''}</div>
  <div class="btns"><button type="submit">حفظ</button><button type="button" class="ghost" data-act="close">إلغاء</button>${a&&!used&&!a.sys&&!kids(a.id).length?`<button type="button" class="link dl" data-act="ac-accdel" data-id="${a.id}">حذف الحساب</button>`:''}</div></form>`;
  dlgSize('md');d.showModal();
  $('#af-parent').onchange=e=>{const g=acc(e.target.value);const t=$('#af-type');if(g){t.value=g.type;t.disabled=true;const cs=kids(g.id).map(x=>x.code).filter(c=>/^\d+$/.test(c)).map(Number);if(!a)$('#af-code').value=cs.length?String(Math.max(...cs)+1):g.code+(g.code.length<2?'1':'01')}else t.disabled=false};
  $('#accfrm').onsubmit=ev=>{ev.preventDefault();try{const code=$('#af-code').value.trim(),name=$('#af-name').value.trim(),parent=$('#af-parent').value;const g=acc(parent);
   if(!code||!name)throw new Error('أدخل رمز الحساب واسمه');if(A().some(x=>x.code===code&&x!==a))throw new Error('رمز الحساب مستخدم لحساب آخر');
   const v={code,name,parent,type:g?g.type:$('#af-type').value,group:$('#af-group').checked,contra:$('#af-contra').checked,bank:$('#af-bank').checked&&!$('#af-group').checked,active:$('#af-active').checked};
   if(a){Object.assign(a,v);if(v.type!==a.type)descOf(a.id).forEach(i=>{const x=acc(i);if(x)x.type=v.type})}else S.accounts.push({id:uid(),sys:'',...v,created:localStamp(),createdBy:ME});
   persist('accounts');d.close();toast('تم حفظ الحساب');render()}catch(x){toast(x.message,true)}}}
 function usedAcc(id){return S.journals.some(j=>!j.deleted&&j.lines.some(l=>l.acc===id))||Object.values(ACFG().map||{}).includes(id)||Object.values(ACFG().pay||{}).includes(id)}

 // ---------- القيود اليومية ----------
 const JT=[['الكل',e=>1],['يدوية',e=>!e.auto],['تلقائية',e=>e.auto],['مسودات',e=>e.status==='مسودة']];
 function allForList(){ensureCoa();const man=S.journals.filter(j=>!j.deleted).map(j=>({...j,src:'manual'}));return [...man,...autoEntries()].filter(e=>!BR||!e.branch||e.branch===BR)}
 const jAmt=e=>r2(e.lines.reduce((s,l)=>s+l.debit,0));
 VIEWS.journals=()=>{const id=HP()[1];if(id)return jPage(id);const u=U();const ti=ui.acc.jt||0;const q=(ui.acc.jq||'').trim();const sf=ui.acc.js||'';
  const all=allForList().filter(e=>e.date>=u.from&&e.date<=u.to);const list=all.filter(JT[ti][1]).filter(e=>(!sf||e.src===sf)&&(!q||String(e.ref).includes(q)||String(e.memo||'').includes(q))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:String(b.ref).localeCompare(String(a.ref)));
  const pg=ui.acc.jp||0,PS=100,pages=Math.max(1,Math.ceil(list.length/PS));const rows=list.slice(pg*PS,pg*PS+PS);
  return ph('القيود اليومية','من '+u.from+' إلى '+u.to)+head('القيود اليومية',canAcc()?`<button data-act="ac-jnew">إنشاء قيد يدوي</button>`:'')+brNote()+rangeBar(`<label>المصدر<select id="ac-js"><option value="">كل المصادر</option>${Object.entries(SRC).map(([k,l])=>`<option value="${k}"${sf===k?' selected':''}>${l}</option>`).join('')}</select></label><label>بحث<input id="ac-jq" value="${esc(ui.acc.jq||'')}" placeholder="رقم القيد أو البيان"></label>`)
  +`<div class="card list"><div class="lt"><div class="tabs">${JT.map(([l,f],i)=>`<button class="${i===ti?'on':''}" data-act="ac-jt" data-i="${i}">${l}<small>${all.filter(f).length}</small></button>`).join('')}</div></div>
  <div class="scroll"><table id="tbl" class="acx"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>المصدر</th><th>البيان</th><th>الفرع</th><th class="n">المبلغ</th><th>الحالة</th></tr></thead><tbody>
  ${rows.map(e=>`<tr class="click" data-act="go" data-h="journals/${esc(e.id)}"><td dir="ltr" style="text-align:end">${esc(e.ref)}</td><td>${e.date}</td><td><span class="tag src">${SRC[e.src]||''}</span></td><td class="nm">${esc(e.memo||'')}</td><td>${esc(brName(e.branch)||'—')}</td><td class="n">${am0(jAmt(e))}</td><td>${e.status==='مسودة'?'<span class="tag">مسودة</span>':'<span class="tag ok">مرحّل</span>'}</td></tr>`).join('')||`<tr><td colspan="7" class="empty">لا توجد قيود في هذه الفترة.${S.orders.length?'':' سجّل مبيعات أو مشتريات في لوتكس لتظهر قيودها هنا تلقائيًا.'}</td></tr>`}
  </tbody></table></div>${pages>1?`<div class="pager"><span>${list.length} قيد · صفحة ${pg+1} من ${pages}</span><span class="btns"><button class="sm ghost" data-act="ac-jp" data-v="${pg-1}"${pg?'':' disabled'}>السابق</button><button class="sm ghost" data-act="ac-jp" data-v="${pg+1}"${pg+1<pages?'':' disabled'}>التالي</button></span></div>`:''}</div>`};
 function findEntry(id){if(id.startsWith('A~'))return autoEntries().find(e=>e.id===id);const j=S.journals.find(x=>x.id===id);return j?{...j,src:'manual'}:null}
 function jPage(id){const e=findEntry(id);if(!e)return `<div class="card empty">القيد غير موجود. <a href="#journals">رجوع للقيود</a></div>`;const D=r2(e.lines.reduce((s,l)=>s+l.debit,0)),C=r2(e.lines.reduce((s,l)=>s+l.credit,0));
  let btn=!e.auto&&canAcc()?(e.status==='مسودة'?`<button class="ghost" data-act="ac-jedit" data-id="${e.id}">تعديل</button><button class="ghost" data-act="ac-jdel" data-id="${e.id}">حذف</button><button data-act="ac-jpost" data-id="${e.id}">ترحيل القيد</button>`
   :`<button class="ghost" data-act="ac-jcopy" data-id="${e.id}">نسخ كمسودة</button>${e.reversedBy?'':`<button class="ghost" data-act="ac-jrev" data-id="${e.id}">عكس القيد</button>`}`):'';
  if(e.auto&&canAcc())btn=`<button class="ghost" data-act="ac-jedit" data-id="${esc(e.id)}">تعديل القيد</button>${e.edited?`<button class="ghost" data-act="ac-jrevert" data-id="${esc(e.id)}">استرجاع القيد التلقائي</button>`:''}`;
  const link=e.link?`<a class="btn ghost" href="#${esc(e.link)}">فتح المستند</a>`:'';
  return ph('سند قيد يومية رقم '+esc(e.ref),e.date)+`<div class="crumb"><a href="#journals">القيود اليومية</a> / <b dir="ltr">${esc(e.ref)}</b></div><div class="dhead"><h1 dir="ltr">${esc(e.ref)}</h1><span class="tag ${e.status==='مسودة'?'':'ok'}">${e.status}</span><span class="tag src">${SRC[e.src]||''}</span>${e.edited?'<span class="tag">معدّل يدويًا</span>':''}<div class="btns">${link}${btn}${canPrint()?'<button class="ghost" data-act="ac-print">طباعة</button>':''}</div></div>
  ${e.auto?(e.edited?`<div class="note">قيد تلقائي عُدّل يدويًا بواسطة ${esc(e.edited.by||'')} في ${esc(e.edited.at||'')}. لن يتحدّث تلقائيًا إذا تغيّرت العملية الأصلية، ويمكنك استرجاع القيد التلقائي في أي وقت.</div>`:`<div class="note">قيد تلقائي يُحسب من عمليات لوتكس، ويتحدّث تلقائيًا إذا تغيّرت العمليات. تقدر تعدّله من «تعديل القيد»، أو تغيّر الحسابات لكل القيود من <a href="#accset">إعدادات المحاسبة</a>.</div>`):''}
  <div class="card"><div class="info"><div><span>التاريخ</span><b>${e.date}</b></div><div><span>الفرع</span><b>${esc(brName(e.branch)||'—')}</b></div><div><span>البيان</span><b>${esc(e.memo||'—')}</b></div><div><span>المصدر</span><b>${SRC[e.src]||''}</b></div>
  ${e.auto?'':`<div><span>أنشئ بواسطة</span><b>${esc(e.createdBy||'')} · ${esc(e.created||'')}</b></div><div><span>رُحّل بواسطة</span><b>${esc(e.postedBy||'—')} ${esc(e.posted||'')}</b></div>`}
  ${e.reverses?`<div><span>يعكس القيد</span><b><a href="#journals/${e.reverses}">${esc((S.journals.find(x=>x.id===e.reverses)||{}).ref||'')}</a></b></div>`:''}${e.reversedBy?`<div><span>عُكس بالقيد</span><b><a href="#journals/${e.reversedBy}">${esc((S.journals.find(x=>x.id===e.reversedBy)||{}).ref||'')}</a></b></div>`:''}</div></div>
  <div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th>الحساب</th><th>البيان</th><th class="n">مدين</th><th class="n">دائن</th></tr></thead><tbody>
  ${e.lines.map(l=>`<tr class="click" data-act="ac-led" data-id="${l.acc}"><td class="nm"><span class="code">${esc((acc(l.acc)||{}).code||'')}</span>${esc((acc(l.acc)||{}).name||'(حساب محذوف)')}</td><td>${esc(l.note||'')}</td><td class="n">${am(l.debit)}</td><td class="n">${am(l.credit)}</td></tr>`).join('')}
  <tr class="t"><td>الإجمالي</td><td>${Math.abs(D-C)>=0.005?`<span class="acdiff">غير متوازن: الفرق ${am0(D-C)}</span>`:'<span class="acok">متوازن</span>'}</td><td class="n">${am0(D)}</td><td class="n">${am0(C)}</td></tr></tbody></table></div>`+signs()}
 function jLine(l){return `<tr><td><select class="jl-acc"><option value="">اختر الحساب</option>${leafOpts(l.acc)}</select></td><td><input class="jl-note" value="${esc(l.note||'')}" placeholder="بيان السطر"></td>
  <td><input class="n jl-d" type="number" step="0.01" min="0" value="${l.debit||''}" placeholder="0.00"></td><td><input class="n jl-c" type="number" step="0.01" min="0" value="${l.credit||''}" placeholder="0.00"></td><td class="x"><button type="button" class="sm ghost" data-act="ac-jrm" aria-label="حذف السطر">×</button></td></tr>`}
 function jDlg(j){need('act.acc');const e=j||{date:localDate(),branch:BR||'',memo:'',lines:[{},{}]};const d=$('#dlg');form=null;
  d.innerHTML=`<form id="jfrm"><h2>${j?'تعديل قيد '+esc(j.ref):'قيد يومية جديد'}</h2>${j&&j.auto?'<p class="muted" style="padding:12px 24px 0;margin:0">قيد تلقائي: تقدر تغيّر الحسابات والمبالغ والبيان. التاريخ والفرع من العملية الأصلية.</p>':''}<div class="grid">
  <label>التاريخ<input type="date" id="jf-date" required value="${e.date}"${j&&j.auto?' disabled':''}></label>
  <label>الفرع<select id="jf-branch"${j&&j.auto?' disabled':''}><option value="">بدون فرع (عام)</option>${S.branches.filter(b=>!b.deleted).map(b=>`<option value="${b.id}"${b.id===e.branch?' selected':''}>${esc(brName(b.id))}</option>`).join('')}</select></label>
  <label class="full" style="grid-column:1/-1">البيان<input id="jf-memo" value="${esc(e.memo||'')}" placeholder="مثال: سداد إيجار شهر يناير"></label></div>
  <div class="scroll" style="margin-top:14px"><table class="jl"><thead><tr><th>الحساب</th><th>البيان</th><th>مدين</th><th>دائن</th><th></th></tr></thead><tbody id="jf-lines">${e.lines.map(jLine).join('')}</tbody></table></div>
  <div class="acsum"><button type="button" class="sm ghost" data-act="ac-jadd">+ إضافة سطر</button><span>إجمالي المدين <b id="jf-d">0.00</b></span><span>إجمالي الدائن <b id="jf-c">0.00</b></span><span id="jf-x"></span></div>
  <div class="btns"><button type="submit" data-post="1">${j&&j.auto?'حفظ التعديل':'حفظ وترحيل'}</button>${j&&j.auto?'':'<button type="submit" class="ghost" data-post="0">حفظ كمسودة</button>'}<button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;
  dlgSize('xl');d.showModal();jTot();
  $('#jfrm').oninput=e2=>{const t=e2.target;if(t.classList.contains('jl-d')&&+t.value)t.closest('tr').querySelector('.jl-c').value='';if(t.classList.contains('jl-c')&&+t.value)t.closest('tr').querySelector('.jl-d').value='';jTot()};
  $('#jfrm').onsubmit=ev=>{ev.preventDefault();try{const post=ev.submitter&&ev.submitter.dataset.post==='1';const lines=[...document.querySelectorAll('#jf-lines tr')].map(tr=>({acc:tr.querySelector('.jl-acc').value,note:tr.querySelector('.jl-note').value.trim(),debit:r2(+tr.querySelector('.jl-d').value||0),credit:r2(+tr.querySelector('.jl-c').value||0)})).filter(l=>l.acc||l.debit||l.credit);
    if(lines.some(l=>!l.acc))throw new Error('اختر الحساب في كل سطر فيه مبلغ');if(lines.some(l=>l.debit<0||l.credit<0))throw new Error('المبالغ لا تكون سالبة');if(lines.some(l=>l.debit&&l.credit))throw new Error('السطر الواحد يكون مدينًا أو دائنًا، ليس الاثنين');
    const v={date:$('#jf-date').value,branch:$('#jf-branch').value,memo:$('#jf-memo').value.trim(),lines:lines.filter(l=>l.debit||l.credit)};if(!v.date)throw new Error('أدخل تاريخ القيد');
    if(j&&j.auto){v.date=j.date;v.branch=j.branch;checkPost(v);const L=S.jover||(S.jover=[]);const o={id:j.id,lines:v.lines,memo:v.memo,by:ME,at:localStamp()};const i=L.findIndex(x=>x.id===j.id);if(i>=0)L[i]=o;else L.push(o);persist('jover');d.close();toast('حُفظ تعديل القيد '+j.ref);render();return}
    if(post)checkPost(v);let r=j?S.journals.find(x=>x.id===j.id):null;
    if(r)Object.assign(r,v,{updated:localStamp()});else{r={id:uid(),ref:nextRef('JV'),status:'مسودة',created:localStamp(),createdBy:ME,...v};S.journals.push(r)}
    if(post)Object.assign(r,{status:'مرحّل',posted:localStamp(),postedBy:ME});persist('journals','meta','accounts');d.close();toast(post?'تم ترحيل القيد '+r.ref:'حُفظ القيد كمسودة');location.hash='journals/'+r.id;render()}catch(x){toast(x.message,true)}}}
 function checkPost(v){if(v.lines.length<2)throw new Error('القيد يحتاج سطرين على الأقل (مدين ودائن)');const D=r2(v.lines.reduce((s,l)=>s+l.debit,0)),C=r2(v.lines.reduce((s,l)=>s+l.credit,0));if(!D)throw new Error('أدخل مبالغ القيد');if(Math.abs(D-C)>=0.005)throw new Error('القيد غير متوازن: المدين '+am0(D)+' والدائن '+am0(C));
  const st=ACFG().start,lock=ACFG().lock;if(lock&&v.date<=lock)throw new Error('الفترة حتى '+lock+' مقفلة، لا يمكن الترحيل فيها');
  for(const l of v.lines){const a=acc(l.acc);if(!a)throw new Error('حساب غير موجود');if(a.group)throw new Error('لا يمكن الترحيل على حساب رئيسي: '+a.name)}}
 function jTot(){let D=0,C=0;document.querySelectorAll('#jf-lines tr').forEach(tr=>{D+=+tr.querySelector('.jl-d').value||0;C+=+tr.querySelector('.jl-c').value||0});$('#jf-d').textContent=am0(D);$('#jf-c').textContent=am0(C);const x=$('#jf-x');const df=r2(D-C);x.className=df?'acdiff':'acok';x.textContent=df?'الفرق '+am0(Math.abs(df)):(D?'متوازن':'')}

 // ---------- دفتر الأستاذ ----------
 VIEWS.ledger=()=>{const u=U();ensureCoa();if(!u.acc||!acc(u.acc))u.acc=mapAcc('cash')||(A().find(a=>!a.group)||{}).id;const a=acc(u.acc);const set=descOf(u.acc);const list=entries();
  let od=0,oc=0;const rows=[];for(const e of list){if(e.date>u.to)continue;for(const l of e.lines){if(!set.has(l.acc))continue;if(e.date<u.from){od+=l.debit;oc+=l.credit}else rows.push([e,l])}}
  const sg=nat(a)==='d'?1:-1;let bal=sg*(od-oc);let D=0,C=0;
  const opts=treeOrder().map(x=>`<option value="${x.id}"${x.id===u.acc?' selected':''}>${'\u00a0'.repeat(depth(x)*3)}${esc(x.code+' - '+x.name)}</option>`).join('');
  return ph('دفتر الأستاذ: '+esc(a.code+' - '+a.name),'من '+u.from+' إلى '+u.to)+head('دفتر الأستاذ')+brNote()+rangeBar(`<label>الحساب<select id="ac-acc">${opts}</select></label>`)
  +`<div class="kpis"><div class="kpi"><span>الرصيد الافتتاحي</span><b>${am0(bal)}</b></div><div class="kpi"><span>حركة مدينة</span><b>${am0(rows.reduce((s,[,l])=>s+l.debit,0))}</b></div><div class="kpi"><span>حركة دائنة</span><b>${am0(rows.reduce((s,[,l])=>s+l.credit,0))}</b></div><div class="kpi"><span>الرصيد الختامي (${nat(a)==='d'?'مدين':'دائن'})</span><b>${am0(bal+sg*rows.reduce((s,[,l])=>s+l.debit-l.credit,0))}</b></div></div>`
  +`<div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th>التاريخ</th><th>رقم القيد</th><th>المصدر</th><th>البيان</th>${a.group?'<th>الحساب</th>':''}<th class="n">مدين</th><th class="n">دائن</th><th class="n">الرصيد</th></tr></thead><tbody>
  <tr class="g"><td>${u.from}</td><td></td><td></td><td>رصيد افتتاحي</td>${a.group?'<td></td>':''}<td class="n">${am(od)}</td><td class="n">${am(oc)}</td><td class="n">${am0(bal)}</td></tr>
  ${rows.map(([e,l])=>{D+=l.debit;C+=l.credit;bal+=sg*(l.debit-l.credit);return `<tr class="click" data-act="go" data-h="journals/${esc(e.id)}"><td>${e.date}</td><td dir="ltr" style="text-align:end">${esc(e.ref)}</td><td>${SRC[e.src]||''}</td><td class="nm">${esc(l.note||e.memo||'')}</td>${a.group?`<td>${esc(accLabel(l.acc))}</td>`:''}<td class="n">${am(l.debit)}</td><td class="n">${am(l.credit)}</td><td class="n">${am0(bal)}</td></tr>`}).join('')}
  <tr class="t"><td colspan="${a.group?5:4}">الإجمالي والرصيد الختامي</td><td class="n">${am0(od+D)}</td><td class="n">${am0(oc+C)}</td><td class="n">${am0(bal)}</td></tr></tbody></table></div>`};

 // ---------- ميزان المراجعة ----------
 VIEWS.tb=()=>{const u=U();const{roll}=balances(u.from,u.to);const grp=ui.acc.tbg!==false,hz=ui.acc.tbz!==false;const T={od:0,oc:0,d:0,c:0,cd:0,cc:0};
  const rows=treeOrder().filter(a=>grp||!a.group).map(a=>{const s=roll[a.id];const ob=s.od-s.oc,cb=ob+s.d-s.c;return{a,ob,cb,d:s.d,c:s.c}}).filter(r=>!hz||Math.abs(r.ob)>=0.005||r.d||r.c||Math.abs(r.cb)>=0.005);
  rows.filter(r=>!r.a.group).forEach(r=>{T.od+=Math.max(r.ob,0);T.oc+=Math.max(-r.ob,0);T.d+=r.d;T.c+=r.c;T.cd+=Math.max(r.cb,0);T.cc+=Math.max(-r.cb,0)});
  const bal=Math.abs(T.cd-T.cc)<0.01;
  return ph('ميزان المراجعة','من '+u.from+' إلى '+u.to)+head('ميزان المراجعة')+brNote()+rangeBar(`<label class="chk"><input type="checkbox" id="ac-tbg"${grp?' checked':''}> إظهار الحسابات الرئيسية</label><label class="chk"><input type="checkbox" id="ac-tbz"${hz?' checked':''}> إخفاء الحسابات بدون رصيد</label>`)
  +`<div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th rowspan="2">رمز الحساب</th><th rowspan="2">اسم الحساب</th><th colspan="2" style="text-align:center">الرصيد الافتتاحي</th><th colspan="2" style="text-align:center">الحركة خلال الفترة</th><th colspan="2" style="text-align:center">الرصيد الختامي</th></tr>
  <tr><th class="n">مدين</th><th class="n">دائن</th><th class="n">مدين</th><th class="n">دائن</th><th class="n">مدين</th><th class="n">دائن</th></tr></thead><tbody>
  ${rows.map(({a,ob,cb,d,c})=>`<tr class="${a.group?'g':'click'}"${a.group?'':` data-act="ac-led" data-id="${a.id}"`}><td>${esc(a.code)}</td><td class="nm" style="padding-inline-start:${16+(grp?depth(a)*18:0)}px">${esc(a.name)}</td><td class="n">${am(Math.max(ob,0))}</td><td class="n">${am(Math.max(-ob,0))}</td><td class="n">${am(d)}</td><td class="n">${am(c)}</td><td class="n">${am(Math.max(cb,0))}</td><td class="n">${am(Math.max(-cb,0))}</td></tr>`).join('')||'<tr><td colspan="8" class="empty">لا توجد أرصدة في هذه الفترة.</td></tr>'}
  <tr class="t"><td colspan="2">الإجمالي ${bal?'<span class="acok">· متوازن</span>':'<span class="acdiff">· غير متوازن</span>'}</td><td class="n">${am0(T.od)}</td><td class="n">${am0(T.oc)}</td><td class="n">${am0(T.d)}</td><td class="n">${am0(T.c)}</td><td class="n">${am0(T.cd)}</td><td class="n">${am0(T.cc)}</td></tr></tbody></table></div>`};

 // ---------- قائمة الدخل ----------
 function sect(title,types,sign,roll,showZero){const list=treeOrder().filter(a=>types.includes(a.type)&&!a.group);let t=0;const rows=list.map(a=>{const s=roll[a.id];const v=sign*(s.d-s.c);t+=v;return[a,v]}).filter(([,v])=>showZero||Math.abs(v)>=0.005);
  return{t:r2(t),html:`<tr class="g"><td colspan="2">${title}</td></tr>${rows.map(([a,v])=>`<tr class="click" data-act="ac-led" data-id="${a.id}"><td class="nm" style="padding-inline-start:34px"><span class="code">${esc(a.code)}</span>${esc(a.name)}</td><td class="n">${am0(v)}</td></tr>`).join('')||'<tr><td class="muted" style="padding-inline-start:34px">لا توجد حركة</td><td></td></tr>'}`}}
 VIEWS.pl=()=>{const u=U();const{roll}=balances(u.from,u.to);const R=sect('الإيرادات',['rev'],-1,roll),Cg=sect('تكلفة المبيعات',['cogs'],1,roll),E=sect('المصروفات التشغيلية',['exp'],1,roll);const gp=r2(R.t-Cg.t),np=r2(gp-E.t);
  const tot=(l,v,cls)=>`<tr class="t"><td>${l}</td><td class="n${cls?' '+cls:''}">${am0(v)}</td></tr>`;
  return ph('قائمة الدخل','من '+u.from+' إلى '+u.to)+head('قائمة الدخل (الأرباح والخسائر)')+brNote()+rangeBar()
  +`<div class="kpis"><div class="kpi"><span>صافي الإيرادات</span><b>${am0(R.t)}</b></div><div class="kpi"><span>تكلفة المبيعات</span><b>${am0(Cg.t)}</b><small class="muted">${R.t?pct(Cg.t/R.t*100):''} من الإيرادات</small></div><div class="kpi"><span>مجمل الربح</span><b>${am0(gp)}</b><small class="muted">هامش ${R.t?pct(gp/R.t*100):'0%'}</small></div><div class="kpi"><span>صافي الربح</span><b class="${np<0?'down':'up'}">${am0(np)}</b><small class="muted">هامش ${R.t?pct(np/R.t*100):'0%'}</small></div></div>`
  +`<div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th>البند</th><th class="n">المبلغ (ر.س)</th></tr></thead><tbody>${R.html}${tot('صافي الإيرادات',R.t)}${Cg.html}${tot('إجمالي تكلفة المبيعات',Cg.t)}${tot('مجمل الربح',gp)}${E.html}${tot('إجمالي المصروفات التشغيلية',E.t)}${tot('صافي الربح (الخسارة)',np,np<0?'down':'up')}</tbody></table></div>`};

 // ---------- الميزانية العمومية ----------
 VIEWS.bs=()=>{const u=U();const{roll}=balances('',u.to);const As=sect('الأصول',['asset'],1,roll),L=sect('الخصوم',['liab'],-1,roll),Eq=sect('حقوق الملكية',['equity'],-1,roll);
  let ni=0;for(const a of A())if(!a.group&&['rev','cogs','exp'].includes(a.type)){const s=roll[a.id];ni+=s.c-s.d}ni=r2(ni);const le=r2(L.t+Eq.t+ni);const ok=Math.abs(As.t-le)<0.01;
  const tot=(l,v)=>`<tr class="t"><td>${l}</td><td class="n">${am0(v)}</td></tr>`;
  return ph('الميزانية العمومية','كما في '+u.to)+head('الميزانية العمومية (المركز المالي)')+brNote()+rangeBar('',1)
  +`<div class="kpis"><div class="kpi"><span>إجمالي الأصول</span><b>${am0(As.t)}</b></div><div class="kpi"><span>إجمالي الخصوم</span><b>${am0(L.t)}</b></div><div class="kpi"><span>حقوق الملكية مع الأرباح</span><b>${am0(Eq.t+ni)}</b></div><div class="kpi"><span>التوازن</span><b class="${ok?'up':'down'}">${ok?'متوازنة':'فرق '+am0(As.t-le)}</b></div></div>`
  +`<div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th>البند</th><th class="n">الرصيد حتى ${u.to}</th></tr></thead><tbody>${As.html}${tot('إجمالي الأصول',As.t)}${L.html}${tot('إجمالي الخصوم',L.t)}${Eq.html}
  <tr class="click" data-act="go" data-h="pl"><td class="nm" style="padding-inline-start:34px">صافي أرباح (خسائر) الفترات غير المُقفلة</td><td class="n">${am0(ni)}</td></tr>${tot('إجمالي حقوق الملكية',Eq.t+ni)}${tot('إجمالي الخصوم وحقوق الملكية',le)}</tbody></table></div>`};

 // ---------- إعدادات المحاسبة وربط الحسابات ----------
 VIEWS.accset=()=>{ensureCoa();const c=ACFG();const pms=[...new Set([...(S.paymethods||[]).filter(p=>!p.deleted).map(p=>p.name),...S.orders.flatMap(o=>(o.pay||[]).map(p=>p.method))].filter(Boolean))];
  const sel=(id,v)=>`<select id="${id}"${canAcc()?'':' disabled'}>${leafOpts(v)}</select>`;
  return head('إعدادات المحاسبة',canAcc()?`<button data-act="ac-save">حفظ الإعدادات</button>`:'')
  +`<div class="card"><h3>الفترة المحاسبية</h3><div class="grid"><label>تاريخ بدء المحاسبة<input type="date" id="as-start" value="${esc(c.start||'')}"${canAcc()?'':' disabled'}><small class="muted">العمليات قبل هذا التاريخ لا تُنشئ قيودًا تلقائية. اتركه فارغًا لاحتساب كل العمليات.</small></label>
  <label>إقفال الفترة حتى تاريخ<input type="date" id="as-lock" value="${esc(c.lock||'')}"${canAcc()?'':' disabled'}><small class="muted">يمنع ترحيل أو عكس القيود اليدوية في هذه الفترة أو قبلها.</small></label></div></div>`
  +`<div class="card"><h3>حسابات القيود التلقائية</h3><p class="muted">الحساب الذي يُسجَّل عليه كل نوع من عمليات لوتكس عند إنشاء القيود التلقائية.</p><div class="grid">${MAPK.map(([k,l])=>`<label>${l}${sel('am-'+k,mapAcc(k))}</label>`).join('')}</div></div>`
  +`<div class="card"><h3>طرق الدفع</h3><p class="muted">الحساب الذي يُسجّل عليه المبلغ المحصّل بكل طريقة دفع في قيد المبيعات اليومي.</p><div class="grid">${pms.map((n,i)=>`<label>${esc(n)}<select id="ap-${i}" data-n="${esc(n)}"${canAcc()?'':' disabled'}>${leafOpts(payAcc(n))}</select></label>`).join('')||'<p class="muted">لا توجد طرق دفع بعد.</p>'}</div></div>`
  +`<div class="card"><h3>كيف تُنشأ القيود التلقائية</h3><div class="muted" style="line-height:2">• <b>المبيعات:</b> قيد يومي لكل فرع: من حسابات طرق الدفع، إلى إيراد المبيعات وضريبة المخرجات ورسوم التوصيل، والخصومات مدينة.<br>• <b>المرتجعات:</b> قيد يومي عكسي على حساب مردودات المبيعات.<br>• <b>تكلفة المبيعات:</b> قيد يومي لكل فرع بقيمة المواد المستهلكة من الوصفات: من تكلفة البضاعة المباعة إلى المخزون.<br>• <b>المشتريات:</b> قيد لكل فاتورة مغلقة: من المخزون وضريبة المدخلات والتكلفة الإضافية إلى الموردين، والمرتجع للمورد عكسه.<br>• <b>الهدر والجرد وتعديل الكمية:</b> قيد لكل مستند بين المخزون والحساب المقابل.<br>• التحويلات بين الفروع والإنتاج لا تُنشئ قيدًا لأنها تبقى داخل حساب المخزون.</div></div>`};
 function saveSet(){need('act.acc');const c=S.meta.acc=S.meta.acc||{};c.start=$('#as-start').value;c.lock=$('#as-lock').value;c.map={};MAPK.forEach(([k])=>{const v=$('#am-'+k).value;const a=A().find(x=>x.sys===k);if(v&&(!a||a.id!==v))c.map[k]=v});
  c.pay={};document.querySelectorAll('[id^=ap-]').forEach(s=>{c.pay[s.dataset.n]=s.value});persist('meta','accounts');toast('حُفظت إعدادات المحاسبة');render()}

 // ---------- القائمة والصلاحيات ----------
 const ACCN=[['journals','القيود اليومية'],['coa','دليل الحسابات'],['ledger','دفتر الأستاذ'],['banks','البنوك والصندوق'],['tb','ميزان المراجعة'],['pl','قائمة الدخل'],['bs','الميزانية العمومية'],['accset','إعدادات المحاسبة']];
 {const i=NAV.findIndex(g=>g[0]==='التقارير');NAV.splice(i+1,0,['المحاسبة',ACCN])}
 IC['المحاسبة']='<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM8 8h8M8 12h8M8 16h5"/>';
 if(typeof N3!=='undefined'&&typeof NMAP!=='undefined'){N3.ledger='<rect x="8" y="6" width="44" height="52" rx="6" fill="url(#gBl)"/><rect x="12" y="6" width="40" height="52" rx="5" fill="url(#gCr)"/><path d="M20 20h24M20 30h24M20 40h14" stroke="#1d5fd0" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="46" r="10" fill="url(#gGr)"/><path d="M42 46h8M46 42v8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="12" y="8" width="38" height="20" rx="4" fill="url(#gHi)"/>';NMAP['المحاسبة']='ledger'}
 PERMS.push(['act.acc','إدارة القيود ودليل الحسابات وإعدادات المحاسبة'],['act.accprint','طباعة القيود والتقارير المالية']);
 PGROUPS.push(['صلاحيات المحاسبة',[['ac.read','قراءة الحسابات والقيود والتقارير المالية',['journals','coa','ledger','banks','tb','pl','bs']],['ac.manage','إنشاء وترحيل القيود وإدارة دليل الحسابات',['journals','coa','ledger','banks','tb','pl','bs','act.acc']],['ac.print','طباعة القيود والتقارير المالية',['act.accprint']],['ac.settings','إعدادات المحاسبة وربط الحسابات',['accset','act.acc']]]]);
 PGR['ac.read']=['journals','coa','ledger','banks','tb','pl','bs'];PGR['ac.manage']=['journals','coa','ledger','banks','tb','pl','bs','act.acc'];PGR['ac.settings']=['accset','act.acc'];PGR['ac.print']=['act.accprint'];

 // ---------- الأحداث ----------
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="ac-"]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  try{switch(a){
   case 'ac-acc':if(b.tagName==='TR'&&e.target.closest('button'))return;if(id)accDlg(id);else accDlg(null,b.dataset.p!=null?b.dataset.p:'',!!b.dataset.bank);break;
   case 'ac-accdel':need('act.acc');ask('حذف هذا الحساب نهائيًا؟',()=>{S.accounts=S.accounts.filter(x=>x.id!==id);persist('accounts');render();toast('حُذف الحساب')});break;
   case 'ac-led':e.stopPropagation();ui.acc.acc=id;location.hash='ledger';render();break;
   case 'ac-pre':ui.acc.from=b.dataset.f;ui.acc.to=b.dataset.t;ui.acc.jp=0;render();break;
   case 'ac-jt':ui.acc.jt=+b.dataset.i;ui.acc.jp=0;render();break;
   case 'ac-jp':ui.acc.jp=+b.dataset.v;render();scrollTo(0,0);break;
   case 'ac-jnew':jDlg();break;
   case 'ac-jedit':jDlg(id.startsWith('A~')?findEntry(id):S.journals.find(x=>x.id===id));break;
   case 'ac-jrevert':{need('act.acc');ask('حذف التعديل اليدوي والرجوع للقيد التلقائي المحسوب من العملية؟',()=>{S.jover=(S.jover||[]).filter(x=>x.id!==id);persist('jover');toast('رجع القيد التلقائي');render()});break}
   case 'ac-jadd':$('#jf-lines').insertAdjacentHTML('beforeend',jLine({}));break;
   case 'ac-jrm':{const tb=$('#jf-lines');if(tb.rows.length>2)b.closest('tr').remove();else b.closest('tr').querySelectorAll('input').forEach(i=>i.value='');jTot();break}
   case 'ac-jpost':{need('act.acc');const j=S.journals.find(x=>x.id===id);checkPost(j);Object.assign(j,{status:'مرحّل',posted:localStamp(),postedBy:ME});persist('journals');toast('تم ترحيل القيد '+j.ref);render();break}
   case 'ac-jdel':{need('act.acc');const j=S.journals.find(x=>x.id===id);if(!j||j.status!=='مسودة')throw new Error('يمكن حذف المسودات فقط، والقيد المرحّل يُعكس');ask('حذف مسودة القيد '+esc(j.ref)+'؟',()=>{S.journals=S.journals.filter(x=>x.id!==id);persist('journals');location.hash='journals'});break}
   case 'ac-jrev':{need('act.acc');const j=S.journals.find(x=>x.id===id);ask('إنشاء قيد عكسي بتاريخ اليوم يلغي أثر القيد '+esc(j.ref)+'؟',()=>{const v={date:localDate(),branch:j.branch,memo:'عكس القيد '+j.ref+(j.memo?' · '+j.memo:''),lines:j.lines.map(l=>({...l,debit:l.credit,credit:l.debit}))};checkPost(v);
     const r={id:uid(),ref:nextRef('JV'),status:'مرحّل',created:localStamp(),createdBy:ME,posted:localStamp(),postedBy:ME,reverses:j.id,...v};S.journals.push(r);j.reversedBy=r.id;persist('journals','meta');toast('أُنشئ القيد العكسي '+r.ref);location.hash='journals/'+r.id});break}
   case 'ac-jcopy':{const j=S.journals.find(x=>x.id===id);jDlg(null);setTimeout(()=>{$('#jf-memo').value=j.memo||'';$('#jf-branch').value=j.branch||'';$('#jf-lines').innerHTML=j.lines.map(jLine).join('');jTot()},0);break}
   case 'ac-save':saveSet();break;
   case 'ac-print':need('act.accprint');window.print();break;
  }}catch(x){toast(x.message||String(x),true)}});
 document.addEventListener('change',e=>{const t=e.target;if(!t.id||!t.id.startsWith('ac-'))return;const u=U();
  if(t.id==='ac-from'||t.id==='ac-to'){if(t.value)u[t.id.slice(3)]=t.value;u.jp=0;render()}
  else if(t.id==='ac-acc'){u.acc=t.value;render()}else if(t.id==='ac-js'){u.js=t.value;u.jp=0;render()}
  else if(t.id==='ac-tbg'){u.tbg=t.checked;render()}else if(t.id==='ac-tbz'){u.tbz=t.checked;render()}});
 document.addEventListener('input',e=>{const t=e.target;if(t.id==='ac-jq'||t.id==='ac-cq'){ui.acc[t.id.slice(3)]=t.value;ui.acc.jp=0;ui.focus=t.id;render()}});
 // ---------- البنوك والصندوق: كشف البنك والتسوية ----------
 if(!KEYS.includes('bankst'))KEYS.push('bankst');
 const BST=()=>S.bankst||(S.bankst=[]);
 const isBank=a=>a&&!a.group&&(a.bank===true||(a.bank!==false&&['cash','bank','card'].includes(a.sys)));
 const bankAccs=()=>treeOrder().filter(isBank);
 // book lines of one account, all branches: key = entryId#lineIndex
 function bookLines(id){const out=[];for(const e of entries(true))e.lines.forEach((l,i)=>{if(l.acc===id)out.push({key:e.id+'#'+i,e,l,amt:r2(l.debit-l.credit)})});return out}
 const dd=(a,b)=>Math.abs((new Date(a)-new Date(b))/864e5);
 function autoMatch(id){const bl=bookLines(id);const used=new Set(BST().filter(s=>s.m).map(s=>s.m));let n=0;
  for(const s of BST().filter(s=>s.acc===id&&!s.m).sort((a,b)=>a.date<b.date?-1:1)){const c=bl.filter(b=>!used.has(b.key)&&Math.abs(b.amt-s.amount)<0.005&&dd(b.e.date,s.date)<=5).sort((x,y)=>dd(x.e.date,s.date)-dd(y.e.date,s.date))[0];
   if(c){s.m=c.key;used.add(c.key);n++}}return n}
 function parseStmt(rows){if(rows.length<2)throw new Error('الملف لا يحتوي على صفوف');const hd=rows[0].map(x=>String(x||'').trim());const f=re=>hd.findIndex(h=>re.test(h));
  const iD=f(/تاريخ|date/i),iDesc=f(/بيان|وصف|تفاصيل|desc|narr|details/i),iRef=f(/مرجع|ref/i),iAmt=f(/^(المبلغ|مبلغ|amount)$/i),iIn=f(/دائن|إيداع|ايداع|credit|deposit/i),iOut=f(/مدين|سحب|debit|withdraw/i);
  if(iD<0)throw new Error('لازم يكون في الصف الأول عمود «التاريخ»');if(iAmt<0&&iIn<0&&iOut<0)throw new Error('لازم يكون فيه عمود «المبلغ» أو عمودين «إيداع» و«سحب»');
  const nm=v=>+String(v??'').replace(/[,\s]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))||0;
  const dt=v=>{if(typeof v==='number'){const d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10)}const s=String(v||'').trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));let m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return ''};
  return rows.slice(1).map(r=>({date:dt(r[iD]),desc:iDesc>=0?String(r[iDesc]||'').trim():'',ref:iRef>=0?String(r[iRef]||'').trim():'',amount:r2(iAmt>=0?nm(r[iAmt]):nm(r[iIn])-nm(r[iOut]))})).filter(x=>x.date&&x.amount)}
 VIEWS.banks=()=>{const id=HP()[1];if(id&&acc(id))return bankPage(id);const{roll}=balances('',localDate(),entries(true));
  return head('البنوك والصندوق',canAcc()?`<button data-act="ac-acc" data-p="acc-11" data-bank="1">إضافة حساب بنك</button>`:'')
  +`<div class="cards" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:16px">${bankAccs().map(a=>{const s=roll[a.id];const bal=s.od+s.d-s.oc-s.c;const st=BST().filter(x=>x.acc===a.id);const un=st.filter(x=>!x.m).length;
   return `<a class="card" style="margin:0;text-decoration:none;color:inherit;display:flex;flex-direction:column;gap:6px" href="#banks/${a.id}"><span class="muted">${esc(a.code)}</span><b style="font-size:17px">${esc(a.name)}</b><b style="font-size:22px">${money(bal)}</b><small class="muted">${st.length?st.length+' حركة في كشف البنك · '+(un?un+' غير مطابقة':'كلها مطابقة'):'لا يوجد كشف بنك مستورد'}</small></a>`}).join('')||'<div class="hint">لا توجد حسابات بنوك. أضف حسابًا أو فعّل «حساب بنك أو صندوق» في أي حساب أصول.</div>'}</div>`};
 function bankPage(id){const a=acc(id);const u=U();const tab=ui.acc.bt||0;const bl=bookLines(id);const st=BST().filter(s=>s.acc===id).sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0);const used=new Map(st.filter(s=>s.m).map(s=>[s.m,s]));
  const bookBal=r2(bl.filter(b=>b.e.date<=u.to).reduce((s,b)=>s+b.amt,0));const ob=+((ACFG().bopen||{})[id]||0);const stBal=r2(ob+st.filter(s=>s.date<=u.to).reduce((s,x)=>s+x.amount,0));
  const usedT=new Set(st.filter(s=>s.m&&s.date<=u.to).map(s=>s.m));const unBook=bl.filter(b=>!usedT.has(b.key)&&b.e.date<=u.to&&b.e.date>=(ACFG().start||'0'));const unSt=st.filter(s=>!s.m&&s.date<=u.to);
  const inT=r2(unBook.filter(b=>b.amt>0).reduce((s,b)=>s+b.amt,0)),outT=r2(unBook.filter(b=>b.amt<0).reduce((s,b)=>s-b.amt,0)),stU=r2(unSt.reduce((s,x)=>s+x.amount,0));
  const adj=r2(stBal+inT-outT-stU);const diff=r2(adj-bookBal);
  const tabs=[['التسوية',unSt.length+unBook.length],['كشف البنك',st.length],['حركة الحساب في الدفاتر',bl.length]];
  let body='';
  if(tab===0){body=`<div class="kpis"><div class="kpi"><span>رصيد كشف البنك حتى ${u.to}</span><b>${money(stBal)}</b></div><div class="kpi"><span>رصيد الدفاتر</span><b>${money(bookBal)}</b></div><div class="kpi"><span>حركات غير مطابقة</span><b>${unSt.length+unBook.length}</b><small class="muted">${unSt.length} في الكشف · ${unBook.length} في الدفاتر</small></div><div class="kpi"><span>الفرق بعد التسوية</span><b class="${Math.abs(diff)<0.01?'up':'down'}">${Math.abs(diff)<0.01?'لا يوجد فرق':money(diff)}</b></div></div>`
   +`<div class="card scroll" style="padding:0"><table class="acx"><tbody><tr class="g"><td>مذكرة التسوية</td><td class="n">المبلغ</td></tr><tr><td>رصيد كشف البنك</td><td class="n">${am0(stBal)}</td></tr><tr><td>+ إيداعات في الدفاتر لم تظهر في الكشف بعد</td><td class="n">${am0(inT)}</td></tr><tr><td>− مدفوعات في الدفاتر لم تظهر في الكشف بعد</td><td class="n">${am0(outT)}</td></tr><tr><td>− حركات في الكشف لم تُسجّل في الدفاتر</td><td class="n">${am0(stU)}</td></tr><tr class="t"><td>الرصيد المعدّل (يجب أن يساوي رصيد الدفاتر)</td><td class="n">${am0(adj)}</td></tr><tr><td>رصيد الدفاتر</td><td class="n">${am0(bookBal)}</td></tr></tbody></table></div>`
   +`<div class="card list"><div class="lt"><h3 class="lth">حركات في كشف البنك غير مطابقة (${unSt.length})</h3><div class="btns">${canAcc()&&unSt.length?'<button class="sm" data-act="ac-bauto" data-id="'+id+'">مطابقة تلقائية</button>':''}</div></div><div class="scroll"><table class="acx"><thead><tr><th>التاريخ</th><th>البيان</th><th>المرجع</th><th class="n">المبلغ</th><th>المطابقة</th></tr></thead><tbody>
   ${unSt.map(s=>{const c=bl.filter(b=>!used.has(b.key)&&Math.abs(b.amt-s.amount)<0.005).sort((x,y)=>dd(x.e.date,s.date)-dd(y.e.date,s.date)).slice(0,8);
    return `<tr><td>${s.date}</td><td class="nm">${esc(s.desc)}</td><td>${esc(s.ref)}</td><td class="n ${s.amount<0?'down':'up'}">${am0(s.amount)}</td><td class="act">${canAcc()?`${c.length?`<select class="bm" data-s="${s.id}" style="min-width:220px"><option value="">مطابقة مع حركة في الدفاتر…</option>${c.map(b=>`<option value="${esc(b.key)}">${b.e.date} · ${esc(b.e.ref)} · ${am0(b.amt)}</option>`).join('')}</select>`:''}<button class="sm ghost" data-act="ac-bje" data-id="${s.id}">تسجيل قيد</button>`:''}</td></tr>`}).join('')||'<tr><td colspan="5" class="empty">كل حركات الكشف مطابقة.</td></tr>'}</tbody></table></div></div>`
   +`<div class="card list"><div class="lt"><h3 class="lth">حركات في الدفاتر لم تظهر في الكشف (${unBook.length})</h3></div><div class="scroll"><table class="acx"><thead><tr><th>التاريخ</th><th>رقم القيد</th><th>البيان</th><th class="n">إيداع</th><th class="n">سحب</th></tr></thead><tbody>
   ${unBook.slice(-300).reverse().map(b=>`<tr class="click" data-act="go" data-h="journals/${esc(b.e.id)}"><td>${b.e.date}</td><td dir="ltr" style="text-align:end">${esc(b.e.ref)}</td><td class="nm">${esc(b.l.note||b.e.memo||'')}</td><td class="n">${am(Math.max(b.amt,0))}</td><td class="n">${am(Math.max(-b.amt,0))}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">لا توجد.</td></tr>'}</tbody></table></div></div>`}
  else if(tab===1){body=`<div class="card list"><div class="lt"><h3 class="lth">كشف البنك المستورد</h3><div class="btns">${canAcc()?`<button class="sm ghost" data-act="ac-bopen" data-id="${id}">الرصيد الافتتاحي للكشف: ${am0(ob)}</button>${st.length?`<button class="sm ghost" data-act="ac-bclr" data-id="${id}">حذف الكشف</button>`:''}`:''}</div></div><div class="scroll"><table id="tbl" class="acx"><thead><tr><th>التاريخ</th><th>البيان</th><th>المرجع</th><th class="n">إيداع</th><th class="n">سحب</th><th>الحالة</th><th></th></tr></thead><tbody>
   ${st.map(s=>{const bk=s.m?bl.find(b=>b.key===s.m):null;return `<tr><td>${s.date}</td><td class="nm">${esc(s.desc)}</td><td>${esc(s.ref)}</td><td class="n">${am(Math.max(s.amount,0))}</td><td class="n">${am(Math.max(-s.amount,0))}</td><td>${s.m?`<span class="tag ok">مطابق</span> ${bk?`<a href="#journals/${esc(bk.e.id)}" dir="ltr">${esc(bk.e.ref)}</a>`:''}`:'<span class="tag">غير مطابق</span>'}</td><td class="act">${canAcc()?(s.m?`<button class="sm ghost" data-act="ac-bun" data-id="${s.id}">إلغاء المطابقة</button>`:`<button class="sm ghost" data-act="ac-bdel" data-id="${s.id}">حذف</button>`):''}</td></tr>`}).join('')||'<tr><td colspan="7" class="empty">لم يُستورد كشف بنك بعد. اضغط «استيراد كشف البنك».</td></tr>'}</tbody></table></div></div>`}
  else{let bal=0;body=`<div class="card scroll" style="padding:0"><table id="tbl" class="acx"><thead><tr><th>التاريخ</th><th>رقم القيد</th><th>البيان</th><th class="n">إيداع</th><th class="n">سحب</th><th class="n">الرصيد</th><th>في الكشف</th></tr></thead><tbody>${bl.map(b=>{bal+=b.amt;return `<tr class="click" data-act="go" data-h="journals/${esc(b.e.id)}"><td>${b.e.date}</td><td dir="ltr" style="text-align:end">${esc(b.e.ref)}</td><td class="nm">${esc(b.l.note||b.e.memo||'')}</td><td class="n">${am(Math.max(b.amt,0))}</td><td class="n">${am(Math.max(-b.amt,0))}</td><td class="n">${am0(bal)}</td><td>${used.has(b.key)?'<span class="tag ok">مطابق</span>':''}</td></tr>`}).join('')||'<tr><td colspan="7" class="empty">لا توجد حركات.</td></tr>'}</tbody></table></div>`}
  return `<div class="crumb"><a href="#banks">البنوك والصندوق</a> / <b>${esc(a.name)}</b></div>`+head(esc(a.code+' - '+a.name),canAcc()?`<button class="ghost" data-act="ac-bdemo" data-id="${id}">كشف تجريبي</button><button data-act="ac-bimp" data-id="${id}">استيراد كشف البنك</button>`:'')
  +rangeBar('',1)+`<div class="card list"><div class="lt"><div class="tabs">${tabs.map(([l,n],i)=>`<button class="${i===tab?'on':''}" data-act="ac-bt" data-i="${i}">${l}<small>${n}</small></button>`).join('')}</div></div></div>`+body}
 function impDlg(id){need('act.acc');const d=$('#dlg');form=null;d.innerHTML=`<form id="bifrm"><h2>استيراد كشف البنك</h2><div class="grid"><p class="muted" style="grid-column:1/-1;line-height:1.9">اختر ملف Excel أو CSV من البنك، أو الصق الكشف. الصف الأول عناوين، ولازم يكون فيه: <b>التاريخ</b>، و<b>المبلغ</b> (موجب للإيداع وسالب للسحب) أو عمودين <b>إيداع</b> و<b>سحب</b>. ويُفضّل <b>البيان</b> و<b>المرجع</b>.</p>
  <label style="grid-column:1/-1">ملف الكشف<input type="file" id="bi-file" accept=".csv,.xlsx,.xls,.txt"></label><label style="grid-column:1/-1">أو الصق الكشف<textarea id="bi-text" rows="7" placeholder="التاريخ,البيان,المرجع,إيداع,سحب&#10;2026-12-01,تسوية مدى,123,1500.00,"></textarea></label><p id="bi-msg" class="muted" style="grid-column:1/-1"></p></div>
  <div class="btns"><button type="submit">استيراد ومطابقة</button><button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;dlgSize('lg');d.showModal();let rows=null;
  $('#bi-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const buf=await f.arrayBuffer();const wb=XLSX.read(buf,{type:'array',cellDates:false});const sh=wb.Sheets[wb.SheetNames[0]];rows=XLSX.utils.sheet_to_json(sh,{header:1,raw:true,defval:''});$('#bi-msg').textContent='قُرئ '+(rows.length-1)+' صف من «'+f.name+'»'}catch(x){$('#bi-msg').textContent='تعذّرت قراءة الملف: '+x.message}};
  $('#bifrm').onsubmit=ev=>{ev.preventDefault();try{const R=rows||parseCsv($('#bi-text').value);const L=parseStmt(R);if(!L.length)throw new Error('لم أجد حركات بتاريخ ومبلغ');
   const key=x=>x.date+'|'+x.amount+'|'+x.ref+'|'+x.desc;const have=new Set(BST().filter(s=>s.acc===id).map(key));let add=0,dup=0;
   L.forEach(x=>{if(have.has(key(x))){dup++;return}BST().push({id:uid(),acc:id,...x,m:'',created:localStamp(),createdBy:ME});add++});const n=autoMatch(id);persist('bankst');d.close();ui.acc.bt=0;toast(`استُورد ${add} حركة${dup?' وتُجوهلت '+dup+' مكررة':''} · طوبقت ${n} تلقائيًا`);render()}catch(x){toast(x.message,true)}}}
 function bjeDlg(sid){need('act.acc');const s=BST().find(x=>x.id===sid);const d=$('#dlg');form=null;const guess=/رسوم|عمولة|fee|charge/i.test(s.desc)?'acc-6105':/مدى|mada|pos|نقاط/i.test(s.desc)?mapAcc('card'):/تطبيق|جاهز|هنقر|كيتا|تويو|شيفز|نينجا/i.test(s.desc)?mapAcc('apps'):'';
  d.innerHTML=`<form id="bjfrm"><h2>تسجيل قيد لحركة الكشف</h2><div class="grid"><p style="grid-column:1/-1">${s.date} · ${esc(s.desc)} · <b class="${s.amount<0?'down':'up'}">${money(s.amount)}</b></p>
  <label style="grid-column:1/-1">الحساب المقابل<select id="bj-acc" required><option value="">اختر الحساب</option>${leafOpts(guess)}</select><small class="muted">${s.amount<0?'مثال: رسوم بنكية، إيجار، سداد مورد':'مثال: تسوية مدى، تحويل تطبيق توصيل، إيداع نقدية'}</small></label>
  <label style="grid-column:1/-1">البيان<input id="bj-memo" value="${esc(s.desc||'حركة بنكية')}"></label></div><div class="btns"><button type="submit">ترحيل ومطابقة</button><button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;dlgSize('md');d.showModal();
  $('#bjfrm').onsubmit=ev=>{ev.preventDefault();try{const c=$('#bj-acc').value;if(!c)throw new Error('اختر الحساب المقابل');const v=Math.abs(s.amount);const lines=s.amount>0?[{acc:s.acc,debit:v,credit:0,note:''},{acc:c,debit:0,credit:v,note:''}]:[{acc:c,debit:v,credit:0,note:''},{acc:s.acc,debit:0,credit:v,note:''}];
   const j={date:s.date,branch:'',memo:$('#bj-memo').value.trim()||'حركة بنكية',lines};checkPost(j);const r={id:uid(),ref:nextRef('JV'),status:'مرحّل',created:localStamp(),createdBy:ME,posted:localStamp(),postedBy:ME,bank:s.id,...j};S.journals.push(r);s.m=r.id+'#'+r.lines.findIndex(l=>l.acc===s.acc);
   persist('journals','bankst','meta');d.close();toast('رُحّل القيد '+r.ref+' وطوبقت الحركة');render()}catch(x){toast(x.message,true)}}}
 function demoStmt(id){need('act.acc');const bl=bookLines(id).filter(b=>b.e.date>=localDate(new Date(Date.now()-40*864e5)));if(!bl.length)throw new Error('لا توجد حركات على هذا الحساب لتوليد كشف تجريبي منها');let k=0;
  const add=(date,desc,amount,ref)=>BST().push({id:uid(),acc:id,date,desc,ref:ref||('DM'+(++k)),amount:r2(amount),m:'',created:localStamp(),createdBy:ME,demo:1});
  const nx=d=>{const t=new Date(d);t.setDate(t.getDate()+1);const x=localDate(t);return x>localDate()?localDate():x};
  bl.forEach((b,i)=>{if(i===bl.length-1)return;add(b.amt>0&&b.e.src==='sales'?nx(b.e.date):b.e.date,(b.amt>0?'إيداع ':'سحب ')+(b.e.src==='sales'?'تسوية مبيعات':b.e.memo||''),b.amt);if(b.e.src==='sales'&&b.amt>0&&i%3===0)add(nx(b.e.date),'رسوم نقاط البيع',-r2(b.amt*0.015))});
  add(localDate(),'رسوم حساب بنكي شهرية',-25);const c=S.meta.acc=S.meta.acc||{};c.bopen=c.bopen||{};c.bopen[id]=r2(bookLines(id).filter(b=>b.e.date<bl[0].e.date).reduce((s,b)=>s+b.amt,0));persist('bankst','meta');return autoMatch(id)}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="ac-b"]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  try{switch(a){
   case 'ac-bt':ui.acc.bt=+b.dataset.i;render();break;
   case 'ac-bimp':impDlg(id);break;
   case 'ac-bauto':{need('act.acc');const n=autoMatch(id);persist('bankst');toast(n?'طوبقت '+n+' حركة':'لم أجد حركات مطابقة بنفس المبلغ خلال 5 أيام');render();break}
   case 'ac-bje':bjeDlg(id);break;
   case 'ac-bun':{need('act.acc');const s=BST().find(x=>x.id===id);s.m='';persist('bankst');render();break}
   case 'ac-bdel':{need('act.acc');S.bankst=BST().filter(x=>x.id!==id);persist('bankst');render();break}
   case 'ac-bclr':{need('act.acc');ask('حذف كل حركات كشف البنك لهذا الحساب؟ القيود المسجلة لا تُحذف.',()=>{S.bankst=BST().filter(x=>x.acc!==id);persist('bankst');render()});break}
   case 'ac-bdemo':{const n=demoStmt(id);ui.acc.bt=0;toast('أُنشئ كشف تجريبي من حركات الحساب · طوبقت '+n+' حركة');render();break}
   case 'ac-bopen':{need('act.acc');const d=$('#dlg');form=null;const c=S.meta.acc=S.meta.acc||{};c.bopen=c.bopen||{};d.innerHTML=`<form id="bofrm"><h2>الرصيد الافتتاحي لكشف البنك</h2><div class="grid"><label>الرصيد في الكشف قبل أول حركة مستوردة<input type="number" step="0.01" id="bo-v" value="${+c.bopen[id]||0}"></label></div><div class="btns"><button type="submit">حفظ</button><button type="button" class="ghost" data-act="close">إلغاء</button></div></form>`;dlgSize('sm');d.showModal();
    $('#bofrm').onsubmit=ev=>{ev.preventDefault();c.bopen[id]=r2(+$('#bo-v').value||0);persist('meta');d.close();render()};break}
  }}catch(x){toast(x.message||String(x),true)}});
 document.addEventListener('change',e=>{const t=e.target;if(!t.classList.contains('bm')||!t.value)return;try{need('act.acc');const s=BST().find(x=>x.id===t.dataset.s);if(BST().some(x=>x.m===t.value))throw new Error('هذه الحركة مطابقة بالفعل');s.m=t.value;persist('bankst');toast('تمت المطابقة');render()}catch(x){toast(x.message,true)}});
 window.__lx.acc={autoEntries,entries,balances,ensureCoa,mapAcc,payAcc};
 try{render()}catch(e){console.error(e)}
}
