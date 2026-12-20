// Pure client-side YouTube Live & InnerTube data layer.
// Uses the browser's existing youtube.com session (zero servers, zero API keys).

const YT_BASE = "https://www.youtube.com";
const DEFAULT_CLIENT_VERSION = "2.20261210.10.00";

const LIVE_HUB_BROWSE_ID = "UC4R8DWoMoI7CAwX8_LjQHig";
const GAMING_HUB_BROWSE_ID = "UCOpNcN46UbXVtpKMrmU4Abg";
const SPORTS_HUB_BROWSE_ID = "UCEgdi0XIXXZ-qJOFPf4JSKw";

const LIVE_SHELF_PARAMS = {
  recommended: "EgdsaXZldGFikgEDCKEK",
  gaming: "EgdsaXZldGFikgEDCJ8K",
  sports: "EgdsaXZldGFikgEDCKAK",
  news: "EgdsaXZldGFikgEDCKUK"
};

export const CORE_SHELVES = [
  {
    id: "recommended",
    label: "Recommended Live",
    rawTitle: "Recommended Live",
    browseId: LIVE_HUB_BROWSE_ID,
    params: LIVE_SHELF_PARAMS.recommended,
    isGaming: false,
    streams: []
  },
  {
    id: "gaming",
    label: "Gaming",
    rawTitle: "Gaming",
    browseId: LIVE_HUB_BROWSE_ID,
    params: LIVE_SHELF_PARAMS.gaming,
    isGaming: true,
    streams: []
  },
  {
    id: "sports",
    label: "Sports",
    rawTitle: "Sports",
    browseId: LIVE_HUB_BROWSE_ID,
    params: LIVE_SHELF_PARAMS.sports,
    isGaming: false,
    streams: []
  },
  {
    id: "news",
    label: "News",
    rawTitle: "News",
    browseId: LIVE_HUB_BROWSE_ID,
    params: LIVE_SHELF_PARAMS.news,
    isGaming: false,
    streams: []
  },
  { id: "music", label: "Music", rawTitle: "Music", browseId: "", params: "", isGaming: false, streams: [] },
  { id: "irl", label: "IRL", rawTitle: "IRL", browseId: "", params: "", isGaming: false, streams: [] },
  { id: "podcasts", label: "Podcasts", rawTitle: "Podcasts", browseId: "", params: "", isGaming: false, streams: [] }
];

export function getCoreShelves() {
  return CORE_SHELVES.map((s) => ({ ...s, streams: [] }));
}

const GAMING_LIVE_PARAMS = "EgRsaXZl";
const GAMING_GAMES_PARAMS = "EgVnYW1lcw==";
const SPORTS_LIVE_PARAMS = "EglzcG9ydHN0YWKSAQMI3Qk=";
const SEARCH_LIVE_RELEVANCE_PARAMS = "EgJAAQ==";
const SEARCH_LIVE_VIEWERS_PARAMS = "CAMSAkAB";
const CHANNEL_VIDEOS_PARAMS = "EgZ2aWRlb3PyBgQKAjoA";
const CHANNEL_STREAMS_PARAMS = "EgdzdHJlYW1z8gYECgJ6AA==";

export const REGION_OPTIONS = [
  { code: "AUTO", label: "My Region" },
  { code: "ALL", label: "Worldwide" },
  { code: "US", label: "United States" },
  { code: "GB", label: "United Kingdom" },
  { code: "AU", label: "Australia" },
  { code: "CA", label: "Canada" },
  { code: "JP", label: "Japan" },
  { code: "KR", label: "South Korea" },
  { code: "BR", label: "Brazil" },
  { code: "DE", label: "Germany" },
  { code: "FR", label: "France" },
  { code: "ES", label: "Spain" },
  { code: "MX", label: "Mexico" },
  { code: "IN", label: "India" },
  { code: "ID", label: "Indonesia" },
  { code: "TH", label: "Thailand" },
  { code: "VN", label: "Vietnam" },
  { code: "TW", label: "Taiwan" },
  { code: "PH", label: "Philippines" },
  { code: "PL", label: "Poland" },
  { code: "TR", label: "Turkey" }
];

export const LANGUAGE_OPTIONS = [
  { code: "all", label: "All Languages" },
  { code: "en", label: "English" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "es", label: "Spanish" },
  { code: "pt", label: "Portuguese" },
  { code: "zh", label: "Chinese" },
  { code: "ru", label: "Russian" },
  { code: "de", label: "German" },
  { code: "fr", label: "French" },
  { code: "id", label: "Indonesian" },
  { code: "th", label: "Thai" },
  { code: "vi", label: "Vietnamese" },
  { code: "hi", label: "Hindi" },
  { code: "ar", label: "Arabic" },
  { code: "tr", label: "Turkish" },
  { code: "pl", label: "Polish" }
];

const LANG_REGIONS = {
  en: ["US", "GB", "AU", "CA"],
  ja: ["JP"],
  ko: ["KR"],
  es: ["MX", "ES", "US"],
  pt: ["BR"],
  zh: ["TW", "HK"],
  ru: ["US", "DE"],
  de: ["DE"],
  fr: ["FR", "CA"],
  id: ["ID"],
  th: ["TH"],
  vi: ["VN"],
  hi: ["IN"],
  ar: ["SA", "EG"],
  tr: ["TR"],
  pl: ["PL"]
};

const GLOBAL_SPREAD_REGIONS = ["US", "GB", "JP", "BR", "DE", "IN"];

const MIN_REGIONAL_NEWS_STREAMS = 8;

const NEWS_BACKFILL_REGIONS = {
  AU: ["GB", "US"],
  CA: ["US", "GB"],
  NZ: ["AU", "GB", "US"],
  IE: ["GB", "US"],
  SG: ["GB", "US"],
  ZA: ["GB", "US"],
  GB: ["US", "AU"],
  US: ["GB", "CA"],
  ES: ["MX", "US"],
  MX: ["ES", "US"],
  AR: ["MX", "ES"],
  CO: ["MX", "ES"],
  CL: ["MX", "ES"],
  PE: ["MX", "ES"],
  PT: ["BR"],
  AT: ["DE"],
  CH: ["DE"],
  BE: ["FR", "DE"],
  HK: ["TW"]
};

const LOCALIZED_NEWS_SEARCH_BY_REGION = {
  JP: "ライブ ニュース",
  KR: "실시간 뉴스 라이브",
  BR: "notícias ao vivo",
  DE: "nachrichten live",
  FR: "actualités en direct",
  ES: "noticias en vivo",
  MX: "noticias en vivo",
  IN: "live news india",
  ID: "berita live",
  TH: "ข่าวสด",
  VN: "tin tức trực tiếp",
  TW: "新聞 直播",
  PH: "philippines news live",
  PL: "wiadomości na żywo",
  TR: "canlı haber"
};

const LOCALIZED_NEWS_SEARCH_BY_LANG = {
  ja: "ライブ ニュース",
  ko: "실시간 뉴스 라이브",
  pt: "notícias ao vivo",
  de: "nachrichten live",
  fr: "actualités en direct",
  es: "noticias en vivo",
  hi: "live news india",
  id: "berita live",
  th: "ข่าวสด",
  vi: "tin tức trực tiếp",
  zh: "新聞 直播",
  pl: "wiadomości na żywo",
  tr: "canlı haber"
};

const EXTRA_CATEGORY_SEARCHES = {
  news: [
    { query: "live news", label: "News", sortByViewers: false },
    { query: "breaking news live", label: "News", sortByViewers: false }
  ],
  music: [
    { query: "live music", label: "Music", sortByViewers: false },
    { query: "concert live", label: "Music", sortByViewers: false },
    { query: "dj set live", label: "Music", sortByViewers: false }
  ],
  irl: [
    { query: "irl live", label: "IRL", sortByViewers: false },
    { query: "live vlog", label: "IRL", sortByViewers: false },
    { query: "walking live", label: "IRL", sortByViewers: false }
  ],
  podcasts: [
    { query: "live podcast", label: "Podcasts", sortByViewers: false },
    { query: "podcast live", label: "Podcasts", sortByViewers: false },
    { query: "talk show live", label: "Podcasts", sortByViewers: false }
  ]
};

const LOCALIZED_CATEGORY_SEARCHES = {
  JP: {
    music: [
      { query: "ライブ 音楽 弾き語り", label: "Music", sortByViewers: false },
      { query: "歌枠 ライブ配信", label: "Music", sortByViewers: false }
    ],
    irl: [
      { query: "雑談 ライブ配信", label: "IRL", sortByViewers: false },
      { query: "外配信 ライブ", label: "IRL", sortByViewers: false }
    ],
    podcasts: [
      { query: "ラジオ ライブ配信", label: "Podcasts", sortByViewers: false },
      { query: "ポッドキャスト ライブ", label: "Podcasts", sortByViewers: false }
    ]
  },
  KR: {
    music: [
      { query: "라이브 음악 노래", label: "Music", sortByViewers: false },
      { query: "버스킹 라이브", label: "Music", sortByViewers: false }
    ],
    irl: [
      { query: "소통 라이브 방송", label: "IRL", sortByViewers: false },
      { query: "야외 방송 라이브", label: "IRL", sortByViewers: false }
    ],
    podcasts: [
      { query: "팟캐스트 라이브", label: "Podcasts", sortByViewers: false },
      { query: "라디오 실시간", label: "Podcasts", sortByViewers: false }
    ]
  },
  BR: {
    music: [
      { query: "música ao vivo show", label: "Music", sortByViewers: false },
      { query: "dj ao vivo", label: "Music", sortByViewers: false }
    ],
    irl: [
      { query: "irl ao vivo", label: "IRL", sortByViewers: false },
      { query: "ao vivo conversando", label: "IRL", sortByViewers: false }
    ],
    podcasts: [
      { query: "podcast ao vivo", label: "Podcasts", sortByViewers: false },
      { query: "mesa redonda ao vivo", label: "Podcasts", sortByViewers: false }
    ]
  },
  ES: {
    music: [
      { query: "música en vivo concierto", label: "Music", sortByViewers: false },
      { query: "dj en vivo", label: "Music", sortByViewers: false }
    ],
    irl: [
      { query: "irl en vivo", label: "IRL", sortByViewers: false },
      { query: "charlando en vivo", label: "IRL", sortByViewers: false }
    ],
    podcasts: [
      { query: "podcast en vivo", label: "Podcasts", sortByViewers: false },
      { query: "radio en vivo", label: "Podcasts", sortByViewers: false }
    ]
  },
  MX: {
    music: [
      { query: "música en vivo concierto", label: "Music", sortByViewers: false },
      { query: "dj en vivo", label: "Music", sortByViewers: false }
    ],
    irl: [
      { query: "irl en vivo", label: "IRL", sortByViewers: false },
      { query: "charlando en vivo", label: "IRL", sortByViewers: false }
    ],
    podcasts: [
      { query: "podcast en vivo", label: "Podcasts", sortByViewers: false },
      { query: "radio en vivo", label: "Podcasts", sortByViewers: false }
    ]
  },
  DE: {
    music: [{ query: "live musik konzert", label: "Music", sortByViewers: false }],
    irl: [{ query: "irl livestream deutsch", label: "IRL", sortByViewers: false }],
    podcasts: [{ query: "podcast live deutsch", label: "Podcasts", sortByViewers: false }]
  },
  FR: {
    music: [{ query: "musique en direct concert", label: "Music", sortByViewers: false }],
    irl: [{ query: "irl en direct", label: "IRL", sortByViewers: false }],
    podcasts: [{ query: "podcast en direct", label: "Podcasts", sortByViewers: false }]
  }
};

function getLocalizedNewsQuery(countryCode, language) {
  if (language && language !== "all" && LOCALIZED_NEWS_SEARCH_BY_LANG[language]) {
    return LOCALIZED_NEWS_SEARCH_BY_LANG[language];
  }
  if (countryCode && LOCALIZED_NEWS_SEARCH_BY_REGION[countryCode]) {
    return LOCALIZED_NEWS_SEARCH_BY_REGION[countryCode];
  }
  return "live news";
}

function getCategorySearchSpecs(shelfId, countryCode, language) {
  const base = EXTRA_CATEGORY_SEARCHES[shelfId] || [];
  let regionKey = countryCode;
  if (language && language !== "all") {
    const langRegion = LANG_REGIONS[language]?.[0] || "";
    if (langRegion && LOCALIZED_CATEGORY_SEARCHES[langRegion]?.[shelfId]) {
      regionKey = langRegion;
    } else if (language === "en") {
      return base;
    }
  }
  const localized = regionKey ? LOCALIZED_CATEGORY_SEARCHES[regionKey]?.[shelfId] : null;
  if (Array.isArray(localized) && localized.length > 0) {
    return [...localized, ...base.slice(0, 1)];
  }
  return base;
}

const TOP_LIVE_NONGAMING_SEARCHES = [
  { query: "live", label: "Live", sortByViewers: true },
  { query: "live news", label: "News", sortByViewers: true },
  { query: "live music", label: "Music", sortByViewers: true },
  { query: "irl live", label: "IRL", sortByViewers: true },
  { query: "podcast live", label: "Podcasts", sortByViewers: true }
];

const sessionState = {
  bootstrapped: false,
  htmlBootstrapped: false,
  glKnown: false,
  loggedIn: null,
  clientVersion: DEFAULT_CLIENT_VERSION,
  visitorData: "",
  authUser: "0",
  pageId: "",
  gl: "US",
  hl: "en"
};

let bootstrapPromise = null;
let authCheckPromise = null;
let beforeInnerTubeHook = null;
let customSapisidProvider = null;
let onSessionUpdatedHook = null;
let lastPersistedSessionSig = "";

// Short-TTL shard cache + inflight dedupe for cross-view InnerTube reuse (Recommended <-> Top Live <-> Gaming <-> Sports <-> News <-> Games).
const SHARD_CACHE_TTL_MS = 45_000;
const SHARD_CACHE_MAX_ENTRIES = 120;
const HUB_CHECK_CACHE_TTL_MS = 300_000;
const INNERTUBE_TIMEOUT_MS = 15_000;
const HTML_FETCH_TIMEOUT_MS = 20_000;

let shardCacheEpoch = 0;
const shardCache = new Map();
const shardInFlight = new Map();
const pendingWave1Stragglers = new Map();
const pendingShelfRuns = new Map();
const pendingGameRuns = new Map();
let nextWave1RunId = 1;

function createTimeoutSignal(ms) {
  return typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(ms) : undefined;
}

function normalizeShardGl(gl) {
  if (gl && gl !== "AUTO" && gl !== "ALL") return gl;
  return sessionState.glKnown ? sessionState.gl : "AUTO";
}

function cloneStreamPageResult(res) {
  if (!res || typeof res !== "object") return res;
  return {
    ...res,
    streams: Array.isArray(res.streams) ? res.streams.map((s) => ({ ...s })) : [],
    continuation: res.continuation ? { ...res.continuation } : null
  };
}

function cloneGamesPageResult(res) {
  if (!res || typeof res !== "object") return res;
  return {
    ...res,
    games: Array.isArray(res.games) ? res.games.map((g) => ({ ...g })) : [],
    continuation: res.continuation ? { ...res.continuation } : null
  };
}

function setShardCacheEntry(key, value, ttlMs) {
  const now = Date.now();
  if (shardCache.size >= SHARD_CACHE_MAX_ENTRIES && !shardCache.has(key)) {
    for (const [k, entry] of shardCache.entries()) {
      if (now >= entry.expiresAt) shardCache.delete(k);
    }
    while (shardCache.size >= SHARD_CACHE_MAX_ENTRIES) {
      const oldestKey = shardCache.keys().next().value;
      if (oldestKey === undefined) break;
      shardCache.delete(oldestKey);
    }
  }
  shardCache.set(key, { value, expiresAt: now + ttlMs });
}

function runShardCached(key, fn, { force = false, ttlMs = SHARD_CACHE_TTL_MS, clone = null } = {}) {
  const now = Date.now();
  if (!force) {
    const cached = shardCache.get(key);
    if (cached && now < cached.expiresAt) {
      return Promise.resolve(clone ? clone(cached.value) : cached.value);
    }
    if (cached) {
      shardCache.delete(key);
    }
    const existing = shardInFlight.get(key);
    if (existing) {
      return clone ? existing.then(clone) : existing;
    }
  }

  const myEpoch = shardCacheEpoch;
  const promise = Promise.resolve()
    .then(() => fn())
    .then((result) => {
      if (ttlMs > 0 && myEpoch === shardCacheEpoch) {
        setShardCacheEntry(key, result, ttlMs);
      }
      return result;
    })
    .finally(() => {
      if (shardInFlight.get(key) === promise) {
        shardInFlight.delete(key);
      }
    });

  if (!force || !shardInFlight.has(key)) {
    shardInFlight.set(key, promise);
  }
  return clone ? promise.then(clone) : promise;
}

export function clearApiCaches() {
  shardCacheEpoch += 1;
  shardCache.clear();
  shardInFlight.clear();
  pendingWave1Stragglers.clear();
  pendingShelfRuns.clear();
  pendingGameRuns.clear();
  authCheckPromise = null;
  if (typeof videoGameCache !== "undefined") {
    videoGameCache.clear();
  }
}

export function setBeforeInnerTubeHook(fn) {
  beforeInnerTubeHook = typeof fn === "function" ? fn : null;
}

export function setSapisidProvider(fn) {
  customSapisidProvider = typeof fn === "function" ? fn : null;
}

export function setOnSessionUpdated(fn) {
  onSessionUpdatedHook = typeof fn === "function" ? fn : null;
}

function notifySessionUpdated() {
  if (!onSessionUpdatedHook) return;
  const sig = `${sessionState.gl}|${sessionState.glKnown}|${sessionState.clientVersion}|${sessionState.visitorData}|${sessionState.authUser}|${sessionState.pageId}|${sessionState.loggedIn}`;
  if (sig === lastPersistedSessionSig) return;
  lastPersistedSessionSig = sig;
  try {
    onSessionUpdatedHook(getSessionState());
  } catch {
    // ignore
  }
}

export function hydrateSessionState(saved) {
  if (!saved || typeof saved !== "object") return getSessionState();
  if (
    saved.glKnown !== false &&
    typeof saved.gl === "string" &&
    /^[A-Z]{2}$/.test(saved.gl)
  ) {
    sessionState.gl = saved.gl;
    sessionState.glKnown = true;
    sessionState.bootstrapped = true;
  }
  if (typeof saved.clientVersion === "string" && saved.clientVersion) {
    sessionState.clientVersion = saved.clientVersion;
  }
  if (typeof saved.visitorData === "string" && saved.visitorData) {
    sessionState.visitorData = saved.visitorData;
  }
  if (saved.authUser != null && saved.authUser !== "") {
    sessionState.authUser = String(saved.authUser);
  }
  if (typeof saved.pageId === "string") {
    sessionState.pageId = saved.pageId;
  }
  if (typeof saved.loggedIn === "boolean") {
    sessionState.loggedIn = saved.loggedIn;
  }
  return getSessionState();
}

export function mergeSessionState(patch) {
  if (!patch || typeof patch !== "object") return getSessionState();
  if (patch.glKnown && typeof patch.gl === "string" && /^[A-Z]{2}$/.test(patch.gl)) {
    sessionState.gl = patch.gl;
    sessionState.glKnown = true;
  } else if (!sessionState.glKnown && typeof patch.gl === "string" && /^[A-Z]{2}$/.test(patch.gl)) {
    sessionState.gl = patch.gl;
  }
  if (patch.bootstrapped) sessionState.bootstrapped = true;
  if (patch.htmlBootstrapped) sessionState.htmlBootstrapped = true;
  if (typeof patch.clientVersion === "string" && patch.clientVersion) {
    sessionState.clientVersion = patch.clientVersion;
  }
  if (typeof patch.visitorData === "string" && patch.visitorData) {
    sessionState.visitorData = patch.visitorData;
  }
  if (patch.authUser != null && patch.authUser !== "") {
    sessionState.authUser = String(patch.authUser);
  }
  if (typeof patch.pageId === "string") {
    sessionState.pageId = patch.pageId;
  }
  if (typeof patch.loggedIn === "boolean") {
    sessionState.loggedIn = patch.loggedIn;
  }
  return getSessionState();
}

export function resetSessionAuthState() {
  sessionState.loggedIn = null;
  sessionState.htmlBootstrapped = false;
  sessionState.authUser = "0";
  sessionState.pageId = "";
  lastPersistedSessionSig = "";
  clearApiCaches();
}

export function extractGlFromVisitorData(rawVd) {
  if (!rawVd || typeof rawVd !== "string") return "";
  try {
    const decoded = decodeURIComponent(rawVd).replace(/-/g, "+").replace(/_/g, "/");
    const pad = decoded.length % 4 === 0 ? "" : "=".repeat(4 - (decoded.length % 4));
    const bin = atob(decoded + pad);
    const len = bin.length;
    for (let i = 0; i < len - 5; i++) {
      if (
        bin.charCodeAt(i) === 0x32 &&
        bin.charCodeAt(i + 2) === 0x0a &&
        bin.charCodeAt(i + 3) === 0x02
      ) {
        const c1 = bin.charCodeAt(i + 4);
        const c2 = bin.charCodeAt(i + 5);
        if (c1 >= 65 && c1 <= 90 && c2 >= 65 && c2 <= 90) {
          return String.fromCharCode(c1, c2);
        }
      }
    }
  } catch {
    // ignore malformed visitorData
  }
  return "";
}

function captureInnerTubeSession(
  json,
  { isCustomGl = false, hasExplicitGl = false, authenticated = false } = {}
) {
  if (!json || typeof json !== "object") return;
  let changed = false;

  const vd = json?.responseContext?.visitorData;
  if (typeof vd === "string" && vd) {
    if (!isCustomGl && !hasExplicitGl && vd !== sessionState.visitorData) {
      sessionState.visitorData = vd;
      changed = true;
    }
    if (!hasExplicitGl && !isCustomGl) {
      const detectedGl = extractGlFromVisitorData(vd);
      if (detectedGl && (!sessionState.glKnown || detectedGl !== sessionState.gl)) {
        sessionState.gl = detectedGl;
        sessionState.glKnown = true;
        sessionState.bootstrapped = true;
        changed = true;
      }
    }
  }

  const stp = json?.responseContext?.serviceTrackingParams;
  if (Array.isArray(stp)) {
    for (const service of stp) {
      const params = service?.params;
      if (!Array.isArray(params)) continue;
      for (const p of params) {
        if (!p?.key) continue;
        if (p.key === "logged_in") {
          if (p.value === "1" && sessionState.loggedIn !== true) {
            sessionState.loggedIn = true;
            changed = true;
          } else if (
            authenticated &&
            sessionState.htmlBootstrapped &&
            p.value === "0" &&
            sessionState.loggedIn !== false
          ) {
            sessionState.loggedIn = false;
            changed = true;
          }
        } else if (p.key === "cver" && p.value && p.value !== sessionState.clientVersion) {
          sessionState.clientVersion = p.value;
          changed = true;
        }
      }
    }
  }

  if (changed) {
    notifySessionUpdated();
  }
}

// ---------------------------------------------------------------------------
// JSON Extraction & Text/Number Utilities
// ---------------------------------------------------------------------------

