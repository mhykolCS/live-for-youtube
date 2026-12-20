# Live for YouTube

A lightweight, 100% local Manifest V3 Chrome extension that turns `live.youtube.com` into a dedicated YouTube live stream directory and watch experience using your existing Chrome YouTube session.

No external servers, no API keys, no extra sign-in, and zero background polling when closed.

## Features

- **Hosted on `live.youtube.com`:** Replaces the `https://live.youtube.com/` 404 page with a dedicated live directory and Watch page. Open it from the toolbar icon, the **Live** button added underneath **Home** in YouTube's sidebar, or by visiting `https://live.youtube.com/` directly.
- **Live Subscriptions Sidebar:** Collapsible sidebar surfacing currently live channels from your signed-in YouTube subscriptions with live viewer counts and active games.
- **Browse Live:** Explore **Top Live**, **Recommended Live**, **Subscribed**, **Gaming**, **Sports**, **News**, **Music**, **IRL**, and **Podcasts** with region and stream language filters, category mix options, viewer sorting (**High to Low**, **Low to High**, **Recommended**), one-click **Hide 24/7 loops**, hidden stream/channel management, and `Load More` pagination.
- **Browse Games:** Portrait 3:4 box-art directory of YouTube Gaming's top live games with instant filtering and dedicated per-game live pages.
- **Built-In Watch Page & Live Chat:** Watch streams on `https://live.youtube.com/watch?v=...` with YouTube's embedded player, custom controls, automatic live-edge sync, collapsible Live Chat, Like/Dislike, Subscribe/Unsubscribe, native Gift button shortcut, channel details, similar live streams, and past VODs.
- **Themes, Languages & Opt-In Controls:** Dark and Light themes (synced with Live Chat), multi-language UI (`en`, `en-IN`, `ja`, `zh-CN`, `zh-TW`, `hi`), a one-time prompt when opening YouTube live links so you can choose between `live.youtube.com` and `www.youtube.com`, and an opt-in maximum playback quality lock in Settings.
- **Live-Only Search:** Search bar (shortcut `/`) returning live-only YouTube streams with region, language, and viewer sorting.

## Install Unpacked (Chrome 111+)

1. Clone this repository:
   ```bash
   git clone https://github.com/mhykolCS/live-for-youtube.git
   ```
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder inside the cloned repository.
4. Click the **Live for YouTube** toolbar icon, click **Live** in YouTube's sidebar, or visit `https://live.youtube.com/`.

## Privacy

Live for YouTube runs entirely locally inside your browser and communicates only with YouTube. It does not operate developer servers, analytics, tracking, or telemetry.

Read the full [Privacy Policy](https://mhykolcs.github.io/live-for-youtube/privacy/).

## Support

Report bugs or request features on [GitHub Issues](https://github.com/mhykolCS/live-for-youtube/issues).

## Disclaimer

Live for YouTube is an unofficial third-party browser extension and is not affiliated with, endorsed by, or sponsored by YouTube or Google LLC.
