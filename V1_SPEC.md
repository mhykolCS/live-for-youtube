# YouTube Live Browser: v1 Specification

A lightweight, **100% local Manifest V3 Chrome extension** that turns YouTube's live ecosystem into a fast, Twitch-style standalone browsing dashboard using your existing Chrome YouTube session (zero servers, zero API keys, zero OAuth login walls).

---

## 1. Product Goals & v1 Scope

### What v1 Solves
1. **Live-only browsing on YouTube**: strips out regular uploads, Shorts, and algorithmic clutter so you only see live streams.
2. **Twitch-style Following Sidebar**: shows who you follow who is live *right now*, with viewer counts and one-click access.
3. **Local "Live-Only Follows"**: follow any YouTube streamer *inside the extension* (`chrome.storage.sync`) without subscribing on YouTube and flooding your main YouTube feed with 6-hour VODs and Shorts.
4. **Browse Live & Browse Games**: browse YouTube's Live hub, Gaming hub, and individual game directories with client-side viewer sorting (**High -> Low**, **Low -> High**, **YouTube Order**), Live search, and a toggle to hide 24/7 loop/radio streams.

### Non-Goals for v1
- No backend server, no database, no streamer opt-in portal.
- No exhaustive global 0-viewer stranger discovery (YouTube does not expose a global live firehose).
- No DOM takeover of `youtube.com` pages (v1 opens as its own ultra-fast extension tab, plus optional toolbar popup/one-click launch).

---

## 2. UI / UX Layout & Mobbin References