export function extractBalancedJson(text, marker, fromIndex = 0) {
  const idx = text.indexOf(marker, fromIndex);
  if (idx === -1) return null;
  let start = idx + marker.length;
  while (start < text.length && /\s/.test(text[start])) {
    start++;
  }
  if (start >= text.length || text[start] !== "{") return null;

  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === '"') inStr = false;
    } else {
      if (ch === '"') {
        inStr = true;
      } else if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(text.slice(start, i + 1));
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

function captureYtCfg(html) {
  let searchFrom = 0;
  let captured = false;
  const pageCfg = {};
  while (true) {
    const idx = html.indexOf("ytcfg.set(", searchFrom);
    if (idx === -1) break;
    const obj = extractBalancedJson(html, "ytcfg.set(", idx);
    searchFrom = idx + 10;
    if (!obj || typeof obj !== "object") continue;
    Object.assign(pageCfg, obj);
    captured = true;
  }
  if (!captured) return;

  if (typeof pageCfg.LOGGED_IN === "boolean") {
    sessionState.loggedIn = pageCfg.LOGGED_IN;
    if (!pageCfg.LOGGED_IN) {
      sessionState.authUser = "0";
      sessionState.pageId = "";
    }
  }
  if (pageCfg.INNERTUBE_CLIENT_VERSION) {
    sessionState.clientVersion = pageCfg.INNERTUBE_CLIENT_VERSION;
  }
  if (pageCfg.VISITOR_DATA) {
    sessionState.visitorData = pageCfg.VISITOR_DATA;
  }
  if (pageCfg.SESSION_INDEX != null) {
    sessionState.authUser = String(pageCfg.SESSION_INDEX);
  }
  if (pageCfg.DELEGATED_SESSION_ID) {
    sessionState.pageId = String(pageCfg.DELEGATED_SESSION_ID);
  } else if (pageCfg.LOGGED_IN === true || pageCfg.SESSION_INDEX != null) {
    sessionState.pageId = "";
  }
  if (pageCfg.GL) {
    sessionState.gl = pageCfg.GL;
    sessionState.glKnown = true;
  }
  if (pageCfg.INNERTUBE_CONTEXT?.client?.clientVersion) {
    sessionState.clientVersion = pageCfg.INNERTUBE_CONTEXT.client.clientVersion;
  }
  if (pageCfg.INNERTUBE_CONTEXT?.client?.gl) {
    sessionState.gl = pageCfg.INNERTUBE_CONTEXT.client.gl;
    sessionState.glKnown = true;
  }
  sessionState.bootstrapped = true;
  sessionState.htmlBootstrapped = true;
  notifySessionUpdated();
}

export function getSessionState() {
  return { ...sessionState };
}

export function getEffectiveRegions(region = "AUTO", language = "all") {
  const localGl = sessionState.glKnown ? sessionState.gl : "";
  if (region && region !== "ALL" && region !== "AUTO") {
    return [region];
  }
  if (region === "AUTO") {
    return [localGl || "AUTO"];
  }

  const out = [];
  const add = (code) => {
    if (code && !out.includes(code)) out.push(code);
  };

  if (language && language !== "all" && LANG_REGIONS[language]) {
    if (language === "en" && localGl) add(localGl);
    for (const r of LANG_REGIONS[language]) add(r);
    return out;
  }

  if (localGl) add(localGl);
  for (const r of GLOBAL_SPREAD_REGIONS) add(r);
  return out;
}

function resolvePrimaryGl(region = "AUTO", language = "all") {
  if (region && region !== "ALL" && region !== "AUTO") {
    return region;
  }
  if (region === "AUTO") {
    return null;
  }
  if (language && language !== "all" && LANG_REGIONS[language]) {
    if (language === "en") {
      return sessionState.glKnown ? sessionState.gl : null;
    }
    return LANG_REGIONS[language][0];
  }
  return sessionState.glKnown ? sessionState.gl : null;
}

function shouldUseHomeAuth(region = "AUTO", targetGl = null) {
  if (region === "AUTO" || !targetGl) return true;
  if (sessionState.glKnown && targetGl === sessionState.gl) return true;
  return false;
}

export function getFetchScopeKey(region = "AUTO", language = "all") {
  const regions = getEffectiveRegions(region, language);
  const langScope = region === "ALL" ? language || "all" : "any";
  return `${region}:${langScope}:${regions.join(",")}`;
}

export function getText(obj) {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  if (typeof obj.simpleText === "string") return obj.simpleText;
  if (typeof obj.content === "string") return obj.content;
  if (Array.isArray(obj.runs)) return obj.runs.map((r) => r.text || "").join("");
  return "";
}

function normalizeUrl(url) {
  if (!url) return "";
  if (url.startsWith("//")) return "https:" + url;
  if (url.startsWith("/")) return YT_BASE + url;
  return url;
}

function pickThumbnailInfo(thumbnails, videoId) {
  if (Array.isArray(thumbnails) && thumbnails.length > 0) {
    const valid = thumbnails
      .filter((t) => t && t.url)
      .map((t) => ({
        url: normalizeUrl(t.url),
        width: Number(t.width) || 0,
        height: Number(t.height) || 0
      }))
      .sort((a, b) => b.width - a.width);

    if (valid.length > 0) {
      const best = valid[0];
      // Pick a widescreen (16:9) compact variant around 320-480px wide for fast 1x loading
      // while avoiding 4:3 letterboxed hqdefault (480x360) thumbnails with black bars.
      const smallCandidates = valid
        .filter((t) => {
          if (t.width < 320 || t.width > 480) return false;
          if (t.height > 0 && t.width / t.height < 1.65) return false;
          return true;
        })
        .sort((a, b) => a.width - b.width);

      const small = smallCandidates[0] || null;
      return {
        thumbnail: best.url,
        thumbnailWidth: best.width || 720,
        thumbnailSmall: small && small.url !== best.url ? small.url : "",
        thumbnailSmallWidth: small && small.url !== best.url ? small.width : 0
      };
    }
  }
  if (videoId) {
    return {
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      thumbnailWidth: 480,
      thumbnailSmall: "",
      thumbnailSmallWidth: 0
    };
  }
  return { thumbnail: "", thumbnailWidth: 0, thumbnailSmall: "", thumbnailSmallWidth: 0 };
}

function pickBestThumbnail(thumbnails, videoId) {
  return pickThumbnailInfo(thumbnails, videoId).thumbnail;
}

export function parseViewerCount(rawText) {
  if (rawText == null) return null;
  const text = String(rawText).trim();
  if (!text) return null;

  const m = text.match(/(\d[\d,.\s]*)(?:\s*([KMB])(?![A-Za-z]))?/i);
  if (!m) return null;

  let numStr = m[1].replace(/\s+/g, "");
  const suffix = (m[2] || "").toUpperCase();

  if (suffix) {
    if (numStr.includes(",") && !numStr.includes(".")) {
      if (/,\d{1,2}$/.test(numStr) && (numStr.match(/,/g) || []).length === 1) {
        numStr = numStr.replace(",", ".");
      } else {
        numStr = numStr.replace(/,/g, "");
      }
    } else {
      numStr = numStr.replace(/,/g, "");
    }
    const base = parseFloat(numStr);
    if (!Number.isFinite(base)) return null;
    const mult = suffix === "B" ? 1e9 : suffix === "M" ? 1e6 : 1e3;
    return Math.round(base * mult);
  }

  const cleanInt = numStr.replace(/[,.]/g, "");
  const parsed = parseInt(cleanInt, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatViewers(count) {
  if (count == null || !Number.isFinite(count)) return "LIVE";
  if (count >= 999_950_000) return `${(count / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (count >= 999_500) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 10_000) return `${Math.round(count / 1_000)}K`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(count);
}

export function formatExactViewers(count) {
  if (count == null || !Number.isFinite(count)) return "Live now";
  return `${count.toLocaleString()} watching`;
}

export function formatUptime(isoStart) {
  if (!isoStart) return "";
  const startMs = Date.parse(isoStart);
  if (!Number.isFinite(startMs)) return "";
  const diffMin = Math.max(0, Math.floor((Date.now() - startMs) / 60_000));
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

const LOOP_247_REGEX =
  /\b(24\s*\/\s*7|24\s*hours?|lofi|lo-fi|relaxing music|sleep music|study music|meditation music|rain sounds|white noise|live cam|webcam|bird feeder|full episodes?|marathon|rerun|re-run|non[\s-]?stop|radio live|beats to relax|chill beats|ambient music)\b/i;

export function isLikely247(stream) {
  if (stream?.isOfficialNews) return false;
  const haystack = `${stream.title || ""} ${stream.channelName || ""}`;
  return LOOP_247_REGEX.test(haystack);
}

// ---------------------------------------------------------------------------
// Language Detection & Filtering
// ---------------------------------------------------------------------------

const EXPLICIT_LANG_TAGS = [
  { code: "en", re: /[\[(]\s*(?:en|eng|english)\s*[\])]/i },
  { code: "ja", re: /[\[(]\s*(?:jp|jpn|ja)\s*[\])]/i },
  { code: "ko", re: /[\[(]\s*(?:kr|kor|ko)\s*[\])]/i },
  { code: "es", re: /[\[(]\s*(?:es|esp|espa[ñn]ol)\s*[\])]/i },
  { code: "pt", re: /[\[(]\s*(?:pt|pt-br|br|portugu[êe]s)\s*[\])]/i },
  { code: "fr", re: /[\[(]\s*(?:fr|fra|fran[çc]ais)\s*[\])]/i },
  { code: "de", re: /[\[(]\s*(?:de|ger|deutsch)\s*[\])]/i },
  { code: "ru", re: /[\[(]\s*(?:ru|rus|ua|ukr)\s*[\])]/i },
  { code: "id", re: /[\[(]\s*(?:id|indo)\s*[\])]/i },
  { code: "th", re: /[\[(]\s*(?:th|thai)\s*[\])]/i },
  { code: "vi", re: /[\[(]\s*(?:vn|vi|viet)\s*[\])]/i },
  { code: "zh", re: /[\[(]\s*(?:cn|tw|hk|zh)\s*[\])]/i },
  { code: "tr", re: /[\[(]\s*(?:tr|tur)\s*[\])]/i },
  { code: "pl", re: /[\[(]\s*(?:pl|pol)\s*[\])]/i }
];

const RE_KANA = /[\u3040-\u309F\u30A0-\u30FF]/g;
const RE_HANGUL = /[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/g;
const RE_HAN = /[\u4E00-\u9FFF]/g;
const RE_CYRILLIC = /[\u0400-\u04FF]/g;
const RE_THAI = /[\u0E00-\u0E7F]/g;
const RE_ARABIC = /[\u0600-\u06FF]/g;
const RE_INDIC = /[\u0900-\u0DFF]/g;
const RE_VIET_DIACRITICS =
  /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/gi;
const RE_LATIN = /[A-Za-z]/g;

const LATIN_LANG_RULES = [
  {
    code: "es",
    strong: /\b(en vivo|en directo|transmitiendo|transmisi[óo]n|jugando|partido|noticias en vivo|espa[ñn]ol|hoy en|viviendo)\b|[ñ¿¡]/gi,
    words: /\b(con|para|por|del|las|los|una|uno|pero|todo|todos|como|ahora|hoy|aqui|aqu[íi]|estamos|vamos|nuevo|nueva|desde|sobre|sin|m[áa]s|qu[ée]|tambi[ée]n|solo|siempre|dia|d[íi]a|noche|finales)\b/gi
  },
  {
    code: "pt",
    strong: /\b(ao vivo|jogando|not[íi]cias|portugu[êe]s|campeonato|assista|transmiss[ãa]o|fazendo|hoje tem|brasil)\b|[ãõ]/gi,
    words: /\b(com|para|pelo|pela|dos|das|uma|voc[êe]|mais|hoje|agora|melhor|estamos|tudo|vamos|novo|nova|aqui|sem|muito|tamb[ée]m|sobre|meu|minha|isso|essa|esse|pra|pro)\b/gi
  },
  {
    code: "fr",
    strong: /\b(en direct|aujourd'hui|fran[çc]ais|actualit[ée]s|regarde|joue [àa]|soir[ée]e|mission)\b|[œç]/gi,
    words: /\b(avec|dans|pour|une|les|des|sur|nous|vous|c'est|est|pas|tout|plus|tr[èe]s|mais|qui|que|mon|mes|notre|votre|fait|sans|sous)\b/gi
  },
  {
    code: "de",
    strong: /\b(deutsch|nachrichten|zocken|spielen|heute|livestream deutsch|gem[üu]tlich|abenteuer)\b|[ß]/gi,
    words: /\b(nicht|und|mit|f[üu]r|eine|einen|einem|wir|wird|jetzt|mein|meine|[üu]ber|der|die|das|den|dem|ist|sind|auch|noch|nur|hier|bei|aus|von|auf)\b/gi
  },
  {
    code: "id",
    strong: /\b(mabar|bermain|siaran langsung|berita hari ini|belajar|nonton bareng|indonesia|bahasa|langsung)\b/gi,
    words: /\b(yang|dan|untuk|dengan|tidak|lagi|baru|bersama|hari|ini|itu|dari|akan|bisa|sudah|kami|kita|anda|saja|buat|sama|kali|tapi|kalau)\b/gi
  },
  {
    code: "tr",
    strong: /\b(canl[ıi]|yay[ıi]n|haber|t[üu]rkiye|ma[çc][ıi]|izle|oyun|sohbet)\b|[ğışİ]/g,
    words: /\b(ile|i[çc]in|ve|bir|bu|da|de|olarak|son|dakika|g[üu]ndem|yeni|canli|yayin)\b/gi
  },
  {
    code: "pl",
    strong: /\b(na [żz]ywo|polska|gramy|wiadomo[śs]ci|dzisiaj|transmisja)\b|[ąćęłńśźż]/gi,
    words: /\b(jest|si[ęe]|nie|tak|dla|przez|oraz|jako|tylko|teraz|tutaj|bardzo|wszystko|zobacz)\b/gi
  },
  {
    code: "hi",
    strong: /\b(samachar|khabar|aaj tak|abp news|bharat|hindustan|bhajan|katha|satsang|kirtan|pravachan|namaz|ramayan|mahabharat|hinglish)\b/gi,
    words: /\b(hai|hain|mein|aur|nahi|kya|kaise|abhi|dekho|dekhiye|aaj|kal|sab|hum|tum|bhai|yaar|se|ka|ki|ke)\b/gi
  }
];

function countMatches(text, re) {
  re.lastIndex = 0;
  let count = 0;
  while (re.exec(text) !== null) {
    count++;
    if (re.lastIndex === 0) break;
  }
  return count;
}

function countScriptsSinglePass(s) {
  let kana = 0;
  let hangul = 0;
  let han = 0;
  let cyrillic = 0;
  let thai = 0;
  let arabic = 0;
  let indic = 0;
  let latin = 0;
  let hasNonAscii = false;

  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 128) {
      if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
        latin++;
      }
      continue;
    }
    hasNonAscii = true;
    if (c >= 0x3040 && c <= 0x30ff) kana++;
    else if ((c >= 0xac00 && c <= 0xd7af) || (c >= 0x1100 && c <= 0x11ff) || (c >= 0x3130 && c <= 0x318f)) hangul++;
    else if (c >= 0x4e00 && c <= 0x9fff) han++;
    else if (c >= 0x0400 && c <= 0x04ff) cyrillic++;
    else if (c >= 0x0e00 && c <= 0x0e7f) thai++;
    else if (c >= 0x0600 && c <= 0x06ff) arabic++;
    else if (c >= 0x0900 && c <= 0x0dff) indic++;
  }

  return { kana, hangul, han, cyrillic, thai, arabic, indic, latin, hasNonAscii };
}

function detectLanguageInText(text) {
  const s = (text || "").trim();
  if (!s) return { code: "", source: "" };

  if (s.includes("[") || s.includes("(")) {
    for (const tag of EXPLICIT_LANG_TAGS) {
      if (tag.re.test(s)) return { code: tag.code, source: "tag" };
    }
  }

  const { kana, hangul, han, cyrillic, thai, arabic, indic, latin, hasNonAscii } =
    countScriptsSinglePass(s);

  if (kana >= 2 || (kana >= 1 && han >= 1)) return { code: "ja", source: "script" };
  if (hangul >= 2) return { code: "ko", source: "script" };
  if (han >= 2 && kana === 0 && hangul === 0) return { code: "zh", source: "script" };
  if (thai >= 3) return { code: "th", source: "script" };
  if (arabic >= 3) return { code: "ar", source: "script" };
  if (indic >= 3) return { code: "hi", source: "script" };
  const viet = hasNonAscii ? countMatches(s, RE_VIET_DIACRITICS) : 0;
  if (viet >= 2 || /\b(tr[ựụ]c ti[ếê]p|li[êe]n qu[âa]n|vi[ệe]t nam)\b/i.test(s)) {
    return { code: "vi", source: "script" };
  }
  // Leave Cyrillic eligible for CLD refinement (e.g. Russian vs Ukrainian vs Serbian)
  if (cyrillic >= 3) return { code: "ru", source: "heuristic" };

  if (latin < 3) return { code: "", source: "" };

  let bestLang = "";
  let bestScore = 0;
  for (const rule of LATIN_LANG_RULES) {
    const strongHits = countMatches(s, rule.strong);
    const wordHits = countMatches(s, rule.words);
    const score = strongHits * 3 + wordHits;
    if (score >= 3 && score > bestScore) {
      bestScore = score;
      bestLang = rule.code;
    }
  }
  if (bestLang) return { code: bestLang, source: "heuristic" };

  return { code: "en", source: "heuristic" };
}

export function detectStreamLanguage(stream) {
  if (!stream) return "en";
  if (stream.lang) return stream.lang;

  const titleRes = detectLanguageInText(stream.title || "");
  if (titleRes.code && (titleRes.source === "tag" || titleRes.code !== "en")) {
    stream.lang = titleRes.code;
    stream.langSource = titleRes.source;
    return stream.lang;
  }

  // If title has strong Latin text, keep English even if channel name has JP/other subtitle.
  if (titleRes.code === "en") {
    const titleLatin = countMatches(stream.title || "", RE_LATIN);
    if (titleLatin >= 6) {
      stream.lang = "en";
      stream.langSource = titleRes.source;
      return "en";
    }
  }

  const channelRes = detectLanguageInText(stream.channelName || "");
  stream.lang = channelRes.code || titleRes.code || "en";
  stream.langSource = channelRes.code ? channelRes.source : titleRes.source || "heuristic";
  return stream.lang;
}

const cldCache = new Map();
const CLD_CACHE_LIMIT = 5000;

function cleanTextForCld(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/[#@][\w-]+/g, (m) => m.slice(1))
    .replace(/[\[\]()|•·]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeCldCode(rawCode) {
  if (!rawCode) return "";
  const lower = String(rawCode).trim().toLowerCase();
  if (!lower || lower === "und") return "";
  // Handles regional and script subtags such as zh-Hant, pt-BR, hi-Latn, en-US
  return lower.split("-")[0];
}

function shouldProxyViaBackground() {
  return (
    globalThis.location?.protocol !== "chrome-extension:" &&
    typeof globalThis.chrome?.runtime?.sendMessage === "function"
  );
}

function sendBackgroundMessage(message) {
  return new Promise((resolve, reject) => {
    try {
      globalThis.chrome.runtime.sendMessage(message, (response) => {
        const lastErr = globalThis.chrome?.runtime?.lastError;
        if (lastErr) {
          reject(new Error(lastErr.message || "Extension messaging failed"));
          return;
        }
        resolve(response);
      });
    } catch (err) {
      reject(err);
    }
  });
}

async function callBackgroundApi(method, args = [], options = {}) {
  const resp = await sendBackgroundMessage({
    type: "YT_API_CALL",
    method,
    args,
    ...options
  });
  if (resp?.session) {
    mergeSessionState(resp.session);
  }
  if (!resp?.ok) {
    const err = new Error(resp?.error || `Background API ${method} failed`);
    if (resp?.code) err.code = resp.code;
    throw err;
  }
  return resp.result;
}

export async function clearBackgroundCache() {
  clearApiCaches();
  if (!shouldProxyViaBackground()) return;
  try {
    await sendBackgroundMessage({ type: "YT_CLEAR_CACHE" });
  } catch {
    // ignore
  }
}

function parseCldResult(res) {
  if (!res || !Array.isArray(res.languages) || res.languages.length === 0) {
    return null;
  }
  const sorted = [...res.languages].sort((a, b) => (b.percentage || 0) - (a.percentage || 0));
  const top = sorted[0];
  const base = normalizeCldCode(top?.language);
  const pct = top?.percentage || 0;
  const reliable = Boolean(res.isReliable);

  // Only trust CLD when Chrome marks the result reliable, since CLD can emit
  // percentage: 100 with isReliable: false on short/all-caps gaming titles.
  if (base && reliable && pct >= 60) {
    return base;
  }
  return null;
}

function chromeDetectLanguage(text) {
  const api = globalThis.chrome?.i18n?.detectLanguage;
  if (typeof api === "function") {
    return new Promise((resolve) => {
      try {
        api.call(globalThis.chrome.i18n, text, (result) => {
          if (globalThis.chrome?.runtime?.lastError) {
            resolve(null);
            return;
          }
          resolve(result || null);
        });
      } catch {
        resolve(null);
      }
    });
  }
  if (shouldProxyViaBackground()) {
    return sendBackgroundMessage({ type: "YT_DETECT_LANGUAGES", texts: [text] })
      .then((resp) => (resp?.ok && Array.isArray(resp.results) ? resp.results[0] || null : null))
      .catch(() => null);
  }
  return Promise.resolve(null);
}

async function detectWithCld(rawText) {
  const cleaned = cleanTextForCld(rawText);
  if (cleaned.length < 4) return null;

  if (cldCache.has(cleaned)) {
    return cldCache.get(cleaned);
  }

  const pendingPromise = (async () => {
    try {
      const res = await chromeDetectLanguage(cleaned);
      const detected = parseCldResult(res);
      cldCache.set(cleaned, detected);
      return detected;
    } catch {
      cldCache.delete(cleaned);
      return null;
    }
  })();

  if (cldCache.size >= CLD_CACHE_LIMIT) {
    cldCache.clear();
  }
  cldCache.set(cleaned, pendingPromise);
  return pendingPromise;
}

export async function enrichStreamsLanguage(streams) {
  if (!Array.isArray(streams) || streams.length === 0) return streams;
  const directCld = typeof globalThis.chrome?.i18n?.detectLanguage === "function";
  const proxyCld = !directCld && shouldProxyViaBackground();
  if (!directCld && !proxyCld) {
    for (const s of streams) detectStreamLanguage(s);
    return streams;
  }

  const pending = [];
  for (const s of streams) {
    if (!s) continue;
    detectStreamLanguage(s);
    if (s.langSource === "tag" || s.langSource === "script" || s.langSource === "cld") {
      continue;
    }
    pending.push(s);
  }

  const chunkSize = 64;
  for (let i = 0; i < pending.length; i += chunkSize) {
    const batch = pending.slice(i, i + chunkSize);

    if (proxyCld) {
      const inputs = batch.map((s) => {
        const title = s.title || "";
        const titleLetters = countMatches(title, RE_LATIN) + countMatches(title, RE_CYRILLIC);
        const raw = titleLetters >= 10 ? title : `${title} ${s.channelName || ""}`;
        return cleanTextForCld(raw);
      });

      const uncachedTexts = [];
      const uncachedSet = new Set();
      for (const cleaned of inputs) {
        if (cleaned.length >= 4 && !cldCache.has(cleaned) && !uncachedSet.has(cleaned)) {
          uncachedSet.add(cleaned);
          uncachedTexts.push(cleaned);
        }
      }

      let batchSucceeded = uncachedTexts.length === 0;
      if (uncachedTexts.length > 0) {
        try {
          const resp = await sendBackgroundMessage({
            type: "YT_DETECT_LANGUAGES",
            texts: uncachedTexts
          });
          if (resp?.ok && Array.isArray(resp.results)) {
            batchSucceeded = true;
            if (cldCache.size + uncachedTexts.length >= CLD_CACHE_LIMIT) {
              cldCache.clear();
            }
            for (let j = 0; j < uncachedTexts.length; j++) {
              cldCache.set(uncachedTexts[j], parseCldResult(resp.results[j]));
            }
          }
        } catch {
          // Ignore transient CLD failures and keep heuristic fallback.
        }
      }

      if (batchSucceeded) {
        for (let j = 0; j < batch.length; j++) {
          const s = batch[j];
          const cleaned = inputs[j];
          const cached = cleaned.length >= 4 ? cldCache.get(cleaned) : null;
          const cldLang = typeof cached === "string" ? cached : null;
          if (cldLang) {
            s.lang = cldLang;
          }
          s.langSource = "cld";
        }
      }
      continue;
    }

    await Promise.all(
      batch.map(async (s) => {
        const title = s.title || "";
        const titleLetters = countMatches(title, RE_LATIN) + countMatches(title, RE_CYRILLIC);
        const input = titleLetters >= 10 ? title : `${title} ${s.channelName || ""}`;
        const cldLang = await detectWithCld(input);
        if (cldLang) {
          s.lang = cldLang;
        }
        s.langSource = "cld";
      })
    );
  }

  return streams;
}

export function matchesLanguageFilter(stream, language = "all") {
  if (!language || language === "all") return true;
  return detectStreamLanguage(stream) === language;
}

// ---------------------------------------------------------------------------
// Stream Deduplication & Merging Helpers
// ---------------------------------------------------------------------------

const LANG_SOURCE_RANK = { tag: 4, script: 3, cld: 2, heuristic: 1, "": 0 };

function pickBetterLang(existing, incoming) {
  const eRank = LANG_SOURCE_RANK[existing.langSource || ""] || 0;
  const iRank = LANG_SOURCE_RANK[incoming.langSource || ""] || 0;
  if (iRank > eRank && incoming.lang) {
    return { lang: incoming.lang, langSource: incoming.langSource };
  }
  if (existing.lang) {
    return {
      lang: existing.lang,
      langSource: existing.langSource || "heuristic"
    };
  }
  if (incoming.lang) {
    return {
      lang: incoming.lang,
      langSource: incoming.langSource || "heuristic"
    };
  }
  return { lang: "", langSource: "" };
}

const GENERIC_CATEGORIES = new Set([
  "",
  "live",
  "recommended live",
  "top live",
  "all live",
  "subscriptions",
  "subscribed"
]);

function pickBetterCategory(existingCat, incomingCat) {
  const a = (existingCat || "").trim();
  const b = (incomingCat || "").trim();
  if (!a) return b;
  if (!b) return a;
  const aGeneric = GENERIC_CATEGORIES.has(a.toLowerCase());
  const bGeneric = GENERIC_CATEGORIES.has(b.toLowerCase());
  if (aGeneric && !bGeneric) return b;
  if (!aGeneric && bGeneric) return a;
  // Prefer specific game title over broad "Gaming"
  if (a.toLowerCase() === "gaming" && b.toLowerCase() !== "gaming") return b;
  return a;
}

const FALLBACK_TITLES = new Set(["", "Untitled Live Stream", "Live Stream"]);
const FALLBACK_CHANNELS = new Set(["", "Unknown", "Channel", "Live Channel", "Unknown Channel"]);

function pickBetterThumbnailSet(existing, incoming) {
  const existingHasThumb = Boolean(existing.thumbnail);
  const incomingHasThumb = Boolean(incoming.thumbnail);
  if (!existingHasThumb && incomingHasThumb) {
    return {
      thumbnail: incoming.thumbnail,
      thumbnailWidth: incoming.thumbnailWidth || 0,
      thumbnailSmall: incoming.thumbnailSmall || "",
      thumbnailSmallWidth: incoming.thumbnailSmallWidth || 0
    };
  }
  if (existingHasThumb && incomingHasThumb) {
    const eW = existing.thumbnailWidth || 0;
    const iW = incoming.thumbnailWidth || 0;
    if (iW > eW || (!existing.thumbnailSmall && incoming.thumbnailSmall && iW >= eW)) {
      return {
        thumbnail: incoming.thumbnail,
        thumbnailWidth: iW,
        thumbnailSmall: incoming.thumbnailSmall || "",
        thumbnailSmallWidth: incoming.thumbnailSmallWidth || 0
      };
    }
  }
  return {
    thumbnail: existing.thumbnail || "",
    thumbnailWidth: existing.thumbnailWidth || 0,
    thumbnailSmall: existing.thumbnailSmall || "",
    thumbnailSmallWidth: existing.thumbnailSmallWidth || 0
  };
}

export function mergeStreamLists(...lists) {
  const map = new Map();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item?.videoId) continue;
      const existing = map.get(item.videoId);
      if (!existing) {
        const copy = { ...item };
        map.set(copy.videoId, copy);
      } else {
        const viewers =
          existing.viewers != null && item.viewers != null
            ? Math.max(existing.viewers, item.viewers)
            : existing.viewers ?? item.viewers;
        const bestLang = pickBetterLang(existing, item);
        const bestThumb = pickBetterThumbnailSet(existing, item);
        const title =
          FALLBACK_TITLES.has(String(existing.title || "").trim()) &&
          !FALLBACK_TITLES.has(String(item.title || "").trim())
            ? item.title
            : existing.title || item.title;
        const channelName =
          FALLBACK_CHANNELS.has(String(existing.channelName || "").trim()) &&
          !FALLBACK_CHANNELS.has(String(item.channelName || "").trim())
            ? item.channelName
            : existing.channelName || item.channelName;
        map.set(existing.videoId, {
          ...existing,
          title,
          channelName,
          avatar: existing.avatar || item.avatar,
          channelId: existing.channelId || item.channelId,
          handle: existing.handle || item.handle,
          channelUrl: existing.channelUrl || item.channelUrl,
          thumbnail: bestThumb.thumbnail,
          thumbnailWidth: bestThumb.thumbnailWidth,
          thumbnailSmall: bestThumb.thumbnailSmall,
          thumbnailSmallWidth: bestThumb.thumbnailSmallWidth,
          viewers,
          viewersText:
            viewers != null
              ? `${formatViewers(viewers)} watching`
              : existing.viewersText || item.viewersText,
          category: pickBetterCategory(existing.category, item.category),
          game: existing.game || item.game || "",
          gameId: existing.gameId || item.gameId || "",
          gameChecked: Boolean(existing.gameChecked || item.gameChecked),
          isGaming: Boolean(existing.isGaming || item.isGaming),
          isOfficialNews: Boolean(existing.isOfficialNews || item.isOfficialNews),
          startTimestamp: existing.startTimestamp || item.startTimestamp || "",
          source: existing.source || item.source || "",
          lang: bestLang.lang,
          langSource: bestLang.langSource
        });
      }
    }
  }
  return Array.from(map.values());
}

// ---------------------------------------------------------------------------
// Authenticated & Public HTTP Helpers
// ---------------------------------------------------------------------------

async function fetchHtml(url) {
  if (shouldProxyViaBackground()) {
    const resp = await sendBackgroundMessage({ type: "YT_FETCH_TEXT", url });
    if (!resp?.ok) {
      throw new Error(resp?.error || `YouTube HTTP ${resp?.status || 0} for ${url}`);
    }
    const html = resp.text || "";
    captureYtCfg(html);
    return html;
  }

  const res = await fetch(url, {
    credentials: "include",
    signal: createTimeoutSignal(HTML_FETCH_TIMEOUT_MS),
    headers: {
      "Accept-Language": "en-US,en;q=0.9"
    }
  });
  if (!res.ok) {
    throw new Error(`YouTube HTTP ${res.status} for ${url}`);
  }
  const html = await res.text();
  captureYtCfg(html);
  return html;
}

export async function ensureSession({ needHtmlAuthMeta = false } = {}) {
  if (!needHtmlAuthMeta) {
    return getSessionState();
  }
  if (sessionState.htmlBootstrapped) return getSessionState();
  if (!bootstrapPromise) {
    bootstrapPromise = fetchHtml(`${YT_BASE}/live`)
      .catch(() => "")
      .finally(() => {
        bootstrapPromise = null;
      });
  }
  await bootstrapPromise;
  return getSessionState();
}

async function sha1Hex(input) {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-1", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function computeSapisidHash() {
  if (customSapisidProvider) {
    return customSapisidProvider();
  }
  if (!globalThis.chrome?.cookies?.get) return null;
  const cookieNames = ["SAPISID", "__Secure-1PAPISID", "__Secure-3PAPISID"];
  const cookies = await Promise.all(
    cookieNames.map((name) =>
      chrome.cookies.get({ url: YT_BASE, name }).catch(() => null)
    )
  );
  const sapisid = cookies[0]?.value || cookies[2]?.value || "";
  const sapisid1p = cookies[1]?.value || "";
  const sapisid3p = cookies[2]?.value || "";
  if (!sapisid && !sapisid1p && !sapisid3p) return null;

  const ts = Math.floor(Date.now() / 1000);
  const parts = [];
  if (sapisid) {
    const hex = await sha1Hex(`${ts} ${sapisid} ${YT_BASE}`);
    parts.push(`SAPISIDHASH ${ts}_${hex}`);
  }
  if (sapisid1p) {
    const hex = await sha1Hex(`${ts} ${sapisid1p} ${YT_BASE}`);
    parts.push(`SAPISID1PHASH ${ts}_${hex}`);
  }
  if (sapisid3p) {
    const hex = await sha1Hex(`${ts} ${sapisid3p} ${YT_BASE}`);
    parts.push(`SAPISID3PHASH ${ts}_${hex}`);
  }
  return parts.length > 0 ? parts.join(" ") : null;
}

async function postInnerTube(
  endpoint,
  body,
  { authenticated = false, gl = null, visitorData = undefined, authHeader = null } = {}
) {
  const explicitGl = gl && gl !== "AUTO" && gl !== "ALL" ? gl : "";
  const effectiveGl = explicitGl || (sessionState.glKnown ? sessionState.gl : "");
  const isCustomGl = Boolean(explicitGl && (!sessionState.glKnown || explicitGl !== sessionState.gl));

  // Never attach browser-default visitorData when querying a different gl region,
  // because visitorData encodes the browser's home gl. Preserve non-empty visitorData for continuations.
  let effectiveVisitorData = "";
  if (typeof visitorData === "string" && visitorData.length > 0) {
    effectiveVisitorData = visitorData;
  } else if (!isCustomGl && sessionState.visitorData) {
    effectiveVisitorData = sessionState.visitorData;
  }

  const headers = {
    "Content-Type": "application/json",
    "Accept-Language": "en-US,en;q=0.9",
    "X-YouTube-Client-Name": "1",
    "X-YouTube-Client-Version": sessionState.clientVersion || DEFAULT_CLIENT_VERSION
  };

  const useProxy = shouldProxyViaBackground();

  if (!useProxy && beforeInnerTubeHook) {
    await beforeInnerTubeHook();
  }

  if (authenticated) {
    if (!useProxy) {
      const auth = authHeader || (await computeSapisidHash());
      if (auth) headers["Authorization"] = auth;
    }
    headers["X-Origin"] = YT_BASE;
    if (sessionState.authUser) headers["X-Goog-AuthUser"] = sessionState.authUser;
    if (sessionState.pageId) headers["X-Goog-PageId"] = sessionState.pageId;
  }

  const client = {
    clientName: "WEB",
    clientVersion: sessionState.clientVersion || DEFAULT_CLIENT_VERSION,
    hl: "en"
  };
  if (effectiveGl) {
    client.gl = effectiveGl;
  }
  if (effectiveVisitorData) {
    client.visitorData = effectiveVisitorData;
  }

  const payload = {
    context: { client },
    ...body
  };

  const bodyStr = useProxy ? "" : JSON.stringify(payload);
  const hasExplicitGl = Boolean(explicitGl);
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      if (useProxy) {
        const resp = await sendBackgroundMessage({
          type: "YT_INNERTUBE",
          endpoint,
          headers,
          payload,
          authenticated
        });
        if (resp?.ok) {
          captureInnerTubeSession(resp.data, { isCustomGl, hasExplicitGl, authenticated });
          if (resp.data && typeof resp.data === "object" && !resp.data.responseContext?.visitorData && effectiveVisitorData) {
            resp.data.__ytSentVisitorData = effectiveVisitorData;
          }
          return resp.data;
        }
        const status = resp?.status || 0;
        lastErr = new Error(resp?.error || `InnerTube ${endpoint} HTTP ${status}`);
        lastErr.status = status;
        if (status > 0 && status < 500 && status !== 429) {
          lastErr.noRetry = true;
          throw lastErr;
        }
      } else {
        const res = await fetch(`${YT_BASE}/youtubei/v1/${endpoint}?prettyPrint=false`, {
          method: "POST",
          credentials: "include",
          signal: createTimeoutSignal(INNERTUBE_TIMEOUT_MS),
          headers,
          body: bodyStr
        });

        if (res.ok) {
          const data = await res.json();
          captureInnerTubeSession(data, { isCustomGl, hasExplicitGl, authenticated });
          if (data && typeof data === "object" && !data.responseContext?.visitorData && effectiveVisitorData) {
            data.__ytSentVisitorData = effectiveVisitorData;
          }
          return data;
        }
        lastErr = new Error(`InnerTube ${endpoint} HTTP ${res.status}`);
        lastErr.status = res.status;
        if (res.status < 500 && res.status !== 429) {
          lastErr.noRetry = true;
          throw lastErr;
        }
      }
    } catch (err) {
      lastErr = err;
      if (err?.noRetry || attempt === 1) throw err;
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw lastErr;
}

async function canAuthenticateDiscovery() {
  if (sessionState.loggedIn === false) return { canAuth: false, authHeader: null };
  if (sessionState.loggedIn === true) return { canAuth: true, authHeader: null };
  if (customSapisidProvider || globalThis.chrome?.cookies?.get) {
    if (!authCheckPromise) {
      authCheckPromise = computeSapisidHash()
        .then((auth) => {
          if (!auth) {
            sessionState.loggedIn = false;
            sessionState.authUser = "0";
            sessionState.pageId = "";
            notifySessionUpdated();
            return { canAuth: false, authHeader: null };
          }
          return { canAuth: true, authHeader: auth };
        })
        .catch(() => ({ canAuth: false, authHeader: null }))
        .finally(() => {
          authCheckPromise = null;
        });
    }
    return authCheckPromise;
  }
  return { canAuth: false, authHeader: null };
}

async function postInnerTubeDiscovery(
  endpoint,
  body,
  { gl = null, visitorData = undefined, preferAuth = false, retryBrandAccount = false } = {}
) {
  const explicitGl = gl && gl !== "AUTO" && gl !== "ALL" ? gl : "";
  const isCustomGl = Boolean(explicitGl && (!sessionState.glKnown || explicitGl !== sessionState.gl));
  const authCheck =
    preferAuth && !isCustomGl ? await canAuthenticateDiscovery() : { canAuth: false, authHeader: null };

  if (!authCheck.canAuth) {
    const json = await postInnerTube(endpoint, body, { authenticated: false, gl, visitorData });
    return { json, authenticated: false };
  }

  try {
    let json = await postInnerTube(endpoint, body, {
      authenticated: true,
      gl,
      visitorData,
      authHeader: authCheck.authHeader
    });
    if (
      retryBrandAccount &&
      json &&
      !sessionState.htmlBootstrapped &&
      (getInnerTubeLoggedInFlag(json) === false ||
        json?.responseContext?.mainAppWebResponseContext?.loggedOut === true)
    ) {
      await ensureSession({ needHtmlAuthMeta: true }).catch(() => null);
      if (sessionState.loggedIn === true) {
        const retryJson = await postInnerTube(endpoint, body, {
          authenticated: true,
          gl,
          visitorData
        }).catch(() => null);
        if (retryJson) json = retryJson;
      }
    }
    return { json, authenticated: sessionState.loggedIn !== false };
  } catch (err) {
    if (err?.status === 401 || err?.status === 403) {
      const json = await postInnerTube(endpoint, body, { authenticated: false, gl, visitorData });
      return { json, authenticated: false };
    }
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Defensive Live-Stream & Game Card Parsers
// ---------------------------------------------------------------------------

function hasLiveBadge(badges, overlays) {
  if (Array.isArray(badges)) {
    for (const b of badges) {
      const m = b?.metadataBadgeRenderer;
      if (!m) continue;
      if (m.style === "BADGE_STYLE_TYPE_LIVE_NOW") return true;
      if (m.icon?.iconType === "LIVE") return true;
      if ((m.label || "").toUpperCase() === "LIVE") return true;
    }
  }
  if (Array.isArray(overlays)) {
    for (const o of overlays) {
      const ts = o?.thumbnailOverlayTimeStatusRenderer;
      if (ts?.style === "LIVE") return true;
      if (getText(ts?.text).toUpperCase() === "LIVE") return true;
    }
  }
  return false;
}

function isUpcomingOrVod(node, viewText) {
  if (node.upcomingEventData) return true;
  if (node.lengthText && !hasLiveBadge(node.badges, node.thumbnailOverlays)) return true;
  const lower = (viewText || "").toLowerCase();
  if (
    lower.includes("waiting") ||
    lower.includes("scheduled") ||
    lower.includes("premieres") ||
    lower.includes("upcoming")
  ) {
    return true;
  }
  if (lower.includes("view") && !lower.includes("watching")) return true;
  return false;
}

function parseClassicVideoRenderer(r, category = "", isGaming = false, isOfficialNews = false) {
  if (!r || !r.videoId) return null;

  const exactViewText = getText(r.viewCountText);
  const shortViewText = getText(r.shortViewCountText);
  const combinedViewText = `${exactViewText} ${shortViewText}`.trim();

  if (isUpcomingOrVod(r, combinedViewText)) return null;

  const liveFlag =
    hasLiveBadge(r.badges, r.thumbnailOverlays) ||
    combinedViewText.toLowerCase().includes("watching");

  if (!liveFlag) return null;

  const bylineRun =
    r.ownerText?.runs?.[0] ||
    r.shortBylineText?.runs?.[0] ||
    r.longBylineText?.runs?.[0] ||
    null;

  const browseEp = bylineRun?.navigationEndpoint?.browseEndpoint;
  const channelName = bylineRun?.text || getText(r.ownerText) || getText(r.shortBylineText) || "Unknown";
  const channelId = browseEp?.browseId || "";
  const canonical = browseEp?.canonicalBaseUrl || "";
  const handle = canonical.startsWith("/@") ? canonical.slice(1) : "";

  const avatar =
    r.channelThumbnailSupportedRenderers?.channelThumbnailWithLinkRenderer?.thumbnail?.thumbnails?.[0]?.url ||
    r.channelThumbnail?.thumbnails?.[0]?.url ||
    r.avatar?.decoratedAvatarViewModel?.avatar?.avatarViewModel?.image?.sources?.[0]?.url ||
    "";

  const viewers = parseViewerCount(exactViewText) ?? parseViewerCount(shortViewText);
  const thumbInfo = pickThumbnailInfo(r.thumbnail?.thumbnails, r.videoId);

  const stream = {
    videoId: r.videoId,
    title: getText(r.title) || "Untitled Live Stream",
    channelName,
    channelId,
    handle,
    channelUrl: canonical ? normalizeUrl(canonical) : channelId ? `${YT_BASE}/channel/${channelId}` : "",
    avatar: normalizeUrl(avatar),
    thumbnail: thumbInfo.thumbnail,
    thumbnailWidth: thumbInfo.thumbnailWidth,
    thumbnailSmall: thumbInfo.thumbnailSmall,
    thumbnailSmallWidth: thumbInfo.thumbnailSmallWidth,
    viewers,
    viewersText: shortViewText || exactViewText || (viewers != null ? `${formatViewers(viewers)} watching` : "LIVE"),
    category,
    game: "",
    gameId: "",
    gameChecked: false,
    isGaming,
    isOfficialNews: Boolean(isOfficialNews),
    url: `${YT_BASE}/watch?v=${r.videoId}`,
    startTimestamp: "",
    lang: "",
    langSource: ""
  };
  return stream;
}

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const NON_VIDEO_LOCKUP_TYPES = new Set([
  "LOCKUP_CONTENT_TYPE_PLAYLIST",
  "LOCKUP_CONTENT_TYPE_PODCAST",
  "LOCKUP_CONTENT_TYPE_MIX",
  "LOCKUP_CONTENT_TYPE_CHANNEL",
  "LOCKUP_CONTENT_TYPE_COLLECTION"
]);

function parseLockupViewModel(vm, category = "", isGaming = false, isOfficialNews = false) {
  if (!vm || !vm.contentId || NON_VIDEO_LOCKUP_TYPES.has(vm.contentType)) return null;
  if (!VIDEO_ID_RE.test(String(vm.contentId))) return null;

  const thumbVm = vm.contentImage?.thumbnailViewModel;
  const overlays = thumbVm?.overlays || [];
  let hasLiveOverlay = false;
  let hasDurationOverlay = false;

  for (const o of overlays) {
    const badges = o?.thumbnailBottomOverlayViewModel?.badges || o?.thumbnailOverlayBadgeViewModel?.thumbnailBadges || [];
    for (const b of badges) {
      const bv = b?.thumbnailBadgeViewModel;
      if (!bv) continue;
      const style = bv.badgeStyle || "";
      const txt = (bv.text || "").trim().toUpperCase();
      if (style.includes("LIVE") || txt === "LIVE") {
        hasLiveOverlay = true;
      } else if (/^\d+:\d+/.test(txt)) {
        hasDurationOverlay = true;
      }
    }
  }

  const metaVm = vm.metadata?.lockupMetadataViewModel;
  const title = metaVm?.title?.content || "";
  const rows = metaVm?.metadata?.contentMetadataViewModel?.metadataRows || [];

  let channelName = "";
  let viewText = "";
  let channelId = "";
  let canonical = "";

  for (const row of rows) {
    const parts = row?.metadataParts || [];
    for (const p of parts) {
      const txt = p?.text?.content || "";
      if (!txt) continue;
      if (!channelName && !/\b(watching|views?|ago|streamed|scheduled|waiting)\b/i.test(txt)) {
        channelName = txt;
        const ep =
          p?.text?.commandRuns?.[0]?.onTap?.innertubeCommand?.browseEndpoint ||
          metaVm?.image?.decoratedAvatarViewModel?.rendererContext?.commandContext?.onTap?.innertubeCommand?.browseEndpoint;
        if (ep) {
          channelId = ep.browseId || channelId;
          canonical = ep.canonicalBaseUrl || canonical;
        }
      } else if (/\b(watching|views?|waiting|scheduled|premieres)\b/i.test(txt)) {
        viewText = txt;
      }
    }
  }

  const avatarVm = metaVm?.image?.decoratedAvatarViewModel;
  if (!channelId || !canonical) {
    const ep = avatarVm?.rendererContext?.commandContext?.onTap?.innertubeCommand?.browseEndpoint;
    if (ep) {
      channelId = channelId || ep.browseId || "";
      canonical = canonical || ep.canonicalBaseUrl || "";
    }
  }
  const avatar = avatarVm?.avatar?.avatarViewModel?.image?.sources?.[0]?.url || "";

  const lowerView = viewText.toLowerCase();
  if (lowerView.includes("waiting") || lowerView.includes("scheduled") || lowerView.includes("premieres")) {
    return null;
  }
  if (lowerView.includes("view") && !lowerView.includes("watching")) return null;
  if (hasDurationOverlay && !hasLiveOverlay) return null;
  if (!hasLiveOverlay && !lowerView.includes("watching")) return null;

  const thumbSources = thumbVm?.image?.sources || [];
  const thumbInfo = pickThumbnailInfo(thumbSources, vm.contentId);
  const viewers = parseViewerCount(viewText);
  const handle = canonical.startsWith("/@") ? canonical.slice(1) : "";

  const stream = {
    videoId: vm.contentId,
    title: title || "Untitled Live Stream",
    channelName: channelName || "Unknown",
    channelId,
    handle,
    channelUrl: canonical ? normalizeUrl(canonical) : channelId ? `${YT_BASE}/channel/${channelId}` : "",
    avatar: normalizeUrl(avatar),
    thumbnail: thumbInfo.thumbnail,
    thumbnailWidth: thumbInfo.thumbnailWidth,
    thumbnailSmall: thumbInfo.thumbnailSmall,
    thumbnailSmallWidth: thumbInfo.thumbnailSmallWidth,
    viewers,
    viewersText: viewText || (viewers != null ? `${formatViewers(viewers)} watching` : "LIVE"),
    category,
    game: "",
    gameId: "",
    gameChecked: false,
    isGaming,
    isOfficialNews: Boolean(isOfficialNews),
    url: `${YT_BASE}/watch?v=${vm.contentId}`,
    startTimestamp: "",
    lang: "",
    langSource: ""
  };
  return stream;
}

const SKIP_STREAM_WALK_KEYS = new Set([
  "responseContext",
  "topbar",
  "trackingParams",
  "clickTrackingParams",
  "loggingDirectives",
  "frameworkUpdates",
  "microformat",
  "accessibility",
  "menu",
  "commandMetadata",
  "serviceEndpoint",
  "navigationEndpoint",
  "thumbnailOverlays",
  "badges",
  "ownerBadges",
  "channelThumbnailSupportedRenderers",
  "avatar",
  "richThumbnail",
  "movingThumbnailDetails",
  "detailedMetadataSnippets",
  "expandableMetadata"
]);

function walkCollectStreams(
  root,
  category = "",
  { gl = null, visitorData = "", isGaming = false, isOfficialNews = false, authenticated = false } = {}
) {
  const streams = [];
  const seen = new Set();
  const continuations = [];
  const responseVisitor =
    root?.responseContext?.visitorData || root?.__ytSentVisitorData || visitorData || "";

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) walk(node[i]);
      return;
    }

    let matchedRenderer = false;
    let parsed = null;
    if (node.videoRenderer) {
      matchedRenderer = true;
      parsed = parseClassicVideoRenderer(node.videoRenderer, category, isGaming, isOfficialNews);
    } else if (node.gridVideoRenderer) {
      matchedRenderer = true;
      parsed = parseClassicVideoRenderer(node.gridVideoRenderer, category, isGaming, isOfficialNews);
    } else if (node.compactVideoRenderer) {
      matchedRenderer = true;
      parsed = parseClassicVideoRenderer(node.compactVideoRenderer, category, isGaming, isOfficialNews);
    } else if (node.videoCardRenderer) {
      matchedRenderer = true;
      parsed = parseClassicVideoRenderer(node.videoCardRenderer, category, isGaming, isOfficialNews);
    } else if (node.lockupViewModel) {
      matchedRenderer = true;
      parsed = parseLockupViewModel(node.lockupViewModel, category, isGaming, isOfficialNews);
    }

    if (matchedRenderer) {
      if (parsed && !seen.has(parsed.videoId)) {
        seen.add(parsed.videoId);
        streams.push(parsed);
      }
      return;
    }

    if (node.continuationItemRenderer) {
      const cmd = node.continuationItemRenderer?.continuationEndpoint?.continuationCommand;
      if (cmd?.token) {
        continuations.push({
          token: cmd.token,
          apiUrl:
            node.continuationItemRenderer?.continuationEndpoint?.commandMetadata?.webCommandMetadata?.apiUrl ||
            "/youtubei/v1/browse",
          gl: gl || null,
          visitorData: responseVisitor,
          categoryLabel: category,
          isGaming,
          isOfficialNews: Boolean(isOfficialNews),
          authenticated: Boolean(authenticated)
        });
      }
      return;
    }

    for (const key in node) {
      if (SKIP_STREAM_WALK_KEYS.has(key)) continue;
      const val = node[key];
      if (val && typeof val === "object") {
        walk(val);
      }
    }
  }

  // When walking a full InnerTube response or ytInitialData, target content roots directly
  // instead of scanning header, topbar, metadata, and responseContext subtrees.
  if (root && typeof root === "object" && !Array.isArray(root) && (root.responseContext || root.topbar)) {
    if (root.contents) walk(root.contents);
    if (root.onResponseReceivedActions) walk(root.onResponseReceivedActions);
    if (root.onResponseReceivedEndpoints) walk(root.onResponseReceivedEndpoints);
    if (root.onResponseReceivedCommands) walk(root.onResponseReceivedCommands);
    if (root.continuationContents) walk(root.continuationContents);
  } else {
    walk(root);
  }
  return { streams, continuation: continuations[0] || null };
}

function cleanShelfTitle(rawTitle) {
  const t = (rawTitle || "").trim();
  if (/^live now$/i.test(t)) return "Recommended Live";
  return t.replace(/^live now\s*[-\u2013\u2014:]\s*/i, "").trim() || t;
}

function shelfIdFromLabel(label) {
  const lower = (label || "").toLowerCase().trim();
  if (lower === "recommended live" || lower === "live now") return "recommended";
  if (lower === "gaming") return "gaming";
  if (lower === "sports") return "sports";
  if (lower === "news") return "news";
  if (lower === "music") return "music";
  if (lower === "irl") return "irl";
  if (lower === "podcasts") return "podcasts";
  return lower.replace(/\W+/g, "_") || "live";
}

// ---------------------------------------------------------------------------
// Low-Level Multi-Page InnerTube Fetchers
// ---------------------------------------------------------------------------

async function runWithConcurrency(items, concurrency, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;

  async function worker() {
    while (true) {
      const idx = nextIdx++;
      if (idx >= items.length) return;
      try {
        results[idx] = await fn(items[idx], idx);
      } catch (err) {
        results[idx] = { error: err, item: items[idx] };
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export async function fetchShelfStreams(
  browseId,
  params,
  categoryLabel = "Live",
  { gl = null, isGaming = false, isOfficialNews = false, preferAuth = false, retryBrandAccount = false, force = false } = {}
) {
  const normGl = normalizeShardGl(gl);
  const shardKey = `shelf:${browseId}:${params || ""}:${normGl}:${preferAuth ? 1 : 0}:${isGaming ? 1 : 0}:${isOfficialNews ? 1 : 0}:${categoryLabel}`;
  return runShardCached(
    shardKey,
    async () => {
      const { json, authenticated } = await postInnerTubeDiscovery(
        "browse",
        {
          browseId,
          ...(params ? { params } : {})
        },
        { gl, preferAuth, retryBrandAccount }
      );
      return walkCollectStreams(json, categoryLabel, { gl, isGaming, isOfficialNews, authenticated });
    },
    { force, ttlMs: SHARD_CACHE_TTL_MS, clone: cloneStreamPageResult }
  );
}

export async function fetchContinuationStreams(continuation, categoryLabel = "") {
  if (!continuation?.token) return { streams: [], continuation: null };
  const endpoint = continuation.apiUrl?.includes("search") ? "search" : "browse";
  const label = categoryLabel || continuation.categoryLabel || "Live";
  const gl = continuation.gl || null;
  const isGaming = Boolean(continuation.isGaming);
  const isOfficialNews = Boolean(continuation.isOfficialNews);
  const preferAuth = Boolean(continuation.authenticated);

  const { json, authenticated } = await postInnerTubeDiscovery(
    endpoint,
    { continuation: continuation.token },
    {
      gl,
      visitorData: continuation.visitorData,
      preferAuth
    }
  );
  const res = walkCollectStreams(json, label, {
    gl,
    visitorData: json?.responseContext?.visitorData || continuation.visitorData || "",
    isGaming,
    isOfficialNews,
    authenticated
  });
  if (res.continuation && endpoint === "search") {
    res.continuation.apiUrl = "/youtubei/v1/search";
  }
  return res;
}

export async function fetchShelfPages(
  browseId,
  params,
  categoryLabel = "Live",
  { gl = null, maxPages = 3, isGaming = false, isOfficialNews = false, preferAuth = false, retryBrandAccount = false, force = false } = {}
) {
  const first = await fetchShelfStreams(browseId, params, categoryLabel, {
    gl,
    isGaming,
    isOfficialNews,
    preferAuth,
    retryBrandAccount,
    force
  });
  if (maxPages <= 1 || !first.continuation) {
    return { streams: first.streams, continuation: first.continuation };
  }

  const chunks = [first.streams];
  const seenIds = new Set();
  for (const s of first.streams) {
    if (s?.videoId) seenIds.add(s.videoId);
  }
  let cont = first.continuation;
  let pages = 1;

  while (cont && pages < maxPages) {
    try {
      const next = await fetchContinuationStreams(cont, categoryLabel);
      const before = seenIds.size;
      if (next.streams.length > 0) {
        chunks.push(next.streams);
        for (const s of next.streams) {
          if (s?.videoId) seenIds.add(s.videoId);
        }
      }
      cont = next.continuation;
      pages++;
      if (seenIds.size === before || next.streams.length === 0) {
        if (!cont) break;
        if (next.streams.length === 0) {
          cont = null;
          break;
        }
      }
    } catch {
      break;
    }
  }

  return {
    streams: chunks.length === 1 ? chunks[0] : mergeStreamLists(...chunks),
    continuation: cont
  };
}

export async function fetchContinuationPages(continuation, { maxPages = 2, categoryLabel = "" } = {}) {
  if (!continuation?.token) return { streams: [], continuation: null };
  const chunks = [];
  const seenIds = new Set();
  let cont = continuation;
  let pages = 0;

  while (cont && pages < maxPages) {
    try {
      const next = await fetchContinuationStreams(cont, categoryLabel || cont.categoryLabel || "");
      const before = seenIds.size;
      if (next.streams.length > 0) {
        chunks.push(next.streams);
        for (const s of next.streams) {
          if (s?.videoId) seenIds.add(s.videoId);
        }
      }
      cont = next.continuation;
      pages++;
      if (next.streams.length === 0 || seenIds.size === before) {
        if (next.streams.length === 0) cont = null;
        break;
      }
    } catch {
      break;
    }
  }

  return {
    streams: chunks.length === 0 ? [] : chunks.length === 1 ? chunks[0] : mergeStreamLists(...chunks),
    continuation: cont
  };
}

async function fetchSearchLiveRaw(
  query,
  categoryLabel,
  { gl = null, sortByViewers = true, isGaming = false, preferAuth = false, maxPages = 1, force = false } = {}
) {
  const trimmed = (query || "").trim();
  if (!trimmed) return { streams: [], continuation: null };
  const params = sortByViewers ? SEARCH_LIVE_VIEWERS_PARAMS : SEARCH_LIVE_RELEVANCE_PARAMS;
  const normGl = normalizeShardGl(gl);
  const shardKey = `search:${trimmed.toLowerCase()}:${params}:${normGl}:${preferAuth ? 1 : 0}:${isGaming ? 1 : 0}:${categoryLabel}`;

  const first = await runShardCached(
    shardKey,
    async () => {
      const { json, authenticated } = await postInnerTubeDiscovery(
        "search",
        { query: trimmed, params },
        { gl, preferAuth }
      );
      const parsed = walkCollectStreams(json, categoryLabel, { gl, isGaming, authenticated });
      if (parsed.continuation) {
        parsed.continuation.apiUrl = "/youtubei/v1/search";
      }
      return parsed;
    },
    { force, ttlMs: SHARD_CACHE_TTL_MS, clone: cloneStreamPageResult }
  );

  if (maxPages <= 1 || !first.continuation) {
    return { streams: first.streams, continuation: first.continuation };
  }

  const chunks = [first.streams];
  const seenIds = new Set();
  for (const s of first.streams) {
    if (s?.videoId) seenIds.add(s.videoId);
  }
  let cont = first.continuation;
  let pages = 1;
  while (cont && pages < maxPages) {
    try {
      const next = await fetchContinuationStreams(cont, categoryLabel);
      const before = seenIds.size;
      if (next.streams.length > 0) {
        chunks.push(next.streams);
        for (const s of next.streams) {
          if (s?.videoId) seenIds.add(s.videoId);
        }
      }
      cont = next.continuation;
      pages++;
      if (next.streams.length === 0 || seenIds.size === before) {
        if (next.streams.length === 0) cont = null;
        break;
      }
    } catch {
      break;
    }
  }

  return {
    streams: chunks.length === 1 ? chunks[0] : mergeStreamLists(...chunks),
    continuation: cont
  };
}

// ---------------------------------------------------------------------------
// Public Browse Live & Category Discovery API
// ---------------------------------------------------------------------------

function pruneStaleStragglers() {
  const now = Date.now();
  for (const [id, entry] of pendingWave1Stragglers.entries()) {
    if (now - entry.createdAt > 40_000) {
      pendingWave1Stragglers.delete(id);
    }
  }
  for (const [id, entry] of pendingShelfRuns.entries()) {
    if (now - entry.createdAt > 40_000) {
      pendingShelfRuns.delete(id);
    }
  }
  for (const [id, entry] of pendingGameRuns.entries()) {
    if (now - entry.createdAt > 40_000) {
      pendingGameRuns.delete(id);
    }
  }
}

async function runWave1Tasks(
  tasks,
  { requirePrimaryIdx = -1, primaryMaxWaitMs = 220, minTasks = 1, minStreams = 14, graceMs = 90 } = {}
) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return { settledResults: [], settledFlags: [], pendingEntries: [] };
  }

  if (tasks.length === 1) {
    try {
      const res = await tasks[0].fn();
      return { settledResults: [res], settledFlags: [true], pendingEntries: [] };
    } catch (err) {
      return { settledResults: [{ error: err }], settledFlags: [true], pendingEntries: [] };
    }
  }

  const settledResults = new Array(tasks.length).fill(null);
  const settledFlags = new Array(tasks.length).fill(false);
  let completedCount = 0;
  const seenVideoIds = new Set();

  let resolveEarly;
  const earlyGate = new Promise((res) => {
    resolveEarly = res;
  });
  let graceTimer = null;
  let primaryFallbackTimer = null;
  const effectiveMinTasks = Math.min(tasks.length, Math.max(1, minTasks));

  const clearTimers = () => {
    if (graceTimer) {
      clearTimeout(graceTimer);
      graceTimer = null;
    }
    if (primaryFallbackTimer) {
      clearTimeout(primaryFallbackTimer);
      primaryFallbackTimer = null;
    }
  };

  const taskPromises = tasks.map((task, idx) =>
    Promise.resolve()
      .then(() => task.fn())
      .then((res) => {
        settledResults[idx] = res;
        if (Array.isArray(res?.streams)) {
          for (const s of res.streams) {
            if (s?.videoId) seenVideoIds.add(s.videoId);
          }
        }
        return res;
      })
      .catch((err) => {
        settledResults[idx] = { error: err };
        return { error: err };
      })
      .finally(() => {
        settledFlags[idx] = true;
        completedCount++;
        const primarySatisfied = requirePrimaryIdx < 0 || settledFlags[requirePrimaryIdx];
        if (completedCount >= tasks.length) {
          clearTimers();
          resolveEarly();
        } else if (completedCount >= effectiveMinTasks && seenVideoIds.size >= minStreams) {
          if (primarySatisfied) {
            if (primaryFallbackTimer) {
              clearTimeout(primaryFallbackTimer);
              primaryFallbackTimer = null;
            }
            if (!graceTimer) {
              graceTimer = setTimeout(resolveEarly, graceMs);
            }
          } else if (!primaryFallbackTimer && primaryMaxWaitMs > 0) {
            primaryFallbackTimer = setTimeout(resolveEarly, primaryMaxWaitMs);
          }
        }
      })
  );

  await earlyGate;
  clearTimers();

  const pendingEntries = [];
  for (let i = 0; i < tasks.length; i++) {
    if (!settledFlags[i]) {
      pendingEntries.push({
        idx: i,
        isPrimaryContSource: Boolean(tasks[i].isPrimaryContSource),
        promise: taskPromises[i]
      });
    }
  }

  return { settledResults, settledFlags, pendingEntries };
}

function parseShelvesFromLiveHubData(data, primaryGl) {
  const discovered = new Map();
  const allPreview = [];

  function walkShelves(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) walkShelves(node[i]);
      return;
    }

    const shelf = node.shelfRenderer || node.richShelfRenderer;
    if (shelf) {
      const rawTitle = getText(shelf.title) || "Live";
      if (/\b(recent|upcoming|past|scheduled|premieres)\b/i.test(rawTitle)) {
        return;
      }
      const label = cleanShelfTitle(rawTitle);
      const id = shelfIdFromLabel(label);
      const isGaming = id === "gaming";
      const isOfficialNews = id === "news";
      const ep =
        shelf.endpoint?.browseEndpoint ||
        shelf.title?.runs?.[0]?.navigationEndpoint?.browseEndpoint ||
        null;

      const { streams } = walkCollectStreams(shelf, label, { gl: primaryGl, isGaming, isOfficialNews });
      if (!discovered.has(id)) {
        discovered.set(id, {
          id,
          label,
          rawTitle,
          browseId: ep?.browseId || "",
          params: ep?.params || "",
          isGaming,
          streams
        });
      }
      allPreview.push(...streams);
      return;
    }

    for (const key in node) {
      if (SKIP_STREAM_WALK_KEYS.has(key)) continue;
      const val = node[key];
      if (val && typeof val === "object") {
        walkShelves(val);
      }
    }
  }

  if (data && typeof data === "object" && !Array.isArray(data) && (data.responseContext || data.topbar)) {
    if (data.contents) walkShelves(data.contents);
  } else {
    walkShelves(data);
  }

  const shelves = [];
  const usedIds = new Set();

  for (const def of CORE_SHELVES) {
    const found = discovered.get(def.id);
    shelves.push({
      id: def.id,
      label: def.label,
      rawTitle: found?.rawTitle || def.label,
      browseId: found?.browseId || def.browseId,
      params: found?.params || def.params,
      isGaming: def.isGaming,
      streams: found?.streams || []
    });
    usedIds.add(def.id);
  }

  const extraShelves = [];
  for (const [id, extra] of discovered.entries()) {
    if (!usedIds.has(id) && extra.streams.length > 0) {
      shelves.push(extra);
      extraShelves.push(extra);
    }
  }

  return { shelves, extraShelves, allPreview };
}

export async function fetchLiveHub({ region = "AUTO", language = "all" } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchLiveHub", [{ region, language }]);
  }

  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);

  let data = null;
  try {
    const res = await postInnerTubeDiscovery(
      "browse",
      { browseId: LIVE_HUB_BROWSE_ID },
      { gl: primaryGl, preferAuth, retryBrandAccount: preferAuth }
    );
    data = res.json;
  } catch {
    const html = await fetchHtml(`${YT_BASE}/live`);
    data = extractBalancedJson(html, "var ytInitialData =");
  }
  if (!data) throw new Error("Could not parse YouTube Live data.");

  const { shelves, allPreview } = parseShelvesFromLiveHubData(data, primaryGl);
  const merged = mergeStreamLists(allPreview);
  const allStreams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;
  return {
    shelves,
    allStreams,
    session: getSessionState()
  };
}

export async function fetchTopLiveFast({ region = "AUTO", language = "all", force = false } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchTopLiveFast", [{ region, language, force }], { force });
  }

  const regions = getEffectiveRegions(region, language);
  const localGl = sessionState.glKnown ? sessionState.gl : null;
  const primaryGl = resolvePrimaryGl(region, language);
  const searchGl =
    region === "ALL" &&
    (!localGl || localGl === "AU" || primaryGl === "AU") &&
    (!language || language === "all" || language === "en")
      ? "US"
      : primaryGl;

  const tasks = [];
  const addedKeys = new Set();
  const addTask = (key, fn) => {
    if (addedKeys.has(key)) return;
    addedKeys.add(key);
    tasks.push({ key, fn });
  };

  if (region === "ALL" && (!language || language === "all")) {
    // High-yield single round-trip: global top searches + local/global hubs + Asian gaming hub
    addTask(`search:live:${searchGl}`, () =>
      fetchSearchLiveRaw("live", "Live", { gl: searchGl, sortByViewers: true, maxPages: 1, force })
    );
    addTask(`search:news:${searchGl}`, () =>
      fetchSearchLiveRaw("live news", "News", { gl: searchGl, sortByViewers: true, maxPages: 1, force })
    );
    addTask(`rec:${localGl || "AUTO"}`, () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
        gl: null,
        isGaming: false,
        preferAuth: true,
        force
      })
    );
    addTask(`ghub:${localGl || "AUTO"}`, () =>
      fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
        gl: null,
        isGaming: true,
        preferAuth: true,
        force
      })
    );
    addTask(`shub:${localGl || "AUTO"}`, () =>
      fetchShelfStreams(SPORTS_HUB_BROWSE_ID, SPORTS_LIVE_PARAMS, "Sports", {
        gl: null,
        isGaming: false,
        preferAuth: true,
        force
      })
    );
    if (localGl !== "US") {
      addTask("rec:US", () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl: "US",
          isGaming: false,
          force
        })
      );
    }
    if (localGl !== "JP") {
      addTask("rec:JP", () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl: "JP",
          isGaming: false,
          force
        })
      );
      addTask("ghub:JP", () =>
        fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
          gl: "JP",
          isGaming: true,
          force
        })
      );
    }
    if (localGl !== "BR") {
      addTask("rec:BR", () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl: "BR",
          isGaming: false,
          force
        })
      );
    }
    addTask("news:BR", () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
        gl: "BR",
        isGaming: false,
        isOfficialNews: true,
        force
      })
    );
  } else if (region === "ALL" && language === "en") {
    // High-yield English worldwide single round-trip
    addTask("search:live:US", () =>
      fetchSearchLiveRaw("live", "Live", { gl: "US", sortByViewers: true, maxPages: 1, force })
    );
    addTask("search:news:US", () =>
      fetchSearchLiveRaw("live news", "News", { gl: "US", sortByViewers: true, maxPages: 1, force })
    );
    addTask("search:podcast:US", () =>
      fetchSearchLiveRaw("podcast live", "Podcasts", { gl: "US", sortByViewers: true, maxPages: 1, force })
    );
    addTask(`rec:${localGl || "AUTO"}`, () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
        gl: null,
        isGaming: false,
        preferAuth: true,
        force
      })
    );
    if (localGl !== "US") {
      addTask("rec:US", () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl: "US",
          isGaming: false,
          force
        })
      );
    }
    if (localGl !== "GB") {
      addTask("rec:GB", () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl: "GB",
          isGaming: false,
          force
        })
      );
    }
    addTask("ghub:US", () =>
      fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
        gl: "US",
        isGaming: true,
        force
      })
    );
    addTask("news:US", () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
        gl: "US",
        isGaming: false,
        isOfficialNews: true,
        force
      })
    );
  } else if (region === "ALL") {
    // Specific non-English language worldwide
    addTask(`search:live:${primaryGl}`, () =>
      fetchSearchLiveRaw("live", "Live", { gl: primaryGl, sortByViewers: true, maxPages: 1, force })
    );
    addTask(`search:news:${primaryGl}`, () =>
      fetchSearchLiveRaw("live news", "News", { gl: primaryGl, sortByViewers: true, maxPages: 1, force })
    );
    addTask(`rec:${primaryGl}`, () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
        gl: primaryGl,
        isGaming: false,
        preferAuth: shouldUseHomeAuth(region, primaryGl),
        force
      })
    );
    addTask(`gam:${primaryGl}`, () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.gaming, "Gaming", {
        gl: primaryGl,
        isGaming: true,
        preferAuth: shouldUseHomeAuth(region, primaryGl),
        force
      })
    );
    addTask(`news:${primaryGl}`, () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
        gl: primaryGl,
        isGaming: false,
        isOfficialNews: true,
        preferAuth: shouldUseHomeAuth(region, primaryGl),
        force
      })
    );
    addTask(`ghub:${primaryGl}`, () =>
      fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
        gl: primaryGl,
        isGaming: true,
        preferAuth: shouldUseHomeAuth(region, primaryGl),
        force
      })
    );
    addTask(`shub:${primaryGl}`, () =>
      fetchShelfStreams(SPORTS_HUB_BROWSE_ID, SPORTS_LIVE_PARAMS, "Sports", {
        gl: primaryGl,
        isGaming: false,
        preferAuth: shouldUseHomeAuth(region, primaryGl),
        force
      })
    );
    for (const gl of regions.slice(1, 3)) {
      addTask(`rec:${gl}`, () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl,
          isGaming: false,
          force
        })
      );
      addTask(`news:${gl}`, () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
          gl,
          isGaming: false,
          isOfficialNews: true,
          force
        })
      );
    }
  } else {
    // AUTO or explicit country code: single round-trip across all major shelves + top searches
    const targetGl = region === "AUTO" ? null : region;
    const preferAuth = shouldUseHomeAuth(region, targetGl);
    addTask("rec", () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
        gl: targetGl,
        isGaming: false,
        preferAuth,
        force
      })
    );
    addTask("gam", () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.gaming, "Gaming", {
        gl: targetGl,
        isGaming: true,
        preferAuth,
        force
      })
    );
    addTask("spt", () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.sports, "Sports", {
        gl: targetGl,
        isGaming: false,
        preferAuth,
        force
      })
    );
    addTask("news", () =>
      fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
        gl: targetGl,
        isGaming: false,
        isOfficialNews: true,
        preferAuth,
        force
      })
    );
    addTask("ghub", () =>
      fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
        gl: targetGl,
        isGaming: true,
        preferAuth,
        force
      })
    );
    addTask("shub", () =>
      fetchShelfStreams(SPORTS_HUB_BROWSE_ID, SPORTS_LIVE_PARAMS, "Sports", {
        gl: targetGl,
        isGaming: false,
        preferAuth,
        force
      })
    );
    addTask("search:live", () =>
      fetchSearchLiveRaw("live", "Live", { gl: targetGl, sortByViewers: true, maxPages: 1, preferAuth, force })
    );
    addTask("search:news", () =>
      fetchSearchLiveRaw("live news", "News", { gl: targetGl, sortByViewers: true, maxPages: 1, preferAuth, force })
    );
  }

  // Run all Wave 1 tasks simultaneously with straggler protection: once >=50% of tasks
  // (at least 4) settle with >=40 unique streams, wait at most 90ms for close followers
  // so slow shards never stall first paint; any remaining promises fold cleanly into Wave 2.
  const minTasksForGrace = Math.min(tasks.length, Math.max(4, Math.ceil(tasks.length * 0.5)));
  const { settledResults, settledFlags, pendingEntries } = await runWave1Tasks(tasks, {
    minTasks: minTasksForGrace,
    minStreams: 40,
    graceMs: 90
  });

  const streamChunks = [];
  const continuations = [];
  const pendingPromises = pendingEntries.map((entry) => entry.promise);

  for (let i = 0; i < tasks.length; i++) {
    if (settledFlags[i]) {
      const r = settledResults[i];
      if (!r || r.error) continue;
      if (Array.isArray(r.streams)) streamChunks.push(r.streams);
      if (r.continuation?.token) continuations.push(r.continuation);
    }
  }

  pruneStaleStragglers();
  let runId = "";
  if (pendingPromises.length > 0) {
    runId = `w1_${nextWave1RunId++}`;
    pendingWave1Stragglers.set(runId, {
      createdAt: Date.now(),
      promises: pendingPromises
    });
  }

  const merged = mergeStreamLists(...streamChunks);
  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;

  return {
    shelves: getCoreShelves(),
    streams,
    continuations,
    runId,
    session: getSessionState()
  };
}

export async function fetchTopLiveEnrich({
  region = "AUTO",
  language = "all",
  games = null,
  gamesContinuation = null,
  runId = "",
  force = false
} = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchTopLiveEnrich", [{ region, language, games, gamesContinuation, runId, force }]);
  }

  const regions = getEffectiveRegions(region, language);
  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);
  const secondaryRegions = region === "ALL" ? regions.slice(1, 5) : [];
  const searchGl =
    region === "ALL" && primaryGl === "AU" && (!language || language === "all" || language === "en")
      ? "US"
      : primaryGl;

  pruneStaleStragglers();
  const stragglerEntry = runId ? pendingWave1Stragglers.get(runId) : null;
  if (stragglerEntry) {
    pendingWave1Stragglers.delete(runId);
  }
  const stragglerPromise = stragglerEntry
    ? Promise.all(stragglerEntry.promises)
    : Promise.resolve([]);

  // Remaining non-gaming search buckets + remaining regional shelves run in parallel with Top Games!
  const remainingSearches = TOP_LIVE_NONGAMING_SEARCHES.filter((spec) => {
    if (spec.query === "live" || spec.query === "live news") return false;
    if (region === "ALL" && language === "en" && spec.query === "podcast live") return false;
    return true;
  });

  const extraTasks = remainingSearches.map((spec) => () =>
    fetchSearchLiveRaw(spec.query, spec.label, {
      gl: searchGl,
      sortByViewers: spec.sortByViewers,
      isGaming: false,
      preferAuth: shouldUseHomeAuth(region, searchGl),
      maxPages: 1
    })
  );

  if (region === "ALL") {
    if (!language || language === "all") {
      if (primaryGl !== "GB") {
        extraTasks.push(() =>
          fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
            gl: "GB",
            isGaming: false
          })
        );
        extraTasks.push(() =>
          fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
            gl: "GB",
            isGaming: false,
            isOfficialNews: true
          })
        );
      }
      extraTasks.push(() =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
          gl: "US",
          isGaming: false,
          isOfficialNews: true
        })
      );
      extraTasks.push(() =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
          gl: "JP",
          isGaming: false,
          isOfficialNews: true
        })
      );
    } else if (language === "en") {
      extraTasks.push(() =>
        fetchShelfStreams(SPORTS_HUB_BROWSE_ID, SPORTS_LIVE_PARAMS, "Sports", {
          gl: "US",
          isGaming: false
        })
      );
      if (primaryGl !== "US") {
        extraTasks.push(() =>
          fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
            gl: primaryGl,
            isGaming: true,
            preferAuth
          })
        );
      }
      for (const gl of secondaryRegions) {
        if (gl !== "US" && gl !== "GB") {
          extraTasks.push(() =>
            fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
              gl,
              isGaming: false
            })
          );
        }
        if (gl !== "US") {
          extraTasks.push(() =>
            fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
              gl,
              isGaming: false,
              isOfficialNews: true
            })
          );
        }
      }
    }
  }

  // Also check /live hub JSON in background (cached 5 min) for any dynamic extra shelves beyond the 7 core pills
  const hubCacheKey = `liveHubExtra:${normalizeShardGl(primaryGl)}:${preferAuth ? 1 : 0}`;
  const hubCheckPromise = runShardCached(
    hubCacheKey,
    () =>
      postInnerTubeDiscovery("browse", { browseId: LIVE_HUB_BROWSE_ID }, { gl: primaryGl, preferAuth })
        .then((res) => (res?.json ? parseShelvesFromLiveHubData(res.json, primaryGl) : null)),
    { force, ttlMs: HUB_CHECK_CACHE_TTL_MS }
  ).catch(() => null);

  let activeGames = Array.isArray(games) && games.length > 0 ? games : [];
  let activeGamesCont = gamesContinuation || null;

  const extraBatchPromise = runWithConcurrency(extraTasks, 10, (fn) => fn());

  if (activeGames.length === 0) {
    try {
      const top = await fetchTopGames({ region, language, force });
      activeGames = top.games;
      activeGamesCont = top.continuation;
    } catch {
      activeGames = [];
    }
  }

  const initialGameCount = Math.min(10, activeGames.length);
  const gameTasks = [];
  const gamePrimaryGl = region === "ALL" && language === "en" ? "US" : primaryGl;
  const gamePreferAuth = shouldUseHomeAuth(region, gamePrimaryGl);

  for (let i = 0; i < initialGameCount; i++) {
    const g = activeGames[i];
    if (!g?.browseId) continue;
    gameTasks.push(() =>
      fetchShelfStreams(g.browseId, g.params || GAMING_LIVE_PARAMS, g.title, {
        gl: gamePrimaryGl,
        isGaming: true,
        preferAuth: gamePreferAuth,
        force
      })
    );
    if (region === "ALL" && (!language || language === "all") && i < 4 && gamePrimaryGl !== "JP") {
      gameTasks.push(() =>
        fetchShelfStreams(g.browseId, g.params || GAMING_LIVE_PARAMS, g.title, {
          gl: "JP",
          isGaming: true,
          force
        })
      );
    }
  }

  const [gameResults, extraResults, stragglerResults, hubCheck] = await Promise.all([
    runWithConcurrency(gameTasks, 14, (fn) => fn()),
    extraBatchPromise,
    stragglerPromise,
    hubCheckPromise
  ]);

  const results = [...stragglerResults, ...extraResults, ...gameResults];
  const streamChunks = [];
  const continuations = [];

  if (hubCheck?.allPreview?.length) {
    streamChunks.push(hubCheck.allPreview);
  }

  for (const r of results) {
    if (!r || r.error) continue;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) continuations.push(r.continuation);
  }

  const merged = mergeStreamLists(...streamChunks);
  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;

  return {
    streams,
    continuations,
    games: activeGames,
    gamesContinuation: activeGamesCont,
    nextGameIndex: initialGameCount,
    extraShelves: hubCheck?.extraShelves || [],
    session: getSessionState()
  };
}

export async function fetchTopLivePhase1({ shelves = [], region = "AUTO", language = "all" } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchTopLivePhase1", [{ shelves, region, language }]);
  }
  const regions = getEffectiveRegions(region, language);
  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);
  const secondaryRegions = region === "ALL" ? regions.slice(1, 5) : [];

  const tasks = [
    // Primary region expanded /live shelves
    () => fetchShelfPages(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", { gl: primaryGl, maxPages: 1, isGaming: false, preferAuth }),
    () => fetchShelfPages(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.gaming, "Gaming", { gl: primaryGl, maxPages: 1, isGaming: true, preferAuth }),
    () => fetchShelfPages(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.sports, "Sports", { gl: primaryGl, maxPages: 1, isGaming: false, preferAuth }),
    () => fetchShelfPages(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", { gl: primaryGl, maxPages: 1, isGaming: false, isOfficialNews: true, preferAuth }),
    // Dedicated Gaming Live & Sports Live hubs
    () => fetchShelfPages(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", { gl: primaryGl, maxPages: 1, isGaming: true, preferAuth }),
    () => fetchShelfPages(SPORTS_HUB_BROWSE_ID, SPORTS_LIVE_PARAMS, "Sports", { gl: primaryGl, maxPages: 1, isGaming: false, preferAuth })
  ];

  // Any extra dynamic shelves from /live
  const knownIds = new Set(["recommended", "gaming", "sports", "news", "music", "irl", "podcasts"]);
  for (const s of shelves) {
    if (!knownIds.has(s.id) && s.browseId && s.params) {
      tasks.push(() =>
        fetchShelfPages(s.browseId, s.params, s.label, { gl: primaryGl, maxPages: 1, isGaming: Boolean(s.isGaming), preferAuth })
      );
    }
  }

  // Cross-region Recommended Live + News + Gaming Live when Worldwide is selected
  for (const gl of secondaryRegions) {
    tasks.push(() =>
      fetchShelfPages(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", { gl, maxPages: 1, isGaming: false })
    );
    tasks.push(() =>
      fetchShelfPages(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", { gl, maxPages: 1, isGaming: false, isOfficialNews: true })
    );
  }
  if (region === "ALL" && secondaryRegions.includes("JP")) {
    tasks.push(() =>
      fetchShelfPages(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", { gl: "JP", maxPages: 1, isGaming: true })
    );
  }

  const results = await runWithConcurrency(tasks, 10, (fn) => fn());
  const streamChunks = [];
  const continuations = [];

  for (const r of results) {
    if (!r || r.error) continue;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) continuations.push(r.continuation);
  }

  const merged = mergeStreamLists(...streamChunks);
  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;
  return {
    streams,
    continuations
  };
}

export async function fetchTopLivePhase2({
  region = "AUTO",
  language = "all",
  games = null,
  gamesContinuation = null
} = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchTopLivePhase2", [{ region, language, games, gamesContinuation }]);
  }
  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);

  let activeGames = Array.isArray(games) && games.length > 0 ? games : [];
  let activeGamesCont = gamesContinuation || null;

  // Kick off non-gaming live search buckets immediately so they run in parallel with fetchTopGames
  const searchGl = region === "ALL" && primaryGl === "AU" && (!language || language === "all" || language === "en") ? "US" : primaryGl;
  const nonGamingPromise = runWithConcurrency(
    TOP_LIVE_NONGAMING_SEARCHES,
    5,
    (spec) =>
      fetchSearchLiveRaw(spec.query, spec.label, {
        gl: searchGl,
        sortByViewers: spec.sortByViewers,
        isGaming: false,
        preferAuth: shouldUseHomeAuth(region, searchGl),
        maxPages: 1
      })
  );

  if (activeGames.length === 0) {
    try {
      const top = await fetchTopGames({ region, language });
      activeGames = top.games;
      activeGamesCont = top.continuation;
    } catch {
      activeGames = [];
    }
  }

  const initialGameCount = Math.min(10, activeGames.length);
  const gameTasks = [];

  // Fan out to top games via fast InnerTube JSON
  for (let i = 0; i < initialGameCount; i++) {
    const g = activeGames[i];
    if (!g?.browseId) continue;
    gameTasks.push(() =>
      fetchShelfPages(g.browseId, g.params || GAMING_LIVE_PARAMS, g.title, {
        gl: primaryGl,
        maxPages: 1,
        isGaming: true,
        preferAuth
      })
    );
    // In Worldwide + All Languages mode, also probe top 4 games from JP so huge Asian/VTuber streams surface
    if (region === "ALL" && (!language || language === "all") && i < 4 && primaryGl !== "JP") {
      gameTasks.push(() =>
        fetchShelfPages(g.browseId, g.params || GAMING_LIVE_PARAMS, g.title, {
          gl: "JP",
          maxPages: 1,
          isGaming: true
        })
      );
    }
  }

  const [gameResults, nonGamingResults] = await Promise.all([
    runWithConcurrency(gameTasks, 10, (fn) => fn()),
    nonGamingPromise
  ]);
  const results = [...gameResults, ...nonGamingResults];
  const streamChunks = [];
  const continuations = [];

  for (const r of results) {
    if (!r || r.error) continue;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) continuations.push(r.continuation);
  }

  const merged = mergeStreamLists(...streamChunks);
  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;
  return {
    streams,
    continuations,
    games: activeGames,
    gamesContinuation: activeGamesCont,
    nextGameIndex: initialGameCount
  };
}

async function runNewsBackfill({
  existingIds,
  region = "AUTO",
  language = "all",
  primaryGl = null,
  preferAuth = false,
  force = false
} = {}) {
  const streamsOut = [];
  const continuationsOut = [];
  const seen = new Set(existingIds || []);
  const activeCountry = primaryGl || (sessionState.glKnown ? sessionState.gl : "");
  const backfillRegions =
    region !== "ALL" && activeCountry ? NEWS_BACKFILL_REGIONS[activeCountry] || [] : [];

  if (seen.size < MIN_REGIONAL_NEWS_STREAMS && backfillRegions.length > 0) {
    const bfResults = await runWithConcurrency(
      backfillRegions,
      backfillRegions.length,
      (gl) =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
          gl,
          isGaming: false,
          isOfficialNews: true,
          force
        })
    );
    for (const r of bfResults) {
      if (!r || r.error) continue;
      if (Array.isArray(r.streams) && r.streams.length > 0) {
        streamsOut.push(r.streams);
        for (const s of r.streams) {
          if (s?.videoId) seen.add(s.videoId);
        }
      }
      if (r.continuation?.token) continuationsOut.push(r.continuation);
    }
  }

  if (seen.size < MIN_REGIONAL_NEWS_STREAMS) {
    try {
      const query = getLocalizedNewsQuery(activeCountry, language);
      const searchRes = await fetchSearchLiveRaw(query, "News", {
        gl: primaryGl,
        sortByViewers: false,
        isGaming: false,
        preferAuth,
        maxPages: 1,
        force
      });
      if (Array.isArray(searchRes.streams) && searchRes.streams.length > 0) {
        streamsOut.push(searchRes.streams);
      }
      if (searchRes.continuation?.token) {
        continuationsOut.push(searchRes.continuation);
      }
    } catch {
      // Keep whatever official regional News streams already loaded.
    }
  }

  return {
    streams: streamsOut.length > 0 ? mergeStreamLists(...streamsOut) : [],
    continuations: continuationsOut
  };
}

export async function fetchBrowseShelfFast(
  shelf,
  { region = "AUTO", language = "all", force = false } = {}
) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchBrowseShelfFast", [shelf, { region, language, force }], { force });
  }
  const regions = getEffectiveRegions(region, language);
  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);
  const secondaryRegions = region === "ALL" ? regions.slice(1, 5) : [];

  const tasks = [];
  let primaryExtraPages = 0;
  let primaryCategoryLabel = shelf?.label || "Live";
  let requirePrimaryIdx = -1;
  let minStreams = 14;
  let graceMs = 90;

  if (shelf.id === "recommended") {
    primaryExtraPages = 2;
    primaryCategoryLabel = "Recommended Live";
    requirePrimaryIdx = 0;
    minStreams = 12;
    tasks.push({
      isPrimaryContSource: true,
      fn: () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
          gl: primaryGl,
          isGaming: false,
          preferAuth,
          retryBrandAccount: preferAuth,
          force
        })
    });
    for (const gl of secondaryRegions) {
      tasks.push({
        fn: () =>
          fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.recommended, "Recommended Live", {
            gl,
            isGaming: false,
            force
          })
      });
    }
  } else if (shelf.id === "gaming") {
    primaryExtraPages = 2;
    primaryCategoryLabel = "Gaming";
    requirePrimaryIdx = -1;
    minStreams = 15;
    tasks.push({
      isPrimaryContSource: true,
      fn: () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.gaming, "Gaming", {
          gl: primaryGl,
          isGaming: true,
          preferAuth,
          retryBrandAccount: preferAuth,
          force
        })
    });
    tasks.push({
      fn: () =>
        fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
          gl: primaryGl,
          isGaming: true,
          preferAuth,
          force
        })
    });
    if (region === "ALL" && secondaryRegions.includes("JP")) {
      tasks.push({
        fn: () =>
          fetchShelfStreams(GAMING_HUB_BROWSE_ID, GAMING_LIVE_PARAMS, "Gaming", {
            gl: "JP",
            isGaming: true,
            force
          })
      });
    }
  } else if (shelf.id === "sports") {
    primaryExtraPages = 2;
    primaryCategoryLabel = "Sports";
    requirePrimaryIdx = -1;
    minStreams = 12;
    tasks.push({
      isPrimaryContSource: true,
      fn: () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.sports, "Sports", {
          gl: primaryGl,
          isGaming: false,
          preferAuth,
          retryBrandAccount: preferAuth,
          force
        })
    });
    tasks.push({
      fn: () =>
        fetchShelfStreams(SPORTS_HUB_BROWSE_ID, SPORTS_LIVE_PARAMS, "Sports", {
          gl: primaryGl,
          isGaming: false,
          preferAuth,
          force
        })
    });
    for (const gl of secondaryRegions.slice(0, 2)) {
      tasks.push({
        fn: () =>
          fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.sports, "Sports", {
            gl,
            isGaming: false,
            force
          })
      });
    }
  } else if (shelf.id === "news") {
    primaryExtraPages = 1;
    primaryCategoryLabel = "News";
    requirePrimaryIdx = 0;
    minStreams = 8;
    tasks.push({
      isPrimaryContSource: true,
      fn: () =>
        fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
          gl: primaryGl,
          isGaming: false,
          isOfficialNews: true,
          preferAuth,
          retryBrandAccount: preferAuth,
          force
        })
    });
    for (const gl of secondaryRegions) {
      tasks.push({
        fn: () =>
          fetchShelfStreams(LIVE_HUB_BROWSE_ID, LIVE_SHELF_PARAMS.news, "News", {
            gl,
            isGaming: false,
            isOfficialNews: true,
            force
          })
      });
    }
  } else if (EXTRA_CATEGORY_SEARCHES[shelf.id]) {
    const activeCountry = primaryGl || (sessionState.glKnown ? sessionState.gl : "");
    const specs = getCategorySearchSpecs(shelf.id, activeCountry, language);
    minStreams = 16;
    graceMs = 110;
    for (const spec of specs) {
      tasks.push({
        fn: () =>
          fetchSearchLiveRaw(spec.query, spec.label, {
            gl: primaryGl,
            sortByViewers: spec.sortByViewers,
            isGaming: false,
            preferAuth,
            maxPages: 1,
            force
          })
      });
    }
  } else if (shelf.browseId && shelf.params) {
    primaryExtraPages = 2;
    primaryCategoryLabel = shelf.label || "Live";
    requirePrimaryIdx = 0;
    tasks.push({
      isPrimaryContSource: true,
      fn: () =>
        fetchShelfStreams(shelf.browseId, shelf.params, shelf.label, {
          gl: primaryGl,
          isGaming: Boolean(shelf.isGaming),
          preferAuth,
          retryBrandAccount: preferAuth,
          force
        })
    });
  }

  const { settledResults, settledFlags, pendingEntries } = await runWave1Tasks(tasks, {
    requirePrimaryIdx,
    minTasks: 1,
    minStreams,
    graceMs
  });

  const streamChunks = [];
  const continuations = [];
  let primaryContinuation = null;
  let anyTaskSucceeded = false;

  for (let i = 0; i < tasks.length; i++) {
    if (!settledFlags[i]) continue;
    const r = settledResults[i];
    if (!r || r.error) continue;
    anyTaskSucceeded = true;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) {
      if (tasks[i].isPrimaryContSource && primaryExtraPages > 0) {
        primaryContinuation = r.continuation;
      } else {
        continuations.push(r.continuation);
      }
    }
  }

  if (
    tasks.length === 0 ||
    (!anyTaskSucceeded && pendingEntries.length === 0 && Array.isArray(shelf.streams) && shelf.streams.length > 0)
  ) {
    streamChunks.unshift(shelf.streams || []);
  } else if (tasks.length > 0 && !anyTaskSucceeded && pendingEntries.length === 0) {
    throw new Error(`Could not load live streams for ${shelf.label || shelf.id}.`);
  }

  let merged = mergeStreamLists(...streamChunks);
  let newsBackfilledInWave1 = false;

  // If official regional News returned 0 streams with no pending tasks, run backfill before
  // returning Wave 1 so the UI never flashes an empty state before Wave 2 arrives.
  if (
    shelf.id === "news" &&
    merged.length === 0 &&
    !primaryContinuation &&
    pendingEntries.length === 0
  ) {
    const bf = await runNewsBackfill({
      existingIds: [],
      region,
      language,
      primaryGl,
      preferAuth,
      force
    });
    if (bf.streams.length > 0) {
      merged = mergeStreamLists(merged, bf.streams);
    }
    if (bf.continuations.length > 0) {
      continuations.push(...bf.continuations);
    }
    newsBackfilledInWave1 = true;
  }

  const needsNewsBackfill =
    shelf.id === "news" && !newsBackfilledInWave1 && merged.length < MIN_REGIONAL_NEWS_STREAMS;
  const needsGamingMeta = shelf.id === "gaming";
  const needsEnrich = Boolean(
    pendingEntries.length > 0 ||
      (primaryContinuation && primaryExtraPages > 0) ||
      needsNewsBackfill ||
      needsGamingMeta
  );

  pruneStaleStragglers();
  let runId = "";
  if (needsEnrich && (pendingEntries.length > 0 || needsNewsBackfill)) {
    runId = `sh_${nextWave1RunId++}`;
    pendingShelfRuns.set(runId, {
      createdAt: Date.now(),
      pendingEntries,
      existingIds: needsNewsBackfill ? merged.map((s) => s.videoId) : null
    });
  }

  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;
  return {
    streams,
    continuations,
    primaryContinuation,
    primaryExtraPages,
    primaryCategoryLabel,
    runId,
    needsEnrich,
    session: getSessionState()
  };
}

export async function fetchBrowseShelfEnrich(
  shelf,
  {
    region = "AUTO",
    language = "all",
    runId = "",
    primaryContinuation = null,
    primaryExtraPages = 0,
    primaryCategoryLabel = "",
    existingCount = 0,
    games = null,
    gamesContinuation = null,
    force = false
  } = {}
) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchBrowseShelfEnrich", [
      shelf,
      {
        region,
        language,
        runId,
        primaryContinuation,
        primaryExtraPages,
        primaryCategoryLabel,
        existingCount,
        games,
        gamesContinuation,
        force
      }
    ]);
  }

  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);

  pruneStaleStragglers();
  const runEntry = runId ? pendingShelfRuns.get(runId) : null;
  if (runEntry) {
    pendingShelfRuns.delete(runId);
  }
  const pendingEntries = Array.isArray(runEntry?.pendingEntries) ? runEntry.pendingEntries : [];

  const stragglersPromise =
    pendingEntries.length > 0
      ? Promise.all(
          pendingEntries.map((entry) =>
            entry.promise.then((res) => ({ isPrimaryContSource: entry.isPrimaryContSource, res }))
          )
        )
      : Promise.resolve([]);

  const directContPromise =
    primaryContinuation?.token && primaryExtraPages > 0
      ? fetchContinuationPages(primaryContinuation, {
          maxPages: primaryExtraPages,
          categoryLabel: primaryCategoryLabel || shelf?.label || "Live"
        }).catch(() => ({ streams: [], continuation: primaryContinuation }))
      : Promise.resolve(null);

  const hasReusableGames = Array.isArray(games) && games.length > 0;
  const gamingTopGamesPromise =
    shelf?.id === "gaming"
      ? hasReusableGames
        ? Promise.resolve({
            games,
            gamesContinuation: gamesContinuation || null,
            nextGameIndex: 0
          })
        : fetchTopGames({ region, language, force })
            .then((top) => ({
              games: top.games,
              gamesContinuation: top.continuation,
              nextGameIndex: 0
            }))
            .catch(() => null)
      : Promise.resolve(null);

  const [stragglerItems, directContRes, gamesMeta] = await Promise.all([
    stragglersPromise,
    directContPromise,
    gamingTopGamesPromise
  ]);

  const streamChunks = [];
  const continuations = [];
  let deferredPrimaryCont = null;

  for (const item of stragglerItems) {
    const r = item?.res;
    if (!r || r.error) continue;
    if (Array.isArray(r.streams) && r.streams.length > 0) {
      streamChunks.push(r.streams);
    }
    if (r.continuation?.token) {
      if (item.isPrimaryContSource && primaryExtraPages > 0 && !primaryContinuation) {
        deferredPrimaryCont = r.continuation;
      } else {
        continuations.push(r.continuation);
      }
    }
  }

  if (directContRes) {
    if (Array.isArray(directContRes.streams) && directContRes.streams.length > 0) {
      streamChunks.push(directContRes.streams);
    }
    if (directContRes.continuation?.token) {
      continuations.push(directContRes.continuation);
    }
  } else if (deferredPrimaryCont?.token && primaryExtraPages > 0) {
    const deferredRes = await fetchContinuationPages(deferredPrimaryCont, {
      maxPages: primaryExtraPages,
      categoryLabel: primaryCategoryLabel || shelf?.label || "Live"
    }).catch(() => ({ streams: [], continuation: deferredPrimaryCont }));
    if (Array.isArray(deferredRes.streams) && deferredRes.streams.length > 0) {
      streamChunks.push(deferredRes.streams);
    }
    if (deferredRes.continuation?.token) {
      continuations.push(deferredRes.continuation);
    }
  }

  let merged = mergeStreamLists(...streamChunks);

  // Backfill News only when the active region's official youtube.com/live News shelf is sparse.
  if (shelf?.id === "news") {
    const seenIds = new Set(Array.isArray(runEntry?.existingIds) ? runEntry.existingIds : []);
    for (const s of merged) {
      if (s?.videoId) seenIds.add(s.videoId);
    }
    const effectiveTotal = runEntry?.existingIds
      ? seenIds.size
      : Math.max(existingCount + merged.length, seenIds.size);

    if (effectiveTotal < MIN_REGIONAL_NEWS_STREAMS) {
      const bf = await runNewsBackfill({
        existingIds: Array.from(seenIds),
        region,
        language,
        primaryGl,
        preferAuth,
        force
      });
      if (bf.streams.length > 0) {
        merged = mergeStreamLists(merged, bf.streams);
      }
      if (bf.continuations.length > 0) {
        continuations.push(...bf.continuations);
      }
    }
  }

  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;
  return {
    streams,
    continuations,
    ...(gamesMeta || {}),
    session: getSessionState()
  };
}

export async function fetchBrowseShelfInitial(shelf, { region = "AUTO", language = "all", force = false } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchBrowseShelfInitial", [shelf, { region, language, force }], { force });
  }
  const w1 = await fetchBrowseShelfFast(shelf, { region, language, force });
  if (!w1.needsEnrich) {
    const continuations = [
      ...(w1.primaryContinuation ? [w1.primaryContinuation] : []),
      ...(w1.continuations || [])
    ];
    return {
      streams: w1.streams,
      continuations
    };
  }
  const w2 = await fetchBrowseShelfEnrich(shelf, {
    region,
    language,
    runId: w1.runId,
    primaryContinuation: w1.primaryContinuation,
    primaryExtraPages: w1.primaryExtraPages,
    primaryCategoryLabel: w1.primaryCategoryLabel,
    existingCount: w1.streams.length,
    force
  });
  return {
    streams: mergeStreamLists(w1.streams, w2.streams),
    continuations: [...(w1.continuations || []), ...(w2.continuations || [])],
    ...(w2.games ? { games: w2.games, gamesContinuation: w2.gamesContinuation, nextGameIndex: w2.nextGameIndex } : {})
  };
}

export async function fetchMoreWave(pagination, { region = "AUTO", language = "all" } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchMoreWave", [pagination, { region, language }]);
  }
  const existingConts = Array.isArray(pagination?.continuations) ? [...pagination.continuations] : [];
  let games = Array.isArray(pagination?.games) ? [...pagination.games] : [];
  let gamesContinuation = pagination?.gamesContinuation || null;
  let nextGameIndex = pagination?.nextGameIndex ?? 0;

  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);

  const nextContinuations = [];

  // Advance up to 4 active continuations (2 pages each) IN PARALLEL with any game directory expansion.
  const batchConts = existingConts.slice(0, 4);
  const remainingConts = existingConts.slice(4);
  const contPromise =
    batchConts.length > 0
      ? runWithConcurrency(batchConts, 4, (cont) => fetchContinuationPages(cont, { maxPages: 2 }))
      : Promise.resolve([]);

  // If this feed also fans out across games, pull the next batch of 8 games concurrently with continuations.
  const gamesPromise = (async () => {
    if (games.length === 0 && !gamesContinuation) return [];
    if (nextGameIndex >= games.length && gamesContinuation) {
      try {
        const more = await fetchMoreGames(gamesContinuation);
        const seen = new Set(games.map((g) => g.browseId));
        for (const g of more.games) {
          if (!seen.has(g.browseId)) {
            seen.add(g.browseId);
            games.push(g);
          }
        }
        gamesContinuation = more.continuation;
      } catch {
        gamesContinuation = null;
      }
    }

    const endIdx = Math.min(nextGameIndex + 8, games.length);
    const gameTasks = [];
    for (let i = nextGameIndex; i < endIdx; i++) {
      const g = games[i];
      if (!g?.browseId) continue;
      gameTasks.push(() =>
        fetchShelfStreams(g.browseId, g.params || GAMING_LIVE_PARAMS, g.title, {
          gl: primaryGl,
          isGaming: true,
          preferAuth
        })
      );
    }
    nextGameIndex = endIdx;
    return gameTasks.length > 0 ? runWithConcurrency(gameTasks, 8, (fn) => fn()) : [];
  })();

  const [contResults, gameResults] = await Promise.all([contPromise, gamesPromise]);
  const results = [...contResults, ...gameResults];
  const streamChunks = [];

  for (const r of results) {
    if (!r || r.error) continue;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) nextContinuations.push(r.continuation);
  }

  // Rotate remaining continuations to the front so all sources get fair pagination turns
  const mergedContinuations = [...remainingConts, ...nextContinuations];
  const hasMoreGames = nextGameIndex < games.length || Boolean(gamesContinuation);
  const hasMore = mergedContinuations.length > 0 || hasMoreGames;

  const merged = mergeStreamLists(...streamChunks);
  const streams = language && language !== "all" ? await enrichStreamsLanguage(merged) : merged;
  return {
    streams,
    pagination: {
      continuations: mergedContinuations,
      games,
      gamesContinuation,
      nextGameIndex
    },
    hasMore
  };
}

// ---------------------------------------------------------------------------
// Browse Games & Game Detail (Fast InnerTube JSON + Region Support)
// ---------------------------------------------------------------------------

const BARE_GOOGLEUSERCONTENT_RE = /^https:\/\/(?:yt3|lh\d+)\.googleusercontent\.com\/[^=?#]+$/i;

export function buildGameBoxArtVariants(rawUrl) {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) return { boxArt: "", boxArtSmall: "" };
  if (BARE_GOOGLEUSERCONTENT_RE.test(normalized)) {
    return {
      boxArt: `${normalized}=w360-h480-c-k-c0x00ffffff-no-rj`,
      boxArtSmall: `${normalized}=w240-h320-c-k-c0x00ffffff-no-rj`
    };
  }
  return { boxArt: normalized, boxArtSmall: "" };
}

function extractGamesFromData(root, gl = null, visitorData = "") {
  const games = [];
  const seen = new Set();
  let continuation = null;
  const responseVisitor = root?.responseContext?.visitorData || visitorData || "";

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) walk(node[i]);
      return;
    }

    if (node.gameCardRenderer) {
      const g = node.gameCardRenderer;
      const game = g.game?.gameDetailsRenderer;
      if (game) {
        const title = getText(game.title);
        const ep = game.endpoint?.browseEndpoint;
        const browseId = ep?.browseId || "";
        if (title && browseId && !seen.has(browseId)) {
          seen.add(browseId);
          const viewersText = getText(game.liveViewersText);
          const thumbs = game.boxArt?.thumbnails || [];
          const rawBoxArt = thumbs.length > 0 ? thumbs[thumbs.length - 1].url : "";
          const art = buildGameBoxArtVariants(rawBoxArt);
          games.push({
            browseId,
            params: ep?.params || GAMING_LIVE_PARAMS,
            title,
            boxArt: art.boxArt,
            ...(art.boxArtSmall ? { boxArtSmall: art.boxArtSmall } : {}),
            viewers: parseViewerCount(viewersText),
            viewersText: viewersText.replace(/\s*worldwide$/i, "").trim() || "Live"
          });
        }
      }
      return;
    }

    if (node.continuationItemRenderer && !continuation) {
      const cmd = node.continuationItemRenderer?.continuationEndpoint?.continuationCommand;
      if (cmd?.token) {
        continuation = {
          token: cmd.token,
          apiUrl: "/youtubei/v1/browse",
          gl: gl || (sessionState.glKnown ? sessionState.gl : null),
          visitorData: responseVisitor
        };
      }
      return;
    }

    for (const key in node) {
      if (SKIP_STREAM_WALK_KEYS.has(key)) continue;
      const val = node[key];
      if (val && typeof val === "object") {
        walk(val);
      }
    }
  }

  if (root && typeof root === "object" && !Array.isArray(root) && (root.responseContext || root.topbar)) {
    if (root.contents) walk(root.contents);
    if (root.onResponseReceivedActions) walk(root.onResponseReceivedActions);
    if (root.onResponseReceivedEndpoints) walk(root.onResponseReceivedEndpoints);
    if (root.continuationContents) walk(root.continuationContents);
  } else {
    walk(root);
  }
  return { games, continuation };
}

export async function fetchTopGames({ region = "AUTO", language = "all", force = false } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchTopGames", [{ region, language, force }], { force });
  }
  const primaryGl = resolvePrimaryGl(region, language);
  const shardKey = `topGames:${region}:${!language || language === "all" ? "all" : language}:${normalizeShardGl(primaryGl)}`;

  return runShardCached(
    shardKey,
    async () => {
      try {
        const shouldMergeExtra = region === "ALL" && (!language || language === "all");
        const extraGl = primaryGl === "JP" ? "US" : "JP";

        const [primarySettled, extraSettled] = await Promise.allSettled([
          postInnerTube(
            "browse",
            { browseId: GAMING_HUB_BROWSE_ID, params: GAMING_GAMES_PARAMS },
            { gl: primaryGl }
          ),
          shouldMergeExtra
            ? postInnerTube(
                "browse",
                { browseId: GAMING_HUB_BROWSE_ID, params: GAMING_GAMES_PARAMS },
                { gl: extraGl }
              )
            : Promise.resolve(null)
        ]);

        const primary =
          primarySettled.status === "fulfilled" && primarySettled.value
            ? extractGamesFromData(primarySettled.value, primaryGl)
            : null;
        const extra =
          shouldMergeExtra && extraSettled.status === "fulfilled" && extraSettled.value
            ? extractGamesFromData(extraSettled.value, extraGl)
            : null;

        if (primary && primary.games.length > 0) {
          if (extra && extra.games.length > 0) {
            const map = new Map();
            for (const g of [...primary.games, ...extra.games]) {
              const prev = map.get(g.browseId);
              if (!prev || (g.viewers ?? -1) > (prev.viewers ?? -1)) {
                map.set(g.browseId, g);
              }
            }
            return { games: Array.from(map.values()), continuation: primary.continuation };
          }
          return primary;
        }
        if (extra && extra.games.length > 0) {
          return extra;
        }
      } catch {
        // Fallback to HTML directory if InnerTube fails
      }

      const html = await fetchHtml(`${YT_BASE}/gaming/games`);
      const data = extractBalancedJson(html, "var ytInitialData =");
      if (!data) throw new Error("Could not parse YouTube Gaming directory.");
      return extractGamesFromData(data, primaryGl);
    },
    { force, ttlMs: SHARD_CACHE_TTL_MS, clone: cloneGamesPageResult }
  );
}

export async function fetchMoreGames(continuation) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchMoreGames", [continuation]);
  }
  if (!continuation?.token) return { games: [], continuation: null };
  const gl = continuation.gl || (sessionState.glKnown ? sessionState.gl : null);
  const json = await postInnerTube(
    "browse",
    { continuation: continuation.token },
    { gl, visitorData: continuation.visitorData }
  );
  return extractGamesFromData(json, gl, json?.responseContext?.visitorData || continuation.visitorData || "");
}

export async function fetchGameStreamsFast(
  browseId,
  gameTitle = "Gaming",
  { region = "AUTO", language = "all", params = GAMING_LIVE_PARAMS, force = false } = {}
) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi(
      "fetchGameStreamsFast",
      [browseId, gameTitle, { region, language, params, force }],
      { force }
    );
  }
  const regions = getEffectiveRegions(region, language);
  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);

  const tasks = [];
  let primaryExtraPages = 0;
  if (region === "ALL") {
    // Probe 3 geographically diverse regions in parallel so Western, Asian, and LatAm streams all surface
    const diverseRegions =
      !language || language === "all"
        ? [...new Set([primaryGl, "JP", "BR", "US"])].slice(0, 3)
        : regions.slice(0, 3);
    for (const gl of diverseRegions) {
      tasks.push({
        fn: () =>
          fetchShelfStreams(browseId, params || GAMING_LIVE_PARAMS, gameTitle, {
            gl,
            isGaming: true,
            preferAuth: shouldUseHomeAuth(region, gl),
            force
          })
      });
    }
  } else {
    primaryExtraPages = 1;
    tasks.push({
      isPrimaryContSource: true,
      fn: () =>
        fetchShelfStreams(browseId, params || GAMING_LIVE_PARAMS, gameTitle, {
          gl: primaryGl,
          isGaming: true,
          preferAuth,
          force
        })
    });
  }

  const { settledResults, settledFlags, pendingEntries } = await runWave1Tasks(tasks, {
    minTasks: 1,
    minStreams: 16,
    graceMs: 100
  });

  const streamChunks = [];
  const continuations = [];
  let primaryContinuation = null;
  let anySucceeded = false;

  for (let i = 0; i < tasks.length; i++) {
    if (!settledFlags[i]) continue;
    const r = settledResults[i];
    if (!r || r.error) continue;
    anySucceeded = true;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) {
      if (tasks[i].isPrimaryContSource && primaryExtraPages > 0) {
        primaryContinuation = r.continuation;
      } else {
        continuations.push(r.continuation);
      }
    }
  }

  let streams = mergeStreamLists(...streamChunks);

  if (streams.length === 0 && pendingEntries.length === 0) {
    // Fallback to direct channel /live HTML if InnerTube returned empty or failed
    try {
      const html = await fetchHtml(`${YT_BASE}/channel/${encodeURIComponent(browseId)}/live`);
      const data = extractBalancedJson(html, "var ytInitialData =");
      if (data) {
        const fallback = walkCollectStreams(data, gameTitle, { gl: primaryGl, isGaming: true });
        streams = fallback.streams;
        if (fallback.continuation) continuations.push(fallback.continuation);
      } else if (!anySucceeded) {
        throw new Error(`Could not load live streams for ${gameTitle}.`);
      }
    } catch (err) {
      if (!anySucceeded) throw err;
    }
  }

  const needsEnrich = Boolean(
    pendingEntries.length > 0 || (primaryContinuation && primaryExtraPages > 0)
  );
  pruneStaleStragglers();
  let runId = "";
  if (pendingEntries.length > 0) {
    runId = `gm_${nextWave1RunId++}`;
    pendingGameRuns.set(runId, {
      createdAt: Date.now(),
      promises: pendingEntries.map((entry) => entry.promise)
    });
  }

  if (language && language !== "all" && streams.length > 0) {
    await enrichStreamsLanguage(streams);
  }
  return {
    streams,
    continuations,
    primaryContinuation,
    primaryExtraPages,
    runId,
    needsEnrich,
    continuation: continuations[0] || primaryContinuation || null,
    session: getSessionState()
  };
}

export async function fetchGameStreamsEnrich(
  browseId,
  gameTitle = "Gaming",
  {
    region = "AUTO",
    language = "all",
    runId = "",
    primaryContinuation = null,
    primaryExtraPages = 0
  } = {}
) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchGameStreamsEnrich", [
      browseId,
      gameTitle,
      { region, language, runId, primaryContinuation, primaryExtraPages }
    ]);
  }

  pruneStaleStragglers();
  const runEntry = runId ? pendingGameRuns.get(runId) : null;
  if (runEntry) {
    pendingGameRuns.delete(runId);
  }

  const [stragglerResults, contRes] = await Promise.all([
    runEntry ? Promise.all(runEntry.promises) : Promise.resolve([]),
    primaryContinuation?.token && primaryExtraPages > 0
      ? fetchContinuationPages(primaryContinuation, {
          maxPages: primaryExtraPages,
          categoryLabel: gameTitle
        }).catch(() => ({ streams: [], continuation: primaryContinuation }))
      : Promise.resolve(null)
  ]);

  const streamChunks = [];
  const continuations = [];

  for (const r of stragglerResults) {
    if (!r || r.error) continue;
    if (Array.isArray(r.streams) && r.streams.length > 0) streamChunks.push(r.streams);
    if (r.continuation?.token) continuations.push(r.continuation);
  }
  if (contRes) {
    if (Array.isArray(contRes.streams) && contRes.streams.length > 0) streamChunks.push(contRes.streams);
    if (contRes.continuation?.token) continuations.push(contRes.continuation);
  }

  const merged = mergeStreamLists(...streamChunks);
  const streams =
    language && language !== "all" && merged.length > 0
      ? await enrichStreamsLanguage(merged)
      : merged;
  return {
    streams,
    continuations,
    session: getSessionState()
  };
}

export async function fetchGameStreams(
  browseId,
  gameTitle = "Gaming",
  { region = "AUTO", language = "all", params = GAMING_LIVE_PARAMS, force = false } = {}
) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchGameStreams", [browseId, gameTitle, { region, language, params, force }], { force });
  }
  const w1 = await fetchGameStreamsFast(browseId, gameTitle, { region, language, params, force });
  if (!w1.needsEnrich) {
    const continuations = [
      ...(w1.primaryContinuation ? [w1.primaryContinuation] : []),
      ...(w1.continuations || [])
    ];
    return {
      streams: w1.streams,
      continuations,
      continuation: continuations[0] || null
    };
  }
  const w2 = await fetchGameStreamsEnrich(browseId, gameTitle, {
    region,
    language,
    runId: w1.runId,
    primaryContinuation: w1.primaryContinuation,
    primaryExtraPages: w1.primaryExtraPages
  });
  const continuations = [...(w1.continuations || []), ...(w2.continuations || [])];
  return {
    streams: mergeStreamLists(w1.streams, w2.streams),
    continuations,
    continuation: continuations[0] || null
  };
}

// ---------------------------------------------------------------------------
// Live Search (Fast InnerTube JSON + Region Support)
// ---------------------------------------------------------------------------

export async function searchLiveStreams(query, { region = "AUTO", language = "all", force = false } = {}) {
  const trimmed = (query || "").trim();
  if (!trimmed) return { streams: [], continuations: [], continuation: null };
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("searchLiveStreams", [trimmed, { region, language, force }], { force });
  }

  const regions = getEffectiveRegions(region, language);
  const primaryGl = resolvePrimaryGl(region, language);
  const preferAuth = shouldUseHomeAuth(region, primaryGl);

  // Combine view-sorted live search + relevance live search for deeper coverage
  const tasks = [
    () => fetchSearchLiveRaw(trimmed, `Search: ${trimmed}`, { gl: primaryGl, sortByViewers: true, maxPages: 1, preferAuth, force }),
    () => fetchSearchLiveRaw(trimmed, `Search: ${trimmed}`, { gl: primaryGl, sortByViewers: false, maxPages: 1, preferAuth, force })
  ];

  if (region === "ALL" && regions.length > 1) {
    const secondGl = regions[1];
    tasks.push(() =>
      fetchSearchLiveRaw(trimmed, `Search: ${trimmed}`, { gl: secondGl, sortByViewers: true, maxPages: 1, force })
    );
  }

  const results = await runWithConcurrency(tasks, 3, (fn) => fn());
  const streamChunks = [];
  const continuations = [];
  let anySucceeded = false;

  for (const r of results) {
    if (!r || r.error) continue;
    anySucceeded = true;
    if (Array.isArray(r.streams)) streamChunks.push(r.streams);
    if (r.continuation?.token) continuations.push(r.continuation);
  }

  const streams = mergeStreamLists(...streamChunks);
  if (streams.length > 0 || anySucceeded) {
    if (language && language !== "all" && streams.length > 0) {
      await enrichStreamsLanguage(streams);
    }
    return {
      streams,
      continuations,
      continuation: continuations[0] || null
    };
  }

  // Fallback to HTML search page if InnerTube returned empty
  const url = `${YT_BASE}/results?search_query=${encodeURIComponent(trimmed)}&sp=EgJAAQ%253D%253D`;
  const html = await fetchHtml(url);
  const data = extractBalancedJson(html, "var ytInitialData =");
  if (!data) throw new Error("Could not parse YouTube search results.");
  const res = walkCollectStreams(data, `Search: ${trimmed}`, { gl: primaryGl });
  if (res.continuation) {
    res.continuation.apiUrl = "/youtubei/v1/search";
  }
  if (language && language !== "all" && res.streams.length > 0) {
    await enrichStreamsLanguage(res.streams);
  }
  return {
    streams: res.streams,
    continuations: res.continuation ? [res.continuation] : [],
    continuation: res.continuation
  };
}

// ---------------------------------------------------------------------------
// Watch / Stream Game Metadata Extraction & Enrichment
// ---------------------------------------------------------------------------

function cleanGameTitle(raw) {
  const title = String(raw || "").trim();
  if (!title) return "";
  const lower = title.toLowerCase();
  if (lower === "gaming" || lower === "games") return "";
  return title;
}

export function extractGameFromWatchData(root) {
  if (!root || typeof root !== "object") return null;
  let found = null;

  function walk(node) {
    if (!node || typeof node !== "object" || found) return;
    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item);
        if (found) return;
      }
      return;
    }

    // 1. Structured description Games attribute section
    if (node.videoAttributesSectionViewModel) {
      const vas = node.videoAttributesSectionViewModel;
      const header = (vas.headerTitle || "").trim();
      const footerBtn = vas.footerButton?.buttonViewModel;
      const footerIcon = footerBtn?.iconName || "";
      const footerEp = footerBtn?.onTap?.innertubeCommand;
      const footerBrowseId = footerEp?.browseEndpoint?.browseId || "";
      const footerUrl = footerEp?.commandMetadata?.webCommandMetadata?.url || "";

      const isGamesSection =
        /^games?$/i.test(header) ||
        footerIcon === "GAMING_LOGO" ||
        footerBrowseId === GAMING_HUB_BROWSE_ID ||
        footerUrl === "/gaming";

      if (isGamesSection && Array.isArray(vas.videoAttributeViewModels)) {
        for (const item of vas.videoAttributeViewModels) {
          const vm = item?.videoAttributeViewModel;
          const title = cleanGameTitle(vm?.title);
          if (title) {
            found = {
              game: title,
              gameId: vm?.onTap?.innertubeCommand?.browseEndpoint?.browseId || ""
            };
            return;
          }
        }
      }
    }

    // 2. Structured description hero card layout (A/B variant)
    if (node.cardViewModel) {
      const card = node.cardViewModel;
      const heroBody = card.bodyContent?.heroCardBodyViewModel;
      const topBadge = heroBody?.topContent?.thumbnailBadgeViewModel;
      const badgeText = (topBadge?.text || "").trim();
      const badgeIcons = (topBadge?.icon?.sources || []).map(
        (s) => s?.clientResource?.imageName || ""
      );

      const isGameCard =
        card.accessibilityId === "gaming_hero_card" ||
        /^games?$/i.test(badgeText) ||
        badgeIcons.some((name) => /GAME_CONTROLLER|GAMING/i.test(name));

      if (isGameCard) {
        const items = heroBody?.bodyContent?.linearLayoutViewModel?.items || [];
        for (const item of items) {
          const rows = item?.contentMetadataViewModel?.metadataRows || [];
          for (const row of rows) {
            const partText = getText(row?.metadataParts?.[0]?.text) || row?.a11yLabel || "";
            const title = cleanGameTitle(partText);
            if (title) {
              found = {
                game: title,
                gameId:
                  card.rendererContext?.commandContext?.onTap?.innertubeCommand?.browseEndpoint
                    ?.browseId || ""
              };
              return;
            }
          }
        }
      }
    }

    // 3. Legacy richMetadataRenderer box-art card
    if (node.richMetadataRenderer) {
      const rm = node.richMetadataRenderer;
      if (rm.style === "RICH_METADATA_RENDERER_STYLE_BOX_ART") {
        const title = cleanGameTitle(getText(rm.title));
        if (title) {
          found = {
            game: title,
            gameId: rm.endpoint?.browseEndpoint?.browseId || ""
          };
          return;
        }
      }
    }

    for (const [key, val] of Object.entries(node)) {
      if (key === "secondaryResults" || key === "playerOverlays") continue;
      walk(val);
      if (found) return;
    }
  }

  // Prefer targeted watch-page branches first to avoid scanning recommendations or chat.
  const hasWatchBranches =
    Array.isArray(root.engagementPanels) ||
    Boolean(root.contents?.twoColumnWatchNextResults?.results);

  if (hasWatchBranches) {
    if (Array.isArray(root.engagementPanels)) {
      walk(root.engagementPanels);
    }
    if (!found && root.contents?.twoColumnWatchNextResults?.results) {
      walk(root.contents.twoColumnWatchNextResults.results);
    }
  } else {
    walk(root);
  }

  return found;
}

const videoGameCache = new Map();
const VIDEO_GAME_CACHE_TTL_MS = 90_000;
const VIDEO_GAME_CACHE_LIMIT = 500;

function getCachedVideoGame(videoId) {
  const entry = videoGameCache.get(videoId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    videoGameCache.delete(videoId);
    return null;
  }
  return entry;
}

function setCachedVideoGame(videoId, game, gameId) {
  if (videoGameCache.size >= VIDEO_GAME_CACHE_LIMIT) {
    videoGameCache.clear();
  }
  videoGameCache.set(videoId, {
    game: game || "",
    gameId: gameId || "",
    expiresAt: Date.now() + VIDEO_GAME_CACHE_TTL_MS
  });
}

function applyGameToStream(stream, game, gameId) {
  stream.game = game || "";
  stream.gameId = gameId || "";
  stream.gameChecked = true;
  if (stream.game) {
    stream.isGaming = true;
    stream.category = pickBetterCategory(stream.category, stream.game);
  }
}

async function fetchVideoGameMetadata(videoId, { force = false } = {}) {
  if (!videoId) return { game: "", gameId: "" };
  if (!force) {
    const cached = getCachedVideoGame(videoId);
    if (cached) return { game: cached.game, gameId: cached.gameId };
  }

  let json = null;
  const useAuth = sessionState.loggedIn === true;
  try {
    json = await postInnerTube("next", { videoId }, { authenticated: useAuth });
  } catch (err) {
    if (useAuth && /HTTP 401\b/.test(err?.message || "")) {
      json = await postInnerTube("next", { videoId }, { authenticated: false });
    } else {
      throw err;
    }
  }

  const extracted = extractGameFromWatchData(json);
  const game = extracted?.game || "";
  const gameId = extracted?.gameId || "";
  setCachedVideoGame(videoId, game, gameId);
  return { game, gameId };
}

export async function fetchVideoGamesBatch(videoIds, { force = false } = {}) {
  if (!Array.isArray(videoIds) || videoIds.length === 0) return { map: {}, rateLimited: false };
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchVideoGamesBatch", [videoIds, { force }]);
  }
  const map = {};
  let rateLimited = false;
  await Promise.all(
    videoIds.map(async (videoId) => {
      try {
        const meta = await fetchVideoGameMetadata(videoId, { force });
        map[videoId] = meta;
      } catch (err) {
        if (/HTTP (403|429)\b/.test(err?.message || "")) {
          rateLimited = true;
        }
      }
    })
  );
  return { map, rateLimited };
}

export async function enrichStreamsGame(
  streams,
  { force = false, maxCount = 24, concurrency = 4, onProgress = null } = {}
) {
  if (!Array.isArray(streams) || streams.length === 0) return streams;

  const uncached = [];
  let changedFromCache = false;

  for (const s of streams) {
    if (!s?.videoId || (!force && s.gameChecked)) continue;
    if (!force) {
      const cached = getCachedVideoGame(s.videoId);
      if (cached) {
        applyGameToStream(s, cached.game, cached.gameId);
        if (cached.game) changedFromCache = true;
        continue;
      }
    }
    uncached.push(s);
  }

  if (changedFromCache && typeof onProgress === "function") {
    onProgress(streams);
  }

  if (uncached.length === 0) return streams;

  // Resolve highest-viewer streams first so the top of the subscriptions pane fills in immediately.
  const queue = [...uncached]
    .sort((a, b) => (b.viewers ?? -1) - (a.viewers ?? -1))
    .slice(0, maxCount);

  const useBatchRpc = shouldProxyViaBackground();

  for (let i = 0; i < queue.length; i += concurrency) {
    const batch = queue.slice(i, i + concurrency);
    let batchChanged = false;
    let rateLimited = false;

    if (useBatchRpc) {
      try {
        const resp = await fetchVideoGamesBatch(
          batch.map((s) => s.videoId),
          { force }
        );
        rateLimited = Boolean(resp?.rateLimited);
        const map = resp?.map || {};
        for (const s of batch) {
          const meta = map[s.videoId];
          if (!meta) continue;
          setCachedVideoGame(s.videoId, meta.game, meta.gameId);
          applyGameToStream(s, meta.game, meta.gameId);
          if (meta.game) batchChanged = true;
        }
      } catch {
        // Leave gameChecked false on transient errors so a later load can retry.
      }
    } else {
      await Promise.all(
        batch.map(async (s) => {
          try {
            const meta = await fetchVideoGameMetadata(s.videoId, { force });
            applyGameToStream(s, meta.game, meta.gameId);
            if (meta.game) batchChanged = true;
          } catch (err) {
            if (/HTTP (403|429)\b/.test(err?.message || "")) {
              rateLimited = true;
            }
            // Leave gameChecked false on transient errors so a later load can retry.
          }
        })
      );
    }

    if (batchChanged && typeof onProgress === "function") {
      onProgress(streams);
    }

    if (rateLimited) break;
  }

  return streams;
}

// ---------------------------------------------------------------------------
// Single-Channel /live Checking (for Subscriptions Guide Enrichment)
// ---------------------------------------------------------------------------

function parseWatchOrChannelLiveHtml(html) {
  const pr = extractBalancedJson(html, "var ytInitialPlayerResponse =");
  const init = extractBalancedJson(html, "var ytInitialData =");

  const chMeta = init?.metadata?.channelMetadataRenderer;
  let channelId = chMeta?.externalId || pr?.videoDetails?.channelId || "";
  let name = chMeta?.title || pr?.videoDetails?.author || "";
  let handle = "";
  let avatar = chMeta?.avatar?.thumbnails?.[0]?.url || "";

  if (chMeta?.vanityChannelUrl) {
    const m = chMeta.vanityChannelUrl.match(/\/(@[^/?#]+)/);
    if (m) handle = m[1];
  }

  let primaryInfo = null;
  let owner = null;
  if (init) {
    function walk(node) {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        for (const x of node) walk(x);
        return;
      }
      if (node.videoPrimaryInfoRenderer && !primaryInfo) primaryInfo = node.videoPrimaryInfoRenderer;
      if (node.videoOwnerRenderer && !owner) owner = node.videoOwnerRenderer;
      if (primaryInfo && owner) return;
      for (const v of Object.values(node)) walk(v);
    }
    walk(init);
  }

  if (owner) {
    name = name || getText(owner.title);
    avatar = avatar || owner.thumbnail?.thumbnails?.[0]?.url || "";
    const ep = owner.navigationEndpoint?.browseEndpoint;
    if (ep?.browseId) channelId = channelId || ep.browseId;
    if (ep?.canonicalBaseUrl?.startsWith("/@")) handle = handle || ep.canonicalBaseUrl.slice(1);
  }

  const microLive = pr?.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
  const isLiveNow = Boolean(
    microLive?.isLiveNow ||
      (pr?.videoDetails?.isLive && pr?.playabilityStatus?.status === "OK")
  );

  let liveStream = null;
  if (isLiveNow && pr?.videoDetails?.videoId) {
    const vid = pr.videoDetails.videoId;
    const vcr = primaryInfo?.viewCount?.videoViewCountRenderer;
    const exactStr = vcr?.originalViewCount || getText(vcr?.viewCount) || getText(vcr?.extraShortViewCount);
    const viewers = parseViewerCount(exactStr);
    const extractedGame = extractGameFromWatchData(init);
    const game = extractedGame?.game || "";
    const gameId = extractedGame?.gameId || "";
    const microCategory = pr.microformat?.playerMicroformatRenderer?.category || "";
    setCachedVideoGame(vid, game, gameId);

    liveStream = {
      videoId: vid,
      title: pr.videoDetails.title || getText(primaryInfo?.title) || "Live Stream",
      channelName: name || pr.videoDetails.author || "Unknown",
      channelId,
      handle,
      channelUrl: handle ? `${YT_BASE}/${handle}` : channelId ? `${YT_BASE}/channel/${channelId}` : "",
      avatar: normalizeUrl(avatar),
      thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault_live.jpg`,
      viewers,
      viewersText: viewers != null ? `${formatViewers(viewers)} watching` : "LIVE",
      category: game || microCategory || "Live",
      game,
      gameId,
      gameChecked: true,
      isGaming: Boolean(game) || microCategory.toLowerCase() === "gaming",
      url: `${YT_BASE}/watch?v=${vid}`,
      startTimestamp: microLive?.startTimestamp || "",
      lang: "",
      langSource: ""
    };
  }

  return {
    channel: {
      channelId,
      name: name || handle || "Unknown Channel",
      handle,
      avatar: normalizeUrl(avatar)
    },
    liveStream
  };
}

async function checkChannelLive(channel) {
  const pathUrl = channel.channelId
    ? `${YT_BASE}/channel/${encodeURIComponent(channel.channelId)}/live`
    : channel.handle
      ? `${YT_BASE}/${channel.handle.startsWith("@") ? channel.handle : "@" + channel.handle}/live`
      : null;

  if (!pathUrl) return { channel, liveStream: null };

  const html = await fetchHtml(pathUrl);
  const parsed = parseWatchOrChannelLiveHtml(html);

  const mergedChannel = {
    ...channel,
    channelId: parsed.channel.channelId || channel.channelId,
    name: parsed.channel.name || channel.name,
    handle: parsed.channel.handle || channel.handle,
    avatar: parsed.channel.avatar || channel.avatar
  };

  if (parsed.liveStream && !parsed.liveStream.avatar && mergedChannel.avatar) {
    parsed.liveStream.avatar = mergedChannel.avatar;
  }

  return { channel: mergedChannel, liveStream: parsed.liveStream };
}

// ---------------------------------------------------------------------------
// Authenticated YouTube Subscriptions Live Detection
// ---------------------------------------------------------------------------

function extractLiveGuideChannels(guideJson) {
  const liveChannels = [];
  const seen = new Set();

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) walk(node[i]);
      return;
    }

    if (node.guideEntryRenderer) {
      const g = node.guideEntryRenderer;
      const isLive = Boolean(g.badges?.liveBroadcasting);
      const ep = g.navigationEndpoint?.browseEndpoint;
      const browseId = ep?.browseId || "";
      if (isLive && browseId.startsWith("UC") && !seen.has(browseId)) {
        seen.add(browseId);
        const canonical = ep?.canonicalBaseUrl || "";
        liveChannels.push({
          channelId: browseId,
          name: getText(g.formattedTitle) || "Live Channel",
          handle: canonical.startsWith("/@") ? canonical.slice(1) : "",
          avatar: normalizeUrl(g.thumbnail?.thumbnails?.[0]?.url || "")
        });
      }
      return;
    }

    for (const key in node) {
      if (SKIP_STREAM_WALK_KEYS.has(key)) continue;
      const val = node[key];
      if (val && typeof val === "object") {
        walk(val);
      }
    }
  }

  if (guideJson && typeof guideJson === "object" && Array.isArray(guideJson.items)) {
    walk(guideJson.items);
  } else {
    walk(guideJson);
  }
  return liveChannels;
}

