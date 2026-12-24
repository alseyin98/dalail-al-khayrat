# دلائل الخيرات (Android)

تطبيق لقراءة دلائل الخيرات، يعمل بلا إنترنت.

## التنزيل على الجوال
1. نزّل آخر نسخة: **[dalail-al-khayrat.apk](https://github.com/alseyin98/dalail-al-khayrat/releases/latest/download/dalail-al-khayrat.apk)**
2. افتح الملف، واسمح بالتثبيت من هذا المصدر إذا طلب الجوال ذلك.

## For development
- `www/` is the whole app. `native/res/` holds the app icon.
- Every push to `main` builds an APK (see **Actions**) and attaches it to a **Release** named after the version in `package.json`.
- New version: replace the files in `www/`, change `"version"` in `package.json`, push.
- Fixed signing key: repository secret `SIGNING_KEYSTORE` (base64 of a keystore, alias `androiddebugkey`, password `android`). Without it, each build has a new key and the old app must be uninstalled first. Never commit the key.

## Credits
- Arabic text: [dalailalkhayrat.com](https://www.dalailalkhayrat.com), with passages added by the app's author.
- Font: Amiri, SIL Open Font License 1.1 (`www/fonts/OFL-Amiri.txt`). The colour font inside `names-of-allah.html` and `names-of-the-prophet.html` is a modified subset of Amiri under the same licence.
