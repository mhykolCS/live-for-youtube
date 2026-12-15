// MV3 Service Worker:
// 1. Opens or focuses https://live.youtube.com/ when clicking the toolbar icon or YouTube sidebar Live button.
// 2. Scopes Origin/Referer headers strictly for THIS extension's InnerTube requests.
// 3. Runs YouTube fetches, InnerTube parsing, CLD language detection, and prewarm deduplication off the UI main thread.

import {
  DEFAULT_PREFS,
  PREFS_KEY,
  SESSION_CACHE_KEY,
  saveStoredSession
} from "./src/storage.js";
import {
  fetchBrowseShelfInitial,
  fetchChannelWatchExtras,
  fetchGameStreams,
  fetchLiveHub,
  fetchMoreGames,
  fetchMoreWave,
  fetchSubscriptionsLive,
  fetchTopGames,
  fetchTopLiveEnrich,
  fetchTopLiveFast,
  fetchTopLivePhase1,
  fetchTopLivePhase2,
  fetchVideoGamesBatch,
  fetchWatchPageData,
  getSessionState,
  hydrateSessionState,
  searchLiveStreams,
  setBeforeInnerTubeHook,
  setChannelSubscription,
  setOnSessionUpdated,
  setSapisidProvider,
  setVideoLikeStatus
} from "./src/ytApi.js";

const YT_BASE = "https://www.youtube.com";
const LIVE_APP_URL = "https://live.youtube.com/";
const ALLOWED_INNERTUBE_HEADERS = new Set([
  "Content-Type",
  "Accept-Language",
  "X-YouTube-Client-Name",
  "X-YouTube-Client-Version",
  "X-Goog-AuthUser",
  "X-Goog-PageId",
  "X-Origin"
]);

const SW_CACHE_TTL_MS = 25_000;
const SW_CACHE_MAX_ENTRIES = 60;
const INFLIGHT_FORCE_REUSE_MS = 5_000;
const SAPISID_CACHE_TTL_MS = 30_000;

let originRulePromise = null;
let swStorageHydrated = false;
let swStoragePromise = null;
let swPrefs = { ...DEFAULT_PREFS };

let sapisidCache = { cookies: null, checkedAt: 0 };
let sapisidEpoch = 0;
let swCacheEpoch = 0;
const swKeyEpochs = new Map();
const swResultCache = new Map();
const swInFlight = new Map();

function invalidateSubsSwCache() {
  swKeyEpochs.set("subsLive", (swKeyEpochs.get("subsLive") || 0) + 1);
  swResultCache.delete("subsLive");
  swInFlight.delete("subsLive");
}

async function ensureOriginRule() {
  const extId = chrome.runtime.id;
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [101],
    addRules: [
      {
        id: 101,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders: [
            {
              header: "Origin",
              operation: "set",
              value: YT_BASE
            },
            {
              header: "Referer",
              operation: "set",
              value: `${YT_BASE}/`
            }
          ]
        },
        condition: {
          urlFilter: "||www.youtube.com/youtubei/v1/",
          initiatorDomains: [extId],
          resourceTypes: ["xmlhttprequest", "other"]
        }
      }
    ]
  });
}

function ensureOriginRuleReady(force = false) {
  if (force || !originRulePromise) {
    const prev = originRulePromise || Promise.resolve();
    const next = prev
      .catch(() => {})
      .then(() => ensureOriginRule())
      .catch((err) => {
        if (originRulePromise === next) {
          originRulePromise = null;
        }
        console.warn("[Live for YouTube] Could not register DNR session rule:", err);
      });
    originRulePromise = next;
  }
  return originRulePromise;
}