async function checkChannelLiveFast(channel) {
  if (channel.channelId) {
    try {
      const json = await postInnerTube(
        "browse",
        { browseId: channel.channelId, params: CHANNEL_STREAMS_PARAMS },
        { authenticated: sessionState.loggedIn === true }
      );
      const { streams } = walkCollectStreams(json, "Subscriptions");
      if (streams.length > 0) {
        for (const s of streams) {
          if (!s.channelId) s.channelId = channel.channelId;
          if (!s.channelName || s.channelName === "Unknown") s.channelName = channel.name || "Live Channel";
          if (!s.handle && channel.handle) s.handle = channel.handle;
          if (!s.avatar && channel.avatar) s.avatar = channel.avatar;
          if (!s.channelUrl) {
            s.channelUrl = s.handle
              ? `${YT_BASE}/${s.handle}`
              : `${YT_BASE}/channel/${channel.channelId}`;
          }
        }
        return { channel, liveStreams: streams };
      }
    } catch {
      // Fallback to /live HTML below
    }
  }
  const fallback = await checkChannelLive(channel);
  return {
    channel: fallback.channel,
    liveStreams: fallback.liveStream ? [fallback.liveStream] : []
  };
}

function getInnerTubeLoggedInFlag(json) {
  const stp = json?.responseContext?.serviceTrackingParams;
  if (!Array.isArray(stp)) return null;
  for (const service of stp) {
    for (const p of service?.params || []) {
      if (p?.key === "logged_in") {
        if (p.value === "1") return true;
        if (p.value === "0") return false;
      }
    }
  }
  return null;
}

