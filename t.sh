exec > out.txt 2>&1
adb install -r a.apk; sleep 40; adb shell settings put system screen_off_timeout 20000
adb logcat -c; adb shell am start -n com.ali.dalailalkhayrat/.MainActivity; sleep 12
st(){ echo "== $1"; adb shell dumpsys window | grep -iE 'KEEP_SCREEN_ON|mHoldScreenWindow' | head -5; adb shell dumpsys power | grep -E 'mWakefulness=|SCREEN_BRIGHT|WindowManager' | head; }
st base
for s in 1 2 3 4; do adb shell input tap 500 900; sleep 5; st "step $s after 5s"; sleep 28; st "step $s after 33s"; adb shell input keyevent KEYCODE_WAKEUP; adb shell wm dismiss-keyguard; sleep 2; done
adb logcat -d | grep -E 'WK |Exception' | head -40
