d='/home/user/lotex/';s=open(d+'shell.html').read()
core=open(d+'core.js').read().replace("if(typeof module!=='undefined')","if(typeof module!=='undefined'&&typeof window==='undefined')")
s=s.replace('/*CORE*/',core).replace('/*SB*/',open(d+'sb.js').read()).replace('/*UI*/',open(d+'vendor/xlsx.mini.min.js').read()+'\n'+open(d+'vendor/qrcode.js').read()+'\n'+open(d+'ui.js').read()+'\n'+open(d+'ops.js').read()+'\n'+open(d+'fx.js').read()+'\n'+open(d+'mg.js').read())
open(d+'index.html','w').write(s)
lib='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js"></script>\n<script>window.LOTEX_SB=true;window.LOTEX_SB_URL="https://mvlkaespqqofjzdrvxgf.supabase.co";window.LOTEX_SB_KEY="sb_publishable_y7i6ePdhd4XQfCumx8talA_kIX9uIYC"</script>\n'
t=s.replace('<div class="app">',lib+'<div class="app">',1)
open(d+'lotex-console.html','w').write(t)