export async function fetchSubscriptionsLive({ force = false } = {}) {
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchSubscriptionsLive", [{ force }], { force });
  }

  // Fast signed-out detection via cookies when running in extension/SW context
  let hasSapisid = false;
  if (globalThis.chrome?.cookies?.get) {
    const auth = await computeSapisidHash();
    if (!auth) {
      sessionState.loggedIn = false;
      sessionState.authUser = "0";
      sessionState.pageId = "";
      notifySessionUpdated();
      return { loggedIn: false, liveStreams: [], totalSubsChecked: 0 };
    }
    hasSapisid = true;
  }

  // Fetch FEsubscriptions JSON and authenticated guide IN PARALLEL (eliminates 1.5MB HTML + serial waterfall)
  let feedStreams = [];
  let guideLiveChannels = [];
  let loggedIn = null;

  const [subsSettled, guideSettled] = await Promise.allSettled([
    postInnerTube("browse", { browseId: "FEsubscriptions" }, { authenticated: true }),
    postInnerTube("guide", {}, { authenticated: true })
  ]);

  if (guideSettled.status === "fulfilled" && guideSettled.value) {
    guideLiveChannels = extractLiveGuideChannels(guideSettled.value);
    const guideLoggedIn = getInnerTubeLoggedInFlag(guideSettled.value);
    if (guideLoggedIn === true) loggedIn = true;
  }

  let feSubsValid = false;
  if (subsSettled.status === "fulfilled" && subsSettled.value) {
    const feLoggedIn = getInnerTubeLoggedInFlag(subsSettled.value);
    if (feLoggedIn === true) {
      loggedIn = true;
      feSubsValid = true;
      const parsed = walkCollectStreams(subsSettled.value, "Subscriptions");
      feedStreams = parsed.streams;
    } else if (feLoggedIn === false && loggedIn !== true) {
      loggedIn = false;
    }
  }

  // Fallback to HTML /feed/subscriptions if InnerTube FEsubscriptions failed or needs multi-account/Brand Account metadata
  const shouldTryHtmlFallback =
    !feSubsValid && (loggedIn !== false || (hasSapisid && !sessionState.htmlBootstrapped));
  if (shouldTryHtmlFallback) {
    const prevAuthSig = `${sessionState.authUser}|${sessionState.pageId}`;
    const html = await fetchHtml(`${YT_BASE}/feed/subscriptions`);
    loggedIn = sessionState.loggedIn === true;
    if (!loggedIn) {
      return { loggedIn: false, liveStreams: [], totalSubsChecked: 0 };
    }
    const data = extractBalancedJson(html, "var ytInitialData =");
    feedStreams = data ? walkCollectStreams(data, "Subscriptions").streams : [];

    const nextAuthSig = `${sessionState.authUser}|${sessionState.pageId}`;
    if (guideLiveChannels.length === 0 || nextAuthSig !== prevAuthSig) {
      try {
        const guideJson = await postInnerTube("guide", {}, { authenticated: true });
        guideLiveChannels = extractLiveGuideChannels(guideJson);
      } catch (err) {
        console.warn("[Live for YouTube] Guide endpoint skipped:", err?.message || err);
      }
    }
  }

  if (loggedIn !== true) {
    return { loggedIn: false, liveStreams: [], totalSubsChecked: 0 };
  }

  const streamByChannel = new Map();
  const streamByVideo = new Map();

  for (const s of feedStreams) {
    s.source = "yt_subs";
    streamByVideo.set(s.videoId, s);
    if (s.channelId) streamByChannel.set(s.channelId, s);
  }

  const missingFromFeed = guideLiveChannels.filter((c) => !streamByChannel.has(c.channelId)).slice(0, 20);

  if (missingFromFeed.length > 0) {
    const checked = await runWithConcurrency(missingFromFeed, 6, (ch) => checkChannelLiveFast(ch));
    for (const res of checked) {
      if (res && !res.error && Array.isArray(res.liveStreams)) {
        for (const s of res.liveStreams) {
          s.source = "yt_subs";
          if (!streamByVideo.has(s.videoId)) {
            streamByVideo.set(s.videoId, s);
          }
        }
      }
    }
  }

  return {
    loggedIn: true,
    liveStreams: Array.from(streamByVideo.values()),
    guideCount: guideLiveChannels.length
  };
}

