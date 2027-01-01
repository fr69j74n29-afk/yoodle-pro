// Yoodle's Map, Activity and chats inside Yoodle Pro (31 Dec 2026). Roman: they mirror the ones in Yoodle.
//
// How it fits in:
//  * /chat/ is Yoodle's own page, styles and js files, unchanged (made by build-chat.mjs). It runs in a frame under Pro's header and
//    above Pro's menu, with the same account and login. This file replaces Yoodle's start-up (js/main.js, showApp()).
//  * Shown here: Map and List, Activity (with Saved), Messages, Contacts and Teams. Yoodle's other screens open their Pro counterpart,
//    through parent.proChat.
//  * Only in Pro: the map opens at the business address and always shows every pro, also my own listing while it's pending or paused;
//    Activity shows my subcontract offers; hire posts are edited in Pro's own form; the Filter button is in Pro's header.
//  * The frame covers the whole window. Pro shows only the part between its header and menu, and all of it while a chat or card is open.
//  * Left out: Yoodle's push prompts (Pro has no push yet), the dark theme (Pro has none), the helper view counter, Yoodi on the map, and
//    saving the phone's GPS as the member's home (Pro uses the business address).
// Runs last, so what's set here replaces the function of the same name in Yoodle's files. Prefix pf.

const PF=window.parent.proChat;
const PF_TAB={browse:'map',map:'map',list:'map',myjobs:'activity',messages:'messages',contacts:'messages',teams:'messages'}; // Yoodle's view → Pro's tab
window.pfAllPros=true; // js/map-pins.js

(function(){
  const s=document.createElement('style');
  s.textContent=`
html,body{background:transparent}
body{height:100%;padding-top:var(--pf-top,0px);padding-bottom:var(--pf-bottom,0px);max-width:none}
#view-main{display:flex!important;flex-direction:column;flex:1;min-height:0;width:100%;background:var(--bg)}
/* as wide as Pro's other tabs (560, text 528), and the scrollbar at the edge of the window like there. In line with the logo */
#view-main>.app-view{width:100%}
body:not(.pf-on) #view-main{visibility:hidden} /* until we know who it is */
#app-list>div:first-child{width:100%;max-width:560px;margin:0 auto}
#list-tab-content{padding-left:max(16px,calc((100% - 528px)/2))!important;padding-right:max(16px,calc((100% - 528px)/2))!important}
#hs-ov .hs-pop{top:12px;right:max(12px,calc((100% - 528px)/2));max-height:calc(100% - 24px)} /* under the button in Pro's header */
#fs-pro .fs-become{display:none!important} /* they are one */
#pf-offers:not(:empty){margin:12px 0}
#pf-offers:not(:empty)~#my-grid .mj-none{display:none}
#view-main .myjobs-inner{padding-left:max(16px,calc((100% - 528px)/2));padding-right:max(16px,calc((100% - 528px)/2))}
#view-main>.top-bar,#view-main>.bottom-nav,#view-main>.fab{display:none!important}
body>.toast{z-index:3000}`;
  document.head.appendChild(s);
})();

// ---------- what Pro does itself ----------
setTheme=function(){document.body.classList.remove('theme-sage-dark');};
setTheme();
updateNotifNudge=maybeAskPushAfterSend=pushAskFirstReply=paChatOpen=function(){};
pushAsk=function(){return false;};
pushAskRow=function(id){const e=document.getElementById(id);if(e)e.innerHTML='';};
checkAccountGates=async function(){PF.recheck();return false;}; // suspended, terms: Pro has its own screens
openHomeGate=_saveLastGps=function(){}; // home is the business address
openIdvFromMap=async function(){closeCards();PF.openIdv();};
openIdvConsent=function(){closeCards();PF.openIdv();};

const _pfNav=nav;
nav=function(view){ // from inside Yoodle's screens; Pro's own menu comes in through pfShow()
  const tab=PF_TAB[view];
  if(tab){PF.at(tab);return _pfGo(view);}
  closeCards();
  if(view==='helper')return void window.open('https://yoodle.ca/','_blank','noopener'); // the helper profile is on yoodle.ca
  PF.go({profile:'profile',post:'plus',postjob:'plus'}[view]||'map');
};
function _pfGo(view){_pfNav(view);if(PF_TAB[view]==='map')pfMap();}

