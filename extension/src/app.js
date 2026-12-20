import {
  DEFAULT_PREFS,
  HIDDEN_CHANNELS_KEY,
  HIDDEN_STREAMS_KEY,
  PREFS_KEY,
  cacheClear,
  cacheGet,
  cacheSet,
  clearHiddenChannels,
  clearHiddenStreams,
  clearPersistentSnapshots,
  ensureRegionDefaultMigrated,
  extractGamesSnapshot,
  extractHomeSnapshot,
  extractSubsSnapshot,
  getChannelBlockKey,
  hideChannelRecord,
  hideStreamRecord,
  loadInitialStorageState,
  normalizeChannelUrl,
  normalizeHandle,
  parseInitialStorageState,
  rememberGameSlugs,
  resetPrefs,
  saveHomeSnapshot,
  saveSubsSnapshot,
  unhideChannelRecord,
  unhideStreamRecord,
  updatePrefs
} from "./storage.js";
import {
  LANGUAGE_OPTIONS,
  REGION_OPTIONS,
  buildGameBoxArtVariants,
  clearBackgroundCache,
  enrichStreamsGame,
  fetchBrowseShelfEnrich,
  fetchBrowseShelfFast,
  fetchBrowseShelfInitial,
  fetchChannelWatchExtras,
  fetchGameStreams,
  fetchGameStreamsEnrich,
  fetchGameStreamsFast,
  fetchMoreGames,
  fetchMoreWave,
  fetchSubscriptionsLive,
  fetchTopGames,
  fetchTopLiveEnrich,
  fetchTopLiveFast,
  fetchTopLivePhase1,
  fetchWatchPageData,
  getCoreShelves,
  getFetchScopeKey,
  getSessionState,
  hydrateSessionState,
  isLikely247,
  matchesLanguageFilter,
  mergeStreamLists,
  searchLiveStreams,
  setChannelSubscription,
  setVideoLikeStatus
} from "./ytApi.js";
import {
  VALID_LOCALE_PREFS,
  formatExactNumber,
  formatExactViewersLocalized as formatExactViewers,
  formatUptimeLocalized as formatUptime,
  formatViewersLocalized as formatViewers,
  formatWatchingLocalized as formatWatching,
  getDisplayLocaleOptions,
  getLanguageFilterLabel,
  getLocale,
  getRegionLabel,
  getShelfLocalizedLabel,
  localizeCategoryLabel,
  localizeJoinedDate,
  localizeLikeInfo,
  localizePublishedTime,
  localizeStreamFallbackChannel,
  localizeStreamFallbackTitle,
  localizeSubscriberCount,
  localizeViewCount,
  localizeWatchingText,
  setLocalePreference,
  t
} from "./i18n.js";
import {
  closeCustomSelect,
  consumeSuppressedBackdropClick,
  handleCustomSelectKeydown,
  initCustomSelects,
  isCustomSelectOpen,
  isCustomSelectOpenIn,
  renderCustomSelect,
  updateCustomSelectOptionLabel
} from "./customSelect.js";

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------

const state = {
  prefs: null,
  view: null,
  viewOverrides: {},
  activeTab: "browse", // browse | games | game_detail | search | watch
  ytSubsLoggedIn: null,
  ytSubsLiveStreams: [],
  subsError: "",
  sidebarLoading: true,
  subsGen: 0,

  // Browse Live ("recommended" is default landing at /; "all" renders Top Live at /top; "subscribed" renders Subscribed)
  browseShelves: getCoreShelves(),
  browseAllStreams: [],
  topLivePagination: null,
  topLiveHasMore: false,
  topLiveEnriching: false,
  activeShelfId: "recommended",
  shelfStreams: new Map(), // shelfId -> { streams, pagination, hasMore }
  shelfLoadingIds: new Set(),
  shelfEnrichingIds: new Set(),
  shelfErrors: new Map(), // shelfId -> errorRecord
  shelfReqGen: new Map(), // shelfId -> number
  browseScopeKey: "",
  browseScopeGen: 0,
  browseLoading: false,
  browseError: "",
  browseGen: 0,
  initialHomeCache: null,
  pendingBrowseReconcile: false,
  streamRenderLimit: 36,
  activeRenderedStreams: [],

  // Browse Games
  games: [],
  gamesContinuation: null,
  gamesScopeKey: "",
  gamesFilter: "",
  gamesLoading: false,
  gamesError: "",
  gamesGen: 0,

  // Game Detail
  selectedGame: null,
  gameStreams: [],
  gamePagination: null,
  gameHasMore: false,
  gameEnriching: false,
  gameScopeKey: "",
  gameLoading: false,
  gameError: "",
  gameDetailGen: 0,

  // Search
  searchQuery: "",
  searchStreams: [],
  searchPagination: null,
  searchHasMore: false,
  searchScopeKey: "",
  searchLoading: false,
  searchError: "",
  searchGen: 0,

  // Watch Stream
  watchVideoId: "",
  watchStream: null,
  watchSimilarStreams: [],
  watchChannelAbout: null,
  watchPastStreams: [],
  watchChannelVideos: [],
  watchLoading: false,
  watchExtrasLoading: false,
  watchError: "",
  watchAboutExpanded: false,
  watchPlayerReady: false,
  watchChatGiftAvailable: null,
  watchLikePending: false,
  watchSubPending: false,
  channelSubOverrides: new Map(),
  watchGen: 0,

  loadingMore: false,
  loadingMoreGen: 0,
  lastRefreshedAt: 0,
  autoRefreshing: false,

  // Hidden streams & channels
  hiddenStreams: [],
  hiddenChannels: [],
  hiddenSets: {
    videoIds: new Set(),
    channelKeys: new Set(),
    channelIds: new Set(),
    handles: new Set(),
    channelUrls: new Set(),
    channelNames: new Set(),
    channelNamesFallback: new Set()
  },

  // Active card context menu
  openMenuVideoId: "",
  openMenuTrigger: null,

  // Settings slide-over drawer
  settingsOpen: false,
  settingsTab: "browsing" // browsing | hidden | extension
};

// ---------------------------------------------------------------------------
// DOM References
// ---------------------------------------------------------------------------

const el = {};

function bindDomRefs() {
  Object.assign(el, {
    brandBtn: document.getElementById("brandBtn"),
    navTabs: Array.from(document.querySelectorAll(".nav-tab")),
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    refreshBtn: document.getElementById("refreshBtn"),
    refreshIcon: document.getElementById("refreshIcon"),
    settingsBtn: document.getElementById("settingsBtn"),
    sidebar: document.getElementById("sidebar"),
    sidebarToggleBtn: document.getElementById("sidebarToggleBtn"),
    sidebarSubsList: document.getElementById("sidebarSubsList"),
    sidebarSubsCount: document.getElementById("sidebarSubsCount"),
    sidebarSimilarSection: document.getElementById("sidebarSimilarSection"),
    sidebarSimilarList: document.getElementById("sidebarSimilarList"),
    sidebarSimilarCount: document.getElementById("sidebarSimilarCount"),
    mainContent: document.getElementById("mainContent"),
    settingsBackdrop: document.getElementById("settingsBackdrop"),
    settingsDrawer: document.getElementById("settingsDrawer"),
    cardContextMenu: document.getElementById("cardContextMenu"),
    selectMenu: document.getElementById("selectMenu"),
    toastContainer: document.getElementById("toastContainer")
  });
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let appHtmlPolicy;
function getAppHtmlPolicy() {
  if (appHtmlPolicy !== undefined) return appHtmlPolicy;
  if (globalThis.trustedTypes?.createPolicy) {
    try {
      appHtmlPolicy = globalThis.trustedTypes.createPolicy("ytlive-app-html", {
        createHTML: (value) => value
      });
      return appHtmlPolicy;
    } catch {
      appHtmlPolicy = null;
      return appHtmlPolicy;
    }
  }
  appHtmlPolicy = null;
  return appHtmlPolicy;
}

function toAppHtml(html) {
  const policy = getAppHtmlPolicy();
  return policy ? policy.createHTML(html) : html;
}

function setHtml(target, html) {
  if (!target) return;
  if (!html) {
    target.replaceChildren();
    return;
  }
  target.innerHTML = toAppHtml(html);
}

function getInitials(name) {
  const trimmed = String(name || "?").trim() || "?";
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const first = Array.from(parts[0])[0] || "";
    const second = Array.from(parts[1])[0] || "";
    return (first + second).toUpperCase();
  }
  return Array.from(trimmed).slice(0, 2).join("").toUpperCase();
}

function applyStaticTranslations() {
  const activeLocale = getLocale();
  if (document.documentElement) {
    document.documentElement.lang = activeLocale;
  }
  for (const node of document.querySelectorAll("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll("[data-i18n-title]")) {
    node.setAttribute("title", t(node.dataset.i18nTitle));
  }
  for (const node of document.querySelectorAll("[data-i18n-placeholder]")) {
    node.setAttribute("placeholder", t(node.dataset.i18nPlaceholder));
  }
  for (const node of document.querySelectorAll("[data-i18n-aria-label]")) {
    node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel));
  }
}

function normalizeTheme(theme) {
  return theme === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  const resolved = normalizeTheme(theme);
  if (document.documentElement) {
    document.documentElement.dataset.theme = resolved;
  }
}

function syncWatchChatTheme(theme) {
  if (state.activeTab !== "watch" || !el.mainContent) return;
  const chatIframe = el.mainContent.querySelector(".watch-chat-iframe");
  if (!chatIframe || !chatIframe.src) return;
  try {
    const url = new URL(chatIframe.src);
    const expected = normalizeTheme(theme) === "light" ? "0" : "1";
    if (url.searchParams.get("dark_theme") !== expected) {
      url.searchParams.set("dark_theme", expected);
      chatIframe.src = url.toString();
    }
  } catch {
    // Ignore malformed iframe URLs.
  }
}

function applyScrollbarState(enabled) {
  const show = Boolean(enabled);
  if (document.documentElement) {
    document.documentElement.classList.toggle("show-scrollbar", show);
  }
}

function renderCountLabelHtml(oneKey, otherKey, count) {
  const template = t(count === 1 ? oneKey : otherKey);
  const formattedCount = `<strong>${escapeHtml(formatExactNumber(count))}</strong>`;
  return escapeHtml(template).replace(/\{count\}/g, formattedCount);
}

function formatViewersOrFallback(viewers, viewersText = "", fallbackKey = "common.live") {
  if (viewers != null && Number.isFinite(viewers)) {
    return formatWatching(viewers);
  }
  const raw = String(viewersText || "").trim();
  if (raw && /\d/.test(raw)) return localizeWatchingText(raw);
  return t(fallbackKey);
}

function renderStateErrorText(errorRecord) {
  if (!errorRecord) return "";
  if (typeof errorRecord === "object" && errorRecord.key) {
    const vars =
      errorRecord.key === "error.loadGameStreams" && !errorRecord.vars?.game
        ? { ...(errorRecord.vars || {}), game: t("common.game") }
        : errorRecord.vars;
    return t(errorRecord.key, vars);
  }
  return String(errorRecord);
}

// ---------------------------------------------------------------------------
// URL Routing & History Sync
// ---------------------------------------------------------------------------

const USE_PATH_ROUTING =
  globalThis.location?.protocol === "https:" || globalThis.location?.protocol === "http:";
const STALE_TAB_MS = 180_000;
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const RESERVED_ROOT_SEGMENTS = new Set(["games", "game", "browse", "category", "search", "watch"]);
const CORE_SHELF_MAP = {
  "recommended live": "recommended",
  recommended: "recommended",
  top: "all",
  "top-live": "all",
  "top live": "all",
  all: "all",
  subscribed: "subscribed",
  subscriptions: "subscribed",
  gaming: "gaming",
  sports: "sports",
  news: "news",
  "news & politics": "news",
  music: "music",
  irl: "irl",
  podcasts: "podcasts"
};

let gameSlugCache = Object.create(null);

function safeDecodeURIComponent(value) {
  try {
    return decodeURIComponent(String(value ?? ""));
  } catch {
    return String(value ?? "");
  }
}

function safeExternalUrl(rawUrl) {
  const str = String(rawUrl || "").trim();
  if (!str) return "";
  try {
    const parsed = new URL(str, "https://www.youtube.com");
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    // ignore invalid URL
  }
  return "";
}

function buildChannelTabUrl(channelUrl, tabSegment) {
  const safe = safeExternalUrl(channelUrl);
  if (!safe) return "";
  try {
    const parsed = new URL(safe);
    const basePath = parsed.pathname
      .replace(/\/+$/, "")
      .replace(/\/(live|streams|videos|featured)$/i, "");
    return `${parsed.origin}${basePath}/${tabSegment}`;
  } catch {
    return "";
  }
}

function resetLoadingMore() {
  state.loadingMoreGen += 1;
  state.loadingMore = false;
}

function getDetectedGl() {
  const sess = getSessionState();
  return sess.glKnown ? sess.gl : "";
}

function getGameSlugRecord(slug) {
  if (!slug || !gameSlugCache) return null;
  return Object.prototype.hasOwnProperty.call(gameSlugCache, slug) ? gameSlugCache[slug] : null;
}

function setGameSlugCacheFromObject(raw) {
  const next = Object.create(null);
  if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) {
      if (k && k !== "__proto__" && v && typeof v === "object") {
        next[k] = v;
      }
    }
  }
  gameSlugCache = next;
}

function findBrowseShelf(shelfId) {
  if (!shelfId) return null;
  const exact = state.browseShelves.find((s) => s.id === shelfId);
  if (exact) return exact;
  const targetSlug = slugifySegment(shelfId);
  if (!targetSlug) return null;
  return state.browseShelves.find((s) => slugifySegment(s.id) === targetSlug) || null;
}

function slugifySegment(text) {
  const raw = String(text || "").trim();
  if (!raw) return "";
  const ascii = raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (ascii) return ascii;
  return raw
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function getGameSlug(game) {
  if (!game) return "";
  return slugifySegment(game.title) || String(game.browseId || "").trim();
}

function cacheGamesBySlug(games) {
  if (!Array.isArray(games) || games.length === 0) return;
  const entries = [];
  for (const g of games) {
    if (!g?.browseId) continue;
    const slug = getGameSlug(g);
    if (!slug || slug === "__proto__") continue;
    const record = {
      slug,
      browseId: g.browseId,
      params: g.params || "",
      title: g.title || "",
      boxArt: g.boxArt || "",
      viewers: g.viewers ?? null,
      viewersText: g.viewersText || ""
    };
    gameSlugCache[slug] = record;
    entries.push(record);
  }
  if (entries.length > 0) {
    rememberGameSlugs(entries);
  }
}

function unslugifyLabel(slug) {
  return String(slug || "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseRouteString(rawPath, rawSearch = "") {
  const cleanPath = String(rawPath || "").replace(/^\/+|\/+$/g, "");
  const parts = cleanPath ? cleanPath.split("/").filter(Boolean) : [];
  const params = new URLSearchParams(rawSearch || "");

  if (parts.length === 0) {
    return { tab: "browse", shelfId: "recommended" };
  }

  const head = safeDecodeURIComponent(parts[0]).toLowerCase();
  if (head === "browse" || head === "category") {
    const rawShelf = parts[1] ? safeDecodeURIComponent(parts[1]) : "recommended";
    const normShelf = CORE_SHELF_MAP[rawShelf.toLowerCase()] || rawShelf || "recommended";
    return { tab: "browse", shelfId: normShelf };
  }
  if (head === "games") {
    if (parts[1]) {
      return {
        tab: "game_detail",
        slug: safeDecodeURIComponent(parts[1]),
        browseId: "",
        title: (params.get("title") || "").trim()
      };
    }
    return { tab: "games" };
  }
  if (head === "game" && parts[1]) {
    const seg = safeDecodeURIComponent(parts[1]);
    const looksLikeId = /^UC[A-Za-z0-9_-]{16,}$/.test(seg);
    return {
      tab: "game_detail",
      slug: looksLikeId ? "" : seg,
      browseId: looksLikeId ? seg : "",
      title: (params.get("title") || "").trim()
    };
  }
  if (head === "watch") {
    const vid = (params.get("v") || (parts[1] ? safeDecodeURIComponent(parts[1]) : "")).trim();
    if (VIDEO_ID_RE.test(vid)) {
      return { tab: "watch", videoId: vid };
    }
    return { tab: "browse", shelfId: "recommended" };
  }
  if (head === "search") {
    const query = (params.get("q") || "").trim();
    if (query) {
      return { tab: "search", query };
    }
    return { tab: "browse", shelfId: "recommended" };
  }
  if (parts.length === 1) {
    const shelfId = CORE_SHELF_MAP[head] || head;
    return { tab: "browse", shelfId };
  }
  return { tab: "browse", shelfId: "recommended" };
}

function attachHistoryGame(route) {
  if (route.tab !== "game_detail" || !history.state?.game) return route;
  const saved = history.state.game;
  if (
    (route.browseId && saved.browseId === route.browseId) ||
    (route.slug && getGameSlug(saved) === route.slug)
  ) {
    route.historyStateGame = saved;
  }
  return route;
}

function parseRouteFromLocation() {
  const rawHash = globalThis.location?.hash || "";
  if (rawHash && rawHash.length > 1) {
    const hashBody = rawHash.slice(1);
    const qIdx = hashBody.indexOf("?");
    const hashPath = qIdx === -1 ? hashBody : hashBody.slice(0, qIdx);
    const hashSearch = qIdx === -1 ? "" : hashBody.slice(qIdx + 1);
    return attachHistoryGame(parseRouteString(hashPath, hashSearch));
  }

  if (USE_PATH_ROUTING) {
    return attachHistoryGame(parseRouteString(globalThis.location.pathname, globalThis.location.search));
  }

  return { tab: "browse", shelfId: "recommended" };
}

function getCurrentRouteObject() {
  if (state.activeTab === "watch" && state.watchVideoId) {
    return { tab: "watch", videoId: state.watchVideoId };
  }
  if (state.activeTab === "games") {
    return { tab: "games" };
  }
  if (state.activeTab === "game_detail" && state.selectedGame?.browseId) {
    return {
      tab: "game_detail",
      slug: getGameSlug(state.selectedGame),
      browseId: state.selectedGame.browseId,
      title: state.selectedGame.title || ""
    };
  }
  if (state.activeTab === "search" && state.searchQuery) {
    return { tab: "search", query: state.searchQuery };
  }
  return { tab: "browse", shelfId: state.activeShelfId || "recommended" };
}

function buildRoutePath(route) {
  if (!route) return "/";
  if (route.tab === "watch" && route.videoId) {
    const sp = new URLSearchParams({ v: route.videoId });
    return `/watch?${sp.toString()}`;
  }
  if (route.tab === "games") return "/games";
  if (route.tab === "game_detail") {
    const slug = route.slug || slugifySegment(route.title) || route.browseId;
    if (slug) return `/games/${encodeURIComponent(slug)}`;
    return "/games";
  }
  if (route.tab === "search" && route.query) {
    const sp = new URLSearchParams({ q: route.query });
    return `/search?${sp.toString()}`;
  }
  if (route.tab === "browse") {
    const shelfId = route.shelfId || "recommended";
    if (shelfId === "recommended") return "/";
    if (shelfId === "all") return "/top";
    const cleanShelf = slugifySegment(shelfId) || shelfId;
    if (RESERVED_ROOT_SEGMENTS.has(cleanShelf)) {
      return `/category/${encodeURIComponent(cleanShelf)}`;
    }
    return `/${encodeURIComponent(cleanShelf)}`;
  }
  return "/";
}

function getShelfDisplayLabel(shelfId) {
  if (!shelfId || shelfId === "recommended") return "";
  if (shelfId === "all") return getShelfLocalizedLabel("all", "Top Live");
  const shelf = state.browseShelves.find((s) => s.id === shelfId);
  const fallback = shelf?.label || (shelfId.charAt(0).toUpperCase() + shelfId.slice(1));
  return getShelfLocalizedLabel(shelfId, fallback);
}

function getWatchHref(videoId) {
  const sp = new URLSearchParams({ v: String(videoId || "") });
  const path = `/watch?${sp.toString()}`;
  return USE_PATH_ROUTING ? path : `#${path}`;
}

function updateDocumentTitle() {
  if (state.activeTab === "watch") {
    const s = state.watchStream;
    if (s && !s.isLoadingPlaceholder && s.title && s.channelName) {
      document.title = `${localizeStreamFallbackTitle(s.title)} - ${localizeStreamFallbackChannel(s.channelName)} - Live for YouTube`;
    } else if (s && !s.isLoadingPlaceholder && s.title) {
      document.title = `${localizeStreamFallbackTitle(s.title)} - Live for YouTube`;
    } else {
      document.title = "Live for YouTube";
    }
  } else if (state.activeTab === "games") {
    document.title = t("title.browseGames");
  } else if (state.activeTab === "game_detail" && state.selectedGame) {
    const gameTitle = state.selectedGame.isFallbackTitle
      ? t("common.game")
      : state.selectedGame.title || t("common.game");
    document.title = `${gameTitle} - Live for YouTube`;
  } else if (state.activeTab === "search" && state.searchQuery) {
    document.title = t("title.search", { query: state.searchQuery });
  } else if (state.activeTab === "browse" && state.activeShelfId && state.activeShelfId !== "recommended") {
    document.title = `${getShelfDisplayLabel(state.activeShelfId)} - Live for YouTube`;
  } else {
    document.title = "Live for YouTube";
  }
}

function syncRouteToHistory({ replace = false } = {}) {
  const route = getCurrentRouteObject();
  const routePath = buildRoutePath(route);
  const payload = {
    ytliveRoute: route,
    ytliveViewOverrides: snapshotViewOverrides(),
    game:
      state.activeTab === "game_detail" && state.selectedGame
        ? {
            browseId: state.selectedGame.browseId || "",
            params: state.selectedGame.params || "",
            title: state.selectedGame.title || "",
            boxArt: state.selectedGame.boxArt || "",
            viewers: state.selectedGame.viewers ?? null,
            viewersText: state.selectedGame.viewersText || ""
          }
        : null
  };

  try {
    if (USE_PATH_ROUTING) {
      const current = `${globalThis.location.pathname}${globalThis.location.search}${globalThis.location.hash}`;
      if (replace || current === routePath) {
        history.replaceState(payload, "", routePath);
      } else {
        history.pushState(payload, "", routePath);
      }
    } else {
      const targetHash = routePath === "/" ? "" : `#${routePath}`;
      const base = `${globalThis.location.pathname}${globalThis.location.search}`;
      const targetUrl = `${base}${targetHash}`;
      if (replace || globalThis.location.hash === targetHash) {
        history.replaceState(payload, "", targetUrl);
      } else {
        history.pushState(payload, "", targetUrl);
      }
    }
  } catch {
    // Ignore history API errors in restricted contexts.
  }

  updateDocumentTitle();
}

function hydrateSelectedGameFromDirectory(games) {
  if (state.activeTab !== "game_detail" || !state.selectedGame?.browseId || !Array.isArray(games)) {
    return;
  }
  const match = games.find((g) => g.browseId === state.selectedGame.browseId);
  if (!match) return;
  const needsTitle = Boolean(state.selectedGame.isFallbackTitle || !state.selectedGame.title);
  const changed =
    (!state.selectedGame.boxArt && match.boxArt) ||
    (state.selectedGame.viewers == null && match.viewers != null) ||
    (needsTitle && match.title);
  if (!changed) return;

  state.selectedGame = {
    ...state.selectedGame,
    title: !needsTitle ? state.selectedGame.title : match.title,
    isFallbackTitle: false,
    boxArt: state.selectedGame.boxArt || match.boxArt,
    viewers: state.selectedGame.viewers ?? match.viewers,
    viewersText: state.selectedGame.viewersText || match.viewersText,
    params: state.selectedGame.params || match.params
  };
  syncRouteToHistory({ replace: true });
  renderMain();
}

function showToast(message, { actionLabel = "", onAction = null, duration = 3200 } = {}) {
  const node = document.createElement("div");
  node.className = "toast";

  const text = document.createElement("span");
  text.className = "toast-text";
  text.textContent = message;
  node.appendChild(text);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    node.style.opacity = "0";
    node.style.transition = "opacity 0.2s ease";
    setTimeout(() => node.remove(), 220);
  };

  if (actionLabel && typeof onAction === "function") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast-action";
    btn.textContent = actionLabel;
    btn.addEventListener("click", async () => {
      dismiss();
      await onAction();
    });
    node.appendChild(btn);
  }

  el.toastContainer.appendChild(node);
  setTimeout(dismiss, duration);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function syncHiddenState(hiddenStreams, hiddenChannels) {
  state.hiddenStreams = Array.isArray(hiddenStreams) ? hiddenStreams : [];
  state.hiddenChannels = Array.isArray(hiddenChannels) ? hiddenChannels : [];

  const videoIds = new Set();
  for (const item of state.hiddenStreams) {
    if (item?.videoId) videoIds.add(item.videoId);
  }

  const channelKeys = new Set();
  const channelIds = new Set();
  const handles = new Set();
  const channelUrls = new Set();
  const channelNames = new Set();
  const channelNamesFallback = new Set();

  for (const ch of state.hiddenChannels) {
    if (!ch) continue;
    if (ch.key) channelKeys.add(ch.key);
    if (ch.channelId) channelIds.add(ch.channelId);
    if (ch.handle) {
      const normHandle = normalizeHandle(ch.handle);
      if (normHandle) handles.add(normHandle);
    }
    if (ch.channelUrl) {
      const normUrl = normalizeChannelUrl(ch.channelUrl);
      if (normUrl) channelUrls.add(normUrl);
    }
    const normName = String(ch.channelName || "").trim().toLowerCase();
    if (normName && normName !== "unknown") {
      channelNames.add(normName);
      if (!ch.channelId && !ch.handle && !ch.channelUrl) {
        channelNamesFallback.add(normName);
      }
    }
  }

  state.hiddenSets = {
    videoIds,
    channelKeys,
    channelIds,
    handles,
    channelUrls,
    channelNames,
    channelNamesFallback
  };
}

function isStreamHidden(stream) {
  if (!stream) return false;
  const sets = state.hiddenSets;
  if (stream.videoId && sets.videoIds.has(stream.videoId)) return true;
  if (stream.channelId && sets.channelIds.has(stream.channelId)) return true;
  if (stream.handle) {
    const normHandle = normalizeHandle(stream.handle);
    if (normHandle && sets.handles.has(normHandle)) return true;
  }
  if (stream.channelUrl) {
    const normUrl = normalizeChannelUrl(stream.channelUrl);
    if (normUrl && sets.channelUrls.has(normUrl)) return true;
  }
  const normName = String(stream.channelName || "").trim().toLowerCase();
  if (normName && normName !== "unknown") {
    if (sets.channelNamesFallback.has(normName)) return true;
    if (!stream.channelId && !stream.handle && !stream.channelUrl && sets.channelNames.has(normName)) {
      return true;
    }
  }
  return false;
}

function findStreamByVideoId(videoId) {
  if (!videoId) return null;
  const pools = [];
  if (state.activeTab === "browse") {
    if (state.activeShelfId === "all") {
      pools.push(state.browseAllStreams);
    } else if (state.activeShelfId === "subscribed") {
      pools.push(state.ytSubsLiveStreams);
    } else {
      const entry = state.shelfStreams.get(state.activeShelfId);
      if (entry?.streams) pools.push(entry.streams);
    }
  } else if (state.activeTab === "game_detail") {
    pools.push(state.gameStreams);
  } else if (state.activeTab === "search") {
    pools.push(state.searchStreams);
  } else if (state.activeTab === "watch") {
    if (state.watchStream) pools.push([state.watchStream]);
    pools.push(state.watchSimilarStreams);
  }

  pools.push(
    state.ytSubsLiveStreams,
    state.watchSimilarStreams,
    state.browseAllStreams,
    state.gameStreams,
    state.searchStreams
  );
  if (state.watchStream) pools.push([state.watchStream]);
  for (const entry of state.shelfStreams.values()) {
    if (entry?.streams) pools.push(entry.streams);
  }

  for (const pool of pools) {
    if (!Array.isArray(pool)) continue;
    const found = pool.find((s) => s?.videoId === videoId);
    if (found) return found;
  }
  return null;
}

const VIEW_STATE_KEYS = [
  "region",
  "language",
  "topLiveMix",
  "sortBy",
  "shelfSortBy",
  "gameSortBy",
  "hide247"
];
const VALID_REGION_CODES = new Set(REGION_OPTIONS.map((opt) => opt.code));
const VALID_LANGUAGE_CODES = new Set(LANGUAGE_OPTIONS.map((opt) => opt.code));
const VALID_TOP_LIVE_MIX = new Set(["all", "non_gaming", "gaming"]);
const VALID_SORT_BY = new Set(["viewers_desc", "viewers_asc", "youtube_order"]);
const VALID_GAME_SORT_BY = new Set(["viewers_desc", "alpha"]);

function getDefaultViewState(prefs = state.prefs) {
  const base = prefs || DEFAULT_PREFS;
  return {
    region: VALID_REGION_CODES.has(base.region) ? base.region : DEFAULT_PREFS.region,
    language: VALID_LANGUAGE_CODES.has(base.language) ? base.language : DEFAULT_PREFS.language,
    topLiveMix: VALID_TOP_LIVE_MIX.has(base.topLiveMix) ? base.topLiveMix : DEFAULT_PREFS.topLiveMix,
    sortBy: VALID_SORT_BY.has(base.sortBy) ? base.sortBy : DEFAULT_PREFS.sortBy,
    shelfSortBy: "youtube_order",
    gameSortBy: VALID_GAME_SORT_BY.has(base.gameSortBy) ? base.gameSortBy : DEFAULT_PREFS.gameSortBy,
    hide247: Boolean(base.hide247)
  };
}

function isValidViewValue(key, value) {
  if (key === "region") return VALID_REGION_CODES.has(value);
  if (key === "language") return VALID_LANGUAGE_CODES.has(value);
  if (key === "topLiveMix") return VALID_TOP_LIVE_MIX.has(value);
  if (key === "sortBy" || key === "shelfSortBy") return VALID_SORT_BY.has(value);
  if (key === "gameSortBy") return VALID_GAME_SORT_BY.has(value);
  if (key === "hide247") return typeof value === "boolean";
  return false;
}

function isCuratedBrowseShelf(shelfId = state.activeShelfId) {
  return state.activeTab === "browse" && Boolean(shelfId) && shelfId !== "all" && shelfId !== "subscribed";
}

function getActiveBrowseSortBy(view = getCurrentViewState(), shelfId = state.activeShelfId) {
  return isCuratedBrowseShelf(shelfId) ? view.shelfSortBy : view.sortBy;
}

function isCompatibleScopeKey(prevKey, nextKey) {
  if (!prevKey || prevKey === nextKey) return true;
  if (prevKey === "AUTO:any:AUTO" && nextKey.startsWith("AUTO:any:")) return true;
  if (nextKey === "AUTO:any:AUTO" && prevKey.startsWith("AUTO:any:")) return true;
  return false;
}

function extractViewOverridesFromHistoryState(historyState, prefs = state.prefs) {
  const raw = historyState?.ytliveViewOverrides;
  if (!raw || typeof raw !== "object") return {};
  const defaults = getDefaultViewState(prefs);
  const next = {};
  for (const key of VIEW_STATE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(raw, key) && isValidViewValue(key, raw[key])) {
      if (raw[key] !== defaults[key]) {
        next[key] = raw[key];
      }
    }
  }
  return next;
}

function syncViewState() {
  const defaults = getDefaultViewState(state.prefs);
  const next = { ...defaults };
  const overrides = state.viewOverrides || {};
  for (const key of VIEW_STATE_KEYS) {
    if (Object.prototype.hasOwnProperty.call(overrides, key) && isValidViewValue(key, overrides[key])) {
      next[key] = overrides[key];
    }
  }
  state.view = next;
  return state.view;
}

function getCurrentViewState() {
  return state.view || syncViewState();
}

function snapshotViewState() {
  return { ...getCurrentViewState() };
}

function snapshotViewOverrides() {
  return { ...(state.viewOverrides || {}) };
}

function setViewOverride(key, value) {
  if (!isValidViewValue(key, value)) return getCurrentViewState();
  const defaults = getDefaultViewState(state.prefs);
  if (!state.viewOverrides || typeof state.viewOverrides !== "object") {
    state.viewOverrides = {};
  }
  if (value === defaults[key]) {
    delete state.viewOverrides[key];
  } else {
    state.viewOverrides[key] = value;
  }
  return syncViewState();
}

function setViewOverrides(patch) {
  if (!patch || typeof patch !== "object") return getCurrentViewState();
  const defaults = getDefaultViewState(state.prefs);
  if (!state.viewOverrides || typeof state.viewOverrides !== "object") {
    state.viewOverrides = {};
  }
  for (const [key, value] of Object.entries(patch)) {
    if (!isValidViewValue(key, value)) continue;
    if (value === defaults[key]) {
      delete state.viewOverrides[key];
    } else {
      state.viewOverrides[key] = value;
    }
  }
  return syncViewState();
}