async function ensureSwStorageHydrated() {
  if (swStorageHydrated) return swPrefs;
  if (!swStoragePromise) {
    swStoragePromise = chrome.storage.local
      .get([PREFS_KEY, SESSION_CACHE_KEY])
      .then((data) => {
        if (data?.[PREFS_KEY] && typeof data[PREFS_KEY] === "object") {
          swPrefs = { ...DEFAULT_PREFS, ...data[PREFS_KEY] };
        }
        if (data?.[SESSION_CACHE_KEY]) {
          hydrateSessionState(data[SESSION_CACHE_KEY]);
        }
        swStorageHydrated = true;
        return swPrefs;
      })
      .catch(() => {
        swStorageHydrated = true;
        return swPrefs;
      })
      .finally(() => {
        swStoragePromise = null;
      });
  }
  return swStoragePromise;
}

if (chrome?.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (changes[PREFS_KEY]?.newValue) {
      swPrefs = { ...DEFAULT_PREFS, ...changes[PREFS_KEY].newValue };
    }
    if (changes[SESSION_CACHE_KEY]?.newValue) {
      hydrateSessionState(changes[SESSION_CACHE_KEY].newValue);
    }
  });
}

if (chrome?.cookies?.onChanged) {
  chrome.cookies.onChanged.addListener((changeInfo) => {
    const name = changeInfo?.cookie?.name || "";
    const domain = String(changeInfo?.cookie?.domain || "");
    if (
      (name === "SAPISID" || name === "__Secure-3PAPISID" || name === "__Secure-1PAPISID") &&
      (!domain || /(?:^|\.)youtube\.com$/i.test(domain))
    ) {
      sapisidEpoch += 1;
      sapisidCache = { cookies: null, checkedAt: 0 };
      invalidateSubsSwCache();
    }
  });
}

async function sha1Hex(input) {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-1", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getCachedSapisidCookies() {
  if (!chrome?.cookies?.get) return null;
  const now = Date.now();
  if (sapisidCache.checkedAt > 0 && now - sapisidCache.checkedAt < SAPISID_CACHE_TTL_MS) {
    return sapisidCache.cookies;
  }
  const myEpoch = sapisidEpoch;
  const cookieNames = ["SAPISID", "__Secure-1PAPISID", "__Secure-3PAPISID"];
  const cookies = await Promise.all(
    cookieNames.map((name) =>
      chrome.cookies.get({ url: YT_BASE, name }).catch(() => null)
    )
  );
  const byName = {
    SAPISID: cookies[0]?.value || "",
    "__Secure-1PAPISID": cookies[1]?.value || "",
    "__Secure-3PAPISID": cookies[2]?.value || ""
  };
  const hasAny = Boolean(byName.SAPISID || byName["__Secure-1PAPISID"] || byName["__Secure-3PAPISID"]);
  const result = hasAny ? byName : null;
  if (myEpoch === sapisidEpoch) {
    sapisidCache = { cookies: result, checkedAt: Date.now() };
  }
  return result;
}