// ---------- map ----------
let _pfHome='',_pfMade=false;
function pfMap(){
  const p=PF.pro();
  if(!p||p.lat==null)return toast('Add your business address in Profile to see the map');
  const km=Math.min(25,Math.max(1,+p.service_radius_km||25)),key=[p.lat,p.lng,km].join();
  if(!_pfMade){
    _pfMade=true;
    try{localStorage.setItem('yoodle_map',JSON.stringify({lat:p.lat,lng:p.lng,zoom:11}));}catch(e){} // starts here, not at the last place looked at
    initMap();
  }
  if(key===_pfHome){if(!mapCovered(MAP_FRESH_MS))loadJobs(true);return;}
  _pfHome=key;locationSource='manual';userLat=+p.lat;userLng=+p.lng;RADIUS_KM=Math.round(km);
  if(map){_mapResize();try{map.setMinZoom(null);}catch(e){}_mapSetView(userLat,userLng,kmToZoom(km,userLat));_syncRadiusToMap();updateCircleOverlay();}
  loadJobs();
}
// My own listing is always on my map, also while nobody else sees it
const _pfPros=applyPros;
applyPros=function(res,pid){
  _pfPros(res,pid);
  const p=PF.pro();if(p&&p.lat!=null&&!allPros.some(x=>x.mine))allPros.push({...p,profile_id:pid,mine:true,unseen:true});
};
const _pfGrid=psRenderGrid;
psRenderGrid=function(){const all=allPros;allPros=all.filter(p=>!p.unseen);try{_pfGrid();}finally{allPros=all;}}; // "approved pros near you"
const _pfProfile=openOtherProfile;
openOtherProfile=function(id,mode){
  if(mode==='pro'&&allPros.some(p=>p.unseen&&p.profile_id===id)){closeCards();return PF.go('profile');} // there's no public card of it
  return _pfProfile(id,mode);
};
// The Filter button is in Pro's header
function pfFilter(){const b=document.getElementById('hs-btn');PF.filter({label:document.getElementById('hs-label').textContent,on:b.classList.contains('on')});}
new MutationObserver(pfFilter).observe(document.getElementById('hs-btn'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});

// ---------- Activity ----------
document.getElementById('my-grid').insertAdjacentHTML('beforebegin','<div id="pf-offers"></div>');
const _pfJobs=loadMyJobs;
loadMyJobs=function(){pfOffers();return _pfJobs();};
async function pfOffers(){
  const r=await PF.offers().catch(()=>null);if(!r)return; // the last ones stay
  const b="flex:1;padding:11px;border-radius:var(--radius-sm);font-family:'Nunito',sans-serif;font-size:14px;font-weight:800;cursor:pointer;";
  document.getElementById('pf-offers').innerHTML=r.map(o=>`<div class="job-card" style="--jc:var(--orange);cursor:default;margin-bottom:12px">
    <div style="color:var(--${o.live?'teal':'muted'});font-size:13.5px;font-weight:800;margin-bottom:4px">${esc(o.kind)} · ${esc(o.state)}</div>
    <div class="jc-title">${esc(o.title)}</div><div class="jc-desc" style="margin:4px 0 0">${esc(o.meta)}</div>
    ${o.live?`<div style="display:flex;gap:8px;margin-top:10px"><button onclick="parent.proChat.offerEdit('${esc(o.id)}')" style="${b}background:var(--surface2);border:1.5px solid var(--border);color:var(--text)">Edit</button>
    <button onclick="tapConfirm(this,'Tap again to cancel',()=>pfOfferCancel(this,'${esc(o.id)}'))" style="${b}background:transparent;border:1.5px solid rgba(220,80,70,.25);color:#DC5046">Cancel offer</button></div>`:''}</div>`).join('');
}
async function pfOfferCancel(btn,id){
  btn.disabled=true;
  if(await PF.offerCancel(id)){toast('Offer cancelled');pfOffers();}else{btn.disabled=false;toast('❌ Couldn\u2019t cancel. Please try again.');}
}
// Hire posts (+ in Pro's menu) have their own form there: when, work type, business address
const _pfEdit=openEditModal;
openEditModal=async function(id){
  const{data}=await sb.from('tasks').select('hire_kind').eq('id',id).maybeSingle();
  return data?.hire_kind?PF.editPost(id):_pfEdit(id);
};