function clearViewOverride(key) {
  if (state.viewOverrides && Object.prototype.hasOwnProperty.call(state.viewOverrides, key)) {
    delete state.viewOverrides[key];
  }
  return syncViewState();
}

function clearAllViewOverrides() {
  state.viewOverrides = {};
  return syncViewState();
}

function pruneRedundantViewOverrides() {
  if (!state.viewOverrides || typeof state.viewOverrides !== "object") return false;
  const defaults = getDefaultViewState(state.prefs);
  let changed = false;
  for (const key of Object.keys(state.viewOverrides)) {
    if (!isValidViewValue(key, state.viewOverrides[key]) || state.viewOverrides[key] === defaults[key]) {
      delete state.viewOverrides[key];
      changed = true;
    }
  }
  return changed;
}

function getNavigationType() {
  try {
    const entries = globalThis.performance?.getEntriesByType?.("navigation");
    if (Array.isArray(entries) && entries.length > 0 && entries[0]?.type) {
      return entries[0].type;
    }
  } catch {
    // ignore
  }
  try {
    const legacy = globalThis.performance?.navigation;
    if (legacy) {
      if (legacy.type === 2) return "back_forward";
      if (legacy.type === 1) return "reload";
    }
  } catch {
    // ignore
  }
  return "navigate";
}

function isBackForwardNavigation() {
  return getNavigationType() === "back_forward";
}

function getCurrentFilterParams() {
  const view = getCurrentViewState();
  return {
    region: view.region || DEFAULT_PREFS.region,
    language: view.language || DEFAULT_PREFS.language
  };
}

function sortAndFilterStreams(
  streams,
  {
    applyHide247 = true,
    applyLanguage = false,
    mixFilter = "all",
    sortBy = getCurrentViewState().sortBy
  } = {}
) {
  const view = getCurrentViewState();
  let list = (Array.isArray(streams) ? streams : []).filter((s) => !isStreamHidden(s));

  if (mixFilter === "gaming") {
    list = list.filter((s) => Boolean(s.isGaming));
  } else if (mixFilter === "non_gaming") {
    list = list.filter((s) => !s.isGaming);
  }

  if (applyLanguage && view.language && view.language !== "all") {
    list = list.filter((s) => matchesLanguageFilter(s, view.language));
  }

  let hidden247Count = 0;
  if (applyHide247 && view.hide247) {
    const kept = [];
    for (const s of list) {
      if (isLikely247(s)) hidden247Count++;
      else kept.push(s);
    }
    list = kept;
  }

  const copy = [...list];
  if (sortBy === "viewers_desc") {
    copy.sort((a, b) => (b.viewers ?? -1) - (a.viewers ?? -1));
  } else if (sortBy === "viewers_asc") {
    copy.sort((a, b) => (a.viewers ?? Number.MAX_SAFE_INTEGER) - (b.viewers ?? Number.MAX_SAFE_INTEGER));
  }
  return { streams: copy, hidden247Count };
}

function hasActiveStreamFilters({ includeMix = false, includeLanguage = true } = {}) {
  const view = getCurrentViewState();
  return Boolean(
    (includeLanguage && view.language && view.language !== "all") ||
      view.hide247 ||
      (includeMix && view.topLiveMix && view.topLiveMix !== "all")
  );
}

// ---------------------------------------------------------------------------
// Data Loading
// ---------------------------------------------------------------------------

function extractKnownGameFromStream(stream) {
  if (!stream) return "";
  if (stream.game) return stream.game;
  if (stream.isGaming && stream.category) {
    const cat = String(stream.category).trim();
    const lower = cat.toLowerCase();
    if (cat && lower !== "gaming" && lower !== "games" && lower !== "live" && !lower.startsWith("search:")) {
      return cat;
    }
  }
  return "";
}

const GENERIC_STREAM_CATEGORIES = new Set([
  "",
  "live",
  "recommended live",
  "top live",
  "all live",
  "subscriptions",
  "subscribed"
]);

function renderSubscribedViewIfActive({ preserveOpenMenu = false } = {}) {
  if (state.activeTab !== "browse" || state.activeShelfId !== "subscribed") return;
  if (preserveOpenMenu && state.openMenuVideoId) return;
  renderMain();
}

function syncKnownGamesToSubscriptions(sourceStreams) {
  if (!Array.isArray(sourceStreams) || sourceStreams.length === 0) return false;
  if (!Array.isArray(state.ytSubsLiveStreams) || state.ytSubsLiveStreams.length === 0) return false;

  const metaByVideo = new Map();
  for (const s of sourceStreams) {
    if (!s?.videoId) continue;
    const game = extractKnownGameFromStream(s);
    const rawCat = String(s.category || "").trim();
    const catLower = rawCat.toLowerCase();
    const category =
      rawCat && !GENERIC_STREAM_CATEGORIES.has(catLower) && !catLower.startsWith("search:")
        ? rawCat
        : "";
    if (game || category) {
      metaByVideo.set(s.videoId, { game, gameId: s.gameId || "", category });
    }
  }
  if (metaByVideo.size === 0) return false;

  let changed = false;
  for (const sub of state.ytSubsLiveStreams) {
    if (!sub?.videoId) continue;
    const match = metaByVideo.get(sub.videoId);
    if (!match) continue;
    if (!sub.game && match.game) {
      sub.game = match.game;
      sub.gameId = match.gameId || sub.gameId || "";
      sub.gameChecked = true;
      sub.isGaming = true;
      changed = true;
    }
    const subCatLower = String(sub.category || "").trim().toLowerCase();
    const nextCat = match.game || match.category;
    if (nextCat && GENERIC_STREAM_CATEGORIES.has(subCatLower)) {
      sub.category = nextCat;
      changed = true;
    }
  }

  if (changed) {
    cacheSet("yt_subs_live", {
      ytSubsLoggedIn: state.ytSubsLoggedIn,
      ytSubsLiveStreams: state.ytSubsLiveStreams
    });
    renderSidebar();
    renderSubscribedViewIfActive({ preserveOpenMenu: true });
  }
  return changed;
}

async function enrichSubscriptionsGames(gen, cacheKey, { force = false } = {}) {
  const streams = state.ytSubsLiveStreams;
  if (!Array.isArray(streams) || streams.length === 0) return;

  syncKnownGamesToSubscriptions(state.browseAllStreams);
  syncKnownGamesToSubscriptions(state.gameStreams);

  try {
    await enrichStreamsGame(streams, {
      force,
      onProgress: () => {
        if (gen !== state.subsGen) return;
        renderSidebar();
        renderSubscribedViewIfActive({ preserveOpenMenu: true });
      }
    });
    if (gen !== state.subsGen) return;
    cacheSet(cacheKey, {
      ytSubsLoggedIn: state.ytSubsLoggedIn,
      ytSubsLiveStreams: state.ytSubsLiveStreams
    });
    saveSubsSnapshot({
      loggedIn: state.ytSubsLoggedIn,
      liveStreams: state.ytSubsLiveStreams
    });
    renderSidebar();
    renderSubscribedViewIfActive({ preserveOpenMenu: true });
  } catch (err) {
    console.warn("[Live for YouTube] Subscriptions game enrichment failed:", err);
  }
}

async function loadSubscriptionsData({ force = false, silent = false } = {}) {
  const gen = ++state.subsGen;
  if (!silent) {
    state.sidebarLoading = true;
    state.subsError = "";
    renderSidebar();
    renderSubscribedViewIfActive();
  }

  const cacheKey = "yt_subs_live";
  const cached = !force ? cacheGet(cacheKey) : null;

  if (cached) {
    state.ytSubsLoggedIn = cached.ytSubsLoggedIn;
    state.ytSubsLiveStreams = cached.ytSubsLiveStreams;
    state.subsError = "";
    state.sidebarLoading = false;
    renderSidebar();
    renderSubscribedViewIfActive();
    if (state.ytSubsLoggedIn && state.ytSubsLiveStreams.some((s) => !s.gameChecked)) {
      enrichSubscriptionsGames(gen, cacheKey, { force: false });
    }
    return;
  }

  try {
    const subs = await fetchSubscriptionsLive({ force });
    if (gen !== state.subsGen) return;
    state.ytSubsLoggedIn = subs.loggedIn;
    state.ytSubsLiveStreams = subs.liveStreams;
    state.subsError = "";
  } catch (err) {
    if (gen !== state.subsGen) return;
    console.warn("[Live for YouTube] Subscriptions fetch failed:", err);
    if (!silent) {
      const sess = getSessionState();
      state.ytSubsLoggedIn = sess.loggedIn;
      state.ytSubsLiveStreams = [];
      state.subsError = { key: "error.loadSubs" };
    } else {
      state.sidebarLoading = false;
      return;
    }
  }

  if (!state.subsError) {
    cacheSet(cacheKey, {
      ytSubsLoggedIn: state.ytSubsLoggedIn,
      ytSubsLiveStreams: state.ytSubsLiveStreams
    });
    saveSubsSnapshot({
      loggedIn: state.ytSubsLoggedIn,
      liveStreams: state.ytSubsLiveStreams
    });
  }

  state.sidebarLoading = false;
  renderSidebar();
  renderSubscribedViewIfActive();

  if (state.ytSubsLoggedIn && state.ytSubsLiveStreams.length > 0) {
    const startEnrich = () => {
      if (gen === state.subsGen) {
        enrichSubscriptionsGames(gen, cacheKey, { force });
      }
    };
    const isDiscoveryBusy = Boolean(
      state.browseLoading ||
        state.shelfLoadingIds.size > 0 ||
        state.gamesLoading ||
        state.gameLoading ||
        state.searchLoading
    );
    if (isDiscoveryBusy) {
      setTimeout(startEnrich, 400);
    } else {
      startEnrich();
    }
  }
}

function updateCachedHomeSnapshot(scopeKey, shelfId, { shelves = [], streams = [], games = [] } = {}) {
  if (!scopeKey || !shelfId) return;
  if (!state.initialHomeCache || typeof state.initialHomeCache !== "object") {
    state.initialHomeCache = {};
  }
  state.initialHomeCache[`${shelfId}:${scopeKey}`] = {
    shelfId,
    savedAt: Date.now(),
    shelves,
    streams: Array.isArray(streams) ? streams.slice(0, 48) : [],
    games: Array.isArray(games) ? games.slice(0, 48) : []
  };
}

function setLoadMoreButtonBusy(actionName, busyLabel) {
  const btn = el.mainContent?.querySelector(`button[data-action="${actionName}"]`);
  if (!btn) return false;
  btn.disabled = true;
  btn.textContent = busyLabel;
  return true;
}

function mergeDynamicShelves(baseShelves, extraShelves) {
  const base =
    Array.isArray(baseShelves) && baseShelves.length > 0 ? [...baseShelves] : getCoreShelves();
  if (!Array.isArray(extraShelves) || extraShelves.length === 0) return base;
  const existingIds = new Set(base.map((s) => s.id));
  for (const extra of extraShelves) {
    if (extra?.id && !existingIds.has(extra.id)) {
      existingIds.add(extra.id);
      base.push(extra);
    }
  }
  return base;
}

async function loadBrowseLive({ force = false, silent = false } = {}) {
  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);
  const cacheKey = `browse_top_live_${scopeKey}`;
  const cached = !force ? cacheGet(cacheKey) : null;

  if (cached) {
    ++state.browseGen;
    resetLoadingMore();
    state.browseLoading = false;
    state.browseShelves = cached.shelves?.length ? cached.shelves : getCoreShelves();
    state.browseAllStreams = cached.allStreams;
    state.topLivePagination = cached.pagination;
    state.topLiveHasMore = cached.hasMore;
    state.topLiveEnriching = false;
    state.browseError = "";
    if (!isCompatibleScopeKey(state.browseScopeKey, scopeKey)) {
      ++state.browseScopeGen;
      state.shelfStreams.clear();
      state.shelfLoadingIds.clear();
      state.shelfEnrichingIds.clear();
      state.shelfErrors.clear();
    }
    state.browseScopeKey = scopeKey;
    const matchedCachedShelf =
      state.activeShelfId !== "all" && state.activeShelfId !== "subscribed"
        ? findBrowseShelf(state.activeShelfId)
        : null;
    if (matchedCachedShelf && matchedCachedShelf.id !== state.activeShelfId) {
      state.activeShelfId = matchedCachedShelf.id;
    }
    if (state.activeTab === "browse") {
      updateDocumentTitle();
      renderMain();
      if (
        state.activeShelfId !== "all" &&
        state.activeShelfId !== "subscribed" &&
        !state.shelfStreams.has(state.activeShelfId)
      ) {
        await selectBrowseShelf(state.activeShelfId, { updateHistory: false });
      }
    }
    return;
  }

  const gen = ++state.browseGen;
  resetLoadingMore();
  if (!state.browseShelves.length) {
    state.browseShelves = getCoreShelves();
  }

  const scopeChanged = !isCompatibleScopeKey(state.browseScopeKey, scopeKey);
  if (scopeChanged || force) {
    ++state.browseScopeGen;
    state.shelfStreams.clear();
    state.shelfLoadingIds.clear();
    state.shelfEnrichingIds.clear();
    state.shelfErrors.clear();
  }

  let keepExisting =
    silent && !scopeChanged && state.browseAllStreams.length > 0;

  // Instant persistent SWR hydration when clicking Top Live for the first time in a tab.
  if (!force && !keepExisting && state.browseAllStreams.length === 0) {
    const snap = extractHomeSnapshot(state.initialHomeCache, scopeKey, { shelfId: "all" });
    if (snap && snap.streams.length > 0) {
      state.browseShelves = mergeDynamicShelves(state.browseShelves, snap.shelves);
      state.browseAllStreams = snap.streams;
      state.browseScopeKey = scopeKey;
      state.browseLoading = false;
      state.topLiveHasMore = true;
      state.topLiveEnriching = true;
      state.browseError = "";
      if (snap.games.length > 0 && state.games.length === 0) {
        state.games = snap.games;
        state.gamesScopeKey = scopeKey;
        cacheGamesBySlug(snap.games);
      }
      keepExisting = true;
      if (state.activeTab === "browse") {
        renderMain();
      }
    }
  }

  if (!keepExisting) {
    state.browseLoading = true;
    state.topLiveEnriching = false;
    state.browseError = "";

    if (scopeChanged || force) {
      state.browseAllStreams = [];
      state.topLivePagination = null;
      state.topLiveHasMore = false;
    }
    state.browseScopeKey = scopeKey;
    if (state.activeTab === "browse") {
      renderMain();
    }
  }

  let shelfFetchTriggered = false;
  const initialMatchedShelf =
    state.activeShelfId !== "all" && state.activeShelfId !== "subscribed"
      ? findBrowseShelf(state.activeShelfId)
      : null;
  if (initialMatchedShelf && state.activeTab === "browse") {
    state.activeShelfId = initialMatchedShelf.id;
    shelfFetchTriggered = true;
    selectBrowseShelf(initialMatchedShelf.id, { force: Boolean(force), silent: keepExisting, updateHistory: false });
  }

  let w1 = null;
  try {
    // Wave 1: Single parallel round-trip (zero /live HTML wait; attaches directly to SW prewarm).
    w1 = await fetchTopLiveFast({ region, language, force });
    if (gen !== state.browseGen) return;

    const finalScopeKey = getFetchScopeKey(region, language);
    state.browseShelves = mergeDynamicShelves(state.browseShelves, w1.shelves);
    state.browseScopeKey = finalScopeKey;

    if (keepExisting) {
      // Preserve already-visible SWR streams (which include Wave 2 game channels) while merging
      // fresh Wave 1 data so cards never vanish during Wave 1 and pop back in on Wave 2.
      state.browseAllStreams = mergeStreamLists(w1.streams, state.browseAllStreams);
    } else {
      state.browseAllStreams = w1.streams;
    }
    state.topLivePagination = {
      continuations: w1.continuations,
      games: [],
      gamesContinuation: null,
      nextGameIndex: 0
    };
    state.topLiveHasMore = true;
    state.browseLoading = false;
    state.browseError = "";
    state.topLiveEnriching = true;
    if (keepExisting) {
      for (const id of Array.from(state.shelfStreams.keys())) {
        if (id !== state.activeShelfId) state.shelfStreams.delete(id);
      }
      state.shelfErrors.clear();
    }
    syncKnownGamesToSubscriptions(state.browseAllStreams);
    if (state.activeTab === "browse") {
      updateDocumentTitle();
      renderMain({ reconcile: keepExisting });
    }

    if (!keepExisting) {
      const snapGames = state.gamesScopeKey === finalScopeKey ? state.games : [];
      updateCachedHomeSnapshot(finalScopeKey, "all", {
        shelves: state.browseShelves,
        streams: state.browseAllStreams,
        games: snapGames
      });
      saveHomeSnapshot(finalScopeKey, {
        shelfId: "all",
        shelves: state.browseShelves,
        streams: state.browseAllStreams,
        games: snapGames,
        preserveOrder: false
      });
    }
  } catch (err) {
    if (gen !== state.browseGen) return;
    if (!keepExisting) {
      console.warn("[Live for YouTube] Browse Live fetch failed:", err);
      state.browseError = { key: "error.loadLive" };
      state.browseLoading = false;
      state.topLiveEnriching = false;
      if (state.activeTab === "browse") {
        renderMain();
      }
    } else {
      state.topLiveEnriching = false;
      state.topLiveHasMore = Boolean(state.topLivePagination);
      if (state.activeTab === "browse") {
        renderMain({ reconcile: true });
      }
    }
    return;
  }

  // Wave 2: Background enrichment with Top Games, remaining categories/regions, and any dynamic shelves.
  // Isolated so a transient Wave 2 failure preserves the already-rendered Wave 1 streams.
  try {
    const finalScopeKey = state.browseScopeKey || getFetchScopeKey(region, language);
    const reusableGames = state.gamesScopeKey === finalScopeKey && state.games.length > 0 ? state.games : null;
    const reusableCont = reusableGames ? state.gamesContinuation : null;

    const w2 = await fetchTopLiveEnrich({
      region,
      language,
      games: reusableGames,
      gamesContinuation: reusableCont,
      runId: w1.runId,
      force: Boolean(force)
    });
    if (gen !== state.browseGen) return;

    state.browseShelves = mergeDynamicShelves(state.browseShelves, w2.extraShelves);

    const resolvedShelf =
      state.activeShelfId !== "all" && state.activeShelfId !== "subscribed"
        ? findBrowseShelf(state.activeShelfId)
        : null;
    if (
      state.activeShelfId !== "all" &&
      state.activeShelfId !== "subscribed" &&
      !resolvedShelf
    ) {
      state.activeShelfId = "recommended";
      if (state.activeTab === "browse") {
        syncRouteToHistory({ replace: true });
        selectBrowseShelf("recommended", { force: Boolean(force), silent: keepExisting, updateHistory: false });
      }
    } else if (resolvedShelf) {
      state.activeShelfId = resolvedShelf.id;
      if (!shelfFetchTriggered && state.activeTab === "browse") {
        selectBrowseShelf(resolvedShelf.id, { force: Boolean(force), silent: keepExisting, updateHistory: false });
      }
    }

    // Fresh complete pool = Wave 1 + Wave 2 (drops any streams from an older SWR snapshot that went offline).
    state.browseAllStreams = mergeStreamLists(w1.streams, w2.streams);
    syncKnownGamesToSubscriptions(state.browseAllStreams);
    const mergedConts = [...w1.continuations, ...w2.continuations];
    const nextPagination = {
      continuations: mergedConts,
      games: w2.games,
      gamesContinuation: w2.gamesContinuation,
      nextGameIndex: w2.nextGameIndex
    };
    const hasMore =
      mergedConts.length > 0 ||
      w2.nextGameIndex < w2.games.length ||
      Boolean(w2.gamesContinuation);

    state.topLivePagination = nextPagination;
    state.topLiveHasMore = hasMore;
    state.topLiveEnriching = false;

    if (w2.games.length > 0 && (!reusableGames || force)) {
      state.games = w2.games;
      state.gamesContinuation = w2.gamesContinuation;
      state.gamesScopeKey = finalScopeKey;
      cacheSet(`browse_top_games_${finalScopeKey}`, {
        games: w2.games,
        continuation: w2.gamesContinuation
      });
      updateCachedHomeSnapshot(finalScopeKey, "games", { games: w2.games });
      saveHomeSnapshot(finalScopeKey, { shelfId: "games", games: w2.games });
      cacheGamesBySlug(w2.games);
      hydrateSelectedGameFromDirectory(w2.games);
    }

    cacheSet(`browse_top_live_${finalScopeKey}`, {
      shelves: state.browseShelves,
      allStreams: state.browseAllStreams,
      pagination: nextPagination,
      hasMore
    });
    const finalGames = state.gamesScopeKey === finalScopeKey ? state.games : w2.games;
    updateCachedHomeSnapshot(finalScopeKey, "all", {
      shelves: state.browseShelves,
      streams: state.browseAllStreams,
      games: finalGames
    });
    saveHomeSnapshot(finalScopeKey, {
      shelfId: "all",
      shelves: state.browseShelves,
      streams: state.browseAllStreams,
      games: finalGames,
      preserveOrder: false
    });
    if (state.activeTab === "browse") {
      renderMain({ reconcile: true });
    }
  } catch (err) {
    if (gen !== state.browseGen) return;
    console.warn("[Live for YouTube] Browse Live enrichment failed:", err);
    state.topLiveEnriching = false;
    state.topLiveHasMore = Boolean(w1?.continuations?.length);
    if (state.activeTab === "browse") {
      renderMain({ reconcile: true });
    }
  }
}

async function selectBrowseShelf(
  shelfId,
  { force = false, silent = false, revalidate = false, updateHistory = true, replace = false } = {}
) {
  const prevTab = state.activeTab;
  const prevShelfId = state.activeShelfId;
  const matchedShelf =
    shelfId !== "all" && shelfId !== "subscribed" ? findBrowseShelf(shelfId) : null;
  const targetShelfId = matchedShelf ? matchedShelf.id : shelfId;

  if (prevTab === "watch") {
    ++state.watchGen;
  }
  state.activeTab = "browse";
  state.activeShelfId = targetShelfId;
  state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
  resetLoadingMore();
  if (!silent && (prevTab !== "browse" || prevShelfId !== targetShelfId)) {
    el.mainContent.scrollTop = 0;
  }
  if (updateHistory) {
    syncRouteToHistory({ replace });
  } else {
    updateDocumentTitle();
  }
  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);

  if (targetShelfId === "all") {
    if (force || revalidate || state.browseAllStreams.length === 0 || !isCompatibleScopeKey(state.browseScopeKey, scopeKey)) {
      await loadBrowseLive({ force, silent });
      return;
    }
    renderMain();
    return;
  }

  if (targetShelfId === "subscribed") {
    renderMain();
    if (force || (!state.sidebarLoading && (state.ytSubsLoggedIn === null || state.subsError))) {
      await loadSubscriptionsData({ force: Boolean(force || state.subsError), silent });
    }
    return;
  }

  if (state.browseScopeKey && !isCompatibleScopeKey(state.browseScopeKey, scopeKey)) {
    ++state.browseScopeGen;
    state.shelfStreams.clear();
    state.shelfLoadingIds.clear();
    state.shelfEnrichingIds.clear();
    state.shelfErrors.clear();
    state.browseAllStreams = [];
    state.topLivePagination = null;
    state.topLiveHasMore = false;
    state.browseScopeKey = scopeKey;
  }

  const shelf = matchedShelf || findBrowseShelf(targetShelfId);
  if (!shelf) {
    if (state.browseAllStreams.length === 0) {
      await loadBrowseLive({ force, silent });
      return;
    }
    state.activeShelfId = "recommended";
    syncRouteToHistory({ replace: true });
    await selectBrowseShelf("recommended", { force, silent, updateHistory: false });
    return;
  }

  if (
    !force &&
    !revalidate &&
    !state.shelfErrors.has(targetShelfId) &&
    (state.shelfStreams.has(targetShelfId) ||
      state.shelfLoadingIds.has(targetShelfId) ||
      state.shelfEnrichingIds.has(targetShelfId))
  ) {
    renderMain();
    return;
  }

  const cacheKey = `browse_shelf_${targetShelfId}_${scopeKey}`;
  const cached = !force && !revalidate ? cacheGet(cacheKey) : null;
  if (cached) {
    state.shelfErrors.delete(targetShelfId);
    state.shelfStreams.set(targetShelfId, cached);
    renderMain();
    return;
  }

  const reqScopeGen = state.browseScopeGen;
  const reqShelfGen = (state.shelfReqGen.get(targetShelfId) || 0) + 1;
  state.shelfReqGen.set(targetShelfId, reqShelfGen);

  let hadExistingStreams = (state.shelfStreams.get(targetShelfId)?.streams?.length || 0) > 0;
  let keepExisting = silent && hadExistingStreams;

  // Instant persistent SWR hydration when clicking any browse shelf for the first time in a tab.
  if (!force && !keepExisting && !hadExistingStreams) {
    const snap = extractHomeSnapshot(state.initialHomeCache, scopeKey, { shelfId: targetShelfId });
    if (snap && snap.streams.length > 0) {
      if (snap.shelves.length > 0) {
        state.browseShelves = mergeDynamicShelves(state.browseShelves, snap.shelves);
      }
      state.shelfStreams.set(targetShelfId, {
        streams: snap.streams,
        pagination: null,
        hasMore: true
      });
      state.browseScopeKey = state.browseScopeKey || scopeKey;
      state.shelfErrors.delete(targetShelfId);
      hadExistingStreams = true;
      keepExisting = true;
      renderMain();
    }
  }

  const prevExistingStreams = keepExisting
    ? [...(state.shelfStreams.get(targetShelfId)?.streams || [])]
    : [];

  state.shelfErrors.delete(targetShelfId);
  state.shelfEnrichingIds.delete(targetShelfId);
  if (!keepExisting) {
    state.shelfLoadingIds.add(targetShelfId);
    if (!state.shelfStreams.has(targetShelfId)) {
      state.shelfStreams.set(targetShelfId, {
        streams: [...(shelf.streams || [])],
        pagination: null,
        hasMore: false
      });
    }
    renderMain();
  } else if (!state.shelfStreams.get(targetShelfId)?.pagination) {
    state.shelfEnrichingIds.add(targetShelfId);
  }

  let w1 = null;
  let finalScopeKey = scopeKey;
  try {
    // Wave 1: Single round-trip fast first paint (attaches directly to SW prewarm or shared shard cache).
    w1 = await fetchBrowseShelfFast(shelf, { region, language, force });
    if (reqScopeGen !== state.browseScopeGen || state.shelfReqGen.get(targetShelfId) !== reqShelfGen) {
      return;
    }

    finalScopeKey = getFetchScopeKey(region, language);
    state.browseScopeKey = finalScopeKey;
    const w1Streams = Array.isArray(w1?.streams) ? w1.streams : [];
    const w1DisplayStreams =
      keepExisting && w1.needsEnrich && prevExistingStreams.length > 0
        ? mergeStreamLists(w1Streams, prevExistingStreams)
        : w1Streams;

    const w1FallbackConts = [
      ...(w1?.primaryContinuation ? [w1.primaryContinuation] : []),
      ...(w1?.continuations || [])
    ];
    const w1Pagination = {
      continuations: w1FallbackConts,
      games: [],
      gamesContinuation: null,
      nextGameIndex: 0
    };
    const w1HasMore = Boolean(w1?.needsEnrich || w1FallbackConts.length > 0);

    const w1Entry = {
      streams: w1DisplayStreams,
      pagination: w1Pagination,
      hasMore: w1HasMore
    };
    state.shelfErrors.delete(targetShelfId);
    state.shelfStreams.set(targetShelfId, w1Entry);
    state.shelfLoadingIds.delete(targetShelfId);
    if (w1?.needsEnrich) {
      state.shelfEnrichingIds.add(targetShelfId);
    }
    syncKnownGamesToSubscriptions(w1Streams);

    if (w1Streams.length > 0 && !keepExisting) {
      const snapGames = state.gamesScopeKey === finalScopeKey ? state.games : [];
      updateCachedHomeSnapshot(finalScopeKey, targetShelfId, {
        shelves: state.browseShelves,
        streams: w1Streams,
        games: snapGames
      });
      saveHomeSnapshot(finalScopeKey, {
        shelfId: targetShelfId,
        shelves: state.browseShelves,
        streams: w1Streams,
        games: snapGames,
        preserveOrder: true
      });
    }

    if (!w1?.needsEnrich) {
      cacheSet(`browse_shelf_${targetShelfId}_${finalScopeKey}`, w1Entry);
      if (w1Streams.length > 0) {
        const snapGames = state.gamesScopeKey === finalScopeKey ? state.games : [];
        updateCachedHomeSnapshot(finalScopeKey, targetShelfId, {
          shelves: state.browseShelves,
          streams: w1Streams,
          games: snapGames
        });
        saveHomeSnapshot(finalScopeKey, {
          shelfId: targetShelfId,
          shelves: state.browseShelves,
          streams: w1Streams,
          games: snapGames,
          preserveOrder: true
        });
      }
      if (state.activeTab === "browse" && state.activeShelfId === targetShelfId) {
        renderMain({ reconcile: keepExisting });
      }
      return;
    }

    if (state.activeTab === "browse" && state.activeShelfId === targetShelfId) {
      renderMain({ reconcile: keepExisting });
    }
  } catch (err) {
    if (reqScopeGen !== state.browseScopeGen || state.shelfReqGen.get(targetShelfId) !== reqShelfGen) {
      return;
    }
    console.warn("[Live for YouTube] Could not expand shelf:", err);
    if (!keepExisting) {
      const currentEntry = state.shelfStreams.get(targetShelfId);
      if (!currentEntry || currentEntry.streams.length === 0) {
        state.shelfStreams.delete(targetShelfId);
        state.shelfErrors.set(targetShelfId, { key: "error.loadLive" });
      }
    }
    if (state.shelfReqGen.get(targetShelfId) === reqShelfGen) {
      state.shelfLoadingIds.delete(targetShelfId);
      state.shelfEnrichingIds.delete(targetShelfId);
      if (state.activeTab === "browse" && state.activeShelfId === targetShelfId) {
        renderMain({ reconcile: keepExisting });
      }
    }
    return;
  } finally {
    if (state.shelfReqGen.get(targetShelfId) === reqShelfGen) {
      state.shelfLoadingIds.delete(targetShelfId);
    }
  }

  // Wave 2: Background continuation pages, stragglers, sparse News backfill, and Gaming Top Games metadata.
  try {
    const reusableGames =
      targetShelfId === "gaming" && state.gamesScopeKey === finalScopeKey && state.games.length > 0
        ? state.games
        : null;
    const reusableGamesCont = reusableGames ? state.gamesContinuation : null;

    const w2 = await fetchBrowseShelfEnrich(shelf, {
      region,
      language,
      runId: w1.runId || "",
      primaryContinuation: w1.primaryContinuation || null,
      primaryExtraPages: w1.primaryExtraPages || 0,
      primaryCategoryLabel: w1.primaryCategoryLabel || shelf.label || "",
      existingCount: w1.streams?.length || 0,
      games: reusableGames,
      gamesContinuation: reusableGamesCont,
      force: Boolean(force)
    });
    if (reqScopeGen !== state.browseScopeGen || state.shelfReqGen.get(targetShelfId) !== reqShelfGen) {
      return;
    }

    const fullStreams = mergeStreamLists(w1.streams || [], w2?.streams || []);
    const mergedConts = [...(w1.continuations || []), ...(w2?.continuations || [])];
    const w2Games = Array.isArray(w2?.games) ? w2.games : [];
    const pagination = {
      continuations: mergedConts,
      games: w2Games,
      gamesContinuation: w2?.gamesContinuation || null,
      nextGameIndex: w2?.nextGameIndex ?? 0
    };
    const hasMore =
      pagination.continuations.length > 0 ||
      pagination.nextGameIndex < pagination.games.length ||
      Boolean(pagination.gamesContinuation);

    const entry = {
      streams: fullStreams,
      pagination,
      hasMore
    };
    state.shelfErrors.delete(targetShelfId);
    state.shelfStreams.set(targetShelfId, entry);
    cacheSet(`browse_shelf_${targetShelfId}_${finalScopeKey}`, entry);
    syncKnownGamesToSubscriptions(fullStreams);

    // Propagate Gaming shelf's Top Games directory to Browse Games cache so Browse Games loads in 0ms.
    if (w2Games.length > 0 && (!reusableGames || force)) {
      state.games = w2Games;
      state.gamesContinuation = w2.gamesContinuation || null;
      state.gamesScopeKey = finalScopeKey;
      cacheSet(`browse_top_games_${finalScopeKey}`, {
        games: w2Games,
        continuation: state.gamesContinuation
      });
      updateCachedHomeSnapshot(finalScopeKey, "games", { games: w2Games });
      saveHomeSnapshot(finalScopeKey, { shelfId: "games", games: w2Games });
      cacheGamesBySlug(w2Games);
      hydrateSelectedGameFromDirectory(w2Games);
    }

    if (fullStreams.length > 0) {
      const snapGames = state.gamesScopeKey === finalScopeKey ? state.games : w2Games;
      updateCachedHomeSnapshot(finalScopeKey, targetShelfId, {
        shelves: state.browseShelves,
        streams: fullStreams,
        games: snapGames
      });
      saveHomeSnapshot(finalScopeKey, {
        shelfId: targetShelfId,
        shelves: state.browseShelves,
        streams: fullStreams,
        games: snapGames,
        preserveOrder: true
      });
    }
  } catch (err) {
    if (reqScopeGen !== state.browseScopeGen || state.shelfReqGen.get(targetShelfId) !== reqShelfGen) {
      return;
    }
    console.warn("[Live for YouTube] Shelf background enrichment failed:", err);
  } finally {
    if (state.shelfReqGen.get(targetShelfId) === reqShelfGen) {
      state.shelfLoadingIds.delete(targetShelfId);
      state.shelfEnrichingIds.delete(targetShelfId);
      if (
        reqScopeGen === state.browseScopeGen &&
        state.activeTab === "browse" &&
        state.activeShelfId === targetShelfId
      ) {
        renderMain({ reconcile: true });
      }
    }
  }
}

