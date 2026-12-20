(() => {
  "use strict";

  const LIVE_ORIGIN = "https://live.youtube.com";
  const SVG_NS = "http://www.w3.org/2000/svg";

  function isLiveWatchEmbed() {
    try {
      const params = new URLSearchParams(location.search);
      if (params.get("ytlive_player") !== "1") return false;
      const ancestors = location.ancestorOrigins ? Array.from(location.ancestorOrigins) : [];
      if (ancestors.includes(LIVE_ORIGIN)) return true;
      if (document.referrer && document.referrer.startsWith(`${LIVE_ORIGIN}/`)) return true;
    } catch {
      // ignore
    }
    return false;
  }

  if (!isLiveWatchEmbed()) return;

  document.documentElement.classList.add("ytlive-custom-player");

  // -------------------------------------------------------------------------
  // Player Localization
  // -------------------------------------------------------------------------

  const PLAYER_STRINGS_EN = {
    play: "Play",
    playKey: "Play (k)",
    pauseKey: "Pause (k)",
    replay: "Replay",
    muteKey: "Mute (m)",
    unmute: "Unmute",
    unmuteKey: "Unmute (m)",
    volume: "Volume",
    live: "Live",
    jumpToLive: "Jump to live",
    seekTimeline: "Seek timeline",
    captionsKey: "Subtitles/closed captions (c)",
    captionsMenu: "Subtitles/CC",
    captionsFallback: "Captions",
    on: "On",
    off: "Off",
    settings: "Settings",
    playerSettings: "Player settings",
    playbackSpeed: "Playback speed",
    normal: "Normal",
    quality: "Quality",
    pip: "Picture in picture",
    theaterEnter: "Theater mode (t)",
    theaterExit: "Default view (t)",
    fsEnter: "Full screen (f)",
    fsExit: "Exit full screen (f)",
    secondsUnit: "s"
  };

  const PLAYER_STRINGS = {
    en: PLAYER_STRINGS_EN,
    "en-IN": {
      ...PLAYER_STRINGS_EN,
      theaterEnter: "Theatre mode (t)"
    },
    ja: {
      play: "再生",
      playKey: "再生 (k)",
      pauseKey: "一時停止 (k)",
      replay: "もう一度見る",
      muteKey: "ミュート (m)",
      unmute: "ミュート解除",
      unmuteKey: "ミュート解除 (m)",
      volume: "音量",
      live: "ライブ",
      jumpToLive: "ライブに戻る",
      seekTimeline: "シークバー",
      captionsKey: "字幕 (c)",
      captionsMenu: "字幕",
      captionsFallback: "字幕",
      on: "オン",
      off: "オフ",
      settings: "設定",
      playerSettings: "プレーヤー設定",
      playbackSpeed: "再生速度",
      normal: "標準",
      quality: "画質",
      pip: "ピクチャー イン ピクチャー",
      theaterEnter: "シアターモード (t)",
      theaterExit: "デフォルト表示 (t)",
      fsEnter: "全画面 (f)",
      fsExit: "全画面表示を終了 (f)",
      secondsUnit: "秒"
    },
    "zh-CN": {
      play: "播放",
      playKey: "播放 (k)",
      pauseKey: "暂停 (k)",
      replay: "重播",
      muteKey: "静音 (m)",
      unmute: "取消静音",
      unmuteKey: "取消静音 (m)",
      volume: "音量",
      live: "直播",
      jumpToLive: "跳至最新直播",
      seekTimeline: "进度条",
      captionsKey: "字幕 (c)",
      captionsMenu: "字幕",
      captionsFallback: "字幕",
      on: "开启",
      off: "关闭",
      settings: "设置",
      playerSettings: "播放器设置",
      playbackSpeed: "播放速度",
      normal: "正常",
      quality: "画质",
      pip: "画中画",
      theaterEnter: "剧场模式 (t)",
      theaterExit: "默认视图 (t)",
      fsEnter: "全屏 (f)",
      fsExit: "退出全屏 (f)",
      secondsUnit: "秒"
    },
    "zh-TW": {
      play: "播放",
      playKey: "播放 (k)",
      pauseKey: "暫停 (k)",
      replay: "重播",
      muteKey: "靜音 (m)",
      unmute: "取消靜音",
      unmuteKey: "取消靜音 (m)",
      volume: "音量",
      live: "直播",
      jumpToLive: "跳至最新直播",
      seekTimeline: "進度列",
      captionsKey: "字幕 (c)",
      captionsMenu: "字幕",
      captionsFallback: "字幕",
      on: "開啟",
      off: "關閉",
      settings: "設定",
      playerSettings: "播放器設定",
      playbackSpeed: "播放速度",
      normal: "正常",
      quality: "畫質",
      pip: "子母畫面",
      theaterEnter: "劇院模式 (t)",
      theaterExit: "預設檢視 (t)",
      fsEnter: "全螢幕 (f)",
      fsExit: "結束全螢幕 (f)",
      secondsUnit: "秒"
    },
    hi: {
      play: "चलाएं",
      playKey: "चलाएं (k)",
      pauseKey: "रोकें (k)",
      replay: "फिर से चलाएं",
      muteKey: "म्यूट करें (m)",
      unmute: "अनम्यूट करें",
      unmuteKey: "अनम्यूट करें (m)",
      volume: "वॉल्यूम",
      live: "लाइव",
      jumpToLive: "लाइव पर जाएं",
      seekTimeline: "टाइमलाइन",
      captionsKey: "उपशीर्षक/CC (c)",
      captionsMenu: "उपशीर्षक/CC",
      captionsFallback: "उपशीर्षक",
      on: "चालू",
      off: "बंद",
      settings: "सेटिंग्स",
      playerSettings: "प्लेयर सेटिंग्स",
      playbackSpeed: "प्लेबैक गति",
      normal: "सामान्य",
      quality: "क्वालिटी",
      pip: "पिक्चर-इन-पिक्चर",
      theaterEnter: "थिएटर मोड (t)",
      theaterExit: "डिफ़ॉल्ट दृश्य (t)",
      fsEnter: "फ़ुल स्क्रीन (f)",
      fsExit: "फ़ुल स्क्रीन से बाहर निकलें (f)",
      secondsUnit: "से"
    }
  };

  function matchPlayerLocale(rawTag) {
    if (!rawTag) return "";
    const norm = String(rawTag).trim().replace(/_/g, "-").toLowerCase();
    if (!norm) return "";
    if (norm === "en-in" || norm.startsWith("en-in-")) return "en-IN";
    if (
      norm === "zh-tw" ||
      norm.startsWith("zh-tw-") ||
      norm === "zh-hk" ||
      norm.startsWith("zh-hk-") ||
      norm === "zh-mo" ||
      norm.startsWith("zh-mo-") ||
      norm === "zh-hant" ||
      norm.startsWith("zh-hant-")
    ) {
      return "zh-TW";
    }
    if (norm === "zh" || norm === "zh-cn" || norm === "zh-sg" || norm.startsWith("zh-")) {
      return "zh-CN";
    }
    if (norm === "ja" || norm.startsWith("ja-")) return "ja";
    if (norm === "hi" || norm.startsWith("hi-")) return "hi";
    if (norm === "en" || norm.startsWith("en-")) return "en";
    return "";
  }

  function readInitialLocale() {
    try {
      const param = new URLSearchParams(location.search).get("ytlive_locale") || "";
      const matched = matchPlayerLocale(param);
      if (matched) return matched;
    } catch {
      // ignore
    }
    const candidates = [];
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
    for (const tag of candidates) {
      const matched = matchPlayerLocale(tag);
      if (matched) return matched;
    }
    return "en";
  }

  let activeLocale = readInitialLocale();

  function pText(key) {
    const dict = PLAYER_STRINGS[activeLocale] || PLAYER_STRINGS_EN;
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : PLAYER_STRINGS_EN[key] || key;
  }

  // -------------------------------------------------------------------------
  // Pure-DOM SVG & 2026 YouTube Delhi Morph Helpers (Zero innerHTML)
  // -------------------------------------------------------------------------

  function el(tag, className, attrs) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v != null) node.setAttribute(k, String(v));
      }
    }
    return node;
  }

  function svgIcon(paths, viewBox = "0 0 24 24", size = 24) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    for (const def of paths) {
      const shape = document.createElementNS(SVG_NS, def.tag || "path");
      shape.setAttribute("fill", def.fill || "currentColor");
      for (const [k, v] of Object.entries(def)) {
        if (k === "tag" || k === "fill") continue;
        shape.setAttribute(k, String(v));
      }
      svg.appendChild(shape);
    }
    return svg;
  }

  function setButtonSvg(button, iconNode) {
    button.replaceChildren(iconNode);
  }

  // Exact 1-to-1 morphable YouTube 2026 Delhi Play <-> Pause paths (viewBox 0 0 36 36)
  const DELHI_PLAY_PATH =
    "M 17 8.6 L 10.89 4.99 C 9.39 4.11 7.5 5.19 7.5 6.93 C 7.5 6.93 7.5 6.93 7.5 6.93 L 7.5 29.06 C 7.5 30.8 9.39 31.88 10.89 31 C 10.89 31 10.89 31 10.89 31 L 17 27.4 C 17 27.4 17 27.4 17 27.4 C 17 27.4 17 27.4 17 27.4 L 17 8.6 C 17 8.6 17 8.6 17 8.6 C 17 8.6 17 8.6 17 8.6 Z M 17 8.6 L 17 8.6 C 17 8.6 17 8.6 17 8.6 C 17 8.6 17 8.6 17 8.6 V 27.4 C 17 27.4 17 27.4 17 27.4 C 17 27.4 17 27.4 17 27.4 L 33 18 C 33 18 33 18 33 18 C 33 18 33 18 33 18 V 18 L 17 8.6 C 17 8.6 17 8.6 17 8.6 C 17 8.6 17 8.6 17 8.6 Z";
  const DELHI_PAUSE_PATH =
    "M 12.75 4.5 L 9.75 4.5 C 9.15 4.5 8.58 4.73 8.15 5.15 C 7.73 5.58 7.5 6.15 7.5 6.75 L 7.5 29.25 C 7.5 29.84 7.73 30.41 8.15 30.84 C 8.58 31.26 9.15 31.5 9.75 31.5 L 12.75 31.5 C 13.34 31.5 13.91 31.26 14.34 30.84 C 14.76 30.41 15 29.84 15 29.25 L 15 6.75 C 15 6.15 14.76 5.58 14.34 5.15 C 13.91 4.73 13.34 4.5 12.75 4.5 Z M 26.25 4.5 L 23.25 4.5 C 22.65 4.5 22.08 4.73 21.65 5.15 C 21.23 5.58 21 6.15 21 6.75 V 29.25 C 21 29.84 21.23 30.41 21.65 30.84 C 22.08 31.26 22.65 31.5 23.25 31.5 L 26.25 31.5 C 26.84 31.5 27.41 31.26 27.84 30.84 C 28.26 30.41 28.5 29.84 28.5 29.25 V 6.75 L 28.5 6.75 C 28.5 6.15 28.26 5.58 27.84 5.15 C 27.41 4.73 26.84 4.5 26.25 4.5 Z";
  const DELHI_REPLAY_PATH =
    "M11.29 2.92C14.85 1.33 18.87 1.06 22.61 2.15L22.96 2.26C26.56 3.40 29.67 5.74 31.75 8.89L31.95 9.19C33.90 12.28 34.77 15.93 34.42 19.56L34.38 19.93C34.04 22.79 32.96 25.51 31.25 27.83C29.53 30.14 27.23 31.97 24.59 33.12C21.95 34.27 19.05 34.71 16.18 34.40C13.32 34.08 10.59 33.02 8.26 31.32L7.97 31.10C4.87 28.73 2.71 25.33 1.88 21.52L3.34 21.20L4.81 20.88C5.49 24.00 7.25 26.77 9.79 28.72L10.27 29.07C12.19 30.40 14.41 31.22 16.74 31.44C19.06 31.65 21.40 31.27 23.53 30.31C25.66 29.35 27.50 27.86 28.88 25.98C30.26 24.10 31.13 21.89 31.40 19.58L31.46 18.98C31.68 16.00 30.90 13.03 29.25 10.54C27.60 8.05 25.17 6.18 22.34 5.22L21.77 5.04C19.02 4.23 16.08 4.33 13.38 5.31C10.68 6.29 8.37 8.11 6.77 10.5H10.5L10.65 10.50C11.03 10.54 11.38 10.73 11.63 11.02C11.88 11.31 12.01 11.69 11.99 12.07C11.97 12.46 11.81 12.82 11.53 13.08C11.25 13.35 10.88 13.49 10.5 13.5H1.5V4.5L1.50 4.34C1.54 3.97 1.71 3.63 1.99 3.38C2.27 3.13 2.62 3.00 3 3.00C3.37 3.00 3.72 3.13 4.00 3.38C4.28 3.63 4.45 3.97 4.49 4.34L4.5 4.5V8.51C6.21 6.07 8.56 4.13 11.29 2.92ZM24 18L15 12.75V23.25L24 18Z";

  // Pre-parsed templates for 60fps Play <-> Pause SVG morph
  function parseMorphPath(d) {
    const tokens = [];
    const nums = [];
    const re = /-?\d*\.?\d+/g;
    let last = 0;
    let m;
    while ((m = re.exec(d))) {
      tokens.push(d.slice(last, m.index));
      nums.push(parseFloat(m[0]));
      last = m.index + m[0].length;
    }
    tokens.push(d.slice(last));
    return { tokens, nums };
  }

  const PLAY_PARSED = parseMorphPath(DELHI_PLAY_PATH);
  const PAUSE_PARSED = parseMorphPath(DELHI_PAUSE_PATH);

  function buildInterpolatedPlayPath(t) {
    // t = 0 -> Play, t = 1 -> Pause
    const { tokens, nums: a } = PLAY_PARSED;
    const b = PAUSE_PARSED.nums;
    let out = tokens[0];
    for (let i = 0; i < a.length; i++) {
      const val = a[i] + (b[i] - a[i]) * t;
      out += val.toFixed(2) + tokens[i + 1];
    }
    return out;
  }

  function easeOutDelhi(x) {
    return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  }

  // Exact YouTube 2026 Delhi SVG Icons
  const VOL_SPEAKER_SOLID =
    "M 11.60 2.08 L 11.48 2.14 L 3.91 6.68 C 3.02 7.21 2.28 7.97 1.77 8.87 C 1.26 9.77 1.00 10.79 1 11.83 V 12.16 L 1.01 12.56 C 1.07 13.52 1.37 14.46 1.87 15.29 C 2.38 16.12 3.08 16.81 3.91 17.31 L 11.48 21.85 C 11.63 21.94 11.80 21.99 11.98 21.99 C 12.16 22.00 12.33 21.95 12.49 21.87 C 12.64 21.78 12.77 21.65 12.86 21.50 C 12.95 21.35 13 21.17 13 21 V 3 C 12.99 2.83 12.95 2.67 12.87 2.52 C 12.80 2.37 12.68 2.25 12.54 2.16 C 12.41 2.07 12.25 2.01 12.08 2.00 C 11.92 1.98 11.75 2.01 11.60 2.08 Z";
  const VOL_RIPPLE_SM =
    "M 15.53 7.05 C 15.35 7.22 15.25 7.45 15.24 7.70 C 15.23 7.95 15.31 8.19 15.46 8.38 L 15.53 8.46 L 15.70 8.64 C 16.09 9.06 16.39 9.55 16.61 10.08 L 16.70 10.31 C 16.90 10.85 17 11.42 17 12 L 16.99 12.24 C 16.96 12.73 16.87 13.22 16.70 13.68 L 16.61 13.91 C 16.36 14.51 15.99 15.07 15.53 15.53 C 15.35 15.72 15.25 15.97 15.26 16.23 C 15.26 16.49 15.37 16.74 15.55 16.92 C 15.73 17.11 15.98 17.21 16.24 17.22 C 16.50 17.22 16.76 17.12 16.95 16.95 C 17.6 16.29 18.11 15.52 18.46 14.67 L 18.59 14.35 C 18.82 13.71 18.95 13.03 18.99 12.34 L 19 12 C 18.99 11.19 18.86 10.39 18.59 9.64 L 18.46 9.32 C 18.15 8.57 17.72 7.89 17.18 7.3 L 16.95 7.05 L 16.87 6.98 C 16.68 6.82 16.43 6.74 16.19 6.75 C 15.94 6.77 15.71 6.87 15.53 7.05";
  const VOL_RIPPLE_LG =
    "M18.36 4.22C18.18 4.39 18.08 4.62 18.07 4.87C18.05 5.12 18.13 5.36 18.29 5.56L18.36 5.63L18.66 5.95C19.36 6.72 19.91 7.60 20.31 8.55L20.47 8.96C20.82 9.94 21 10.96 21 11.99L20.98 12.44C20.94 13.32 20.77 14.19 20.47 15.03L20.31 15.44C19.86 16.53 19.19 17.52 18.36 18.36C18.17 18.55 18.07 18.80 18.07 19.07C18.07 19.33 18.17 19.59 18.36 19.77C18.55 19.96 18.80 20.07 19.07 20.07C19.33 20.07 19.59 19.96 19.77 19.77C20.79 18.75 21.61 17.54 22.16 16.20L22.35 15.70C22.72 14.68 22.93 13.62 22.98 12.54L23 12C22.99 10.73 22.78 9.48 22.35 8.29L22.16 7.79C21.67 6.62 20.99 5.54 20.15 4.61L19.77 4.22L19.70 4.15C19.51 3.99 19.26 3.91 19.02 3.93C18.77 3.94 18.53 4.04 18.36 4.22 Z";
  const VOL_MUTE_HOLLOW_X =
    "M11.60 2.08L11.48 2.14L3.91 6.68C3.02 7.21 2.28 7.97 1.77 8.87C1.26 9.77 1.00 10.79 1 11.83V12.16L1.01 12.56C1.07 13.52 1.37 14.46 1.87 15.29C2.38 16.12 3.08 16.81 3.91 17.31L11.48 21.85C11.63 21.94 11.80 21.99 11.98 21.99C12.16 22.00 12.33 21.95 12.49 21.87C12.64 21.78 12.77 21.65 12.86 21.50C12.95 21.35 13 21.17 13 21V3C12.99 2.83 12.95 2.67 12.87 2.52C12.80 2.37 12.68 2.25 12.54 2.16C12.41 2.07 12.25 2.01 12.08 2.00C11.92 1.98 11.75 2.01 11.60 2.08ZM4.94 8.4V8.40L11 4.76V19.23L4.94 15.6C4.38 15.26 3.92 14.80 3.58 14.25C3.24 13.70 3.05 13.07 3.00 12.43L3 12.17V11.83C2.99 11.14 3.17 10.46 3.51 9.86C3.85 9.25 4.34 8.75 4.94 8.4ZM21.29 8.29L19 10.58L16.70 8.29L16.63 8.22C16.43 8.07 16.19 7.99 15.95 8.00C15.70 8.01 15.47 8.12 15.29 8.29C15.12 8.47 15.01 8.70 15.00 8.95C14.99 9.19 15.07 9.43 15.22 9.63L15.29 9.70L17.58 12L15.29 14.29C15.19 14.38 15.12 14.49 15.06 14.61C15.01 14.73 14.98 14.87 14.98 15.00C14.98 15.13 15.01 15.26 15.06 15.39C15.11 15.51 15.18 15.62 15.28 15.71C15.37 15.81 15.48 15.88 15.60 15.93C15.73 15.98 15.86 16.01 15.99 16.01C16.12 16.01 16.26 15.98 16.38 15.93C16.50 15.87 16.61 15.80 16.70 15.70L19 13.41L21.29 15.70L21.36 15.77C21.56 15.93 21.80 16.01 22.05 15.99C22.29 15.98 22.53 15.88 22.70 15.70C22.88 15.53 22.98 15.29 22.99 15.05C23.00 14.80 22.93 14.56 22.77 14.36L22.70 14.29L20.41 12L22.70 9.70C22.80 9.61 22.87 9.50 22.93 9.38C22.98 9.26 23.01 9.12 23.01 8.99C23.01 8.86 22.98 8.73 22.93 8.60C22.88 8.48 22.81 8.37 22.71 8.28C22.62 8.18 22.51 8.11 22.39 8.06C22.26 8.01 22.13 7.98 22.00 7.98C21.87 7.98 21.73 8.01 21.61 8.06C21.49 8.12 21.38 8.19 21.29 8.29Z";

  const ICONS = {
    play: () => svgIcon([{ d: DELHI_PLAY_PATH }], "0 0 36 36", 36),
    pause: () => svgIcon([{ d: DELHI_PAUSE_PATH }], "0 0 36 36", 36),
    replay: () => svgIcon([{ d: DELHI_REPLAY_PATH }], "0 0 36 36", 36),
    volHigh: () =>
      svgIcon([{ d: VOL_SPEAKER_SOLID }, { d: VOL_RIPPLE_SM }, { d: VOL_RIPPLE_LG }], "0 0 24 24", 24),
    volLow: () => svgIcon([{ d: VOL_SPEAKER_SOLID }, { d: VOL_RIPPLE_SM }], "0 0 24 24", 24),
    volMute: () => svgIcon([{ d: VOL_MUTE_HOLLOW_X }], "0 0 24 24", 24),
    captions: () =>
      svgIcon(
        [
          {
            d: "M21.20 3.01L21 3H3L2.79 3.01C2.30 3.06 1.84 3.29 1.51 3.65C1.18 4.02 .99 4.50 1 5V19L1.01 19.20C1.05 19.66 1.26 20.08 1.58 20.41C1.91 20.73 2.33 20.94 2.79 20.99L3 21H21L21.20 20.98C21.66 20.94 22.08 20.73 22.41 20.41C22.73 20.08 22.94 19.66 22.99 19.20L23 19V5C23.00 4.50 22.81 4.02 22.48 3.65C22.15 3.29 21.69 3.06 21.20 3.01ZM3 19V5H21V19H3ZM6.97 8.34C6.42 8.64 5.96 9.09 5.64 9.63L5.50 9.87C5.16 10.53 4.99 11.26 5 12L5.00 12.27C5.04 12.92 5.21 13.55 5.50 14.12L5.64 14.36C5.96 14.90 6.42 15.35 6.97 15.65L7.21 15.77C7.79 16.01 8.43 16.06 9.03 15.91L9.29 15.83C9.88 15.61 10.39 15.23 10.77 14.73C10.93 14.53 11.00 14.27 10.97 14.02C10.94 13.77 10.82 13.53 10.63 13.37C10.44 13.20 10.19 13.11 9.93 13.12C9.68 13.13 9.44 13.24 9.26 13.43L9.19 13.50C9.05 13.70 8.85 13.85 8.62 13.94L8.54 13.97C8.35 14.02 8.16 14.00 7.99 13.92L7.91 13.88C7.67 13.75 7.48 13.56 7.35 13.32L7.28 13.20C7.11 12.88 7.02 12.52 7.00 12.16L7 12C6.99 11.58 7.09 11.16 7.28 10.79L7.35 10.67C7.48 10.43 7.67 10.24 7.91 10.11C8.10 10.00 8.32 9.97 8.54 10.02L8.62 10.05C8.81 10.12 8.98 10.24 9.11 10.39L9.19 10.49L9.26 10.57C9.43 10.74 9.66 10.85 9.91 10.87C10.15 10.89 10.40 10.81 10.59 10.66C10.79 10.51 10.92 10.29 10.96 10.05C11.01 9.80 10.96 9.55 10.83 9.34L10.77 9.26L10.60 9.05C10.24 8.65 9.79 8.35 9.29 8.16L9.03 8.08C8.34 7.91 7.60 8.00 6.97 8.34ZM14.97 8.34C14.42 8.64 13.96 9.09 13.64 9.63L13.50 9.87C13.16 10.53 12.99 11.26 13 12L13.00 12.27C13.04 12.92 13.21 13.55 13.50 14.12L13.64 14.36C13.96 14.90 14.42 15.35 14.97 15.65L15.21 15.77C15.79 16.01 16.43 16.06 17.03 15.91L17.29 15.83C17.88 15.61 18.39 15.23 18.77 14.73C18.93 14.53 19.00 14.27 18.97 14.02C18.94 13.77 18.82 13.53 18.63 13.37C18.44 13.20 18.19 13.11 17.93 13.12C17.68 13.13 17.44 13.24 17.26 13.43L17.19 13.50C17.05 13.70 16.85 13.85 16.62 13.94L16.54 13.97C16.35 14.02 16.16 14.00 15.99 13.92L15.91 13.88C15.67 13.75 15.48 13.56 15.35 13.32L15.28 13.20C15.11 12.88 15.02 12.52 15.00 12.16L15 12C14.99 11.58 15.09 11.16 15.28 10.79L15.35 10.67C15.48 10.43 15.67 10.24 15.91 10.11C16.10 10.00 16.32 9.97 16.54 10.02L16.62 10.05C16.81 10.12 16.98 10.24 17.11 10.39L17.19 10.49L17.26 10.57C17.43 10.74 17.66 10.85 17.91 10.87C18.15 10.89 18.40 10.81 18.59 10.66C18.79 10.51 18.92 10.29 18.96 10.05C19.01 9.80 18.96 9.55 18.83 9.34L18.77 9.26L18.60 9.05C18.24 8.65 17.79 8.35 17.29 8.16L17.03 8.08C16.34 7.91 15.60 8.00 14.97 8.34Z"
          }
        ],
        "0 0 24 24",
        24
      ),
    settings: () =>
      svgIcon(
        [
          {
            d: "M12.84 1H11.15C10.72 .99 10.30 1.14 9.95 1.40C9.60 1.66 9.35 2.02 9.23 2.44L9.19 2.61C9.11 3.00 8.96 3.38 8.73 3.71C8.51 4.04 8.22 4.33 7.89 4.55L7.75 4.64C7.37 4.85 6.96 4.98 6.53 5.02C6.11 5.06 5.68 5.01 5.27 4.87C4.86 4.73 4.42 4.73 4.00 4.86C3.59 5.00 3.23 5.26 2.99 5.62L2.89 5.77L2.05 7.23C1.82 7.63 1.73 8.10 1.81 8.55C1.88 9.01 2.12 9.43 2.47 9.73L2.58 9.84C3.15 10.39 3.50 11.15 3.50 12L3.49 12.16C3.47 12.56 3.37 12.95 3.19 13.31C3.01 13.67 2.77 13.99 2.47 14.26C2.12 14.56 1.88 14.98 1.81 15.43C1.73 15.89 1.82 16.36 2.05 16.76L2.89 18.22L2.99 18.37C3.24 18.73 3.59 18.99 4.01 19.13C4.42 19.26 4.86 19.26 5.27 19.12L5.42 19.07C5.81 18.96 6.21 18.93 6.61 18.98C7.01 19.03 7.40 19.15 7.75 19.36L7.89 19.44C8.22 19.66 8.51 19.95 8.73 20.28C8.96 20.61 9.11 20.99 9.19 21.38C9.28 21.84 9.52 22.24 9.88 22.54C10.24 22.83 10.69 23.00 11.15 23H12.84C13.30 23.00 13.75 22.83 14.11 22.54C14.47 22.24 14.71 21.84 14.80 21.38C14.89 20.96 15.06 20.56 15.31 20.21C15.55 19.86 15.88 19.57 16.25 19.36L16.39 19.28C16.75 19.10 17.14 18.99 17.54 18.96C17.94 18.94 18.34 18.99 18.72 19.12L18.89 19.17C19.31 19.27 19.75 19.24 20.15 19.07C20.55 18.90 20.88 18.60 21.10 18.23L21.95 16.76C22.18 16.36 22.26 15.89 22.19 15.43C22.11 14.98 21.88 14.56 21.53 14.26C21.23 13.99 20.98 13.67 20.80 13.31C20.63 12.95 20.52 12.56 20.50 12.16L20.50 12C20.50 11.57 20.59 11.14 20.77 10.75C20.94 10.36 21.20 10.01 21.53 9.73C21.88 9.43 22.11 9.01 22.19 8.55C22.26 8.10 22.18 7.63 21.95 7.23L21.10 5.76C20.88 5.39 20.55 5.09 20.15 4.92C19.76 4.75 19.31 4.72 18.89 4.82L18.72 4.87C18.34 5.00 17.94 5.05 17.54 5.03C17.14 5.00 16.75 4.89 16.4 4.71L16.25 4.63C15.88 4.42 15.56 4.13 15.31 3.78C15.06 3.43 14.89 3.03 14.80 2.61C14.71 2.15 14.47 1.74 14.11 1.45C13.75 1.16 13.30 .99 12.84 1ZM11.15 3H12.84C12.98 3.70 13.26 4.36 13.68 4.94C14.09 5.52 14.63 6.01 15.25 6.37C15.87 6.72 16.55 6.94 17.26 7.01C17.97 7.08 18.69 6.99 19.37 6.76L20.21 8.23C19.67 8.69 19.24 9.27 18.94 9.92C18.65 10.57 18.50 11.28 18.5 12C18.50 12.71 18.65 13.42 18.95 14.07C19.24 14.72 19.67 15.29 20.21 15.76L19.37 17.23C18.69 16.99 17.97 16.91 17.26 16.98C16.55 17.05 15.86 17.27 15.25 17.63C14.63 17.98 14.09 18.47 13.68 19.05C13.26 19.63 12.98 20.29 12.84 21H11.15C11.01 20.29 10.73 19.63 10.31 19.05C9.90 18.47 9.36 17.98 8.75 17.62C8.13 17.27 7.44 17.05 6.73 16.98C6.02 16.91 5.30 16.99 4.62 17.23L3.78 15.76C4.32 15.29 4.75 14.71 5.05 14.06C5.34 13.41 5.49 12.71 5.5 12C5.50 11.28 5.34 10.57 5.05 9.92C4.75 9.27 4.32 8.69 3.78 8.23L4.62 6.76C5.30 7.00 6.02 7.08 6.73 7.01C7.44 6.94 8.13 6.72 8.75 6.37C9.36 6.01 9.90 5.52 10.31 4.94C10.73 4.36 11.01 3.70 11.15 3ZM12.00 8C10.94 8 9.92 8.42 9.17 9.17C8.42 9.92 8.00 10.93 8.00 12C8.00 13.06 8.42 14.07 9.17 14.82C9.92 15.57 10.94 16 12.00 16C13.06 16 14.08 15.57 14.83 14.82C15.58 14.07 16.00 13.06 16.00 12C16.00 10.93 15.58 9.92 14.83 9.17C14.08 8.42 13.06 8 12.00 8ZM12.00 10H12L12.20 10.01C12.69 10.06 13.15 10.29 13.48 10.65C13.81 11.02 14.00 11.50 14 12L13.99 12.20C13.95 12.58 13.80 12.95 13.55 13.25C13.31 13.55 12.98 13.78 12.62 13.90C12.25 14.02 11.85 14.03 11.48 13.93C11.11 13.83 10.77 13.62 10.51 13.34C10.25 13.05 10.08 12.69 10.02 12.31C9.96 11.93 10.01 11.54 10.17 11.18C10.32 10.83 10.58 10.53 10.91 10.32C11.23 10.11 11.61 10.00 12 10"
          }
        ],
        "0 0 24 24",
        24
      ),
    theater: () =>
      svgIcon(
        [
          {
            d: "M21.20 3.01L21 3H3L2.79 3.01C2.30 3.06 1.84 3.29 1.51 3.65C1.18 4.02 .99 4.50 1 5V19L1.01 19.20C1.05 19.66 1.26 20.08 1.58 20.41C1.91 20.73 2.33 20.94 2.79 20.99L3 21H21L21.20 20.98C21.66 20.94 22.08 20.73 22.41 20.41C22.73 20.08 22.94 19.66 22.99 19.20L23 19V5C23.00 4.50 22.81 4.02 22.48 3.65C22.15 3.29 21.69 3.06 21.20 3.01ZM3 15V5H21V15H3ZM7.87 6.72L7.79 6.79L4.58 10L7.79 13.20C7.88 13.30 7.99 13.37 8.11 13.43C8.23 13.48 8.37 13.51 8.50 13.51C8.63 13.51 8.76 13.48 8.89 13.43C9.01 13.38 9.12 13.31 9.21 13.21C9.31 13.12 9.38 13.01 9.43 12.89C9.48 12.76 9.51 12.63 9.51 12.50C9.51 12.37 9.48 12.23 9.43 12.11C9.37 11.99 9.30 11.88 9.20 11.79L7.41 10L9.20 8.20L9.27 8.13C9.42 7.93 9.50 7.69 9.48 7.45C9.47 7.20 9.36 6.97 9.19 6.80C9.02 6.63 8.79 6.52 8.54 6.51C8.30 6.49 8.06 6.57 7.87 6.72ZM14.79 6.79C14.60 6.98 14.50 7.23 14.50 7.5C14.50 7.76 14.60 8.01 14.79 8.20L16.58 10L14.79 11.79L14.72 11.86C14.57 12.06 14.49 12.30 14.50 12.54C14.51 12.79 14.62 13.02 14.79 13.20C14.97 13.37 15.20 13.48 15.45 13.49C15.69 13.50 15.93 13.42 16.13 13.27L16.20 13.20L19.41 10L16.20 6.79C16.01 6.60 15.76 6.50 15.5 6.50C15.23 6.50 14.98 6.60 14.79 6.79ZM3 19V17H21V19H3Z"
          }
        ],
        "0 0 24 24",
        24
      ),
    theaterExit: () =>
      svgIcon(
        [
          {
            d: "M21.20 3.01L21 3H3L2.79 3.01C2.30 3.06 1.84 3.29 1.51 3.65C1.18 4.02 .99 4.50 1 5V19L1.01 19.20C1.05 19.66 1.26 20.08 1.58 20.41C1.91 20.73 2.33 20.94 2.79 20.99L3 21H21L21.20 20.98C21.66 20.94 22.08 20.73 22.41 20.41C22.73 20.08 22.94 19.66 22.99 19.20L23 19V5C23.00 4.50 22.81 4.02 22.48 3.65C22.15 3.29 21.69 3.06 21.20 3.01ZM3 15V5H21V15H3ZM16.87 6.72H16.86L16.79 6.79L13.58 10L16.79 13.20C16.88 13.30 16.99 13.37 17.11 13.43C17.23 13.48 17.37 13.51 17.50 13.51C17.63 13.51 17.76 13.48 17.89 13.43C18.01 13.38 18.12 13.31 18.21 13.21C18.31 13.12 18.38 13.01 18.43 12.89C18.48 12.76 18.51 12.63 18.51 12.50C18.51 12.37 18.48 12.23 18.43 12.11C18.37 11.99 18.30 11.88 18.20 11.79L16.41 10L18.20 8.20L18.27 8.13C18.42 7.93 18.50 7.69 18.49 7.45C18.47 7.20 18.37 6.97 18.20 6.79C18.02 6.62 17.79 6.52 17.55 6.50C17.30 6.49 17.06 6.57 16.87 6.72ZM5.79 6.79C5.60 6.98 5.50 7.23 5.50 7.5C5.50 7.76 5.60 8.01 5.79 8.20L7.58 10L5.79 11.79L5.72 11.86C5.57 12.06 5.49 12.30 5.50 12.54C5.51 12.79 5.62 13.02 5.79 13.20C5.97 13.37 6.20 13.48 6.45 13.49C6.69 13.50 6.93 13.42 7.13 13.27L7.20 13.20L10.41 10L7.20 6.79C7.01 6.60 6.76 6.50 6.5 6.50C6.23 6.50 5.98 6.60 5.79 6.79ZM3 19V17H21V19H3Z"
          }
        ],
        "0 0 24 24",
        24
      ),
    fullscreen: () =>
      svgIcon(
        [
          {
            d: "M10 3H3V10C3 10.26 3.10 10.51 3.29 10.70C3.48 10.89 3.73 11 4 11C4.26 11 4.51 10.89 4.70 10.70C4.89 10.51 5 10.26 5 10V6.41L9.29 10.70L9.36 10.77C9.56 10.92 9.80 11.00 10.04 10.99C10.29 10.98 10.52 10.87 10.70 10.70C10.87 10.52 10.98 10.29 10.99 10.04C11.00 9.80 10.92 9.56 10.77 9.36L10.70 9.29L6.41 5H10C10.26 5 10.51 4.89 10.70 4.70C10.89 4.51 11 4.26 11 4C11 3.73 10.89 3.48 10.70 3.29C10.51 3.10 10.26 3 10 3ZM20 13C19.73 13 19.48 13.10 19.29 13.29C19.10 13.48 19 13.73 19 14V17.58L14.70 13.29L14.63 13.22C14.43 13.07 14.19 12.99 13.95 13.00C13.70 13.01 13.47 13.12 13.29 13.29C13.12 13.47 13.01 13.70 13.00 13.95C12.99 14.19 13.07 14.43 13.22 14.63L13.29 14.70L17.58 19H14C13.73 19 13.48 19.10 13.29 19.29C13.10 19.48 13 19.73 13 20C13 20.26 13.10 20.51 13.29 20.70C13.48 20.89 13.73 21 14 21H21V14C21 13.73 20.89 13.48 20.70 13.29C20.51 13.10 20.26 13 20 13Z"
          }
        ],
        "0 0 24 24",
        24
      ),
    fullscreenExit: () =>
      svgIcon(
        [
          {
            d: "M3.29 3.29C3.11 3.46 3.01 3.70 3.00 3.94C2.98 4.19 3.06 4.43 3.22 4.63L3.29 4.70L7.58 8.99H5C4.73 8.99 4.48 9.10 4.29 9.29C4.10 9.47 4 9.73 4 9.99C4 10.26 4.10 10.51 4.29 10.70C4.48 10.89 4.73 10.99 5 10.99H11V4.99C11 4.73 10.89 4.47 10.70 4.29C10.51 4.10 10.26 3.99 10 3.99C9.73 3.99 9.48 4.10 9.29 4.29C9.10 4.47 9 4.73 9 4.99V7.58L4.70 3.29L4.63 3.22C4.43 3.06 4.19 2.98 3.94 3.00C3.70 3.01 3.46 3.11 3.29 3.29ZM19 13H13V19C13 19.26 13.10 19.51 13.29 19.70C13.48 19.89 13.73 20 14 20C14.26 20 14.51 19.89 14.70 19.70C14.89 19.51 15 19.26 15 19V16.41L19.29 20.70L19.36 20.77C19.56 20.92 19.80 21.00 20.04 20.99C20.29 20.98 20.52 20.87 20.70 20.70C20.87 20.52 20.98 20.29 20.99 20.04C21.00 19.80 20.92 19.56 20.77 19.36L20.70 19.29L16.41 15H19C19.26 15 19.51 14.89 19.70 14.70C19.89 14.51 20 14.26 20 14C20 13.73 19.89 13.48 19.70 13.29C19.51 13.10 19.26 13 19 13Z"
          }
        ],
        "0 0 24 24",
        24
      ),
    pip: () =>
      svgIcon(
        [
          {
            d: "M21 3H3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 16H3V5h18v14Zm-2-8h-7a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1Z"
          }
        ],
        "0 0 24 24",
        24
      ),
    chevronRight: () =>
      svgIcon(
        [{ d: "M9.3 6.3a1 1 0 0 0 0 1.4L13.6 12l-4.3 4.3a1 1 0 1 0 1.4 1.4l5-5a1 1 0 0 0 0-1.4l-5-5a1 1 0 0 0-1.4 0Z" }],
        "0 0 24 24",
        16
      ),
    chevronLeft: () =>
      svgIcon(
        [{ d: "M14.7 6.3a1 1 0 0 1 0 1.4L10.4 12l4.3 4.3a1 1 0 1 1-1.4 1.4l-5-5a1 1 0 0 1 0-1.4l5-5a1 1 0 0 1 1.4 0Z" }],
        "0 0 24 24",
        16
      ),
    check: () =>
      svgIcon(
        [{ d: "M9.2 16.6 4.9 12.3a1 1 0 0 1 1.4-1.4l2.9 2.89 8.5-8.49a1 1 0 1 1 1.4 1.41l-9.2 9.2a1 1 0 0 1-1.4 0Z" }],
        "0 0 24 24",
        16
      ),
    speed: () =>
      svgIcon(
        [
          {
            d: "M12 1c1.44 0 2.87.28 4.21.83a11 11 0 0 1 3.45 2.27l-1.81 1.05A9 9 0 0 0 3 12a9 9 0 0 0 18-.00l-.01-.44a8.99 8.99 0 0 0-.14-1.20l1.81-1.05A11.00 11.00 0 0 1 10.51 22.9 11 11 0 0 1 12 1Zm7.08 6.25-7.96 3.25a1.74 1.74 0 1 0 1.73 2.99l6.8-5.26a.57.57 0 0 0-.56-.98Z"
          }
        ],
        "0 0 24 24",
        18
      ),
    quality: () =>
      svgIcon(
        [{ d: "M4 7h16v2H4V7Zm0 4h10v2H4v-2Zm0 4h16v2H4v-2Zm12-3 4 2-4 2v-4Z" }],
        "0 0 24 24",
        18
      )
  };

  // Animated Play <-> Pause morph SVG controller
  function createPlayMorphIcon() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 36 36");
    svg.setAttribute("width", "36");
    svg.setAttribute("height", "36");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("d", DELHI_PLAY_PATH);
    svg.appendChild(path);

    let currentT = 0; // 0 = play, 1 = pause
    let targetState = "play";
    let rafId = 0;

    function setState(nextState, { animate = true } = {}) {
      if (nextState === targetState) return;
      targetState = nextState;
      cancelAnimationFrame(rafId);

      if (nextState === "replay") {
        path.setAttribute("d", DELHI_REPLAY_PATH);
        return;
      }

      const goalT = nextState === "pause" ? 1 : 0;
      if (!animate) {
        currentT = goalT;
        path.setAttribute("d", goalT === 1 ? DELHI_PAUSE_PATH : DELHI_PLAY_PATH);
        return;
      }

      const startT = currentT;
      const startTime = performance.now();
      const durationMs = 190;

      function tick(now) {
        const raw = (now - startTime) / durationMs;
        const eased = easeOutDelhi(raw);
        currentT = startT + (goalT - startT) * eased;
        path.setAttribute(
          "d",
          raw >= 1 ? (goalT === 1 ? DELHI_PAUSE_PATH : DELHI_PLAY_PATH) : buildInterpolatedPlayPath(currentT)
        );
        if (raw < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          currentT = goalT;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    return { svg, setState };
  }

  // Animated Volume Speaker + Dual Ripple Wave SVG controller (exact Delhi math)
  function createVolumeIcon() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const speaker = document.createElementNS(SVG_NS, "path");
    speaker.setAttribute("fill", "currentColor");
    speaker.setAttribute("d", VOL_SPEAKER_SOLID);

    const rippleSm = document.createElementNS(SVG_NS, "path");
    rippleSm.setAttribute("fill", "currentColor");
    rippleSm.setAttribute("class", "ytlp-vol-ripple-sm");
    rippleSm.setAttribute("d", VOL_RIPPLE_SM);

    const rippleLg = document.createElementNS(SVG_NS, "path");
    rippleLg.setAttribute("fill", "currentColor");
    rippleLg.setAttribute("class", "ytlp-vol-ripple-lg");
    rippleLg.setAttribute("d", VOL_RIPPLE_LG);

    svg.append(speaker, rippleSm, rippleLg);

    let lastKey = "";
    function setVolume(volPct, muted) {
      const effective = muted ? 0 : Math.max(0, Math.min(100, volPct));
      const key = `${effective === 0 ? "m" : effective < 50 ? "l" : "h"}`;
      if (key === lastKey) return;
      lastKey = key;

      if (effective === 0) {
        speaker.setAttribute("d", VOL_MUTE_HOLLOW_X);
        rippleSm.setAttribute("transform", "translate(18, 12) scale(0) translate(-18, -12)");
        rippleLg.setAttribute("transform", "translate(22, 12) scale(0) translate(-22, -12)");
        rippleSm.style.opacity = "0";
        rippleLg.style.opacity = "0";
      } else if (effective < 50) {
        speaker.setAttribute("d", VOL_SPEAKER_SOLID);
        rippleSm.setAttribute("transform", "translate(18, 12) scale(1) translate(-18, -12)");
        rippleLg.setAttribute("transform", "translate(22, 12) scale(0) translate(-22, -12)");
        rippleSm.style.opacity = "1";
        rippleLg.style.opacity = "0";
      } else {
        speaker.setAttribute("d", VOL_SPEAKER_SOLID);
        rippleSm.setAttribute("transform", "translate(18, 12) scale(1) translate(-18, -12)");
        rippleLg.setAttribute("transform", "translate(22, 12) scale(1) translate(-22, -12)");
        rippleSm.style.opacity = "1";
        rippleLg.style.opacity = "1";
      }
    }

    return { svg, setVolume };
  }

  function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
  }

  // -------------------------------------------------------------------------
  // Player State & Controller
  // -------------------------------------------------------------------------

  let mp = null;
  let videoEl = null;
  let overlay = null;
  let idleTimer = null;
  let bezelTimer = null;
  let hasInitialSync = false;

  let isScrubbing = false;
  let scrubFraction = 1;
  let isDraggingVolume = false;
  let isHoveringChrome = false;
  let lastNonZeroVolume = 100;
  const QUALITY_HEIGHT = {
    tiny: 144,
    small: 240,
    medium: 360,
    large: 480,
    hd720: 720,
    hd1080: 1080,
    hd1440: 1440,
    hd2160: 2160,
    hd2880: 2880,
    highres: 4320
  };

  function readInitialMaxQuality() {
    try {
      const q = new URLSearchParams(location.search).get("ytlive_maxq") || "";
      if (q === "off") return "";
      if (QUALITY_HEIGHT[q]) return q;
    } catch {
      // ignore
    }
    return "";
  }

  let menuOpen = false;
  let menuView = "main"; // main | quality | speed | captions
  let maxQualityCap = readInitialMaxQuality();
  let qualityLockEnabled = Boolean(maxQualityCap);
  let lockedQuality = "";
  let userOverrodeQuality = false;
  let lastCapSignature = "";
  let lastCapAppliedAt = 0;
  let lastCapAttempts = 0;
  let chatCollapsed = false;
  let lastClickTime = 0;
  let lastClickPrevState = null;

  // Startup autoplay controller state
  let userControlledPlayback = false;
  let startupAutoplaySettled = false;
  let autoplayPlayingSince = 0;
  let autoplayPlayingStartTime = 0;
  let autoplayMutedFallback = false;
  let testingParentUnmute = false;
  let preFallbackVolume = 100;
  let autoplayTimers = [];
  let startupBurstStartedAt = 0;
  let lastPlayAttemptAt = 0;
  let bufferedPausedSince = 0;
  let wasAdActive = false;
  let ytVolumeRestoreTimer = null;
  let moviePlayerPoll = null;
  const boundVideos = new WeakSet();

  // Startup live-edge sync controller state
  const MAX_LIVE_SYNC_ATTEMPTS = 4;
  const LIVE_SYNC_RETRY_COOLDOWN_MS = 1400;
  const LIVE_SYNC_SEEKING_GRACE_MS = 2500;
  const LIVE_SYNC_SETTLE_AT_HEAD_MS = 1600;
  const LIVE_SYNC_MAX_PLAYING_MS = 9000;
  const LIVE_SYNC_INITIAL_BEHIND_SEC = 15;
  const LIVE_SYNC_POST_SEEK_BEHIND_SEC = 45;
  const LIVE_SYNC_BUFFERING_ZERO_DELAY_MS = 700;

  let userOverrodeLivePosition = false;
  let startupLiveSyncSettled = false;
  let liveSyncAtHeadSince = 0;
  let liveSyncAtHeadStartTime = 0;
  let liveSyncPlayingSince = 0;
  let liveSyncPlayingStartTime = 0;
  let liveSyncBufferingBehindSince = 0;
  let liveSyncHadPlaying = false;
  let liveSyncAttempts = 0;
  let lastLiveSyncSeekAt = 0;

  const ui = {};

  function safeCall(fn, fallback = null) {
    try {
      return fn();
    } catch {
      return fallback;
    }
  }

  function getActiveVideo() {
    if (videoEl && videoEl.isConnected) return videoEl;
    videoEl = mp?.querySelector?.("video.html5-main-video") || mp?.querySelector?.("video") || null;
    return videoEl;
  }

  function getPlayerState() {
    const v = getActiveVideo();
    if (v) {
      if (v.ended) return 0;
      if (!v.paused) {
        return v.readyState < 3 ? 3 : 1;
      }
      if (v.currentTime > 0 || v.readyState >= 2) {
        return 2;
      }
    }
    const ps = safeCall(() => mp?.getPlayerState?.(), -1);
    return typeof ps === "number" ? ps : -1;
  }

  function isVisibleElement(node) {
    if (!node) return false;
    const style = safeCall(() => getComputedStyle(node), null);
    if (style && (style.display === "none" || style.visibility === "hidden" || style.opacity === "0")) {
      return false;
    }
    if (node.offsetWidth > 0 || node.offsetHeight > 0) return true;
    const rects = safeCall(() => node.getClientRects?.(), null);
    return Boolean(rects && rects.length > 0);
  }

  function isAdActive() {
    if (!mp) return false;
    if (mp.classList.contains("ad-showing") || mp.classList.contains("ad-interrupting")) {
      return true;
    }
    const adNode = mp.querySelector(".ytp-ad-skip-button, .ytp-skip-ad-button, .ytp-ad-player-overlay-layout");
    return isVisibleElement(adNode);
  }

  function isErrorActive() {
    if (!mp) return false;
    const errNode =
      mp.querySelector(".ytp-error, .ytp-embed-error") ||
      document.querySelector(".player-unavailable, [class*='ErrorScreen']");
    return isVisibleElement(errNode);
  }

  function isProtectedNativeNode(node) {
    if (!node || node.nodeType !== 1) return true;
    const tag = node.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" || tag === "VIDEO") return true;
    if (node.id === "ytlivePlayerOverlay") return true;
    const cls = String(node.className || "");
    if (
      cls.includes("html5-video-container") ||
      cls.includes("ytp-caption") ||
      cls.includes("video-ads") ||
      cls.includes("ytp-ad-") ||
      cls.includes("ytp-error") ||
      cls.includes("ytp-embed-error") ||
      cls.includes("player-unavailable")
    ) {
      return true;
    }
    if (
      node.querySelector(
        "video.html5-main-video, .ytp-caption-window-container, .ytp-ad-skip-button, .ytp-skip-ad-button, .ytp-error, .ytp-embed-error"
      )
    ) {
      return true;
    }
    return false;
  }

  function hideExtraEmbedOverlays() {
    if (!mp) return;

    // 1. Walk up from #movie_player to document.body and hide all non-player sibling chrome (e.g. ytembeds UI)
    let cur = mp;
    while (cur && cur.parentElement && cur !== document.body) {
      const parent = cur.parentElement;
      for (const sibling of Array.from(parent.children)) {
        if (sibling === cur || isProtectedNativeNode(sibling)) continue;
        if (sibling.getAttribute("data-ytlive-hide") !== "1") {
          sibling.setAttribute("data-ytlive-hide", "1");
        }
      }
      cur = parent;
    }

    // 2. Inside #movie_player, keep ONLY video container, captions, ads, and error screens
    for (const child of Array.from(mp.children)) {
      if (isProtectedNativeNode(child)) continue;
      if (child.getAttribute("data-ytlive-hide") !== "1") {
        child.setAttribute("data-ytlive-hide", "1");
      }
    }
  }

  function showControlsTemporarily(delayMs = 2600) {
    if (!overlay) return;
    overlay.classList.add("is-visible");
    overlay.classList.remove("is-idle");
    document.documentElement.classList.add("ytlive-chrome-visible");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (menuOpen || isScrubbing || isDraggingVolume || isHoveringChrome) return;
      const ps = getPlayerState();
      if (ps === 1 || ps === 3) {
        overlay.classList.remove("is-visible");
        overlay.classList.add("is-idle");
        document.documentElement.classList.remove("ytlive-chrome-visible");
      }
    }, delayMs);
  }

  function flashBezel(iconFn, text = "") {
    if (!ui.bezel) return;
    ui.bezel.replaceChildren();
    if (iconFn) ui.bezel.appendChild(iconFn());
    if (text) {
      const span = el("span");
      span.textContent = text;
      ui.bezel.appendChild(span);
    }
    ui.bezel.classList.remove("is-popping");
    void ui.bezel.offsetWidth;
    ui.bezel.classList.add("is-popping");
    clearTimeout(bezelTimer);
    bezelTimer = setTimeout(() => {
      ui.bezel?.classList.remove("is-popping");
    }, 580);
  }

  function isLiveStream() {
    const vd = safeCall(() => mp?.getVideoData?.(), null);
    if (vd && typeof vd.isLive === "boolean") return vd.isLive;
    return true;
  }

  function getConfirmedLiveStatus() {
    const vd = safeCall(() => mp?.getVideoData?.(), null);
    if (vd && typeof vd.isLive === "boolean") {
      return vd.isLive ? "live" : "vod";
    }
    return "unknown";
  }

  function getTimingInfo() {
    const live = isLiveStream();
    const prog = safeCall(() => mp?.getProgressState?.(), null);

    let start = 0;
    let end = 0;
    let current = 0;
    let loaded = 0;
    let isAtHeadFlag = null;

    if (prog && typeof prog === "object") {
      const sStart = Number(prog.seekableStart);
      const sEnd = Number(prog.seekableEnd);
      const pDur = Number(prog.duration);
      const pCur = Number(prog.current);
      const pLoaded = Number(prog.loaded);

      end = Number.isFinite(sEnd) && sEnd > 0 ? sEnd : Number.isFinite(pDur) && pDur > 0 ? pDur : 0;
      start = live && Number.isFinite(sStart) && sStart >= 0 && sStart < end ? sStart : 0;
      if (Number.isFinite(pCur) && pCur >= 0) {
        current = pCur;
      }
      loaded = Number.isFinite(pLoaded) && pLoaded > 0 ? pLoaded : 0;
      if (typeof prog.isAtLiveHead === "boolean") {
        isAtHeadFlag = prog.isAtLiveHead;
      }
    }

    if (end <= 0) {
      end = Number(safeCall(() => mp?.getDuration?.(), 0)) || 0;
    }
    if (current <= 0) {
      const apiCur = Number(safeCall(() => mp?.getCurrentTime?.(), 0)) || 0;
      const ps = getPlayerState();
      const unstarted = ps === -1 || ps === 5;
      if (apiCur > 0) {
        current = apiCur;
      } else if (live && end > 0 && (unstarted || isAtHeadFlag === true)) {
        current = end;
      }
    }

    const windowSpan = Math.max(0, end - start);
    if (live && windowSpan > 60 && current < start - 5) {
      current = end;
    }
    current = Math.max(start, Math.min(end, current));

    const seekable = windowSpan > 5;
    const behind = live && seekable ? Math.max(0, end - current) : 0;
    const atLiveEdge = !seekable || (isAtHeadFlag === true && behind <= 30) || behind <= 15;

    let buffered = Number(safeCall(() => mp?.getVideoLoadedFraction?.(), 0)) || 0;
    if (loaded > 0 && seekable) {
      buffered = Math.max(0, Math.min(1, (loaded - start) / windowSpan));
    }

    return {
      start,
      end,
      duration: windowSpan,
      current,
      buffered,
      live,
      seekable,
      behind,
      atLiveEdge
    };
  }

  function seekToWindowSec(timing, targetSec, allowSeekAhead = true) {
    if (!mp || !timing.seekable) return;
    const clamped = Math.max(timing.start, Math.min(timing.end, targetSec));
    safeCall(() => mp.seekTo(clamped, allowSeekAhead));
  }

  function seekPlayerToLiveHead(timing = null, { fallbackToSeekEnd = false } = {}) {
    if (!mp) return false;
    if (!fallbackToSeekEnd && typeof mp.seekToLiveHead === "function") {
      const ok = safeCall(() => {
        mp.seekToLiveHead(true);
        return true;
      }, false);
      if (ok) return true;
    }
    const info = timing || getTimingInfo();
    if (info.seekable && info.end > 0) {
      seekToWindowSec(info, info.end, true);
      return true;
    }
    if (typeof mp.seekToLiveHead === "function") {
      return safeCall(() => {
        mp.seekToLiveHead(true);
        return true;
      }, false);
    }
    return false;
  }

  function markUserLivePositionControl() {
    userOverrodeLivePosition = true;
    startupLiveSyncSettled = true;
  }

  function resetLiveSyncProgressTimers() {
    liveSyncAtHeadSince = 0;
    liveSyncPlayingSince = 0;
    liveSyncBufferingBehindSince = 0;
  }

  function getRawLiveState() {
    if (!mp) return null;
    const status = getConfirmedLiveStatus();
    if (status !== "live") {
      return { status };
    }

    const prog = safeCall(() => mp.getProgressState?.(), null);
    const hasProg = Boolean(prog && typeof prog === "object");

    const sStart = hasProg ? Number(prog.seekableStart) : NaN;
    const sEnd = hasProg ? Number(prog.seekableEnd) : NaN;
    const pDur = hasProg ? Number(prog.duration) : NaN;
    const pCur = hasProg ? Number(prog.current) : NaN;

    const apiDur = Number(safeCall(() => mp.getDuration?.(), 0)) || 0;
    const apiCur = Number(safeCall(() => mp.getCurrentTime?.(), 0)) || 0;

    const end =
      Number.isFinite(sEnd) && sEnd > 0
        ? sEnd
        : Number.isFinite(pDur) && pDur > 0
          ? pDur
          : apiDur > 0
            ? apiDur
            : 0;
    const start = Number.isFinite(sStart) && sStart >= 0 && sStart < end ? sStart : 0;
    const rawCurrent =
      Number.isFinite(pCur) && pCur >= 0
        ? pCur
        : Number.isFinite(apiCur) && apiCur >= 0
          ? apiCur
          : 0;

    const windowSpan = Math.max(0, end - start);
    const seekable = windowSpan > 5;

    let isAtHead = null;
    if (hasProg && typeof prog.isAtLiveHead === "boolean") {
      isAtHead = prog.isAtLiveHead;
    } else if (typeof mp.isAtLiveHead === "function") {
      const flag = safeCall(() => mp.isAtLiveHead(), null);
      if (typeof flag === "boolean") isAtHead = flag;
    }

    const allowSeeking = hasProg && typeof prog.allowSeeking === "boolean" ? prog.allowSeeking : true;
    const effectiveCurrent = Math.max(start, Math.min(end, rawCurrent));
    const behind = seekable ? Math.max(0, end - effectiveCurrent) : 0;

    return {
      status: "live",
      start,
      end,
      windowSpan,
      rawCurrent,
      seekable,
      allowSeeking,
      behind,
      isAtHead
    };
  }

  function ensureStartupLiveEdge() {
    if (!mp || startupLiveSyncSettled || userOverrodeLivePosition) return;
    if (document.hidden || isAdActive() || isErrorActive()) {
      resetLiveSyncProgressTimers();
      return;
    }

    const v = getActiveVideo();
    const mpState = safeCall(() => mp.getPlayerState?.(), -1);
    if (mpState === 0 || (v && v.ended)) {
      startupLiveSyncSettled = true;
      return;
    }

    const raw = getRawLiveState();
    if (!raw || raw.status === "unknown") return;
    if (raw.status === "vod") {
      startupLiveSyncSettled = true;
      return;
    }

    const now = Date.now();
    const ps = getPlayerState();
    const playing = v ? Boolean(!v.paused && !v.ended && v.readyState >= 2) : mpState === 1;
    const curTime = v ? Number(v.currentTime) || 0 : raw.rawCurrent;

    if (playing) {
      liveSyncHadPlaying = true;
      if (!liveSyncPlayingSince) {
        liveSyncPlayingSince = now;
        liveSyncPlayingStartTime = curTime;
      } else if (
        now - liveSyncPlayingSince >= LIVE_SYNC_MAX_PLAYING_MS &&
        (!v || Math.abs(curTime - liveSyncPlayingStartTime) >= 0.4)
      ) {
        startupLiveSyncSettled = true;
        return;
      }
    } else {
      liveSyncPlayingSince = 0;
    }

    const canSeekDvr = raw.seekable && raw.allowSeeking;
    const behindThreshold =
      liveSyncAttempts > 0
        ? LIVE_SYNC_POST_SEEK_BEHIND_SEC
        : raw.isAtHead === false
          ? LIVE_SYNC_INITIAL_BEHIND_SEC
          : 20;
    const atLiveEdge =
      !canSeekDvr ||
      (raw.isAtHead === true && raw.behind <= 60) ||
      raw.behind <= behindThreshold;

    if (atLiveEdge) {
      liveSyncBufferingBehindSince = 0;
      if (playing) {
        if (!liveSyncAtHeadSince) {
          liveSyncAtHeadSince = now;
          liveSyncAtHeadStartTime = curTime;
        } else {
          const elapsed = now - liveSyncAtHeadSince;
          const advanced = curTime - liveSyncAtHeadStartTime;
          if (elapsed >= LIVE_SYNC_SETTLE_AT_HEAD_MS && (!v || advanced >= 0.4)) {
            startupLiveSyncSettled = true;
          }
        }
      } else {
        liveSyncAtHeadSince = 0;
      }
      return;
    }

    liveSyncAtHeadSince = 0;

    if (liveSyncAttempts >= MAX_LIVE_SYNC_ATTEMPTS) {
      startupLiveSyncSettled = true;
      return;
    }

    // Do not jump while paused if the stream already started playing (for example, paused via PiP or media key).
    if (ps === 2 && liveSyncHadPlaying) {
      liveSyncBufferingBehindSince = 0;
      return;
    }

    // Wait for playback to load an actual starting position so normal live-head initialization is not interrupted.
    const hasDecodedFrame = Boolean(v && v.readyState >= 2);
    const hasExplicitPosition = raw.rawCurrent > 0.25 && ps !== -1;
    let readyToSeek = playing || hasDecodedFrame || hasExplicitPosition;

    if (!readyToSeek && (ps === 3 || ps === 2) && raw.end > 20) {
      if (!liveSyncBufferingBehindSince) {
        liveSyncBufferingBehindSince = now;
      } else if (now - liveSyncBufferingBehindSince >= LIVE_SYNC_BUFFERING_ZERO_DELAY_MS) {
        readyToSeek = true;
      }
    } else if (!readyToSeek) {
      liveSyncBufferingBehindSince = 0;
    }

    if (!readyToSeek) return;
    if (v && v.seeking && liveSyncAttempts > 0 && now - lastLiveSyncSeekAt < LIVE_SYNC_SEEKING_GRACE_MS) {
      return;
    }
    if (now - lastLiveSyncSeekAt < LIVE_SYNC_RETRY_COOLDOWN_MS) return;

    liveSyncBufferingBehindSince = 0;
    liveSyncPlayingSince = 0;
    lastLiveSyncSeekAt = now;
    liveSyncAttempts += 1;
    autoplayPlayingSince = 0;

    const fallbackToSeekEnd = liveSyncAttempts >= 3 && raw.end > 0;
    const didSeek = seekPlayerToLiveHead(
      {
        start: raw.start,
        end: raw.end,
        seekable: raw.seekable
      },
      { fallbackToSeekEnd }
    );

    if (didSeek && (!userControlledPlayback || ps === 1 || ps === 3)) {
      safeCall(() => mp.playVideo?.());
    }
  }

  function getCaptionTracks() {
    const tracks = safeCall(() => mp?.getOption?.("captions", "tracklist"), null);
    return Array.isArray(tracks) ? tracks : [];
  }

  function getActiveCaptionTrack() {
    const track = safeCall(() => mp?.getOption?.("captions", "track"), null);
    return track && track.languageCode ? track : null;
  }

  function toggleCaptions() {
    if (!mp) return;
    const tracks = getCaptionTracks();
    const active = getActiveCaptionTrack();
    if (active) {
      safeCall(() => mp.setOption("captions", "track", {}));
    } else if (tracks.length > 0) {
      safeCall(() => mp.loadModule?.("captions"));
      safeCall(() => mp.setOption("captions", "track", tracks[0]));
    } else {
      safeCall(() => mp.toggleSubtitles?.());
    }
    syncUi();
    if (menuOpen) renderMenu();
  }

  function getQualityList() {
    const data = safeCall(() => mp?.getAvailableQualityData?.(), null);
    if (Array.isArray(data) && data.length > 0) {
      const seen = new Set();
      const list = [];
      for (const item of data) {
        if (!item?.quality || item.quality === "auto" || item.isPlayable === false) continue;
        if (seen.has(item.quality)) continue;
        seen.add(item.quality);
        list.push({
          quality: item.quality,
          label: item.qualityLabel || qualityCodeToLabel(item.quality),
          badge: getQualityBadgeText(item.qualityLabel || item.quality)
        });
      }
      if (list.length > 0) return list;
    }

    const levels = safeCall(() => mp?.getAvailableQualityLevels?.(), null);
    if (Array.isArray(levels)) {
      return levels
        .filter((q) => q && q !== "auto")
        .map((q) => ({
          quality: q,
          label: qualityCodeToLabel(q),
          badge: getQualityBadgeText(q)
        }));
    }
    return [];
  }

  function qualityCodeToLabel(q) {
    const map = {
      highres: "4320p",
      hd2880: "2880p",
      hd2160: "2160p",
      hd1440: "1440p",
      hd1080: "1080p",
      hd720: "720p",
      large: "480p",
      medium: "360p",
      small: "240p",
      tiny: "144p"
    };
    return map[q] || q;
  }

  function getQualityBadgeText(labelOrCode) {
    const s = String(labelOrCode || "").toLowerCase();
    if (s.includes("2160") || s.includes("4320") || s.includes("highres")) return "4K";
    if (s.includes("1440") || s.includes("1080") || s.includes("720")) return "HD";
    return "";
  }

  function getQualityHeight(qualityCode, label = "") {
    if (QUALITY_HEIGHT[qualityCode]) return QUALITY_HEIGHT[qualityCode];
    const m = String(label || "").match(/(\d{3,4})p/i);
    return m ? Number(m[1]) || 0 : 0;
  }

  function pickBestQualityForCap(levels, capCode) {
    if (!Array.isArray(levels) || levels.length === 0) return null;
    const capHeight = QUALITY_HEIGHT[capCode] || 2160;
    const withHeight = levels.map((item) => ({
      ...item,
      height: getQualityHeight(item.quality, item.label)
    }));
    const allowed = withHeight.filter((item) => item.height > 0 && item.height <= capHeight);
    if (allowed.length > 0) {
      allowed.sort((a, b) => b.height - a.height);
      return allowed[0];
    }
    // If all available levels exceed the cap, pick the lowest playable level
    const positive = withHeight.filter((item) => item.height > 0);
    const pool = positive.length > 0 ? positive : withHeight;
    pool.sort((a, b) => a.height - b.height);
    return pool[0];
  }

  function enforceMaxQualityCap({ force = false } = {}) {
    if (!mp) return;
    if (!qualityLockEnabled || !maxQualityCap) return;
    if (userOverrodeQuality && !force) return;

    const ps = getPlayerState();
    // Avoid disrupting initial unstarted/cued autoplay boot before playback begins
    if (!force && ps !== 1 && ps !== 3) return;

    const levels = getQualityList();
    if (levels.length === 0) return;

    const chosen = pickBestQualityForCap(levels, maxQualityCap);
    if (!chosen) return;

    const sig = `${maxQualityCap}::${chosen.quality}::${levels.map((l) => l.quality).join(",")}`;
    const currentCode = safeCall(() => mp.getPlaybackQuality?.(), "");
    const now = Date.now();
    if (!force && sig === lastCapSignature && lockedQuality === chosen.quality) {
      if (currentCode === chosen.quality || lastCapAttempts >= 4 || now - lastCapAppliedAt < 2500) {
        return;
      }
    } else if (force || sig !== lastCapSignature) {
      lastCapAttempts = 0;
    }

    lastCapSignature = sig;
    lockedQuality = chosen.quality;
    lastCapAppliedAt = now;
    lastCapAttempts += 1;
    safeCall(() => mp.setPlaybackQualityRange?.(chosen.quality, chosen.quality));
    safeCall(() => mp.setPlaybackQuality?.(chosen.quality));
  }

  // -------------------------------------------------------------------------
  // Startup Autoplay Controller
  // -------------------------------------------------------------------------

  function clearAutoplayTimers() {
    for (const id of autoplayTimers) clearTimeout(id);
    autoplayTimers = [];
  }

  function clearPendingVolumeRestore() {
    if (ytVolumeRestoreTimer !== null) {
      clearTimeout(ytVolumeRestoreTimer);
      ytVolumeRestoreTimer = null;
    }
  }

  function snapshotYtVolumeStorage() {
    return {
      local: safeCall(() => window.localStorage?.getItem("yt-player-volume"), null),
      session: safeCall(() => window.sessionStorage?.getItem("yt-player-volume"), null)
    };
  }

  function restoreYtVolumeStorage(snapshot) {
    if (!snapshot) return;
    clearPendingVolumeRestore();
    const apply = () => {
      safeCall(() => {
        if (snapshot.local === null) window.localStorage?.removeItem("yt-player-volume");
        else window.localStorage?.setItem("yt-player-volume", snapshot.local);
      });
      safeCall(() => {
        if (snapshot.session === null) window.sessionStorage?.removeItem("yt-player-volume");
        else window.sessionStorage?.setItem("yt-player-volume", snapshot.session);
      });
    };
    apply();
    ytVolumeRestoreTimer = setTimeout(() => {
      ytVolumeRestoreTimer = null;
      apply();
    }, 120);
  }

  function markUserPlaybackControl() {
    userControlledPlayback = true;
    startupAutoplaySettled = true;
    clearAutoplayTimers();
  }

  function updateAutoplaySettlement() {
    if (!mp || startupAutoplaySettled || userControlledPlayback) return;
    if (document.hidden || isAdActive() || isErrorActive()) {
      autoplayPlayingSince = 0;
      return;
    }

    const v = getActiveVideo();
    const mpState = safeCall(() => mp.getPlayerState?.(), -1);
    if (mpState === 0 || (v && v.ended)) {
      startupAutoplaySettled = true;
      clearAutoplayTimers();
      return;
    }

    const playing = v ? Boolean(!v.paused && !v.ended && v.readyState >= 2) : mpState === 1;
    if (playing) {
      bufferedPausedSince = 0;
      const now = Date.now();
      const curTime = v ? Number(v.currentTime) || 0 : 0;
      if (!autoplayPlayingSince) {
        autoplayPlayingSince = now;
        autoplayPlayingStartTime = curTime;
      } else {
        const elapsed = now - autoplayPlayingSince;
        const advanced = curTime - autoplayPlayingStartTime;
        if (elapsed >= 1500 && (!v || advanced >= 0.4)) {
          startupAutoplaySettled = true;
          clearAutoplayTimers();
        }
      }
    } else {
      autoplayPlayingSince = 0;
    }
  }

  function triggerMutedAutoplayFallback() {
    if (!mp || userControlledPlayback || startupAutoplaySettled || document.hidden) return;
    if (isAdActive() || isErrorActive()) return;

    const v = getActiveVideo();
    const alreadyMuted = Boolean(safeCall(() => mp.isMuted?.(), false) || v?.muted);
    const currentVol = Number(safeCall(() => mp.getVolume?.(), 100));

    if (!autoplayMutedFallback && !alreadyMuted) {
      autoplayMutedFallback = true;
      preFallbackVolume = currentVol > 0 ? currentVol : lastNonZeroVolume > 0 ? lastNonZeroVolume : 100;
      lastNonZeroVolume = preFallbackVolume;
    }

    const storageSnapshot = autoplayMutedFallback ? snapshotYtVolumeStorage() : null;
    safeCall(() => mp.mute?.());
    if (v) v.muted = true;
    if (storageSnapshot) restoreYtVolumeStorage(storageSnapshot);

    safeCall(() => mp.playVideo?.());
    if (v && v.paused && (v.currentSrc || v.src || v.readyState > 0)) {
      try {
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } catch {
        // ignore
      }
    }
    syncUi();
  }

  function unmuteFromAutoplayFallback({ showBezel = true } = {}) {
    if (!mp || !autoplayMutedFallback) return;
    clearPendingVolumeRestore();
    autoplayMutedFallback = false;
    const restore = preFallbackVolume > 0 ? preFallbackVolume : lastNonZeroVolume > 0 ? lastNonZeroVolume : 100;
    const v = getActiveVideo();
    if (v) v.muted = false;
    safeCall(() => mp.unMute?.());
    safeCall(() => mp.setVolume?.(restore));
    if (showBezel) {
      flashBezel(restore >= 50 ? ICONS.volHigh : ICONS.volLow, `${Math.round(restore)}%`);
    }
    showControlsTemporarily();
    syncUi();
  }

  function tryAutoUnmuteOnParentActivation() {
    if (!mp || !autoplayMutedFallback || userControlledPlayback || testingParentUnmute) return;
    clearPendingVolumeRestore();
    const v = getActiveVideo();
    const restore = preFallbackVolume > 0 ? preFallbackVolume : lastNonZeroVolume > 0 ? lastNonZeroVolume : 100;

    testingParentUnmute = true;
    if (v) v.muted = false;
    safeCall(() => mp.unMute?.());
    safeCall(() => mp.setVolume?.(restore));

    if (v) {
      const keepMutedPlaying = () => {
        testingParentUnmute = false;
        autoplayMutedFallback = true;
        const storageSnapshot = snapshotYtVolumeStorage();
        safeCall(() => mp.mute?.());
        v.muted = true;
        restoreYtVolumeStorage(storageSnapshot);
        safeCall(() => mp.playVideo?.());
        try {
          const retry = v.play();
          if (retry && typeof retry.catch === "function") retry.catch(() => {});
        } catch {
          // ignore
        }
        syncUi();
      };

      try {
        const p = v.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            testingParentUnmute = false;
            if (v.paused || v.muted) {
              keepMutedPlaying();
              return;
            }
            autoplayMutedFallback = false;
            syncUi();
          }).catch((err) => {
            if (err && err.name === "NotAllowedError") {
              keepMutedPlaying();
            } else {
              testingParentUnmute = false;
              syncUi();
            }
          });
          return;
        }
      } catch {
        keepMutedPlaying();
        return;
      }
    }

    testingParentUnmute = false;
    autoplayMutedFallback = false;
    syncUi();
  }

  function attemptStartupAutoplay({ allowMutedFallback = true } = {}) {
    if (!mp || startupAutoplaySettled || userControlledPlayback) return;
    if (document.hidden) return;
    if (isAdActive() || isErrorActive()) return;

    const v = getActiveVideo();
    const mpState = safeCall(() => mp.getPlayerState?.(), -1);
    if (mpState === 0 || (v && v.ended)) {
      startupAutoplaySettled = true;
      clearAutoplayTimers();
      return;
    }

    const isActuallyPlaying = v ? Boolean(!v.paused && !v.ended && v.readyState >= 2) : mpState === 1;
    if (isActuallyPlaying) {
      bufferedPausedSince = 0;
      return;
    }

    // Let active buffering finish unless the underlying video element stays stuck paused
    if (mpState === 3 && v && !v.paused) {
      bufferedPausedSince = 0;
      return;
    }
    if (mpState === 3 && v && v.paused) {
      const now = Date.now();
      if (!bufferedPausedSince) {
        bufferedPausedSince = now;
        return;
      }
      if (now - bufferedPausedSince < 900) {
        return;
      }
    } else {
      bufferedPausedSince = 0;
    }

    const now = Date.now();
    if (now - lastPlayAttemptAt < 180) return;
    lastPlayAttemptAt = now;

    safeCall(() => mp.playVideo?.());

    const activeVideo = getActiveVideo();
    if (activeVideo && activeVideo.paused && (activeVideo.currentSrc || activeVideo.src || activeVideo.readyState > 0)) {
      try {
        const playPromise = activeVideo.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              syncUi();
            })
            .catch((err) => {
              if (userControlledPlayback || startupAutoplaySettled || document.hidden) return;
              if (err && err.name === "NotAllowedError" && allowMutedFallback) {
                triggerMutedAutoplayFallback();
              }
            });
        }
      } catch (err) {
        if (err && err.name === "NotAllowedError" && allowMutedFallback) {
          triggerMutedAutoplayFallback();
        }
      }
    }
  }

  function scheduleStartupAutoplayBurst() {
    if (!mp || startupAutoplaySettled || userControlledPlayback || document.hidden) return;
    clearAutoplayTimers();
    startupBurstStartedAt = Date.now();
    const delays = [0, 200, 500, 1000, 1800, 2800, 4200, 6200, 8800];
    autoplayTimers = delays.map((delay) =>
      setTimeout(() => {
        attemptStartupAutoplay();
      }, delay)
    );
  }

  function handleAutoplayBlocked() {
    triggerMutedAutoplayFallback();
  }

  function handlePlayerStateChange(state) {
    if (state === 0) {
      startupAutoplaySettled = true;
      startupLiveSyncSettled = true;
      clearAutoplayTimers();
    } else if (
      (state === -1 || state === 2 || state === 5) &&
      !startupAutoplaySettled &&
      !userControlledPlayback &&
      !document.hidden &&
      !isAdActive() &&
      !isErrorActive()
    ) {
      setTimeout(() => {
        attemptStartupAutoplay();
      }, 90);
    } else if (state === 1 || state === 3) {
      ensureStartupLiveEdge();
      enforceMaxQualityCap();
    }
    syncUi();
  }

  function getCurrentQualityLabel() {
    const lbl = safeCall(() => mp?.getPlaybackQualityLabel?.(), "");
    if (lbl) return String(lbl);
    const code = lockedQuality || safeCall(() => mp?.getPlaybackQuality?.(), "");
    return code ? qualityCodeToLabel(code) : "";
  }

  function applyQuality(qualityCode) {
    if (!mp || !qualityCode) return;
    userOverrodeQuality = true;
    lockedQuality = qualityCode;
    safeCall(() => mp.setPlaybackQualityRange?.(qualityCode, qualityCode));
    safeCall(() => mp.setPlaybackQuality?.(qualityCode));
    closeMenu();
    syncUi();
  }

  function togglePlayPause({ silent = false } = {}) {
    if (!mp) return;
    markUserPlaybackControl();
    const v = getActiveVideo();
    const ps = getPlayerState();
    if (ps === 1 || ps === 3) {
      markUserLivePositionControl();
      safeCall(() => mp.pauseVideo());
      if (v && !v.paused) safeCall(() => v.pause());
      if (!silent) flashBezel(ICONS.pause);
    } else {
      safeCall(() => mp.playVideo());
      if (v && v.paused) safeCall(() => v.play());
      if (!silent) flashBezel(ICONS.play);
    }
    showControlsTemporarily();
    syncUi();
  }

  function toggleMute() {
    if (!mp) return;
    clearPendingVolumeRestore();
    autoplayMutedFallback = false;
    const v = getActiveVideo();
    const muted = Boolean(safeCall(() => mp.isMuted?.(), false) || v?.muted);
    const vol = Number(safeCall(() => mp.getVolume?.(), 100));
    if (muted || vol === 0) {
      if (v) v.muted = false;
      safeCall(() => mp.unMute());
      const restore = lastNonZeroVolume > 0 ? lastNonZeroVolume : 50;
      safeCall(() => mp.setVolume(restore));
      flashBezel(restore >= 50 ? ICONS.volHigh : ICONS.volLow, `${Math.round(restore)}%`);
    } else {
      lastNonZeroVolume = vol;
      safeCall(() => mp.mute());
      flashBezel(ICONS.volMute);
    }
    showControlsTemporarily();
    syncUi();
  }

  function setVolumeLevel(pct, { showBezel = false } = {}) {
    if (!mp) return;
    clearPendingVolumeRestore();
    autoplayMutedFallback = false;
    const v = getActiveVideo();
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (clamped > 0) {
      lastNonZeroVolume = clamped;
      if (v) v.muted = false;
      safeCall(() => mp.unMute());
    } else {
      safeCall(() => mp.mute());
    }
    safeCall(() => mp.setVolume(clamped));
    if (showBezel) {
      flashBezel(clamped === 0 ? ICONS.volMute : clamped < 50 ? ICONS.volLow : ICONS.volHigh, `${clamped}%`);
    }
    showControlsTemporarily();
    syncUi();
  }

  function seekBy(deltaSec) {
    if (!mp) return;
    const timing = getTimingInfo();
    if (!timing.seekable) return;
    markUserLivePositionControl();
    seekToWindowSec(timing, timing.current + deltaSec, true);
    flashBezel(null, `${deltaSec > 0 ? "+" : ""}${deltaSec}${pText("secondsUnit")}`);
    showControlsTemporarily();
    syncUi();
  }

  function jumpToLive() {
    if (!mp) return;
    markUserPlaybackControl();
    markUserLivePositionControl();
    const timing = getTimingInfo();
    seekPlayerToLiveHead(timing);
    safeCall(() => mp.playVideo());
    showControlsTemporarily();
    syncUi();
  }

  async function togglePip() {
    try {
      const v = getActiveVideo();
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (v && typeof v.requestPictureInPicture === "function") {
        await v.requestPictureInPicture();
      }
    } catch {
      // ignore PiP restrictions
    }
  }

  function toggleTheater() {
    try {
      window.parent.postMessage({ type: "YTLIVE_TOGGLE_CHAT" }, LIVE_ORIGIN);
    } catch {
      // ignore
    }
  }

  function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
    showControlsTemporarily();
  }

  // -------------------------------------------------------------------------
  // Settings Menu Rendering
  // -------------------------------------------------------------------------

  function openMenu(view = "main") {
    menuOpen = true;
    menuView = view;
    overlay.classList.add("is-menu-open");
    ui.settingsBtn.classList.add("is-open");
    ui.menu.classList.add("is-open");
    clearTimeout(idleTimer);
    renderMenu();
  }

  function closeMenu() {
    menuOpen = false;
    menuView = "main";
    overlay?.classList.remove("is-menu-open");
    ui.settingsBtn?.classList.remove("is-open");
    ui.menu?.classList.remove("is-open");
    showControlsTemporarily();
  }

  function toggleMenu() {
    if (menuOpen) closeMenu();
    else openMenu("main");
  }

  function makeMenuHeader(title) {
    const btn = el("button", "ytlp-menu-header", { type: "button" });
    btn.appendChild(ICONS.chevronLeft());
    const label = el("span");
    label.textContent = title;
    btn.appendChild(label);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      menuView = "main";
      renderMenu();
    });
    return btn;
  }

  function makeCheckOption({ label, badge = "", selected = false, onSelect }) {
    const btn = el("button", "ytlp-menu-item", { type: "button" });
    const left = el("span", "ytlp-menu-item-left");
    const checkSlot = el("span", "ytlp-menu-check");
    if (selected) checkSlot.appendChild(ICONS.check());
    const text = el("span");
    text.textContent = label;
    left.appendChild(checkSlot);
    left.appendChild(text);
    if (badge) {
      const tag = el("span", `ytlp-menu-tag ${badge === "HD" || badge === "4K" ? "is-hd" : ""}`);
      tag.textContent = badge;
      left.appendChild(tag);
    }
    btn.appendChild(left);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      onSelect();
    });
    return btn;
  }

  function renderMenu() {
    if (!ui.menu || !menuOpen) return;
    ui.menu.replaceChildren();

    if (menuView === "main") {
      const rate = Number(safeCall(() => mp?.getPlaybackRate?.(), 1)) || 1;
      const rateLabel = rate === 1 ? pText("normal") : `${rate}x`;

      const tracks = getCaptionTracks();
      const activeTrack = getActiveCaptionTrack();
      const capLabel = activeTrack ? activeTrack.displayName || activeTrack.languageName || pText("on") : pText("off");

      const curQualLabel = getCurrentQualityLabel();
      const qualSummary =
        curQualLabel ||
        (lockedQuality ? qualityCodeToLabel(lockedQuality) : "") ||
        (qualityLockEnabled && maxQualityCap ? qualityCodeToLabel(maxQualityCap) : "");

      const rows = [
        {
          icon: ICONS.speed,
          label: pText("playbackSpeed"),
          value: rateLabel,
          view: "speed"
        }
      ];

      if (tracks.length > 0) {
        rows.push({
          icon: ICONS.captions,
          label: pText("captionsMenu"),
          value: capLabel,
          view: "captions"
        });
      }

      rows.push({
        icon: ICONS.quality,
        label: pText("quality"),
        value: qualSummary,
        view: "quality"
      });

      for (const row of rows) {
        const btn = el("button", "ytlp-menu-item", { type: "button" });
        const left = el("span", "ytlp-menu-item-left");
        left.appendChild(row.icon());
        const lbl = el("span");
        lbl.textContent = row.label;
        left.appendChild(lbl);

        const right = el("span", "ytlp-menu-item-right");
        const val = el("span");
        val.textContent = row.value;
        right.appendChild(val);
        right.appendChild(ICONS.chevronRight());

        btn.appendChild(left);
        btn.appendChild(right);
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          menuView = row.view;
          renderMenu();
        });
        ui.menu.appendChild(btn);
      }
      return;
    }

    if (menuView === "quality") {
      ui.menu.appendChild(makeMenuHeader(pText("quality")));
      const levels = getQualityList();
      const activeCode = lockedQuality || safeCall(() => mp?.getPlaybackQuality?.(), "");

      for (const item of levels) {
        ui.menu.appendChild(
          makeCheckOption({
            label: item.label,
            badge: item.badge,
            selected: activeCode === item.quality,
            onSelect: () => applyQuality(item.quality)
          })
        );
      }
      return;
    }

    if (menuView === "speed") {
      ui.menu.appendChild(makeMenuHeader(pText("playbackSpeed")));
      const rates = safeCall(() => mp?.getAvailablePlaybackRates?.(), null) || [
        0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2
      ];
      const curRate = Number(safeCall(() => mp?.getPlaybackRate?.(), 1)) || 1;
      for (const r of rates) {
        ui.menu.appendChild(
          makeCheckOption({
            label: r === 1 ? pText("normal") : String(r),
            selected: Math.abs(curRate - r) < 0.01,
            onSelect: () => {
              if (Math.abs(r - 1) > 0.01) {
                markUserLivePositionControl();
              }
              safeCall(() => mp.setPlaybackRate(r));
              closeMenu();
              syncUi();
            }
          })
        );
      }
      return;
    }

    if (menuView === "captions") {
      ui.menu.appendChild(makeMenuHeader(pText("captionsMenu")));
      const tracks = getCaptionTracks();
      const active = getActiveCaptionTrack();
      ui.menu.appendChild(
        makeCheckOption({
          label: pText("off"),
          selected: !active,
          onSelect: () => {
            safeCall(() => mp.setOption("captions", "track", {}));
            closeMenu();
            syncUi();
          }
        })
      );
      for (const t of tracks) {
        const name = t.displayName || t.languageName || t.languageCode || pText("captionsFallback");
        const isSel = Boolean(
          active &&
            (active.vssId && t.vssId
              ? active.vssId === t.vssId
              : active.languageCode === t.languageCode && active.kind === t.kind)
        );
        ui.menu.appendChild(
          makeCheckOption({
            label: name,
            selected: isSel,
            onSelect: () => {
              safeCall(() => mp.loadModule?.("captions"));
              safeCall(() => mp.setOption("captions", "track", t));
              closeMenu();
              syncUi();
            }
          })
        );
      }
    }
  }

  // -------------------------------------------------------------------------
  // UI Sync Loop
  // -------------------------------------------------------------------------

  function syncUi() {
    if (!overlay || !mp) return;

    const adActive = isAdActive();
    const errorActive = isErrorActive();
    const passthrough = adActive || errorActive;
    if (adActive) {
      autoplayPlayingSince = 0;
      bufferedPausedSince = 0;
      resetLiveSyncProgressTimers();
      liveSyncHadPlaying = false;
    } else if (wasAdActive && !errorActive && !startupAutoplaySettled && !userControlledPlayback && !document.hidden) {
      scheduleStartupAutoplayBurst();
    }
    wasAdActive = adActive;

    overlay.classList.toggle("is-passthrough", passthrough);
    document.documentElement.classList.toggle("ytlive-passthrough", passthrough);
    if (passthrough) return;

    hideExtraEmbedOverlays();
    updateAutoplaySettlement();
    ensureStartupLiveEdge();
    enforceMaxQualityCap();

    const ps = getPlayerState();
    const isPlaying = ps === 1;
    const isBuffering = ps === 3;
    const isEnded = ps === 0;
    const isUnstarted = ps === -1 || ps === 5;
    const isPaused = ps === 2 || isUnstarted || isEnded;
    const startupPending =
      !startupAutoplaySettled &&
      !userControlledPlayback &&
      !document.hidden &&
      startupBurstStartedAt > 0 &&
      Date.now() - startupBurstStartedAt < 1800;

    overlay.classList.toggle("is-paused", isPaused);
    ui.bigPlay.classList.toggle("is-visible", isEnded || (isUnstarted && !startupPending));
    ui.spinner.classList.toggle("is-visible", isBuffering || (isUnstarted && startupPending));

    // Animated Play <-> Pause morph
    const wantPlayState = isEnded ? "replay" : isPlaying || isBuffering ? "pause" : "play";
    const wantPlayTitle =
      wantPlayState === "pause" ? pText("pauseKey") : wantPlayState === "replay" ? pText("replay") : pText("playKey");
    if (ui.playBtn.dataset.state !== wantPlayState) {
      ui.playBtn.dataset.state = wantPlayState;
      ui.playMorph.setState(wantPlayState, { animate: hasInitialSync });
    }
    if (ui.playBtn.title !== wantPlayTitle) {
      ui.playBtn.title = wantPlayTitle;
      ui.playBtn.setAttribute("aria-label", wantPlayTitle);
    }

    // Animated Volume Speaker + Dual Ripple Waves
    const muted = Boolean(safeCall(() => mp.isMuted?.(), false) || getActiveVideo()?.muted);
    const vol = muted ? 0 : Math.max(0, Math.min(100, Number(safeCall(() => mp.getVolume?.(), 100)) || 0));
    if (vol > 0) lastNonZeroVolume = vol;
    if (autoplayMutedFallback && !testingParentUnmute && !muted && vol > 0) {
      autoplayMutedFallback = false;
    }
    if (ui.unmuteBtn) {
      ui.unmuteBtn.classList.toggle("is-visible", autoplayMutedFallback && (muted || vol === 0));
    }
    ui.volIcon.setVolume(vol, muted);
    const muteTitle = vol === 0 ? pText("unmuteKey") : pText("muteKey");
    if (ui.muteBtn.title !== muteTitle) {
      ui.muteBtn.title = muteTitle;
      ui.muteBtn.setAttribute("aria-label", muteTitle);
    }
    if (!isDraggingVolume) {
      ui.volFill.style.width = `${vol}%`;
      ui.volThumb.style.left = `${vol}%`;
      ui.volSliderWrap.setAttribute("aria-valuenow", String(Math.round(vol)));
    }

    // Progress & Live indicator
    const timing = getTimingInfo();
    ui.progressWrap.classList.toggle("is-nonseekable", !timing.seekable);
    const pct = isScrubbing
      ? scrubFraction * 100
      : timing.seekable
        ? Math.max(0, Math.min(100, ((timing.current - timing.start) / timing.duration) * 100))
        : 100;
    ui.progressPlayed.style.width = `${pct}%`;
    ui.progressThumb.style.left = `${pct}%`;
    ui.progressBuffered.style.width = `${Math.max(pct, Math.min(100, timing.buffered * 100))}%`;
    ui.progressWrap.setAttribute("aria-valuenow", String(Math.round(pct)));

    if (timing.live) {
      ui.liveBtn.classList.remove("is-vod");
      ui.liveBtn.classList.toggle("is-behind", !timing.atLiveEdge);
      ui.liveLabel.textContent = pText("live");
      ui.liveBehind.textContent = !timing.atLiveEdge ? `-${formatDuration(timing.behind)}` : "";
      const liveTitle = timing.atLiveEdge ? pText("live") : pText("jumpToLive");
      ui.liveBtn.title = liveTitle;
      ui.liveBtn.setAttribute("aria-label", liveTitle);
    } else {
      ui.liveBtn.classList.add("is-vod");
      ui.liveBtn.classList.remove("is-behind");
      ui.liveLabel.textContent = `${formatDuration(timing.current)} / ${formatDuration(timing.duration)}`;
      ui.liveBehind.textContent = "";
      ui.liveBtn.title = "";
      ui.liveBtn.removeAttribute("aria-label");
    }

    // Captions button
    const tracks = getCaptionTracks();
    const activeTrack = getActiveCaptionTrack();
    ui.captionsBtn.classList.toggle("is-hidden", tracks.length === 0);
    ui.captionsBtn.classList.toggle("is-active", Boolean(activeTrack));

    // Quality badge on cogwheel
    const badge = getQualityBadgeText(getCurrentQualityLabel());
    ui.qualityBadge.textContent = badge;
    ui.qualityBadge.classList.toggle("is-visible", Boolean(badge));

    // PiP availability
    const canPip = Boolean(document.pictureInPictureEnabled && videoEl && !videoEl.disablePictureInPicture);
    ui.pipBtn.classList.toggle("is-hidden", !canPip);

    // Theater state
    const theaterState = chatCollapsed ? "exit" : "enter";
    const theaterTitle = chatCollapsed ? pText("theaterExit") : pText("theaterEnter");
    if (ui.theaterBtn.dataset.state !== theaterState) {
      ui.theaterBtn.dataset.state = theaterState;
      setButtonSvg(ui.theaterBtn, chatCollapsed ? ICONS.theaterExit() : ICONS.theater());
    }
    if (ui.theaterBtn.title !== theaterTitle) {
      ui.theaterBtn.title = theaterTitle;
      ui.theaterBtn.setAttribute("aria-label", theaterTitle);
    }

    // Fullscreen state
    const isFs = Boolean(document.fullscreenElement);
    const fsState = isFs ? "exit" : "enter";
    const fsTitle = isFs ? pText("fsExit") : pText("fsEnter");
    if (ui.fsBtn.dataset.state !== fsState) {
      ui.fsBtn.dataset.state = fsState;
      setButtonSvg(ui.fsBtn, isFs ? ICONS.fullscreenExit() : ICONS.fullscreen());
    }
    if (ui.fsBtn.title !== fsTitle) {
      ui.fsBtn.title = fsTitle;
      ui.fsBtn.setAttribute("aria-label", fsTitle);
    }

    hasInitialSync = true;
  }

  // -------------------------------------------------------------------------
  // Build Overlay DOM & Wire Interactions
  // -------------------------------------------------------------------------

  function applyPlayerStaticLabels() {
    if (overlay) overlay.setAttribute("lang", activeLocale);
    if (ui.bigPlay) ui.bigPlay.setAttribute("aria-label", pText("play"));
    if (ui.unmuteBtn) {
      ui.unmuteBtn.title = pText("unmuteKey");
      ui.unmuteBtn.setAttribute("aria-label", pText("unmuteKey"));
    }
    if (ui.unmuteBtnLabel) ui.unmuteBtnLabel.textContent = pText("unmute");
    if (ui.menu) ui.menu.setAttribute("aria-label", pText("playerSettings"));
    if (ui.progressWrap) ui.progressWrap.setAttribute("aria-label", pText("seekTimeline"));
    if (ui.volSliderWrap) ui.volSliderWrap.setAttribute("aria-label", pText("volume"));
    if (ui.captionsBtn) {
      ui.captionsBtn.title = pText("captionsKey");
      ui.captionsBtn.setAttribute("aria-label", pText("captionsKey"));
    }
    if (ui.settingsBtn) {
      ui.settingsBtn.title = pText("settings");
      ui.settingsBtn.setAttribute("aria-label", pText("settings"));
    }
    if (ui.pipBtn) {
      ui.pipBtn.title = pText("pip");
      ui.pipBtn.setAttribute("aria-label", pText("pip"));
    }
  }

  function buildOverlay() {
    overlay = el("div", "is-visible", { id: "ytlivePlayerOverlay", lang: activeLocale });

    // Video click / dblclick surface
    const hitArea = el("div", "ytlp-hit-area");
    hitArea.addEventListener("click", () => {
      if (menuOpen) {
        closeMenu();
        return;
      }
      const now = Date.now();
      const ps = getPlayerState();
      if (autoplayMutedFallback) {
        lastClickPrevState = ps;
        lastClickTime = now;
        unmuteFromAutoplayFallback({ showBezel: true });
        return;
      }
      if (now - lastClickTime > 550) {
        lastClickPrevState = ps;
      }
      lastClickTime = now;
      togglePlayPause();
    });
    hitArea.addEventListener("dblclick", (e) => {
      e.preventDefault();
      markUserPlaybackControl();
      const v = getActiveVideo();
      if (lastClickPrevState === 1 && getPlayerState() === 2) {
        safeCall(() => mp.playVideo());
        if (v && v.paused) safeCall(() => v.play());
      } else if (lastClickPrevState === 2 && getPlayerState() === 1) {
        safeCall(() => mp.pauseVideo());
        if (v && !v.paused) safeCall(() => v.pause());
      }
      toggleFullscreen();
    });

    const bigPlay = el("button", "ytlp-big-play", { type: "button", "aria-label": pText("play") });
    bigPlay.appendChild(ICONS.play());
    bigPlay.addEventListener("click", (e) => {
      e.stopPropagation();
      markUserPlaybackControl();
      if (autoplayMutedFallback) {
        unmuteFromAutoplayFallback({ showBezel: false });
      }
      const v = getActiveVideo();
      safeCall(() => mp.playVideo());
      if (v && v.paused) safeCall(() => v.play());
      showControlsTemporarily();
      syncUi();
    });

    const unmuteBtn = el("button", "ytlp-unmute-btn", {
      type: "button",
      title: pText("unmuteKey"),
      "aria-label": pText("unmuteKey")
    });
    unmuteBtn.appendChild(ICONS.volMute());
    const unmuteBtnLabel = el("span");
    unmuteBtnLabel.textContent = pText("unmute");
    unmuteBtn.appendChild(unmuteBtnLabel);
    unmuteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      unmuteFromAutoplayFallback({ showBezel: true });
    });

    const spinner = el("div", "ytlp-spinner");
    const bezel = el("div", "ytlp-bezel");

    const menu = el("div", "ytlp-menu", { role: "menu", "aria-label": pText("playerSettings") });
    menu.addEventListener("click", (e) => e.stopPropagation());

    const chrome = el("div", "ytlp-chrome");
    chrome.addEventListener("pointerenter", () => {
      isHoveringChrome = true;
      clearTimeout(idleTimer);
      overlay.classList.add("is-visible");
      overlay.classList.remove("is-idle");
      document.documentElement.classList.add("ytlive-chrome-visible");
    });
    chrome.addEventListener("pointerleave", () => {
      isHoveringChrome = false;
      showControlsTemporarily();
    });

    // Scrubber
    const progressWrap = el("div", "ytlp-progress-wrap", {
      role: "slider",
      "aria-label": pText("seekTimeline"),
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": "100"
    });
    const progressRail = el("div", "ytlp-progress-rail");
    const progressBuffered = el("div", "ytlp-progress-buffered");
    const progressHover = el("div", "ytlp-progress-hover");
    const progressPlayed = el("div", "ytlp-progress-played");
    const progressThumb = el("div", "ytlp-progress-thumb");
    const hoverTime = el("div", "ytlp-hover-time");
    progressRail.append(progressBuffered, progressHover, progressPlayed, progressThumb);
    progressWrap.append(progressRail, hoverTime);

    function computeBarFraction(clientX) {
      const rect = progressRail.getBoundingClientRect();
      if (rect.width <= 0) return 1;
      return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    }

    function updateHoverPreview(clientX) {
      const timing = getTimingInfo();
      if (!timing.seekable) {
        hoverTime.classList.remove("has-text");
        return;
      }
      const frac = computeBarFraction(clientX);
      progressHover.style.width = `${frac * 100}%`;
      const targetSec = timing.start + frac * timing.duration;
      const label = timing.live
        ? timing.end - targetSec <= 12
          ? pText("live")
          : `-${formatDuration(timing.end - targetSec)}`
        : formatDuration(targetSec);
      hoverTime.textContent = label;
      hoverTime.classList.add("has-text");
      const rect = progressRail.getBoundingClientRect();
      const half = Math.min(32, rect.width / 2);
      const clampedPx = Math.max(half, Math.min(rect.width - half, frac * rect.width));
      hoverTime.style.left = `${clampedPx}px`;
    }

    progressWrap.addEventListener("pointermove", (e) => {
      updateHoverPreview(e.clientX);
      if (isScrubbing) {
        const timing = getTimingInfo();
        scrubFraction = computeBarFraction(e.clientX);
        ui.progressPlayed.style.width = `${scrubFraction * 100}%`;
        ui.progressThumb.style.left = `${scrubFraction * 100}%`;
        if (timing.seekable) {
          seekToWindowSec(timing, timing.start + scrubFraction * timing.duration, false);
        }
      }
    });

    progressWrap.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const timing = getTimingInfo();
      if (!timing.seekable) return;
      e.preventDefault();
      e.stopPropagation();
      markUserPlaybackControl();
      markUserLivePositionControl();
      isScrubbing = true;
      overlay.classList.add("is-scrubbing");
      safeCall(() => progressWrap.setPointerCapture(e.pointerId));
      scrubFraction = computeBarFraction(e.clientX);
      updateHoverPreview(e.clientX);
      ui.progressPlayed.style.width = `${scrubFraction * 100}%`;
      ui.progressThumb.style.left = `${scrubFraction * 100}%`;
      seekToWindowSec(timing, timing.start + scrubFraction * timing.duration, true);
    });

    function finishScrub(e, isCancel = false) {
      if (!isScrubbing) return;
      const timing = getTimingInfo();
      if (!isCancel && typeof e?.clientX === "number") {
        scrubFraction = computeBarFraction(e.clientX);
      }
      isScrubbing = false;
      overlay.classList.remove("is-scrubbing");
      if (timing.seekable) {
        const targetSec = timing.start + scrubFraction * timing.duration;
        if (timing.live && timing.end - targetSec <= 12) {
          seekPlayerToLiveHead(timing);
        } else {
          seekToWindowSec(timing, targetSec, true);
        }
      }
      showControlsTemporarily();
      syncUi();
    }

    progressWrap.addEventListener("pointerup", (e) => finishScrub(e, false));
    progressWrap.addEventListener("pointercancel", (e) => finishScrub(e, true));

    // Controls row
    const controlsRow = el("div", "ytlp-controls-row");
    const left = el("div", "ytlp-left");
    const right = el("div", "ytlp-right");

    // Circular Play/Pause frosted pill with live SVG morph
    const playBtn = el("button", "ytlp-btn ytlp-play-btn", {
      type: "button",
      title: pText("playKey"),
      "aria-label": pText("playKey")
    });
    const playMorph = createPlayMorphIcon();
    playBtn.appendChild(playMorph.svg);
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlayPause();
    });

    // Frosted Volume pill with dual ripple waves & expanding slider
    const volGroup = el("div", "ytlp-volume-group");
    const muteBtn = el("button", "ytlp-btn ytlp-mute-btn", {
      type: "button",
      title: pText("muteKey"),
      "aria-label": pText("muteKey")
    });
    const volIcon = createVolumeIcon();
    muteBtn.appendChild(volIcon.svg);
    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMute();
    });

    const volSliderWrap = el("div", "ytlp-volume-slider-wrap", {
      role: "slider",
      "aria-label": pText("volume"),
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": "100"
    });
    const volRail = el("div", "ytlp-volume-rail");
    const volFill = el("div", "ytlp-volume-fill");
    const volThumb = el("div", "ytlp-volume-thumb");
    volRail.append(volFill, volThumb);
    volSliderWrap.appendChild(volRail);

    function applyVolumePointer(clientX) {
      const rect = volRail.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      volFill.style.width = `${pct}%`;
      volThumb.style.left = `${pct}%`;
      volSliderWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
      setVolumeLevel(pct);
    }

    volSliderWrap.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      isDraggingVolume = true;
      volGroup.classList.add("is-dragging");
      safeCall(() => volSliderWrap.setPointerCapture(e.pointerId));
      applyVolumePointer(e.clientX);
    });
    volSliderWrap.addEventListener("pointermove", (e) => {
      if (!isDraggingVolume) return;
      applyVolumePointer(e.clientX);
    });
    function finishVolumeDrag() {
      if (!isDraggingVolume) return;
      isDraggingVolume = false;
      volGroup.classList.remove("is-dragging");
      showControlsTemporarily();
    }
    volSliderWrap.addEventListener("pointerup", finishVolumeDrag);
    volSliderWrap.addEventListener("pointercancel", finishVolumeDrag);

    volGroup.append(muteBtn, volSliderWrap);

    // Frosted Live / Time capsule pill
    const liveBtn = el("button", "ytlp-live-btn", {
      type: "button",
      title: pText("live"),
      "aria-label": pText("live")
    });
    const liveDot = el("span", "ytlp-live-dot");
    const liveLabel = el("span");
    liveLabel.textContent = pText("live");
    const liveBehind = el("span", "ytlp-live-behind");
    liveBtn.append(liveDot, liveLabel, liveBehind);
    liveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isLiveStream()) jumpToLive();
    });

    left.append(playBtn, volGroup, liveBtn);

    // Unified right-side frosted capsule controls
    const captionsBtn = el("button", "ytlp-btn ytlp-captions-btn is-hidden", {
      type: "button",
      title: pText("captionsKey"),
      "aria-label": pText("captionsKey")
    });
    captionsBtn.appendChild(ICONS.captions());
    captionsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleCaptions();
    });

    const settingsBtn = el("button", "ytlp-btn ytlp-settings-btn", {
      type: "button",
      title: pText("settings"),
      "aria-label": pText("settings")
    });
    settingsBtn.appendChild(ICONS.settings());
    const qualityBadge = el("span", "ytlp-quality-badge");
    settingsBtn.appendChild(qualityBadge);
    settingsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    const pipBtn = el("button", "ytlp-btn ytlp-pip-btn", {
      type: "button",
      title: pText("pip"),
      "aria-label": pText("pip")
    });
    pipBtn.appendChild(ICONS.pip());
    pipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePip();
    });

    const theaterBtn = el("button", "ytlp-btn ytlp-theater-btn", {
      type: "button",
      title: pText("theaterEnter"),
      "aria-label": pText("theaterEnter")
    });
    theaterBtn.appendChild(ICONS.theater());
    theaterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleTheater();
    });

    const fsBtn = el("button", "ytlp-btn ytlp-fs-btn", {
      type: "button",
      title: pText("fsEnter"),
      "aria-label": pText("fsEnter")
    });
    fsBtn.appendChild(ICONS.fullscreen());
    fsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });

    right.append(captionsBtn, settingsBtn, pipBtn, theaterBtn, fsBtn);
    controlsRow.append(left, right);
    chrome.append(progressWrap, controlsRow);
    overlay.append(hitArea, unmuteBtn, bigPlay, spinner, bezel, menu, chrome);
    document.body.appendChild(overlay);

    Object.assign(ui, {
      hitArea,
      unmuteBtn,
      unmuteBtnLabel,
      bigPlay,
      spinner,
      bezel,
      menu,
      chrome,
      progressWrap,
      progressRail,
      progressBuffered,
      progressHover,
      progressPlayed,
      progressThumb,
      hoverTime,
      playBtn,
      playMorph,
      muteBtn,
      volSliderWrap,
      volIcon,
      volFill,
      volThumb,
      liveBtn,
      liveLabel,
      liveBehind,
      captionsBtn,
      settingsBtn,
      qualityBadge,
      pipBtn,
      theaterBtn,
      fsBtn
    });
  }

  function wireGlobalListeners() {
    document.addEventListener(
      "pointermove",
      () => {
        showControlsTemporarily();
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      isHoveringChrome = false;
      if (menuOpen || isScrubbing || isDraggingVolume) return;
      if (getPlayerState() === 1) {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          if (menuOpen || isScrubbing || isDraggingVolume) return;
          overlay?.classList.remove("is-visible");
          document.documentElement.classList.remove("ytlive-chrome-visible");
        }, 250);
      }
    });

    document.addEventListener("fullscreenchange", () => {
      syncUi();
      showControlsTemporarily();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearAutoplayTimers();
        resetLiveSyncProgressTimers();
        return;
      }
      if (!startupAutoplaySettled && !userControlledPlayback) {
        scheduleStartupAutoplayBurst();
      }
      syncUi();
    });

    window.addEventListener("focus", () => {
      if (!document.hidden && !startupAutoplaySettled && !userControlledPlayback) {
        scheduleStartupAutoplayBurst();
      }
      if (!document.hidden && !startupLiveSyncSettled && !userOverrodeLivePosition) {
        ensureStartupLiveEdge();
      }
    });

    document.addEventListener(
      "wheel",
      (e) => {
        if (document.fullscreenElement) return;
        if (menuOpen && ui.menu?.contains(e.target)) return;
        if (Math.abs(e.deltaY) < 0.5) return;
        e.preventDefault();
        const pixels =
          e.deltaMode === 1
            ? e.deltaY * 32
            : e.deltaMode === 2
              ? e.deltaY * window.innerHeight
              : e.deltaY;
        try {
          window.parent.postMessage({ type: "YTLIVE_PLAYER_WHEEL", deltaY: pixels }, LIVE_ORIGIN);
        } catch {
          // ignore
        }
      },
      { passive: false }
    );

    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      if (key === "escape" && menuOpen) {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (key === " " || key === "k") {
        if (key === " " && menuOpen && ui.menu?.contains(document.activeElement)) return;
        e.preventDefault();
        togglePlayPause();
      } else if (key === "m") {
        e.preventDefault();
        toggleMute();
      } else if (key === "f") {
        e.preventDefault();
        toggleFullscreen();
      } else if (key === "t") {
        e.preventDefault();
        toggleTheater();
      } else if (key === "c") {
        e.preventDefault();
        toggleCaptions();
      } else if (key === "j") {
        e.preventDefault();
        seekBy(-10);
      } else if (key === "l") {
        e.preventDefault();
        seekBy(10);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekBy(-5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seekBy(5);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const isMuted = Boolean(safeCall(() => mp?.isMuted?.(), false) || getActiveVideo()?.muted);
        const rawVol = Number(safeCall(() => mp?.getVolume?.(), 100));
        const cur = isMuted ? 0 : Number.isFinite(rawVol) ? rawVol : 100;
        setVolumeLevel(cur + 5, { showBezel: true });
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        const isMuted = Boolean(safeCall(() => mp?.isMuted?.(), false) || getActiveVideo()?.muted);
        const rawVol = Number(safeCall(() => mp?.getVolume?.(), 100));
        const cur = isMuted ? 0 : Number.isFinite(rawVol) ? rawVol : 100;
        setVolumeLevel(cur - 5, { showBezel: true });
      } else if (/^[0-9]$/.test(key)) {
        const timing = getTimingInfo();
        if (timing.seekable) {
          e.preventDefault();
          markUserLivePositionControl();
          const frac = Number(key) / 10;
          seekToWindowSec(timing, timing.start + frac * timing.duration, true);
          showControlsTemporarily();
          syncUi();
        }
      }
    });

    window.addEventListener("message", (e) => {
      if (e.origin !== LIVE_ORIGIN || e.source !== window.parent || !e.data || typeof e.data !== "object") return;
      if (e.data.type === "YTLIVE_CHAT_STATE") {
        chatCollapsed = Boolean(e.data.collapsed);
        syncUi();
      } else if (e.data.type === "YTLIVE_MAX_QUALITY") {
        const nextCap = String(e.data.maxQuality || "");
        const nextEnabled =
          e.data.enabled === false || nextCap === "off"
            ? false
            : Boolean(QUALITY_HEIGHT[nextCap]);
        if (!nextEnabled) {
          if (qualityLockEnabled || maxQualityCap) {
            qualityLockEnabled = false;
            maxQualityCap = "";
            lastCapSignature = "";
            lastCapAppliedAt = 0;
            lastCapAttempts = 0;
            if (!userOverrodeQuality) {
              lockedQuality = "";
              safeCall(() => mp?.setPlaybackQualityRange?.("tiny", "highres"));
              safeCall(() => mp?.setPlaybackQuality?.("default"));
            }
            syncUi();
            if (menuOpen) renderMenu();
          }
        } else if (QUALITY_HEIGHT[nextCap] && (!qualityLockEnabled || nextCap !== maxQualityCap)) {
          qualityLockEnabled = true;
          maxQualityCap = nextCap;
          userOverrodeQuality = false;
          lastCapSignature = "";
          lastCapAppliedAt = 0;
          lastCapAttempts = 0;
          enforceMaxQualityCap({ force: true });
          syncUi();
          if (menuOpen) renderMenu();
        }
      } else if (e.data.type === "YTLIVE_LOCALE") {
        const nextLocale = matchPlayerLocale(e.data.locale);
        if (nextLocale && nextLocale !== activeLocale) {
          activeLocale = nextLocale;
          applyPlayerStaticLabels();
          syncUi();
          if (menuOpen) renderMenu();
        }
      } else if (e.data.type === "YTLIVE_PLAYER_CMD") {
        const cmd = e.data.cmd;
        if (cmd === "togglePlay") togglePlayPause();
        else if (cmd === "toggleMute") toggleMute();
        else if (cmd === "toggleCaptions") toggleCaptions();
        else if (cmd === "seekBy" && typeof e.data.delta === "number") seekBy(e.data.delta);
        else if (cmd === "ensureAutoplay") {
          if (!document.hidden && !startupAutoplaySettled && !userControlledPlayback) {
            scheduleStartupAutoplayBurst();
          }
          if (!document.hidden && !startupLiveSyncSettled && !userOverrodeLivePosition) {
            ensureStartupLiveEdge();
          }
        } else if (cmd === "userActivated") {
          if (autoplayMutedFallback) {
            tryAutoUnmuteOnParentActivation();
          }
        }
      }
    });
  }

  function bindVideoListeners(v) {
    if (!v || boundVideos.has(v)) return;
    boundVideos.add(v);
    for (const evt of ["play", "pause", "waiting", "playing", "volumechange", "ended", "ratechange"]) {
      v.addEventListener(evt, syncUi, { passive: true });
    }
    for (const evt of ["loadedmetadata", "loadeddata", "canplay"]) {
      v.addEventListener(
        evt,
        () => {
          if (!startupAutoplaySettled && !userControlledPlayback && !document.hidden) {
            attemptStartupAutoplay();
          }
          syncUi();
        },
        { passive: true }
      );
    }
    v.addEventListener(
      "durationchange",
      () => {
        if (!startupLiveSyncSettled && !userOverrodeLivePosition && !document.hidden) {
          ensureStartupLiveEdge();
        }
      },
      { passive: true }
    );
  }

  function attachPlayer(foundPlayer) {
    mp = foundPlayer;
    videoEl = mp.querySelector("video.html5-main-video") || mp.querySelector("video");
    document.documentElement.classList.add("ytlive-controls-ready");

    buildOverlay();
    wireGlobalListeners();
    hideExtraEmbedOverlays();

    bindVideoListeners(videoEl);

    const onQualityOrRateChange = () => {
      syncUi();
      if (menuOpen) renderMenu();
    };
    safeCall(() => mp.addEventListener?.("onStateChange", handlePlayerStateChange));
    safeCall(() => mp.addEventListener?.("onAutoplayBlocked", handleAutoplayBlocked));
    safeCall(() => mp.addEventListener?.("onPlaybackQualityChange", onQualityOrRateChange));
    safeCall(() => mp.addEventListener?.("onPlaybackRateChange", onQualityOrRateChange));

    let hideScheduled = false;
    const scheduleHideAndSync = (mutations) => {
      if (Array.isArray(mutations) && overlay && mutations.every((m) => overlay.contains(m.target))) {
        return;
      }
      if (hideScheduled) return;
      hideScheduled = true;
      requestAnimationFrame(() => {
        hideScheduled = false;
        hideExtraEmbedOverlays();
        enforceMaxQualityCap();
        const nextVideo = mp.querySelector("video.html5-main-video") || mp.querySelector("video");
        if (nextVideo && nextVideo !== videoEl) {
          videoEl = nextVideo;
          bindVideoListeners(videoEl);
        }
        syncUi();
      });
    };

    const observer = new MutationObserver(scheduleHideAndSync);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });

    if (!document.hidden) {
      scheduleStartupAutoplayBurst();
    }
    syncUi();
    showControlsTemporarily(3200);
    setInterval(() => {
      if (!document.hidden) syncUi();
    }, 250);

    try {
      window.parent.postMessage({ type: "YTLIVE_PLAYER_READY" }, LIVE_ORIGIN);
    } catch {
      // ignore
    }
  }

  function waitForMoviePlayer() {
    if (mp || moviePlayerPoll !== null) return;
    let visibleAttempts = 0;
    const tryAttach = () => {
      const candidate = document.getElementById("movie_player");
      if (candidate && typeof candidate.playVideo === "function") {
        if (moviePlayerPoll !== null) {
          clearInterval(moviePlayerPoll);
          moviePlayerPoll = null;
        }
        attachPlayer(candidate);
        return true;
      }
      return false;
    };

    if (tryAttach()) return;

    moviePlayerPoll = setInterval(() => {
      if (tryAttach()) return;
      if (!document.hidden) {
        visibleAttempts++;
        if (visibleAttempts > 180) {
          clearInterval(moviePlayerPoll);
          moviePlayerPoll = null;
        }
      }
    }, 100);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !mp) {
      waitForMoviePlayer();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", waitForMoviePlayer, { once: true });
  } else {
    waitForMoviePlayer();
  }
})();