// ---------- the dot on Pro's Messages button ----------
const _pfBadge=_setMessageBadge;
_setMessageBadge=function(on){_pfBadge(on);PF.unread(!!document.querySelector('#ni-messages .msg-badge'));};

// ---------- something open? Then the frame lies over Pro's header and menu ----------
function pfOpenNow(){return !!document.querySelector('.modal-ov.open,.op-ov.open,.hs-ov.open,.ref-modal.open,.live-ov.open,.del-ov.open');}
let _pfWas=false;
function pfCover(){
  const on=pfOpenNow()||[...document.body.children].some(e=>e.nodeType===1&&e.id!=='view-main'&&!e.classList.contains('toast')&&_pfFull(e));
  if(on===_pfWas)return;
  _pfWas=on;PF.cover(on);
  if(!on&&document.getElementById('app-myjobs').classList.contains('active')&&!tabFresh('myjobs'))loadMyJobs();
}
// Layers made on the fly (photo full screen, message menu, contact picker): fixed over the whole window
function _pfFull(e){
  const c=getComputedStyle(e);if(c.position!=='fixed'||c.display==='none'||c.visibility==='hidden')return false;
  const r=e.getBoundingClientRect();return r.width>=innerWidth-1&&r.height>=innerHeight-1;
}
new MutationObserver(pfCover).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']});

// ---------- called by Pro ----------
let _pfReadyGo;const pfReady=new Promise(r=>{_pfReadyGo=r;});
// Pro's header and menu heights, and the phone's safe areas (a frame doesn't know them)
window.pfSize=function(o){for(const k in o)document.documentElement.style.setProperty(k,o[k]+'px');};
// A button of Pro's menu was tapped: 'browse' | 'myjobs' | 'messages'
let _pfView=null;
window.pfShow=function(view){_pfView=view;if(document.body.classList.contains('pf-on'))_pfGo(view);};
window.pfActivity=function(){tabDirty('myjobs');if(document.getElementById('app-myjobs').classList.contains('active'))loadMyJobs();}; // a post or offer was saved
window.pfListing=function(){_ownCache=null;_mapCover=null;if(_pfMade&&document.getElementById('app-map').classList.contains('active'))pfMap();}; // my Pro listing changed
window.pfFilterTap=function(clear){clear?fsClear():hsToggle();};
// A chat from Activity or Help: a row of get_conversations
window.pfOpen=async function(c){
  await pfReady;if(!me)return;
  return openChat(c.task_id,c.title||'Job',c.other_name||'Neighbour',c.poster_id,c.poster_id===me.id?c.applicant_id:c.poster_id,c.other_rating||'',c.conversation_id);
};
// Signed out: nothing of this account stays on the device or on its way
window.pfStop=async function(){
  try{if(realtimeChannel)sb.removeChannel(realtimeChannel);clearInterval(_unreadPollInterval);}catch(e){}
  me=null;closeAllMemberOverlays();
  await Promise.race([ksWipe(),new Promise(r=>setTimeout(r,1500))]);
};

// ---------- start ----------
(async function pfStart(){
  sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON,{auth:{detectSessionInUrl:false}}); // same storage as Pro's: one login
  const{data:{session}}=await sb.auth.getSession();
  if(!session)return;
  me=session.user;myProfileId=me.id;
  sb.auth.onAuthStateChange((_e,s)=>{if(s&&me)me=s.user;});
  await loadBlockedIds(); // before anything is shown
  loadVerifiedIds();
  ncInit();cpInit(); // contacts, private chats, groups, teams, photos: what's switched on for this member
  if(window.yoodiCheckOnline)yoodiCheckOnline();
  subscribeToMessages();
  loadReadyIds();ysInit(); // ⚡ on pins, the Filter's categories
  loadNotifications();loadViewStats(); // the bell and the shield
  document.body.classList.add('pf-on');
  _pfReadyGo();
  refreshUnreadCount();startUnreadPoller();logActive();
  if(_pfView)_pfGo(_pfView);
})();