async function loadMoreBrowseShelf() {
  if (
    state.loadingMore ||
    (state.activeShelfId === "all" && state.topLiveEnriching) ||
    state.shelfEnrichingIds.has(state.activeShelfId)
  ) {
    return;
  }
  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);
  const reqBrowseGen = state.browseGen;
  const reqScopeGen = state.browseScopeGen;

  if (state.activeShelfId === "all") {
    if (!state.topLiveHasMore || !state.topLivePagination) return;
    const moreGen = ++state.loadingMoreGen;
    state.loadingMore = true;
    if (!setLoadMoreButtonBusy("load-more-browse", t("browse.loadingMore"))) {
      renderMain({ reconcile: true });
    }
    try {
      const wave = await fetchMoreWave(state.topLivePagination, { region, language });
      if (reqBrowseGen !== state.browseGen || moreGen !== state.loadingMoreGen) return;
      state.browseAllStreams = mergeStreamLists(state.browseAllStreams, wave.streams);
      state.topLivePagination = wave.pagination;
      state.topLiveHasMore = wave.hasMore;
      cacheSet(`browse_top_live_${scopeKey}`, {
        shelves: state.browseShelves,
        allStreams: state.browseAllStreams,
        pagination: state.topLivePagination,
        hasMore: state.topLiveHasMore
      });
    } catch {
      if (moreGen === state.loadingMoreGen) {
        showToast(t("toast.loadMoreStreamsError"));
      }
    } finally {
      if (moreGen === state.loadingMoreGen) {
        state.loadingMore = false;
        if (state.activeTab === "browse" && state.activeShelfId === "all") {
          renderMain({ reconcile: true });
        }
      }
    }
    return;
  }

  if (state.activeShelfId === "subscribed") return;

  const entry = state.shelfStreams.get(state.activeShelfId);
  if (!entry?.hasMore || !entry?.pagination) return;

  const targetShelfId = state.activeShelfId;
  const moreGen = ++state.loadingMoreGen;
  state.loadingMore = true;
  if (!setLoadMoreButtonBusy("load-more-browse", t("browse.loadingMore"))) {
    renderMain({ reconcile: true });
  }
  try {
    const wave = await fetchMoreWave(entry.pagination, { region, language });
    if (reqScopeGen !== state.browseScopeGen || moreGen !== state.loadingMoreGen) return;
    const updated = {
      streams: mergeStreamLists(entry.streams, wave.streams),
      pagination: wave.pagination,
      hasMore: wave.hasMore
    };
    state.shelfStreams.set(targetShelfId, updated);
    cacheSet(`browse_shelf_${targetShelfId}_${scopeKey}`, updated);
  } catch {
    if (moreGen === state.loadingMoreGen) {
      showToast(t("toast.loadMoreStreamsError"));
    }
  } finally {
    if (moreGen === state.loadingMoreGen) {
      state.loadingMore = false;
      if (state.activeTab === "browse" && state.activeShelfId === targetShelfId) {
        renderMain({ reconcile: true });
      }
    }
  }
}

async function loadTopGames({ force = false, silent = false } = {}) {
  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);
  const cacheKey = `browse_top_games_${scopeKey}`;
  const cached = !force ? cacheGet(cacheKey) : null;

  if (cached) {
    ++state.gamesGen;
    resetLoadingMore();
    state.gamesLoading = false;
    state.games = cached.games;
    state.gamesContinuation = cached.continuation;
    state.gamesScopeKey = scopeKey;
    state.gamesError = "";
    cacheGamesBySlug(cached.games);
    hydrateSelectedGameFromDirectory(cached.games);
    if (state.activeTab === "games") renderMain();
    return;
  }

  const gen = ++state.gamesGen;
  resetLoadingMore();
  let keepExisting = silent && state.gamesScopeKey === scopeKey && state.games.length > 0;

  // Instant persistent SWR hydration when opening Browse Games for the first time in a tab.
  if (!force && !keepExisting && state.games.length === 0) {
    const snap = extractGamesSnapshot(state.initialHomeCache, scopeKey);
    if (snap && snap.games.length > 0) {
      state.games = snap.games;
      state.gamesContinuation = null;
      state.gamesScopeKey = scopeKey;
      state.gamesLoading = false;
      state.gamesError = "";
      cacheGamesBySlug(snap.games);
      hydrateSelectedGameFromDirectory(snap.games);
      keepExisting = true;
      if (state.activeTab === "games") renderMain();
    }
  }

  if (!keepExisting) {
    state.gamesLoading = true;
    state.gamesError = "";
    if (state.gamesScopeKey !== scopeKey || force) {
      state.games = [];
      state.gamesContinuation = null;
    }
    if (state.activeTab === "games") renderMain();
  }

  try {
    const res = await fetchTopGames({ region, language, force });
    if (gen !== state.gamesGen) return;
    const finalScopeKey = getFetchScopeKey(region, language);
    const gamesList = Array.isArray(res?.games) ? res.games : [];
    state.games = gamesList;
    state.gamesContinuation = res?.continuation || null;
    state.gamesScopeKey = finalScopeKey;
    state.gamesError = "";
    cacheSet(`browse_top_games_${finalScopeKey}`, { games: gamesList, continuation: state.gamesContinuation });
    if (gamesList.length > 0) {
      updateCachedHomeSnapshot(finalScopeKey, "games", { games: gamesList });
      saveHomeSnapshot(finalScopeKey, { shelfId: "games", games: gamesList });
    }
    cacheGamesBySlug(gamesList);
    hydrateSelectedGameFromDirectory(gamesList);
  } catch (err) {
    if (gen !== state.gamesGen) return;
    if (!keepExisting) {
      console.warn("[Live for YouTube] Top games fetch failed:", err);
      state.gamesError = { key: "error.loadGames" };
    }
  } finally {
    if (gen === state.gamesGen) {
      state.gamesLoading = false;
      if (state.activeTab === "games") renderMain();
    }
  }
}

async function loadMoreGames() {
  if (state.loadingMore || !state.gamesContinuation) return;
  const gen = state.gamesGen;
  const moreGen = ++state.loadingMoreGen;
  state.loadingMore = true;
  if (!setLoadMoreButtonBusy("load-more-games", t("games.loadingMore"))) {
    renderMain();
  }
  try {
    const next = await fetchMoreGames(state.gamesContinuation);
    if (gen !== state.gamesGen || moreGen !== state.loadingMoreGen) return;
    const seen = new Set(state.games.map((g) => g.browseId));
    for (const g of next.games) {
      if (!seen.has(g.browseId)) {
        seen.add(g.browseId);
        state.games.push(g);
      }
    }
    state.gamesContinuation = next.continuation;
    cacheGamesBySlug(next.games);
    cacheSet(`browse_top_games_${state.gamesScopeKey}`, {
      games: state.games,
      continuation: state.gamesContinuation
    });
  } catch {
    if (moreGen === state.loadingMoreGen) {
      showToast(t("toast.loadMoreGamesError"));
    }
  } finally {
    if (moreGen === state.loadingMoreGen) {
      state.loadingMore = false;
      if (state.activeTab === "games") renderMain();
    }
  }
}

async function openGameDetail(
  game,
  { force = false, silent = false, updateHistory = true, replace = false } = {}
) {
  if (state.activeTab === "watch") {
    ++state.watchGen;
  }
  const prevBrowseId = state.selectedGame?.browseId || "";
  state.selectedGame = game;
  state.activeTab = "game_detail";
  state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
  resetLoadingMore();
  if (!silent) {
    el.mainContent.scrollTop = 0;
  }
  cacheGamesBySlug([game]);
  updateNavActive();
  if (updateHistory) {
    syncRouteToHistory({ replace });
  } else {
    updateDocumentTitle();
  }

  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);
  const cacheKey = `game_${game.browseId}_${scopeKey}`;
  const cached = !force ? cacheGet(cacheKey) : null;

  if (cached) {
    ++state.gameDetailGen;
    state.gameLoading = false;
    state.gameEnriching = false;
    state.gameStreams = cached.streams;
    state.gamePagination = cached.pagination;
    state.gameHasMore = cached.hasMore;
    state.gameScopeKey = scopeKey;
    state.gameError = "";
    renderMain();
    return;
  }

  const gen = ++state.gameDetailGen;
  const keepExisting =
    silent &&
    prevBrowseId === game.browseId &&
    state.gameScopeKey === scopeKey &&
    state.gameStreams.length > 0;
  state.gameEnriching = false;
  if (!keepExisting) {
    state.gameLoading = true;
    state.gameError = "";
    state.gameStreams = [];
    state.gamePagination = null;
    state.gameHasMore = false;
    renderMain();
  }

  let w1 = null;
  let finalScopeKey = scopeKey;
  try {
    w1 = await fetchGameStreamsFast(game.browseId, game.title || "Gaming", {
      region,
      language,
      params: game.params,
      force
    });
    if (gen !== state.gameDetailGen) return;

    finalScopeKey = getFetchScopeKey(region, language);
    const w1Streams = Array.isArray(w1?.streams) ? w1.streams : [];
    const fallbackConts = [
      ...(w1?.primaryContinuation ? [w1.primaryContinuation] : []),
      ...(w1?.continuations || [])
    ];
    state.gameStreams = w1Streams;
    syncKnownGamesToSubscriptions(state.gameStreams);
    state.gamePagination = { continuations: fallbackConts };
    state.gameHasMore = Boolean(w1?.needsEnrich || fallbackConts.length > 0);
    state.gameScopeKey = finalScopeKey;
    state.gameError = "";
    state.gameLoading = false;
    state.gameEnriching = Boolean(w1?.needsEnrich);

    if (!w1?.needsEnrich) {
      cacheSet(`game_${game.browseId}_${finalScopeKey}`, {
        streams: w1Streams,
        pagination: state.gamePagination,
        hasMore: state.gameHasMore
      });
      if (state.activeTab === "game_detail") renderMain({ reconcile: keepExisting });
      return;
    }

    if (state.activeTab === "game_detail") renderMain({ reconcile: keepExisting });
  } catch (err) {
    if (gen !== state.gameDetailGen) return;
    if (!keepExisting) {
      console.warn("[Live for YouTube] Game streams fetch failed:", err);
      state.gameError = { key: "error.loadGameStreams", vars: { game: game.title } };
    }
    state.gameLoading = false;
    state.gameEnriching = false;
    if (state.activeTab === "game_detail") renderMain({ reconcile: keepExisting });
    return;
  }

  try {
    const w2 = await fetchGameStreamsEnrich(game.browseId, game.title || "Gaming", {
      region,
      language,
      runId: w1.runId || "",
      primaryContinuation: w1.primaryContinuation || null,
      primaryExtraPages: w1.primaryExtraPages || 0
    });
    if (gen !== state.gameDetailGen) return;

    const fullStreams = mergeStreamLists(w1.streams || [], w2?.streams || []);
    const mergedConts = [...(w1.continuations || []), ...(w2?.continuations || [])];
    const pagination = { continuations: mergedConts };
    const hasMore = mergedConts.length > 0;
    state.gameStreams = fullStreams;
    syncKnownGamesToSubscriptions(fullStreams);
    state.gamePagination = pagination;
    state.gameHasMore = hasMore;
    state.gameScopeKey = finalScopeKey;
    state.gameError = "";
    cacheSet(`game_${game.browseId}_${finalScopeKey}`, {
      streams: fullStreams,
      pagination,
      hasMore
    });
  } catch (err) {
    if (gen !== state.gameDetailGen) return;
    console.warn("[Live for YouTube] Game detail enrichment failed:", err);
  } finally {
    if (gen === state.gameDetailGen) {
      state.gameLoading = false;
      state.gameEnriching = false;
      if (state.activeTab === "game_detail") renderMain({ reconcile: true });
    }
  }
}

async function loadMoreGameStreams() {
  if (state.loadingMore || state.gameEnriching || !state.gameHasMore || !state.gamePagination || !state.selectedGame) {
    return;
  }
  const { region, language } = getCurrentFilterParams();
  const gen = state.gameDetailGen;
  const moreGen = ++state.loadingMoreGen;
  state.loadingMore = true;
  if (!setLoadMoreButtonBusy("load-more-game", t("browse.loadingMore"))) {
    renderMain({ reconcile: true });
  }
  try {
    const wave = await fetchMoreWave(state.gamePagination, { region, language });
    if (gen !== state.gameDetailGen || moreGen !== state.loadingMoreGen) return;
    state.gameStreams = mergeStreamLists(state.gameStreams, wave.streams);
    state.gamePagination = wave.pagination;
    state.gameHasMore = wave.hasMore;
    cacheSet(`game_${state.selectedGame.browseId}_${state.gameScopeKey}`, {
      streams: state.gameStreams,
      pagination: state.gamePagination,
      hasMore: state.gameHasMore
    });
  } catch {
    if (moreGen === state.loadingMoreGen) {
      showToast(t("toast.loadMoreGameStreamsError"));
    }
  } finally {
    if (moreGen === state.loadingMoreGen) {
      state.loadingMore = false;
      if (state.activeTab === "game_detail") renderMain({ reconcile: true });
    }
  }
}

async function runLiveSearch(
  query,
  { force = false, silent = false, updateHistory = true, replace = false } = {}
) {
  const trimmed = (query || "").trim();
  if (!trimmed) return;

  if (state.activeTab === "watch") {
    ++state.watchGen;
  }
  const prevQuery = state.searchQuery;
  state.searchQuery = trimmed;
  state.activeTab = "search";
  state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
  resetLoadingMore();
  if (!silent) {
    el.mainContent.scrollTop = 0;
  }
  el.searchInput.value = trimmed;
  el.searchClearBtn.classList.remove("hidden");
  updateNavActive();
  if (updateHistory) {
    syncRouteToHistory({ replace });
  } else {
    updateDocumentTitle();
  }

  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);
  const cacheKey = `search_${trimmed.toLowerCase()}_${scopeKey}`;
  const cached = !force ? cacheGet(cacheKey) : null;

  if (cached) {
    ++state.searchGen;
    state.searchLoading = false;
    state.searchStreams = cached.streams;
    state.searchPagination = cached.pagination;
    state.searchHasMore = cached.hasMore;
    state.searchScopeKey = scopeKey;
    state.searchError = "";
    renderMain();
    return;
  }

  const gen = ++state.searchGen;
  const keepExisting =
    silent &&
    prevQuery === trimmed &&
    state.searchScopeKey === scopeKey &&
    state.searchStreams.length > 0;
  if (!keepExisting) {
    state.searchLoading = true;
    state.searchError = "";
    state.searchStreams = [];
    state.searchPagination = null;
    state.searchHasMore = false;
    renderMain();
  }

  try {
    const res = await searchLiveStreams(trimmed, { region, language, force });
    if (gen !== state.searchGen) return;

    const finalScopeKey = getFetchScopeKey(region, language);
    const pagination = { continuations: res.continuations || [] };
    const hasMore = pagination.continuations.length > 0;
    const searchStreams = Array.isArray(res?.streams) ? res.streams : [];
    state.searchStreams = searchStreams;
    state.searchPagination = pagination;
    state.searchHasMore = hasMore;
    state.searchScopeKey = finalScopeKey;
    state.searchError = "";
    cacheSet(`search_${trimmed.toLowerCase()}_${finalScopeKey}`, {
      streams: searchStreams,
      pagination,
      hasMore
    });
  } catch (err) {
    if (gen !== state.searchGen) return;
    if (!keepExisting) {
      console.warn("[Live for YouTube] Live search failed:", err);
      state.searchError = { key: "error.liveSearch" };
    }
  } finally {
    if (gen === state.searchGen) {
      state.searchLoading = false;
      if (state.activeTab === "search") renderMain();
    }
  }
}

async function loadMoreSearchStreams() {
  if (state.loadingMore || !state.searchHasMore || !state.searchPagination) return;
  const { region, language } = getCurrentFilterParams();
  const gen = state.searchGen;
  const moreGen = ++state.loadingMoreGen;
  state.loadingMore = true;
  if (!setLoadMoreButtonBusy("load-more-search", t("browse.loadingMore"))) {
    renderMain({ reconcile: true });
  }
  try {
    const wave = await fetchMoreWave(state.searchPagination, { region, language });
    if (gen !== state.searchGen || moreGen !== state.loadingMoreGen) return;
    state.searchStreams = mergeStreamLists(state.searchStreams, wave.streams);
    state.searchPagination = wave.pagination;
    state.searchHasMore = wave.hasMore;
    cacheSet(`search_${state.searchQuery.toLowerCase()}_${state.searchScopeKey}`, {
      streams: state.searchStreams,
      pagination: state.searchPagination,
      hasMore: state.searchHasMore
    });
  } catch {
    if (moreGen === state.loadingMoreGen) {
      showToast(t("toast.loadMoreSearchError"));
    }
  } finally {
    if (moreGen === state.loadingMoreGen) {
      state.loadingMore = false;
      if (state.activeTab === "search") renderMain({ reconcile: true });
    }
  }
}

async function supplementWatchSimilarStreams(gen, stream, currentSimilar) {
  const existingIds = new Set([stream.videoId, ...currentSimilar.map((s) => s.videoId)]);
  const added = [];
  const collect = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item?.videoId || existingIds.has(item.videoId) || isStreamHidden(item)) continue;
      existingIds.add(item.videoId);
      added.push(item);
      if (currentSimilar.length + added.length >= 12) break;
    }
  };

  const { region, language } = getCurrentFilterParams();

  // 1. Pull from same game directory if gameId is known
  if (stream.gameId) {
    try {
      const gameRes = await fetchGameStreams(stream.gameId, stream.game || stream.category || "Gaming", {
        region,
        language
      });
      if (gen !== state.watchGen) return;
      collect(gameRes.streams);
    } catch {
      // ignore
    }
  }

  // 2. Pull matching streams already loaded in Browse Live
  if (currentSimilar.length + added.length < 9 && state.browseAllStreams.length > 0) {
    const targetCat = String(stream.game || stream.category || "").toLowerCase();
    const matching = state.browseAllStreams.filter((s) => {
      if (!s?.videoId || existingIds.has(s.videoId)) return false;
      if (stream.game && s.game && s.game.toLowerCase() === stream.game.toLowerCase()) return true;
      if (targetCat && s.category && s.category.toLowerCase() === targetCat) return true;
      if (stream.isGaming && s.isGaming) return true;
      return false;
    });
    collect(matching);
  }

  // 3. Fallback live search for the stream's game or category
  if (currentSimilar.length + added.length < 6) {
    const q = String(stream.game || stream.category || "").trim();
    const lowerQ = q.toLowerCase();
    if (
      q &&
      lowerQ !== "live" &&
      lowerQ !== "subscriptions" &&
      lowerQ !== "recommended live" &&
      lowerQ !== "top live" &&
      !lowerQ.startsWith("search:")
    ) {
      try {
        const searchRes = await searchLiveStreams(q, { region, language });
        if (gen !== state.watchGen) return;
        const cleaned = (searchRes.streams || []).map((item) => {
          const cat = String(item?.category || "");
          if (/^search:/i.test(cat)) {
            return { ...item, category: q };
          }
          return item;
        });
        collect(cleaned);
      } catch {
        // ignore
      }
    }
  }

  // 4. Final fallback from general Browse Live pool (or cold Top Live fetch)
  if (currentSimilar.length + added.length < 6) {
    if (state.browseAllStreams.length > 0) {
      collect(state.browseAllStreams);
    } else {
      try {
        const topRes = await fetchTopLivePhase1({ region, language });
        if (gen !== state.watchGen) return;
        collect(topRes.streams);
      } catch {
        // ignore
      }
    }
  }

  if (gen !== state.watchGen || added.length === 0) return;
  state.watchSimilarStreams = mergeStreamLists(state.watchSimilarStreams, added).filter(
    (s) => s.videoId !== stream.videoId
  );
  cacheSet(`watch_${stream.videoId}`, {
    stream: state.watchStream,
    similarStreams: state.watchSimilarStreams,
    about: state.watchChannelAbout,
    pastStreams: state.watchPastStreams,
    videos: state.watchChannelVideos
  });
  renderSidebar();
  if (state.activeTab === "watch" && state.watchVideoId === stream.videoId) {
    renderWatchView();
  }
}

async function openWatchStream(
  videoId,
  { fallbackStream = null, force = false, silent = false, updateHistory = true, replace = false } = {}
) {
  const id = String(videoId || "").trim();
  if (!id) return;

  const isSameVideo = state.activeTab === "watch" && state.watchVideoId === id;
  const fallback = fallbackStream || findStreamByVideoId(id) || (isSameVideo ? state.watchStream : null);
  const cacheKey = `watch_${id}`;
  const cached = !force ? cacheGet(cacheKey) : null;

  state.activeTab = "watch";
  state.watchVideoId = id;
  resetLoadingMore();
  if (!isSameVideo) {
    state.watchAboutExpanded = false;
    state.watchChatGiftAvailable = null;
    state.watchLikePending = false;
    state.watchSubPending = false;
    el.mainContent.scrollTop = 0;
  }

  if (cached) {
    ++state.watchGen;
    state.watchLikePending = false;
    state.watchSubPending = false;
    const cachedStream = { ...cached.stream };
    if (cachedStream.channelId && state.channelSubOverrides.has(cachedStream.channelId)) {
      cachedStream.subscribed = state.channelSubOverrides.get(cachedStream.channelId);
    }
    state.watchStream = cachedStream;
    state.watchSimilarStreams = cached.similarStreams || [];
    state.watchChannelAbout = cached.about || null;
    state.watchPastStreams = cached.pastStreams || [];
    state.watchChannelVideos = cached.videos || [];
    state.watchLoading = false;
    state.watchExtrasLoading = false;
    state.watchError = "";
    if (updateHistory) {
      syncRouteToHistory({ replace });
    } else {
      updateDocumentTitle();
    }
    renderSidebar();
    renderMain();
    return;
  }

  const gen = ++state.watchGen;
  if (!silent || !isSameVideo) {
    state.watchStream = fallback
      ? { ...fallback, playableInEmbed: true, hasLiveChat: true }
      : {
          videoId: id,
          title: "",
          isLoadingPlaceholder: true,
          channelName: "",
          channelId: "",
          channelUrl: "",
          avatar: "",
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${id}`,
          viewers: null,
          viewersText: "",
          isLive: true,
          playableInEmbed: true,
          hasLiveChat: true,
          category: ""
        };
    state.watchSimilarStreams = isSameVideo ? state.watchSimilarStreams : [];
    state.watchChannelAbout = isSameVideo ? state.watchChannelAbout : null;
    state.watchPastStreams = isSameVideo ? state.watchPastStreams : [];
    state.watchChannelVideos = isSameVideo ? state.watchChannelVideos : [];
    state.watchLoading = true;
    state.watchExtrasLoading = true;
    state.watchError = "";
  }

  if (updateHistory) {
    syncRouteToHistory({ replace });
  } else {
    updateDocumentTitle();
  }
  renderSidebar();
  renderMain();

  try {
    const watchData = await fetchWatchPageData(id, { fallbackStream: fallback });
    if (gen !== state.watchGen || state.activeTab !== "watch" || state.watchVideoId !== id) return;

    const nextStream = { ...watchData.stream };
    if (nextStream.channelId && typeof nextStream.subscribed === "boolean") {
      state.channelSubOverrides.delete(nextStream.channelId);
    }
    if (isSameVideo && state.watchStream && state.watchStream.videoId === id) {
      if (state.watchLikePending) {
        nextStream.likeStatus = state.watchStream.likeStatus;
        nextStream.likeCount = state.watchStream.likeCount;
        nextStream.likeCountText = state.watchStream.likeCountText;
        nextStream.likeExactText = state.watchStream.likeExactText;
      }
      if (state.watchSubPending) {
        nextStream.subscribed = state.watchStream.subscribed;
      }
    }
    state.watchStream = nextStream;
    state.watchSimilarStreams = watchData.similarStreams || [];
    state.watchLoading = false;
    state.watchError = "";
    updateDocumentTitle();
    renderSidebar();
    if (state.activeTab === "watch" && state.watchVideoId === id) {
      renderWatchView();
    }

    const extraTasks = [];
    if (watchData.stream.channelId) {
      extraTasks.push(
        fetchChannelWatchExtras(watchData.stream.channelId, { excludeVideoId: id })
          .then((extras) => {
            if (gen !== state.watchGen) return;
            state.watchChannelAbout = extras.about;
            state.watchPastStreams = extras.pastStreams || [];
            state.watchChannelVideos = extras.videos || [];
            state.watchExtrasLoading = false;
            if (state.activeTab === "watch" && state.watchVideoId === id) {
              renderWatchView();
            }
          })
          .catch(() => {
            if (gen !== state.watchGen) return;
            state.watchExtrasLoading = false;
            if (state.activeTab === "watch" && state.watchVideoId === id) {
              renderWatchView();
            }
          })
      );
    } else {
      state.watchExtrasLoading = false;
    }

    if (state.watchSimilarStreams.length < 6) {
      extraTasks.push(supplementWatchSimilarStreams(gen, watchData.stream, state.watchSimilarStreams));
    }

    await Promise.allSettled(extraTasks);
    if (gen !== state.watchGen) return;

    cacheSet(cacheKey, {
      stream: state.watchStream,
      similarStreams: state.watchSimilarStreams,
      about: state.watchChannelAbout,
      pastStreams: state.watchPastStreams,
      videos: state.watchChannelVideos
    });
  } catch (err) {
    if (gen !== state.watchGen) return;
    console.warn("[Live for YouTube] Watch fetch failed:", err);
    state.watchLoading = false;
    state.watchExtrasLoading = false;
    state.watchError = { key: "error.loadStreamDetails" };
    if (state.activeTab === "watch" && state.watchVideoId === id) {
      renderWatchView();
    }
  }
}

async function reloadActiveDiscoveryView({ force = false, silent = false } = {}) {
  if (state.activeTab === "watch" && state.watchVideoId) {
    await openWatchStream(state.watchVideoId, { force, silent: true, updateHistory: false });
  } else if (state.activeTab === "browse") {
    if (state.activeShelfId === "all") {
      await loadBrowseLive({ force, silent });
    } else if (state.activeShelfId === "subscribed") {
      await loadSubscriptionsData({ force, silent });
    } else {
      if (force) {
        ++state.browseScopeGen;
        state.browseAllStreams = [];
        state.topLivePagination = null;
        state.topLiveHasMore = false;
        for (const id of Array.from(state.shelfStreams.keys())) {
          if (id !== state.activeShelfId) state.shelfStreams.delete(id);
        }
        state.shelfEnrichingIds.clear();
        state.shelfErrors.clear();
      }
      await selectBrowseShelf(state.activeShelfId, { force, silent, updateHistory: false });
    }
  } else if (state.activeTab === "games") {
    await loadTopGames({ force, silent });
  } else if (state.activeTab === "game_detail" && state.selectedGame) {
    await openGameDetail(state.selectedGame, { force, silent, updateHistory: false });
  } else if (state.activeTab === "search" && state.searchQuery) {
    await runLiveSearch(state.searchQuery, { force, silent, updateHistory: false });
  } else {
    renderMain();
  }
}

// ---------------------------------------------------------------------------
// Header & Sidebar Rendering
// ---------------------------------------------------------------------------

function updateNavActive() {
  for (const btn of el.navTabs) {
    const tab = btn.dataset.tab;
    const active =
      tab === state.activeTab ||
      (tab === "games" && state.activeTab === "game_detail");
    btn.classList.toggle("active", active);
  }
}

const INITIAL_STREAM_RENDER_LIMIT = 36;
const STREAM_RENDER_BATCH = 48;
const EAGER_GAME_CARD_COUNT = 18;
const HIGH_PRIORITY_GAME_COUNT = 8;
const SWR_REVALIDATE_AFTER_MS = 25_000;

let cachedGridMetrics = null;
let cachedGridMetricsKey = "";

function invalidateViewportGridMetrics() {
  cachedGridMetrics = null;
  cachedGridMetricsKey = "";
}

function getViewportGridMetrics() {
  const collapsed = Boolean(state.prefs?.sidebarCollapsed);
  const mounted = document.documentElement?.dataset?.ytliveMounted === "true";
  const key = `${window.innerWidth}x${window.innerHeight}|${collapsed ? 1 : 0}|${mounted ? 1 : 0}`;
  if (cachedGridMetrics && cachedGridMetricsKey === key) {
    return cachedGridMetrics;
  }
  const sidebarW = collapsed ? 64 : 264;
  const contentW = Math.max(320, window.innerWidth - sidebarW);
  const contentH = Math.max(360, window.innerHeight - 56);
  const availW = Math.max(320, contentW - 56);
  const availH = Math.max(400, contentH - 180);
  const cols = Math.max(1, Math.floor((availW + 16) / 311));
  const visibleRows = Math.max(2, Math.ceil(availH / 264));
  const eagerCount = Math.min(50, Math.max(12, cols * visibleRows));
  const highPriorityCount = Math.min(12, Math.max(6, cols));
  const initialLimit = Math.max(INITIAL_STREAM_RENDER_LIMIT, cols * (visibleRows + 1));
  cachedGridMetrics = { cols, visibleRows, eagerCount, highPriorityCount, initialLimit };
  cachedGridMetricsKey = key;
  return cachedGridMetrics;
}

let streamRevealObserver = null;

function disconnectStreamRevealObserver() {
  if (streamRevealObserver) {
    streamRevealObserver.disconnect();
    streamRevealObserver = null;
  }
}

function setupStreamRevealObserver(streams) {
  disconnectStreamRevealObserver();
  state.activeRenderedStreams = Array.isArray(streams) ? streams : [];
  const sentinel = document.getElementById("streamRevealSentinel");
  if (!sentinel || !el.mainContent || state.activeRenderedStreams.length <= state.streamRenderLimit) {
    return;
  }
  if (typeof IntersectionObserver !== "function") return;

  streamRevealObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      const grid = el.mainContent.querySelector(".stream-grid");
      if (!grid) {
        disconnectStreamRevealObserver();
        return;
      }
      const start = state.streamRenderLimit;
      const end = Math.min(state.activeRenderedStreams.length, start + STREAM_RENDER_BATCH);
      if (end <= start) {
        sentinel.remove();
        disconnectStreamRevealObserver();
        return;
      }
      const chunkHtml = state.activeRenderedStreams
        .slice(start, end)
        .map((s, idx) => renderStreamCard(s, { index: start + idx }))
        .join("");
      grid.insertAdjacentHTML("beforeend", toAppHtml(chunkHtml));
      state.streamRenderLimit = end;
      if (state.streamRenderLimit >= state.activeRenderedStreams.length) {
        sentinel.remove();
        disconnectStreamRevealObserver();
      }
    },
    {
      root: el.mainContent,
      rootMargin: "480px 0px"
    }
  );
  streamRevealObserver.observe(sentinel);
}

function renderAvatarHtml(avatar, name, sizeClass = "avatar-img", { eager = false } = {}) {
  if (avatar) {
    const dim = sizeClass === "card-avatar" ? 36 : sizeClass === "watch-avatar" ? 44 : 32;
    const loadingAttr = eager ? "eager" : "lazy";
    return `<img class="${sizeClass}" src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}" width="${dim}" height="${dim}" loading="${loadingAttr}" decoding="async" fetchpriority="low" referrerpolicy="no-referrer" />`;
  }
  const fallbackClass = sizeClass === "card-avatar" ? "card-avatar" : "avatar-fallback";
  return `<div class="${fallbackClass}">${escapeHtml(getInitials(name))}</div>`;
}