// ---------------------------------------------------------------------------
// Watch Page & Channel Details (Stream Info, About, Past Streams, Videos)
// ---------------------------------------------------------------------------

function unwrapYoutubeRedirectUrl(rawUrl) {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl, YT_BASE);
    if (parsed.pathname === "/redirect") {
      const q = parsed.searchParams.get("q");
      if (q && /^https?:\/\//i.test(q)) return q;
    }
    if (/^https?:\/\//i.test(parsed.href)) return parsed.href;
  } catch {
    // ignore
  }
  return "";
}

function findNestedKeyValue(root, targetKey, predicate = null) {
  let found = null;
  const seen = new Set();
  function walk(node) {
    if (found !== null || !node || typeof node !== "object" || seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    if (Object.prototype.hasOwnProperty.call(node, targetKey)) {
      const candidate = node[targetKey];
      if (!predicate || predicate(candidate)) {
        found = candidate;
        return;
      }
    }
    for (const val of Object.values(node)) walk(val);
  }
  walk(root);
  return found;
}

function normalizeLikeStatus(raw) {
  const upper = String(raw || "").trim().toUpperCase();
  if (upper === "LIKE" || upper === "LIKED") return "LIKE";
  if (upper === "DISLIKE" || upper === "DISLIKED") return "DISLIKE";
  return "INDIFFERENT";
}

function cleanLikeCountTitle(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed || /^(like|dislike)$/i.test(trimmed)) return "";
  return trimmed;
}

