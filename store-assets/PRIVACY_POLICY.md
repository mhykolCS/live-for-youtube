# Privacy Policy for Live for YouTube

**Effective Date:** December 15, 2026

Live for YouTube is a 100% local Chrome extension. We do not operate any backend servers, analytics, tracking, or telemetry, and we do not collect, store, sell, or transmit your personal data to any developer server or third party.

## Data Accessed Locally
To display live YouTube streams, your live YouTube subscriptions, and the Watch page inside your browser, Live for YouTube performs all network requests directly from your browser to `https://www.youtube.com`:

- **YouTube Session Cookies (`cookies` permission):** When you use Live for YouTube, the extension's local service worker reads YouTube's `SAPISID`, `__Secure-3PAPISID`, and `__Secure-1PAPISID` cookies strictly in memory to compute the standard `SAPISIDHASH` authorization header required by YouTube's `/youtubei/v1/` endpoints (`guide`, `browse`, and `next` for signed-in live Subscriptions and watch metadata, as well as user-initiated `like/like`, `like/dislike`, `like/removelike`, `subscription/subscribe`, and `subscription/unsubscribe` actions on the Watch page). Cookie values are never saved to storage, logged, or sent to any server other than `https://www.youtube.com`.
- **Local Preferences, Hidden Lists & Short-Term Caches (`storage` permission):** Your display settings (theme, display language, region, stream language, sort order, 24/7 loop filter, sidebar visibility, scrollbar preference, opt-in live redirect preference, and opt-in maximum quality cap), hidden streams/channels, a local game URL slug lookup table, and short-lived local caches of non-sensitive session metadata and recent home/subscription stream snapshots are saved exclusively on your device using `chrome.storage.local`. You can clear cached data and hidden items at any time inside Live for YouTube's Settings drawer or by removing the extension.

## Network Requests & Embedded Content
Live for YouTube communicates only with `https://www.youtube.com` (and loads media from YouTube's image CDNs, such as `https://i.ytimg.com`, `https://yt3.ggpht.com`, and `https://yt3.googleusercontent.com`) to retrieve live stream listings, games, search results, watch metadata, and signed-in live subscriptions, and renders its interface on `https://live.youtube.com`.

When watching a stream on `https://live.youtube.com/watch`, the extension embeds YouTube's standard player (`https://www.youtube.com/embed/...`) and YouTube Live Chat (`https://www.youtube.com/live_chat`), which interact directly with YouTube under Google's Privacy Policy. If you click the Gift button on the Watch page, a local script opens YouTube's native support and gifting dialog inside the embedded Live Chat frame; Live for YouTube never accesses payment or billing information. No requests are made to developer-owned servers or third-party analytics providers.

## Data Sharing & Sale
Live for YouTube does not collect, share, transfer, or sell user data to any developer server or third party.

## Contact
If you have questions about this Privacy Policy, please open an issue on [GitHub](https://github.com/mhykolCS/live-for-youtube/issues) or contact the developer via the support contact listed on the Live for YouTube Chrome Web Store listing.

## Disclaimer
Live for YouTube is an unofficial third-party browser extension and is not affiliated with, endorsed by, or sponsored by YouTube or Google LLC.