function renderSidebarChannelRow(s) {
  const displayTitle = localizeStreamFallbackTitle(s.title);
  const displayChannel = localizeStreamFallbackChannel(s.channelName);
  const tooltip = s.game
    ? `${displayChannel} - ${s.game}: ${displayTitle} (${formatExactViewers(s.viewers)})`
    : `${displayChannel}: ${displayTitle} (${formatExactViewers(s.viewers)})`;
  const gameHtml = s.game
    ? `<div class="channel-game">
         <svg class="channel-game-icon" viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true">
           <path d="M4.75 4.25H11.25A2.8 2.8 0 0 1 14 6.6L14.55 9.8A1.9 1.9 0 0 1 11.4 11.45L10.2 10.25H5.8L4.6 11.45A1.9 1.9 0 0 1 1.45 9.8L2 6.6A2.8 2.8 0 0 1 4.75 4.25Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
           <path d="M5.2 6.1v2.2M4.1 7.2h2.2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
           <circle cx="10.2" cy="6.8" r="0.7" fill="currentColor"/>
           <circle cx="11.5" cy="7.8" r="0.7" fill="currentColor"/>
         </svg>
         <span class="channel-game-name">${escapeHtml(s.game)}</span>
       </div>`
    : "";
  const isWatching = state.activeTab === "watch" && state.watchVideoId === s.videoId;
  const watchHref = getWatchHref(s.videoId);
  return `
    <a
      class="channel-row ${isWatching ? "is-watching" : ""}"
      href="${escapeHtml(watchHref)}"
      data-watch-vid="${escapeHtml(s.videoId)}"
      title="${escapeHtml(tooltip)}"
    >
      <div class="avatar-wrap is-live">${renderAvatarHtml(s.avatar, displayChannel)}</div>
      <div class="channel-meta">
        <div class="channel-top">
          <div class="channel-name">${escapeHtml(displayChannel)}</div>
          <div class="channel-viewers">
            <span class="live-dot-sm"></span>
            <span>${escapeHtml(formatViewers(s.viewers))}</span>
          </div>
        </div>
        ${gameHtml}
        <div class="channel-sub">${escapeHtml(displayTitle)}</div>
      </div>
    </a>`;
}

function renderSidebarSimilar() {
  if (!el.sidebarSimilarSection || !el.sidebarSimilarList || !el.sidebarSimilarCount) return;
  const visible =
    state.activeTab === "watch"
      ? state.watchSimilarStreams.filter((s) => !isStreamHidden(s) && s.videoId !== state.watchVideoId).slice(0, 6)
      : [];

  if (visible.length === 0) {
    el.sidebarSimilarSection.classList.add("hidden");
    setHtml(el.sidebarSimilarList, "");
    el.sidebarSimilarCount.textContent = "";
    return;
  }

  el.sidebarSimilarSection.classList.remove("hidden");
  el.sidebarSimilarCount.textContent = t("sidebar.liveCount", { count: formatExactNumber(visible.length) });
  setHtml(el.sidebarSimilarList, visible.map((s) => renderSidebarChannelRow(s)).join(""));
}

function applySidebarCollapsedState(collapsed) {
  const isCollapsed = Boolean(collapsed);
  invalidateViewportGridMetrics();
  if (el.sidebar) {
    el.sidebar.classList.toggle("collapsed", isCollapsed);
  }
  if (el.sidebarToggleBtn) {
    el.sidebarToggleBtn.setAttribute("title", isCollapsed ? t("sidebar.expand") : t("sidebar.collapse"));
    el.sidebarToggleBtn.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
  }
}

function toggleSidebar() {
  const nextCollapsed = !state.prefs?.sidebarCollapsed;
  applySidebarCollapsedState(nextCollapsed);
  persistPrefsPatch({ sidebarCollapsed: nextCollapsed });
}

function renderSidebar() {
  applySidebarCollapsedState(Boolean(state.prefs?.sidebarCollapsed));

  const subsLive = state.ytSubsLiveStreams
    .filter((s) => !isStreamHidden(s))
    .sort((a, b) => (b.viewers ?? -1) - (a.viewers ?? -1));
  el.sidebarSubsCount.textContent =
    subsLive.length > 0 ? t("sidebar.liveCount", { count: formatExactNumber(subsLive.length) }) : "";

  if (state.sidebarLoading) {
    setHtml(el.sidebarSubsList, `<div class="sidebar-empty">${escapeHtml(t("sidebar.loading"))}</div>`);
  } else if (state.ytSubsLoggedIn === false) {
    setHtml(
      el.sidebarSubsList,
      `
      <div class="sidebar-empty">
        <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer">${escapeHtml(t("sidebar.signIn"))}</a>
      </div>`
    );
  } else if (subsLive.length === 0) {
    setHtml(el.sidebarSubsList, `<div class="sidebar-empty">${escapeHtml(t("sidebar.noneLive"))}</div>`);
  } else {
    setHtml(el.sidebarSubsList, subsLive.map((s) => renderSidebarChannelRow(s)).join(""));
  }

  renderSidebarSimilar();
}

// ---------------------------------------------------------------------------
// Main Views Rendering
// ---------------------------------------------------------------------------

function getStreamTagInfo(stream) {
  if (!stream) return null;
  const gameName = extractKnownGameFromStream(stream);
  const rawCat = String(stream.category || "").trim();
  const rawLower = rawCat.toLowerCase();
  const isSubsCat = rawLower === "subscriptions" || rawLower === "subscribed";
  const isSearchCat = rawLower.startsWith("search:");
  const isGenericCat =
    !rawCat ||
    rawLower === "gaming" ||
    rawLower === "live" ||
    rawLower === "top live" ||
    rawLower === "all live" ||
    isSubsCat ||
    isSearchCat;

  const rawTag = gameName && isGenericCat ? gameName : isSubsCat || isSearchCat ? "" : rawCat;
  if (!rawTag) return null;

  const lower = rawTag.toLowerCase();
  const clickable =
    lower !== "live" &&
    lower !== "top live" &&
    lower !== "all live" &&
    !lower.startsWith("search:");
  return { rawTag, label: localizeCategoryLabel(rawTag), clickable };
}

function buildStreamTagHtml(s) {
  const tagInfo = getStreamTagInfo(s);
  if (!tagInfo) return "";
  return tagInfo.clickable
    ? `<button type="button" class="tag-pill tag-pill-btn" data-action="click-tag" data-vid="${escapeHtml(s.videoId)}" data-tag="${escapeHtml(tagInfo.rawTag)}">${escapeHtml(tagInfo.label)}</button>`
    : `<span class="tag-pill">${escapeHtml(tagInfo.label)}</span>`;
}

function renderStreamCard(s, { index = 99, eagerCount = 16, highPriorityCount = 8 } = {}) {
  const displayTitle = localizeStreamFallbackTitle(s.title);
  const displayChannel = localizeStreamFallbackChannel(s.channelName);
  const uptime = formatUptime(s.startTimestamp);
  const viewerPill = formatViewersOrFallback(s.viewers, s.viewersText, "common.live");
  const exactTooltip = formatExactViewers(s.viewers);
  const watchHref = getWatchHref(s.videoId);
  const tagHtml = buildStreamTagHtml(s);

  const isEager = index < eagerCount;
  const isHighPriority = index < highPriorityCount;
  const loadingAttr = isEager ? "eager" : "lazy";
  const decodingAttr = index < Math.min(6, highPriorityCount) ? "sync" : "async";
  const priorityAttr = isHighPriority ? ' fetchpriority="high"' : isEager ? "" : ' fetchpriority="low"';

  const hasSmallThumb = Boolean(s.thumbnailSmall && s.thumbnailSmall !== s.thumbnail);
  const imgSrc = hasSmallThumb ? s.thumbnailSmall : s.thumbnail;
  const srcsetAttr = hasSmallThumb
    ? ` srcset="${escapeHtml(s.thumbnailSmall)} ${s.thumbnailSmallWidth || 360}w, ${escapeHtml(s.thumbnail)} ${s.thumbnailWidth || 720}w" sizes="(max-width: 640px) 100vw, 320px"`
    : "";

  const channelHref =
    safeExternalUrl(s.channelUrl) ||
    `https://www.youtube.com/watch?v=${encodeURIComponent(s.videoId)}#ytlive_stay=1`;

  return `
    <article class="stream-card" data-vid="${escapeHtml(s.videoId)}">
      <div class="thumb-wrap">
        <a href="${escapeHtml(watchHref)}" data-watch-vid="${escapeHtml(s.videoId)}" title="${escapeHtml(displayTitle)}">
          <img class="thumb-img" src="${escapeHtml(imgSrc)}"${srcsetAttr} width="360" height="202" alt="${escapeHtml(displayTitle)}" loading="${loadingAttr}" decoding="${decodingAttr}"${priorityAttr} referrerpolicy="no-referrer" />
        </a>
        <span class="badge-live">${escapeHtml(t("common.live"))}</span>
        <button
          type="button"
          class="card-menu-btn"
          data-action="open-card-menu"
          data-vid="${escapeHtml(s.videoId)}"
          title="${escapeHtml(t("common.moreOptions"))}"
          aria-label="${escapeHtml(t("common.moreOptions"))}"
          aria-haspopup="menu"
          aria-expanded="false"
        >
          <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
            <circle cx="10" cy="4.5" r="1.5" />
            <circle cx="10" cy="10" r="1.5" />
            <circle cx="10" cy="15.5" r="1.5" />
          </svg>
        </button>
        <span class="badge-viewers" title="${escapeHtml(exactTooltip)}">${escapeHtml(viewerPill)}</span>
        ${uptime ? `<span class="badge-uptime" title="${escapeHtml(t("common.streamUptime"))}">${escapeHtml(uptime)}</span>` : ""}
      </div>
      <div class="card-body">
        <a href="${escapeHtml(channelHref)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(displayChannel)}">
          ${renderAvatarHtml(s.avatar, displayChannel, "card-avatar", { eager: isHighPriority })}
        </a>
        <div class="card-text">
          <a class="card-title" href="${escapeHtml(watchHref)}" data-watch-vid="${escapeHtml(s.videoId)}" title="${escapeHtml(displayTitle)}">${escapeHtml(displayTitle)}</a>
          <a class="card-channel" href="${escapeHtml(channelHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayChannel)}</a>
          <div class="card-tags" data-tag-key="${escapeHtml(tagHtml)}">
            ${tagHtml}
          </div>
        </div>
      </div>
    </article>`;
}

function createStreamCardElement(s, index, gridMetrics = null) {
  const tpl = document.createElement("template");
  const opts = gridMetrics
    ? { index, eagerCount: gridMetrics.eagerCount, highPriorityCount: gridMetrics.highPriorityCount }
    : { index };
  tpl.innerHTML = toAppHtml(renderStreamCard(s, opts).trim());
  return tpl.content.firstElementChild;
}

function patchStreamCardElement(cardEl, s) {
  const displayTitle = localizeStreamFallbackTitle(s.title);
  const displayChannel = localizeStreamFallbackChannel(s.channelName);
  const viewerPill = formatViewersOrFallback(s.viewers, s.viewersText, "common.live");
  const exactTooltip = formatExactViewers(s.viewers);
  const badgeEl = cardEl.querySelector(".badge-viewers");
  if (badgeEl) {
    if (badgeEl.textContent !== viewerPill) badgeEl.textContent = viewerPill;
    if (badgeEl.getAttribute("title") !== exactTooltip) badgeEl.setAttribute("title", exactTooltip);
  }
  const titleEl = cardEl.querySelector(".card-title");
  if (titleEl) {
    if (titleEl.textContent !== displayTitle) titleEl.textContent = displayTitle;
    if (titleEl.getAttribute("title") !== displayTitle) titleEl.setAttribute("title", displayTitle);
  }
  const thumbLink = cardEl.querySelector(".thumb-wrap > a");
  if (thumbLink && thumbLink.getAttribute("title") !== displayTitle) {
    thumbLink.setAttribute("title", displayTitle);
  }
  const thumbImg = cardEl.querySelector(".thumb-img");
  if (thumbImg && thumbImg.getAttribute("alt") !== displayTitle) {
    thumbImg.setAttribute("alt", displayTitle);
  }
  const channelEl = cardEl.querySelector(".card-channel");
  if (channelEl && channelEl.textContent !== displayChannel) {
    channelEl.textContent = displayChannel;
  }
  const uptime = formatUptime(s.startTimestamp);
  const uptimeEl = cardEl.querySelector(".badge-uptime");
  if (uptime) {
    if (uptimeEl) {
      if (uptimeEl.textContent !== uptime) uptimeEl.textContent = uptime;
    } else {
      const thumbWrap = cardEl.querySelector(".thumb-wrap");
      if (thumbWrap) {
        const span = document.createElement("span");
        span.className = "badge-uptime";
        span.title = t("common.streamUptime");
        span.textContent = uptime;
        thumbWrap.appendChild(span);
      }
    }
  } else if (uptimeEl) {
    uptimeEl.remove();
  }
  const tagsEl = cardEl.querySelector(".card-tags");
  if (tagsEl) {
    const nextTagHtml = buildStreamTagHtml(s);
    const prevKey = tagsEl.dataset.tagKey ?? null;
    if (prevKey !== nextTagHtml) {
      setHtml(tagsEl, nextTagHtml);
      tagsEl.dataset.tagKey = nextTagHtml;
    }
  }
}

function renderSkeletonGrid(count = 12, type = "stream") {
  const cls = type === "game" ? "games-grid" : "stream-grid";
  const thumbCls = type === "game" ? "skel-game" : "skel-thumb";
  let items = "";
  for (let i = 0; i < count; i++) {
    items += `
      <div class="skeleton-card">
        <div class="skel-box ${thumbCls}"></div>
        <div class="skel-box skel-line"></div>
        <div class="skel-box skel-line short"></div>
      </div>`;
  }
  return `<div class="${cls}">${items}</div>`;
}

function renderRegionSelect() {
  const current = getCurrentViewState().region || DEFAULT_PREFS.region;
  const detectedGl = getDetectedGl();
  return `
    <label class="control-group">
      <span>${escapeHtml(t("controls.region"))}</span>
      ${renderCustomSelect({
        id: "regionSelect",
        value: current,
        options: REGION_OPTIONS.map((opt) => ({
          value: opt.code,
          label: getRegionLabel(opt.code, opt.label, { detectedGl })
        }))
      })}
    </label>`;
}

function renderLanguageSelect() {
  const current = getCurrentViewState().language || DEFAULT_PREFS.language;
  return `
    <label class="control-group">
      <span>${escapeHtml(t("controls.language"))}</span>
      ${renderCustomSelect({
        id: "languageSelect",
        value: current,
        options: LANGUAGE_OPTIONS.map((opt) => ({
          value: opt.code,
          label: getLanguageFilterLabel(opt.code, opt.label)
        }))
      })}
    </label>`;
}

function renderTopLiveMixSelect() {
  const current = getCurrentViewState().topLiveMix || DEFAULT_PREFS.topLiveMix;
  return `
    <label class="control-group">
      <span>${escapeHtml(t("controls.show"))}</span>
      ${renderCustomSelect({
        id: "topLiveMixSelect",
        value: current,
        options: [
          { value: "all", label: t("mix.all") },
          { value: "non_gaming", label: t("mix.nonGaming") },
          { value: "gaming", label: t("mix.gaming") }
        ]
      })}
    </label>`;
}

function renderSortSelect(currentSort, { includeRelevance = false } = {}) {
  return `
    <label class="control-group">
      <span>${escapeHtml(t("controls.sortBy"))}</span>
      ${renderCustomSelect({
        id: "sortSelect",
        value: currentSort,
        options: [
          {
            value: "youtube_order",
            label: includeRelevance ? t("sort.youtubeRelevance") : t("sort.youtubeOrder")
          },
          { value: "viewers_desc", label: t("sort.viewersDesc") },
          { value: "viewers_asc", label: t("sort.viewersAsc") }
        ]
      })}
    </label>`;
}

function renderHide247Toggle(hiddenCount) {
  const view = getCurrentViewState();
  const label =
    hiddenCount > 0
      ? t("controls.hide247Count", { count: formatExactNumber(hiddenCount) })
      : t("controls.hide247");
  return `
    <label class="toggle-chip">
      <input type="checkbox" id="hide247Checkbox" ${view.hide247 ? "checked" : ""} />
      <span id="hide247Label">${escapeHtml(label)}</span>
    </label>`;
}

function renderBrowseLiveView({ reconcile = false } = {}) {
  const view = getCurrentViewState();
  const isTopLive = state.activeShelfId === "all";
  const isSubscribed = state.activeShelfId === "subscribed";
  const shelfEntry = !isTopLive && !isSubscribed ? state.shelfStreams.get(state.activeShelfId) : null;
  const rawStreams = isTopLive
    ? state.browseAllStreams
    : isSubscribed
      ? state.ytSubsLiveStreams
      : shelfEntry?.streams || [];
  const hasMore = isTopLive ? state.topLiveHasMore : isSubscribed ? false : Boolean(shelfEntry?.hasMore);
  const activeSortBy = getActiveBrowseSortBy(view, state.activeShelfId);
  const { streams, hidden247Count } = sortAndFilterStreams(rawStreams, {
    applyHide247: true,
    applyLanguage: !isSubscribed,
    mixFilter: isTopLive ? view.topLiveMix || "all" : "all",
    sortBy: activeSortBy
  });

  const recommendedPillHtml = `<button type="button" class="pill ${state.activeShelfId === "recommended" ? "active" : ""}" data-action="select-shelf" data-shelf="recommended">${escapeHtml(t("shelf.recommended"))}</button>`;
  const topLivePillHtml = `<button type="button" class="pill ${isTopLive ? "active" : ""}" data-action="select-shelf" data-shelf="all">${escapeHtml(t("shelf.all"))}</button>`;
  const subscribedPillHtml = `<button type="button" class="pill ${isSubscribed ? "active" : ""}" data-action="select-shelf" data-shelf="subscribed">${escapeHtml(t("shelf.subscribed"))}</button>`;
  let pillsHtml = recommendedPillHtml + topLivePillHtml + subscribedPillHtml;
  const shelfSigParts = ["recommended", "all", "subscribed"];
  for (const shelf of state.browseShelves) {
    if (shelf.id === "recommended" || shelf.id === "all" || shelf.id === "subscribed") continue;
    const shelfLabel = getShelfLocalizedLabel(shelf.id, shelf.label);
    pillsHtml += `<button type="button" class="pill ${state.activeShelfId === shelf.id ? "active" : ""}" data-action="select-shelf" data-shelf="${escapeHtml(shelf.id)}">${escapeHtml(shelfLabel)}</button>`;
    shelfSigParts.push(shelf.id);
  }
  const shelfSig = `${getLocale()}|${state.activeShelfId}|${shelfSigParts.join(",")}`;

  const shelfInitialLoading = !isTopLive && !isSubscribed && state.shelfLoadingIds.has(state.activeShelfId);
  const shelfEnriching = !isTopLive && !isSubscribed && state.shelfEnrichingIds.has(state.activeShelfId);
  const shelfExpanding = shelfInitialLoading || shelfEnriching;
  const busyLoadingMore = state.loadingMore || shelfExpanding || (isTopLive && state.topLiveEnriching);
  const loadMoreInnerHtml =
    hasMore && !state.browseLoading
      ? `<div class="load-more-wrap">
           <button type="button" class="btn btn-ghost" data-action="load-more-browse" ${busyLoadingMore ? "disabled" : ""}>
             ${escapeHtml(busyLoadingMore ? t("browse.loadingMore") : t("browse.loadMoreStreams"))}
           </button>
         </div>`
      : shelfExpanding && streams.length > 0
        ? `<div class="load-more-wrap"><span class="count-label">${escapeHtml(t("browse.loadingMore"))}</span></div>`
        : "";

  const gridMetrics = getViewportGridMetrics();
  if (state.streamRenderLimit < gridMetrics.initialLimit) {
    state.streamRenderLimit = gridMetrics.initialLimit;
  }
  const visibleStreams = streams.slice(0, state.streamRenderLimit);

  const activeShelfError = !isTopLive && !isSubscribed ? state.shelfErrors.get(state.activeShelfId) || "" : "";
  const activeViewError = isSubscribed ? state.subsError : isTopLive ? state.browseError : activeShelfError;

  // In-place reconciliation preserves loaded thumbnails, scroll position, focused controls,
  // and keeps CLS at 0.00 by updating matching slots in place and replacing changed slots
  // without moving existing DOM nodes across grid coordinates.
  if (reconcile && streams.length > 0 && !activeViewError) {
    const existingRoot = el.mainContent.querySelector(".browse-view-root");
    const existingGrid = existingRoot?.querySelector(".stream-grid");
    if (existingRoot && existingGrid && existingRoot.dataset.shelf === state.activeShelfId) {
      if (state.openMenuVideoId || isCustomSelectOpenIn(el.mainContent)) {
        state.pendingBrowseReconcile = true;
        return;
      }
      state.pendingBrowseReconcile = false;

      const pillBar = existingRoot.querySelector(".pill-bar");
      if (pillBar && pillBar.dataset.shelfSig !== shelfSig) {
        setHtml(pillBar, pillsHtml);
        pillBar.dataset.shelfSig = shelfSig;
      }

      const countEl = existingRoot.querySelector("#browseCountLabel");
      if (countEl) {
        setHtml(countEl, renderCountLabelHtml("browse.countOne", "browse.countOther", streams.length));
      }

      const hideLabelEl = existingRoot.querySelector("#hide247Label");
      if (hideLabelEl) {
        hideLabelEl.textContent =
          hidden247Count > 0
            ? t("controls.hide247Count", { count: formatExactNumber(hidden247Count) })
            : t("controls.hide247");
      }

      const detectedGl = getDetectedGl();
      const autoLabel = getRegionLabel("AUTO", "My Region", { detectedGl });
      updateCustomSelectOptionLabel("regionSelect", "AUTO", autoLabel);
      updateCustomSelectOptionLabel("settingsRegionSelect", "AUTO", autoLabel);

      const currentNodes = Array.from(existingGrid.children);
      for (let i = 0; i < visibleStreams.length; i++) {
        const s = visibleStreams[i];
        const existingAtSlot = currentNodes[i];
        if (existingAtSlot && existingAtSlot.dataset?.vid === s.videoId) {
          patchStreamCardElement(existingAtSlot, s);
        } else {
          const freshCard = createStreamCardElement(s, i, gridMetrics);
          if (existingAtSlot) {
            existingGrid.replaceChild(freshCard, existingAtSlot);
          } else {
            existingGrid.appendChild(freshCard);
          }
        }
      }

      for (let i = currentNodes.length - 1; i >= visibleStreams.length; i--) {
        currentNodes[i].remove();
      }

      let sentinel = existingRoot.querySelector("#streamRevealSentinel");
      if (streams.length > visibleStreams.length) {
        if (!sentinel) {
          sentinel = document.createElement("div");
          sentinel.id = "streamRevealSentinel";
          sentinel.className = "scroll-sentinel";
          sentinel.setAttribute("aria-hidden", "true");
          existingGrid.after(sentinel);
        }
      } else if (sentinel) {
        sentinel.remove();
      }

      const loadMoreSlot = existingRoot.querySelector("#browseLoadMoreSlot");
      if (loadMoreSlot) {
        setHtml(loadMoreSlot, loadMoreInnerHtml);
      }

      setupStreamRevealObserver(streams);
      return;
    }
  }

  state.pendingBrowseReconcile = false;
  let bodyHtml = "";
  const isInitialLoading = isSubscribed
    ? state.sidebarLoading && streams.length === 0
    : (state.browseLoading || shelfExpanding) && streams.length === 0;
  if (isInitialLoading) {
    bodyHtml = renderSkeletonGrid(12, "stream");
  } else if (isSubscribed && state.subsError && streams.length === 0) {
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("browse.errorSubsTitle"))}</h3>
        <p>${escapeHtml(renderStateErrorText(state.subsError))}</p>
        <button type="button" class="btn btn-primary" data-action="retry-subscribed">${escapeHtml(t("common.retry"))}</button>
      </div>`;
  } else if (isSubscribed && state.ytSubsLoggedIn === false) {
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("sidebar.signIn"))}</h3>
        <div class="empty-actions">
          <a class="btn btn-primary" href="https://www.youtube.com" target="_blank" rel="noopener noreferrer">${escapeHtml(t("common.openYoutube"))}</a>
        </div>
      </div>`;
  } else if (!isSubscribed && activeViewError && streams.length === 0) {
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("browse.errorLiveTitle"))}</h3>
        <p>${escapeHtml(renderStateErrorText(activeViewError))}</p>
        <button type="button" class="btn btn-primary" data-action="${isTopLive ? "retry-browse" : "retry-shelf"}">${escapeHtml(t("common.retry"))}</button>
      </div>`;
  } else if (streams.length === 0) {
    const canReset = isSubscribed
      ? hidden247Count > 0
      : (view.language && view.language !== "all") ||
        (rawStreams.length > 0 && hasActiveStreamFilters({ includeMix: isTopLive }));
    const emptyTitle =
      isSubscribed && rawStreams.length === 0 ? t("browse.emptySubscribed") : t("browse.emptyStreams");
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(emptyTitle)}</h3>
        ${
          canReset
            ? `<div class="empty-actions">
                 <button type="button" class="btn btn-ghost" data-action="reset-filters">${escapeHtml(t("common.resetFilters"))}</button>
               </div>`
            : ""
        }
      </div>`;
  } else {
    const sentinelHtml =
      streams.length > visibleStreams.length
        ? `<div id="streamRevealSentinel" class="scroll-sentinel" aria-hidden="true"></div>`
        : "";
    bodyHtml = `<div class="stream-grid">${visibleStreams.map((s, idx) => renderStreamCard(s, { index: idx, eagerCount: gridMetrics.eagerCount, highPriorityCount: gridMetrics.highPriorityCount })).join("")}</div>${sentinelHtml}`;
  }

  setHtml(
    el.mainContent,
    `
    <div class="browse-view-root" data-shelf="${escapeHtml(state.activeShelfId)}">
      <div class="page-header">
        <h1 class="page-title">${escapeHtml(t("browse.title"))}</h1>
      </div>

      <div class="pill-bar" data-shelf-sig="${escapeHtml(shelfSig)}">${pillsHtml}</div>

      <div class="controls-bar">
        <div class="controls-left">
          <span id="browseCountLabel" class="count-label">${renderCountLabelHtml("browse.countOne", "browse.countOther", streams.length)}</span>
          ${renderHide247Toggle(hidden247Count)}
          ${isTopLive ? renderTopLiveMixSelect() : ""}
        </div>
        <div class="controls-right">
          ${isSubscribed ? "" : renderRegionSelect()}
          ${isSubscribed ? "" : renderLanguageSelect()}
          ${renderSortSelect(activeSortBy)}
        </div>
      </div>

      ${bodyHtml}
      <div id="browseLoadMoreSlot">${loadMoreInnerHtml}</div>
    </div>
  `
  );

  if (streams.length > 0) {
    setupStreamRevealObserver(streams);
  } else {
    disconnectStreamRevealObserver();
  }
}

