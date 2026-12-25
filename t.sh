exec > out.txt 2>&1
A=com.ali.dalailalkhayrat
adb install -r a.apk; sleep 60; adb shell settings put global hide_error_dialogs 1; adb shell input keyevent BACK; sleep 2; adb shell settings put system screen_off_timeout 20000
clr(){ for k in 1 2 3 4 5 6; do adb shell dumpsys window | grep -E 'mCurrentFocus' | grep -q 'Not Responding' || return 0; adb shell input tap 288 1358; sleep 2; done; }
dump(){ clr; adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml u.xml >/dev/null 2>&1; }
has(){ dump; python3 - "$1" <<'P'
import re,sys
s=open('u.xml',encoding='utf8').read()
r=[(re.search(r'(?:text|content-desc)="([^"]*%s[^"]*)"'%re.escape(sys.argv[1]),n),re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n)) for n in re.findall(r'<node[^>]*>',s)]
r=[(a.group(1),[int(x) for x in b.groups()]) for a,b in r if a and b]
if not r: print('NO',sys.argv[1],file=sys.stderr);sys.exit(1)
t,b=r[0];print((b[0]+b[2])//2,(b[1]+b[3])//2);print('FOUND',t,b,file=sys.stderr)
P
}
tapit(){ p=$(has "$1") && adb shell input tap $p; }
shot(){ clr; adb exec-out screencap -p > $1.png; }
adb shell am start -n $A/.MainActivity; sleep 15; shot 1; has 'الإصدار v'; has 'تتوفر نسخة'; has 'بلا تثبيت'
p=$(python3 - <<'P'
import re
s=open('u.xml',encoding='utf8').read()
for n in re.findall(r'<node[^>]*>',s):
    if re.search(r'(text|content-desc)="تحديث"',n):
        b=[int(x) for x in re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',n).groups()];print((b[0]+b[2])//2,(b[1]+b[3])//2);break
P
)
[ -z "$p" ] && p="785 1957"; echo "tap update at $p"; clr; adb shell input tap $p; sleep 3; shot 1b; sleep 22; shot 2; dump; grep -o 'v2\.3[0-9]\.[0-9]' u.xml | head -2
adb shell am force-stop $A; adb shell am start -n $A/.MainActivity; sleep 8; dump; echo after restart; grep -o 'text="[^"]*ورد اليوم[^"]*"' u.xml | head; { tapit 'القائمة' || { clr; adb shell input tap 900 2257; }; }; sleep 2; shot 3a; tapit 'الوضع الليلي' || adb shell input tap 1000 1055; sleep 1; shot 3; { tapit 'الصفحة الرئيسية' || adb shell input tap 900 390; }; sleep 3; shot 4
{ tapit 'ورد اليوم' || adb shell input tap 540 720; }; sleep 5; shot 5; echo screen; adb shell dumpsys window | grep mHoldScreenWindow; sleep 30; adb shell dumpsys power | grep mWakefulness=
adb shell input keyevent BACK; sleep 3; echo home; adb shell dumpsys window | grep mHoldScreenWindow
