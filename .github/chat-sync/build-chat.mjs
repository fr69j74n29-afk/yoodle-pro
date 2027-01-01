// Builds pro.yoodle.ca/chat/ from Yoodle's own files, so the chats in Yoodle Pro stay the same as in Yoodle.
// Runs by itself every hour: .github/workflows/chat-sync.yml. See README.md next to this file.
// Usage: node build-chat.mjs <yoodle-web folder, branch main> <yoodle-pro folder> <version, e.g. 091611a>
// Yoodle's js files are copied as they are. The only changes are the ones in PATCHES, and each must match exactly once.
// Pro's own part is chat/pro-frame.js, the one file in chat/ to edit by hand: start-up, and what Pro does instead of Yoodle's other screens.
import fs from 'node:fs';import path from 'node:path';
const [web,pro,ver]=process.argv.slice(2),out=path.join(pro,'chat'),frame=fs.readFileSync(path.join(out,'pro-frame.js'));
if(!ver)throw new Error('Usage: node build-chat.mjs <yoodle-web> <yoodle-pro> <version>');
const read=f=>fs.readFileSync(path.join(web,f),'utf8').replace(/\r\n/g,'\n');
const src=read('index.html');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<0||src.indexOf(a,i+1)>=0)throw new Error('index.html changed, look at: '+a);return src.slice(i,j);};

// Not used in Yoodle Pro: the phone apps, push, the landing page, visitor and device tracking, and Yoodle's own start-up
const SKIP=new Set(['native-app','native-push','landing-visits','device-signals','member-device','guest-map','main','analytics-landing']);
const PATCHES={'core-config.js':[["const IS_STAGING=location.pathname.startsWith('/staging/');","const IS_STAGING=false;"]], // Pro shows its own staging tag; invite links always open yoodle.ca
  'job-detail.js':[["${IS_NATIVE?'https://yoodle.ca':window.location.origin}/job.html","https://yoodle.ca/job.html"]]};

fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'js'),{recursive:true});
const list=[...src.matchAll(/<script src="js\/([\w-]+)\.js\?v=[^"]*"( defer)?><\/script>/g)].filter(m=>!SKIP.has(m[1]));
const files=[...list.filter(m=>!m[2]),...list.filter(m=>m[2])].map(m=>m[1]); // the deferred ones run last, as on yoodle.ca
for(const n of files){
  let s=read(`js/${n}.js`);
  for(const[a,b]of PATCHES[n+'.js']||[]){if(s.split(a).length!==2)throw new Error(`${n}.js changed, look at: ${a}`);s=s.replace(a,()=>b);}
  fs.writeFileSync(path.join(out,'js',n+'.js'),s);
}
fs.writeFileSync(path.join(out,'pro-frame.js'),frame);
for(const f of['yoodi.png','icon-192.png'])fs.copyFileSync(path.join(web,f),path.join(out,f));

const css=cut('<style>\n:root{','</style>'),body=cut('<!-- MAIN APP -->','<!-- App code (25 Nov 2026)');
const supa=src.match(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[\d.]+/)[0];
fs.writeFileSync(path.join(out,'index.html'),`<!DOCTYPE html>
<!-- Made by build-chat.mjs from yoodle-web ${ver}. Don't edit: change Yoodle, or pro-frame.js, and build again. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>Yoodle Pros</title>
<script>if(window.parent===window)location.replace('../');</script>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<script src="${supa}"></script>
${css}</style>
</head>
<body>
${body}
${files.map(n=>`<script src="js/${n}.js?v=${ver}"></script>`).join('\n')}
<script src="pro-frame.js?v=${ver}"></script>
</body>
</html>
`);
const pi=path.join(pro,'index.html'),ps=fs.readFileSync(pi,'utf8'),pn=ps.replace(/'chat\/\?v=[^']*'/,`'chat/?v=${ver}'`);
if(!pn.includes(`chat/?v=${ver}`))throw new Error('Pro index.html: no chat/?v= to update');
fs.writeFileSync(pi,pn);
console.log(`chat/ built from ${ver}: ${files.length} js files`);