function renderBrowseGamesView({ filterOnly = false } = {}) {
  const view = getCurrentViewState();
  const filterText = (state.gamesFilter || "").trim().normalize("NFKC").toLowerCase();
  let list = state.games.filter(
    (g) => !filterText || String(g.title || "").normalize("NFKC").toLowerCase().includes(filterText)
  );

  if (view.gameSortBy === "alpha") {
    list = [...list].sort((a, b) => a.title.localeCompare(b.title, getLocale()));
  } else {
    list = [...list].sort((a, b) => (b.viewers ?? -1) - (a.viewers ?? -1));
  }

  let bodyHtml = "";
  if (state.gamesLoading && state.games.length === 0) {
    bodyHtml = renderSkeletonGrid(18, "game");
  } else if (state.gamesError) {
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("games.errorTitle"))}</h3>
        <p>${escapeHtml(renderStateErrorText(state.gamesError))}</p>
        <button type="button" class="btn btn-primary" data-action="retry-games">${escapeHtml(t("common.retry"))}</button>
      </div>`;
  } else if (list.length === 0) {
    bodyHtml = filterText
      ? `
      <div class="empty-state">
        <h3>${escapeHtml(t("games.emptyMatch", { query: state.gamesFilter }))}</h3>
        <button type="button" class="btn btn-primary" data-action="search-game-fallback">${escapeHtml(t("games.searchFallback", { query: state.gamesFilter }))}</button>
      </div>`
      : `
      <div class="empty-state">
        <h3>${escapeHtml(t("games.emptyNone"))}</h3>
      </div>`;
  } else {
    bodyHtml = `
      <div class="games-grid">
        ${list
          .map((g, idx) => {
            const loadingAttr = idx < EAGER_GAME_CARD_COUNT ? "eager" : "lazy";
            const priorityAttr =
              idx < HIGH_PRIORITY_GAME_COUNT
                ? ' fetchpriority="high"'
                : idx < EAGER_GAME_CARD_COUNT
                  ? ""
                  : ' fetchpriority="low"';
            const artVariants = g.boxArtSmall
              ? { boxArt: g.boxArt, boxArtSmall: g.boxArtSmall }
              : buildGameBoxArtVariants(g.boxArt);
            const artSrc = artVariants.boxArtSmall || artVariants.boxArt;
            const artSrcset = artVariants.boxArtSmall
              ? ` srcset="${escapeHtml(artVariants.boxArtSmall)} 240w, ${escapeHtml(artVariants.boxArt)} 360w" sizes="(max-width: 640px) 50vw, 190px"`
              : "";
            return `
            <button type="button" class="game-card" data-action="open-game" data-game-id="${escapeHtml(g.browseId)}">
              <div class="game-art-wrap">
                ${
                  artSrc
                    ? `<img class="game-art-img" src="${escapeHtml(artSrc)}"${artSrcset} width="180" height="240" alt="${escapeHtml(g.title)}" loading="${loadingAttr}" decoding="async"${priorityAttr} referrerpolicy="no-referrer" />`
                    : `<div class="avatar-fallback" style="width:100%;height:100%;border-radius:0;font-size:22px;">${escapeHtml(getInitials(g.title))}</div>`
                }
              </div>
              <div class="game-title" title="${escapeHtml(g.title)}">${escapeHtml(g.title)}</div>
              <div class="game-viewers">${escapeHtml(formatViewersOrFallback(g.viewers, g.viewersText, "common.liveLabel"))}</div>
            </button>`;
          })
          .join("")}
      </div>`;
  }

  const loadMoreHtml =
    state.gamesContinuation && !filterText
      ? `<div class="load-more-wrap">
           <button type="button" class="btn btn-ghost" data-action="load-more-games" ${state.loadingMore ? "disabled" : ""}>
             ${escapeHtml(state.loadingMore ? t("games.loadingMore") : t("games.loadMore"))}
           </button>
         </div>`
      : "";

  const countHtml = renderCountLabelHtml("games.countOne", "games.countOther", list.length);
  if (filterOnly) {
    const countEl = el.mainContent.querySelector("#gamesCountLabel");
    const resultsEl = el.mainContent.querySelector("#gamesResultsSlot");
    if (countEl && resultsEl) {
      setHtml(countEl, countHtml);
      setHtml(resultsEl, `${bodyHtml}${loadMoreHtml}`);
      return;
    }
  }

  const wasFilterFocused = document.activeElement?.id === "gamesFilterInput";

  setHtml(
    el.mainContent,
    `
    <div class="page-header">
      <h1 class="page-title">${escapeHtml(t("games.title"))}</h1>
    </div>

    <div class="controls-bar">
      <div class="controls-left">
        <input
          id="gamesFilterInput"
          type="text"
          class="filter-input"
          placeholder="${escapeHtml(t("games.filterPlaceholder"))}"
          value="${escapeHtml(state.gamesFilter)}"
        />
        <span id="gamesCountLabel" class="count-label">${countHtml}</span>
      </div>
      <div class="controls-right">
        ${renderRegionSelect()}
        ${renderLanguageSelect()}
        <label class="control-group">
          <span>${escapeHtml(t("controls.sortBy"))}</span>
          ${renderCustomSelect({
            id: "gameSortSelect",
            value: view.gameSortBy === "alpha" ? "alpha" : "viewers_desc",
            options: [
              { value: "viewers_desc", label: t("sort.viewersDesc") },
              { value: "alpha", label: t("sort.nameAsc") }
            ]
          })}
        </label>
      </div>
    </div>

    <div id="gamesResultsSlot">${bodyHtml}${loadMoreHtml}</div>
  `
  );

  const filterEl = document.getElementById("gamesFilterInput");
  if (wasFilterFocused && filterEl && !state.settingsOpen) {
    filterEl.focus();
    filterEl.setSelectionRange(filterEl.value.length, filterEl.value.length);
  }
}

function reconcileSimpleStreamView({
  rootSelector,
  expectedKey,
  streams,
  visibleStreams,
  gridMetrics,
  countOneKey,
  countOtherKey,
  hidden247Count,
  loadMoreInnerHtml
}) {
  const existingRoot = el.mainContent.querySelector(rootSelector);
  const existingGrid = existingRoot?.querySelector(".stream-grid");
  if (!existingRoot || !existingGrid || existingRoot.dataset.viewKey !== expectedKey) {
    return false;
  }
  if (state.openMenuVideoId || isCustomSelectOpenIn(el.mainContent)) {
    return true;
  }

  const countEl = existingRoot.querySelector("[data-role='view-count']");
  if (countEl) {
    setHtml(countEl, renderCountLabelHtml(countOneKey, countOtherKey, streams.length));
  }
  const hideLabelEl = existingRoot.querySelector("#hide247Label");
  if (hideLabelEl) {
    hideLabelEl.textContent =
      hidden247Count > 0
        ? t("controls.hide247Count", { count: formatExactNumber(hidden247Count) })
        : t("controls.hide247");
  }

  const currentNodes = Array.from(existingGrid.children);
  for (let i = 0; i < visibleStreams.length; i++) {
    const s = visibleStreams[i];
    const existingAtSlot = currentNodes[i];
    if (existingAtSlot && existingAtSlot.dataset?.vid === s.videoId) {
      patchStreamCardElement(existingAtSlot, s);
    } else {
      const freshCard = createStreamCardElement(s, i, gridMetrics);
      if (existingAtSlot) {
        existingGrid.replaceChild(freshCard, existingAtSlot);
      } else {
        existingGrid.appendChild(freshCard);
      }
    }
  }
  for (let i = currentNodes.length - 1; i >= visibleStreams.length; i--) {
    currentNodes[i].remove();
  }

  let sentinel = existingRoot.querySelector("#streamRevealSentinel");
  if (streams.length > visibleStreams.length) {
    if (!sentinel) {
      sentinel = document.createElement("div");
      sentinel.id = "streamRevealSentinel";
      sentinel.className = "scroll-sentinel";
      sentinel.setAttribute("aria-hidden", "true");
      existingGrid.after(sentinel);
    }
  } else if (sentinel) {
    sentinel.remove();
  }

  const loadMoreSlot = existingRoot.querySelector("[data-role='load-more-slot']");
  if (loadMoreSlot) {
    setHtml(loadMoreSlot, loadMoreInnerHtml);
  }
  setupStreamRevealObserver(streams);
  return true;
}

function renderGameDetailView({ reconcile = false } = {}) {
  const view = getCurrentViewState();
  const game = state.selectedGame;
  if (!game) {
    state.activeTab = "games";
    renderBrowseGamesView();
    return;
  }

  const { streams, hidden247Count } = sortAndFilterStreams(state.gameStreams, {
    applyHide247: true,
    applyLanguage: true
  });
  const gridMetrics = getViewportGridMetrics();
  if (state.streamRenderLimit < gridMetrics.initialLimit) {
    state.streamRenderLimit = gridMetrics.initialLimit;
  }
  const visibleStreams = streams.slice(0, state.streamRenderLimit);
  const busyLoadingMore = state.loadingMore || state.gameEnriching;
  const loadMoreHtml = state.gameHasMore
    ? `<div class="load-more-wrap">
         <button type="button" class="btn btn-ghost" data-action="load-more-game" ${busyLoadingMore ? "disabled" : ""}>
           ${escapeHtml(busyLoadingMore ? t("browse.loadingMore") : t("browse.loadMoreStreams"))}
         </button>
       </div>`
    : "";

  if (reconcile && streams.length > 0 && !state.gameError) {
    const handled = reconcileSimpleStreamView({
      rootSelector: ".game-detail-view-root",
      expectedKey: String(game.browseId || ""),
      streams,
      visibleStreams,
      gridMetrics,
      countOneKey: "browse.countOne",
      countOtherKey: "browse.countOther",
      hidden247Count,
      loadMoreInnerHtml: loadMoreHtml
    });
    if (handled) return;
  }

  const gameDisplayTitle = game.isFallbackTitle ? t("common.game") : game.title || t("common.game");
  const bannerArt = game.boxArtSmall || buildGameBoxArtVariants(game.boxArt).boxArtSmall || game.boxArt;
  let bodyHtml = "";
  if (state.gameLoading && streams.length === 0) {
    bodyHtml = renderSkeletonGrid(12, "stream");
  } else if (state.gameError) {
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("gameDetail.errorTitle", { game: gameDisplayTitle }))}</h3>
        <p>${escapeHtml(renderStateErrorText(state.gameError))}</p>
        <button type="button" class="btn btn-primary" data-action="retry-game-detail">${escapeHtml(t("common.retry"))}</button>
      </div>`;
  } else if (streams.length === 0) {
    const canReset =
      (view.language && view.language !== "all") ||
      (state.gameStreams.length > 0 && hasActiveStreamFilters());
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("browse.emptyStreams"))}</h3>
        <div class="empty-actions">
          ${canReset ? `<button type="button" class="btn btn-ghost" data-action="reset-filters">${escapeHtml(t("common.resetFilters"))}</button>` : ""}
          ${!game.isFallbackTitle ? `<button type="button" class="btn btn-primary" data-action="search-game-title">${escapeHtml(t("gameDetail.searchTitle", { game: gameDisplayTitle }))}</button>` : ""}
        </div>
      </div>`;
  } else {
    const sentinelHtml =
      streams.length > visibleStreams.length
        ? `<div id="streamRevealSentinel" class="scroll-sentinel" aria-hidden="true"></div>`
        : "";
    bodyHtml = `<div class="stream-grid">${visibleStreams.map((s, idx) => renderStreamCard(s, { index: idx, eagerCount: gridMetrics.eagerCount, highPriorityCount: gridMetrics.highPriorityCount })).join("")}</div>${sentinelHtml}`;
  }

  setHtml(
    el.mainContent,
    `
    <div class="game-detail-view-root" data-view-key="${escapeHtml(game.browseId || "")}">
      <button type="button" class="back-btn" data-action="back-to-games">&larr; ${escapeHtml(t("gameDetail.back"))}</button>

      <div class="game-banner">
        ${bannerArt ? `<img class="game-banner-art" src="${escapeHtml(bannerArt)}" width="72" height="96" alt="${escapeHtml(gameDisplayTitle)}" decoding="async" referrerpolicy="no-referrer" />` : ""}
        <div>
          <h1 class="page-title">${escapeHtml(gameDisplayTitle)}</h1>
          <p class="game-banner-meta">${escapeHtml(formatViewersOrFallback(game.viewers, game.viewersText, "common.liveLabel"))}</p>
        </div>
      </div>

      <div class="controls-bar">
        <div class="controls-left">
          <span class="count-label" data-role="view-count">${renderCountLabelHtml("browse.countOne", "browse.countOther", streams.length)}</span>
          ${renderHide247Toggle(hidden247Count)}
        </div>
        <div class="controls-right">
          ${renderRegionSelect()}
          ${renderLanguageSelect()}
          ${renderSortSelect(view.sortBy)}
        </div>
      </div>

      ${bodyHtml}
      <div data-role="load-more-slot">${loadMoreHtml}</div>
    </div>
  `
  );
  if (streams.length > 0) setupStreamRevealObserver(streams);
  else disconnectStreamRevealObserver();
}

function renderSearchView({ reconcile = false } = {}) {
  const view = getCurrentViewState();
  const { streams, hidden247Count } = sortAndFilterStreams(state.searchStreams, {
    applyHide247: true,
    applyLanguage: true
  });
  const gridMetrics = getViewportGridMetrics();
  if (state.streamRenderLimit < gridMetrics.initialLimit) {
    state.streamRenderLimit = gridMetrics.initialLimit;
  }
  const visibleStreams = streams.slice(0, state.streamRenderLimit);
  const loadMoreHtml = state.searchHasMore
    ? `<div class="load-more-wrap">
         <button type="button" class="btn btn-ghost" data-action="load-more-search" ${state.loadingMore ? "disabled" : ""}>
           ${escapeHtml(state.loadingMore ? t("browse.loadingMore") : t("search.loadMore"))}
         </button>
       </div>`
    : "";

  if (reconcile && streams.length > 0 && !state.searchError) {
    const handled = reconcileSimpleStreamView({
      rootSelector: ".search-view-root",
      expectedKey: state.searchQuery,
      streams,
      visibleStreams,
      gridMetrics,
      countOneKey: "search.countOne",
      countOtherKey: "search.countOther",
      hidden247Count,
      loadMoreInnerHtml: loadMoreHtml
    });
    if (handled) return;
  }

  let bodyHtml = "";
  if (state.searchLoading && streams.length === 0) {
    bodyHtml = renderSkeletonGrid(12, "stream");
  } else if (state.searchError) {
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("search.errorTitle"))}</h3>
        <p>${escapeHtml(renderStateErrorText(state.searchError))}</p>
        <button type="button" class="btn btn-primary" data-action="retry-search">${escapeHtml(t("common.retry"))}</button>
      </div>`;
  } else if (streams.length === 0) {
    const canReset =
      (view.language && view.language !== "all") ||
      (state.searchStreams.length > 0 && hasActiveStreamFilters());
    bodyHtml = `
      <div class="empty-state">
        <h3>${escapeHtml(t("search.emptyTitle", { query: state.searchQuery }))}</h3>
        ${
          canReset
            ? `<div class="empty-actions">
                 <button type="button" class="btn btn-ghost" data-action="reset-filters">${escapeHtml(t("common.resetFilters"))}</button>
               </div>`
            : ""
        }
      </div>`;
  } else {
    const sentinelHtml =
      streams.length > visibleStreams.length
        ? `<div id="streamRevealSentinel" class="scroll-sentinel" aria-hidden="true"></div>`
        : "";
    bodyHtml = `<div class="stream-grid">${visibleStreams.map((s, idx) => renderStreamCard(s, { index: idx, eagerCount: gridMetrics.eagerCount, highPriorityCount: gridMetrics.highPriorityCount })).join("")}</div>${sentinelHtml}`;
  }

  setHtml(
    el.mainContent,
    `
    <div class="search-view-root" data-view-key="${escapeHtml(state.searchQuery)}">
      <div class="page-header">
        <h1 class="page-title">${escapeHtml(t("search.title", { query: state.searchQuery }))}</h1>
        <button type="button" class="btn btn-ghost" data-action="goto-tab" data-tab="browse">${escapeHtml(t("search.backToBrowse"))}</button>
      </div>

      <div class="controls-bar">
        <div class="controls-left">
          <span class="count-label" data-role="view-count">${renderCountLabelHtml("search.countOne", "search.countOther", streams.length)}</span>
          ${renderHide247Toggle(hidden247Count)}
        </div>
        <div class="controls-right">
          ${renderRegionSelect()}
          ${renderLanguageSelect()}
          ${renderSortSelect(view.sortBy, { includeRelevance: true })}
        </div>
      </div>

      ${bodyHtml}
      <div data-role="load-more-slot">${loadMoreHtml}</div>
    </div>
  `
  );
  if (streams.length > 0) setupStreamRevealObserver(streams);
  else disconnectStreamRevealObserver();
}

// ---------------------------------------------------------------------------
// Card Context Menu
// ---------------------------------------------------------------------------

function closeCardMenu({ restoreFocus = false } = {}) {
  const prevTrigger = state.openMenuTrigger;
  if (prevTrigger) {
    prevTrigger.setAttribute("aria-expanded", "false");
    prevTrigger.closest(".stream-card")?.classList.remove("menu-open");
  }
  state.openMenuVideoId = "";
  state.openMenuTrigger = null;
  el.cardContextMenu.classList.add("hidden");
  setHtml(el.cardContextMenu, "");
  if (restoreFocus && prevTrigger && prevTrigger.isConnected) {
    prevTrigger.focus();
  }
  if (state.pendingBrowseReconcile && state.activeTab === "browse") {
    state.pendingBrowseReconcile = false;
    renderBrowseLiveView({ reconcile: true });
  }
}

function openCardMenu(videoId, triggerBtn) {
  if (state.openMenuVideoId === videoId && !el.cardContextMenu.classList.contains("hidden")) {
    closeCardMenu();
    return;
  }

  closeCardMenu();
  closeCustomSelect();
  const stream = findStreamByVideoId(videoId);
  if (!stream) return;

  const canHideChannel = Boolean(getChannelBlockKey(stream));
  const items = [];
  if (stream.channelUrl) {
    items.push(`
      <button type="button" class="context-menu-item" role="menuitem" data-menu-action="open-channel">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M11 3.75h5.25V9M16 4 9.5 10.5M14.25 11.5v3.25a1.5 1.5 0 0 1-1.5 1.5h-7.5a1.5 1.5 0 0 1-1.5-1.5v-7.5a1.5 1.5 0 0 1 1.5-1.5H8.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>${escapeHtml(t("menu.openChannel"))}</span>
      </button>`);
  }
  items.push(`
    <button type="button" class="context-menu-item" role="menuitem" data-menu-action="copy-link">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M8.5 11.5a3.5 3.5 0 0 0 4.95 0l2.12-2.12a3.5 3.5 0 0 0-4.95-4.95L9.4 5.65M11.5 8.5a3.5 3.5 0 0 0-4.95 0L4.43 10.62a3.5 3.5 0 1 0 4.95 4.95l1.2-1.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>${escapeHtml(t("menu.copyLink"))}</span>
    </button>`);
  items.push(`
    <button type="button" class="context-menu-item context-menu-item-danger" role="menuitem" data-menu-action="hide-stream">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M3 3l14 14M8.4 8.5a2.25 2.25 0 0 0 3.1 3.1M5.7 5.8C4 7 2.85 8.65 2.25 10c1.3 2.9 4.2 5 7.75 5 1.4 0 2.7-.33 3.85-.9M9.1 5.06A8.6 8.6 0 0 1 10 5c3.55 0 6.45 2.1 7.75 5-.46 1.03-1.15 1.98-2.02 2.78" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>${escapeHtml(t("menu.hideStream"))}</span>
    </button>`);
  if (canHideChannel) {
    items.push(`
      <button type="button" class="context-menu-item context-menu-item-danger" role="menuitem" data-menu-action="hide-channel">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="6.75" stroke="currentColor" stroke-width="1.6"/>
          <path d="M5.25 5.25 14.75 14.75" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        </svg>
        <span>${escapeHtml(t("menu.hideChannel"))}</span>
      </button>`);
  }

  setHtml(el.cardContextMenu, items.join(""));
  el.cardContextMenu.classList.remove("hidden");

  state.openMenuVideoId = videoId;
  state.openMenuTrigger = triggerBtn;
  triggerBtn.setAttribute("aria-expanded", "true");
  triggerBtn.closest(".stream-card")?.classList.add("menu-open");

  const rect = triggerBtn.getBoundingClientRect();
  const menuW = el.cardContextMenu.offsetWidth;
  const menuH = el.cardContextMenu.offsetHeight;
  const pad = 8;

  let left = rect.right - menuW;
  if (left < pad) left = pad;
  if (left + menuW > window.innerWidth - pad) {
    left = Math.max(pad, window.innerWidth - menuW - pad);
  }

  let top = rect.bottom + 6;
  if (top + menuH > window.innerHeight - pad) {
    top = Math.max(pad, rect.top - menuH - 6);
  }

  el.cardContextMenu.style.left = `${Math.round(left)}px`;
  el.cardContextMenu.style.top = `${Math.round(top)}px`;
}

async function handleCardMenuAction(action) {
  const stream = findStreamByVideoId(state.openMenuVideoId);
  closeCardMenu();
  if (!stream) return;

  if (action === "open-channel") {
    if (stream.channelUrl) {
      window.open(stream.channelUrl, "_blank", "noopener,noreferrer");
    }
  } else if (action === "copy-link") {
    try {
      await copyTextToClipboard(stream.url);
      showToast(t("toast.linkCopied"));
    } catch {
      showToast(t("toast.linkCopyFailed"));
    }
  } else if (action === "hide-stream") {
    const nextStreams = await hideStreamRecord(stream);
    syncHiddenState(nextStreams, state.hiddenChannels);
    renderSidebar();
    renderMain();
    if (state.settingsOpen) renderSettingsDrawer();
    showToast(t("toast.streamHidden"), {
      actionLabel: t("common.undo"),
      duration: 5000,
      onAction: async () => {
        const restored = await unhideStreamRecord(stream.videoId);
        syncHiddenState(restored, state.hiddenChannels);
        renderSidebar();
        renderMain();
        if (state.settingsOpen) renderSettingsDrawer();
      }
    });
  } else if (action === "hide-channel") {
    const { channels, record } = await hideChannelRecord(stream);
    if (!record) return;
    syncHiddenState(state.hiddenStreams, channels);
    renderSidebar();
    renderMain();
    if (state.settingsOpen) renderSettingsDrawer();
    const rawChannelName = String(stream.channelName || "").trim();
    const hasRealChannelName =
      rawChannelName && !["Unknown", "Channel", "Live Channel", "Unknown Channel"].includes(rawChannelName);
    const label = hasRealChannelName
      ? t("toast.channelHiddenNamed", { channel: rawChannelName })
      : t("toast.channelHidden");
    showToast(label, {
      actionLabel: t("common.undo"),
      duration: 5000,
      onAction: async () => {
        const restored = await unhideChannelRecord(record.key);
        syncHiddenState(state.hiddenStreams, restored);
        renderSidebar();
        renderMain();
        if (state.settingsOpen) renderSettingsDrawer();
      }
    });
  }
}

// ---------------------------------------------------------------------------
// Settings Slide-Over Drawer
// ---------------------------------------------------------------------------

const MAX_QUALITY_STEPS = [
  { code: "tiny", label: "144p", tick: "144p", badge: "" },
  { code: "small", label: "240p", tick: "240p", badge: "" },
  { code: "medium", label: "360p", tick: "360p", badge: "" },
  { code: "large", label: "480p", tick: "480p", badge: "" },
  { code: "hd720", label: "720p60", tick: "720p", badge: "HD" },
  { code: "hd1080", label: "1080p60", tick: "1080p", badge: "HD" },
  { code: "hd1440", label: "1440p60", tick: "1440p", badge: "HD" },
  { code: "hd2160", label: "2160p60", tick: "4K", badge: "4K" }
];

function getMaxQualityStepIndex(code) {
  const idx = MAX_QUALITY_STEPS.findIndex((s) => s.code === code);
  return idx >= 0 ? idx : MAX_QUALITY_STEPS.length - 1;
}

function renderSettingsSwitch(prefKey, checked, ariaLabel) {
  return `
    <label class="settings-switch">
      <input
        type="checkbox"
        data-settings-pref="${escapeHtml(prefKey)}"
        aria-label="${escapeHtml(ariaLabel)}"
        ${checked ? "checked" : ""}
      />
      <span class="settings-switch-track" aria-hidden="true"></span>
    </label>`;
}

function renderSettingsBrowsingTab() {
  const prefs = state.prefs || DEFAULT_PREFS;
  const detectedGl = getDetectedGl();

  const currentTheme = normalizeTheme(prefs.theme);
  const localePref = VALID_LOCALE_PREFS.has(prefs.locale) ? prefs.locale : DEFAULT_PREFS.locale;
  const displayLocaleOptions = getDisplayLocaleOptions().map((opt) => ({
    value: opt.code,
    label: opt.label
  }));

  const regionOptions = REGION_OPTIONS.map((opt) => ({
    value: opt.code,
    label: getRegionLabel(opt.code, opt.label, { detectedGl })
  }));

  const languageOptions = LANGUAGE_OPTIONS.map((opt) => ({
    value: opt.code,
    label: getLanguageFilterLabel(opt.code, opt.label)
  }));

  const qualityLocked = Boolean(prefs.qualityLockEnabled);
  const maxQIdx = getMaxQualityStepIndex(prefs.maxQuality || DEFAULT_PREFS.maxQuality);
  const maxQStep = MAX_QUALITY_STEPS[maxQIdx];
  const maxQPct = qualityLocked ? (maxQIdx / (MAX_QUALITY_STEPS.length - 1)) * 100 : 0;
  const maxQTicksHtml = MAX_QUALITY_STEPS.map(
    (step, idx) =>
      `<button type="button" class="settings-slider-tick ${qualityLocked && idx === maxQIdx ? "active" : ""}" data-settings-action="set-max-quality" data-quality-idx="${idx}">${escapeHtml(step.tick)}</button>`
  ).join("");

  return `
    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.groupPlayback"))}</span>
      </div>
      <div class="settings-card">
        <div class="settings-slider-block ${qualityLocked ? "" : "is-disabled"}" id="settingsMaxQualityBlock">
          <div class="settings-slider-head">
            <label class="settings-label" for="settingsMaxQualitySlider">${escapeHtml(t("settings.maxQuality"))}</label>
            <div class="settings-slider-controls">
              <span class="settings-slider-value ${qualityLocked ? "" : "hidden"}" id="settingsMaxQualityValue">
                <span>${escapeHtml(maxQStep.label)}</span>
                ${maxQStep.badge ? `<span class="settings-quality-badge">${escapeHtml(maxQStep.badge)}</span>` : ""}
              </span>
              <button
                type="button"
                id="settingsDisableQualityBtn"
                class="settings-disable-btn ${qualityLocked ? "" : "active"}"
                data-settings-action="toggle-quality-lock"
                aria-pressed="${qualityLocked ? "false" : "true"}"
              >${escapeHtml(t("settings.disabled"))}</button>
            </div>
          </div>
          <input
            id="settingsMaxQualitySlider"
            class="settings-range"
            type="range"
            min="0"
            max="${MAX_QUALITY_STEPS.length - 1}"
            step="1"
            value="${maxQIdx}"
            data-settings-pref="maxQuality"
            aria-label="${escapeHtml(t("settings.maxQuality"))}"
            aria-valuetext="${escapeHtml(qualityLocked ? maxQStep.label : t("settings.disabled"))}"
            style="--range-pct: ${maxQPct}%"
          />
          <div class="settings-slider-ticks">
            ${maxQTicksHtml}
          </div>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.groupInterface"))}</span>
      </div>
      <div class="settings-card">
        <div class="settings-row">
          <span class="settings-label" id="settingsThemeLabel">${escapeHtml(t("settings.theme"))}</span>
          <div class="settings-segmented" role="radiogroup" aria-labelledby="settingsThemeLabel">
            <button
              type="button"
              class="settings-segmented-btn ${currentTheme === "dark" ? "active" : ""}"
              role="radio"
              aria-checked="${currentTheme === "dark" ? "true" : "false"}"
              data-settings-action="set-theme"
              data-theme="dark"
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M16.2 12.6A6.5 6.5 0 0 1 7.4 3.8a6.75 6.75 0 1 0 8.8 8.8Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>${escapeHtml(t("settings.themeDark"))}</span>
            </button>
            <button
              type="button"
              class="settings-segmented-btn ${currentTheme === "light" ? "active" : ""}"
              role="radio"
              aria-checked="${currentTheme === "light" ? "true" : "false"}"
              data-settings-action="set-theme"
              data-theme="light"
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="3.2" stroke="currentColor" stroke-width="1.6"/>
                <path d="M10 2.75v1.5M10 15.75v1.5M2.75 10h1.5M15.75 10h1.5M4.87 4.87l1.06 1.06M14.07 14.07l1.06 1.06M15.13 4.87l-1.06 1.06M5.93 14.07l-1.06 1.06" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
              </svg>
              <span>${escapeHtml(t("settings.themeLight"))}</span>
            </button>
          </div>
        </div>
        <div class="settings-row">
          <label class="settings-label" for="settingsLocaleSelect">${escapeHtml(t("settings.displayLanguage"))}</label>
          ${renderCustomSelect({
            id: "settingsLocaleSelect",
            value: localePref,
            className: "settings-select",
            attrs: { "data-settings-pref": "locale" },
            options: displayLocaleOptions
          })}
        </div>
        <div class="settings-row">
          <span class="settings-label">${escapeHtml(t("settings.showScrollbar"))}</span>
          ${renderSettingsSwitch("showScrollbar", Boolean(prefs.showScrollbar), t("settings.showScrollbar"))}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.groupDiscovery"))}</span>
      </div>
      <div class="settings-card">
        <div class="settings-row">
          <label class="settings-label" for="settingsRegionSelect">${escapeHtml(t("controls.region"))}</label>
          ${renderCustomSelect({
            id: "settingsRegionSelect",
            value: prefs.region || DEFAULT_PREFS.region,
            className: "settings-select",
            attrs: { "data-settings-pref": "region" },
            options: regionOptions
          })}
        </div>
        <div class="settings-row">
          <label class="settings-label" for="settingsLanguageSelect">${escapeHtml(t("settings.streamLanguage"))}</label>
          ${renderCustomSelect({
            id: "settingsLanguageSelect",
            value: prefs.language || DEFAULT_PREFS.language,
            className: "settings-select",
            attrs: { "data-settings-pref": "language" },
            options: languageOptions
          })}
        </div>
        <div class="settings-row">
          <label class="settings-label" for="settingsTopLiveMixSelect">${escapeHtml(t("settings.topLiveMix"))}</label>
          ${renderCustomSelect({
            id: "settingsTopLiveMixSelect",
            value: prefs.topLiveMix || DEFAULT_PREFS.topLiveMix,
            className: "settings-select",
            attrs: { "data-settings-pref": "topLiveMix" },
            options: [
              { value: "all", label: t("mix.all") },
              { value: "non_gaming", label: t("mix.nonGaming") },
              { value: "gaming", label: t("mix.gaming") }
            ]
          })}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.groupSorting"))}</span>
      </div>
      <div class="settings-card">
        <div class="settings-row">
          <label class="settings-label" for="settingsSortSelect">${escapeHtml(t("settings.streamSort"))}</label>
          ${renderCustomSelect({
            id: "settingsSortSelect",
            value: prefs.sortBy || DEFAULT_PREFS.sortBy,
            className: "settings-select",
            attrs: { "data-settings-pref": "sortBy" },
            options: [
              { value: "youtube_order", label: t("sort.youtubeOrder") },
              { value: "viewers_desc", label: t("sort.viewersDesc") },
              { value: "viewers_asc", label: t("sort.viewersAsc") }
            ]
          })}
        </div>
        <div class="settings-row">
          <label class="settings-label" for="settingsGameSortSelect">${escapeHtml(t("settings.gamesSort"))}</label>
          ${renderCustomSelect({
            id: "settingsGameSortSelect",
            value: prefs.gameSortBy === "alpha" ? "alpha" : "viewers_desc",
            className: "settings-select",
            attrs: { "data-settings-pref": "gameSortBy" },
            options: [
              { value: "viewers_desc", label: t("sort.viewersDesc") },
              { value: "alpha", label: t("sort.nameAsc") }
            ]
          })}
        </div>
        <div class="settings-row">
          <span class="settings-label">${escapeHtml(t("controls.hide247"))}</span>
          ${renderSettingsSwitch("hide247", Boolean(prefs.hide247), t("controls.hide247"))}
        </div>
      </div>
    </div>`;
}

