import base64,json,os,zlib,subprocess,sys
R=os.path.dirname(os.path.abspath(__file__))+'/';A=R+'assets/'
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020','--outfile=main.bundle.js','--log-level=error'],cwd=R,check=True)
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
tex={f[:-5]:'data:image/webp;base64,'+b(A+f) for f in sorted(os.listdir(A)) if f.endswith('.webp') and f not in('thumbs.webp','map.webp','haf.webp','b3.webp')}
bin_=base64.b64encode(zlib.compress(open(A+'people.bin','rb').read(),9)).decode()
F=R+'node_modules/@fontsource/'
fonts=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}"%(n,w,b(F+p)) for n,w,p in[('Anton','400','anton/files/anton-latin-400-normal.woff2'),('Barlow Condensed','600','barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')])
h=open(R+'index.src.html').read().replace('/*FONTS*/',fonts)
js=open(R+'main.bundle.js').read().replace('</script','<\\/script')
s='<script>window.THUMBS="data:image/webp;base64,%s";window.ASSETS={tex:%s,bin:"%s",map:"data:image/webp;base64,%s"};</script><script>%s</script>'%(b(A+'thumbs.webp'),json.dumps(tex),bin_,b(A+'map.webp'),js)
h=h.replace('<!--SCRIPT-->',s)
out=sys.argv[1] if len(sys.argv)>1 else R+'game.html'
open(out,'w').write(h);print(round(len(h)/1e6,2),'MB')