function parseExactLikeNumber(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  const match =
    raw.match(/along with\s+([\d,]+)\s+other/i) ||
    raw.match(/^([\d,]+)\s+likes?$/i) ||
    raw.match(/^([\d,]+)$/);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function extractWatchEntityMaps(root) {
  const likeStatusByKey = new Map();
  const likeCountByKey = new Map();
  const subscriptionByKey = new Map();
  let firstLikeStatus = "";
  let firstLikeCountEntity = null;
  let firstSubscriptionState = null;

  const mutations = root?.frameworkUpdates?.entityBatchUpdate?.mutations;
  if (Array.isArray(mutations)) {
    for (const m of mutations) {
      const key = String(m?.entityKey || "");
      const payload = m?.payload;
      if (!payload || typeof payload !== "object") continue;

      if (payload.likeStatusEntity) {
        const status = normalizeLikeStatus(payload.likeStatusEntity.likeStatus);
        const entityKey = String(payload.likeStatusEntity.key || key);
        if (entityKey) likeStatusByKey.set(entityKey, status);
        if (key && key !== entityKey) likeStatusByKey.set(key, status);
        if (!firstLikeStatus) firstLikeStatus = status;
      }

      if (payload.likeCountEntity) {
        const lce = payload.likeCountEntity;
        const entityKey = String(lce.key || key);
        if (entityKey) likeCountByKey.set(entityKey, lce);
        if (key && key !== entityKey) likeCountByKey.set(key, lce);
        if (!firstLikeCountEntity) firstLikeCountEntity = lce;
      }

      if (payload.subscriptionStateEntity && typeof payload.subscriptionStateEntity.subscribed === "boolean") {
        const sub = payload.subscriptionStateEntity.subscribed;
        const entityKey = String(payload.subscriptionStateEntity.key || key);
        if (entityKey) subscriptionByKey.set(entityKey, sub);
        if (key && key !== entityKey) subscriptionByKey.set(key, sub);
        if (firstSubscriptionState === null) firstSubscriptionState = sub;
      }
    }
  }

  return {
    likeStatusByKey,
    likeCountByKey,
    subscriptionByKey,
    firstLikeStatus,
    firstLikeCountEntity,
    firstSubscriptionState
  };
}

function extractLikeCountVariants(lce) {
  if (!lce || typeof lce !== "object") return null;
  const likedCompact = cleanLikeCountTitle(getText(lce.likeCountIfLiked));
  const indifferentCompact = cleanLikeCountTitle(getText(lce.likeCountIfIndifferent));
  const dislikedCompact = cleanLikeCountTitle(getText(lce.likeCountIfDisliked));
  const likedExpanded = getText(lce.expandedLikeCountIfLiked).trim();
  const indifferentExpanded = getText(lce.expandedLikeCountIfIndifferent).trim();
  const dislikedExpanded = getText(lce.expandedLikeCountIfDisliked).trim();

  let likedNumber = null;
  if (lce.likeCountIfLikedNumber != null && String(lce.likeCountIfLikedNumber).trim() !== "") {
    const parsed = Number(String(lce.likeCountIfLikedNumber).replace(/[^\d]/g, ""));
    if (Number.isFinite(parsed) && parsed >= 0) likedNumber = parsed;
  }

  const hasAny = Boolean(
    likedCompact ||
      indifferentCompact ||
      dislikedCompact ||
      likedExpanded ||
      indifferentExpanded ||
      dislikedExpanded ||
      likedNumber != null
  );
  if (!hasAny) return null;

  return {
    LIKE: { compact: likedCompact, expanded: likedExpanded },
    INDIFFERENT: { compact: indifferentCompact, expanded: indifferentExpanded },
    DISLIKE: { compact: dislikedCompact, expanded: dislikedExpanded },
    likedNumber
  };
}

export function extractLikeInfoFromWatch(vpi, entityMaps = null) {
  const empty = {
    likeCountText: "",
    likeExactText: "",
    likeCount: null,
    likeStatus: "INDIFFERENT",
    likeParams: "",
    dislikeParams: "",
    removeLikeParams: "",
    removeDislikeParams: "",
    likeCountVariants: null,
    ratingsDisabled: false
  };
  const buttons = vpi?.videoActions?.menuRenderer?.topLevelButtons;
  if (!Array.isArray(buttons)) return empty;

  for (const btn of buttons) {
    const seg = btn?.segmentedLikeDislikeButtonViewModel;
    if (seg) {
      const likeVm = seg.likeButtonViewModel?.likeButtonViewModel || null;
      const dislikeVm = seg.dislikeButtonViewModel?.dislikeButtonViewModel || null;
      const likeToggle = likeVm?.toggleButtonViewModel?.toggleButtonViewModel || null;
      const dislikeToggle = dislikeVm?.toggleButtonViewModel?.toggleButtonViewModel || null;
      const defaultLikeVm = likeToggle?.defaultButtonViewModel?.buttonViewModel || null;
      const toggledLikeVm = likeToggle?.toggledButtonViewModel?.buttonViewModel || null;
      const defaultDislikeVm = dislikeToggle?.defaultButtonViewModel?.buttonViewModel || null;
      const toggledDislikeVm = dislikeToggle?.toggledButtonViewModel?.buttonViewModel || null;

      const statusKey = String(
        likeVm?.likeStatusEntityKey ||
          likeVm?.likeStatusEntity?.key ||
          dislikeVm?.dislikeEntityKey ||
          ""
      );
      let likeStatus = "INDIFFERENT";
      if (statusKey && entityMaps?.likeStatusByKey?.has(statusKey)) {
        likeStatus = entityMaps.likeStatusByKey.get(statusKey);
      } else if (likeVm?.likeStatusEntity?.likeStatus) {
        likeStatus = normalizeLikeStatus(likeVm.likeStatusEntity.likeStatus);
      } else if (entityMaps?.firstLikeStatus) {
        likeStatus = entityMaps.firstLikeStatus;
      } else if (likeToggle?.isToggled === true) {
        likeStatus = "LIKE";
      } else if (dislikeToggle?.isToggled === true) {
        likeStatus = "DISLIKE";
      }

      const countKey = String(seg.likeCountEntity?.key || "");
      const lce =
        (countKey && entityMaps?.likeCountByKey?.get(countKey)) ||
        entityMaps?.firstLikeCountEntity ||
        seg.likeCountEntity ||
        null;
      const likeCountVariants = extractLikeCountVariants(lce);

      const defaultTitle = cleanLikeCountTitle(defaultLikeVm?.title);
      const toggledTitle = cleanLikeCountTitle(toggledLikeVm?.title);
      const variantForStatus = likeCountVariants?.[likeStatus] || null;
      const likeCountText =
        variantForStatus?.compact ||
        (likeStatus === "LIKE" ? toggledTitle || defaultTitle : defaultTitle || toggledTitle);

      const defaultA11y = String(defaultLikeVm?.accessibilityText || "").trim();
      const toggledA11y = String(toggledLikeVm?.accessibilityText || "").trim();
      let likeCount = null;
      if (likeCountVariants?.likedNumber != null) {
        likeCount =
          likeStatus === "LIKE"
            ? likeCountVariants.likedNumber
            : Math.max(0, likeCountVariants.likedNumber - 1);
      } else if (variantForStatus?.expanded) {
        likeCount = parseExactLikeNumber(variantForStatus.expanded);
      }
      if (likeCount == null && likeCountText && /^\d[\d,]*$/.test(likeCountText)) {
        likeCount = parseExactLikeNumber(likeCountText);
      }
      if (likeCount == null) {
        const fromToggled = parseExactLikeNumber(toggledA11y);
        const fromDefault = parseExactLikeNumber(defaultA11y);
        if (likeStatus === "LIKE") {
          if (fromToggled != null) {
            likeCount = fromToggled;
          } else if (fromDefault != null) {
            likeCount = /along with\s+[\d,]+\s+other/i.test(defaultA11y)
              ? fromDefault + 1
              : fromDefault;
          }
        } else {
          likeCount = fromDefault != null ? fromDefault : fromToggled;
        }
      }

      const likeExactText =
        (likeCount != null ? `${likeCount.toLocaleString("en-US")} likes` : "") ||
        variantForStatus?.expanded ||
        (likeStatus === "LIKE" ? toggledA11y || defaultA11y : defaultA11y || toggledA11y);

      const likeEp = findNestedKeyValue(
        defaultLikeVm,
        "likeEndpoint",
        (ep) => ep && (ep.status === "LIKE" || Boolean(ep.likeParams))
      );
      const removeLikeEp = findNestedKeyValue(
        toggledLikeVm,
        "likeEndpoint",
        (ep) => ep && (ep.status === "INDIFFERENT" || Boolean(ep.removeLikeParams))
      );
      const dislikeEp = findNestedKeyValue(
        defaultDislikeVm,
        "likeEndpoint",
        (ep) => ep && (ep.status === "DISLIKE" || Boolean(ep.dislikeParams))
      );
      const removeDislikeEp = findNestedKeyValue(
        toggledDislikeVm,
        "likeEndpoint",
        (ep) => ep && (ep.status === "INDIFFERENT" || Boolean(ep.removeLikeParams))
      );

      const likeParams = String(likeEp?.likeParams || "");
      const removeLikeParams = String(removeLikeEp?.removeLikeParams || "");
      const dislikeParams = String(dislikeEp?.dislikeParams || "");
      const removeDislikeParams = String(removeDislikeEp?.removeLikeParams || removeLikeParams);
      const ratingsDisabled = Boolean(defaultLikeVm?.isDisabled && defaultDislikeVm?.isDisabled);

      return {
        likeCountText,
        likeExactText,
        likeCount,
        likeStatus,
        likeParams,
        dislikeParams,
        removeLikeParams,
        removeDislikeParams,
        likeCountVariants,
        ratingsDisabled
      };
    }

    const legacySeg = btn?.segmentedLikeDislikeButtonRenderer;
    const legacyLike = legacySeg?.likeButton?.toggleButtonRenderer;
    if (legacyLike) {
      const legacyDislike = legacySeg?.dislikeButton?.toggleButtonRenderer || null;
      const likeStatus = legacyLike.isToggled
        ? "LIKE"
        : legacyDislike?.isToggled
          ? "DISLIKE"
          : "INDIFFERENT";
      const defaultTitle = cleanLikeCountTitle(getText(legacyLike.defaultText));
      const toggledTitle = cleanLikeCountTitle(getText(legacyLike.toggledText));
      const likeCountText =
        likeStatus === "LIKE" ? toggledTitle || defaultTitle : defaultTitle || toggledTitle;
      const a11y =
        (likeStatus === "LIKE"
          ? legacyLike.toggledAccessibilityData?.accessibilityData?.label
          : legacyLike.accessibilityData?.accessibilityData?.label) ||
        legacyLike.accessibilityData?.accessibilityData?.label ||
        "";
      let likeCount =
        likeCountText && /^\d[\d,]*$/.test(likeCountText)
          ? parseExactLikeNumber(likeCountText)
          : parseExactLikeNumber(a11y);
      if (likeCount == null && likeCountText === "" && /along with\s+0\s+other/i.test(a11y)) {
        likeCount = likeStatus === "LIKE" ? 1 : 0;
      }
      const likeParams = String(legacyLike.defaultServiceEndpoint?.likeEndpoint?.likeParams || "");
      const removeLikeParams = String(
        legacyLike.toggledServiceEndpoint?.likeEndpoint?.removeLikeParams || ""
      );
      const dislikeParams = String(
        legacyDislike?.defaultServiceEndpoint?.likeEndpoint?.dislikeParams || ""
      );
      const removeDislikeParams = String(
        legacyDislike?.toggledServiceEndpoint?.likeEndpoint?.removeLikeParams || removeLikeParams
      );
      return {
        likeCountText,
        likeExactText: likeCount != null ? `${likeCount.toLocaleString("en-US")} likes` : a11y,
        likeCount,
        likeStatus,
        likeParams,
        dislikeParams,
        removeLikeParams,
        removeDislikeParams,
        likeCountVariants: null,
        ratingsDisabled: Boolean(legacyLike.isDisabled && legacyDislike?.isDisabled)
      };
    }
  }

  return empty;
}

export function extractSubscribeInfoFromWatch(vsi, entityMaps = null, fallbackChannelId = "") {
  if (!vsi || typeof vsi !== "object") {
    return {
      subscribed: null,
      canSubscribe: Boolean(fallbackChannelId),
      subscribeParams: "",
      unsubscribeParams: "",
      subscribeChannelIds: fallbackChannelId ? [fallbackChannelId] : [],
      unsubscribeChannelIds: fallbackChannelId ? [fallbackChannelId] : []
    };
  }

  const sbr = vsi?.subscribeButton?.subscribeButtonRenderer || null;
  if (sbr) {
    const entityKey = String(sbr.subscribedEntityKey || "");
    let subscribed = null;
    if (entityKey && entityMaps?.subscriptionByKey?.has(entityKey)) {
      subscribed = entityMaps.subscriptionByKey.get(entityKey);
    } else if (typeof sbr.subscribed === "boolean") {
      subscribed = sbr.subscribed;
    } else if (typeof entityMaps?.firstSubscriptionState === "boolean") {
      subscribed = entityMaps.firstSubscriptionState;
    }

    const subEp = findNestedKeyValue(sbr.onSubscribeEndpoints, "subscribeEndpoint");
    const unsubEp = findNestedKeyValue(sbr.onUnsubscribeEndpoints, "unsubscribeEndpoint");
    const defaultIds = sbr.channelId
      ? [String(sbr.channelId)]
      : fallbackChannelId
        ? [fallbackChannelId]
        : [];
    const subscribeChannelIds =
      Array.isArray(subEp?.channelIds) && subEp.channelIds.length > 0
        ? subEp.channelIds.map(String)
        : defaultIds;
    const unsubscribeChannelIds =
      Array.isArray(unsubEp?.channelIds) && unsubEp.channelIds.length > 0
        ? unsubEp.channelIds.map(String)
        : subscribeChannelIds;

    return {
      subscribed,
      canSubscribe: sbr.enabled !== false && subscribeChannelIds.length > 0,
      subscribeParams: String(subEp?.params || ""),
      unsubscribeParams: String(unsubEp?.params || ""),
      subscribeChannelIds,
      unsubscribeChannelIds
    };
  }

  const sbvm = vsi?.subscribeButton?.subscribeButtonViewModel || null;
  if (sbvm) {
    const entityKey = String(sbvm.stateEntityStoreKey || sbvm.subscribeStateEntityStoreKey || "");
    let subscribed = null;
    if (entityKey && entityMaps?.subscriptionByKey?.has(entityKey)) {
      subscribed = entityMaps.subscriptionByKey.get(entityKey);
    } else if (typeof sbvm.isSubscribed === "boolean") {
      subscribed = sbvm.isSubscribed;
    } else if (typeof entityMaps?.firstSubscriptionState === "boolean") {
      subscribed = entityMaps.firstSubscriptionState;
    }

    const subEp = findNestedKeyValue(
      sbvm.subscribeButtonContent || sbvm,
      "subscribeEndpoint"
    );
    const unsubEp = findNestedKeyValue(
      sbvm.unsubscribeButtonContent || sbvm,
      "unsubscribeEndpoint"
    );
    const defaultIds = sbvm.channelId
      ? [String(sbvm.channelId)]
      : fallbackChannelId
        ? [fallbackChannelId]
        : [];
    const subscribeChannelIds =
      Array.isArray(subEp?.channelIds) && subEp.channelIds.length > 0
        ? subEp.channelIds.map(String)
        : defaultIds;
    const unsubscribeChannelIds =
      Array.isArray(unsubEp?.channelIds) && unsubEp.channelIds.length > 0
        ? unsubEp.channelIds.map(String)
        : subscribeChannelIds;

    return {
      subscribed,
      canSubscribe: sbvm.disableSubscribeButton !== true && subscribeChannelIds.length > 0,
      subscribeParams: String(subEp?.params || ""),
      unsubscribeParams: String(unsubEp?.params || ""),
      subscribeChannelIds,
      unsubscribeChannelIds
    };
  }

  // Own channel or disabled subscription UI when vsi is present without a subscribe button
  return {
    subscribed: null,
    canSubscribe: false,
    subscribeParams: "",
    unsubscribeParams: "",
    subscribeChannelIds: [],
    unsubscribeChannelIds: []
  };
}

function extractOwnerVerified(vsi) {
  const badges = vsi?.owner?.videoOwnerRenderer?.badges;
  if (!Array.isArray(badges)) return false;
  return badges.some((b) => {
    const style = b?.metadataBadgeRenderer?.style || "";
    const icon = b?.metadataBadgeRenderer?.icon?.iconType || "";
    return /VERIFIED/i.test(style) || /CHECK_CIRCLE/i.test(icon);
  });
}

function extractChannelVodItems(root, { excludeVideoId = "", excludeLive = false, limit = 12 } = {}) {
  const items = [];
  const seen = new Set();

  function pushItem(item) {
    if (!item?.videoId || item.videoId === excludeVideoId || seen.has(item.videoId)) return;
    if (items.length >= limit) return;
    seen.add(item.videoId);
    items.push(item);
  }

  function walk(node) {
    if (!node || typeof node !== "object" || items.length >= limit) return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }

    if (node.lockupViewModel) {
      const l = node.lockupViewModel;
      if (NON_VIDEO_LOCKUP_TYPES.has(l.contentType)) return;
      const videoId =
        l.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint?.videoId ||
        l.contentId ||
        "";
      if (!VIDEO_ID_RE.test(String(videoId)) || videoId === excludeVideoId) return;

      const thumbVm = l.contentImage?.thumbnailViewModel;
      let duration = "";
      let isLiveItem = false;
      for (const ov of thumbVm?.overlays || []) {
        const badges =
          ov?.thumbnailBottomOverlayViewModel?.badges ||
          ov?.thumbnailOverlayBadgeViewModel?.thumbnailBadges ||
          [];
        for (const b of badges) {
          const bvm = b?.thumbnailBadgeViewModel;
          if (!bvm) continue;
          const bStyle = String(bvm.badgeStyle || "");
          const bText = String(bvm.text || "").trim();
          if (/LIVE/i.test(bStyle) || bText.toUpperCase() === "LIVE") {
            isLiveItem = true;
          } else if (bText && /\d:\d/.test(bText) && !duration) {
            duration = bText;
          }
        }
      }

      const metaRows =
        l.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
      const parts = [];
      for (const row of metaRows) {
        for (const part of row?.metadataParts || []) {
          const t = getText(part?.text).trim();
          if (t) parts.push(t);
        }
      }
      if (parts.some((p) => /\bwatching\b/i.test(p))) {
        isLiveItem = true;
      }
      if (excludeLive && isLiveItem) return;
      if (excludeLive && !duration && parts.some((p) => /\b(upcoming|scheduled|premieres)\b/i.test(p))) {
        return;
      }

      const title = getText(l.metadata?.lockupMetadataViewModel?.title).trim();
      if (!title) return;
      const sources = thumbVm?.image?.sources || [];
      const thumbnail = pickBestThumbnail(sources, videoId);
      const viewsText = parts.find((p) => /\bviews?\b/i.test(p)) || "";
      const publishedText =
        parts.find((p) => /\b(ago|streamed|premiered)\b/i.test(p)) ||
        parts.find((p) => p !== viewsText) ||
        "";

      pushItem({
        videoId,
        title,
        thumbnail,
        duration,
        viewsText,
        publishedText,
        isLive: isLiveItem,
        url: `${YT_BASE}/watch?v=${videoId}`
      });
      return;
    }

    if (node.videoRenderer || node.gridVideoRenderer) {
      const v = node.videoRenderer || node.gridVideoRenderer;
      const videoId = v.videoId || "";
      if (!videoId || videoId === excludeVideoId) return;
      const isLiveItem = hasLiveBadge(v.badges, v.thumbnailOverlays);
      if (excludeLive && (isLiveItem || v.upcomingEventData)) return;

      const title = getText(v.title).trim();
      if (!title) return;
      const duration = getText(v.lengthText).trim();
      const viewsText = (getText(v.shortViewCountText) || getText(v.viewCountText)).trim();
      const publishedText = getText(v.publishedTimeText).trim();
      const thumbnail = pickBestThumbnail(v.thumbnail?.thumbnails, videoId);

      pushItem({
        videoId,
        title,
        thumbnail,
        duration,
        viewsText,
        publishedText,
        isLive: isLiveItem,
        url: `${YT_BASE}/watch?v=${videoId}`
      });
      return;
    }

    for (const val of Object.values(node)) walk(val);
  }

  walk(root);
  return items;
}