function renderSettingsHiddenTab() {
  const channels = state.hiddenChannels;
  const streams = state.hiddenStreams;

  const channelsHtml =
    channels.length === 0
      ? `<div class="settings-hidden-empty">${escapeHtml(t("settings.noHiddenChannels"))}</div>`
      : `<div class="settings-hidden-list">
          ${channels
            .map((ch) => {
              const rawChName = String(ch.channelName || "").trim();
              const isFallbackCh =
                !rawChName || ["Unknown", "Channel", "Live Channel", "Unknown Channel"].includes(rawChName);
              const name =
                (!isFallbackCh ? rawChName : "") ||
                ch.handle ||
                (rawChName ? localizeStreamFallbackChannel(rawChName) : ch.key);
              const sub = ch.handle || ch.channelUrl || "";
              const avatarHtml = ch.avatar
                ? `<img class="settings-hidden-avatar" src="${escapeHtml(ch.avatar)}" alt="${escapeHtml(name)}" loading="lazy" referrerpolicy="no-referrer" />`
                : `<div class="settings-hidden-avatar">${escapeHtml(getInitials(name))}</div>`;
              return `
                <div class="settings-hidden-row">
                  <div class="settings-hidden-main">
                    ${avatarHtml}
                    <div class="settings-hidden-text">
                      <span class="settings-hidden-name" title="${escapeHtml(name)}">${escapeHtml(name)}</span>
                      ${sub ? `<span class="settings-hidden-sub" title="${escapeHtml(sub)}">${escapeHtml(sub)}</span>` : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    class="settings-btn-sm"
                    data-settings-action="unhide-channel"
                    data-key="${escapeHtml(ch.key)}"
                  >${escapeHtml(t("common.unhide"))}</button>
                </div>`;
            })
            .join("")}
        </div>`;

  const streamsHtml =
    streams.length === 0
      ? `<div class="settings-hidden-empty">${escapeHtml(t("settings.noHiddenStreams"))}</div>`
      : `<div class="settings-hidden-list">
          ${streams
            .map((s) => {
              const title = s.title ? localizeStreamFallbackTitle(s.title) : s.videoId;
              const channel = s.channelName ? localizeStreamFallbackChannel(s.channelName) : "";
              const thumbHtml = s.thumbnail
                ? `<img class="settings-hidden-thumb" src="${escapeHtml(s.thumbnail)}" alt="${escapeHtml(title)}" loading="lazy" referrerpolicy="no-referrer" />`
                : `<div class="settings-hidden-thumb"></div>`;
              return `
                <div class="settings-hidden-row">
                  <div class="settings-hidden-main">
                    ${thumbHtml}
                    <div class="settings-hidden-text">
                      <span class="settings-hidden-name" title="${escapeHtml(title)}">${escapeHtml(title)}</span>
                      ${channel ? `<span class="settings-hidden-sub" title="${escapeHtml(channel)}">${escapeHtml(channel)}</span>` : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    class="settings-btn-sm"
                    data-settings-action="unhide-stream"
                    data-vid="${escapeHtml(s.videoId)}"
                  >${escapeHtml(t("common.unhide"))}</button>
                </div>`;
            })
            .join("")}
        </div>`;

  return `
    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.hiddenChannelsHeader", { count: formatExactNumber(channels.length) }))}</span>
        ${
          channels.length > 0
            ? `<button type="button" class="settings-clear-btn" data-settings-action="clear-hidden-channels">${escapeHtml(t("common.clearAll"))}</button>`
            : ""
        }
      </div>
      <div class="settings-card">
        ${channelsHtml}
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.hiddenStreamsHeader", { count: formatExactNumber(streams.length) }))}</span>
        ${
          streams.length > 0
            ? `<button type="button" class="settings-clear-btn" data-settings-action="clear-hidden-streams">${escapeHtml(t("common.clearAll"))}</button>`
            : ""
        }
      </div>
      <div class="settings-card">
        ${streamsHtml}
      </div>
    </div>`;
}

function renderSettingsExtensionTab() {
  const prefs = state.prefs || DEFAULT_PREFS;
  const totalHidden = state.hiddenChannels.length + state.hiddenStreams.length;

  return `
    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.groupYoutube"))}</span>
      </div>
      <div class="settings-card">
        <div class="settings-row">
          <span class="settings-label">${escapeHtml(t("settings.youtubeSidebarBtn"))}</span>
          ${renderSettingsSwitch(
            "showYoutubeSidebarButton",
            prefs.showYoutubeSidebarButton !== false,
            t("settings.youtubeSidebarBtn")
          )}
        </div>
        <div class="settings-row">
          <span class="settings-label">${escapeHtml(t("settings.redirectYoutubeLive"))}</span>
          ${renderSettingsSwitch(
            "redirectYoutubeLive",
            Boolean(prefs.redirectYoutubeLive),
            t("settings.redirectYoutubeLive")
          )}
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-header">
        <span class="settings-group-label">${escapeHtml(t("settings.groupData"))}</span>
      </div>
      <div class="settings-card">
        <div class="settings-row">
          <span class="settings-label">${escapeHtml(t("settings.streamCache"))}</span>
          <button type="button" class="settings-btn-sm" data-settings-action="clear-cache">${escapeHtml(t("common.clear"))}</button>
        </div>
        <div class="settings-row">
          <span class="settings-label">${escapeHtml(t("settings.hiddenItems", { count: formatExactNumber(totalHidden) }))}</span>
          <button
            type="button"
            class="settings-btn-sm settings-btn-danger"
            data-settings-action="clear-all-hidden"
            ${totalHidden === 0 ? "disabled" : ""}
          >${escapeHtml(t("common.clearAll"))}</button>
        </div>
      </div>
    </div>`;
}

function renderSettingsDrawer() {
  if (!state.settingsOpen) return;
  if (isCustomSelectOpenIn(el.settingsDrawer)) {
    closeCustomSelect({ silent: true });
  }

  const totalHidden = state.hiddenChannels.length + state.hiddenStreams.length;
  const activeTab = state.settingsTab;
  let bodyHtml = "";
  if (activeTab === "hidden") bodyHtml = renderSettingsHiddenTab();
  else if (activeTab === "extension") bodyHtml = renderSettingsExtensionTab();
  else bodyHtml = renderSettingsBrowsingTab();

  setHtml(
    el.settingsDrawer,
    `
    <div class="settings-header">
      <h2 id="settingsDrawerTitle" class="settings-title">${escapeHtml(t("settings.title"))}</h2>
      <button type="button" class="icon-btn" data-settings-action="close" title="${escapeHtml(t("common.close"))}" aria-label="${escapeHtml(t("common.close"))}">
        <svg viewBox="0 0 20 20" fill="none" width="18" height="18" aria-hidden="true">
          <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <div class="settings-tabs" role="tablist" aria-label="${escapeHtml(t("settings.sectionsLabel"))}">
      <button
        type="button"
        class="settings-tab ${activeTab === "browsing" ? "active" : ""}"
        role="tab"
        aria-selected="${activeTab === "browsing" ? "true" : "false"}"
        data-settings-tab="browsing"
      >${escapeHtml(t("settings.tabBrowsing"))}</button>
      <button
        type="button"
        class="settings-tab ${activeTab === "hidden" ? "active" : ""}"
        role="tab"
        aria-selected="${activeTab === "hidden" ? "true" : "false"}"
        data-settings-tab="hidden"
      >
        <span>${escapeHtml(t("settings.tabHidden"))}</span>
        ${totalHidden > 0 ? `<span class="settings-tab-count">${escapeHtml(formatExactNumber(totalHidden))}</span>` : ""}
      </button>
      <button
        type="button"
        class="settings-tab ${activeTab === "extension" ? "active" : ""}"
        role="tab"
        aria-selected="${activeTab === "extension" ? "true" : "false"}"
        data-settings-tab="extension"
      >${escapeHtml(t("settings.tabExtension"))}</button>
    </div>

    <div class="settings-body" role="tabpanel">
      ${bodyHtml}
    </div>

    <div class="settings-footer">
      <button type="button" class="btn btn-ghost" data-settings-action="reset-defaults">${escapeHtml(t("settings.resetDefaults"))}</button>
      <button type="button" class="btn btn-primary" data-settings-action="close">${escapeHtml(t("common.done"))}</button>
    </div>`
  );
}

function openSettingsDrawer(tab = state.settingsTab) {
  closeCardMenu();
  closeCustomSelect();
  state.settingsOpen = true;
  state.settingsTab = tab || "browsing";
  el.settingsBtn.classList.add("active");
  el.settingsBtn.setAttribute("aria-expanded", "true");
  el.settingsBackdrop.classList.remove("hidden");
  renderSettingsDrawer();
  el.settingsDrawer.focus();
}

function closeSettingsDrawer({ restoreFocus = false } = {}) {
  if (!state.settingsOpen) return;
  closeCustomSelect();
  state.settingsOpen = false;
  el.settingsBtn.classList.remove("active");
  el.settingsBtn.setAttribute("aria-expanded", "false");
  el.settingsBackdrop.classList.add("hidden");
  setHtml(el.settingsDrawer, "");
  if (restoreFocus && el.settingsBtn.isConnected) {
    el.settingsBtn.focus();
  }
}

async function handleSettingsPrefChange(target) {
  const key = target.dataset.settingsPref;
  if (!key) return;

  if (key === "region") {
    const view = getCurrentViewState();
    const prevScope = getFetchScopeKey(view.region, view.language);
    const nextRegion = VALID_REGION_CODES.has(target.value) ? target.value : DEFAULT_PREFS.region;
    clearViewOverride("region");
    const savePromise = persistPrefsPatch({ region: nextRegion });
    syncViewState();
    syncRouteToHistory({ replace: true });
    const nextView = getCurrentViewState();
    const nextScope = getFetchScopeKey(nextView.region, nextView.language);
    if (prevScope !== nextScope) {
      await reloadActiveDiscoveryView();
    } else {
      renderMain();
    }
    await savePromise;
  } else if (key === "language") {
    const view = getCurrentViewState();
    const prevScope = getFetchScopeKey(view.region, view.language);
    const nextLanguage = VALID_LANGUAGE_CODES.has(target.value) ? target.value : DEFAULT_PREFS.language;
    clearViewOverride("language");
    const savePromise = persistPrefsPatch({ language: nextLanguage });
    syncViewState();
    syncRouteToHistory({ replace: true });
    const nextView = getCurrentViewState();
    const nextScope = getFetchScopeKey(nextView.region, nextView.language);
    if (prevScope !== nextScope) {
      await reloadActiveDiscoveryView();
    } else {
      renderMain();
    }
    await savePromise;
  } else if (key === "topLiveMix" || key === "sortBy" || key === "gameSortBy") {
    const nextVal = isValidViewValue(key, target.value) ? target.value : DEFAULT_PREFS[key];
    clearViewOverride(key);
    const savePromise = persistPrefsPatch({ [key]: nextVal });
    syncViewState();
    syncRouteToHistory({ replace: true });
    renderMain();
    await savePromise;
  } else if (key === "hide247") {
    const nextVal = Boolean(target.checked);
    clearViewOverride("hide247");
    const savePromise = persistPrefsPatch({ hide247: nextVal });
    syncViewState();
    syncRouteToHistory({ replace: true });
    renderMain();
    await savePromise;
  } else if (key === "showScrollbar") {
    const nextVal = Boolean(target.checked);
    applyScrollbarState(nextVal);
    await persistPrefsPatch({ showScrollbar: nextVal });
  } else if (key === "showYoutubeSidebarButton") {
    await persistPrefsPatch({ showYoutubeSidebarButton: target.checked });
  } else if (key === "redirectYoutubeLive") {
    await persistPrefsPatch({
      redirectYoutubeLive: target.checked,
      redirectPromptAnswered: true
    });
  } else if (key === "locale") {
    const hadFocus = document.activeElement === target;
    const nextLocale = VALID_LOCALE_PREFS.has(target.value) ? target.value : DEFAULT_PREFS.locale;
    const savePromise = persistPrefsPatch({ locale: nextLocale });
    setLocalePreference(nextLocale);
    applyStaticTranslations();
    updateDocumentTitle();
    renderSidebar();
    renderMain();
    renderSettingsDrawer();
    if (hadFocus && state.settingsOpen) {
      el.settingsDrawer.querySelector("#settingsLocaleSelect")?.focus({ preventScroll: true });
    }
    syncWatchPlayerLocale(getLocale());
    await savePromise;
  } else if (key === "maxQuality") {
    const idx = Math.max(0, Math.min(MAX_QUALITY_STEPS.length - 1, Number(target.value) || 0));
    const code = MAX_QUALITY_STEPS[idx].code;
    syncWatchPlayerMaxQuality(code, true);
    await persistPrefsPatch({ maxQuality: code, qualityLockEnabled: true });
  }
}

async function handleSettingsAction(actionEl) {
  const action = actionEl.dataset.settingsAction;
  if (action === "close") {
    closeSettingsDrawer({ restoreFocus: true });
  } else if (action === "set-theme") {
    const nextTheme = normalizeTheme(actionEl.dataset.theme);
    if (normalizeTheme(state.prefs?.theme) !== nextTheme) {
      const hadFocus = document.activeElement === actionEl;
      applyTheme(nextTheme);
      syncWatchChatTheme(nextTheme);
      const savePromise = persistPrefsPatch({ theme: nextTheme });
      renderSettingsDrawer();
      if (hadFocus) {
        el.settingsDrawer
          .querySelector(`[data-settings-action="set-theme"][data-theme="${nextTheme}"]`)
          ?.focus();
      }
      await savePromise;
    }
  } else if (action === "toggle-quality-lock") {
    const nextEnabled = !state.prefs?.qualityLockEnabled;
    const code = state.prefs?.maxQuality || DEFAULT_PREFS.maxQuality;
    const savePromise = persistPrefsPatch({ qualityLockEnabled: nextEnabled });
    syncWatchPlayerMaxQuality(code, nextEnabled);
    renderSettingsDrawer();
    await savePromise;
  } else if (action === "set-max-quality") {
    const idx = Math.max(0, Math.min(MAX_QUALITY_STEPS.length - 1, Number(actionEl.dataset.qualityIdx) || 0));
    const code = MAX_QUALITY_STEPS[idx].code;
    const savePromise = persistPrefsPatch({ maxQuality: code, qualityLockEnabled: true });
    syncWatchPlayerMaxQuality(code, true);
    renderSettingsDrawer();
    await savePromise;
  } else if (action === "reset-defaults") {
    const prevView = getCurrentViewState();
    const prevScope = getFetchScopeKey(prevView.region, prevView.language);
    clearAllViewOverrides();
    const savePromise = persistPrefsReset();
    setLocalePreference(state.prefs.locale);
    applyStaticTranslations();
    applyTheme(state.prefs.theme);
    syncWatchChatTheme(state.prefs.theme);
    applyScrollbarState(state.prefs.showScrollbar);
    syncViewState();
    syncRouteToHistory({ replace: true });
    syncWatchPlayerMaxQuality(state.prefs.maxQuality, Boolean(state.prefs.qualityLockEnabled));
    syncWatchPlayerLocale(getLocale());
    if (state.activeTab === "watch") {
      applyWatchChatState(state.prefs.watchChatCollapsed);
    }
    renderSidebar();
    renderSettingsDrawer();
    const nextView = getCurrentViewState();
    const nextScope = getFetchScopeKey(nextView.region, nextView.language);
    if (prevScope !== nextScope) {
      await reloadActiveDiscoveryView();
    } else {
      renderMain();
    }
    await savePromise;
    if (state.settingsOpen) renderSettingsDrawer();
    showToast(t("toast.defaultsRestored"));
  } else if (action === "clear-cache") {
    cacheClear();
    state.channelSubOverrides.clear();
    await Promise.allSettled([clearPersistentSnapshots(), clearBackgroundCache()]);
    showToast(t("toast.cacheCleared"));
  } else if (action === "unhide-channel") {
    const restored = await unhideChannelRecord(actionEl.dataset.key);
    syncHiddenState(state.hiddenStreams, restored);
    renderSidebar();
    renderMain();
    renderSettingsDrawer();
    showToast(t("toast.channelRestored"));
  } else if (action === "unhide-stream") {
    const restored = await unhideStreamRecord(actionEl.dataset.vid);
    syncHiddenState(restored, state.hiddenChannels);
    renderSidebar();
    renderMain();
    renderSettingsDrawer();
    showToast(t("toast.streamRestored"));
  } else if (action === "clear-hidden-channels") {
    await clearHiddenChannels();
    syncHiddenState(state.hiddenStreams, []);
    renderSidebar();
    renderMain();
    renderSettingsDrawer();
    showToast(t("toast.hiddenChannelsCleared"));
  } else if (action === "clear-hidden-streams") {
    await clearHiddenStreams();
    syncHiddenState([], state.hiddenChannels);
    renderSidebar();
    renderMain();
    renderSettingsDrawer();
    showToast(t("toast.hiddenStreamsCleared"));
  } else if (action === "clear-all-hidden") {
    await Promise.all([clearHiddenChannels(), clearHiddenStreams()]);
    syncHiddenState([], []);
    renderSidebar();
    renderMain();
    renderSettingsDrawer();
    showToast(t("toast.hiddenItemsCleared"));
  }
}

function renderVodCard(item) {
  const safeUrl = safeExternalUrl(item.url) || "https://www.youtube.com/";
  const viewsLabel = item.viewsText ? localizeViewCount(item.viewsText) : "";
  const publishedLabel = item.publishedText ? localizePublishedTime(item.publishedText) : "";
  const metaParts = [viewsLabel, publishedLabel].filter(Boolean).join(" · ");
  return `
    <article class="vod-card">
      <a class="vod-thumb-wrap" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.title)}">
        <img class="vod-thumb-img" src="${escapeHtml(item.thumbnail)}" width="320" height="180" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" fetchpriority="low" referrerpolicy="no-referrer" />
        ${item.duration ? `<span class="vod-duration">${escapeHtml(item.duration)}</span>` : ""}
      </a>
      <a class="vod-title" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</a>
      ${metaParts ? `<div class="vod-meta">${escapeHtml(metaParts)}</div>` : ""}
    </article>`;
}

const WATCH_THUMB_UP_OUTLINE_SVG = `
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
    <path d="M6.25 9.25V16.5H3.75a.75.75 0 0 1-.75-.75v-5.75a.75.75 0 0 1 .75-.75h2.5Zm0 0 2.77-5.08a1.25 1.25 0 0 1 2.33.6v2.98h3.71a1.5 1.5 0 0 1 1.48 1.74l-.93 5.5a1.75 1.75 0 0 1-1.72 1.51H6.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const WATCH_THUMB_UP_FILLED_SVG = `
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
    <path d="M3.75 8.5A1.5 1.5 0 0 0 2.25 10v5.75a1.5 1.5 0 0 0 1.5 1.5h1.75V8.5H3.75Zm3.25.56v8.19h6.89a2.5 2.5 0 0 0 2.46-2.09l.93-5.5a2.25 2.25 0 0 0-2.22-2.66h-2.96V4.77a2 2 0 0 0-3.75-.96L7 9.06Z" fill="currentColor"/>
  </svg>`;

const WATCH_THUMB_DOWN_OUTLINE_SVG = `
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
    <path d="M13.75 10.75V3.5h2.5a.75.75 0 0 1 .75.75V10a.75.75 0 0 1-.75.75h-2.5Zm0 0-2.77 5.08a1.25 1.25 0 0 1-2.33-.6v-2.98H4.94a1.5 1.5 0 0 1-1.48-1.74l.93-5.5A1.75 1.75 0 0 1 6.11 3.5h7.64" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const WATCH_THUMB_DOWN_FILLED_SVG = `
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
    <path d="M16.25 11.5a1.5 1.5 0 0 0 1.5-1.5V4.25a1.5 1.5 0 0 0-1.5-1.5H14.5v8.75h1.75ZM13 10.94V2.75H6.11a2.5 2.5 0 0 0-2.46 2.09l-.93 5.5a2.25 2.25 0 0 0 2.22 2.66h2.96v2.23a2 2 0 0 0 3.75.96L13 10.94Z" fill="currentColor"/>
  </svg>`;

const WATCH_SUB_CHECK_SVG = `
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
    <path d="M3.25 8.5 6.4 11.65 12.75 4.75" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const WATCH_GIFT_SVG = `
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true">
    <rect x="3" y="8" width="14" height="3" rx="0.75" stroke="currentColor" stroke-width="1.5"/>
    <path d="M4.5 11v5.25A1.25 1.25 0 0 0 5.75 17.5h8.5a1.25 1.25 0 0 0 1.25-1.25V11M10 8v9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 8H7.25a2 2 0 1 1 0-4C9.2 4 10 8 10 8Zm0 0h2.75a2 2 0 1 0 0-4C10.8 4 10 8 10 8Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

function isChannelInSubsLive(channelId) {
  if (!channelId || !Array.isArray(state.ytSubsLiveStreams)) return false;
  return state.ytSubsLiveStreams.some((item) => item?.channelId === channelId);
}

function resolveWatchSubscribedState(s) {
  if (!s) return false;
  if (s.channelId && state.channelSubOverrides.has(s.channelId)) {
    return Boolean(state.channelSubOverrides.get(s.channelId));
  }
  if (typeof s.subscribed === "boolean") return s.subscribed;
  return isChannelInSubsLive(s.channelId);
}

function syncWatchCacheEntry(videoId) {
  if (!videoId || !state.watchStream || state.watchStream.videoId !== videoId) return;
  cacheSet(`watch_${videoId}`, {
    stream: state.watchStream,
    similarStreams: state.watchSimilarStreams,
    about: state.watchChannelAbout,
    pastStreams: state.watchPastStreams,
    videos: state.watchChannelVideos
  });
}

function renderWatchInfoBar({ restoreFocusAction = "" } = {}) {
  if (state.activeTab !== "watch" || !state.watchStream) return;
  const infoSlot = el.mainContent?.querySelector("#watchInfoSlot");
  if (!infoSlot) return;
  setHtml(infoSlot, renderWatchInfoHtml(state.watchStream));
  if (restoreFocusAction) {
    const target = infoSlot.querySelector(`[data-action="${restoreFocusAction}"]`);
    if (target instanceof HTMLElement && !target.hasAttribute("disabled")) {
      target.focus({ preventScroll: true });
    }
  }
}

function formatYoutubeCompactLikes(count) {
  if (count == null || !Number.isFinite(count) || count <= 0) return "";
  if (count >= 1_000_000_000) {
    const scaled = Math.floor(count / 100_000_000) / 10;
    return `${scaled >= 10 ? Math.floor(scaled) : String(scaled).replace(/\.0$/, "")}B`;
  }
  if (count >= 10_000_000) {
    return `${Math.floor(count / 1_000_000)}M`;
  }
  if (count >= 1_000_000) {
    const scaled = Math.floor(count / 100_000) / 10;
    return `${String(scaled).replace(/\.0$/, "")}M`;
  }
  if (count >= 10_000) {
    return `${Math.floor(count / 1_000)}K`;
  }
  if (count >= 1_000) {
    const scaled = Math.floor(count / 100) / 10;
    return `${String(scaled).replace(/\.0$/, "")}K`;
  }
  return String(Math.floor(count));
}

function computeUpdatedLikeDisplay(stream, prevStatus, nextStatus, serverVariants = null) {
  const variants = serverVariants || stream.likeCountVariants || null;
  let nextCount = null;

  if (variants?.likedNumber != null) {
    nextCount =
      nextStatus === "LIKE" ? variants.likedNumber : Math.max(0, variants.likedNumber - 1);
  } else if (typeof stream.likeCount === "number" && Number.isFinite(stream.likeCount)) {
    const delta = (nextStatus === "LIKE" ? 1 : 0) - (prevStatus === "LIKE" ? 1 : 0);
    nextCount = Math.max(0, stream.likeCount + delta);
  }

  let nextCountText = stream.likeCountText || "";
  if (variants?.[nextStatus]?.compact) {
    nextCountText = variants[nextStatus].compact;
  } else if (nextCount != null) {
    if (nextCount === 0) {
      nextCountText = "";
    } else if (nextCount < 1000) {
      nextCountText = String(nextCount);
    } else {
      const prevCompact =
        typeof stream.likeCount === "number" ? formatYoutubeCompactLikes(stream.likeCount) : "";
      const nextCompact = formatYoutubeCompactLikes(nextCount);
      if (!nextCountText || /^\d[\d,]*$/.test(nextCountText) || prevCompact !== nextCompact) {
        nextCountText = nextCompact;
      }
    }
  }

  let nextExactText = stream.likeExactText || "";
  if (nextCount != null) {
    nextExactText =
      nextCount === 0
        ? ""
        : nextCount === 1
          ? "1 like"
          : `${nextCount.toLocaleString("en-US")} likes`;
  } else if (variants?.[nextStatus]?.expanded) {
    nextExactText = variants[nextStatus].expanded;
  }

  return {
    likeCount: nextCount,
    likeCountText: nextCountText,
    likeExactText: nextExactText
  };
}

function syncSubscriptionChangeToSidebar(stream, subscribed) {
  const channelId = String(stream?.channelId || "").trim();
  if (!channelId) return;

  state.channelSubOverrides.set(channelId, Boolean(subscribed));
  state.ytSubsLoggedIn = true;

  if (subscribed) {
    if (
      stream.isLive !== false &&
      stream.videoId &&
      !state.ytSubsLiveStreams.some((item) => item?.videoId === stream.videoId)
    ) {
      const subEntry = {
        ...stream,
        source: "yt_subs"
      };
      state.ytSubsLiveStreams = [subEntry, ...state.ytSubsLiveStreams];
    }
  } else {
    state.ytSubsLiveStreams = state.ytSubsLiveStreams.filter(
      (item) => item?.channelId !== channelId
    );
  }

  cacheSet("yt_subs_live", {
    ytSubsLoggedIn: state.ytSubsLoggedIn,
    ytSubsLiveStreams: state.ytSubsLiveStreams
  });
  saveSubsSnapshot({
    loggedIn: state.ytSubsLoggedIn,
    liveStreams: state.ytSubsLiveStreams
  });
  renderSidebar();
  renderSubscribedViewIfActive({ preserveOpenMenu: true });
}

async function handleWatchLikeAction(targetAction) {
  const s = state.watchStream;
  if (
    !s ||
    !s.videoId ||
    s.isLoadingPlaceholder ||
    s.ratingsDisabled ||
    state.watchLikePending ||
    (state.watchLoading && !s.watchMetaLoaded)
  ) {
    return;
  }

  const prevStatus = s.likeStatus || "INDIFFERENT";
  const nextStatus = prevStatus === targetAction ? "INDIFFERENT" : targetAction;
  const params =
    nextStatus === "LIKE"
      ? s.likeParams || ""
      : nextStatus === "DISLIKE"
        ? s.dislikeParams || ""
        : prevStatus === "DISLIKE"
          ? s.removeDislikeParams || s.removeLikeParams || ""
          : s.removeLikeParams || s.removeDislikeParams || "";

  const focusAction = document.activeElement?.matches?.(":focus-visible")
    ? document.activeElement.dataset?.action || ""
    : "";
  const vid = s.videoId;
  const gen = state.watchGen;
  const snapshot = {
    likeStatus: prevStatus,
    likeCount: s.likeCount,
    likeCountText: s.likeCountText,
    likeExactText: s.likeExactText,
    likeCountVariants: s.likeCountVariants
  };

  const optimistic = computeUpdatedLikeDisplay(s, prevStatus, nextStatus);
  s.likeStatus = nextStatus;
  s.likeCount = optimistic.likeCount;
  s.likeCountText = optimistic.likeCountText;
  s.likeExactText = optimistic.likeExactText;
  state.watchLikePending = true;
  renderWatchInfoBar({ restoreFocusAction: focusAction });

  try {
    const res = await setVideoLikeStatus(vid, nextStatus, { params });
    if (gen !== state.watchGen || !state.watchStream || state.watchStream.videoId !== vid) return;
    const finalStatus = res?.likeStatus || nextStatus;
    const finalVariants = res?.likeCountVariants || state.watchStream.likeCountVariants || null;
    if (finalVariants) state.watchStream.likeCountVariants = finalVariants;
    if (finalStatus !== nextStatus || res?.likeCountVariants) {
      const reconciled = computeUpdatedLikeDisplay(
        { ...state.watchStream, ...snapshot },
        prevStatus,
        finalStatus,
        finalVariants
      );
      state.watchStream.likeStatus = finalStatus;
      state.watchStream.likeCount = reconciled.likeCount;
      state.watchStream.likeCountText = reconciled.likeCountText;
      state.watchStream.likeExactText = reconciled.likeExactText;
    }
    syncWatchCacheEntry(vid);
  } catch (err) {
    console.warn("[Live for YouTube] Like update failed:", err);
    if (gen === state.watchGen && state.watchStream && state.watchStream.videoId === vid) {
      Object.assign(state.watchStream, snapshot);
      if (err?.code === "AUTH_REQUIRED") {
        const ytWatchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(vid)}#ytlive_stay=1`;
        showToast(t("toast.signInYoutube"), {
          actionLabel: t("common.openYoutube"),
          onAction: () => window.open(ytWatchUrl, "_blank", "noopener,noreferrer"),
          duration: 4200
        });
      } else {
        showToast(t("toast.ratingFailed"));
      }
    }
  } finally {
    if (gen === state.watchGen) {
      state.watchLikePending = false;
      if (state.activeTab === "watch" && state.watchVideoId === vid) {
        renderWatchInfoBar({ restoreFocusAction: focusAction });
      }
    }
  }
}

async function handleWatchSubscribeToggle({ forceSubscribe = null } = {}) {
  const s = state.watchStream;
  if (
    !s ||
    !s.channelId ||
    s.canSubscribe === false ||
    s.isLoadingPlaceholder ||
    state.watchSubPending ||
    (state.watchLoading && !s.watchMetaLoaded)
  ) {
    return;
  }

  const prevSubscribed = resolveWatchSubscribedState(s);
  const nextSubscribed = typeof forceSubscribe === "boolean" ? forceSubscribe : !prevSubscribed;
  if (nextSubscribed === prevSubscribed) return;

  const focusAction = document.activeElement?.matches?.(":focus-visible")
    ? document.activeElement.dataset?.action || ""
    : "";
  const vid = s.videoId;
  const channelId = s.channelId;
  const channelLabel = localizeStreamFallbackChannel(s.channelName);
  const gen = state.watchGen;
  const streamCopy = { ...s };
  const params = nextSubscribed ? s.subscribeParams || "" : s.unsubscribeParams || "";
  const channelIds = nextSubscribed ? s.subscribeChannelIds : s.unsubscribeChannelIds;

  s.subscribed = nextSubscribed;
  state.watchSubPending = true;
  renderWatchInfoBar({ restoreFocusAction: focusAction });

  try {
    const res = await setChannelSubscription(channelId, nextSubscribed, {
      params,
      channelIds,
      videoId: vid
    });
    const confirmed = typeof res?.subscribed === "boolean" ? res.subscribed : nextSubscribed;
    if (state.watchStream && state.watchStream.channelId === channelId) {
      state.watchStream.subscribed = confirmed;
      syncWatchCacheEntry(state.watchStream.videoId);
    }
    syncSubscriptionChangeToSidebar(streamCopy, confirmed);

    if (confirmed) {
      showToast(t("toast.subscribed", { channel: channelLabel }));
    } else {
      showToast(t("toast.unsubscribed", { channel: channelLabel }), {
        actionLabel: t("common.undo"),
        onAction: async () => {
          if (state.watchStream && state.watchStream.channelId === channelId) {
            await handleWatchSubscribeToggle({ forceSubscribe: true });
            return;
          }
          try {
            await setChannelSubscription(channelId, true, {
              params: streamCopy.subscribeParams || "",
              channelIds: streamCopy.subscribeChannelIds,
              videoId: vid
            });
            syncSubscriptionChangeToSidebar(streamCopy, true);
            showToast(t("toast.subscribed", { channel: channelLabel }));
          } catch {
            showToast(t("toast.subscribeFailed"));
          }
        },
        duration: 4200
      });
    }
  } catch (err) {
    console.warn("[Live for YouTube] Subscription update failed:", err);
    if (gen === state.watchGen && state.watchStream && state.watchStream.videoId === vid) {
      state.watchStream.subscribed = prevSubscribed;
      if (err?.code === "AUTH_REQUIRED") {
        const ytWatchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(vid)}#ytlive_stay=1`;
        showToast(t("toast.signInYoutube"), {
          actionLabel: t("common.openYoutube"),
          onAction: () => window.open(ytWatchUrl, "_blank", "noopener,noreferrer"),
          duration: 4200
        });
      } else {
        showToast(t("toast.subscribeFailed"));
      }
    }
  } finally {
    if (gen === state.watchGen) {
      state.watchSubPending = false;
      if (state.activeTab === "watch" && state.watchVideoId === vid) {
        renderWatchInfoBar({ restoreFocusAction: focusAction });
      }
    }
  }
}

function syncWatchChatGiftButton() {
  const layout = el.mainContent?.querySelector(".watch-layout");
  if (!layout) return;
  const chatGiftBtn = layout.querySelector('.watch-chat-head [data-action="open-watch-gift"]');
  if (!chatGiftBtn) return;
  const s = state.watchStream;
  const canEmbedChat = globalThis.location?.hostname === "live.youtube.com";
  const chatUnavailable = !state.watchLoading && s?.hasLiveChat === false;
  const shouldHide = chatUnavailable || !canEmbedChat || state.watchChatGiftAvailable !== true;
  chatGiftBtn.classList.toggle("hidden", shouldHide);
  chatGiftBtn.setAttribute("title", t("watch.sendGift"));
  chatGiftBtn.setAttribute("aria-label", t("watch.sendGift"));
  const giftLabelEl = chatGiftBtn.querySelector(".watch-chat-gift-label");
  if (giftLabelEl) giftLabelEl.textContent = t("watch.gift");
}

function triggerWatchChatGift() {
  const chatIframe = el.mainContent?.querySelector(".watch-chat-iframe");
  if (!chatIframe?.contentWindow) {
    showToast(t("toast.giftUnavailable"));
    return;
  }
  try {
    chatIframe.contentWindow.postMessage(
      { type: "YTLIVE_CHAT_OPEN_GIFT" },
      "https://www.youtube.com"
    );
  } catch {
    showToast(t("toast.giftUnavailable"));
  }
}

function renderWatchInfoHtml(s) {
  const uptime = formatUptime(s.startTimestamp);
  const viewerCount = s.viewers != null ? formatExactNumber(s.viewers) : t("common.live");
  const exactTooltip = formatExactViewers(s.viewers);
  const tagInfo = getStreamTagInfo(s);
  const tagHtml = tagInfo
    ? tagInfo.clickable
      ? `<button type="button" class="tag-pill tag-pill-btn" data-action="click-tag" data-vid="${escapeHtml(s.videoId)}" data-tag="${escapeHtml(tagInfo.rawTag)}">${escapeHtml(tagInfo.label)}</button>`
      : `<span class="tag-pill">${escapeHtml(tagInfo.label)}</span>`
    : "";
  const verifiedSvg = s.verified
    ? `<svg class="watch-verified-icon" viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
         <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm2.82 5.03-3.35 3.6a.65.65 0 0 1-.94.02L5.18 8.8a.65.65 0 1 1 .92-.92l.88.88 2.89-3.1a.65.65 0 0 1 .95.87Z"/>
       </svg>`
    : "";
  const { label: likeLabel, tooltip: rawLikeTooltip } = localizeLikeInfo(
    s.likeCountText,
    s.likeExactText
  );
  const displayTitle = s.isLoadingPlaceholder
    ? state.watchError && !state.watchLoading
      ? renderStateErrorText(state.watchError)
      : t("watch.loadingTitle")
    : localizeStreamFallbackTitle(s.title);
  const displayChannel = s.channelName ? localizeStreamFallbackChannel(s.channelName) : "";
  const ytWatchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(s.videoId)}#ytlive_stay=1`;
  const safeChannelUrl = safeExternalUrl(s.channelUrl) || ytWatchUrl;
  const showViewerPill = state.watchLoading || s.isLive !== false || s.viewers != null;
  const showWatchRetry = Boolean(state.watchError && !state.watchLoading && s.isLoadingPlaceholder);
  const waitingWatchMeta = Boolean(state.watchLoading && !s.watchMetaLoaded);

  const isLiked = s.likeStatus === "LIKE";
  const isDisliked = s.likeStatus === "DISLIKE";
  const ratingsDisabled = Boolean(s.ratingsDisabled);
  const likeDisabled = ratingsDisabled || state.watchLikePending || waitingWatchMeta;
  const likeTooltip =
    s.likeCount != null && s.likeCount > 0
      ? rawLikeTooltip || t("watch.like")
      : isLiked
        ? t("watch.unlike")
        : t("watch.like");
  const likeAriaLabel = isLiked ? t("watch.unlike") : t("watch.like");
  const dislikeAriaLabel = isDisliked ? t("watch.removeDislike") : t("watch.dislike");

  const showSubscribeBtn = Boolean(
    !showWatchRetry && !s.isLoadingPlaceholder && s.channelId && s.canSubscribe !== false
  );
  const isSubscribed = resolveWatchSubscribedState(s);
  const subscribeDisabled = state.watchSubPending || waitingWatchMeta;
  const subscribeAriaLabel = isSubscribed
    ? displayChannel
      ? t("watch.unsubscribeFrom", { channel: displayChannel })
      : t("watch.subscribed")
    : displayChannel
      ? t("watch.subscribeTo", { channel: displayChannel })
      : t("watch.subscribe");

  const showLikeSplit = !showWatchRetry && !s.isLoadingPlaceholder;

  return `
    <div class="watch-info-left">
      <a class="watch-avatar-link" href="${escapeHtml(safeChannelUrl)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(displayChannel || t("common.channel"))}">
        ${renderAvatarHtml(s.avatar, displayChannel || "?", "watch-avatar")}
      </a>
      <div class="watch-title-group">
        <h1 class="watch-stream-title">${escapeHtml(displayTitle)}</h1>
        <div class="watch-sub-row">
          ${
            displayChannel
              ? `<a class="watch-channel-link" href="${escapeHtml(safeChannelUrl)}" target="_blank" rel="noopener noreferrer">
                   <span>${escapeHtml(displayChannel)}</span>
                   ${verifiedSvg}
                 </a>`
              : ""
          }
          ${tagHtml}
          ${uptime ? `<span class="watch-meta-sep">·</span><span class="watch-uptime">${escapeHtml(uptime)}</span>` : ""}
        </div>
      </div>
    </div>
    <div class="watch-info-actions">
      ${
        showWatchRetry
          ? `<button type="button" class="btn btn-primary" data-action="retry-watch">${escapeHtml(t("common.retry"))}</button>`
          : ""
      }
      ${
        showViewerPill && !showWatchRetry
          ? `<span class="watch-viewer-pill" title="${escapeHtml(exactTooltip)}">
               <span class="live-dot-sm"></span>
               <span>${escapeHtml(viewerCount)}</span>
             </span>`
          : ""
      }
      ${
        showSubscribeBtn
          ? `<button
               type="button"
               class="watch-subscribe-btn${isSubscribed ? " is-subscribed" : ""}${state.watchSubPending ? " is-pending" : ""}"
               data-action="toggle-watch-subscribe"
               aria-pressed="${isSubscribed ? "true" : "false"}"
               aria-label="${escapeHtml(subscribeAriaLabel)}"
               title="${escapeHtml(subscribeAriaLabel)}"
               ${subscribeDisabled ? "disabled" : ""}
             >
               ${isSubscribed ? WATCH_SUB_CHECK_SVG : ""}
               <span>${escapeHtml(isSubscribed ? t("watch.subscribed") : t("watch.subscribe"))}</span>
             </button>`
          : ""
      }
      ${
        showLikeSplit
          ? `<div class="watch-like-split${ratingsDisabled ? " is-disabled" : ""}${state.watchLikePending ? " is-pending" : ""}" role="group" aria-label="${escapeHtml(t("watch.ratingGroup"))}">
               <button
                 type="button"
                 class="watch-like-btn watch-like-part${isLiked ? " is-active" : ""}"
                 data-action="toggle-watch-like"
                 aria-pressed="${isLiked ? "true" : "false"}"
                 aria-label="${escapeHtml(likeAriaLabel)}"
                 title="${escapeHtml(likeTooltip)}"
                 ${likeDisabled ? "disabled" : ""}
               >
                 ${isLiked ? WATCH_THUMB_UP_FILLED_SVG : WATCH_THUMB_UP_OUTLINE_SVG}
                 <span>${escapeHtml(likeLabel)}</span>
               </button>
               <span class="watch-like-div" aria-hidden="true"></span>
               <button
                 type="button"
                 class="watch-dislike-btn watch-like-part${isDisliked ? " is-active" : ""}"
                 data-action="toggle-watch-dislike"
                 aria-pressed="${isDisliked ? "true" : "false"}"
                 aria-label="${escapeHtml(dislikeAriaLabel)}"
                 title="${escapeHtml(dislikeAriaLabel)}"
                 ${likeDisabled ? "disabled" : ""}
               >
                 ${isDisliked ? WATCH_THUMB_DOWN_FILLED_SVG : WATCH_THUMB_DOWN_OUTLINE_SVG}
               </button>
             </div>`
          : ""
      }
    </div>`;
}

