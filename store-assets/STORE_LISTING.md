# Chrome Web Store Listing Copy

## Extension Name
`Live for YouTube`

## Summary (127 characters, max 132)
Browse and watch YouTube live streams on live.youtube.com with live Subscriptions, viewer sorting, Browse Games, and Live Chat.

## Category
Entertainment

## Description
Turn `live.youtube.com` into a fast, dark-mode live stream directory and watch experience for YouTube™ with zero backend servers, zero API keys, and zero extra accounts.

### Features
- **Hosted on `live.youtube.com`:** Visit `live.youtube.com` directly, click the toolbar icon, or click the native-styled **Live** shortcut added underneath **Home** in YouTube's sidebar.
- **Built-in Watch Page & Live Chat:** Watch streams directly on `live.youtube.com/watch` with YouTube's embedded player, custom frosted-glass player controls, collapsible Live Chat, channel info, similar live streams, and channel VOD archives.
- **Live Subscriptions Sidebar:** Automatically surfaces currently live channels from your signed-in YouTube session with viewer counts and active games.
- **Browse Live:** Explore `Top Live`, `Recommended Live`, `Subscribed`, `Gaming`, `Sports`, `News`, `Music`, `IRL`, and `Podcasts` with region, language, category mix, and viewer sorting (High to Low, Low to High, or YouTube Order).
- **Hide 24/7 Loops & Unwanted Channels:** Filter out 24/7 loop/radio streams in one click, or hide individual streams and channels from any card menu and manage them in Settings.
- **Browse Games Directory:** Portrait 3:4 box-art directory of YouTube Gaming's top live games with instant title filtering and dedicated per-game live stream pages (`/games/minecraft`, `/games/valorant`, etc.).
- **First-Time Control & Opt-In Playback Settings:** The first time you open a YouTube live link, choose whether to watch live streams on `live.youtube.com` or stay on `www.youtube.com`. You can also optionally enable a maximum playback quality lock in Settings (disabled by default).
- **Live Search & Clean URLs:** Press `/` to search live-only streams, click any category or game tag on a card to jump straight in, and navigate freely with Browser Back and Forward.
- **Multi-Language Interface:** Supports English, English (India), Japanese, Simplified Chinese, Traditional Chinese, and Hindi.
- **100% Local & Lightweight:** Uses your browser's existing YouTube session directly with zero background polling when closed and zero external servers.

### Disclaimer
Live for YouTube is an unofficial third-party browser extension and is not affiliated with, endorsed by, or sponsored by YouTube™ or Google LLC.

---

## Chrome Web Store Privacy Tab

### Single Purpose Description
Provides a dedicated live-stream browsing and watching experience for YouTube on `live.youtube.com` (live Subscriptions sidebar, categorized live streams, live games, live search, and a live Watch page with Live Chat), paired with an optional sidebar shortcut and opt-in live-link routing and playback quality controls on `www.youtube.com`.

### Permission Justifications

- **`storage`:** Stores user preferences (display language, region, stream language, sort order, sidebar state, 24/7 loop filter, opt-in live redirect choice, and opt-in maximum quality lock), user-hidden streams/channels, a local game-slug lookup cache, and short-lived local session/feed snapshots (`ytlive_session_v1`, `ytlive_home_cache_v1`, `ytlive_subs_cache_v1`) inside `chrome.storage.local`.
- **`cookies`:** Reads YouTube's session cookie (`SAPISID` / `__Secure-3PAPISID` / `__Secure-1PAPISID`) strictly in memory in the background service worker to compute the standard `SAPISIDHASH` authorization header for authenticated requests sent directly to `https://www.youtube.com/youtubei/v1/` (`guide`, `browse`, and `next`) so the user's signed-in live Subscriptions and stream metadata load accurately. Cookie values are never stored, logged, or transmitted anywhere outside `https://www.youtube.com`.
- **`declarativeNetRequestWithHostAccess`:** Registers a single session rule scoped strictly to this extension's own `initiatorDomains` so extension-initiated requests to `https://www.youtube.com/youtubei/v1/` include the expected `Origin` and `Referer` headers.
- **`host_permissions` (`https://www.youtube.com/*`, `https://live.youtube.com/*`):**
  - `https://www.youtube.com/*`: Fetches live stream directories, live game listings, search results, watch metadata, and signed-in live subscriptions directly from YouTube; injects the optional **Live** sidebar shortcut underneath **Home**; shows the first-time choice prompt and handles opt-in live-stream redirection; applies the opt-in maximum quality cap when enabled by the user; and mounts custom player controls exclusively inside `https://www.youtube.com/embed/*` iframes loaded with `ytlive_player=1` by `https://live.youtube.com`.
  - `https://live.youtube.com/*`: Replaces YouTube's 404 page on `live.youtube.com` with the Live for YouTube directory and Watch UI, and focuses an already open `live.youtube.com` tab when clicking the toolbar icon.

### Remote Code
**No**, this extension does not use remote code. All JavaScript, CSS, SVG icons, and open-source font files (Roboto and Outfit) are bundled locally inside the extension package.

### Data Usage Certification
Check: **"I certify that my data usage complies with the Chrome Web Store Developer Program Policies"** and declare **zero user data collection, sale, or third-party transfer**.

---

## Notes for Chrome Web Store Reviewer
- **`world: "MAIN"` + `all_frames: true` on `https://www.youtube.com/embed/*` (`content/embedPlayer.js` & `content/embedPlayer.css`):** Immediately exits on line 20 unless the query parameter `ytlive_player=1` is present AND `location.ancestorOrigins` (or `document.referrer`) is `https://live.youtube.com`. Normal third-party YouTube embeds are completely unaffected. Ads (`.ad-showing` / `.ad-interrupting`) and YouTube error screens are passed through unmodified.
- **`world: "MAIN"` on `https://www.youtube.com/*` (`content/ytLiveRedirectMain.js`):** Reads `playerResponse` to detect whether the current watch page is an active, embeddable live stream (used for the first-time choice prompt and the opt-in live redirect). Site-wide maximum quality enforcement is **disabled by default** and runs no timers or quality API calls unless explicitly enabled by the user in Settings.
- **First-time live link prompt:** On a fresh install, opening a YouTube live link shows a one-time dialog letting the user choose between watching on `live.youtube.com` or staying on `www.youtube.com`. No automatic redirection happens without the user opting in.

---

## Asset Upload Checklist (`store-assets/`)
- **Store icon (`128x128` PNG with alpha):** `store-assets/store-icon-128x128.png`
- **Screenshots (`1280x800` opaque 24-bit PNG):**
  1. `store-assets/screenshot-1-browse-live.png`
  2. `store-assets/screenshot-2-watch-live.png`
  3. `store-assets/screenshot-3-browse-games.png`
  4. `store-assets/screenshot-4-settings.png`
  5. `store-assets/screenshot-5-youtube-sidebar.png`
- **Small promo tile (`440x280` opaque 24-bit PNG):** `store-assets/promo-small-440x280.png`
- **Marquee promo tile (`1400x560` opaque 24-bit PNG):** `store-assets/promo-marquee-1400x560.png`
- **Privacy Policy:** Host `store-assets/PRIVACY_POLICY.md` at a public HTTPS URL (for example on GitHub Pages) and paste that URL into the Privacy Practices tab.

## Packaging the Upload ZIP (PowerShell)
Zip only the contents of `extension/` (so `manifest.json` is at the root of the ZIP):
```powershell
Compress-Archive -Path extension\* -DestinationPath live-for-youtube-v1.0.0.zip -Force
```
