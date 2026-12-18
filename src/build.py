d='/home/user/lotex/';s=open(d+'shell.html').read()
core=open(d+'core.js').read().replace("if(typeof module!=='undefined')","if(typeof module!=='undefined'&&typeof window==='undefined')")
s=s.replace('/*CORE*/',core).replace('/*SB*/',open(d+'sb.js').read()).replace('/*UI*/',open(d+'vendor/xlsx.mini.min.js').read()+'\n'+open(d+'vendor/qrcode.js').read()+'\n'+open(d+'ui.js').read()+'\n'+open(d+'ops.js').read()+'\n'+open(d+'fx.js').read()+'\n'+open(d+'mg.js').read()+'\n'+open(d+'sec.js').read())
open(d+'index.html','w').write(s)
lib='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js"></script>\n<script>window.LOTEX_SB=true;document.documentElement.classList.add("lx-sb");window.LOTEX_SB_URL="https://mvlkaespqqofjzdrvxgf.supabase.co";window.LOTEX_SB_KEY="sb_publishable_y7i6ePdhd4XQfCumx8talA_kIX9uIYC";window.LOTEX_VER="'+__import__('time').strftime('%Y%m%d%H%M%S')+'"</script>\n'
t=s.replace('<div class="app">',lib+'<div class="app">',1)
pwa='<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">\n<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0f5a3c">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="لوتكس">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n'
t=t.replace('</head>',pwa+'</head>',1)
open(d+'lotex-console.html','w').write(t)
