# Chrome Web Store Listing Copy

## Extension Name
`Live for YouTube`

## Summary (127 characters, max 132)
Browse and watch YouTube live streams on live.youtube.com with live Subscriptions, viewer sorting, Browse Games, and Live Chat.

## Category
Entertainment

## Support URL
`https://github.com/mhykolCS/live-for-youtube/issues`

## Privacy Policy URL
`https://mhykolcs.github.io/live-for-youtube/privacy/`

## Description (Plain Text - Copy & Paste Directly Into CWS)
```text
Turn live.youtube.com into a fast, dark and light mode live stream directory and watch experience for YouTube™ with zero backend servers, zero API keys, and zero extra accounts.

FEATURES

• Hosted on live.youtube.com: Visit live.youtube.com directly, click the toolbar icon, or click the native-styled Live shortcut added underneath Home in YouTube's sidebar.
• Built-in Watch Page & Live Chat: Watch streams directly on live.youtube.com/watch with YouTube's embedded player, custom frosted-glass player controls, automatic live-edge sync, collapsible Live Chat, Like/Dislike and Subscribe/Unsubscribe actions, native Gift button shortcut, channel info, similar live streams, and channel VOD archives.
• Live Subscriptions Sidebar: Automatically surfaces currently live channels from your signed-in YouTube session with viewer counts and active games.
• Browse Live: Explore Top Live, Recommended Live, Subscribed, Gaming, Sports, News, Music, IRL, and Podcasts with region, language, category mix, and viewer sorting (High to Low, Low to High, or YouTube Order).
• Hide 24/7 Loops & Unwanted Channels: Filter out 24/7 loop/radio streams in one click, or hide individual streams and channels from any card menu and manage them in Settings.
• Browse Games Directory: Portrait 3:4 box-art directory of YouTube Gaming's top live games with instant title filtering and dedicated per-game live stream pages (/games/minecraft, /games/valorant, and more).
• First-Time Control, Themes & Opt-In Settings: The first time you open a YouTube live link, choose whether to watch live streams on live.youtube.com or stay on www.youtube.com. Switch between Dark and Light themes (including synced Live Chat), optionally enable a maximum playback quality lock, or toggle the page scrollbar in Settings.
• Live Search & Clean URLs: Press / to search live-only streams, click any category or game tag on a card to jump straight in, and navigate freely with Browser Back and Forward.
• Multi-Language Interface: Supports English, English (India), Japanese, Simplified Chinese, Traditional Chinese, and Hindi.
• 100% Local & Lightweight: Uses your browser's existing YouTube session directly with zero background polling when closed and zero external servers.

DISCLAIMER

Live for YouTube is an unofficial third-party browser extension and is not affiliated with, endorsed by, or sponsored by YouTube™ or Google LLC.
```

## Japanese Localized Description (`ja` - Copy & Paste Directly Into CWS)
```text
live.youtube.com を高速なダーク/ライトテーマ対応の YouTube™ ライブ配信ディレクトリおよび視聴ページに変える拡張機能です。外部サーバー、API キー、追加アカウントは一切不要です。

主な機能

• live.youtube.com で直接動作: live.youtube.com に直接アクセスするか、ツールバーアイコン、または YouTube サイドバーの「ホーム」の下に追加される「ライブ」ボタンから開けます。
• 専用視聴ページとライブチャット: live.youtube.com/watch で YouTube 公式プレーヤーをカスタム操作バー付きで視聴できます。自動ライブ同期、開閉可能なライブチャット、高評価/低評価、チャンネル登録/解除、ギフトパネル呼び出し、チャンネル情報、関連ライブ、アーカイブ一覧に対応。
• 配信中の登録チャンネル一覧: ログイン中の YouTube セッションから現在配信中の登録チャンネルを自動表示し、視聴者数やプレイ中のゲームも確認できます。
• ライブを探す: 人気のライブ、おすすめのライブ、登録チャンネル、ゲーム、スポーツ、ニュース、音楽、雑談・IRL、ポッドキャストに対応。地域、配信言語、カテゴリ、視聴者数順 (多い順 / 少ない順 / YouTube 順) で整理できます。
• 24時間ループ配信と非表示管理: 24時間ループ配信をワンクリックで除外できるほか、カードメニューから個別の配信やチャンネルを非表示にし、設定画面でいつでも管理できます。
• ゲームを探す: YouTube Gaming で配信中の人気ゲームを縦長ボックスアートで一覧表示し、タイトル絞り込みやゲーム別のライブ配信ページ (/games/minecraft、/games/valorant など) にすぐ移動できます。
• 初回選択ダイアログ・テーマ・任意設定: YouTube のライブ配信リンクを初めて開いたときに、live.youtube.com で視聴するか YouTube のまま視聴するかを選択できます。設定画面ではダーク/ライトテーマの切り替え (ライブチャット連動)、最大画質の上限ロック、スクロールバー表示も任意で切り替え可能です。
• ライブ限定検索と履歴操作: / キーですぐにライブ配信のみを検索でき、ブラウザの戻る/進むにも自然に対応します。
• 多言語 UI: 日本語、英語、英語 (インド)、簡体字中国語、繁体字中国語、ヒンディー語に対応。
• 100% ローカル動作・軽量設計: ブラウザの既存 YouTube セッションのみを使用し、閉じた状態でのバックグラウンド通信や外部サーバー送信は行いません。

免責事項

Live for YouTube は非公式のサードパーティ製ブラウザ拡張機能であり、YouTube™ または Google LLC とは一切関係なく、提携・承認・後援を受けたものではありません。
```