### Design References (Mobbin: Web)
- **[Twitch: Browse Live Channels](https://mobbin.com/screens/afaa37a0-a710-4b99-81ac-a9c4ec7ca968?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp):** Core shell layout: fixed top bar (`Following` / `Browse` tabs + centered search), collapsible left sidebar (`Followed Channels` with red live dot + right-aligned viewer count; offline muted below), category quick-pills, sub-tabs (`Live Channels` | `Games`), inline filters + sort dropdown, and 16:9 stream cards with top-left `LIVE` badge and bottom-left viewer pill.
- **[Twitch: Browse Categories](https://mobbin.com/screens/a90dd11b-7541-4d30-a387-12deecc8d03c?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp)** & **[Sort Dropdown](https://mobbin.com/screens/30e2787a-13f3-4cb1-9412-1b53932827bf?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp):** Portrait 3:4 game cover-art grid (responsive 5-6 columns) with title + live viewer count, drilling straight into that game's Live Channels grid.
- **[TikTok LIVE (Dark Mode)](https://mobbin.com/screens/4a9887b4-37cc-42f9-9dd0-20a317631d4f?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp):** Deep dark studio palette (`#0e0e10` canvas, `#16161a` elevated surfaces) so video thumbnails pop, paired with compact live avatar rows in the sidebar.
- **[YouTube Live Hub](https://mobbin.com/screens/92b9d50a-8ac1-419a-a147-2eb7fd14356f?utm_source=antigravity&utm_medium=ai-assistant&utm_source_platform=mcp):** YouTube's signature crimson accent (`#ff1f40` / `#ff0033`) for `LIVE` badges and active indicators so it feels unmistakably like YouTube Live.

### Layout Structure (`app.html`)
1. **Top Navigation Bar (56px fixed)**
   - **Left:** Brand mark (`YT Live`) + primary navigation tabs: **Following** | **Browse Live** | **Browse Games**
   - **Center:** Live-only search bar (submits a Live-filtered YouTube search and renders sortable results)
   - **Right:** Quick "+ Follow" button (add any YouTube `@handle`, channel URL, or video URL to Local Live-Only Follows) and Refresh button.
2. **Collapsible Left Sidebar (260px expanded / 64px collapsed)**
   - **Section 1: Local Live-Only Follows**: live channels first (crimson dot + viewer count), offline channels collapsed/muted below, plus quick `+` add and unfollow actions.
   - **Section 2: YouTube Subscriptions (Live Now)**: automatically pulls currently live channels from the user's signed-in YouTube Subscriptions (`FEsubscriptions` + `guide`), sorted by viewer count, with a button to promote/pin any channel to Local Follows.
3. **Main Content Area**
   - **Following View:** Full grid of currently live streams from both your **Local Live-Only Follows** and **YouTube Subscriptions** (filterable by `All` / `Local Follows` / `YT Subs`), plus an offline/manage shelf for Local Follows.
   - **Browse Live View:**
     - Quick shelf pills pulled from YouTube Live (`All Live`, `Gaming`, `Music`, `News`, `Sports`, plus any dynamic shelves returned by YouTube).
     - Controls bar: **Sort by** (`Viewers: High → Low`, `Viewers: Low → High`, `YouTube Order`), **Hide 24/7 / Loops** toggle, **Load More** continuation button, and stream count indicator.
     - Responsive 16:9 stream card grid: thumbnail, top-left `LIVE` pill, bottom-left viewer count badge, channel avatar, 2-line title, channel name, category/source badge, and one-click **Heart (Local Follow)** button.
   - **Browse Games View:**
     - Responsive 3:4 game cover-art grid pulled from YouTube Gaming's **Top Live Games** (filterable by name + sortable by viewers).
     - Clicking any game opens the **Game Detail View**: game header with cover art, breadcrumb back to Games, sort/filter controls, and live streams currently playing that game.
   - **Live Search View:**
     - Triggered from the top search bar; pulls Live-filtered search results from YouTube with client-side viewer sorting and pagination (`Load More`).

---

## 3. Technical Architecture (Manifest V3)

### Project Directory Layout
```text
YoutubeLive/
├── V1_SPEC.md
└── extension/
    ├── manifest.json          # MV3 manifest (permissions, host_permissions, action, service worker)
    ├── icons/                 # Generated SVG/PNG extension icons (16, 32, 48, 128)
    ├── background.js          # MV3 service worker: toolbar click opens/focuses app.html, YouTube InnerTube/HTML fetch proxy
    ├── src/
    │   ├── ytApi.js           # YouTube fetch & defensive JSON parser (Live hub, Gaming hub, Game pages, Subscriptions, Guide, Search, Channel /live)
    │   ├── storage.js         # chrome.storage.sync/local wrapper for Local Live-Only Follows, preferences, short-TTL cache
    │   └── app.js             # Dashboard UI state, rendering, sorting, filtering, sidebar & views
    ├── styles.css             # Dark studio design system (Twitch density + YouTube crimson accent)
    └── app.html               # Standalone dashboard entry point
```

### Permissions (Minimal & Transparent)
- `host_permissions`: `["https://www.youtube.com/*"]`: enables authenticated session requests (`credentials: "include"`) to YouTube's public/session endpoints without OAuth.
- `storage`: persists Local Live-Only Follows (`chrome.storage.sync`) and UI preferences (`chrome.storage.local`).
- `tabs`: opens or reuses the YT Live dashboard tab when clicking the toolbar icon or YouTube sidebar Live button.

### Data Layer Strategy (`ytApi.js`)
Zero external servers and zero API keys. All data is fetched on-demand from `https://www.youtube.com` using the browser's existing YouTube cookies:

1. **YouTube Live Hub (`GET https://www.youtube.com/live` + `/youtubei/v1/browse` continuations):**
   - Extracts `ytInitialData` and `ytcfg` (`INNERTUBE_API_KEY`, `INNERTUBE_CONTEXT`).
   - Walks all shelves defensively (`videoRenderer`, `gridVideoRenderer`, `richItemRenderer`, `lockupViewModel`) to extract active live streams (requiring live badge / `"watching"` text and excluding upcoming premieres).
2. **YouTube Gaming Hub (`GET https://www.youtube.com/gaming` & `https://www.youtube.com/gaming/games`):**
   - Extracts **Top Live Games** (game title, `browseId`/URL, portrait box art, live viewer count) and **Top Live Streams**.
   - Drilling into a game fetches its game topic page (`https://www.youtube.com/channel/<gameBrowseId>/live` or `browse` endpoint) and pulls its active streams + continuation tokens.
3. **YouTube Subscriptions (`GET https://www.youtube.com/feed/subscriptions` + `POST /youtubei/v1/guide`):**
   - Parses currently live streams directly from `FEsubscriptions` (giving full stream cards + viewer counts) and cross-checks live indicators from the user's sidebar subscription guide.
   - Detects signed-out state gracefully and shows a clear "Sign in on YouTube" prompt for the YT Subs section while keeping Browse Live, Browse Games, and Local Follows 100% functional.
4. **Local Live-Only Follows Check (`GET https://www.youtube.com/<handleOrChannel>/live`):**
   - Resolves user-added channels (`@handle`, `/channel/UC...`, or `/watch?v=...`) to canonical channel ID, name, handle, and avatar.
   - Checks live status on demand (with bounded concurrency of 4 requests and 60s short-TTL memory cache) by inspecting the `/live` page's `ytInitialPlayerResponse` (`isLiveNow`, `videoId`, `title`, exact `viewCount` / `concurrentViewers` when available).
5. **Live Search (`POST /youtubei/v1/search` with Live filter params `EgJAAQ%3D%3D` / `GET /results?search_query=...&sp=EgJAAQ%253D%253D`):**
   - Returns currently live streams matching the user's query with `Load More` continuation support and client-side viewer sorting.

### Performance & Anti-Bloat Rules
- **Zero background polling:** Nothing runs when the dashboard tab is closed.
- **On-demand fetching + short TTL cache (90s):** Switching between tabs doesn't re-hit YouTube unnecessarily; clicking **Refresh** busts the cache.
- **Bounded concurrency (max 4 in-flight)** when checking Local Live-Only Follows so it never triggers rate limits or browser lag.

---

## 4. v1 Verification Checklist
- [x] Extension manifest, scripts, icons, and styles built cleanly in `extension/` with zero JS/JSON syntax errors.
- [x] Live integration tests verified against YouTube endpoints: `/live` hub + shelf expansion + continuation, `/gaming/games` + continuation, per-game `/channel/<id>/live`, Live Search + continuation, and live/offline channel `/live` resolution.
- [ ] Load unpacked in Chrome (`chrome://extensions` → Developer mode → Load unpacked → `extension/`) and test authenticated YouTube Subscriptions + UI interactions in-browser.
