import subprocess,time,re,sys
PK='com.ali.dalailalkhayrat';fails=[]
def sh(*a):return subprocess.run(['adb','shell',*a],capture_output=True,text=True).stdout
def dump():
    for _ in range(6):
        sh('uiautomator','dump','/sdcard/u.xml');x=sh('cat','/sdcard/u.xml')
        if '<node' in x:return x
        time.sleep(1)
    return ''
def note(ok,n,d=''):
    print(('::notice::' if ok else '::error::')+('PASS ' if ok else 'FAIL ')+n+(' | '+d if d else ''),flush=True)
    if not ok:fails.append(n)
def front():return PK in sh('dumpsys','activity','activities').split('ResumedActivity')[-1][:300] if 'ResumedActivity' in sh('dumpsys','activity','activities') else False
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
launch()
for _ in range(10):
    if page()=='home':break
    time.sleep(3)
note(page()=='home','app opens on home',page());shot('home')
tap('دعاء النية');p=page();note(p!='home','card opens a page',p);back();note(front() and page()=='home','back in a page goes home',page())
tap('فتح القائمة') if 'فتح القائمة' in dump() else tap('القائمة');o='عن التطبيق' in dump();shot('menu');back();x=dump();note(o and front() and page()=='home','back with menu open on home closes it','opened=%s'%o)
tap('دعاء النية');tap('القائمة');back();note(front() and page()=='home','back with menu open in a page goes home',page())
back();note(front(),'one back on home stays in app');time.sleep(1);back();note(front(),'slow second back stays in app');time.sleep(3)
subprocess.run(['adb','shell','input keyevent 4; sleep 0.4; input keyevent 4']);time.sleep(3);note(not front(),'two quick backs leave the app')
launch();note(front() and page()=='home','app reopens on home',page())
sys.exit(bool(fails))
