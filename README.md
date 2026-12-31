# دلائل الخيرات (Android)

تطبيق لقراءة دلائل الخيرات، يعمل بلا إنترنت.

## التنزيل على الجوال
1. نزّل آخر نسخة: **[dalail-al-khayrat.apk](https://github.com/alseyin98/dalail-al-khayrat/releases/latest/download/dalail-al-khayrat.apk)**
2. افتح الملف، واسمح بالتثبيت من هذا المصدر إذا طلب الجوال ذلك.

## For development
- `www/` is the whole app. `native/res/` holds the app icon.
- Every push to `main` builds an APK (see **Actions**) and attaches it to a **Release** named after the version in `package.json`.
- New version: change the files in `www/`, run `node tools/set-version.mjs <x.y.z>` (sets the version and the date everywhere), push.
- Quick updates: each release also has `web.zip` (the `www/` folder). The app downloads it when the reader taps the update button, checks its SHA-256 from the GitHub API, and switches to it without a reinstall ([@capgo/capacitor-updater](https://github.com/Cap-go/capacitor-updater), no outside server). If the new pages do not start, the app returns to the previous ones.
- `minNative` in `package.json` is the oldest installed APK that can take the quick update. Raise it to the new version whenever something outside `www/` changes (plugins, Capacitor, icon, permissions, `capacitor.config.json`); older apps then get the APK instead.
- `native/release/AndroidManifest.xml` removes permissions that the update plugin brings along and the app does not use.
- Fixed signing key: repository secret `SIGNING_KEYSTORE` (base64 of a keystore, alias `androiddebugkey`, password `android`). Without it, each build has a new key and the old app must be uninstalled first. Never commit the key.

## Credits
- Text: *Dala'il al-Khayrat* by Imam Muhammad ibn Sulayman al-Jazuli (d. 870 AH). Parts 1 to 8 were compared with other editions, including the [OpenITI](https://github.com/OpenITI/0875AH) copy and al-Sharnubi's commentary. Some passages were added by the app's author.
- Font: Amiri, SIL Open Font License 1.1 (`www/fonts/OFL-Amiri.txt`). The colour font inside `names-of-allah.html` and `names-of-the-prophet.html` is a modified subset of Amiri under the same licence.