function findAboutContinuationToken(root) {
  let token = "";
  function walk(node) {
    if (!node || typeof node !== "object" || token) return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    if (node.continuationCommand?.token && node.continuationCommand?.request === "CONTINUATION_REQUEST_TYPE_BROWSE") {
      token = node.continuationCommand.token;
      return;
    }
    for (const val of Object.values(node)) walk(val);
  }
  walk(root);
  return token;
}

function findAboutChannelViewModel(root) {
  let found = null;
  function walk(node) {
    if (!node || typeof node !== "object" || found) return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    if (node.aboutChannelViewModel) {
      found = node.aboutChannelViewModel;
      return;
    }
    for (const val of Object.values(node)) walk(val);
  }
  walk(root);
  return found;
}

export async function fetchWatchPageData(videoId, { fallbackStream = null } = {}) {
  const id = String(videoId || "").trim();
  if (!id) throw new Error("Missing video ID.");
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchWatchPageData", [id, { fallbackStream }]);
  }

  let useAuth = sessionState.loggedIn === true;
  if (!useAuth && sessionState.loggedIn !== false && (customSapisidProvider || globalThis.chrome?.cookies?.get)) {
    const auth = await computeSapisidHash();
    useAuth = Boolean(auth);
  }
  const nextReq = useAuth
    ? postInnerTube("next", { videoId: id }, { authenticated: true }).catch(() =>
        postInnerTube("next", { videoId: id }, { authenticated: false })
      )
    : postInnerTube("next", { videoId: id }, { authenticated: false });
  const [nextSettled, playerSettled] = await Promise.allSettled([
    nextReq,
    postInnerTube("player", { videoId: id }, { authenticated: false })
  ]);

  let next = nextSettled.status === "fulfilled" ? nextSettled.value : null;
  const player = playerSettled.status === "fulfilled" ? playerSettled.value : null;

  if (
    useAuth &&
    next &&
    !sessionState.htmlBootstrapped &&
    (getInnerTubeLoggedInFlag(next) === false ||
      next?.responseContext?.mainAppWebResponseContext?.loggedOut === true)
  ) {
    await ensureSession({ needHtmlAuthMeta: true }).catch(() => null);
    if (sessionState.loggedIn === true) {
      const retryNext = await postInnerTube("next", { videoId: id }, { authenticated: true }).catch(
        () => null
      );
      if (retryNext) next = retryNext;
    }
  }

  if (!next && !player && !fallbackStream) {
    throw new Error("Could not load live stream details.");
  }

  const primaryContents = next?.contents?.twoColumnWatchNextResults?.results?.results?.contents || [];
  const vpi = primaryContents.find((c) => c?.videoPrimaryInfoRenderer)?.videoPrimaryInfoRenderer || null;
  const vsi = primaryContents.find((c) => c?.videoSecondaryInfoRenderer)?.videoSecondaryInfoRenderer || null;
  const secondaryRoot = next?.contents?.twoColumnWatchNextResults?.secondaryResults || null;
  const entityMaps = extractWatchEntityMaps(next);

  const vd = player?.videoDetails || {};
  const mf = player?.microformat?.playerMicroformatRenderer || {};
  const ps = player?.playabilityStatus || {};

  const viewRenderer = vpi?.viewCount?.videoViewCountRenderer || null;
  const rawWatchingText = getText(viewRenderer?.viewCount);
  const hasAuthoritativeStatus = Boolean(
    viewRenderer || typeof vd.isLive === "boolean" || mf?.liveBroadcastDetails
  );
  const isLive = hasAuthoritativeStatus
    ? Boolean(viewRenderer?.isLive || vd.isLive || mf?.liveBroadcastDetails?.isLiveNow)
    : Boolean(fallbackStream);

  let viewers = null;
  if (viewRenderer?.isLive && viewRenderer?.originalViewCount) {
    const parsedOrig = parseInt(String(viewRenderer.originalViewCount).replace(/[^\d]/g, ""), 10);
    if (Number.isFinite(parsedOrig)) viewers = parsedOrig;
  }
  if (viewers == null && rawWatchingText && /\bwatching\b/i.test(rawWatchingText)) {
    viewers = parseViewerCount(rawWatchingText);
  }
  if (viewers == null && isLive && fallbackStream?.viewers != null) {
    viewers = fallbackStream.viewers;
  }

  const owner = vsi?.owner?.videoOwnerRenderer || null;
  const ownerEp = owner?.navigationEndpoint?.browseEndpoint || null;
  const channelId = ownerEp?.browseId || vd.channelId || fallbackStream?.channelId || "";
  const canonical = ownerEp?.canonicalBaseUrl || "";
  const handle = canonical.startsWith("/@") ? canonical.slice(1) : fallbackStream?.handle || "";
  const channelUrl = canonical
    ? normalizeUrl(canonical)
    : channelId
      ? `${YT_BASE}/channel/${channelId}`
      : fallbackStream?.channelUrl || "";
  const channelName =
    getText(owner?.title).trim() || vd.author || fallbackStream?.channelName || "Channel";
  const ownerThumbs = owner?.thumbnail?.thumbnails || [];
  const avatar =
    normalizeUrl(ownerThumbs[ownerThumbs.length - 1]?.url || "") || fallbackStream?.avatar || "";
  const subscriberCountText = getText(owner?.subscriberCountText).trim();
  const verified = extractOwnerVerified(vsi);

  const likeInfo = extractLikeInfoFromWatch(vpi, entityMaps);
  const subInfo = extractSubscribeInfoFromWatch(vsi, entityMaps, channelId);
  const hasLiveChat = Boolean(
    next?.contents?.twoColumnWatchNextResults?.conversationBar?.liveChatRenderer
  );

  const gameMeta = next ? extractGameFromWatchData(next) : null;
  const game = gameMeta?.game || fallbackStream?.game || "";
  const gameId = gameMeta?.gameId || fallbackStream?.gameId || "";
  const mfCategory = String(mf.category || "").trim();
  const fallbackCat = String(fallbackStream?.category || "").trim();
  const isGenericWatchCat = (cat) =>
    !cat || /^(live|subscriptions|recommended live|top live|all live|search:)/i.test(cat);
  const category =
    game ||
    (!isGenericWatchCat(fallbackCat) ? fallbackCat : "") ||
    mfCategory ||
    fallbackCat ||
    "Live";

  const description =
    String(vsi?.attributedDescription?.content || "").trim() ||
    getText(vsi?.description).trim() ||
    String(vd.shortDescription || "").trim();

  const title =
    getText(vpi?.title).trim() || vd.title || fallbackStream?.title || "Live Stream";
  const startTimestamp =
    mf?.liveBroadcastDetails?.startTimestamp || fallbackStream?.startTimestamp || "";
  const dateText = getText(vpi?.dateText).trim();
  const playableInEmbed = ps.playableInEmbed !== false;
  const thumbnail =
    pickBestThumbnail(vd.thumbnail?.thumbnails, id) ||
    fallbackStream?.thumbnail ||
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  let similarStreams = [];
  if (secondaryRoot) {
    const { streams } = walkCollectStreams(secondaryRoot, game || category || "Live");
    similarStreams = streams.filter((s) => s.videoId && s.videoId !== id);
  }

  return {
    stream: {
      videoId: id,
      title,
      channelName,
      channelId,
      handle,
      channelUrl,
      avatar,
      subscriberCountText,
      verified,
      thumbnail,
      url: `${YT_BASE}/watch?v=${id}`,
      viewers,
      viewersText: viewers != null ? `${formatViewers(viewers)} watching` : rawWatchingText || "LIVE",
      isLive,
      startTimestamp,
      dateText,
      likeCountText: likeInfo.likeCountText,
      likeExactText: likeInfo.likeExactText,
      likeCount: likeInfo.likeCount,
      likeStatus: likeInfo.likeStatus,
      likeParams: likeInfo.likeParams,
      dislikeParams: likeInfo.dislikeParams,
      removeLikeParams: likeInfo.removeLikeParams,
      removeDislikeParams: likeInfo.removeDislikeParams,
      likeCountVariants: likeInfo.likeCountVariants,
      ratingsDisabled: likeInfo.ratingsDisabled,
      subscribed: subInfo.subscribed,
      canSubscribe: subInfo.canSubscribe,
      subscribeParams: subInfo.subscribeParams,
      unsubscribeParams: subInfo.unsubscribeParams,
      subscribeChannelIds: subInfo.subscribeChannelIds,
      unsubscribeChannelIds: subInfo.unsubscribeChannelIds,
      watchMetaLoaded: Boolean(vpi || vsi),
      hasLiveChat,
      playableInEmbed,
      description,
      game,
      gameId,
      category,
      isGaming: Boolean(game || /^gaming$/i.test(mfCategory) || fallbackStream?.isGaming)
    },
    similarStreams
  };
}