---

## Chrome Web Store Privacy Tab

### Single Purpose Description
Provides a dedicated live-stream browsing and watching experience for YouTube on live.youtube.com (live Subscriptions sidebar, categorized live streams, live games, live search, and a live Watch page with Live Chat and native YouTube watch actions), paired with an optional sidebar shortcut and opt-in live-link routing and playback quality controls on www.youtube.com.

### Permission Justifications

- **`storage`:** Stores user preferences (theme, display language, region, stream language, sort order, sidebar state, scrollbar preference, 24/7 loop filter, opt-in live redirect choice, and opt-in maximum quality lock), user-hidden streams/channels, a local game-slug lookup cache, and short-lived local session/feed snapshots (`ytlive_session_v1`, `ytlive_home_cache_v1`, `ytlive_subs_cache_v1`) inside `chrome.storage.local`.
- **`cookies`:** Reads YouTube's session cookies (`SAPISID`, `__Secure-3PAPISID`, and `__Secure-1PAPISID`) strictly in memory inside the local background service worker to compute the standard `SAPISIDHASH` authorization header for authenticated requests sent directly to `https://www.youtube.com/youtubei/v1/`. This supports reading signed-in live Subscriptions and watch metadata (`guide`, `browse`, `next`) as well as explicit user-initiated Watch page actions (`like/like`, `like/dislike`, `like/removelike`, `subscription/subscribe`, `subscription/unsubscribe`). Cookie values are never stored, logged, or transmitted anywhere outside `https://www.youtube.com`.
- **`declarativeNetRequestWithHostAccess`:** Registers a single session rule scoped strictly to this extension's own `initiatorDomains` so extension-initiated requests to `https://www.youtube.com/youtubei/v1/` include the expected `Origin` and `Referer` headers.
- **`host_permissions` (`https://www.youtube.com/*`, `https://live.youtube.com/*`):**
  - `https://www.youtube.com/*`: Fetches live stream directories, live game listings, search results, watch metadata, and signed-in live subscriptions directly from YouTube, and sends user-initiated Like/Dislike and Subscribe/Unsubscribe actions; injects the optional Live sidebar shortcut underneath Home; shows the first-time choice prompt and handles opt-in live-stream redirection; applies the opt-in maximum quality cap when enabled by the user; mounts custom player controls exclusively inside `https://www.youtube.com/embed/*` iframes loaded with `ytlive_player=1` by `https://live.youtube.com`; and bridges the Watch page Gift button to YouTube's native support/gifting picker exclusively inside `https://www.youtube.com/live_chat*` iframes embedded by `https://live.youtube.com`.
  - `https://live.youtube.com/*`: Replaces YouTube's currently 404 page on `live.youtube.com` with the Live for YouTube directory and Watch UI, and focuses an already open `live.youtube.com` tab when clicking the toolbar icon.

### Remote Code
**No**, this extension does not use remote code. All JavaScript, CSS, SVG icons, and open-source font files (Roboto and Outfit) are bundled locally inside the extension package.

### Data Usage & Privacy Policy
- **Privacy Policy URL:** `https://mhykolcs.github.io/live-for-youtube/privacy/`
- **Certification:** Check **"I certify that my data usage complies with the Chrome Web Store Developer Program Policies"**. All requests happen strictly locally between the user's browser and YouTube (`https://www.youtube.com`); zero user data is collected by developer servers, sold, or transferred to third parties.

---

## Notes for Chrome Web Store Reviewer

### Why `live.youtube.com` Is Replaced
- `https://live.youtube.com/` currently serves a YouTube 404 ("Oops") page. `content/liveTakeover.js` replaces that 404 page with the local Live for YouTube directory and Watch UI, and sets the extension title and favicon early so the tab does not flash "Oops". Live for YouTube is clearly labeled as an unofficial third-party extension and makes no claim of Google or YouTube affiliation.

