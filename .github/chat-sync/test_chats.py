# Yoodle's chats inside Yoodle Pro, with made-up data: phone and computer size. python3 test_chats.py <yoodle-pro folder>
import http.server,threading,functools,sys,os
from playwright.sync_api import sync_playwright
R=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__))+'/';OUT=os.environ.get('SHOTS','/tmp')+'/'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
PAGE=os.environ.get('PAGE','index.html');res=[]
def ok(n,c,x=''):res.append(bool(c));print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,vp in(('phone',{'width':390,'height':844}),('desktop',{'width':1280,'height':800})):
        ctx=b.new_context(viewport=vp,color_scheme='dark' if name=='phone' else 'light',has_touch=name=='phone');pg=ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and errs.append(m.text))
        mock=open(HERE+'mock.js').read()
        def route(r):
            u=r.request.url
            if '127.0.0.1' in u:return r.continue_()
            if 'supabase-js' in u:return r.fulfill(body=mock,content_type='text/javascript')
            r.abort()
        ctx.route('**/*',route)
        pg.add_init_script("if(window.top===window){window.__sw=1}")
        pg.goto('http://127.0.0.1:8123/'+PAGE);pg.wait_for_selector('#chat-frame',state='attached');pg.wait_for_timeout(1500)
        fr=pg.frame_locator('#chat-frame');F=[f for f in pg.frames if '/chat/' in f.url][0]
        ok(name+' frame hidden on Map',pg.locator('#chat-frame').evaluate("e=>getComputedStyle(e).visibility")=='hidden')
        pg.click('#bnav [data-tab=messages]');pg.wait_for_timeout(600);pg.screenshot(path=OUT+name+'_1_list.png')
        ok(name+' list: 2 job chats + 1 private',fr.locator('.conv-row').count()==3,fr.locator('.conv-row').count())
        ok(name+' Pro menu still tappable',pg.evaluate("()=>{const r=document.querySelector('#bnav [data-tab=map]').getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+20).closest('#bnav')!==null}"))
        ok(name+' Pro header still tappable',pg.evaluate("()=>{const r=document.querySelector('#hdr-help').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#hdr-help')}"))
        fr.locator('.conv-row').first.click();pg.wait_for_timeout(900);pg.screenshot(path=OUT+name+'_2_chat.png')
        ok(name+' newest 20',fr.locator('#chat-messages [data-mid]').count()==20,fr.locator('#chat-messages [data-mid]').count())
        ok(name+' covers header',pg.locator('#chat-frame.cover').count()==1)
        ok(name+' light theme',not F.evaluate("document.body.classList.contains('theme-sage-dark')"))
        ok(name+' Decline','Decline' in fr.locator('#chat-actions').inner_text())
        fr.get_by_text('Show earlier messages').click();pg.wait_for_timeout(700);ok(name+' earlier',fr.locator('#chat-messages [data-mid]').count()==30,fr.locator('#chat-messages [data-mid]').count())
        fr.locator('#chat-input').fill('On my way <b>now</b>');F.evaluate("sendMessage()")
        ok(name+' shows at once',fr.locator('.cs-row').count()==1);pg.wait_for_timeout(800)
        ok(name+' sent once',pg.evaluate("__db.messages.filter(m=>m.body.startsWith('On my way')).length")==1 and fr.locator('#chat-messages >> text=On my way').count()==1)
        pg.evaluate("__db.fire({id:'99999999-0000-4000-8000-000000000001',conversation_id:__db.conversations[0].id,task_id:__db.tasks[0].id,sender_id:__db.conversations[0].poster_id,receiver_id:__db.me,body:'Great, see you!',created_at:new Date().toISOString(),reply_to:null})")
        pg.wait_for_timeout(500);ok(name+' live message',fr.locator('#chat-messages >> text=Great, see you!').count()==1)
        pg.evaluate("__db.fail=true");fr.locator('#chat-input').fill('No signal');F.evaluate("sendMessage()");pg.wait_for_timeout(500);ok(name+' not sent, try again',fr.get_by_text('Try again').count()==1)
        pg.evaluate("__db.fail=false");fr.get_by_text('Try again').click();pg.wait_for_timeout(600);ok(name+' retried',fr.locator('.cs-bad').count()==0)
        m=fr.locator('#chat-messages [data-me="0"]').last;m.locator('div').first.click(delay=700);pg.wait_for_timeout(500);pg.screenshot(path=OUT+name+'_3_menu.png');t=F.evaluate("document.body.innerText")
        ok(name+' menu',all(x in t for x in('Reply','Copy','Report')));pg.keyboard.press('Escape');pg.wait_for_timeout(400)
        fr.locator('#chat-more-wrap .card-menu-btn').click();pg.wait_for_timeout(200);fr.locator('#chat-menu button',has_text='Report').click();pg.wait_for_timeout(400);ok(name+' report',fr.locator('#report-modal.open').count()==1);F.evaluate("closeReport()")
        F.evaluate("closeChat()");pg.wait_for_timeout(700);ok(name+' uncovered',pg.locator('#chat-frame.cover').count()==0)
        fr.locator('.conv-row[data-chat]').click();pg.wait_for_timeout(700);ok(name+' private chat',fr.locator('#chat-messages >> text=Are you free Saturday?').count()==1)
        fr.locator('#chat-input').fill('Yes, 10 am');F.evaluate("sendMessage()");pg.wait_for_timeout(600);ok(name+' private sent',pg.evaluate("__db.chat_messages.length")==2)
        fr.locator('#chat-plus').click();pg.wait_for_timeout(300);pg.screenshot(path=OUT+name+'_5_private.png');ok(name+' Plan and Photo',fr.locator('#pn-btn').is_visible() and fr.locator('#cp-btn').is_visible());F.evaluate("closeAllCardMenus();closeChat()");pg.wait_for_timeout(500)
        fr.locator('#ct-btn').click();pg.wait_for_timeout(500);pg.screenshot(path=OUT+name+'_6_contacts.png');ok(name+' contacts',fr.locator('#ct-list >> text=Sam Contact').count()>=1)
        pg.click('#bnav [data-tab=map]');pg.wait_for_timeout(200);pg.click('#bnav [data-tab=messages]');pg.wait_for_timeout(400);ok(name+' tab goes back to list',fr.locator('#app-messages.active').count()==1)
        pg.click('#bnav [data-tab=activity]');pg.wait_for_timeout(500);ok(name+' frame shown on Activity',pg.locator('#chat-frame').evaluate("e=>getComputedStyle(e).visibility")=='visible')
        pg.evaluate("__db.fire({id:'99999999-0000-4000-8000-000000000002',conversation_id:__db.conversations[0].id,task_id:__db.tasks[0].id,sender_id:__db.conversations[0].poster_id,receiver_id:__db.me,body:'One more thing',created_at:new Date().toISOString(),reply_to:null})")
        pg.wait_for_timeout(500);ok(name+' dot on',pg.locator('#msg-badge:not(.hidden)').count()==1);pg.screenshot(path=OUT+name+'_4_activity.png')
        fr.locator('#my-grid .job-card',has_text='Help request').first.get_by_text('Chat').click();pg.wait_for_timeout(900);ok(name+' opened from Activity',fr.locator('#chat-modal.open').count()==1 and fr.locator('text=One more thing').count()>=1)
        ok(name+' dot off',pg.locator('#msg-badge:not(.hidden)').count()==0)
        fr.locator('#chat-actions button').first.click();pg.wait_for_timeout(600);fr.locator('#chat-actions button').first.click();pg.wait_for_timeout(1500)
        ok(name+' declined',pg.evaluate("__db.tasks[0].status")=='cancelled');ok(name+' uncovered after decline',pg.locator('#chat-frame.cover').count()==0)
        ok(name+' gone from Activity',fr.locator('#my-grid >> text=Help request').count()==0)
        pg.evaluate("signOut()");pg.wait_for_timeout(2200);ok(name+' frame removed at sign-out',pg.locator('#chat-frame').count()==0)
        n=pg.evaluate("()=>new Promise(r=>{const q=indexedDB.open('yoodle-chats');q.onsuccess=()=>{try{const c=q.result.transaction('chats').objectStore('chats').count();c.onsuccess=()=>r(c.result)}catch(e){r(-1)}}})");ok(name+' kept chats wiped',n==0,n)
        ok(name+' no page errors',not errs,errs[:6]);print('  unknown rpcs:',pg.evaluate("[...(__db.miss||[])].join(', ')"))
        ctx.close()
    b.close()
print(sum(res),'of',len(res))
