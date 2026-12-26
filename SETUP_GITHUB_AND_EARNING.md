# StreamBox v6.3.1 — GitHub Updates & Earning Guide

Only **2 APKs** are built from `v6.3.0+`:
- `StreamBox_Mobile_Edition.apk` (`StreamBox_v6.3.1_Mobile_Edition.apk`)
- `StreamBox_TV_Edition.apk` (`StreamBox_v6.3.1_TV_Edition.apk`)

*(No CinemaPrime duplicates are generated.)*

---

## 1. Live GitHub Repository & URLs (Already Connected)
- **Repository (Public):** https://github.com/TechTheoryLab/streambox-config
- **Latest Release (`v6.3.1`):** https://github.com/TechTheoryLab/streambox-config/releases/tag/v6.3.1
- **Ads Config (built into `AdManager.java`):**
  `https://raw.githubusercontent.com/TechTheoryLab/streambox-config/main/ad_config.json`
- **Update Config (built into `UpdateManager.java`):**
  `https://raw.githubusercontent.com/TechTheoryLab/streambox-config/main/update_config.json`

> **Keep this repository Public:** Users' StreamBox Mobile & TV apps fetch `ad_config.json`, `update_config.json`, and release APKs without signing in. Never upload `*.keystore`, `*.jks`, `.env`, or tokens to this repository.

---

## 2. How to Push Future Updates (e.g., `v6.3.2` / `versionCode 60006`)
1. Bump `versionCode` (e.g. `60005` → `60006`) and `versionName` (`"6.3.1"` → `"6.3.2"`) in `android_app/app/build.gradle`.
2. Build **only** the 2 StreamBox APKs:
   ```powershell
   cd X:\project\MOVIEBOX\android_app
   .\gradlew.bat assembleMobileRelease assembleTvRelease --daemon
   ```
3. On GitHub → **Releases** → **Draft a new release**:
   - Tag: `v6.3.2`
   - Attach **only** `StreamBox_Mobile_Edition.apk` and `StreamBox_TV_Edition.apk`
   - Mark as **Latest release** and publish.
4. Edit `update_config.json` in `TechTheoryLab/streambox-config`:
   - Set `"latestVersionCode": 60006` and `"latestVersionName": "6.3.2"`
   - Update `"changelog"`, `"mobileApkUrl"`, and `"tvApkUrl"` to the new `v6.3.2` release links.
5. **Done!** StreamBox Mobile & TV users automatically see **Update Available** within 12 hours (or immediately via **Profile & Settings → Check for Updates**).

> **CRITICAL — Signing Key Rule:** Currently `build.gradle` signs release builds with `signingConfigs.debug` on this build machine. Keep the exact same keystore for every update — or switch once to your own backed-up `streambox_release.keystore` before wide distribution — otherwise Android refuses to install updates over an older APK.

---

## 3. How to Manage Sponsor Ads & Earn Real Money
This setup uses **Direct Brand Sponsors** (100% revenue kept, zero AdMob ban risk on sideloaded APKs).

1. **Optional View/Click Proof Tracker (Cloudflare Worker — free tier):**
   ```powershell
   cd X:\project\MOVIEBOX\STREAMBOX_GITHUB_REPO\cloudflare-tracker
   npx wrangler kv namespace create AD_STATS
   # paste returned KV id into wrangler.jsonc (replacing REPLACE_WITH_KV_NAMESPACE_ID)
   npx wrangler secret put ADMIN_TOKEN
   npx wrangler deploy
   ```
   Paste your Worker URL + `/event` into `"trackingUrl"` inside `ad_config.json` on GitHub.
   Pull sponsor proof reports anytime:
   ```powershell
   curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" "https://streambox-ad-tracker.<YOUR-SUBDOMAIN>.workers.dev/stats"
   ```
2. **Go Live in 10 Seconds (Zero APK Rebuild):** Edit `ad_config.json` on GitHub with your paying sponsor's 10–15s MP4 `videoUrl`, `headline`, `subtitle`, `ctaLabel`, and `clickUrl`. Leaving `"campaigns": []` keeps the app in safe Demo/House mode.
3. **Tune or Pause Globally:** Adjust `"requiredAdsForPass"` (`5`), `"adFreeHours"` (`24`), cooldowns, or set `"adsEnabled": false` anytime.

> **Note:** For high-value production apps, move 24-hour Ad-Free pass verification to your Worker so users cannot cheat by changing their device clock. If you later ship a licensed/original-content Play Store version, attach an approved SDK via `AdManager.setExternalProvider(...)`.
