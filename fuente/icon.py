import threading,http.server,base64,os
from playwright.sync_api import sync_playwright
R='/home/claude/game/';O=R+'app/assets/';os.makedirs(O,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a):super().__init__(*a,directory=R)
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
B=lambda p:base64.b64encode(open(R+p,'rb').read()).decode()
F="<style>@font-face{font-family:Anton;src:url(data:font/woff2;base64,%s)}*{margin:0}body{width:100vw;height:100vh;overflow:hidden;position:relative;font-family:Anton}</style>"%B('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2')
BG='background:radial-gradient(circle at 50% 42%,#ffc257 0,#f0703c 34%,#c22a4a 62%,#4a1640 100%)'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();pg.set_default_timeout(400000);pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/icon.html');im=pg.evaluate('()=>window.icon()')['randy']
    def shot(n,sz,html,tr=False):
        q=b.new_page(viewport={'width':sz,'height':sz});q.set_content(F+html);q.evaluate('()=>document.fonts.ready');q.wait_for_timeout(300);q.screenshot(path=O+n,omit_background=tr);q.close()
    def fg(k):# k = zona visible
        s=1024*k;o=(1024-s)/2
        return f'<div style="position:absolute;left:{o}px;top:{o}px;width:{s}px;height:{s}px"><img src="{im}" style="position:absolute;left:0;top:-3%;width:100%;height:100%"><div style="position:absolute;left:0;right:0;bottom:1%;text-align:center;font-size:{s*.36}px;line-height:1;color:#ffc94d;-webkit-text-stroke:{s*.05}px #14101f;paint-order:stroke fill;letter-spacing:.02em">Z3</div></div>'
    shot('icon-background.png',1024,f'<div style="position:absolute;inset:0;{BG}"></div>')
    shot('icon-foreground.png',1024,fg(.66),True)
    shot('icon-only.png',1024,f'<div style="position:absolute;inset:0;{BG}"></div>'+fg(.98))
    for n in('splash.png','splash-dark.png'):shot(n,2732,'<div style="position:absolute;inset:0;background:#14101f;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff3dc;line-height:1.02;font-size:150px"><div>EL PLANETA</div><div>DE LOS <span style="color:#f5b13d">ZAFIOS</span></div><div style="font-size:62px;color:#f5b13d;margin-top:26px">PARTE FINAL</div></div>')
    b.close()
