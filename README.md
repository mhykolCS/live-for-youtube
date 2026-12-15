# Live for YouTube (v1)

A lightweight, **100% local Manifest V3 Chrome extension** that turns `live.youtube.com` into a fast, dark-mode YouTube live stream directory and watch experience using your existing Chrome YouTube session (no backend, no API keys, no extra sign-in).

## Features (v1)
- **Hosted on `live.youtube.com`:** Replaces the `https://live.youtube.com/` 404 page directly with the dark studio dashboard and Watch page. Click the toolbar icon, click the injected **Live** sidebar button on YouTube, or visit `https://live.youtube.com/` directly. Runs with zero background polling when closed.
- **Built-in Watch Page & Live Chat:** Watch streams on `https://live.youtube.com/watch?v=...` with YouTube's embedded player, custom frosted-glass controls, collapsible Live Chat, channel details, similar live streams, and past VODs.
- **First-Time Choice Prompt & Opt-In Controls:** Prompts once the first time you open a YouTube live link so you can choose between watching on `live.youtube.com` or staying on `www.youtube.com`, plus an opt-in maximum quality lock (disabled by default in Settings).
- **Collapsible Subscriptions Sidebar:** Automatically detects currently live channels from your signed-in YouTube session with viewer counts and direct links.
- **Browse Live:** Pulls expanded live streams across `Top Live`, `Recommended Live`, `Subscribed`, `Gaming`, `Sports`, `News`, `Music`, `IRL`, and `Podcasts` with region, language, category mix, and viewer count sorting (**High -> Low**, **Low -> High**, **YouTube Order**), a **Hide 24/7 loops** toggle, and `Load More` pagination.
- **Browse Games:** Portrait box-art directory of YouTube Gaming's Top Live Games with instant name filtering, region and language controls, viewer sorting, and per-game live stream drill-down.
- **Live Search:** Top search bar (shortcut `/`) returning live-only YouTube streams with region, language, and viewer count sorting.

## How to Load in Chrome (Unpacked)
1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select:
   ```text
   C:\Users\micha\OneDrive\Documents\Projects\YoutubeLive\extension
   ```
4. Pin **Live for YouTube** in your Chrome toolbar and click its icon, or visit `https://live.youtube.com/` directly.

## Project Files
- `AGENTS.md`: Workspace rules (no em dashes, no one-sided borders, no status indicators, no helper text).
- `V1_SPEC.md`: Original product spec and technical notes.
- `extension/manifest.json`: Manifest V3 configuration.
- `extension/background.js`: Toolbar launcher, YouTube sidebar opener, background fetch/auth/CLD bridge, and extension-scoped DNR header rule.
- `extension/content/liveTakeover.js` & `extension/content/liveTakeover.css`: Clears the `https://live.youtube.com/` page HTML/CSS and mounts the Live for YouTube app shell.
- `extension/content/ytSidebar.js` & `extension/content/ytSidebar.css`: Injects the native-styled **Live** button underneath **Home** in YouTube's sidebar and displays the first-time YouTube Live watch choice prompt.
- `extension/content/ytLiveRedirectMain.js`: MAIN-world helper on `www.youtube.com` for active live-stream detection and opt-in maximum quality locking.
- `extension/content/embedPlayer.js` & `extension/content/embedPlayer.css`: Custom frosted-glass player controls scoped strictly to `live.youtube.com` watch embeds (`ytlive_player=1`).
- `extension/app.html` & `extension/styles.css`: Dark studio UI with bundled open-source Roboto and Outfit fonts.
- `extension/src/i18n.js` & `extension/src/locales/*`: In-app UI localization (`en`, `en-IN`, `ja`, `zh-CN`, `zh-TW`, `hi`) with automatic browser detection, Settings display language picker, and locale-aware number/region/language formatting.
- `extension/_locales/*`: Chrome Extension manifest localization catalogs (`en`, `ja`, `zh_CN`, `zh_TW`, `hi`).
- `extension/src/ytApi.js`: Client-side YouTube Live / InnerTube / channel `/live` parser.
- `extension/src/storage.js`: `chrome.storage.local` preferences wrapper, hidden lists, and short-TTL cache.
- `extension/src/app.js`: Dashboard state, Watch page, rendering, sorting, filtering, Settings drawer, and sidebar views.
