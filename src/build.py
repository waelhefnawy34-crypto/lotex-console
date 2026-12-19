import sys;d=sys.argv[1] if len(sys.argv)>1 else '/home/user/lotex/';s=open(d+'shell.html').read()
core=open(d+'core.js').read().replace("if(typeof module!=='undefined')","if(typeof module!=='undefined'&&typeof window==='undefined')")
s=s.replace('/*CORE*/',core).replace('/*SB*/',open(d+'sb.js').read()).replace('/*UI*/',open(d+'vendor/xlsx.mini.min.js').read()+'\n'+open(d+'vendor/qrcode.js').read()+'\n'+open(d+'ui.js').read()+'\n'+open(d+'ops.js').read()+'\n'+open(d+'fx.js').read()+'\n'+open(d+'mg.js').read()+'\n'+open(d+'sec.js').read()+'\n'+open(d+'acc.js').read())
open(d+'index.html','w').write(s)
lib='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js"></script>\n<script>window.LOTEX_SB=true;document.documentElement.classList.add("lx-sb");window.LOTEX_SB_URL="https://mvlkaespqqofjzdrvxgf.supabase.co";window.LOTEX_SB_KEY="sb_publishable_y7i6ePdhd4XQfCumx8talA_kIX9uIYC";window.LOTEX_VER="'+__import__('time').strftime('%Y%m%d%H%M%S')+'"</script>\n'
t=s.replace('<div class="app">',lib+'<div class="app">',1)
pwa='<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0f5a3c">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="لوتكس">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n'
t=t.replace('</head>',pwa+'</head>',1)
open(d+'lotex-console.html','w').write(t)
# demo build: separate sandbox (no Supabase, own storage namespace, auto-seeded sample cafe)
import re,os
u=s.replace(open(d+'sec.js').read(),open(d+'sec.js').read()+'\n'+open(d+'demo.js').read(),1)
u=re.sub(r'\blocalStorage\.','LXS.',u);u=re.sub(r'\bsessionStorage\.','LXSS.',u)
shim='<script>(function(){function m(s,P){return{getItem:function(k){return s.getItem(P+k)},setItem:function(k,v){s.setItem(P+k,v)},removeItem:function(k){s.removeItem(P+k)},clear:function(){Object.keys(s).filter(function(k){return k.indexOf(P)===0}).forEach(function(k){s.removeItem(k)})}}}window.LXS=m(localStorage,"lxdemo:");window.LXSS=m(sessionStorage,"lxdemo:")})();window.LOTEX_DEMO=true;window.LOTEX_VER="'+__import__('time').strftime('%Y%m%d%H%M%S')+'"</script>\n'
u=u.replace('<div class="app">',shim+'<div class="app">',1).replace('<title>لوتكس كونسول</title>','<title>لوتكس كونسول · نسخة تجريبية</title>\n<link rel="icon" type="image/png" sizes="192x192" href="../icon-192.png">\n<meta name="robots" content="noindex">',1)
open(d+'demo.html','w').write(u)
