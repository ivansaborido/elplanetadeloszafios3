import threading,http.server,base64
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a):super().__init__(*a,directory='/home/claude/game')
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();pg.set_default_timeout(400000);pg.on('pageerror',lambda e:print('ERR',e));pg.goto(f'http://127.0.0.1:{srv.server_port}/view.html');d=pg.evaluate('()=>window.go()');open('/home/claude/game/assets/thumbs.webp','wb').write(base64.b64decode(d.split(',')[1]));b.close()