async function computeSapisidHash() {
  const byName = await getCachedSapisidCookies();
  if (!byName) return null;

  const ts = Math.floor(Date.now() / 1000);
  const sapisid = byName.SAPISID || byName["__Secure-3PAPISID"] || "";
  const sapisid1p = byName["__Secure-1PAPISID"] || "";
  const sapisid3p = byName["__Secure-3PAPISID"] || "";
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

// Wire ytApi hooks so direct SW execution shares DNR readiness, cached SAPISID, and session persistence.
setBeforeInnerTubeHook(() => ensureOriginRuleReady());
setSapisidProvider(() => computeSapisidHash());
setOnSessionUpdated((sess) => {
  saveStoredSession(sess);
});

chrome.runtime.onInstalled.addListener(() => {
  ensureOriginRuleReady(true);
});

chrome.runtime.onStartup.addListener(() => {
  ensureOriginRuleReady(true);
});

ensureOriginRuleReady();

function isTrustedAppSender(sender) {
  if (sender?.id !== chrome.runtime.id) return false;
  const url = sender?.url || sender?.tab?.url || "";
  const extPrefix = `chrome-extension://${chrome.runtime.id}/`;
  return url.startsWith("https://live.youtube.com/") || url.startsWith(extPrefix);
}

function clearSwCaches() {
  swCacheEpoch += 1;
  sapisidEpoch += 1;
  swKeyEpochs.clear();
  swResultCache.clear();
  swInFlight.clear();
  sapisidCache = { cookies: null, checkedAt: 0 };
}

function setSwCacheEntry(key, value, ttlMs) {
  const now = Date.now();
  if (swResultCache.size >= SW_CACHE_MAX_ENTRIES && !swResultCache.has(key)) {
    for (const [k, entry] of swResultCache.entries()) {
      if (now >= entry.expiresAt) swResultCache.delete(k);
    }
    while (swResultCache.size >= SW_CACHE_MAX_ENTRIES) {
      const oldestKey = swResultCache.keys().next().value;
      if (oldestKey === undefined) break;
      swResultCache.delete(oldestKey);
    }
  }
  swResultCache.set(key, { value, expiresAt: now + ttlMs });
}

function runDeduplicated(key, fn, { ttlMs = SW_CACHE_TTL_MS, force = false } = {}) {
  const now = Date.now();
  if (!force) {
    const cached = swResultCache.get(key);
    if (cached && now < cached.expiresAt) {
      return Promise.resolve(cached.value);
    }
    if (cached) {
      swResultCache.delete(key);
    }
  }

  const existing = swInFlight.get(key);
  if (existing && (!force || now - existing.startedAt < INFLIGHT_FORCE_REUSE_MS)) {
    return existing.promise;
  }

  const myCacheEpoch = swCacheEpoch;
  const myKeyEpoch = (swKeyEpochs.get(key) || 0) + 1;
  swKeyEpochs.set(key, myKeyEpoch);

  const promise = Promise.resolve()
    .then(() => fn())
    .then((result) => {
      if (
        ttlMs > 0 &&
        myCacheEpoch === swCacheEpoch &&
        swKeyEpochs.get(key) === myKeyEpoch
      ) {
        setSwCacheEntry(key, result, ttlMs);
      }
      return result;
    })
    .finally(() => {
      const current = swInFlight.get(key);
      if (current && current.promise === promise) {
        swInFlight.delete(key);
      }
    });

  swInFlight.set(key, { promise, startedAt: now });
  return promise;
}

async function prewarmHome({ force = false } = {}) {
  const prefs = await ensureSwStorageHydrated();
  const region = prefs.region || DEFAULT_PREFS.region;
  const language = prefs.language || DEFAULT_PREFS.language;
  const topKey = `topLiveFast:${region}:${language}`;

  runDeduplicated(
    topKey,
    () => fetchTopLiveFast({ region, language, force }),
    { ttlMs: SW_CACHE_TTL_MS, force }
  ).catch(() => {});

  // Queue subscriptions after Wave 1 requests are well in flight so 2MB FEsubscriptions
  // never contends with initial home cards on the HTTP/3 connection.
  setTimeout(() => {
    runDeduplicated(
      "subsLive",
      () => fetchSubscriptionsLive({ force }),
      { ttlMs: SW_CACHE_TTL_MS, force }
    ).catch(() => {});
  }, 120);
}

const API_METHODS = {
  fetchTopLiveFast: (args, opts) => {
    const params = args?.[0] || {};
    const region = params.region || DEFAULT_PREFS.region;
    const language = params.language || DEFAULT_PREFS.language;
    const force = Boolean(opts?.force || params.force);
    const key = `topLiveFast:${region}:${language}`;
    return runDeduplicated(
      key,
      () => fetchTopLiveFast({ region, language, force }),
      { ttlMs: SW_CACHE_TTL_MS, force }
    );
  },
  fetchTopLiveEnrich: (args) => fetchTopLiveEnrich(args?.[0] || {}),
  fetchLiveHub: (args) => fetchLiveHub(args?.[0] || {}),
  fetchTopLivePhase1: (args) => fetchTopLivePhase1(args?.[0] || {}),
  fetchTopLivePhase2: (args) => fetchTopLivePhase2(args?.[0] || {}),
  fetchBrowseShelfInitial: (args) => fetchBrowseShelfInitial(args?.[0], args?.[1] || {}),
  fetchMoreWave: (args) => fetchMoreWave(args?.[0], args?.[1] || {}),
  fetchTopGames: (args) => fetchTopGames(args?.[0] || {}),
  fetchMoreGames: (args) => fetchMoreGames(args?.[0]),
  fetchGameStreams: (args) => fetchGameStreams(args?.[0], args?.[1], args?.[2] || {}),
  searchLiveStreams: (args) => searchLiveStreams(args?.[0], args?.[1] || {}),
  fetchSubscriptionsLive: (args, opts) => {
    const force = Boolean(opts?.force || args?.[0]?.force);
    return runDeduplicated(
      "subsLive",
      () => fetchSubscriptionsLive({ force }),
      { ttlMs: SW_CACHE_TTL_MS, force }
    );
  },
  fetchVideoGamesBatch: (args) => fetchVideoGamesBatch(args?.[0] || [], args?.[1] || {}),
  fetchWatchPageData: (args) => fetchWatchPageData(args?.[0], args?.[1] || {}),
  fetchChannelWatchExtras: (args) => fetchChannelWatchExtras(args?.[0], args?.[1] || {}),
  setVideoLikeStatus: (args) => setVideoLikeStatus(args?.[0], args?.[1], args?.[2] || {}),
  setChannelSubscription: (args) =>
    setChannelSubscription(args?.[0], args?.[1], args?.[2] || {}).then((result) => {
      invalidateSubsSwCache();
      return result;
    }),
  getSessionState: () => Promise.resolve(getSessionState())
};

async function handleApiCall(message) {
  const method = String(message?.method || "");
  const handler = API_METHODS[method];
  if (!handler) {
    return { ok: false, error: `Unknown API method: ${method}` };
  }

  try {
    await ensureSwStorageHydrated();
    const args = Array.isArray(message?.args) ? message.args : [];
    const result = await handler(args, { force: Boolean(message?.force) });
    return {
      ok: true,
      result,
      session: getSessionState()
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || `${method} failed`,
      code: err?.code || "",
      session: getSessionState()
    };
  }
}

async function handleFetchText(message) {
  const url = String(message?.url || "");
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    return { ok: false, status: 400, error: "Unsupported URL" };
  }
  if (parsedUrl.origin !== YT_BASE) {
    return { ok: false, status: 400, error: "Unsupported URL" };
  }

  try {
    const res = await fetch(parsedUrl.href, {
      credentials: "include",
      headers: {
        "Accept-Language": "en-US,en;q=0.9"
      }
    });
    if (!res.ok) {
      return { ok: false, status: res.status };
    }
    const text = await res.text();
    return { ok: true, status: res.status, text };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || "Fetch failed" };
  }
}

