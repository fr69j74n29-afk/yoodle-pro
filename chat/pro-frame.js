// Yoodle's chats inside Yoodle Pro (31 Dec 2026). Roman: the chats in Pro mirror the ones in Yoodle.
//
// How it fits in:
//  * /chat/ is Yoodle's own page, styles and js files, unchanged (made by build-chat.mjs). It runs in a frame under Pro's header and
//    above Pro's menu, with the same account and login. This file replaces Yoodle's start-up (js/main.js, showApp()).
//  * Only Messages, Contacts and Teams are shown here. Yoodle's other screens open their Pro counterpart, through parent.proChat.
//  * The frame covers the whole window. Pro shows only the part between its header and menu, and all of it while a chat or card is open.
//  * Left out: Yoodle's push prompts (Pro has no push yet) and the dark theme (Pro has none).
// Runs last, so what's set here replaces the function of the same name in Yoodle's files. Prefix pf.

const PF=window.parent.proChat;
const PF_HERE=['messages','contacts','teams'];

(function(){
  const s=document.createElement('style');
  s.textContent=`
html,body{background:transparent}
body{height:100%;padding-top:var(--pf-top,0px);padding-bottom:var(--pf-bottom,0px);max-width:none}
#view-main{display:flex!important;flex-direction:column;flex:1;min-height:0;width:100%;background:var(--bg)}
/* as wide as Pro's other tabs (560, text 528), and the scrollbar at the edge of the window like there. In line with the logo */
#view-main>.app-view{width:100%}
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
checkAccountGates=async function(){PF.recheck();return false;}; // suspended, terms: Pro has its own screens
loadJobs=async function(){};      // no job map here
loadMyJobs=async function(){PF.changed();};
openIdvFromMap=async function(){closeCards();PF.openIdv();};
openIdvConsent=function(){closeCards();PF.openIdv();};

const _pfNav=nav;
nav=function(view){
  if(PF_HERE.includes(view))return _pfNav(view);
  closeCards();
  if(view==='helper')return void window.open('https://yoodle.ca/','_blank','noopener'); // the helper profile is on yoodle.ca
  PF.go({myjobs:'activity',profile:'profile',post:'plus',postjob:'plus'}[view]||'map');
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
  if(!on)PF.changed(); // a chat was closed: it may have been declined or completed, and Activity shows that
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
// The Messages button was tapped
window.pfShow=function(){
  if(document.querySelector('.app-view.active')?.id!=='app-messages'||!me)_pfNav('messages');
  else if(!tabFresh('messages'))loadMessages(true);
};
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
  _pfNav('messages');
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
  loadReadyIds();
  loadNotifications();loadViewStats(); // the bell and the shield
  _pfReadyGo();
  refreshUnreadCount();startUnreadPoller();logActive();
  loadMessages();
})();
