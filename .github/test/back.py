import subprocess,time,re,sys
PK='com.ali.dalailalkhayrat';fails=[];R=[]
def sh(*a):return subprocess.run(['adb','shell',*a],capture_output=True,text=True).stdout
def dump():
    for _ in range(6):
        sh('uiautomator','dump','/sdcard/u.xml');x=sh('cat','/sdcard/u.xml')
        if '<node' in x:return x
        time.sleep(1)
    return ''
def note(ok,n,d=''):
    R.append(('PASS ' if ok else 'FAIL ')+n+('' if ok else ' | '+d))
    if not ok:fails.append(n)
def front():
    for _ in range(4):
        if PK in sh('dumpsys window | grep mCurrentFocus'):return True
        time.sleep(1)
    return False
def nodes(x):return [(t or d,tuple(map(int,b))) for t,d,b in ((re.search(r' text="([^"]*)"',n)[1],re.search(r'content-desc="([^"]*)"',n)[1],re.search(r'bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"',n).groups()) for n in re.findall(r'<node[^>]*>',x))]
def tap(s):
    for t,b in nodes(dump()):
        if s in t and b[2]>b[0] and b[3]>b[1]:sh('input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(2.5);return True
    note(False,'find "'+s+'"',' / '.join(t for t,_ in nodes(dump()) if t)[:300]);return False
def back():sh('input','keyevent','4');time.sleep(2.5)
def page():
    x=dump();T=[t for t,_ in nodes(x)]
    j=' '.join(T);return 'home' if "al-Khayrat" in j and 'الأدعية' in j and 'السابق' not in j else 'other:'+j[:120]
def launch():sh('am','start','-n',PK+'/.MainActivity');time.sleep(8)
def shot(n):subprocess.run(f'adb exec-out screencap -p > {n}.png',shell=True)
time.sleep(110)
launch();print('::notice::'+sh('wm','size').strip())
for _ in range(10):
    if page()=='home':break
    time.sleep(3)
note(page()=='home','app opens on home',page());shot('home')
tap('دعاء النية');p=page();note(p!='home','card opens a page',p);back();note(front() and page()=='home','back in a page goes home',page())
tap('فتح القائمة') if 'فتح القائمة' in dump() else tap('القائمة');o='عن التطبيق' in dump();shot('menu');back();x=dump();note(o and front() and page()=='home','back with menu open on home closes it','opened=%s'%o)
tap('دعاء النية');tap('القائمة');back();x=page();note(front() and x!='home','menu open in a page: 1st back closes the menu, stays in page',x[:60]);back();note(front() and page()=='home','2nd back goes home',page())
bad=0
for k in range(8):
    tap('دعاء النية')
    if k%2:tap('القائمة');back()
    back();bad+=not(front() and page()=='home')
note(not bad,'8 round trips stay in the app','%d bad'%bad)
back();note(front(),'one back on home stays in app');time.sleep(1);back();note(front(),'slow second back stays in app');time.sleep(3)
subprocess.run(['adb','shell','input keyevent 4; sleep 0.4; input keyevent 4']);time.sleep(3);note(not front(),'two quick backs leave the app')
launch();note(front() and page()=='home','app reopens on home',page())
has=lambda t:any(t in a for a,_ in nodes(dump()))
def leave():subprocess.run(['adb','shell','input keyevent 4; sleep 0.4; input keyevent 4']);time.sleep(3)
time.sleep(4);note(has('تتوفر نسخة جديدة'),'update notice shows');tap('لاحقًا');note(not has('تتوفر نسخة جديدة'),'later hides it')
leave();launch();time.sleep(4);note(has('تتوفر نسخة جديدة'),'after later: shows again when reopened')
for t,b in nodes(dump()):
    if t.strip()=='لا تُظهر مرة أخرى':sh('input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));break
time.sleep(2);leave();launch();time.sleep(4);note(front() and not has('تتوفر نسخة جديدة'),'never: stays hidden when reopened')
tap('القائمة');sh('input','swipe','800','1800','800','300','200');sh('input','swipe','800','1800','800','300','200');time.sleep(2);tap('عن التطبيق');time.sleep(3);note(has('تنزيل التحديث'),'about page keeps the update');tap('تنزيل التحديث');time.sleep(4);note(not front(),'download opens outside the app',sh('dumpsys','activity','activities').split('ResumedActivity')[-1][:120])

crash=[l for l in sh('logcat -d -b crash,events,system | grep -E "'+PK+'|am_crash|am_anr|am_kill|lowmemory"').splitlines() if any(k in l for k in('am_crash','am_anr','am_kill','am_proc_died','FATAL','wm_finish','Force','died'))]
print('::warning::LOG %0A'+'%0A'.join(l[:230] for l in crash[-25:]))
print(('::error::' if fails else '::notice::')+'%0A'.join(R));sys.exit(bool(fails))
