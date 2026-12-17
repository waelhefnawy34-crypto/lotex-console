// ===== Supabase backend (standalone build only) =====
var SBX=window.LOTEX_SB?(()=>{const CFG='lotex.sb';let sb=null,user=null,saved={};
 const cfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem(CFG)||'{}')}catch(e){}return{url:c.url||window.LOTEX_SB_URL,key:c.key||window.LOTEX_SB_KEY}};
 const gate=html=>{let g=document.getElementById('gate');if(!g){g=document.createElement('div');g.id='gate';document.body.appendChild(g)}g.innerHTML=`<div class="gbox"><div class="brand"><span class="logo"><svg class="lgo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lgG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0a3d30"/><stop offset=".45" stop-color="#1f7a4d"/><stop offset="1" stop-color="#fff09a"/></linearGradient><linearGradient id="lgP" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#lgG)"/><rect x="2" y="2" width="60" height="30" rx="14" fill="#fff" opacity=".12"/><path d="M32 13c6 6 8 13 0 25-8-12-6-19 0-25z" fill="url(#lgP)"/><path d="M14 26c8 0 14 4 18 12-9 3-16 0-18-12z" fill="#fff" opacity=".85"/><path d="M50 26c-8 0-14 4-18 12 9 3 16 0 18-12z" fill="#fff" opacity=".85"/><path d="M15 44c10 5 24 5 34 0" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg></span><div>لوتكس كونسول<small>المبيعات والمخزون والتكاليف</small></div></div>${html}</div>`;g.hidden=false;return g};
 const hide=()=>{const g=document.getElementById('gate');if(g)g.hidden=true};
 const err=(t)=>{const e=document.getElementById('gerr');if(e)e.textContent=t};
 function setup(){const c=cfg();const g=gate(`<h2>ربط قاعدة البيانات السحابية</h2><p class="muted">من Supabase: Project Settings ثم API. انسخ رابط المشروع والمفتاح العام (Publishable).</p>
  <form id="gcfg"><label>رابط المشروع<input id="g-url" dir="ltr" value="${esc(c.url||window.LOTEX_SB_URL||'')}" placeholder="https://xxxx.supabase.co"></label><label>المفتاح العام (Publishable key)<input id="g-key" dir="ltr" value="${esc(c.key||'')}" autocomplete="off"></label><p id="gerr" class="warn"></p><button type="submit" class="wide">متابعة</button></form>`);
  g.querySelector('#gcfg').onsubmit=e=>{e.preventDefault();const url=g.querySelector('#g-url').value.trim().replace(/\/+$/,''),key=g.querySelector('#g-key').value.trim();if(!/^https:\/\//.test(url)||key.length<20||/^sb_secret_/.test(key))return err('تأكد من الرابط والمفتاح');localStorage.setItem(CFG,JSON.stringify({url,key}));boot()}}
 function login(){const g=gate(`<h2>تسجيل الدخول</h2><form id="glog"><label>البريد الإلكتروني<input id="g-mail" type="email" dir="ltr" autocomplete="username"></label><label>كلمة المرور<input id="g-pass" type="password" dir="ltr" autocomplete="current-password"></label><p id="gerr" class="warn"></p>
  <button type="submit" class="wide">دخول</button><button type="button" class="wide ghost" id="g-up">إنشاء حساب جديد</button>${localStorage.getItem('lotex.showcfg')==='1'?'<button type="button" class="sm ghost" id="g-cfg">تغيير إعدادات الربط</button>':''}</form>`);
  const go=async up=>{const email=g.querySelector('#g-mail').value.trim(),password=g.querySelector('#g-pass').value;if(!email||password.length<6)return err('أدخل البريد وكلمة مرور من 6 أحرف على الأقل');err('جارٍ التحقق…');
   const r=up?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
   if(r.error)return err(r.error.message);if(!r.data.session)return err('أرسلنا رابط تأكيد إلى بريدك. أكّده ثم سجّل الدخول.');user=r.data.user;start()};
  g.querySelector('#glog').onsubmit=e=>{e.preventDefault();go(false)};g.querySelector('#g-up').onclick=()=>go(true);const gc=g.querySelector('#g-cfg');if(gc)gc.onclick=()=>{localStorage.removeItem(CFG);setup()}}
 async function start(){hide();setSync('جارٍ التحميل من السحابة…');try{const N=blank();let from=0,n=0;saved={};
  for(;;){const {data,error}=await sb.from('lotex_records').select('coll,id,data').order('coll').order('id').range(from,from+999);if(error)throw error;
   for(const r of data){saved[r.coll+'/'+r.id]=JSON.stringify(r.data);n++;if(r.coll==='meta')N.meta=r.data;else if(N[r.coll])N[r.coll].push(r.data)}if(data.length<1000)break;from+=1000}
  if(n){for(const k of KEYS)N[k].sort((a,b)=>(a._o||0)-(b._o||0));S=N;saveLocal();setSync('متصل · محفوظ')}else{setSync('متصل');if(S.branches.length)persist(...KEYS,'meta')}
  render()}catch(e){console.error(e);setSync('تعذّر الاتصال');toast('تعذّر التحميل: '+(e.message||e),true)}}
 let fails=0,retryT=null;async function flush(keys,again){if(!user)return;setSync('جارٍ الحفظ…');try{for(const k of keys){const rows=k==='meta'?[{id:'meta',...S.meta}]:S[k].map((r,i)=>(r._o=i,r));
  const up=[];const ids=new Set();for(const r of rows){const key=k+'/'+r.id;ids.add(key);const js=JSON.stringify(r);if(saved[key]!==js)up.push({owner:user.id,coll:k,id:r.id,data:r,updated_at:new Date().toISOString()})}
  for(let i=0;i<up.length;i+=200){const {error}=await sb.from('lotex_records').upsert(up.slice(i,i+200),{onConflict:'owner,coll,id'});if(error)throw error}
  up.forEach(r=>saved[k+'/'+r.id]=JSON.stringify(r.data));
  const gone=Object.keys(saved).filter(x=>x.startsWith(k+'/')&&!ids.has(x)).map(x=>x.slice(k.length+1));
  for(let i=0;i<gone.length;i+=200){const part=gone.slice(i,i+200);const {error}=await sb.from('lotex_records').delete().eq('coll',k).in('id',part);if(error)throw error;part.forEach(id=>delete saved[k+'/'+id])}}
  fails=0;setSync('متصل · محفوظ')}catch(e){console.error(e);keys.forEach(k=>dirty.add(k));
  const m=String(e.message||e);if(!again&&/jwt|token|expired|auth|401|row-level/i.test(m)){try{const r=await sb.auth.refreshSession();if(r.data&&r.data.session){user=r.data.session.user;const ks=[...dirty];dirty.clear();return flush(ks,1)}}catch(x){}}
  fails++;setSync('تعذّر الحفظ · إعادة المحاولة');if(fails===1||fails%10===0)toast('تعذّر الحفظ في السحابة: '+m+' · التعديلات محفوظة على الجهاز وسيُعاد المحاولة تلقائياً',true);
  clearTimeout(retryT);retryT=setTimeout(()=>{const ks=[...dirty];dirty.clear();if(ks.length)flush(ks)},Math.min(60000,5000*fails))}}
 async function boot(){const c=cfg();if(sessionStorage.getItem('lotex.forcesetup')){sessionStorage.removeItem('lotex.forcesetup');return setup()}if(!c.url||!c.key)return setup();if(!window.supabase){gate('<h2>تعذّر تحميل مكتبة الاتصال</h2><p>تأكد من اتصال الإنترنت ثم أعد فتح الصفحة.</p>');return}
  sb=window.supabase.createClient(c.url,c.key);const {data}=await sb.auth.getSession();if(data.session){user=data.session.user;start()}else login()}
 async function logout(){await sb.auth.signOut();user=null;S=blank();try{localStorage.removeItem(LS)}catch(e){}login()}
 return{boot,flush,logout,email:()=>user&&user.email}})():null;
