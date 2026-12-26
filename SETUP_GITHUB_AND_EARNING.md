# StreamBox v6.3.0 — GitHub Updates & Earning Setup Guide

Only **2 APKs** are built from `v6.3.0` onward:
- `StreamBox_Mobile_Edition.apk` (`StreamBox_v6.3.0_Mobile_Edition.apk`)
- `StreamBox_TV_Edition.apk` (`StreamBox_v6.3.0_TV_Edition.apk`)

*(No CinemaPrime duplicates are generated.)*

---

## 1. Should You Use GitHub? **Yes!**
GitHub is the simplest **free**, fast, HTTPS way to manage both:
1. **App updates** (upload the 2 APKs to **GitHub Releases** + edit `update_config.json`)
2. **Live ads** (edit `ad_config.json` right in your browser — swap sponsors or turn ads OFF in 10 seconds with **no rebuild**)

---

## 2. One-Time GitHub Setup (5 Minutes)
1. Create a **public** GitHub repository named e.g. `streambox-config`.
2. Upload these 2 files from `GITHUB_HOSTING\` into the root of the repo:
   - `ad_config.json`
   - `update_config.json`
3. Copy their **Raw** URLs (click the file on GitHub → click **Raw**):
   - `https://raw.githubusercontent.com/<YOUR-USERNAME>/streambox-config/main/ad_config.json`
   - `https://raw.githubusercontent.com/<YOUR-USERNAME>/streambox-config/main/update_config.json`
4. Paste those 2 URLs into:
   - `AdManager.DEFAULT_REMOTE_CONFIG_URL` (`android_app/app/src/main/java/com/moviebox/ott/AdManager.java`)
   - `UpdateManager.DEFAULT_UPDATE_CONFIG_URL` (`android_app/app/src/main/java/com/moviebox/ott/UpdateManager.java`)
5. Rebuild once (`assembleMobileRelease assembleTvRelease`) and distribute those 2 APKs as your baseline!

> **CRITICAL — Signing Key Rule:** Always sign every future update with the **exact same keystore** (`signingConfigs.debug` on this machine, or better, back up your own `release.keystore`). If the signing key changes, Android will refuse to install the update over the old app.

---

## 3. How to Push Future Updates (Whenever You Have `v6.4.0`)
1. Bump `versionCode` (e.g. `60004` → `60005`) and `versionName` (`"6.3.0"` → `"6.4.0"`) in `android_app/app/build.gradle`.
2. Build ONLY the 2 StreamBox APKs:
   ```powershell
   cd X:\project\MOVIEBOX\android_app
   .\gradlew.bat assembleMobileRelease assembleTvRelease --daemon
   ```
3. On GitHub → **Releases** → **Draft a new release**:
   - Tag: `v6.4.0`
   - Attach **only** `StreamBox_Mobile_Edition.apk` and `StreamBox_TV_Edition.apk`
   - Publish release.
4. Edit `update_config.json` in your GitHub repo:
   - Change `latestVersionCode` to `60005`, `latestVersionName` to `"6.4.0"`
   - Update `changelog`, `mobileApkUrl`, and `tvApkUrl` to the new `v6.4.0` release links.
5. **Done!** Everyone opening StreamBox (Mobile or TV) automatically gets the **Update Available** popup within 12 hours (or immediately when clicking **Check for Updates** in Profile & Settings).

---

## 4. How You Earn Real Money With Direct Sponsors
This setup uses **Direct Brand Sponsors** (100% revenue kept, zero AdMob ban risk on sideloaded APKs).

1. **Optional View/Click Proof Tracker (Cloudflare Worker — free tier):**
   ```powershell
   cd "X:\project\MOVIEBOX\COMPLETED 8\GITHUB_HOSTING\cloudflare-tracker"
   npx wrangler kv namespace create AD_STATS
   # paste returned id into wrangler.jsonc
   npx wrangler secret put ADMIN_TOKEN
   npx wrangler deploy
   ```
   Copy your Worker URL + `/event` into `"trackingUrl"` inside `ad_config.json` on GitHub.
   Pull sponsor proof reports anytime:
   ```powershell
   curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" "https://streambox-ad-tracker.<YOUR-SUBDOMAIN>.workers.dev/stats"
   ```
2. **Sell a Sponsor Slot:** Charge a brand/creator/shop directly (UPI / bank / Stripe / PayPal) for a weekly or monthly slot in your app.
3. **Go Live in 10 Seconds:** Edit `ad_config.json` on GitHub with their 10–15s MP4 URL, headline, CTA button, and click URL. No app update required!
4. **Pause Anytime:** Set `"adsEnabled": false` in `ad_config.json` to turn ads off globally.

> **Note:** For high-value production apps, also avoid local-clock cheating on the 24h Ad-Free pass by moving pass verification to your Worker once traffic grows. If you later make a licensed/original-content Play Store version, attach AdMob/AppLovin/Unity via `AdManager.setExternalProvider(...)`.
