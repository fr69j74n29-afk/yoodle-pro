(function(){
const T=window.top,ME='11111111-1111-4111-8111-111111111111',u=n=>`${String(n).repeat(8).slice(0,8)}-0000-4000-8000-${String(n).padStart(12,'0')}`;
const ago=m=>new Date(Date.now()-m*60000).toISOString();
if(!T.__db){
 const P=(id,name)=>({id,name,rating:4.8,terms_accepted_at:ago(9999),visible_on_map:false});
 const A=u(2),B=u(3),C=u(4),TEAM=u(5);
 const D=T.__db={me:ME,calls:[],subs:[],signed:true,
 profiles:[P(ME,'Test Plumber'),P(A,'Priya Homeowner'),P(B,'Sam Contact'),P(C,'Dana Builder'),P(TEAM,'Yoodle team'),P(u(81),'Ann Roofer')],
 pro_profiles:[{profile_id:ME,trades:['plumber'],business_name:'Test Plumbing',service_radius_km:25,status:'approved',visible:true,expires_at:ago(-99999),lat:43.65,lng:-79.38,address:'1 Test St, Toronto, ON, M5V 1A1',bio:'x',pro_terms_version:'pro-2026-10'}],
 pro_credentials:[{profile_id:ME}],pro_trades:[{key:'plumber',label:'Plumber',emoji:'🚰',licence_required:true,featured:true,active:true}],
 tasks:[{id:u(21),type:'help_offer',status:'claimed',poster_id:A,doer_id:ME,title:'Help request to Test Plumber'},{id:u(91),type:'job',status:'open',poster_id:C,title:'Shovel my driveway',price:40,category:'yard',expires_at:ago(-9999),created_at:ago(60),description:'Please'},{id:u(92),type:'job',status:'open',poster_id:ME,title:'Need a labourer',price:150,category:'General Labour',hire_kind:'day_help',expires_at:ago(-9999),created_at:ago(30),description:'📅 Sat\n\nHeavy lifting',address:'1 Test St, Toronto, ON',lat:43.65,lng:-79.38},{id:u(22),type:'job',status:'completed',poster_id:C,doer_id:ME,title:'Fix sink'}],
 conversations:[{id:u(31),task_id:u(21),poster_id:A,applicant_id:ME,status:'active'},{id:u(32),task_id:u(22),poster_id:C,applicant_id:ME,status:'active'}],
 messages:[],message_reactions:[],chat_message_reactions:[],
 chats:[{id:u(41),kind:'direct'}],chat_members:[{chat_id:u(41),profile_id:ME},{chat_id:u(41),profile_id:B}],chat_messages:[{id:u(61),chat_id:u(41),sender_id:B,kind:'text',body:'Are you free Saturday?',created_at:ago(300)}],
 notifications:[],blocks:[],applications:[],identity_verifications:[],helper_categories:[],saved_items:[],subcontract_offers:[{id:u(95),profile_id:ME,kind:'crew',crew_size:3,trade:'plumber',available_from:'2026-01-01',available_to:'2099-01-01',day_rate:900,rate_basis:'crew',pay_terms:'net7',status:'open',updated_at:ago(5),created_at:ago(5)}],chat_photos:[]};
 for(let i=0;i<30;i++)D.messages.push({id:u(100+i),conversation_id:u(31),task_id:u(21),sender_id:i%2?ME:A,receiver_id:i%2?A:ME,body:i==29?'I can come by at 5.':i==28?'The kitchen tap is leaking, can you come today?':'Message number '+(i+1),created_at:ago(200-i*5),reply_to:i==29?u(128):null});
 D.messages.push({id:u(150),conversation_id:u(32),task_id:u(22),sender_id:C,receiver_id:ME,body:'Thanks!',created_at:ago(2000)});
}
const D=T.__db;
function conv(){return D.conversations.filter(c=>c.status==='active').map(c=>{const t=D.tasks.find(t=>t.id===c.task_id),o=c.poster_id===ME?c.applicant_id:c.poster_id,ms=D.messages.filter(m=>m.conversation_id===c.id),l=ms[ms.length-1];
 return{conversation_id:c.id,task_id:c.task_id,poster_id:c.poster_id,applicant_id:c.applicant_id,other_id:o,other_name:D.profiles.find(p=>p.id===o).name,other_rating:4.8,title:t.title,category:'other',task_status:t.status,task_type:t.type,last_msg_body:l?.body,last_msg_sender_id:l?.sender_id,last_msg_created_at:l?.created_at,has_unread:!!c.unread,app_status:t.status==='claimed'?'assigned':null};}).filter(c=>D.tasks.find(t=>t.id===c.task_id).status!=='cancelled');}
D.fire=D.fire||function(m){D.messages.push(m);const c=D.conversations.find(c=>c.id===m.conversation_id);c.unread=true;D.subs.forEach(s=>s.table==='messages'&&s.cb({new:m}));};
const RPC={get_conversations:conv,am_i_suspended:()=>!!D.suspended,my_blocked_ids:()=>[],mark_conversation_read:a=>{const c=D.conversations.find(c=>c.id===a.p_conversation_id);if(c)c.unread=false;return null;},
 my_switches:()=>({new_chats:true,chat_photos:true,teams:true,saved:[]}),
 my_chats:()=>[{chat_id:D.chats[0].id,kind:'direct',other_id:D.profiles[2].id,name:'Sam Contact',last_body:D.chat_messages.slice(-1)[0].body,last_at:D.chat_messages.slice(-1)[0].created_at,last_sender_id:D.chat_messages.slice(-1)[0].sender_id,last_kind:'text',has_unread:false,members:2,can_message:true}],
 my_contacts:()=>[{id:u(71),other_id:D.profiles[2].id,name:'Sam Contact',other_name:'Sam Contact',state:'contact',since:ago(5000),can_message:true,chat_id:D.chats[0].id}],my_group_invites:()=>[],my_teams:()=>[],teams_of:()=>[],chat_plans_in:()=>[],group_jobs_in:()=>[],chat_mark_read:()=>null,
 chat_send:a=>{const id='c'+D.chat_messages.length;D.chat_messages.push({id,chat_id:a.p_chat,sender_id:ME,kind:'text',body:a.p_body,created_at:new Date().toISOString()});return id;},get_verified_ids:()=>[],my_suspended_contacts:()=>[],my_view_stats:()=>({helper:null,shield:0}),yoodi_online:()=>true,get_my_pro_partner:()=>null,get_pros_near:()=>[{profile_id:u(81),name:'Ann Roofer',business_name:'Ann Roofing',trades:['plumber'],lat:43.66,lng:-79.40,status:'approved',always_on_map:false,licence_verified_at:ago(9)},{profile_id:u(82),name:'Paid Pro',business_name:'Paid Co',trades:['plumber'],lat:43.64,lng:-79.36,status:'approved',always_on_map:true},...(D.pending?[]:[{profile_id:ME,name:'Test Plumber',business_name:'Test Plumbing',trades:['plumber'],lat:43.65,lng:-79.38,status:'approved'}])],
 create_conversation:()=>'00000000-0000-4000-8000-0000000000cc',
 admin_preview_pro_dashboard:a=>window.__pv===undefined?null:{...window.__pv,id:a.p_pro},
 get_my_pro_social:()=>window.__social===undefined?{ready:false,paid:false,posts:[]}:window.__social,
 get_my_pro_dashboard:()=>window.__dash===undefined?({web:5,web_from:[{k:'Facebook',n:3},{k:'Google',n:1},{k:'direct',n:1}],app:4,app_prev:1,pros:10,avg:9.7,free_pros:8,free_avg:2.6,web_free_avg:2.7,plan_avg:74,web_plan_avg:26,requests:1,saved:2}):window.__dash,
 get_pro_opportunity_glow:()=>({cells:[{lat:43.67,lng:-79.4,w:12},{lat:43.72,lng:-79.5,w:4}],members:250}),
 get_public_pros:()=>({profile_id:u(81),name:'Ann Roofer',business_name:'Ann Roofing',trades:['plumber'],lat:43.66,lng:-79.40,status:'approved',visible:true,expires_at:ago(-99999),bio:'Roofs'}),
 get_helpers_near:()=>[{id:D.profiles[2].id,name:'Sam Contact',last_lat:43.655,last_lng:-79.37,show_on_map:true,helper_categories:['Cleaning'],helper_rate:20,helper_rate_type:'hourly',distance_km:1}],
 get_open_jobs_near:()=>[{id:u(91),poster_id:D.profiles[3].id,title:'Shovel my driveway',price:40,category:'yard',lat:43.645,lng:-79.39,address:'Queen St W, Toronto, ON',status:'open',show_on_map:true,created_at:ago(60),expires_at:ago(-9999),distance_km:1,profiles:{id:D.profiles[3].id,name:'Dana Builder',rating:5}}],
 get_business_listings:()=>[],task_location:()=>[],task_public_location:()=>[],cancel_my_subcontract_offer:a=>{D.subcontract_offers.find(o=>o.id===a.p_id).status='cancelled';return null;},
 ...(T.__rpc||{})};
function Q(table){let rows=null,f=[],op='select',body,one=null,lim=1e9,ord=null,sel='';const q={
 select(c){sel=c||'';return q},insert(b){op='insert';body=b;return q},update(b){op='update';body=b;return q},upsert(b){op='insert';body=b;return q},delete(){op='delete';return q},
 eq(k,v){if(k.includes('.'))return q;f.push(r=>r[k]===v);return q},neq(k,v){f.push(r=>r[k]!==v);return q},in(k,v){f.push(r=>v.includes(r[k]));return q},is(k,v){f.push(r=>(r[k]??null)===v);return q},
 gt(k,v){f.push(r=>r[k]>v);return q},gte(k,v){f.push(r=>r[k]>=v);return q},lt(k,v){f.push(r=>r[k]<v);return q},lte(k,v){f.push(r=>r[k]<=v);return q},
 or(){return q},not(){return q},ilike(){return q},match(){return q},contains(){return q},filter(){return q},abortSignal(){return q},range(){return q},
 order(k,o){ord=ord||[k,o?.ascending!==false];return q},limit(n){lim=n;return q},single(){one=1;return q},maybeSingle(){one=1;return q},
 then(a,b){return new Promise(r=>setTimeout(()=>{D.calls.push(op+' '+table);let t=D[table]=D[table]||[],res;
  if(op==='insert'){if(D.fail){r({data:null,error:{code:'',message:'Failed to fetch'}});return;}const nw=(Array.isArray(body)?body:[body]).map(b=>({id:'id'+Math.random(),created_at:new Date().toISOString(),profile_id:ME,...b}));nw.forEach(b=>t.push(b));res=sel?nw:[];}
  else{res=t.filter(x=>f.every(g=>g(x)));if(op==='update')res.forEach(x=>Object.assign(x,body));if(op==='delete')D[table]=t.filter(x=>!res.includes(x));}
  if(ord)res=[...res].sort((x,y)=>(x[ord[0]]<y[ord[0]]?-1:1)*(ord[1]?1:-1));res=res.slice(0,lim).map(x=>({...x}));if(table==='saved_items'&&op==='select')res=res.map(x=>({...x,job:D.tasks.find(t=>t.id===x.task_id)||null,helper:D.profiles.find(p=>p.id===x.helper_id)||null}));r({data:one?res[0]||null:res,error:null,count:res.length});},15)).then(a,b)}};return q;}
window.supabase={createClient(){const cbs=[];return{from:Q,rpc(n,a){const p=new Promise(r=>setTimeout(()=>{D.calls.push('rpc '+n);r(n in RPC?{data:RPC[n](a||{}),error:null}:(D.miss=D.miss||new Set(),D.miss.add(n),{data:null,error:null}));},15));p.abortSignal=p.select=p.order=p.limit=()=>p;p.maybeSingle=p.single=()=>p;return p;},
 channel(name){const c={state:'joined',on(k,o,cb){D.subs.push({table:o.table,cb,name});return c},subscribe(cb){setTimeout(()=>cb&&cb('SUBSCRIBED'),5);return c},send(){},unsubscribe(){}};return c},removeChannel(){},removeAllChannels(){},
 storage:{from:()=>({upload:async()=>({data:{},error:null}),createSignedUrl:async()=>({data:null,error:null}),download:async()=>({data:null,error:{}})})},
 functions:{invoke:async()=>({data:null,error:null})},realtime:{setAuth(){}},
 auth:{getSession:async()=>({data:{session:D.signed?{user:{id:ME,email:'t@t.ca',user_metadata:{}},access_token:'x'}:null}}),getUser:async()=>({data:{user:{id:ME}}}),
  onAuthStateChange(cb){cbs.push(cb);if(D.signed)setTimeout(()=>cb('INITIAL_SESSION',{user:{id:ME,email:'t@t.ca',user_metadata:{}}}),5);return{data:{subscription:{unsubscribe(){}}}}},signOut:async()=>{D.signed=false;cbs.forEach(c=>c('SIGNED_OUT',null));return{error:null}}}}}};
})();