async function handleInnerTube(message) {
  const endpoint = String(message?.endpoint || "");
  if (!/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(endpoint)) {
    return { ok: false, status: 400, error: "Invalid InnerTube endpoint" };
  }

  await ensureOriginRuleReady();

  const headers = {};
  if (message?.headers && typeof message.headers === "object") {
    for (const [key, value] of Object.entries(message.headers)) {
      if (ALLOWED_INNERTUBE_HEADERS.has(key) && typeof value === "string") {
        headers[key] = value;
      }
    }
  }

  if (message?.authenticated) {
    const auth = await computeSapisidHash();
    if (auth) headers["Authorization"] = auth;
    if (!headers["X-Origin"]) headers["X-Origin"] = YT_BASE;
  }

  try {
    const res = await fetch(`${YT_BASE}/youtubei/v1/${endpoint}?prettyPrint=false`, {
      method: "POST",
      credentials: "include",
      headers,
      body: JSON.stringify(message?.payload || {})
    });

    if (!res.ok) {
      return { ok: false, status: res.status };
    }
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || "InnerTube request failed" };
  }
}

function detectLanguageSingle(text) {
  if (typeof chrome?.i18n?.detectLanguage !== "function") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      chrome.i18n.detectLanguage(String(text || ""), (result) => {
        if (chrome?.runtime?.lastError) {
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

async function handleDetectLanguages(message) {
  const texts = Array.isArray(message?.texts) ? message.texts : [];
  const results = await Promise.all(texts.map((text) => detectLanguageSingle(text)));
  return { ok: true, results };
}

async function openOrFocusDashboard(targetUrl = LIVE_APP_URL) {
  const isDefaultHome = targetUrl === LIVE_APP_URL;
  if (isDefaultHome) {
    const appUrl = chrome.runtime.getURL("app.html");
    const existingTabs = await chrome.tabs.query({
      url: ["https://live.youtube.com/*", `${appUrl}*`]
    });
    if (existingTabs.length > 0) {
      const tab = existingTabs[0];
      try {
        await chrome.tabs.update(tab.id, { active: true });
        if (tab.windowId != null) {
          await chrome.windows.update(tab.windowId, { focused: true });
        }
        return;
      } catch {
        // Tab or window closed mid-focus; fall through to create a new tab.
      }
    }
    prewarmHome();
  }
  await chrome.tabs.create({ url: targetUrl }).catch(() => {});
}

chrome.action.onClicked.addListener(() => {
  openOrFocusDashboard().catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== "string") return;

  if (message.type === "OPEN_YT_LIVE") {
    if (sender?.id !== chrome.runtime.id) return;

    const vid =
      typeof message.videoId === "string" && /^[A-Za-z0-9_-]{11}$/.test(message.videoId)
        ? message.videoId
        : "";
    const targetUrl = vid ? `${LIVE_APP_URL}watch?v=${encodeURIComponent(vid)}` : LIVE_APP_URL;

    if (!vid) {
      prewarmHome();
    }

    if (message.newTab) {
      const createOpts = {
        url: targetUrl,
        active: !message.background
      };
      if (sender.tab?.index != null) {
        createOpts.index = sender.tab.index + 1;
      }
      chrome.tabs.create(createOpts).catch(() => {});
      return;
    }

    if (sender.tab?.id != null) {
      chrome.tabs.update(sender.tab.id, { url: targetUrl }).catch(() => {
        chrome.tabs.create({ url: targetUrl }).catch(() => {});
      });
      return;
    }

    openOrFocusDashboard(targetUrl).catch(() => {});
    return;
  }

  if (!isTrustedAppSender(sender)) return;

  if (message.type === "YT_PREWARM_HOME") {
    prewarmHome({ force: Boolean(message.force) }).catch(() => {});
    sendResponse({ ok: true });
    return;
  }

  if (message.type === "YT_CLEAR_CACHE") {
    clearSwCaches();
    sendResponse({ ok: true });
    return;
  }

  if (message.type === "YT_API_CALL") {
    handleApiCall(message)
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, error: err?.message || "API call failed" }));
    return true;
  }

  if (message.type === "YT_FETCH_TEXT") {
    handleFetchText(message)
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, status: 0, error: err?.message || "Fetch failed" }));
    return true;
  }

  if (message.type === "YT_INNERTUBE") {
    handleInnerTube(message)
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, status: 0, error: err?.message || "InnerTube request failed" }));
    return true;
  }

  if (message.type === "YT_DETECT_LANGUAGES") {
    handleDetectLanguages(message)
      .then(sendResponse)
      .catch(() => sendResponse({ ok: false, results: [] }));
    return true;
  }
});