function renderWatchBelowHtml(s) {
  const about = state.watchChannelAbout;
  const statsParts = [];
  const subText = about?.subscriberCountText || s.subscriberCountText;
  if (subText) statsParts.push(localizeSubscriberCount(subText));
  if (about?.viewCountText) statsParts.push(localizeViewCount(about.viewCountText));
  if (about?.joinedDateText) statsParts.push(localizeJoinedDate(about.joinedDateText));
  else if (s.dateText) statsParts.push(localizePublishedTime(s.dateText));

  const bioText = about?.description || s.description || "";
  const isLongBio = bioText.length > 240 || bioText.split("\n").length > 3;
  const linkChips = [];
  const safeChUrl = safeExternalUrl(s.channelUrl);
  if (safeChUrl) {
    linkChips.push(
      `<a class="watch-link-chip" href="${escapeHtml(safeChUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("watch.youtubeChannel"))} ↗</a>`
    );
  }
  if (Array.isArray(about?.links)) {
    for (const lnk of about.links) {
      const safeLink = safeExternalUrl(lnk?.url);
      if (!safeLink) continue;
      linkChips.push(
        `<a class="watch-link-chip" href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lnk.title)}</a>`
      );
    }
  }

  const displayChannel = s.channelName ? localizeStreamFallbackChannel(s.channelName) : "";
  const aboutHtml =
    displayChannel || bioText || statsParts.length > 0
      ? `
        <section class="watch-about-card">
          <div class="watch-about-head">
            <div>
              <h2 class="watch-about-title">${escapeHtml(t("watch.aboutChannel", { channel: displayChannel || t("common.channel") }))}</h2>
              ${statsParts.length > 0 ? `<div class="watch-about-stats">${escapeHtml(statsParts.join(" · "))}</div>` : ""}
            </div>
            ${linkChips.length > 0 ? `<div class="watch-about-links">${linkChips.join("")}</div>` : ""}
          </div>
          ${
            bioText
              ? `<p class="watch-about-body ${isLongBio && !state.watchAboutExpanded ? "clamped" : ""}">${escapeHtml(bioText)}</p>`
              : ""
          }
          ${
            isLongBio
              ? `<button type="button" class="watch-about-more" data-action="toggle-watch-about">${escapeHtml(state.watchAboutExpanded ? t("watch.showLess") : t("watch.showMore"))}</button>`
              : ""
          }
        </section>`
      : "";

  const similarList = state.watchSimilarStreams
    .filter((item) => !isStreamHidden(item) && item.videoId !== s.videoId)
    .slice(0, 9);
  const rawCatForSimilar = String(s.category || "").trim();
  const rawSimilarLabel =
    s.game ||
    (rawCatForSimilar &&
    rawCatForSimilar.toLowerCase() !== "live" &&
    !rawCatForSimilar.toLowerCase().startsWith("search:")
      ? rawCatForSimilar
      : "");
  const similarLabel = localizeCategoryLabel(rawSimilarLabel);
  const similarHtml =
    similarList.length > 0
      ? `
        <section class="watch-section">
          <div class="watch-section-head">
            <h2 class="watch-section-title">${escapeHtml(t("watch.similarStreams"))}</h2>
            ${similarLabel ? `<span class="watch-section-meta">${escapeHtml(similarLabel)}</span>` : ""}
          </div>
          <div class="watch-stream-grid">
            ${similarList.map((item) => renderStreamCard(item)).join("")}
          </div>
        </section>`
      : "";

  const channelStreamsUrl = buildChannelTabUrl(s.channelUrl, "streams");
  const pastHtml =
    state.watchPastStreams.length > 0
      ? `
        <section class="watch-section">
          <div class="watch-section-head">
            <h2 class="watch-section-title">${escapeHtml(t("watch.pastStreams"))}</h2>
            ${
              channelStreamsUrl
                ? `<a class="watch-section-meta" href="${escapeHtml(channelStreamsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("common.viewAll"))} ↗</a>`
                : ""
            }
          </div>
          <div class="vod-grid">
            ${state.watchPastStreams.slice(0, 8).map((item) => renderVodCard(item)).join("")}
          </div>
        </section>`
      : "";

  const channelVideosUrl = buildChannelTabUrl(s.channelUrl, "videos");
  const videosHtml =
    state.watchChannelVideos.length > 0
      ? `
        <section class="watch-section">
          <div class="watch-section-head">
            <h2 class="watch-section-title">${escapeHtml(t("watch.recentVideos"))}</h2>
            ${
              channelVideosUrl
                ? `<a class="watch-section-meta" href="${escapeHtml(channelVideosUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("common.viewAll"))} ↗</a>`
                : ""
            }
          </div>
          <div class="vod-grid">
            ${state.watchChannelVideos.slice(0, 8).map((item) => renderVodCard(item)).join("")}
          </div>
        </section>`
      : "";

  const extrasSkeleton =
    state.watchExtrasLoading && !pastHtml && !videosHtml
      ? `
        <section class="watch-section">
          <div class="watch-section-head">
            <h2 class="watch-section-title">${escapeHtml(t("watch.channelArchive"))}</h2>
          </div>
          ${renderSkeletonGrid(3, "stream")}
        </section>`
      : "";

  return `${aboutHtml}${similarHtml}${pastHtml}${videosHtml}${extrasSkeleton}`;
}

function renderWatchView() {
  const videoId = state.watchVideoId;
  if (!videoId) {
    switchTab("browse");
    return;
  }

  const s = state.watchStream || {
    videoId,
    title: t("common.liveStream"),
    channelName: "",
    url: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    playableInEmbed: true,
    hasLiveChat: true
  };

  const chatCollapsed = Boolean(state.prefs?.watchChatCollapsed);
  const existing = el.mainContent.querySelector(".watch-layout");
  const isMountedSameVideo = existing && existing.dataset.watchVid === videoId;
  const canEmbedChat = globalThis.location?.hostname === "live.youtube.com";
  const maxQ = state.prefs?.qualityLockEnabled
    ? state.prefs?.maxQuality || DEFAULT_PREFS.maxQuality
    : "off";
  const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0&playsinline=1&controls=0&disablekb=1&iv_load_policy=3&ytlive_player=1&ytlive_maxq=${encodeURIComponent(maxQ)}&ytlive_locale=${encodeURIComponent(getLocale())}`;
  const darkThemeParam = normalizeTheme(state.prefs?.theme) === "light" ? "0" : "1";
  const chatSrc = `https://www.youtube.com/live_chat?v=${encodeURIComponent(videoId)}&embed_domain=live.youtube.com&dark_theme=${darkThemeParam}`;
  const embedDisabled = !state.watchLoading && s.playableInEmbed === false;
  const chatUnavailable = !state.watchLoading && s.hasLiveChat === false;

  const buildPlayerIframeHtml = () => `
    <iframe
      class="watch-player-iframe"
      src="${escapeHtml(embedSrc)}"
      title="${escapeHtml(s.isLoadingPlaceholder ? t("watch.youtubeLiveStream") : s.title || t("watch.youtubeLiveStream"))}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>`;

  const buildEmbedFallbackHtml = () => {
    const ytUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}#ytlive_stay=1`;
    return `
      <div class="watch-embed-fallback">
        <img class="watch-embed-fallback-bg" src="${escapeHtml(s.thumbnail)}" alt="" referrerpolicy="no-referrer" />
        <div class="watch-embed-fallback-content">
          <h2 class="watch-embed-fallback-title">${escapeHtml(t("watch.embedDisabled"))}</h2>
          <a class="btn btn-primary" href="${escapeHtml(ytUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("watch.watchOnYoutube"))} ↗</a>
        </div>
      </div>`;
  };

  const buildChatIframeHtml = () => `
    <iframe
      class="watch-chat-iframe"
      src="${escapeHtml(chatSrc)}"
      title="${escapeHtml(t("watch.youtubeLiveChat"))}"
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>`;

  const buildChatHostEmptyHtml = () => `
    <div class="watch-chat-empty" data-chat-empty="host">
      <span>${escapeHtml(t("watch.chatRequireLiveHost"))}</span>
      <a class="btn btn-primary" href="https://live.youtube.com/watch?v=${encodeURIComponent(videoId)}">${escapeHtml(t("watch.openOnLiveYoutube"))}</a>
    </div>`;

  const buildChatUnavailableHtml = () =>
    `<div class="watch-chat-empty" data-chat-empty="unavailable"><span>${escapeHtml(t("watch.chatUnavailable"))}</span></div>`;

  if (!isMountedSameVideo) {
    state.watchPlayerReady = false;
    state.watchChatGiftAvailable = null;
    const initialPlayerHtml = embedDisabled ? buildEmbedFallbackHtml() : buildPlayerIframeHtml();
    const initialChatHtml = chatUnavailable
      ? buildChatUnavailableHtml()
      : canEmbedChat
        ? buildChatIframeHtml()
        : buildChatHostEmptyHtml();

    setHtml(
      el.mainContent,
      `
      <div class="watch-layout ${chatCollapsed ? "chat-collapsed" : ""}" data-watch-vid="${escapeHtml(videoId)}">
        <div class="watch-center">
          <div id="watchPlayerSlot" class="watch-player-stage">${initialPlayerHtml}</div>
          <div id="watchInfoSlot" class="watch-info-bar"></div>
          <div id="watchBelowSlot" class="watch-below"></div>
        </div>
        <aside class="watch-chat-col" aria-label="${escapeHtml(t("watch.liveChatLabel"))}" aria-hidden="${chatCollapsed ? "true" : "false"}"${chatCollapsed ? " inert" : ""}>
          <div class="watch-chat-card">
            <div class="watch-chat-head">
              <span class="watch-chat-title">${escapeHtml(t("watch.liveChat"))}</span>
              <div class="watch-chat-head-actions">
                <button
                  type="button"
                  class="watch-chat-gift-btn hidden"
                  data-action="open-watch-gift"
                  title="${escapeHtml(t("watch.sendGift"))}"
                  aria-label="${escapeHtml(t("watch.sendGift"))}"
                >
                  ${WATCH_GIFT_SVG}
                  <span class="watch-chat-gift-label">${escapeHtml(t("watch.gift"))}</span>
                </button>
                <button
                  type="button"
                  class="icon-btn icon-btn-xs"
                  data-action="toggle-watch-chat"
                  title="${escapeHtml(t("watch.hideChat"))}"
                  aria-label="${escapeHtml(t("watch.hideChat"))}"
                >
                  <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>
            <div id="watchChatBody" class="watch-chat-body">${initialChatHtml}</div>
          </div>
        </aside>
      </div>`
    );
  }

  const layout = el.mainContent.querySelector(".watch-layout");
  if (!layout) return;
  applyWatchChatState(chatCollapsed);

  const chatCol = layout.querySelector(".watch-chat-col");
  if (chatCol) {
    chatCol.setAttribute("aria-label", t("watch.liveChatLabel"));
    const chatTitleEl = chatCol.querySelector(".watch-chat-title");
    if (chatTitleEl) chatTitleEl.textContent = t("watch.liveChat");
    syncWatchChatGiftButton();
    const chatCloseBtn = chatCol.querySelector('.watch-chat-head [data-action="toggle-watch-chat"]');
    if (chatCloseBtn) {
      chatCloseBtn.setAttribute("title", t("watch.hideChat"));
      chatCloseBtn.setAttribute("aria-label", t("watch.hideChat"));
    }
    const chatIframe = chatCol.querySelector(".watch-chat-iframe");
    if (chatIframe) chatIframe.setAttribute("title", t("watch.youtubeLiveChat"));
  }

  const playerSlot = layout.querySelector("#watchPlayerSlot");
  const playerIframe = playerSlot?.querySelector(".watch-player-iframe");
  if (playerIframe) {
    playerIframe.setAttribute(
      "title",
      s.isLoadingPlaceholder ? t("watch.youtubeLiveStream") : s.title || t("watch.youtubeLiveStream")
    );
  }
  if (playerSlot) {
    if (embedDisabled) {
      state.watchPlayerReady = false;
      setHtml(playerSlot, buildEmbedFallbackHtml());
    } else if (!playerIframe) {
      state.watchPlayerReady = false;
      setHtml(playerSlot, buildPlayerIframeHtml());
    }
  }

  const chatBody = layout.querySelector("#watchChatBody");
  if (chatBody) {
    if (chatUnavailable) {
      setHtml(chatBody, buildChatUnavailableHtml());
    } else if (!canEmbedChat) {
      setHtml(chatBody, buildChatHostEmptyHtml());
    } else if (!chatBody.querySelector(".watch-chat-iframe")) {
      setHtml(chatBody, buildChatIframeHtml());
    }
  }

  const infoSlot = layout.querySelector("#watchInfoSlot");
  if (infoSlot) {
    setHtml(infoSlot, renderWatchInfoHtml(s));
  }

  const belowSlot = layout.querySelector("#watchBelowSlot");
  if (belowSlot) {
    setHtml(belowSlot, renderWatchBelowHtml(s));
    if (!state.watchAboutExpanded) {
      const bodyEl = belowSlot.querySelector(".watch-about-body.clamped");
      const moreBtn = belowSlot.querySelector(".watch-about-more");
      if (bodyEl && moreBtn && bodyEl.scrollHeight <= bodyEl.clientHeight + 2) {
        moreBtn.remove();
      }
    }
  }
}

let prefsWriteChain = Promise.resolve();
let prefsPendingWrites = 0;

function persistPrefsPatch(patch) {
  state.prefs = { ...(state.prefs || DEFAULT_PREFS), ...patch };
  prefsPendingWrites += 1;
  const writePromise = prefsWriteChain
    .then(() => updatePrefs(patch))
    .then((saved) => {
      if (prefsPendingWrites === 1) {
        state.prefs = saved;
      }
      return saved;
    })
    .catch(() => state.prefs)
    .finally(() => {
      prefsPendingWrites = Math.max(0, prefsPendingWrites - 1);
    });
  prefsWriteChain = writePromise;
  return writePromise;
}

function persistPrefsReset() {
  state.prefs = { ...DEFAULT_PREFS };
  prefsPendingWrites += 1;
  const writePromise = prefsWriteChain
    .then(() => resetPrefs())
    .then((saved) => {
      if (prefsPendingWrites === 1) {
        state.prefs = saved;
      }
      return saved;
    })
    .catch(() => state.prefs)
    .finally(() => {
      prefsPendingWrites = Math.max(0, prefsPendingWrites - 1);
    });
  prefsWriteChain = writePromise;
  return writePromise;
}

function applyWatchChatState(collapsed) {
  const isCollapsed = Boolean(collapsed);
  const layout = el.mainContent?.querySelector(".watch-layout");
  if (!layout) return;

  const chatCol = layout.querySelector(".watch-chat-col");

  if (isCollapsed && chatCol && chatCol.contains(document.activeElement)) {
    const restoreKeyboardFocus = Boolean(document.activeElement?.matches?.(":focus-visible"));
    if (restoreKeyboardFocus && el.mainContent) {
      el.mainContent.focus({ preventScroll: true });
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  layout.classList.toggle("chat-collapsed", isCollapsed);

  if (chatCol) {
    chatCol.inert = isCollapsed;
    chatCol.setAttribute("aria-hidden", isCollapsed ? "true" : "false");
  }

  syncWatchPlayerChatState(isCollapsed);
}

function toggleWatchChat() {
  const nextCollapsed = !state.prefs?.watchChatCollapsed;
  applyWatchChatState(nextCollapsed);
  persistPrefsPatch({ watchChatCollapsed: nextCollapsed });
}

function syncWatchPlayerChatState(collapsed) {
  if (!state.watchPlayerReady) return;
  const iframe = el.mainContent?.querySelector(".watch-player-iframe");
  if (!iframe?.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      { type: "YTLIVE_CHAT_STATE", collapsed: Boolean(collapsed) },
      "https://www.youtube.com"
    );
  } catch {
    // ignore
  }
}

function syncWatchPlayerMaxQuality(maxQuality, enabled = Boolean(state.prefs?.qualityLockEnabled)) {
  if (!state.watchPlayerReady) return;
  const iframe = el.mainContent?.querySelector(".watch-player-iframe");
  if (!iframe?.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      {
        type: "YTLIVE_MAX_QUALITY",
        maxQuality: enabled ? String(maxQuality || DEFAULT_PREFS.maxQuality) : "off",
        enabled: Boolean(enabled)
      },
      "https://www.youtube.com"
    );
  } catch {
    // ignore
  }
}

function syncWatchPlayerLocale(locale) {
  if (!state.watchPlayerReady) return;
  const iframe = el.mainContent?.querySelector(".watch-player-iframe");
  if (!iframe?.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      { type: "YTLIVE_LOCALE", locale: String(locale || getLocale()) },
      "https://www.youtube.com"
    );
  } catch {
    // ignore
  }
}

function sendWatchPlayerCommand(cmd, extra = {}) {
  if (!state.watchPlayerReady) return;
  const iframe = el.mainContent?.querySelector(".watch-player-iframe");
  if (!iframe?.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      { type: "YTLIVE_PLAYER_CMD", cmd, ...extra },
      "https://www.youtube.com"
    );
  } catch {
    // ignore
  }
}

function syncSidebarWatchingHighlight() {
  if (!el.sidebarSubsList) return;
  const activeVid = state.activeTab === "watch" ? state.watchVideoId : "";
  for (const row of el.sidebarSubsList.querySelectorAll(".channel-row")) {
    row.classList.toggle("is-watching", Boolean(activeVid && row.dataset.watchVid === activeVid));
  }
}

function renderMain({ reconcile = false } = {}) {
  if (!reconcile) {
    closeCardMenu();
    if (isCustomSelectOpenIn(el.mainContent)) {
      closeCustomSelect({ silent: true });
    }
  }
  updateNavActive();
  el.mainContent.classList.toggle("is-watch", state.activeTab === "watch");
  syncSidebarWatchingHighlight();
  renderSidebarSimilar();
  if (state.activeTab === "watch") {
    disconnectStreamRevealObserver();
    renderWatchView();
  } else if (state.activeTab === "browse") {
    renderBrowseLiveView({ reconcile });
  } else if (state.activeTab === "games") {
    disconnectStreamRevealObserver();
    renderBrowseGamesView();
  } else if (state.activeTab === "game_detail") {
    renderGameDetailView({ reconcile });
  } else if (state.activeTab === "search") {
    renderSearchView({ reconcile });
  }
}

// ---------------------------------------------------------------------------
// Navigation & Event Wiring
// ---------------------------------------------------------------------------

async function switchTab(tab, { updateHistory = true, replace = false } = {}) {
  if (state.activeTab === "watch" && tab !== "watch") {
    ++state.watchGen;
    state.watchChatGiftAvailable = null;
    state.watchLikePending = false;
    state.watchSubPending = false;
  }
  state.activeTab = tab;
  state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
  resetLoadingMore();
  el.mainContent.scrollTop = 0;
  if (updateHistory) {
    syncRouteToHistory({ replace });
  } else {
    updateDocumentTitle();
  }
  renderMain();
  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);

  if (tab === "browse") {
    if (state.activeShelfId === "all") {
      if (state.browseAllStreams.length === 0 || !isCompatibleScopeKey(state.browseScopeKey, scopeKey)) {
        await loadBrowseLive();
      }
    } else if (state.activeShelfId === "subscribed") {
      if (!state.sidebarLoading && (state.ytSubsLoggedIn === null || state.subsError)) {
        await loadSubscriptionsData({ force: Boolean(state.subsError) });
      }
    } else if (
      !state.shelfStreams.has(state.activeShelfId) ||
      !isCompatibleScopeKey(state.browseScopeKey, scopeKey)
    ) {
      await selectBrowseShelf(state.activeShelfId, { updateHistory: false });
    }
  } else if (tab === "games" && (state.games.length === 0 || state.gamesScopeKey !== scopeKey)) {
    await loadTopGames();
  }
}

async function applyRoute(route, { updateHistory = false, replace = false } = {}) {
  closeCardMenu();
  closeCustomSelect();
  el.mainContent.scrollTop = 0;

  if (!route || route.tab === "browse") {
    state.activeShelfId = route?.shelfId || "recommended";
    if (state.activeTab === "search") {
      el.searchInput.value = "";
      el.searchClearBtn.classList.add("hidden");
    }
    await switchTab("browse", { updateHistory, replace });
    return;
  }

  if (route.tab === "games") {
    if (state.activeTab === "search") {
      el.searchInput.value = "";
      el.searchClearBtn.classList.add("hidden");
    }
    await switchTab("games", { updateHistory, replace });
    return;
  }

  if (route.tab === "game_detail" && (route.slug || route.browseId)) {
    if (state.activeTab === "search") {
      el.searchInput.value = "";
      el.searchClearBtn.classList.add("hidden");
    }
    const resolveGame = () => {
      const slugCached = route.slug ? getGameSlugRecord(route.slug) : null;
      return (
        (route.historyStateGame?.browseId ? route.historyStateGame : null) ||
        (route.browseId ? state.games.find((g) => g.browseId === route.browseId) : null) ||
        (route.slug ? state.games.find((g) => getGameSlug(g) === route.slug) : null) ||
        (slugCached?.browseId ? slugCached : null) ||
        (route.browseId && state.selectedGame?.browseId === route.browseId ? state.selectedGame : null) ||
        (route.slug && state.selectedGame && getGameSlug(state.selectedGame) === route.slug
          ? state.selectedGame
          : null)
      );
    };

    let game = resolveGame();
    if (!game && route.slug && !route.browseId) {
      await loadTopGames({ silent: true });
      game = resolveGame();
    }

    if (!game && route.browseId) {
      game = {
        browseId: route.browseId,
        params: "",
        title: route.title || "",
        isFallbackTitle: !route.title,
        boxArt: "",
        viewers: null,
        viewersText: ""
      };
    }

    if (!game) {
      const fallbackQuery = route.title || unslugifyLabel(route.slug);
      if (fallbackQuery) {
        await runLiveSearch(fallbackQuery, { updateHistory: true, replace: true });
      } else {
        await switchTab("games", { updateHistory: true, replace: true });
      }
      return;
    }

    const tasks = [openGameDetail(game, { updateHistory, replace })];
    if (!game.boxArt && state.games.length === 0) {
      tasks.push(loadTopGames({ silent: true }));
    }
    await Promise.allSettled(tasks);
    return;
  }

  if (route.tab === "watch" && route.videoId) {
    if (state.activeTab === "search") {
      el.searchInput.value = "";
      el.searchClearBtn.classList.add("hidden");
    }
    await openWatchStream(route.videoId, { updateHistory, replace });
    return;
  }

  if (route.tab === "search" && route.query) {
    await runLiveSearch(route.query, { updateHistory, replace });
    return;
  }

  state.activeShelfId = "recommended";
  await switchTab("browse", { updateHistory, replace });
}

async function handleTagClick(videoId, tagLabel) {
  const label = String(tagLabel || "").trim();
  if (!label) return;
  const lower = label.toLowerCase();

  const matchedShelf = state.browseShelves.find(
    (s) => s.id.toLowerCase() === lower || s.label.toLowerCase() === lower
  );
  const shelfId = matchedShelf?.id || CORE_SHELF_MAP[lower] || "";
  if (shelfId) {
    el.mainContent.scrollTop = 0;
    await selectBrowseShelf(shelfId, { updateHistory: true });
    return;
  }

  const stream = findStreamByVideoId(videoId);
  const labelSlug = slugifySegment(label);
  const slugCachedGame = labelSlug ? getGameSlugRecord(labelSlug) : null;
  const matchedGame =
    state.games.find(
      (g) => (stream?.gameId && g.browseId === stream.gameId) || g.title.toLowerCase() === lower
    ) || (slugCachedGame?.browseId ? slugCachedGame : null);
  if (matchedGame) {
    el.mainContent.scrollTop = 0;
    await openGameDetail(matchedGame);
    return;
  }

  if (stream?.gameId) {
    el.mainContent.scrollTop = 0;
    const game = {
      browseId: stream.gameId,
      params: "",
      title: label,
      boxArt: "",
      viewers: null,
      viewersText: ""
    };
    await openGameDetail(game);
    if (state.games.length === 0) {
      loadTopGames({ silent: true });
    }
    return;
  }

  el.mainContent.scrollTop = 0;
  await runLiveSearch(label);
}

function isAnyViewBusy() {
  return Boolean(
    state.autoRefreshing ||
      state.browseLoading ||
      state.shelfLoadingIds.size > 0 ||
      state.gamesLoading ||
      state.gameLoading ||
      state.searchLoading ||
      state.watchLoading ||
      state.sidebarLoading ||
      state.loadingMore
  );
}

async function handleGlobalRefresh() {
  if (state.autoRefreshing) return;
  state.autoRefreshing = true;
  el.refreshIcon.classList.add("spin");
  cacheClear();
  state.initialHomeCache = null;
  state.channelSubOverrides.clear();
  await Promise.allSettled([clearPersistentSnapshots(), clearBackgroundCache()]);
  try {
    const tasks = [loadSubscriptionsData({ force: true })];
    if (state.activeTab === "watch" && state.watchVideoId) {
      tasks.push(openWatchStream(state.watchVideoId, { force: true, silent: true, updateHistory: false }));
    } else if (state.activeTab === "browse") {
      if (state.activeShelfId === "all") {
        tasks.push(loadBrowseLive({ force: true }));
      } else if (state.activeShelfId !== "subscribed") {
        ++state.browseScopeGen;
        state.browseAllStreams = [];
        state.topLivePagination = null;
        state.topLiveHasMore = false;
        state.shelfStreams.clear();
        state.shelfLoadingIds.clear();
        state.shelfEnrichingIds.clear();
        state.shelfErrors.clear();
        tasks.push(selectBrowseShelf(state.activeShelfId, { force: true, updateHistory: false }));
      }
    } else if (state.activeTab === "games") tasks.push(loadTopGames({ force: true }));
    else if (state.activeTab === "game_detail" && state.selectedGame) {
      tasks.push(openGameDetail(state.selectedGame, { force: true, updateHistory: false }));
    } else if (state.activeTab === "search" && state.searchQuery) {
      tasks.push(runLiveSearch(state.searchQuery, { force: true, updateHistory: false }));
    }
    await Promise.allSettled(tasks);
    state.lastRefreshedAt = Date.now();
    const activeFailed =
      (state.activeTab === "browse" &&
        ((state.activeShelfId === "all" && Boolean(state.browseError)) ||
          (state.activeShelfId === "subscribed" && Boolean(state.subsError)) ||
          (state.activeShelfId !== "all" &&
            state.activeShelfId !== "subscribed" &&
            state.shelfErrors.has(state.activeShelfId)))) ||
      (state.activeTab === "games" && Boolean(state.gamesError)) ||
      (state.activeTab === "game_detail" && Boolean(state.gameError)) ||
      (state.activeTab === "search" && Boolean(state.searchError)) ||
      (state.activeTab === "watch" && Boolean(state.watchError));
    if (!activeFailed) {
      showToast(t("toast.refreshed"));
    }
  } finally {
    state.autoRefreshing = false;
    el.refreshIcon.classList.remove("spin");
  }
}

async function refreshStaleTab() {
  if (document.visibilityState !== "visible") return;
  if (!state.lastRefreshedAt || Date.now() - state.lastRefreshedAt < STALE_TAB_MS) return;
  if (isAnyViewBusy() || state.settingsOpen || state.openMenuVideoId || isCustomSelectOpen()) return;

  state.autoRefreshing = true;
  state.lastRefreshedAt = Date.now();
  el.refreshIcon.classList.add("spin");
  cacheClear();
  state.initialHomeCache = null;
  state.channelSubOverrides.clear();
  await clearBackgroundCache();
  try {
    await Promise.allSettled([
      loadSubscriptionsData({ force: true, silent: true }),
      reloadActiveDiscoveryView({ force: true, silent: true })
    ]);
  } finally {
    state.lastRefreshedAt = Date.now();
    state.autoRefreshing = false;
    el.refreshIcon.classList.remove("spin");
  }
}

const prefetchedRouteKeys = new Map();
const PREFETCH_COOLDOWN_MS = 20_000;

function prefetchBrowseTarget({ shelfId = "", route = "" } = {}) {
  if (document.visibilityState !== "visible") return;
  if (globalThis.location?.protocol === "chrome-extension:") return;
  if (typeof globalThis.chrome?.runtime?.sendMessage !== "function") return;

  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);

  if (route === "games") {
    if (
      (state.games.length > 0 && state.gamesScopeKey === scopeKey) ||
      state.gamesLoading ||
      cacheGet(`browse_top_games_${scopeKey}`)
    ) {
      return;
    }
  } else if (shelfId === "all") {
    if (
      (state.browseAllStreams.length > 0 && isCompatibleScopeKey(state.browseScopeKey, scopeKey)) ||
      state.browseLoading ||
      cacheGet(`browse_top_live_${scopeKey}`)
    ) {
      return;
    }
  } else if (shelfId === "subscribed") {
    if (!state.sidebarLoading && state.ytSubsLoggedIn !== null) return;
  } else if (shelfId) {
    if (
      (isCompatibleScopeKey(state.browseScopeKey, scopeKey) &&
        (state.shelfStreams.has(shelfId) ||
          state.shelfLoadingIds.has(shelfId) ||
          state.shelfEnrichingIds.has(shelfId))) ||
      cacheGet(`browse_shelf_${shelfId}_${scopeKey}`)
    ) {
      return;
    }
  } else {
    return;
  }

  const dedupeKey = `${route || shelfId}:${region}:${language}`;
  const now = Date.now();
  const prevAt = prefetchedRouteKeys.get(dedupeKey) || 0;
  if (now - prevAt < PREFETCH_COOLDOWN_MS) return;
  if (prefetchedRouteKeys.size > 40) prefetchedRouteKeys.clear();
  prefetchedRouteKeys.set(dedupeKey, now);

  try {
    chrome.runtime.sendMessage(
      {
        type: "YT_PREWARM_ROUTE",
        shelfId,
        route,
        region,
        language,
        force: false,
        includeSubs: false
      },
      () => {
        void chrome.runtime.lastError;
      }
    );
  } catch {
    // Ignore transient messaging errors.
  }
}