function createAuthRequiredError(message = "Sign in on YouTube to continue.") {
  const err = new Error(message);
  err.code = "AUTH_REQUIRED";
  return err;
}

function isResponseAuthRequired(res) {
  if (!res || typeof res !== "object") return false;
  if (res?.responseContext?.mainAppWebResponseContext?.loggedOut === true) return true;
  if (getInnerTubeLoggedInFlag(res) === false) return true;
  if (Array.isArray(res.actions)) {
    for (const action of res.actions) {
      const popup = action?.openPopupAction?.popup;
      if (popup?.modalWithTitleAndButtonRenderer) return true;
      if (findNestedKeyValue(popup, "signInEndpoint")) return true;
    }
  }
  return false;
}

async function runAuthenticatedMutation(endpoint, body) {
  if (customSapisidProvider || globalThis.chrome?.cookies?.get) {
    const auth = await computeSapisidHash();
    if (!auth) {
      sessionState.loggedIn = false;
      sessionState.authUser = "0";
      sessionState.pageId = "";
      notifySessionUpdated();
      throw createAuthRequiredError();
    }
  }

  let res = null;
  let lastErr = null;
  try {
    res = await postInnerTube(endpoint, body, { authenticated: true });
  } catch (err) {
    lastErr = err;
  }

  const needsAuthRetry =
    (lastErr && (lastErr.status === 401 || lastErr.status === 403)) ||
    (res && isResponseAuthRequired(res));

  if (needsAuthRetry) {
    if (!sessionState.htmlBootstrapped) {
      await ensureSession({ needHtmlAuthMeta: true }).catch(() => null);
      if (sessionState.loggedIn === true) {
        res = await postInnerTube(endpoint, body, { authenticated: true });
        if (!isResponseAuthRequired(res)) {
          if (res?.error) {
            throw new Error(res.error.message || `InnerTube ${endpoint} failed`);
          }
          return res;
        }
      }
    }
    sessionState.loggedIn = false;
    notifySessionUpdated();
    throw createAuthRequiredError();
  }

  if (lastErr) throw lastErr;
  if (res?.error) {
    throw new Error(res.error.message || `InnerTube ${endpoint} failed`);
  }
  return res;
}

export async function setVideoLikeStatus(videoId, status, { params = "" } = {}) {
  const id = String(videoId || "").trim();
  const targetStatus = normalizeLikeStatus(status);
  if (!id) throw new Error("Missing video ID.");
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("setVideoLikeStatus", [id, targetStatus, { params }]);
  }

  const endpoint =
    targetStatus === "LIKE"
      ? "like/like"
      : targetStatus === "DISLIKE"
        ? "like/dislike"
        : "like/removelike";

  const makePayload = (p) => {
    const body = { target: { videoId: id } };
    if (p) body.params = p;
    return body;
  };

  let res;
  try {
    res = await runAuthenticatedMutation(endpoint, makePayload(params));
  } catch (err) {
    // If params were absent (for example, stream opened while signed out and user signed in later),
    // fetch fresh authenticated watch metadata to obtain valid action params and retry once.
    if (err?.status === 400 && !params) {
      const freshNext = await postInnerTube("next", { videoId: id }, { authenticated: true }).catch(
        () => null
      );
      const freshContents =
        freshNext?.contents?.twoColumnWatchNextResults?.results?.results?.contents || [];
      const freshVpi =
        freshContents.find((c) => c?.videoPrimaryInfoRenderer)?.videoPrimaryInfoRenderer || null;
      const freshLikeInfo = extractLikeInfoFromWatch(freshVpi, extractWatchEntityMaps(freshNext));
      const freshParam =
        targetStatus === "LIKE"
          ? freshLikeInfo.likeParams
          : targetStatus === "DISLIKE"
            ? freshLikeInfo.dislikeParams
            : freshLikeInfo.removeLikeParams || freshLikeInfo.removeDislikeParams;
      if (!freshParam) throw err;
      res = await runAuthenticatedMutation(endpoint, makePayload(freshParam));
    } else {
      throw err;
    }
  }

  const entityMaps = extractWatchEntityMaps(res);
  const confirmedStatus = entityMaps.firstLikeStatus || targetStatus;
  const likeCountVariants = extractLikeCountVariants(entityMaps.firstLikeCountEntity);

  return {
    ok: true,
    videoId: id,
    likeStatus: confirmedStatus,
    likeCountVariants
  };
}

export async function setChannelSubscription(
  channelId,
  subscribe,
  { params = "", channelIds = null, videoId = "" } = {}
) {
  const id = String(channelId || "").trim();
  const wantSubscribed = Boolean(subscribe);
  if (!id) throw new Error("Missing channel ID.");
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("setChannelSubscription", [
      id,
      wantSubscribed,
      { params, channelIds, videoId }
    ]);
  }

  const endpoint = wantSubscribed ? "subscription/subscribe" : "subscription/unsubscribe";
  const ids =
    Array.isArray(channelIds) && channelIds.length > 0
      ? channelIds.map(String).filter(Boolean)
      : [id];

  const makePayload = (targetIds, p) => {
    const body = { channelIds: targetIds };
    if (p) body.params = p;
    return body;
  };

  let res;
  try {
    res = await runAuthenticatedMutation(endpoint, makePayload(ids, params));
  } catch (err) {
    if (err?.status === 400 && !params && videoId) {
      const freshNext = await postInnerTube(
        "next",
        { videoId: String(videoId) },
        { authenticated: true }
      ).catch(() => null);
      const freshContents =
        freshNext?.contents?.twoColumnWatchNextResults?.results?.results?.contents || [];
      const freshVsi =
        freshContents.find((c) => c?.videoSecondaryInfoRenderer)?.videoSecondaryInfoRenderer ||
        null;
      const freshSub = extractSubscribeInfoFromWatch(
        freshVsi,
        extractWatchEntityMaps(freshNext),
        id
      );
      const freshParam = wantSubscribed ? freshSub.subscribeParams : freshSub.unsubscribeParams;
      const freshIds = wantSubscribed
        ? freshSub.subscribeChannelIds
        : freshSub.unsubscribeChannelIds;
      if (!freshParam) throw err;
      res = await runAuthenticatedMutation(
        endpoint,
        makePayload(freshIds.length > 0 ? freshIds : ids, freshParam)
      );
    } else {
      throw err;
    }
  }

  let confirmedSubscribed = null;
  if (Array.isArray(res?.actions)) {
    for (const action of res.actions) {
      if (typeof action?.updateSubscribeButtonAction?.subscribed === "boolean") {
        confirmedSubscribed = action.updateSubscribeButtonAction.subscribed;
      }
    }
  }
  const entityMaps = extractWatchEntityMaps(res);
  if (confirmedSubscribed === null && typeof entityMaps.firstSubscriptionState === "boolean") {
    confirmedSubscribed = entityMaps.firstSubscriptionState;
  }
  if (confirmedSubscribed !== null && confirmedSubscribed !== wantSubscribed) {
    throw new Error("Could not update subscription.");
  }

  return {
    ok: true,
    channelId: id,
    subscribed: confirmedSubscribed !== null ? confirmedSubscribed : wantSubscribed
  };
}

export async function fetchChannelWatchExtras(channelId, { excludeVideoId = "" } = {}) {
  const id = String(channelId || "").trim();
  if (!id) {
    return { about: null, pastStreams: [], videos: [] };
  }
  if (shouldProxyViaBackground()) {
    return callBackgroundApi("fetchChannelWatchExtras", [id, { excludeVideoId }]);
  }

  // Chain channel About continuation directly off homePromise so it overlaps with streams & videos.
  const homeAndAboutPromise = postInnerTube("browse", { browseId: id })
    .then(async (home) => {
      let aboutVm = null;
      if (home?.header) {
        const aboutToken = findAboutContinuationToken(home.header);
        if (aboutToken) {
          try {
            const aboutRes = await postInnerTube("browse", { continuation: aboutToken });
            aboutVm = findAboutChannelViewModel(aboutRes);
          } catch {
            // Fallback to metadata below
          }
        }
      }
      return { home, aboutVm };
    })
    .catch(() => ({ home: null, aboutVm: null }));

  const [homeAndAbout, streamsSettled, videosSettled] = await Promise.all([
    homeAndAboutPromise,
    postInnerTube("browse", { browseId: id, params: CHANNEL_STREAMS_PARAMS }).then(
      (value) => ({ status: "fulfilled", value }),
      () => ({ status: "rejected", value: null })
    ),
    postInnerTube("browse", { browseId: id, params: CHANNEL_VIDEOS_PARAMS }).then(
      (value) => ({ status: "fulfilled", value }),
      () => ({ status: "rejected", value: null })
    )
  ]);

  const home = homeAndAbout?.home || null;
  const aboutVm = homeAndAbout?.aboutVm || null;
  const streamsJson = streamsSettled.status === "fulfilled" ? streamsSettled.value : null;
  const videosJson = videosSettled.status === "fulfilled" ? videosSettled.value : null;

  const metaRenderer = home?.metadata?.channelMetadataRenderer || null;
  const links = [];
  if (Array.isArray(aboutVm?.links)) {
    for (const entry of aboutVm.links) {
      const vm = entry?.channelExternalLinkViewModel;
      if (!vm) continue;
      const title = getText(vm.title).trim();
      const rawRedirect =
        vm.link?.commandRuns?.[0]?.onTap?.innertubeCommand?.urlEndpoint?.url ||
        vm.link?.commandRuns?.[0]?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url ||
        "";
      const displayLink = getText(vm.link).trim();
      let href = unwrapYoutubeRedirectUrl(rawRedirect);
      if (!href && displayLink) {
        if (/^https?:\/\//i.test(displayLink)) {
          href = unwrapYoutubeRedirectUrl(displayLink);
        } else if (/^[\w.-]+\.[a-z]{2,}(?:[/?#].*)?$/i.test(displayLink) && !/\s/.test(displayLink)) {
          try {
            const parsed = new URL(`https://${displayLink}`);
            if (parsed.protocol === "https:" || parsed.protocol === "http:") {
              href = parsed.href;
            }
          } catch {
            href = "";
          }
        }
      }
      if (href && (title || displayLink)) {
        links.push({
          title: title || displayLink,
          url: href
        });
      }
    }
  }

  const about = {
    description: String(aboutVm?.description || metaRenderer?.description || "").trim(),
    subscriberCountText: String(aboutVm?.subscriberCountText || "").trim(),
    viewCountText: String(aboutVm?.viewCountText || "").trim(),
    videoCountText: String(aboutVm?.videoCountText || "").trim(),
    joinedDateText: getText(aboutVm?.joinedDateText).trim(),
    country: String(aboutVm?.country || "").trim(),
    links: links.slice(0, 6)
  };

  const pastStreams = streamsJson
    ? extractChannelVodItems(streamsJson, { excludeVideoId, excludeLive: true, limit: 12 })
    : [];
  const videos = videosJson
    ? extractChannelVodItems(videosJson, { excludeVideoId, excludeLive: true, limit: 12 })
    : [];

  return { about, pastStreams, videos };
}
