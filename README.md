# StreamBox Config & Releases

Live remote configuration and release feed for **StreamBox Mobile** and **StreamBox TV** (`TechTheoryLab/streambox-config`).

## Live URLs (Built into StreamBox v6.3.1+)
- **Ads config:** `https://raw.githubusercontent.com/TechTheoryLab/streambox-config/main/ad_config.json`
- **Update config:** `https://raw.githubusercontent.com/TechTheoryLab/streambox-config/main/update_config.json`
- **Latest release:** https://github.com/TechTheoryLab/streambox-config/releases/latest

## Files
- `update_config.json` — In-app GitHub Releases auto-update feed (points to `StreamBox_Mobile_Edition.apk` & `StreamBox_TV_Edition.apk`).
- `ad_config.json` — Remote sponsor ad campaigns, `5 ads = 24h ad-free` rules, frequency caps, and kill switch (`"adsEnabled": false`). Leave `"campaigns": []` to stay in safe demo mode until a real sponsor MP4 is ready.
- `cloudflare-tracker/` — Optional Cloudflare Worker + KV endpoint to count sponsor `impression`, `complete`, and `click` events.

## Release Flow (StreamBox Mobile & TV Only)
1. Upload `StreamBox_Mobile_Edition.apk` and `StreamBox_TV_Edition.apk` under **Releases → Draft a new release** (e.g., tag `v6.3.2`).
2. Update `latestVersionCode`, `latestVersionName`, `changelog`, `mobileApkUrl`, and `tvApkUrl` in `update_config.json`.
3. Never commit `*.keystore`, `*.jks`, or `.env` files to this public repo.