function wireEvents() {
  initCustomSelects({
    menuEl: el.selectMenu,
    mainContentEl: el.mainContent,
    settingsDrawerEl: el.settingsDrawer,
    settingsBackdropEl: el.settingsBackdrop,
    onOpen: () => {
      closeCardMenu();
    },
    onClose: () => {
      if (state.pendingBrowseReconcile && state.activeTab === "browse" && !state.openMenuVideoId) {
        state.pendingBrowseReconcile = false;
        renderBrowseLiveView({ reconcile: true });
      }
    }
  });

  el.brandBtn.addEventListener("click", () => {
    state.activeShelfId = "recommended";
    el.searchInput.value = "";
    el.searchClearBtn.classList.add("hidden");
    switchTab("browse");
  });

  let navHoverTimer = null;
  for (const btn of el.navTabs) {
    btn.addEventListener("click", () => {
      const targetTab = btn.dataset.tab;
      if (targetTab === "browse" && state.activeTab === "browse" && state.activeShelfId !== "recommended") {
        selectBrowseShelf("recommended");
        return;
      }
      switchTab(targetTab);
    });
    if (btn.dataset.tab === "games") {
      btn.addEventListener("pointerenter", () => {
        if (navHoverTimer) clearTimeout(navHoverTimer);
        navHoverTimer = setTimeout(() => {
          navHoverTimer = null;
          prefetchBrowseTarget({ route: "games" });
        }, 120);
      });
      btn.addEventListener("pointerleave", () => {
        if (navHoverTimer) {
          clearTimeout(navHoverTimer);
          navHoverTimer = null;
        }
      });
      btn.addEventListener("pointerdown", () => {
        if (navHoverTimer) {
          clearTimeout(navHoverTimer);
          navHoverTimer = null;
        }
        prefetchBrowseTarget({ route: "games" });
      }, { passive: true });
    }
  }

  let lastPopstateHref = "";
  const handleHistoryNavigation = () => {
    state.viewOverrides = extractViewOverridesFromHistoryState(history.state, state.prefs);
    syncViewState();
    applyRoute(parseRouteFromLocation(), { updateHistory: false });
  };

  window.addEventListener("popstate", () => {
    lastPopstateHref = globalThis.location?.href || "";
    handleHistoryNavigation();
  });

  if (!USE_PATH_ROUTING) {
    window.addEventListener("hashchange", () => {
      const currentHref = globalThis.location?.href || "";
      if (currentHref && currentHref === lastPopstateHref) {
        lastPopstateHref = "";
        return;
      }
      handleHistoryNavigation();
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && state.activeTab === "watch") {
      sendWatchPlayerCommand("ensureAutoplay");
    }
    refreshStaleTab();
  });

  const notifyWatchUserActivation = (e) => {
    if (state.activeTab !== "watch" || !state.watchPlayerReady) return;
    if (e?.type === "pointerdown" && e.target?.closest?.("a[data-watch-vid]")) return;
    sendWatchPlayerCommand("userActivated");
  };

  document.addEventListener("pointerdown", notifyWatchUserActivation, { passive: true, capture: true });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "m" || k === " " || k === "k" || k === "shift" || k === "control" || k === "alt" || k === "meta") {
        return;
      }
      notifyWatchUserActivation(e);
    },
    { passive: true, capture: true }
  );

  el.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runLiveSearch(el.searchInput.value);
  });

  el.searchInput.addEventListener("input", () => {
    el.searchClearBtn.classList.toggle("hidden", !el.searchInput.value);
  });

  el.searchClearBtn.addEventListener("click", () => {
    el.searchInput.value = "";
    el.searchClearBtn.classList.add("hidden");
    if (state.activeTab === "search") switchTab("browse");
  });

  el.refreshBtn.addEventListener("click", handleGlobalRefresh);

  el.settingsBtn.addEventListener("click", () => {
    if (state.settingsOpen) closeSettingsDrawer({ restoreFocus: true });
    else openSettingsDrawer();
  });

  el.settingsBackdrop.addEventListener("click", (e) => {
    if (e.target === el.settingsBackdrop) {
      if (consumeSuppressedBackdropClick()) return;
      closeSettingsDrawer({ restoreFocus: true });
    }
  });

  el.settingsDrawer.addEventListener("click", async (e) => {
    const tabBtn = e.target.closest("[data-settings-tab]");
    if (tabBtn) {
      state.settingsTab = tabBtn.dataset.settingsTab;
      renderSettingsDrawer();
      return;
    }

    const actionEl = e.target.closest("[data-settings-action]");
    if (actionEl) {
      await handleSettingsAction(actionEl);
    }
  });

  el.settingsDrawer.addEventListener("pointerdown", (e) => {
    if (
      e.target.matches('input[data-settings-pref="maxQuality"]') &&
      !state.prefs?.qualityLockEnabled
    ) {
      const idx = Math.max(0, Math.min(MAX_QUALITY_STEPS.length - 1, Number(e.target.value) || 0));
      const step = MAX_QUALITY_STEPS[idx];
      const pct = (idx / (MAX_QUALITY_STEPS.length - 1)) * 100;
      e.target.style.setProperty("--range-pct", `${pct}%`);
      e.target.setAttribute("aria-valuetext", step.label);
      const blockEl = el.settingsDrawer.querySelector("#settingsMaxQualityBlock");
      if (blockEl) blockEl.classList.remove("is-disabled");
      const disableBtn = el.settingsDrawer.querySelector("#settingsDisableQualityBtn");
      if (disableBtn) {
        disableBtn.classList.remove("active");
        disableBtn.setAttribute("aria-pressed", "false");
      }
      const valEl = el.settingsDrawer.querySelector("#settingsMaxQualityValue");
      if (valEl) {
        valEl.classList.remove("hidden");
        setHtml(
          valEl,
          `<span>${escapeHtml(step.label)}</span>${step.badge ? `<span class="settings-quality-badge">${escapeHtml(step.badge)}</span>` : ""}`
        );
      }
      for (const tickBtn of el.settingsDrawer.querySelectorAll(".settings-slider-tick")) {
        tickBtn.classList.toggle("active", Number(tickBtn.dataset.qualityIdx) === idx);
      }
      syncWatchPlayerMaxQuality(step.code, true);
      persistPrefsPatch({ maxQuality: step.code, qualityLockEnabled: true });
    }
  });

  el.settingsDrawer.addEventListener("input", (e) => {
    if (e.target.matches('input[data-settings-pref="maxQuality"]')) {
      const idx = Math.max(0, Math.min(MAX_QUALITY_STEPS.length - 1, Number(e.target.value) || 0));
      const step = MAX_QUALITY_STEPS[idx];
      const pct = (idx / (MAX_QUALITY_STEPS.length - 1)) * 100;
      e.target.style.setProperty("--range-pct", `${pct}%`);
      e.target.setAttribute("aria-valuetext", step.label);
      const blockEl = el.settingsDrawer.querySelector("#settingsMaxQualityBlock");
      if (blockEl) blockEl.classList.remove("is-disabled");
      const disableBtn = el.settingsDrawer.querySelector("#settingsDisableQualityBtn");
      if (disableBtn) {
        disableBtn.classList.remove("active");
        disableBtn.setAttribute("aria-pressed", "false");
      }
      const valEl = el.settingsDrawer.querySelector("#settingsMaxQualityValue");
      if (valEl) {
        valEl.classList.remove("hidden");
        setHtml(
          valEl,
          `<span>${escapeHtml(step.label)}</span>${step.badge ? `<span class="settings-quality-badge">${escapeHtml(step.badge)}</span>` : ""}`
        );
      }
      for (const tickBtn of el.settingsDrawer.querySelectorAll(".settings-slider-tick")) {
        tickBtn.classList.toggle("active", Number(tickBtn.dataset.qualityIdx) === idx);
      }
    }
  });

  el.settingsDrawer.addEventListener("change", async (e) => {
    if (e.target.matches("[data-settings-pref]")) {
      await handleSettingsPrefChange(e.target);
    }
  });

  el.sidebarToggleBtn.addEventListener("click", () => {
    toggleSidebar();
  });

  // Keyboard shortcuts: Escape for dropdown/drawer/card menu, Arrows for dropdown/card menu, / for search
  document.addEventListener("keydown", (e) => {
    if (handleCustomSelectKeydown(e)) {
      return;
    }

    if (state.settingsOpen) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSettingsDrawer({ restoreFocus: true });
      }
      return;
    }

    if (state.openMenuVideoId) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCardMenu({ restoreFocus: true });
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = Array.from(el.cardContextMenu.querySelectorAll(".context-menu-item"));
        if (items.length > 0) {
          e.preventDefault();
          const idx = items.indexOf(document.activeElement);
          const nextIdx =
            e.key === "ArrowDown"
              ? (idx + 1) % items.length
              : idx === -1
                ? items.length - 1
                : (idx - 1 + items.length) % items.length;
          items[nextIdx].focus();
        }
        return;
      }
    }

    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA" &&
      !document.activeElement?.isContentEditable
    ) {
      e.preventDefault();
      el.searchInput.focus();
      return;
    }

    if (
      state.activeTab === "watch" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA" &&
      document.activeElement?.tagName !== "SELECT" &&
      !document.activeElement?.matches?.("[data-custom-select]") &&
      !document.activeElement?.isContentEditable
    ) {
      const k = e.key.toLowerCase();
      if (k === " " || k === "k") {
        if (
          k === " " &&
          document.activeElement?.matches?.("button:focus-visible, a:focus-visible, [role='button']:focus-visible")
        ) {
          return;
        }
        e.preventDefault();
        sendWatchPlayerCommand("togglePlay");
      } else if (k === "m") {
        e.preventDefault();
        sendWatchPlayerCommand("toggleMute");
      } else if (k === "c") {
        e.preventDefault();
        sendWatchPlayerCommand("toggleCaptions");
      } else if (k === "t") {
        e.preventDefault();
        toggleWatchChat();
      } else if (k === "j") {
        e.preventDefault();
        sendWatchPlayerCommand("seekBy", { delta: -10 });
      } else if (k === "l") {
        e.preventDefault();
        sendWatchPlayerCommand("seekBy", { delta: 10 });
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        sendWatchPlayerCommand("seekBy", { delta: -5 });
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        sendWatchPlayerCommand("seekBy", { delta: 5 });
      }
    }
  });

  window.addEventListener("message", async (e) => {
    if (e.origin !== "https://www.youtube.com" || !e.data || typeof e.data !== "object") return;
    const chatIframe = el.mainContent?.querySelector(".watch-chat-iframe");
    if (chatIframe && e.source === chatIframe.contentWindow) {
      if (e.data.type === "YTLIVE_CHAT_GIFT_STATE") {
        state.watchChatGiftAvailable = Boolean(e.data.available);
        syncWatchChatGiftButton();
      } else if (e.data.type === "YTLIVE_CHAT_GIFT_RESULT" && !e.data.ok) {
        showToast(t("toast.giftUnavailable"));
      }
      return;
    }
    const iframe = el.mainContent?.querySelector(".watch-player-iframe");
    if (!iframe || e.source !== iframe.contentWindow) return;

    if (e.data.type === "YTLIVE_PLAYER_READY") {
      state.watchPlayerReady = true;
      syncWatchPlayerChatState(Boolean(state.prefs?.watchChatCollapsed));
      syncWatchPlayerMaxQuality(
        state.prefs?.maxQuality || DEFAULT_PREFS.maxQuality,
        Boolean(state.prefs?.qualityLockEnabled)
      );
      syncWatchPlayerLocale(getLocale());
      if (!document.hidden) {
        sendWatchPlayerCommand("ensureAutoplay");
      }
    } else if (e.data.type === "YTLIVE_TOGGLE_CHAT") {
      toggleWatchChat();
    } else if (e.data.type === "YTLIVE_PLAYER_WHEEL" && typeof e.data.deltaY === "number") {
      const watchCenter = el.mainContent?.querySelector(".watch-center");
      const watchLayout = el.mainContent?.querySelector(".watch-layout");
      const scrollHost =
        watchCenter && watchCenter.scrollHeight > watchCenter.clientHeight + 1
          ? watchCenter
          : watchLayout && watchLayout.scrollHeight > watchLayout.clientHeight + 1
            ? watchLayout
            : watchCenter;
      if (scrollHost) {
        scrollHost.scrollTop += e.data.deltaY;
      }
    }
  });

  document.addEventListener("click", (e) => {
    if (!state.openMenuVideoId) return;
    if (el.cardContextMenu.contains(e.target)) return;
    if (e.target.closest(".card-menu-btn")) return;
    closeCardMenu();
  });

  el.cardContextMenu.addEventListener("click", async (e) => {
    const item = e.target.closest("[data-menu-action]");
    if (!item) return;
    await handleCardMenuAction(item.dataset.menuAction);
  });

  el.mainContent.addEventListener(
    "scroll",
    () => {
      if (state.openMenuVideoId) closeCardMenu();
    },
    { passive: true, capture: true }
  );

  window.addEventListener("resize", () => {
    invalidateViewportGridMetrics();
    if (state.openMenuVideoId) closeCardMenu();
  });

  if (chrome?.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;

      if (changes[PREFS_KEY] && prefsPendingWrites === 0) {
        const nextPrefs = { ...DEFAULT_PREFS, ...(changes[PREFS_KEY].newValue || {}) };
        if (JSON.stringify(nextPrefs) !== JSON.stringify(state.prefs)) {
          const prevPrefs = state.prefs || DEFAULT_PREFS;
          const prevView = snapshotViewState();
          const prevScope = getFetchScopeKey(prevView.region, prevView.language);
          const prevMaxQ = prevPrefs.maxQuality;
          const prevQualityLocked = Boolean(prevPrefs.qualityLockEnabled);
          const localeChanged = prevPrefs.locale !== nextPrefs.locale;
          const themeChanged = normalizeTheme(prevPrefs.theme) !== normalizeTheme(nextPrefs.theme);
          const showScrollbarChanged =
            Boolean(prevPrefs.showScrollbar) !== Boolean(nextPrefs.showScrollbar);
          const changedKeys = Object.keys(nextPrefs).filter(
            (key) => JSON.stringify(nextPrefs[key]) !== JSON.stringify(prevPrefs[key])
          );
          state.prefs = nextPrefs;
          if (localeChanged) {
            setLocalePreference(nextPrefs.locale);
            applyStaticTranslations();
            updateDocumentTitle();
            syncWatchPlayerLocale(getLocale());
          }
          if (themeChanged) {
            applyTheme(nextPrefs.theme);
            syncWatchChatTheme(nextPrefs.theme);
          }
          if (showScrollbarChanged) {
            applyScrollbarState(nextPrefs.showScrollbar);
          }
          const pruned = pruneRedundantViewOverrides();
          syncViewState();
          if (pruned) {
            syncRouteToHistory({ replace: true });
          }
          if (prevMaxQ !== nextPrefs.maxQuality || prevQualityLocked !== Boolean(nextPrefs.qualityLockEnabled)) {
            syncWatchPlayerMaxQuality(nextPrefs.maxQuality, Boolean(nextPrefs.qualityLockEnabled));
          }
          if (changedKeys.length === 1 && changedKeys[0] === "watchChatCollapsed") {
            if (state.activeTab === "watch") {
              applyWatchChatState(nextPrefs.watchChatCollapsed);
            }
          } else if (changedKeys.length === 1 && changedKeys[0] === "sidebarCollapsed") {
            applySidebarCollapsedState(nextPrefs.sidebarCollapsed);
          } else if (
            changedKeys.length === 1 &&
            (changedKeys[0] === "showScrollbar" || changedKeys[0] === "theme")
          ) {
            if (state.settingsOpen) renderSettingsDrawer();
          } else {
            if (
              state.activeTab === "watch" &&
              prevPrefs.watchChatCollapsed !== nextPrefs.watchChatCollapsed
            ) {
              applyWatchChatState(nextPrefs.watchChatCollapsed);
            }
            const nextView = getCurrentViewState();
            const nextScope = getFetchScopeKey(nextView.region, nextView.language);
            const sidebarCollapsedChanged =
              Boolean(prevPrefs.sidebarCollapsed) !== Boolean(nextPrefs.sidebarCollapsed);
            if (localeChanged) {
              renderSidebar();
            } else if (sidebarCollapsedChanged) {
              applySidebarCollapsedState(nextPrefs.sidebarCollapsed);
            }
            if (prevScope !== nextScope) {
              reloadActiveDiscoveryView();
            } else {
              const mainChanged =
                localeChanged ||
                prevView.region !== nextView.region ||
                prevView.language !== nextView.language ||
                prevView.topLiveMix !== nextView.topLiveMix ||
                prevView.sortBy !== nextView.sortBy ||
                prevView.shelfSortBy !== nextView.shelfSortBy ||
                prevView.gameSortBy !== nextView.gameSortBy ||
                prevView.hide247 !== nextView.hide247;
              if (mainChanged) {
                renderMain();
              }
            }
            if (state.settingsOpen) renderSettingsDrawer();
          }
        }
      }

      if (!changes[HIDDEN_STREAMS_KEY] && !changes[HIDDEN_CHANNELS_KEY]) return;
      const nextStreams = changes[HIDDEN_STREAMS_KEY]
        ? changes[HIDDEN_STREAMS_KEY].newValue || []
        : state.hiddenStreams;
      const nextChannels = changes[HIDDEN_CHANNELS_KEY]
        ? changes[HIDDEN_CHANNELS_KEY].newValue || []
        : state.hiddenChannels;
      const prevStreamKey = state.hiddenStreams.map((s) => s?.videoId || "").join(",");
      const nextStreamKey = nextStreams.map((s) => s?.videoId || "").join(",");
      const prevChanKey = state.hiddenChannels.map((c) => c?.key || "").join(",");
      const nextChanKey = nextChannels.map((c) => c?.key || "").join(",");
      if (prevStreamKey === nextStreamKey && prevChanKey === nextChanKey) return;
      syncHiddenState(nextStreams, nextChannels);
      renderSidebar();
      renderMain();
      if (state.settingsOpen) renderSettingsDrawer();
    });
  }

  // Intercept plain left-clicks on in-app stream links in the sidebar
  el.sidebar.addEventListener("click", (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const watchLink = e.target.closest("a[data-watch-vid]");
    if (!watchLink) return;
    const vid = watchLink.dataset.watchVid;
    if (!vid) return;
    e.preventDefault();
    openWatchStream(vid);
  });

  // Delegated main content clicks & inputs
  el.mainContent.addEventListener("click", async (e) => {
    const actionEl = e.target.closest("[data-action]");
    if (!actionEl) {
      if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        const watchLink = e.target.closest("a[data-watch-vid]");
        if (watchLink?.dataset.watchVid) {
          e.preventDefault();
          await openWatchStream(watchLink.dataset.watchVid);
        }
      }
      return;
    }

    const action = actionEl.dataset.action;
    if (action === "open-card-menu") {
      e.preventDefault();
      e.stopPropagation();
      openCardMenu(actionEl.dataset.vid, actionEl);
      return;
    }
    if (action === "click-tag") {
      e.preventDefault();
      e.stopPropagation();
      await handleTagClick(actionEl.dataset.vid, actionEl.dataset.tag);
      return;
    }
    if (action === "toggle-watch-chat") {
      toggleWatchChat();
      return;
    }
    if (action === "toggle-watch-like") {
      await handleWatchLikeAction("LIKE");
      return;
    }
    if (action === "toggle-watch-dislike") {
      await handleWatchLikeAction("DISLIKE");
      return;
    }
    if (action === "toggle-watch-subscribe") {
      await handleWatchSubscribeToggle();
      return;
    }
    if (action === "open-watch-gift") {
      triggerWatchChatGift();
      return;
    }
    if (action === "toggle-watch-about") {
      state.watchAboutExpanded = !state.watchAboutExpanded;
      renderWatchView();
      return;
    }
    if (action === "goto-tab") {
      switchTab(actionEl.dataset.tab);
    } else if (action === "select-shelf") {
      await selectBrowseShelf(actionEl.dataset.shelf);
    } else if (action === "load-more-browse") {
      await loadMoreBrowseShelf();
    } else if (action === "retry-browse") {
      await loadBrowseLive({ force: true });
    } else if (action === "retry-shelf") {
      await selectBrowseShelf(state.activeShelfId, { force: true, updateHistory: false });
    } else if (action === "retry-watch" && state.watchVideoId) {
      await openWatchStream(state.watchVideoId, { force: true, updateHistory: false });
    } else if (action === "retry-subscribed") {
      await loadSubscriptionsData({ force: true });
    } else if (action === "reset-filters") {
      const patch =
        state.activeTab === "browse" && state.activeShelfId === "subscribed"
          ? { hide247: false }
          : { language: "all", hide247: false, topLiveMix: "all" };
      const prevView = getCurrentViewState();
      const prevScope = getFetchScopeKey(prevView.region, prevView.language);
      setViewOverrides(patch);
      syncRouteToHistory({ replace: true });
      const nextView = getCurrentViewState();
      const nextScope = getFetchScopeKey(nextView.region, nextView.language);
      if (prevScope !== nextScope) {
        await reloadActiveDiscoveryView();
      } else {
        renderMain();
      }
    } else if (action === "open-game") {
      const game = state.games.find((g) => g.browseId === actionEl.dataset.gameId);
      if (game) await openGameDetail(game);
    } else if (action === "load-more-games") {
      await loadMoreGames();
    } else if (action === "retry-games") {
      await loadTopGames({ force: true });
    } else if (action === "search-game-fallback") {
      await runLiveSearch(state.gamesFilter);
    } else if (action === "back-to-games") {
      await switchTab("games");
    } else if (action === "load-more-game") {
      await loadMoreGameStreams();
    } else if (action === "retry-game-detail" && state.selectedGame) {
      await openGameDetail(state.selectedGame, { force: true, updateHistory: false });
    } else if (action === "search-game-title" && state.selectedGame) {
      await runLiveSearch(state.selectedGame.title);
    } else if (action === "load-more-search") {
      await loadMoreSearchStreams();
    } else if (action === "retry-search") {
      await runLiveSearch(state.searchQuery, { force: true, updateHistory: false });
    }
  });

  el.mainContent.addEventListener("change", async (e) => {
    const targetId = e.target.id;
    const wasFocused = document.activeElement === e.target;
    const restoreMainControlFocus = () => {
      if (
        wasFocused &&
        !state.settingsOpen &&
        targetId &&
        (!document.activeElement ||
          document.activeElement === document.body ||
          document.activeElement === el.mainContent)
      ) {
        document.getElementById(targetId)?.focus({ preventScroll: true });
      }
    };

    if (targetId === "sortSelect") {
      state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
      const sortKey = isCuratedBrowseShelf() ? "shelfSortBy" : "sortBy";
      setViewOverride(sortKey, e.target.value);
      syncRouteToHistory({ replace: true });
      renderMain();
      restoreMainControlFocus();
    } else if (targetId === "hide247Checkbox") {
      state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
      setViewOverride("hide247", Boolean(e.target.checked));
      syncRouteToHistory({ replace: true });
      renderMain();
    } else if (targetId === "gameSortSelect") {
      setViewOverride("gameSortBy", e.target.value);
      syncRouteToHistory({ replace: true });
      renderMain();
      restoreMainControlFocus();
    } else if (targetId === "topLiveMixSelect") {
      state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
      setViewOverride("topLiveMix", e.target.value);
      syncRouteToHistory({ replace: true });
      renderMain();
      restoreMainControlFocus();
    } else if (targetId === "regionSelect") {
      state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
      const prevView = getCurrentViewState();
      const prevScope = getFetchScopeKey(prevView.region, prevView.language);
      setViewOverride("region", e.target.value);
      syncRouteToHistory({ replace: true });
      const nextView = getCurrentViewState();
      const nextScope = getFetchScopeKey(nextView.region, nextView.language);
      if (prevScope !== nextScope) {
        await reloadActiveDiscoveryView();
      } else {
        renderMain();
      }
      restoreMainControlFocus();
    } else if (targetId === "languageSelect") {
      state.streamRenderLimit = INITIAL_STREAM_RENDER_LIMIT;
      const prevView = getCurrentViewState();
      const prevScope = getFetchScopeKey(prevView.region, prevView.language);
      setViewOverride("language", e.target.value);
      syncRouteToHistory({ replace: true });
      const nextView = getCurrentViewState();
      const nextScope = getFetchScopeKey(nextView.region, nextView.language);
      if (prevScope !== nextScope) {
        await reloadActiveDiscoveryView();
      } else {
        renderMain();
      }
      restoreMainControlFocus();
    }
  });

  // Intent-based hover (120ms dwell) and pointerdown prefetching for browse shelf pills.
  let pillHoverTimer = null;
  let pillHoverEl = null;
  el.mainContent.addEventListener(
    "pointerover",
    (e) => {
      const pill = e.target.closest?.('button.pill[data-action="select-shelf"]');
      if (!pill || pill === pillHoverEl || pill.classList.contains("active")) return;
      pillHoverEl = pill;
      if (pillHoverTimer) clearTimeout(pillHoverTimer);
      const targetShelf = pill.dataset.shelf || "";
      if (!targetShelf) return;
      pillHoverTimer = setTimeout(() => {
        pillHoverTimer = null;
        if (pillHoverEl === pill && pill.isConnected) {
          prefetchBrowseTarget({ shelfId: targetShelf });
        }
      }, 120);
    },
    { passive: true }
  );
  el.mainContent.addEventListener(
    "pointerout",
    (e) => {
      if (!pillHoverEl) return;
      const related = e.relatedTarget;
      if (related && pillHoverEl.contains(related)) return;
      pillHoverEl = null;
      if (pillHoverTimer) {
        clearTimeout(pillHoverTimer);
        pillHoverTimer = null;
      }
    },
    { passive: true }
  );
  el.mainContent.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0) return;
      const pill = e.target.closest?.('button.pill[data-action="select-shelf"]');
      if (!pill || pill.classList.contains("active")) return;
      if (pillHoverTimer) {
        clearTimeout(pillHoverTimer);
        pillHoverTimer = null;
      }
      const targetShelf = pill.dataset.shelf || "";
      if (targetShelf) {
        prefetchBrowseTarget({ shelfId: targetShelf });
      }
    },
    { passive: true }
  );

  let gamesFilterDebounceTimer = null;
  el.mainContent.addEventListener("input", (e) => {
    if (e.target.id === "gamesFilterInput") {
      if (e.isComposing) return;
      state.gamesFilter = e.target.value;
      if (gamesFilterDebounceTimer) clearTimeout(gamesFilterDebounceTimer);
      gamesFilterDebounceTimer = setTimeout(() => {
        gamesFilterDebounceTimer = null;
        if (state.activeTab === "games") {
          renderBrowseGamesView({ filterOnly: true });
        }
      }, 60);
    }
  });

  el.mainContent.addEventListener("compositionend", (e) => {
    if (e.target.id === "gamesFilterInput") {
      if (gamesFilterDebounceTimer) {
        clearTimeout(gamesFilterDebounceTimer);
        gamesFilterDebounceTimer = null;
      }
      state.gamesFilter = e.target.value;
      renderBrowseGamesView({ filterOnly: true });
    }
  });
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

let appBooted = false;

export async function bootApp({ initialStorage = null, storagePromise = null } = {}) {
  if (appBooted) return;
  appBooted = true;

  bindDomRefs();
  if (!el.mainContent || !el.sidebar) {
    appBooted = false;
    return;
  }

  let initial;
  if (initialStorage && typeof initialStorage === "object") {
    // Parse synchronously so translations, sidebar, and SWR cards mount before the first await.
    initial = parseInitialStorageState(initialStorage);
  } else {
    const preloadedRaw = storagePromise ? await storagePromise.catch(() => null) : null;
    initial = await loadInitialStorageState(preloadedRaw);
  }

  if (initial.session) {
    hydrateSessionState(initial.session);
  }
  if (initial.needsRegionMigrationPersist) {
    ensureRegionDefaultMigrated().catch(() => {});
  }

  state.initialHomeCache =
    initial.homeCache && typeof initial.homeCache === "object" ? { ...initial.homeCache } : {};
  setGameSlugCacheFromObject(initial.gameSlugs);
  state.prefs = initial.prefs;
  setLocalePreference(initial.prefs.locale);
  applyStaticTranslations();
  applyTheme(initial.prefs.theme);
  applyScrollbarState(initial.prefs.showScrollbar);

  const navType = getNavigationType();
  const isReload = navType === "reload";
  state.viewOverrides = navType === "back_forward"
    ? extractViewOverridesFromHistoryState(history.state, initial.prefs)
    : {};
  syncViewState();
  syncHiddenState(initial.hiddenStreams, initial.hiddenChannels);
  wireEvents();

  // Paint sidebar immediately from SWR snapshot (< 5 min) if available; stagger network fetch below
  // so 2MB FEsubscriptions never contends with initial browse cards on HTTP/3.
  const subsSnapshot = extractSubsSnapshot(initial.subsCache);
  const subsNeedsFetch =
    !subsSnapshot ||
    subsSnapshot.loggedIn === null ||
    isReload ||
    subsSnapshot.ageMs > SWR_REVALIDATE_AFTER_MS;
  const subsSilent = Boolean(subsSnapshot && subsSnapshot.loggedIn !== null);
  if (subsSilent) {
    state.ytSubsLoggedIn = subsSnapshot.loggedIn;
    state.ytSubsLiveStreams = subsSnapshot.liveStreams;
    state.subsError = "";
    state.sidebarLoading = false;
  }
  renderSidebar();

  // Start the active route FIRST so its InnerTube Wave 1 request gets first priority on the connection.
  const initialRoute = parseRouteFromLocation();
  const isInitialBrowse = !initialRoute || initialRoute.tab === "browse";
  const initialShelfId = isInitialBrowse ? initialRoute?.shelfId || "recommended" : "";
  const isInitialSubscribed = isInitialBrowse && initialShelfId === "subscribed";
  const isInitialGames = initialRoute?.tab === "games";

  const { region, language } = getCurrentFilterParams();
  const scopeKey = getFetchScopeKey(region, language);

  let routeTask;
  if (isInitialBrowse && initialShelfId === "all") {
    const homeSnapshot = extractHomeSnapshot(initial.homeCache, scopeKey, { shelfId: "all" });
    if (homeSnapshot && homeSnapshot.streams.length > 0) {
      state.activeTab = "browse";
      state.activeShelfId = "all";
      state.browseShelves = homeSnapshot.shelves.length > 0 ? homeSnapshot.shelves : getCoreShelves();
      state.browseAllStreams = homeSnapshot.streams;
      state.browseScopeKey = scopeKey;
      state.browseLoading = false;
      state.topLiveHasMore = true;
      state.topLiveEnriching = true;
      state.browseError = "";
      if (homeSnapshot.games.length > 0) {
        state.games = homeSnapshot.games;
        state.gamesScopeKey = scopeKey;
        cacheGamesBySlug(homeSnapshot.games);
      }
      syncRouteToHistory({ replace: true });
      renderMain();
      routeTask = loadBrowseLive({ force: isReload, silent: true });
    } else {
      routeTask = applyRoute(initialRoute, { updateHistory: true, replace: true });
    }
  } else if (isInitialBrowse && initialShelfId && initialShelfId !== "subscribed") {
    const homeSnapshot = extractHomeSnapshot(initial.homeCache, scopeKey, { shelfId: initialShelfId });
    if (homeSnapshot && homeSnapshot.streams.length > 0) {
      state.activeTab = "browse";
      state.activeShelfId = initialShelfId;
      state.browseShelves = homeSnapshot.shelves.length > 0 ? homeSnapshot.shelves : getCoreShelves();
      state.shelfStreams.set(initialShelfId, {
        streams: homeSnapshot.streams,
        pagination: null,
        hasMore: true
      });
      state.browseScopeKey = scopeKey;
      state.browseLoading = false;
      state.browseError = "";
      if (homeSnapshot.games.length > 0) {
        state.games = homeSnapshot.games;
        state.gamesScopeKey = scopeKey;
        cacheGamesBySlug(homeSnapshot.games);
      }
      syncRouteToHistory({ replace: true });
      renderMain();
      routeTask = selectBrowseShelf(initialShelfId, {
        force: isReload,
        silent: true,
        revalidate: true,
        updateHistory: false
      });
    } else {
      routeTask = applyRoute(initialRoute, { updateHistory: true, replace: true });
    }
  } else if (isInitialGames) {
    const gamesSnapshot = extractGamesSnapshot(initial.homeCache, scopeKey);
    if (gamesSnapshot && gamesSnapshot.games.length > 0) {
      state.activeTab = "games";
      state.games = gamesSnapshot.games;
      state.gamesContinuation = null;
      state.gamesScopeKey = scopeKey;
      state.gamesLoading = false;
      state.gamesError = "";
      cacheGamesBySlug(gamesSnapshot.games);
      syncRouteToHistory({ replace: true });
      renderMain();
      routeTask = loadTopGames({ force: isReload, silent: true });
    } else {
      routeTask = applyRoute(initialRoute, { updateHistory: true, replace: true });
    }
  } else {
    routeTask = applyRoute(initialRoute, { updateHistory: true, replace: true });
  }

  let subsTask = Promise.resolve();
  if (subsNeedsFetch) {
    if (isInitialSubscribed) {
      subsTask = loadSubscriptionsData({ force: isReload, silent: subsSilent });
    } else {
      subsTask = new Promise((resolve) => {
        setTimeout(() => {
          loadSubscriptionsData({ force: isReload, silent: subsSilent }).then(resolve, resolve);
        }, 120);
      });
    }
  }

  await Promise.allSettled([subsTask, routeTask]);
  state.lastRefreshedAt = Date.now();
}

if (!globalThis.__ytLiveTakeoverBooted && document.getElementById("brandBtn")) {
  bootApp();
}
