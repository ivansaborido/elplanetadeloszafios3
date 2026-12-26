import base64,json,os,zlib,subprocess,sys
R=os.path.dirname(os.path.abspath(__file__))+'/';A=R+'assets/'
subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020','--define:import.meta.url="https://juego.local/"','--external:module','--external:fs','--external:path','--external:node:*','--outfile=main.bundle.js','--log-level=error'],cwd=R,check=True)
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
B=R+'a2/'
z=lambda p:base64.b64encode(zlib.compress(open(p,'rb').read(),9)).decode()
img={f[:-5]:'data:image/webp;base64,'+b(B+f) for f in sorted(os.listdir(B)) if f.endswith('.webp')}
F=R+'node_modules/@fontsource/'
fonts=''.join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}"%(n,w,b(F+p)) for n,w,p in[('Anton','400','anton/files/anton-latin-400-normal.woff2'),('Barlow Condensed','600','barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')])
h=open(R+'index.src.html').read().replace('/*FONTS*/',fonts)
js=z(R+'main.bundle.js')# comprimido: WhatsApp no abre HTML de más de 10 MB
s='<script>window.THUMBS="data:image/webp;base64,%s";window.ASSETS={img:%s,mesh:"%s",map:"data:image/webp;base64,%s",jolt:"%s",nav:"%s"};</script><script>(async()=>{try{const d=Uint8Array.from(atob("%s"),c=>c.charCodeAt(0)),t=await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate"))).text(),e=document.createElement("script");e.textContent=t;document.body.append(e)}catch(e){document.querySelector("#lt").textContent="Actualiza Chrome para poder jugar"}})()</script>'%(b(A+'thumbs.webp'),json.dumps(img),z(B+'mesh.bin'),b(A+'map.webp'),z(R+'node_modules/jolt-physics/dist/jolt-physics.wasm.wasm'),b(B+'nav.bin') if os.path.exists(B+'nav.bin') else '',js)
h=h.replace('<!--SCRIPT-->',s)
out=sys.argv[1] if len(sys.argv)>1 else R+'game.html'
open(out,'w').write(h);print(round(len(h)/1e6,2),'MB')
