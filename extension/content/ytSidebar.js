// Injects a native-styled "Live" button directly underneath "Home" in both
// YouTube's expanded guide sidebar and collapsed mini-guide sidebar.

(() => {
  const FULL_ID = "ytlive-sidebar-entry-full";
  const MINI_ID = "ytlive-sidebar-entry-mini";
  const CHOICE_MODAL_ID = "ytlive-redirect-choice-modal";
  const PREFS_KEY = "ytlive_prefs_v1";
  const LIVE_URL = "https://live.youtube.com/";
  const YT_ORIGIN = "https://www.youtube.com";
  const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

  const VIDEOWALL_CARD_SELECTOR = ".ytp-modern-videowall-still, .ytp-videowall-still";

  const LIVE_CARD_SELECTOR = [
    "ytd-rich-item-renderer",
    "ytd-video-renderer",
    "ytd-compact-video-renderer",
    "ytd-grid-video-renderer",
    "yt-lockup-view-model",
    "ytd-playlist-video-renderer",
    "ytd-channel-featured-content-renderer",
    "ytd-notification-renderer",
    ".ytp-modern-videowall-still",
    ".ytp-videowall-still"
  ].join(", ");

  const LIVE_BADGE_SELECTOR = [
    'ytd-thumbnail-overlay-time-status-renderer[overlay-style="LIVE"]',
    ".badge-style-type-live-now",
    ".badge-style-type-live-now-alternate",
    ".yt-badge-shape--thumbnail-live",
    ".yt-badge-shape--live",
    ".badge-shape-wiz--thumbnail-live",
    ".badge-shape-wiz--live",
    ".ytBadgeShapeThumbnailLive",
    ".ytBadgeShapeLive"
  ].join(", ");

  const DURATION_OVERLAY_SELECTOR = [
    'ytd-thumbnail-overlay-time-status-renderer[overlay-style="DEFAULT"]',
    "yt-thumbnail-overlay-badge-view-model badge-shape",
    "yt-thumbnail-bottom-overlay-view-model badge-shape",
    "yt-thumbnail-badge-view-model badge-shape",
    "yt-thumbnail-view-model badge-shape",
    ".ytBadgeShapeThumbnailDefault",
    ".yt-badge-shape--thumbnail-default",
    ".badge-shape-wiz--thumbnail-default"
  ].join(", ");

  const BADGE_TEXT_SELECTOR = ".ytBadgeShapeText, .yt-badge-shape__text, .badge-shape-wiz__text, #text";

  const SIDEBAR_LIVE_LABELS = {
    en: "Live",
    "en-IN": "Live",
    ja: "ライブ",
    "zh-CN": "直播",
    "zh-TW": "直播",
    hi: "लाइव"
  };

  const CHOICE_STRINGS_EN = {
    brand: "Live for YouTube",
    titleStream: "Watch live streams on live.youtube.com?",
    titleHub: "Open live.youtube.com instead?",
    useLiveStream: "Watch on live.youtube.com",
    useLiveHub: "Open on live.youtube.com",
    stayYoutube: "Stay on YouTube",
    close: "Close"
  };

  const CHOICE_STRINGS = {
    en: CHOICE_STRINGS_EN,
    "en-IN": CHOICE_STRINGS_EN,
    ja: {
      brand: "Live for YouTube",
      titleStream: "ライブ配信を live.youtube.com で視聴しますか？",
      titleHub: "live.youtube.com を開きますか？",
      useLiveStream: "live.youtube.com で視聴",
      useLiveHub: "live.youtube.com を開く",
      stayYoutube: "このまま YouTube を使う",
      close: "閉じる"
    },
    "zh-CN": {
      brand: "Live for YouTube",
      titleStream: "在 live.youtube.com 上观看直播？",
      titleHub: "改在 live.youtube.com 打开？",
      useLiveStream: "在 live.youtube.com 观看",
      useLiveHub: "在 live.youtube.com 打开",
      stayYoutube: "留在 YouTube",
      close: "关闭"
    },
    "zh-TW": {
      brand: "Live for YouTube",
      titleStream: "在 live.youtube.com 上觀看直播？",
      titleHub: "改在 live.youtube.com 開啟？",
      useLiveStream: "在 live.youtube.com 觀看",
      useLiveHub: "在 live.youtube.com 開啟",
      stayYoutube: "留在 YouTube",
      close: "關閉"
    },
    hi: {
      brand: "Live for YouTube",
      titleStream: "क्या live.youtube.com पर लाइव स्ट्रीम देखें?",
      titleHub: "क्या live.youtube.com खोलें?",
      useLiveStream: "live.youtube.com पर देखें",
      useLiveHub: "live.youtube.com पर खोलें",
      stayYoutube: "YouTube पर रहें",
      close: "बंद करें"
    }
  };

  function matchLocaleTag(rawTag) {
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

  function resolveSidebarLocale(pref) {
    if (pref && pref !== "auto") {
      return matchLocaleTag(pref) || "en";
    }
    const candidates = [];
    const docLang = document.documentElement?.lang;
    if (docLang) candidates.push(docLang);
    try {
      const uiLang = chrome?.i18n?.getUILanguage?.();
      if (uiLang) candidates.push(uiLang);
    } catch {
      // ignore
    }
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
    for (const tag of candidates) {
      const matched = matchLocaleTag(tag);
      if (matched) return matched;
    }
    return "en";
  }

  const AVATAR_CONTAINER_SELECTOR = [
    "yt-decorated-avatar-view-model",
    ".ytDecoratedAvatarViewModelHost",
    "yt-avatar-shape",
    "yt-avatar-stack-view-model",
    ".yt-spec-avatar-shape",
    ".ytSpecAvatarShapeHost",
    ".ytLockupMetadataViewModelAvatar",
    ".yt-lockup-metadata-view-model__avatar",
    "#avatar-container",
    "#avatar",
    "#avatar-link",
    "#channel-thumbnail"
  ].join(", ");

  const DISMISSED_SESSION_KEY = "ytlive_prompt_dismissed_v1";

  let showSidebarButton = true;
  let redirectYoutubeLive = false;
  let redirectPromptAnswered = false;
  let qualityLockEnabled = false;
  let maxQuality = "hd2160";
  let localePref = "auto";
  let themePref = "dark";
  let prefsLoaded = false;
  let pendingWatchStatus = null;
  let lastRedirectedKey = "";
  let stayVideoId = "";
  let promptSessionDismissed = false;
  let activePromptKey = "";
  let activePromptContext = null;

  try {
    promptSessionDismissed = sessionStorage.getItem(DISMISSED_SESSION_KEY) === "1";
  } catch {
    promptSessionDismissed = false;
  }

  function markPromptSessionDismissed() {
    promptSessionDismissed = true;
    try {
      sessionStorage.setItem(DISMISSED_SESSION_KEY, "1");
    } catch {
      // ignore
    }
  }

  function getLiveButtonLabel() {
    return SIDEBAR_LIVE_LABELS[resolveSidebarLocale(localePref)] || "Live";
  }

  function getChoiceStrings() {
    return CHOICE_STRINGS[resolveSidebarLocale(localePref)] || CHOICE_STRINGS_EN;
  }

  function hasStayFlag(urlObj) {
    if (!urlObj) return false;
    return urlObj.searchParams.has("ytlive_stay") || urlObj.hash.includes("ytlive_stay");
  }

  function extractStayKeyFromUrl(urlObj) {
    if (!urlObj) return "";
    if (urlObj.pathname === "/watch") {
      const v = urlObj.searchParams.get("v") || "";
      if (VIDEO_ID_RE.test(v)) return v;
    }
    const liveMatch = urlObj.pathname.match(/^\/live\/([A-Za-z0-9_-]{11})\/?$/);
    if (liveMatch) return liveMatch[1];
    return urlObj.pathname;
  }

  function captureStayFromCurrentUrl() {
    try {
      const u = new URL(location.href);
      if (hasStayFlag(u)) {
        stayVideoId = extractStayKeyFromUrl(u);
      }
    } catch {
      // ignore
    }
  }

  captureStayFromCurrentUrl();

  const LIVE_FRAME_PATH =
    "M6.4 6.25H16.9L19.5 8.85V15.85A1.9 1.9 0 0 1 17.6 17.75H7.1L4.5 15.15V8.15A1.9 1.9 0 0 1 6.4 6.25Z";
  const LIVE_PLAY_PATH =
    "M10.1 9.8Q10.1 9.1 10.75 9.45L14.65 11.65Q15.3 12 14.65 12.35L10.75 14.55Q10.1 14.9 10.1 14.2Z";
  const LIVE_ARCS_PATH =
    "M18.2 3.5A4.6 4.6 0 0 1 22.3 7.6M5.8 20.5A4.6 4.6 0 0 1 1.7 16.4";

  function createLiveIconSvg() {
    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");

    const frame = document.createElementNS(svgNs, "path");
    frame.setAttribute("d", LIVE_FRAME_PATH);
    frame.setAttribute("stroke", "currentColor");
    frame.setAttribute("stroke-width", "1.5");
    frame.setAttribute("stroke-linejoin", "round");

    const play = document.createElementNS(svgNs, "path");
    play.setAttribute("d", LIVE_PLAY_PATH);
    play.setAttribute("fill", "currentColor");

    const arcs = document.createElementNS(svgNs, "path");
    arcs.setAttribute("d", LIVE_ARCS_PATH);
    arcs.setAttribute("stroke", "currentColor");
    arcs.setAttribute("stroke-width", "1.5");
    arcs.setAttribute("stroke-linecap", "round");

    svg.appendChild(frame);
    svg.appendChild(play);
    svg.appendChild(arcs);
    return svg;
  }

  function createBrandBadgeSvg() {
    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("viewBox", "0 0 128 128");
    svg.setAttribute("width", "22");
    svg.setAttribute("height", "22");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const paths = [
      { d: "M97 28L117.5 48.5V95A10.5 10.5 0 0 1 107 105.5H36.5L16 85L44 44Z", fill: "#8B021E" },
      { d: "M26.5 28H97L112 43V89.5A10.5 10.5 0 0 1 101.5 100H31L16 85V38.5A10.5 10.5 0 0 1 26.5 28Z", fill: "#FF1F40" },
      { d: "M50.5 51Q50.5 45.5 55.3 48.2L78.7 61.3Q83.5 64 78.7 66.7L55.3 79.8Q50.5 82.5 50.5 77Z", fill: "#FFFFFF" },
      { d: "M101.2 20.1A21 21 0 0 1 119.9 38.8", stroke: "#FF1F40", "stroke-width": "5.6", "stroke-linecap": "round" },
      { d: "M26.8 107.9A21 21 0 0 1 8.1 89.2", stroke: "#FF1F40", "stroke-width": "5.6", "stroke-linecap": "round" }
    ];
    for (const def of paths) {
      const p = document.createElementNS(svgNs, "path");
      for (const [k, v] of Object.entries(def)) p.setAttribute(k, v);
      svg.appendChild(p);
    }
    return svg;
  }

  function createCloseIconSvg() {
    const svgNs = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNs, "svg");
    svg.setAttribute("viewBox", "0 0 20 20");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(svgNs, "path");
    p.setAttribute("d", "M5 5l10 10M15 5 5 15");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.8");
    p.setAttribute("stroke-linecap", "round");
    svg.appendChild(p);
    return svg;
  }

  async function saveRedirectPreference(useLiveExtension) {
    redirectYoutubeLive = Boolean(useLiveExtension);
    redirectPromptAnswered = true;
    try {
      const data = await chrome.storage.local.get(PREFS_KEY);
      const current = data?.[PREFS_KEY] && typeof data[PREFS_KEY] === "object" ? data[PREFS_KEY] : {};
      await chrome.storage.local.set({
        [PREFS_KEY]: {
          ...current,
          redirectYoutubeLive,
          redirectPromptAnswered: true
        }
      });
    } catch {
      // Ignore storage errors if extension context was reloaded.
    }
  }

  function closeRedirectChoiceModal() {
    document.getElementById(CHOICE_MODAL_ID)?.remove();
    activePromptContext = null;
    activePromptKey = "";
  }

  function followOriginalYoutubeNavigation(ctx) {
    if (!ctx || ctx.alreadyOnPage || !ctx.originalHref) return;
    if (ctx.newTab) {
      window.open(ctx.originalHref, "_blank", "noopener");
    } else {
      location.assign(ctx.originalHref);
    }
  }

  let lastPrewarmAt = 0;
  function prewarmYtLiveHome() {
    const now = Date.now();
    if (now - lastPrewarmAt < 15_000) return;
    lastPrewarmAt = now;
    try {
      chrome.runtime.sendMessage({ type: "YT_PREWARM_HOME", route: "recommended" }, () => {
        void chrome.runtime.lastError;
      });
    } catch {
      // ignore
    }
  }

  function followLiveExtensionNavigation(ctx) {
    if (!ctx) return;
    const vid = ctx.kind === "stream" && VIDEO_ID_RE.test(ctx.videoId || "") ? ctx.videoId : "";
    const targetUrl = vid ? `${LIVE_URL}watch?v=${encodeURIComponent(vid)}` : LIVE_URL;
    if (!vid && !ctx.newTab) {
      prewarmYtLiveHome();
    }
    if (ctx.newTab) {
      openYtLivePage({ newTab: true, background: Boolean(ctx.background), videoId: vid });
    } else if (ctx.alreadyOnPage) {
      location.replace(targetUrl);
    } else {
      location.assign(targetUrl);
    }
  }

  function mountRedirectChoiceModal(ctx) {
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", () => {
        if (!redirectPromptAnswered && !promptSessionDismissed && activePromptContext === ctx) {
          mountRedirectChoiceModal(ctx);
        }
      }, { once: true });
      return;
    }

    document.getElementById(CHOICE_MODAL_ID)?.remove();
    const copy = getChoiceStrings();
    const isHub = ctx.kind === "hub";

    const backdrop = document.createElement("div");
    backdrop.id = CHOICE_MODAL_ID;
    backdrop.className = "ytlive-choice-backdrop";
    backdrop.dataset.theme = themePref;
    backdrop.setAttribute("lang", resolveSidebarLocale(localePref));
    backdrop.setAttribute("role", "presentation");

    const dialog = document.createElement("div");
    dialog.className = "ytlive-choice-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "ytliveChoiceTitle");

    const topRow = document.createElement("div");
    topRow.className = "ytlive-choice-top";

    const brand = document.createElement("div");
    brand.className = "ytlive-choice-brand";
    brand.appendChild(createBrandBadgeSvg());
    const brandText = document.createElement("span");
    brandText.textContent = copy.brand;
    brand.appendChild(brandText);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ytlive-choice-close";
    closeBtn.setAttribute("aria-label", copy.close);
    closeBtn.setAttribute("title", copy.close);
    closeBtn.appendChild(createCloseIconSvg());

    topRow.append(brand, closeBtn);

    const title = document.createElement("h2");
    title.id = "ytliveChoiceTitle";
    title.className = "ytlive-choice-title";
    title.textContent = isHub ? copy.titleHub : copy.titleStream;

    const actions = document.createElement("div");
    actions.className = "ytlive-choice-actions";

    const primaryBtn = document.createElement("button");
    primaryBtn.type = "button";
    primaryBtn.className = "ytlive-choice-btn ytlive-choice-btn-primary";
    primaryBtn.textContent = isHub ? copy.useLiveHub : copy.useLiveStream;

    const secondaryBtn = document.createElement("button");
    secondaryBtn.type = "button";
    secondaryBtn.className = "ytlive-choice-btn ytlive-choice-btn-secondary";
    secondaryBtn.textContent = copy.stayYoutube;

    actions.append(primaryBtn, secondaryBtn);
    dialog.append(topRow, title, actions);
    backdrop.appendChild(dialog);

    const handleDismiss = () => {
      const current = activePromptContext;
      markPromptSessionDismissed();
      closeRedirectChoiceModal();
      followOriginalYoutubeNavigation(current);
    };

    primaryBtn.addEventListener("click", async () => {
      const current = activePromptContext;
      closeRedirectChoiceModal();
      await saveRedirectPreference(true);
      followLiveExtensionNavigation(current);
    });

    secondaryBtn.addEventListener("click", async () => {
      const current = activePromptContext;
      closeRedirectChoiceModal();
      await saveRedirectPreference(false);
      followOriginalYoutubeNavigation(current);
    });

    closeBtn.addEventListener("click", handleDismiss);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) handleDismiss();
    });

    document.body.appendChild(backdrop);
    primaryBtn.focus();
  }

  function openRedirectChoiceModal(ctx) {
    if (redirectPromptAnswered || promptSessionDismissed) return;
    const key = `${ctx.kind}:${ctx.videoId || ""}:${ctx.originalHref || location.href}`;
    if (activePromptKey === key && document.getElementById(CHOICE_MODAL_ID)) return;
    activePromptKey = key;
    activePromptContext = ctx;
    mountRedirectChoiceModal(ctx);
  }

  function isYoutubeLiveHubPath(pathname = location.pathname) {
    return pathname === "/live" || pathname === "/live/";
  }

  function maybePromptForLiveHubPage() {
    if (!prefsLoaded || redirectPromptAnswered || promptSessionDismissed) return;
    if (!isYoutubeLiveHubPath()) return;
    try {
      if (hasStayFlag(new URL(location.href))) return;
    } catch {
      return;
    }
    openRedirectChoiceModal({
      kind: "hub",
      videoId: "",
      originalHref: location.href,
      alreadyOnPage: true,
      newTab: false,
      background: false
    });
  }

  function openYtLivePage({ newTab = false, background = false, videoId = "" } = {}) {
    try {
      chrome.runtime.sendMessage({
        type: "OPEN_YT_LIVE",
        newTab,
        background,
        videoId
      });
    } catch {
      // Ignore if extension context was invalidated after an extension reload.
    }
  }

  function extractWatchVideoIdFromUrl(rawHref) {
    if (!rawHref) return "";
    try {
      const parsed = new URL(rawHref, YT_ORIGIN);
      if (parsed.origin !== YT_ORIGIN) return "";
      if (hasStayFlag(parsed)) return "";
      if (parsed.pathname === "/watch") {
        const v = parsed.searchParams.get("v") || "";
        return VIDEO_ID_RE.test(v) ? v : "";
      }
      const liveMatch = parsed.pathname.match(/^\/live\/([A-Za-z0-9_-]{11})\/?$/);
      if (liveMatch) return liveMatch[1];
    } catch {
      // ignore
    }
    return "";
  }

  function isDurationTimestamp(rawText) {
    return /^\d+:\d+(?::\d+)?$/.test(String(rawText || "").trim());
  }

  function isElementHidden(node, stopAt = null) {
    if (!node || !node.isConnected) return true;
    if (node.closest("[hidden]")) return true;
    let cur = node;
    while (cur && cur.nodeType === Node.ELEMENT_NODE) {
      if (cur.hasAttribute("hidden")) return true;
      try {
        const style = getComputedStyle(cur);
        if (style.display === "none" || style.visibility === "hidden") {
          return true;
        }
      } catch {
        // ignore
      }
      if (stopAt && cur === stopAt) break;
      cur = cur.parentElement;
    }
    return false;
  }

  function elementHasDurationTimestamp(node, boundary) {
    if (!node) return false;
    if (isDurationTimestamp(node.textContent)) return true;
    const textNodes = node.querySelectorAll(BADGE_TEXT_SELECTOR);
    for (const textNode of textNodes) {
      if (isElementHidden(textNode, boundary)) continue;
      if (isDurationTimestamp(textNode.textContent)) return true;
    }
    return false;
  }

  function getBadgeLabelText(node, boundary) {
    const textNodes = node.querySelectorAll(BADGE_TEXT_SELECTOR);
    if (textNodes.length > 0) {
      for (const textNode of textNodes) {
        if (isElementHidden(textNode, boundary)) continue;
        const text = (textNode.textContent || "").trim();
        if (text) return text;
      }
      return "";
    }
    return (node.textContent || "").trim();
  }

  function isLiveCardAnchor(anchor) {
    if (!anchor) return false;
    const card = anchor.closest(LIVE_CARD_SELECTOR);
    if (!card) return false;

    // Player endscreen videowall tiles always include a hidden .ytp-*-videowall-still-info-live
    // node in the DOM and toggle live state via data-is-live="true" on the card element.
    if (card.matches(VIDEOWALL_CARD_SELECTOR)) {
      if (
        card.getAttribute("data-is-live") !== "true" ||
        card.getAttribute("data-is-upcoming") === "true" ||
        card.getAttribute("data-is-list") === "true" ||
        card.getAttribute("data-is-mix") === "true"
      ) {
        return false;
      }
      const durationEl = card.querySelector(
        ".ytp-modern-videowall-still-info-duration, .ytp-videowall-still-info-duration"
      );
      if (durationEl && !isElementHidden(durationEl, card) && isDurationTimestamp(durationEl.textContent)) {
        return false;
      }
      return true;
    }

    for (const upcoming of card.querySelectorAll('[overlay-style="UPCOMING"]')) {
      if (!isElementHidden(upcoming, card)) return false;
    }

    // A thumbnail duration timestamp (e.g. "12:34") indicates a VOD, even if the creator's avatar has a LIVE ring.
    const durationOverlays = card.querySelectorAll(DURATION_OVERLAY_SELECTOR);
    for (const d of durationOverlays) {
      if (d.closest(AVATAR_CONTAINER_SELECTOR)) continue;
      if (isElementHidden(d, card)) continue;
      if (elementHasDurationTimestamp(d, card)) {
        return false;
      }
    }

    const liveMatches = card.querySelectorAll(LIVE_BADGE_SELECTOR);
    for (const node of liveMatches) {
      if (node.closest(AVATAR_CONTAINER_SELECTOR)) continue;
      if (isElementHidden(node, card)) continue;
      return true;
    }

    const badges = card.querySelectorAll(
      "yt-thumbnail-overlay-badge-view-model badge-shape, yt-thumbnail-bottom-overlay-view-model badge-shape, yt-thumbnail-badge-view-model badge-shape, badge-shape"
    );
    for (const b of badges) {
      if (b.closest(AVATAR_CONTAINER_SELECTOR)) continue;
      if (isElementHidden(b, card)) continue;
      const raw = getBadgeLabelText(b, card);
      const upper = raw.toUpperCase();
      if (
        upper === "LIVE" ||
        raw === "ライブ" ||
        raw === "ライブ配信中" ||
        raw === "直播" ||
        raw === "正在直播" ||
        raw === "直播中" ||
        raw === "लाइव" ||
        raw === "अभी लाइव"
      ) {
        return true;
      }
    }
    return false;
  }

  function handleLiveCardNavigation(e, { isMiddleClick = false } = {}) {
    if (!prefsLoaded) return;
    if (!redirectYoutubeLive && (redirectPromptAnswered || promptSessionDismissed)) return;
    const anchor = e.target?.closest?.("a[href]");
    if (!anchor) return;
    if (anchor.closest(`#${FULL_ID}, #${MINI_ID}, #${CHOICE_MODAL_ID}`)) return;

    const rawHref = anchor.getAttribute("href");
    const videoId = extractWatchVideoIdFromUrl(rawHref);
    if (!videoId) return;
    if (!isLiveCardAnchor(anchor)) return;

    e.preventDefault();
    e.stopPropagation();

    const newTab = isMiddleClick || e.ctrlKey || e.metaKey || e.shiftKey;
    if (!redirectYoutubeLive && !redirectPromptAnswered) {
      let resolvedHref = "";
      try {
        resolvedHref = new URL(rawHref, YT_ORIGIN).href;
      } catch {
        resolvedHref = `${YT_ORIGIN}/watch?v=${encodeURIComponent(videoId)}`;
      }
      openRedirectChoiceModal({
        kind: "stream",
        videoId,
        originalHref: resolvedHref,
        alreadyOnPage: false,
        newTab,
        background: isMiddleClick || e.ctrlKey || e.metaKey
      });
      return;
    }

    if (newTab) {
      openYtLivePage({
        newTab: true,
        background: isMiddleClick || e.ctrlKey || e.metaKey,
        videoId
      });
    } else {
      location.assign(`${LIVE_URL}watch?v=${encodeURIComponent(videoId)}`);
    }
  }

  function maybeRedirectFromWatchStatus(status) {
    if (!status) return;
    if (!redirectYoutubeLive && (redirectPromptAnswered || promptSessionDismissed)) return;
    if (!status.isLiveNow || status.playableInEmbed === false) return;
    const vid = String(status.videoId || "");
    if (!VIDEO_ID_RE.test(vid)) return;

    try {
      const current = new URL(location.href);
      if (hasStayFlag(current) || (stayVideoId && stayVideoId === vid)) return;
      if (status.href && status.href !== location.href) return;
    } catch {
      return;
    }

    if (!redirectYoutubeLive && !redirectPromptAnswered) {
      openRedirectChoiceModal({
        kind: "stream",
        videoId: vid,
        originalHref: location.href,
        alreadyOnPage: true,
        newTab: false,
        background: false
      });
      return;
    }

    const key = `${location.href}::${vid}`;
    if (lastRedirectedKey === key) return;
    lastRedirectedKey = key;
    location.replace(`${LIVE_URL}watch?v=${encodeURIComponent(vid)}`);
  }

  function requestWatchStatus() {
    try {
      window.postMessage({ type: "YTLIVE_YT_QUERY_STATUS" }, YT_ORIGIN);
    } catch {
      // ignore
    }
  }

  function syncYoutubeMaxQuality() {
    try {
      window.postMessage(
        {
          type: "YTLIVE_YT_SET_MAX_QUALITY",
          maxQuality,
          enabled: Boolean(qualityLockEnabled)
        },
        YT_ORIGIN
      );
    } catch {
      // ignore
    }
  }

  function attachOpenHandlers(anchor) {
    anchor.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const newTab = e.ctrlKey || e.metaKey || e.shiftKey;
      openYtLivePage({ newTab, background: e.ctrlKey || e.metaKey });
    });

    anchor.addEventListener("auxclick", (e) => {
      if (e.button !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      openYtLivePage({ newTab: true, background: true });
    });

    anchor.addEventListener("pointerdown", () => {
      prewarmYtLiveHome();
    }, { passive: true });

    anchor.addEventListener("mousedown", (e) => {
      if (e.button === 1) {
        e.preventDefault();
      }
    });

    anchor.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        openYtLivePage({ newTab: e.ctrlKey || e.metaKey });
      }
    });
  }

  function isHomeEntry(entry) {
    const link = entry.querySelector("a#endpoint") || entry.querySelector("a");
    if (!link) return false;
    const href = link.getAttribute("href");
    if (href === "/" || href === "https://www.youtube.com/") return true;
    const title = (link.getAttribute("title") || link.getAttribute("aria-label") || "").trim();
    const lower = title.toLowerCase();
    return lower === "home" || title === "ホーム" || title === "首页" || title === "首頁" || title === "होम";
  }

  function findFullHomeEntry() {
    const entries = document.querySelectorAll(
      "ytd-guide-renderer ytd-guide-section-renderer #items > ytd-guide-entry-renderer"
    );
    for (const entry of entries) {
      if (isHomeEntry(entry)) return entry;
    }
    return null;
  }

  function findMiniHomeEntry() {
    const entries = document.querySelectorAll(
      "ytd-mini-guide-renderer #items > ytd-mini-guide-entry-renderer"
    );
    for (const entry of entries) {
      if (isHomeEntry(entry)) return entry;
    }
    return null;
  }

  function syncFullEntryMetrics(liveEl, homeEntry) {
    liveEl.dataset.brandStyle = homeEntry.hasAttribute("brand-style") ? "true" : "false";
    if (homeEntry.offsetHeight <= 0) return;

    const homePaper =
      homeEntry.querySelector("tp-yt-paper-item") || homeEntry.querySelector("a#endpoint");
    const homeIcon = homeEntry.querySelector("yt-icon.guide-icon");
    const homeTitle = homeEntry.querySelector(".title");

    const entryStyle = getComputedStyle(homeEntry);
    if (entryStyle.borderRadius) {
      liveEl.style.setProperty("--ytlive-entry-radius", entryStyle.borderRadius);
    }

    if (homePaper) {
      const paperStyle = getComputedStyle(homePaper);
      if (paperStyle.minHeight && paperStyle.minHeight !== "0px") {
        liveEl.style.setProperty("--ytlive-entry-height", paperStyle.minHeight);
      }
      if (paperStyle.paddingLeft) {
        liveEl.style.setProperty("--ytlive-entry-pad-inline", paperStyle.paddingLeft);
      }
    }

    if (homeIcon) {
      const iconStyle = getComputedStyle(homeIcon);
      const gap = iconStyle.marginInlineEnd || iconStyle.marginRight;
      if (gap && parseFloat(gap) > 0) {
        liveEl.style.setProperty("--ytlive-icon-gap", gap);
      }
    }

    if (homeTitle) {
      const titleStyle = getComputedStyle(homeTitle);
      if (titleStyle.fontFamily) {
        liveEl.style.setProperty("--ytlive-title-font", titleStyle.fontFamily);
      }
      if (titleStyle.fontSize) {
        liveEl.style.setProperty("--ytlive-title-size", titleStyle.fontSize);
      }
      if (titleStyle.lineHeight) {
        liveEl.style.setProperty("--ytlive-title-line-height", titleStyle.lineHeight);
      }
      if (titleStyle.color) {
        liveEl.style.setProperty("--ytlive-text-color", titleStyle.color);
      }
    }
  }

  function syncMiniEntryMetrics(liveEl, homeEntry) {
    liveEl.dataset.noLabels = homeEntry.hasAttribute("no-labels") ? "true" : "false";
    liveEl.dataset.rail = homeEntry.hasAttribute("rail") ? "true" : "false";
    if (homeEntry.offsetHeight <= 0) return;

    const entryStyle = getComputedStyle(homeEntry);
    if (entryStyle.borderRadius) {
      liveEl.style.setProperty("--ytlive-mini-radius", entryStyle.borderRadius);
    }

    const homeLink = homeEntry.querySelector("a#endpoint");
    if (homeLink) {
      const linkStyle = getComputedStyle(homeLink);
      if (linkStyle.width && linkStyle.width !== "auto" && linkStyle.width !== "0px") {
        liveEl.style.setProperty("--ytlive-mini-width", linkStyle.width);
      }
      if (linkStyle.padding) {
        liveEl.style.setProperty("--ytlive-mini-padding", linkStyle.padding);
      }
      if (linkStyle.color) {
        liveEl.style.setProperty("--ytlive-text-color", linkStyle.color);
      }
    }
    const homeMiniTitle = homeEntry.querySelector(".title");
    if (homeMiniTitle) {
      const miniTitleStyle = getComputedStyle(homeMiniTitle);
      if (miniTitleStyle.color) {
        liveEl.style.setProperty("--ytlive-text-color", miniTitleStyle.color);
      }
    }
  }

  function buildFullLiveEntry() {
    const liveLabel = getLiveButtonLabel();
    const wrapper = document.createElement("div");
    wrapper.id = FULL_ID;
    wrapper.className = "ytlive-guide-entry";

    const link = document.createElement("a");
    link.className = "ytlive-guide-link";
    link.setAttribute("href", LIVE_URL);
    link.setAttribute("role", "link");
    link.setAttribute("tabindex", "0");
    link.setAttribute("title", liveLabel);
    link.setAttribute("aria-label", liveLabel);

    const icon = document.createElement("span");
    icon.className = "ytlive-guide-icon";
    icon.appendChild(createLiveIconSvg());

    const title = document.createElement("span");
    title.className = "ytlive-guide-title";
    title.textContent = liveLabel;

    link.appendChild(icon);
    link.appendChild(title);
    wrapper.appendChild(link);
    attachOpenHandlers(link);
    return wrapper;
  }

  function buildMiniLiveEntry() {
    const liveLabel = getLiveButtonLabel();
    const wrapper = document.createElement("div");
    wrapper.id = MINI_ID;
    wrapper.className = "ytlive-mini-guide-entry";

    const link = document.createElement("a");
    link.className = "ytlive-mini-guide-link";
    link.setAttribute("href", LIVE_URL);
    link.setAttribute("role", "link");
    link.setAttribute("tabindex", "0");
    link.setAttribute("title", liveLabel);
    link.setAttribute("aria-label", liveLabel);

    const icon = document.createElement("span");
    icon.className = "ytlive-mini-guide-icon";
    icon.appendChild(createLiveIconSvg());

    const title = document.createElement("span");
    title.className = "ytlive-mini-guide-title";
    title.textContent = liveLabel;

    link.appendChild(icon);
    link.appendChild(title);
    wrapper.appendChild(link);
    attachOpenHandlers(link);
    return wrapper;
  }

  function updateEntryLabel(wrapper, titleSelector) {
    if (!wrapper) return;
    const liveLabel = getLiveButtonLabel();
    const link = wrapper.querySelector("a");
    if (link) {
      if (link.getAttribute("title") !== liveLabel) link.setAttribute("title", liveLabel);
      if (link.getAttribute("aria-label") !== liveLabel) link.setAttribute("aria-label", liveLabel);
    }
    const titleEl = wrapper.querySelector(titleSelector);
    if (titleEl && titleEl.textContent !== liveLabel) {
      titleEl.textContent = liveLabel;
    }
  }

  function ensureFullLiveButton() {
    const homeEntry = findFullHomeEntry();
    if (!homeEntry) return;

    let liveEl = document.getElementById(FULL_ID);
    if (!liveEl) {
      liveEl = buildFullLiveEntry();
    }

    if (homeEntry.nextElementSibling !== liveEl) {
      homeEntry.insertAdjacentElement("afterend", liveEl);
    }

    updateEntryLabel(liveEl, ".ytlive-guide-title");
    syncFullEntryMetrics(liveEl, homeEntry);
  }

  function ensureMiniLiveButton() {
    const homeEntry = findMiniHomeEntry();
    if (!homeEntry) return;

    let liveEl = document.getElementById(MINI_ID);
    if (!liveEl) {
      liveEl = buildMiniLiveEntry();
    }

    if (homeEntry.nextElementSibling !== liveEl) {
      homeEntry.insertAdjacentElement("afterend", liveEl);
    }

    updateEntryLabel(liveEl, ".ytlive-mini-guide-title");
    syncMiniEntryMetrics(liveEl, homeEntry);
  }

  function removeSidebarButtons() {
    document.getElementById(FULL_ID)?.remove();
    document.getElementById(MINI_ID)?.remove();
  }

  function syncSidebarButtons() {
    if (!showSidebarButton) {
      removeSidebarButtons();
      return;
    }
    ensureFullLiveButton();
    ensureMiniLiveButton();
  }

  let syncTimer = null;
  function scheduleSync() {
    if (syncTimer !== null) return;
    syncTimer = setTimeout(() => {
      syncTimer = null;
      syncSidebarButtons();
    }, 120);
  }

  function needsSync() {
    if (!showSidebarButton) {
      return Boolean(document.getElementById(FULL_ID) || document.getElementById(MINI_ID));
    }

    const expectedLabel = getLiveButtonLabel();
    const fullHome = findFullHomeEntry();
    if (fullHome) {
      const fullEl = document.getElementById(FULL_ID);
      if (
        !fullEl ||
        !fullEl.isConnected ||
        fullHome.nextElementSibling !== fullEl ||
        fullEl.querySelector(".ytlive-guide-title")?.textContent !== expectedLabel
      ) {
        return true;
      }
    }

    const miniHome = findMiniHomeEntry();
    if (miniHome) {
      const miniEl = document.getElementById(MINI_ID);
      if (
        !miniEl ||
        !miniEl.isConnected ||
        miniHome.nextElementSibling !== miniEl ||
        miniEl.querySelector(".ytlive-mini-guide-title")?.textContent !== expectedLabel
      ) {
        return true;
      }
    }

    return false;
  }

  async function loadSidebarPref() {
    try {
      const data = await chrome.storage.local.get(PREFS_KEY);
      const prefs = data?.[PREFS_KEY];
      showSidebarButton = prefs?.showYoutubeSidebarButton !== false;
      redirectYoutubeLive = prefs?.redirectYoutubeLive === true;
      redirectPromptAnswered =
        prefs?.redirectPromptAnswered === true || prefs?.redirectYoutubeLive === true;
      qualityLockEnabled = prefs?.qualityLockEnabled === true;
      maxQuality = typeof prefs?.maxQuality === "string" && prefs.maxQuality ? prefs.maxQuality : "hd2160";
      localePref = typeof prefs?.locale === "string" && prefs.locale ? prefs.locale : "auto";
      themePref = prefs?.theme === "light" ? "light" : "dark";
    } catch {
      showSidebarButton = true;
      redirectYoutubeLive = false;
      redirectPromptAnswered = false;
      qualityLockEnabled = false;
      maxQuality = "hd2160";
      localePref = "auto";
      themePref = "dark";
    }
    prefsLoaded = true;
    syncSidebarButtons();
    syncYoutubeMaxQuality();
    if (pendingWatchStatus) {
      const pending = pendingWatchStatus;
      pendingWatchStatus = null;
      maybeRedirectFromWatchStatus(pending);
    } else {
      requestWatchStatus();
    }
    maybePromptForLiveHubPage();
  }

  if (chrome?.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local" || !changes[PREFS_KEY]) return;
      const nextPrefs = changes[PREFS_KEY].newValue || {};
      showSidebarButton = nextPrefs.showYoutubeSidebarButton !== false;
      redirectYoutubeLive = nextPrefs.redirectYoutubeLive === true;
      redirectPromptAnswered =
        nextPrefs.redirectPromptAnswered === true || nextPrefs.redirectYoutubeLive === true;
      if (redirectPromptAnswered) {
        closeRedirectChoiceModal();
      }
      const prevLocalePref = localePref;
      localePref = typeof nextPrefs.locale === "string" && nextPrefs.locale ? nextPrefs.locale : "auto";
      themePref = nextPrefs.theme === "light" ? "light" : "dark";
      const openChoiceModal = document.getElementById(CHOICE_MODAL_ID);
      if (openChoiceModal) {
        openChoiceModal.dataset.theme = themePref;
      }
      const nextQualityEnabled = nextPrefs.qualityLockEnabled === true;
      const nextMaxQ =
        typeof nextPrefs.maxQuality === "string" && nextPrefs.maxQuality ? nextPrefs.maxQuality : "hd2160";
      const qualityChanged = nextMaxQ !== maxQuality || nextQualityEnabled !== qualityLockEnabled;
      qualityLockEnabled = nextQualityEnabled;
      maxQuality = nextMaxQ;
      syncSidebarButtons();
      if (localePref !== prevLocalePref && activePromptContext && document.getElementById(CHOICE_MODAL_ID)) {
        mountRedirectChoiceModal(activePromptContext);
      }
      if (qualityChanged) {
        syncYoutubeMaxQuality();
      }
    });
  }

  window.addEventListener("message", (e) => {
    if (e.source !== window || e.origin !== YT_ORIGIN) return;
    if (e.data?.type === "YTLIVE_YT_REQUEST_QUALITY") {
      if (prefsLoaded) syncYoutubeMaxQuality();
      return;
    }
    if (e.data?.type !== "YTLIVE_YT_WATCH_STATUS") return;
    if (!prefsLoaded) {
      pendingWatchStatus = e.data;
      return;
    }
    maybeRedirectFromWatchStatus(e.data);
  });

  loadSidebarPref();

  const observer = new MutationObserver(() => {
    if (needsSync()) {
      scheduleSync();
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // Re-sync sidebar colors when YouTube toggles between Light and Dark themes.
  const themeObserver = new MutationObserver(() => {
    document.getElementById(FULL_ID)?.style.removeProperty("--ytlive-text-color");
    document.getElementById(MINI_ID)?.style.removeProperty("--ytlive-text-color");
    scheduleSync();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["dark"]
  });

  document.addEventListener(
    "click",
    (e) => {
      if (e.target?.closest?.("#guide-button")) {
        scheduleSync();
      }
      if (e.button === 0) {
        handleLiveCardNavigation(e, { isMiddleClick: false });
      }
    },
    true
  );

  document.addEventListener(
    "auxclick",
    (e) => {
      if (e.button === 1) {
        handleLiveCardNavigation(e, { isMiddleClick: true });
      }
    },
    true
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && activePromptContext && document.getElementById(CHOICE_MODAL_ID)) {
        e.preventDefault();
        e.stopPropagation();
        const current = activePromptContext;
        markPromptSessionDismissed();
        closeRedirectChoiceModal();
        followOriginalYoutubeNavigation(current);
      }
    },
    true
  );

  window.addEventListener("yt-navigate-finish", () => {
    captureStayFromCurrentUrl();
    if (activePromptContext?.alreadyOnPage && activePromptContext.originalHref !== location.href) {
      closeRedirectChoiceModal();
    }
    scheduleSync();
    requestWatchStatus();
    maybePromptForLiveHubPage();
  });
  window.addEventListener("resize", scheduleSync);
})();
