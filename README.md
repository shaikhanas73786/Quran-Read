# Quran Read

Group Quran reading tracker — **10 log, 30 paare, har 12 din naya cycle.**
Yeh app website (PWA) ke roop me bhi chalta hai aur Android APK ke roop me bhi install hota hai.

---

## Family ke liye (kaise install aur use karein)

### Android Phone par
1. APK download link kholein:
   `https://github.com/<owner>/<repo>/releases/latest/download/sadqa-jaariya.apk`
2. File download hone ke baad us par tap karein.
3. Agar phone pooche, to **"Install unknown apps"** (Unknown sources) allow karein.
4. App install karke open karein.
5. Pehli baar **"Apna naam chuniye"** par tap karke apna naam select karein. Is device par aapka naam yaad rahega (koi login, password ya OTP nahi hai).
6. Agar naam badalna ho, to upar **"Naam badlein"** ya Menu me ja kar badal sakte hain.

### iPhone (iOS) par
1. Web link ko **Safari** me kholein: `https://<your-firebase-project>.web.app`
2. Neeche **Share** button (arrow wala icon) par tap karein.
3. **"Add to Home Screen"** select karein aur **Add** dabayein.
4. Ab Home Screen par app icon aa jayega. Open karke apna naam chuniye.

### Progress kaise likhein?
- **"Mera paara"** tab me aapke is cycle ke paare dikhenge.
- Kisi bhi paare par tap karein.
- Agar us paare ka ruku total pehle se set nahi hai, to Mushaf me **ع** ke nishan gin kar number bharein (1–60). Ek baar save hone ke baad sab logon ko wahi total dikhega. (Aap **Skip** karke quick buttons bhi use kar sakte hain.)
- Ruku number type karein ya **− / +** dabayein (press & hold karne se tezi se badhta hai), ya quick buttons (**Shuru nahi, Paau, Aadha, Paun, Complete ✔**) dabayein.
- Progress sab ke phones par **turant live update** hota hai.

---

## Defaults & Notes
- App ka naam **`APP_NAME`** sirf ek jagah rakha gaya hai: [`src/config/constants.ts`](src/config/constants.ts) (default: `Quran Read`). Isi constant se Vite PWA manifest, Capacitor `appName`, Header aur document title update hote hain.
- Package ID `com.sadqajaariya.app` aur APK file ka naam `sadqa-jaariya.apk` rakha gaya hai (taake prompt ke Section 11 aur 12 se match rahe).
- Agar `.env` me Firebase keys abhi fill nahi ki gayi hain, to app automatically **Local Demo Mode** me chalta hai (`localStorage` + `BroadcastChannel` multi-tab sync) aur Menu me **"Test 3 din baaki" / "Test Cycle 2"** shortcuts deta hai testing ke liye. Jaise hi Firebase `.env` set hoga, app automatically live Firestore se connect ho jayega.

---

## Developer / Owner Setup (Manual Steps)

### 1. Local Development & Testing
```bash
npm install
npm test                  # Cycle rotation, ruku math, IST date tests
npm run generate:icons    # PWA + Android launcher icons regenerate
npm run dev               # Local dev server
npm run build             # Type-check + production build (dist/)
```

### 2. Firebase Project Setup (Firestore + Hosting)
1. [Firebase Console](https://console.firebase.google.com/) me naya project banayein.
2. **Firestore Database** enable karein (location: `asia-south1` / Mumbai recommend hai).
3. Project Settings → Your apps → **Web app** add karein aur config values copy karein.
4. `.env.example` ko `.env` me copy karke `VITE_FIREBASE_*` values bharein:
   ```bash
   cp .env.example .env
   ```
5. Firestore security rules aur hosting deploy karein:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init   # Existing project select karein (firestore.rules & firebase.json already ready hain)
   npm run build
   firebase deploy --only firestore:rules,hosting
   ```
6. *(Optional)* Dedication line dikhane ke liye Firestore me document `config/app` banayein with field:
   - `dedicationText` (string) — e.g. `"Marhoom Dada Jaan ke liye"`. Empty rakhenge to Hero me yeh line chhup jayegi.
7. *(Optional)* `people/{personId}` collection seed karne ke liye client fallback already built-in hai (`src/config/app.ts`), lekin aap Firestore me bhi `people/*` documents mirror kar sakte hain (`name`, `order`, `paaraCount`, `basePara`).
8. `config/cycle` document app pehli baar khulne par automatically transaction ke andar aaj ki IST date (`YYYY-MM-DD`) se create ho jata hai.

### 3. Android Release Keystore & GitHub Actions APK Build
Is machine par Java/Android SDK installed nahi the, isliye poora Capacitor Android project, Gradle env-based signing config, aur GitHub Actions workflow ready karke rakha hai.

**Step A: Keystore ek baar generate karein (JDK chahiye):**
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore release.keystore \
  -alias sadqajaariya \
  -keyalg RSA -keysize 2048 -validity 10000
```
> **Important:** `release.keystore` aur uske passwords mehfooz rakhein — future APK updates usi key se sign hone zaroori hain.

**Step B: Keystore ko base64 me convert karein:**
- Windows PowerShell:
  ```powershell
  [Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore")) | Set-Clipboard
  ```
- macOS / Linux:
  ```bash
  base64 -w 0 release.keystore
  ```

**Step C: GitHub Repo banayein aur Secrets add karein:**
1. Public GitHub repository banayein aur code push karein (`main` branch par):
   ```bash
   git init
   git add .
   git commit -m "Initial Quran Read app"
   git branch -M main
   git remote add origin https://github.com/<owner>/<repo>.git
   git push -u origin main
   ```
2. GitHub Repo → **Settings → Secrets and variables → Actions → New repository secret** me yeh secrets add karein:
   - `ANDROID_KEYSTORE_BASE64` — base64 string of `release.keystore`
   - `ANDROID_KEYSTORE_PASSWORD` — keystore password
   - `ANDROID_KEY_ALIAS` — alias name (e.g. `sadqajaariya`)
   - `ANDROID_KEY_PASSWORD` — key password
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - *(Optional)* `VITE_DEDICATION_TEXT`
3. Har push to `main` par GitHub Actions (`.github/workflows/android-release.yml`) automatically signed `sadqa-jaariya.apk` banayega aur latest GitHub Release me publish karega:
   `https://github.com/<owner>/<repo>/releases/latest/download/sadqa-jaariya.apk`

### 4. Local APK Build (Optional Alternative)
```bash
npm run cap:sync
npx cap open android
```
Android Studio me `Build → Generate Signed App Bundle / APK` se APK bana sakte hain.

---

## Rotation Formula Reference
- Cycle length: **12 din** (IST / `Asia/Kolkata`)
- Rotation step: **7**
- Formula: Cycle `c` me paara `p` us shakhs ko milta hai jiska base paara `q` hai:
  `q = ((p - 1 - 7 × (c - 1)) mod 30) + 1` (true positive modulo)
- Red warning threshold: **`RED_WARNING_DAYS = 3`** (jab `daysLeft <= 3` aur progress `< 100%`)