### All 3 `world: "MAIN"` Content Scripts
1. **`content/embedPlayer.js` & `content/embedPlayer.css` (`https://www.youtube.com/embed/*`, `all_frames: true`):** Immediately exits on line 20 unless the query parameter `ytlive_player=1` is present AND `location.ancestorOrigins` (or `document.referrer`) is `https://live.youtube.com`. Normal third-party YouTube embeds are completely unaffected. Ads (`.ad-showing` / `.ad-interrupting`) and YouTube error screens pass through unmodified.
2. **`content/ytLiveRedirectMain.js` (`https://www.youtube.com/*`):** Reads YouTube's `playerResponse` to detect whether the current watch page is an active, embeddable live stream (used for the first-time choice prompt and the opt-in live redirect). Site-wide maximum quality enforcement is disabled by default and runs no timers or quality API calls unless explicitly enabled by the user in Settings.
3. **`content/liveChatBridge.js` (`https://www.youtube.com/live_chat*`, `all_frames: true`):** Immediately exits on line 23 unless the frame is embedded (`window.top !== window`), `embed_domain=live.youtube.com` is in the query string, AND `location.ancestorOrigins` (or `document.referrer`) is `https://live.youtube.com`. Normal YouTube Live Chat frames are completely unaffected. It checks whether YouTube's native support/product-picker button exists in the chat bar and, ONLY when the user explicitly clicks the Gift button on `live.youtube.com/watch`, clicks YouTube's native `$` product-picker and Gift membership item to open YouTube's own gifting dialog inside the chat iframe. It never reads or touches billing, payment, or checkout data.

### First-Time Live Link Prompt
- On a fresh install, clicking a YouTube live stream card or visiting a live watch URL on `www.youtube.com` shows a one-time dialog asking whether to watch on `live.youtube.com` or stay on `www.youtube.com`. No automatic redirection happens without the user opting in.

### Reviewer Testing Steps
1. Click the toolbar icon (or visit `https://live.youtube.com/` or click **Live** under **Home** on `https://www.youtube.com/`). Browse Live streams, filter/sort, open **Browse Games**, or search with `/`.
2. Click any live stream card to open `https://live.youtube.com/watch?v=...` and verify the embedded player with custom controls, collapsible Live Chat, Similar Live sidebar, and channel info.
3. (Signed-in YouTube session) Verify currently live subscribed channels populate in the left **Subscriptions** sidebar, and test **Subscribe**, **Like/Dislike**, and **Gift** (opens YouTube's native chat gifting panel when enabled on the stream).
4. Open the **Settings** drawer (gear icon) to verify opt-in controls (Maximum quality is disabled by default, Dark/Light theme, Display language, Show scrollbar, Region/Language defaults, Hidden items, and Extension integration toggles).
5. Visit `https://www.youtube.com/` and click any live stream card to verify the one-time opt-in choice dialog.

---

## Asset Upload Checklist (`store-assets/`)
- **Store icon (`128x128` PNG with alpha, `96x96` artwork + `16px` padding):** `store-assets/store-icon-128x128.png`
- **Screenshots (`1280x800` opaque 24-bit PNG):**
  1. `store-assets/screenshot-1-browse-live.png`
  2. `store-assets/screenshot-2-watch-live.png`
  3. `store-assets/screenshot-3-browse-games.png`
  4. `store-assets/screenshot-4-settings.png`
  5. `store-assets/screenshot-5-youtube-sidebar.png`
- **Japanese (`ja`) localized screenshots (`1280x800` opaque 24-bit PNG):**
  1. `store-assets/ja/screenshot-1-browse-live.png`
  2. `store-assets/ja/screenshot-2-watch-live.png`
  3. `store-assets/ja/screenshot-3-browse-games.png`
  4. `store-assets/ja/screenshot-4-settings.png`
  5. `store-assets/ja/screenshot-5-youtube-sidebar.png`
- **Small promo tile (`440x280` opaque 24-bit PNG):** `store-assets/promo-small-440x280.png`
- **Marquee promo tile (`1400x560` opaque 24-bit PNG):** `store-assets/promo-marquee-1400x560.png`
- **Privacy Policy URL:** `https://mhykolcs.github.io/live-for-youtube/privacy/` (hosted from `docs/privacy/index.html` via GitHub Pages).
- **Support URL:** `https://github.com/mhykolCS/live-for-youtube/issues`

## Packaging the Upload ZIP
Zip only the contents of `extension/` (so `manifest.json` is at the root of the ZIP, using forward-slash entry paths):
```powershell
python -c "import os, zipfile; z=zipfile.ZipFile('live-for-youtube-v1.1.0.zip','w',zipfile.ZIP_DEFLATED); [z.write(os.path.join(r,f), os.path.relpath(os.path.join(r,f),'extension').replace(os.sep,'/')) for r,_,fs in os.walk('extension') for f in fs]; z.close()"
```
