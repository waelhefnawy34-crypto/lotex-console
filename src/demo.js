// ===== Lotex demo build (separate sandbox, no cloud) =====
{
 if(!S.branches.length){try{seedDemo();BR='';persist(...KEYS,'meta');render()}catch(e){console.error(e)}}
 const bar=document.createElement('div');bar.id='demobar';
 bar.innerHTML='<b>نسخة تجريبية</b><span>جرّب وعدّل براحتك. كل التعديلات تُحفظ على جهازك فقط ولا تؤثر على البيانات الحقيقية.</span><button type="button" class="sm ghost" id="demoreset">إعادة ضبط البيانات التجريبية</button>';
 document.body.prepend(bar);
 const st=document.createElement('style');st.textContent='#demobar{position:sticky;top:0;z-index:50;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;padding:7px 14px;background:#fff7d6;border-bottom:1px solid #f0d77a;color:#111;font-size:13px}#demobar b{background:#111;color:#fff;border-radius:999px;padding:2px 10px;font-size:12px}#demobar button{background:#fff}@media print{#demobar{display:none}}body.fs #demobar{display:none}';
 document.head.appendChild(st);
 document.getElementById('demoreset').onclick=()=>ask('سيتم مسح كل تعديلاتك في النسخة التجريبية والرجوع للبيانات الأصلية. متابعة؟',()=>{try{LXSS.clear();LXS.clear()}catch(e){}seedDemo();BR='';persist(...KEYS,'meta');location.hash='#dashboard';render();toast('أُعيد ضبط البيانات التجريبية')});
 document.title='لوتكس كونسول · نسخة تجريبية';}
