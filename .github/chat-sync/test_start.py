# Signed out, no Pro profile yet, suspended, and a normal start. python3 test_start.py <yoodle-pro folder>
import http.server,threading,functools,sys,os
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8141),functools.partial(H,directory=sys.argv[1])).serve_forever,daemon=True).start()
base=open(os.path.dirname(os.path.abspath(__file__))+'/mock.js').read()
def case(b,name,edit,chk):
    c=b.new_context(viewport={'width':390,'height':844});errs=[]
    def route(r):
        u=r.request.url
        if '127.0.0.1' in u:return r.continue_()
        if 'supabase-js' in u:return r.fulfill(body=edit(base),content_type='text/javascript')
        r.abort()
    c.route('**/*',route);p=c.new_page();p.on('pageerror',lambda e:errs.append(str(e)));p.goto('http://127.0.0.1:8141/index.html');p.wait_for_timeout(1800)
    print('PASS' if p.evaluate(chk) and not errs else 'FAIL',name,errs);return p
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    case(b,'signed out: landing, no chat frame',lambda s:s.replace('signed:true','signed:false'),"!document.getElementById('landing').classList.contains('hidden')&&!document.getElementById('chat-frame')")
    case(b,'no Pro profile yet: sign-up form, no frame',lambda s:s.replace("pro_profiles:[{profile_id:ME,","pro_profiles:[{profile_id:'x',"),"!document.getElementById('v-setup').classList.contains('hidden')&&!document.getElementById('chat-frame')")
    case(b,'suspended: notice, no frame',lambda s:s.replace("calls:[],","calls:[],suspended:true,"),"!document.getElementById('v-suspended').classList.contains('hidden')&&!document.getElementById('chat-frame')")
    p=case(b,'pro: map, all tabs open',lambda s:s,"(()=>{for(const t of['activity','messages','profile','map'])goTab(t);return !!document.getElementById('chat-frame')})()")
    p.goto('http://127.0.0.1:8141/chat/');p.wait_for_timeout(1200);print('PASS' if p.url.endswith('8141/') else 'FAIL','/chat/ opened directly goes home',p.url)
