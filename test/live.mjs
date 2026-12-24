import {execSync} from 'node:child_process';import fs from 'node:fs';
const sh=c=>execSync(c,{encoding:'utf8',maxBuffer:1e8}).trim(),zz=ms=>new Promise(r=>setTimeout(r,ms)),ID='com.ali.dalailalkhayrat';
fs.mkdirSync('shots',{recursive:true});
let gms=0;
async function ev(x){
  let pid=sh(`adb shell pidof ${ID} || true`);
  // A fresh emulator updates Google services and takes open apps down with them. Only that cause is forgiven.
  if(!pid){const n=+sh(`adb logcat -d | grep -c 'Killing.*${ID}.*in dying proc com.google.android.gms' || true`);if(n>gms){gms=n;console.log('NOTE Google services restarted and closed the app, opening it again');start();await zz(6000);pid=sh(`adb shell pidof ${ID} || true`)}}
  if(!pid)throw Error('not running');
  sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${pid}`);
  const l=await (await fetch('http://127.0.0.1:9333/json')).json(),t=l.find(p=>p.type==='page');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  try{return await new Promise((r,j)=>{const k=setTimeout(()=>j(Error('timeout')),8000);ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id===1){clearTimeout(k);d.result?.exceptionDetails?j(Error(JSON.stringify(d.result.exceptionDetails).slice(0,400))):r(d.result?.result?.value)}};
    ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:x,awaitPromise:true,returnByValue:true}}))})}finally{ws.close()}}
async function until(x,want,s=60){let v;for(let i=0;i<s;i++){try{v=await ev(x);if(want===undefined?v:v===want)return v}catch(e){v=e.message}await zz(1000)}throw Error(`waited for ${x} = ${want}, got ${v}`)}
const shot=n=>execSync(`adb exec-out screencap -p > shots/${n}.png`),stop=()=>sh(`adb shell am force-stop ${ID}`),start=()=>sh(`adb shell am start -n ${ID}/.MainActivity`);
const V='window.dkU&&dkU.V',vis="!document.getElementById('upd').hidden",txt="document.querySelector('#upd .k').textContent",B="document.querySelector('#upd a')";
const ok=m=>console.log('PASS',m);const go=p=>ev(`location.href='${p}';1`).catch(()=>{});
const next=t=>ev(`localStorage.tt='${t}';localStorage.dk_upd_at='0';localStorage.dk_upd_never='';sessionStorage.removeItem('dk_later');location.href='index.html';1`).catch(()=>{});
try{
sh('adb logcat -c');sh('adb install -r old.apk');await zz(60000);start();
await until(V,'2.33.0');await until(vis,true);await ev("localStorage.marker='kept';1");
if(!/بلا تثبيت/.test(await ev(txt)))throw Error('not offered as quick: '+await ev(txt));await zz(1500);shot('1-notice');ok('quick update offered');
// damaged download is refused
await ev("var o=localStorage.dk_upd_live;localStorage.oldlive=o;localStorage.dk_upd_live=o.replace(/\"sum\":\"....../,'\"sum\":\"000000');1");
await ev(B+'.click();1');await until(B+".textContent==='حاول مرة أخرى'",true);shot('2-refused');if(await ev(V)!=='2.33.0')throw Error('version changed');ok('wrong checksum refused');
await ev("localStorage.dk_upd_live=localStorage.oldlive;1");
await ev(B+'.click();1');await until(V,'2.33.8');if(await ev('localStorage.marker')!=='kept')throw Error('data lost');ok('updated in place, data kept');
await zz(20000);if(await ev(V)!=='2.33.8')throw Error('rolled back wrongly');stop();start();await until(V,'2.33.8');await zz(18000);if(await ev(V)!=='2.33.8')throw Error('lost');ok('stays after restart');
await go('part-3.html');await until("location.pathname",'/part-3.html');if(await ev(V)!=='2.33.8')throw Error('part page old');ok('inner pages updated');
await go('about.html');await until("!!document.querySelector('.cp')&&!document.querySelector('.cp').hidden",true);await zz(1000);shot('3-about');
await ev("document.querySelector('.cp button').click();1");await until(V,'2.33.0');await zz(3000);if(await ev(vis))throw Error('nags after going back');ok('manual return to previous version');
await go('about.html');await until("document.querySelector('#chk .cb a').textContent",'تحديث الآن');shot('4-about-again');await ev("document.querySelector('#chk .cb a').click();1");await until(V,'2.33.8');ok('update from the about page');
await zz(3000);await ev("localStorage.noapi='1';1");await next('2.33.9');await until(vis,true);await ev(B+'.click();1');await until(V,'2.33.9');console.log('broken version is showing, waiting for rollback');await until(V,'2.33.8',60);
await until(vis,true);if(!/لم يعمل التحديث/.test(await ev(txt)))throw Error('no failure note: '+await ev(txt));await zz(1000);shot('5-rolled-back');if(await ev('localStorage.marker')!=='kept')throw Error('data lost');ok('second source works when the API is refused');ok('broken update rolled back by itself');
await next('2.33.10');await until("!document.getElementById('upd').hidden&&/كاملًا/.test("+txt+")",true);await zz(1000);shot('6-needs-apk');ok('older app is offered the APK');
sh('adb shell svc wifi disable');sh('adb shell svc data disable');stop();start();await until(V,'2.33.8');await zz(17000);if(await ev(V)!=='2.33.8')throw Error('offline problem');ok('works offline after a quick update');sh('adb shell svc wifi enable');sh('adb shell svc data enable');
stop();sh('adb install -r new.apk');start();await until(V,'2.33.11');if(await ev('localStorage.marker')!=='kept')throw Error('data lost');if(await ev("dkU.prev()"))throw Error('stale previous');ok('new APK replaces the quick update, data kept');
console.log('ALL PASSED')}
catch(e){console.log('FAIL',e.message);try{console.log(await ev("dkU.check(true).then(x=>'latest '+x,e=>'check failed '+e).then(r=>r+' | '+dkU.V+' '+location.pathname+' '+JSON.stringify(localStorage)).then(r=>fetch('https://api.github.com/rate_limit').then(q=>q.text()).then(q=>r+q.slice(0,200)))"))}catch(x){console.log(x.message)}try{shot('fail')}catch{};process.exitCode=1}
finally{fs.writeFileSync('shots/logcat.txt',sh('adb logcat -d'));console.log(sh(`grep -iE "plugin.capgo.app|capgo.app" shots/logcat.txt | head -5 || true`)||'no contact with capgo.app in the log')}
