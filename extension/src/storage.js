// Local storage wrapper for user preferences, hidden records, and short-TTL memory cache.

export const PREFS_KEY = "ytlive_prefs_v1";
export const REGION_MIGRATED_KEY = "ytlive_migrated_region_auto_v1";
export const HIDDEN_STREAMS_KEY = "ytlive_hidden_streams_v1";
export const HIDDEN_CHANNELS_KEY = "ytlive_hidden_channels_v1";
export const GAME_SLUGS_KEY = "ytlive_game_slugs_v1";
export const SESSION_CACHE_KEY = "ytlive_session_v1";
export const HOME_CACHE_KEY = "ytlive_home_cache_v1";
export const SUBS_CACHE_KEY = "ytlive_subs_cache_v1";

export const INITIAL_STORAGE_KEYS = [
  PREFS_KEY,
  REGION_MIGRATED_KEY,
  HIDDEN_STREAMS_KEY,
  HIDDEN_CHANNELS_KEY,
  GAME_SLUGS_KEY,
  SESSION_CACHE_KEY,
  HOME_CACHE_KEY,
  SUBS_CACHE_KEY
];

const MAX_GAME_SLUGS = 200;
const MAX_HOME_SCOPES = 12;
const MAX_HOME_SNAPSHOT_STREAMS = 48;
const MAX_HOME_SNAPSHOT_GAMES = 48;
const MAX_SUBS_SNAPSHOT_STREAMS = 30;
const MEMORY_CACHE_MAX_ENTRIES = 80;
export const SNAPSHOT_MAX_AGE_MS = 300_000; // 5 minutes (aligns with YouTube thumbnail CDN TTL)
export const SESSION_MAX_AGE_MS = 86_400_000; // 24 hours

export const DEFAULT_PREFS = {
  locale: "auto", // auto | en | en-IN | ja | zh-CN | zh-TW | hi
  sidebarCollapsed: false,
  sortBy: "viewers_desc", // viewers_desc | viewers_asc | youtube_order
  hide247: true,
  gameSortBy: "viewers_desc", // viewers_desc | alpha
  region: "AUTO", // AUTO (My Region) | ALL (Worldwide) | ISO country code (US, AU, JP, ...)
  language: "all", // all | en | ja | ko | es | pt | ...
  topLiveMix: "all", // all | non_gaming | gaming
  showYoutubeSidebarButton: true,
  redirectYoutubeLive: false,
  redirectPromptAnswered: false,
  qualityLockEnabled: false,
  maxQuality: "hd2160",
  watchChatCollapsed: false,
  showScrollbar: false,
  theme: "dark" // dark | light
};

// In-memory short-TTL cache (resets when tab closes; zero disk bloat)
const memoryCache = new Map();
const DEFAULT_TTL_MS = 90_000;
const storageWriteChains = new Map();

function serializeStorageWrite(key, fn) {
  const prev = storageWriteChains.get(key) || Promise.resolve();
  const next = prev.catch(() => {}).then(() => fn());
  const cleanup = next.finally(() => {
    if (storageWriteChains.get(key) === cleanup) {
      storageWriteChains.delete(key);
    }
  });
  storageWriteChains.set(key, cleanup);
  return next;
}

export function normalizeHandle(rawHandle) {
  const trimmed = String(rawHandle || "").trim().toLowerCase();
  if (!trimmed) return "";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

export function cacheGet(key) {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value;
}

export function cacheSet(key, value, ttlMs = DEFAULT_TTL_MS) {
  const now = Date.now();
  if (memoryCache.size >= MEMORY_CACHE_MAX_ENTRIES && !memoryCache.has(key)) {
    for (const [k, entry] of memoryCache.entries()) {
      if (now > entry.expiresAt) memoryCache.delete(k);
    }
    while (memoryCache.size >= MEMORY_CACHE_MAX_ENTRIES) {
      const oldestKey = memoryCache.keys().next().value;
      if (oldestKey === undefined) break;
      memoryCache.delete(oldestKey);
    }
  }
  memoryCache.set(key, { value, expiresAt: now + ttlMs });
}

export function cacheClear(prefix = "") {
  if (!prefix) {
    memoryCache.clear();
    return;
  }
  for (const key of memoryCache.keys()) {
    if (key.startsWith(prefix)) memoryCache.delete(key);
  }
}

export function evaluateRegionAutoMigration(rawData) {
  const raw = rawData && typeof rawData === "object" ? rawData : {};
  const alreadyMigrated = raw[REGION_MIGRATED_KEY] === true;
  const savedPrefs = raw[PREFS_KEY] && typeof raw[PREFS_KEY] === "object" ? raw[PREFS_KEY] : null;
  const shouldMigrateRegion = !alreadyMigrated && savedPrefs?.region === "ALL";
  const needsPersist = !alreadyMigrated;
  const prefs = {
    ...DEFAULT_PREFS,
    ...(savedPrefs || {}),
    ...(shouldMigrateRegion ? { region: "AUTO" } : {})
  };
  return {
    prefs,
    shouldMigrateRegion,
    needsPersist
  };
}

export function ensureRegionDefaultMigrated() {
  return serializeStorageWrite(PREFS_KEY, async () => {
    try {
      const data = await chrome.storage.local.get([PREFS_KEY, REGION_MIGRATED_KEY]);
      const { prefs, shouldMigrateRegion, needsPersist } = evaluateRegionAutoMigration(data);
      if (!needsPersist) {
        return { prefs, migrated: false };
      }
      const writes = { [REGION_MIGRATED_KEY]: true };
      if (shouldMigrateRegion) {
        writes[PREFS_KEY] = prefs;
      }
      await chrome.storage.local.set(writes);
      if (shouldMigrateRegion) {
        await chrome.storage.local.remove([HOME_CACHE_KEY]).catch(() => {});
      }
      return { prefs, migrated: shouldMigrateRegion };
    } catch {
      return { prefs: { ...DEFAULT_PREFS }, migrated: false };
    }
  });
}

export async function getPrefs() {
  const data = await chrome.storage.local.get([PREFS_KEY, REGION_MIGRATED_KEY]);
  return evaluateRegionAutoMigration(data).prefs;
}

export function updatePrefs(patch) {
  return serializeStorageWrite(PREFS_KEY, async () => {
    const current = await getPrefs();
    const next = { ...current, ...patch };
    await chrome.storage.local.set({
      [PREFS_KEY]: next,
      [REGION_MIGRATED_KEY]: true
    });
    return next;
  });
}

export function resetPrefs() {
  return serializeStorageWrite(PREFS_KEY, async () => {
    const next = { ...DEFAULT_PREFS };
    await chrome.storage.local.set({
      [PREFS_KEY]: next,
      [REGION_MIGRATED_KEY]: true
    });
    return next;
  });
}

export function normalizeChannelUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url, "https://www.youtube.com");
    let pathname = parsed.pathname.replace(/\/+$/, "").toLowerCase();
    pathname = pathname.replace(/\/(live|featured|videos|streams)$/, "");
    return pathname;
  } catch {
    return String(url).trim().replace(/\/+$/, "").toLowerCase();
  }
}

export function getChannelBlockKey(stream) {
  if (!stream) return "";
  const channelId = String(stream.channelId || "").trim();
  if (channelId) return `id:${channelId}`;

  const handle = normalizeHandle(stream.handle);
  if (handle) return `handle:${handle}`;

  const normUrl = normalizeChannelUrl(stream.channelUrl);
  if (normUrl) return `url:${normUrl}`;

  const name = String(stream.channelName || "").trim().toLowerCase();
  if (name && name !== "unknown") return `name:${name}`;

  return "";
}

export async function getHiddenStreams() {
  const data = await chrome.storage.local.get(HIDDEN_STREAMS_KEY);
  return Array.isArray(data[HIDDEN_STREAMS_KEY]) ? data[HIDDEN_STREAMS_KEY] : [];
}

export function hideStreamRecord(stream) {
  return serializeStorageWrite(HIDDEN_STREAMS_KEY, async () => {
    const videoId = String(stream?.videoId || "").trim();
    if (!videoId) return getHiddenStreams();

    const current = await getHiddenStreams();
    const record = {
      videoId,
      title: String(stream.title || ""),
      channelName: String(stream.channelName || ""),
      channelId: String(stream.channelId || ""),
      handle: String(stream.handle || ""),
      channelUrl: String(stream.channelUrl || ""),
      thumbnail: String(stream.thumbnail || ""),
      hiddenAt: Date.now()
    };
    const next = [record, ...current.filter((item) => item?.videoId !== videoId)];
    await chrome.storage.local.set({ [HIDDEN_STREAMS_KEY]: next });
    return next;
  });
}

export function unhideStreamRecord(videoId) {
  return serializeStorageWrite(HIDDEN_STREAMS_KEY, async () => {
    const id = String(videoId || "").trim();
    const current = await getHiddenStreams();
    const next = current.filter((item) => item?.videoId !== id);
    await chrome.storage.local.set({ [HIDDEN_STREAMS_KEY]: next });
    return next;
  });
}

export function clearHiddenStreams() {
  return serializeStorageWrite(HIDDEN_STREAMS_KEY, async () => {
    await chrome.storage.local.set({ [HIDDEN_STREAMS_KEY]: [] });
    return [];
  });
}

export async function getHiddenChannels() {
  const data = await chrome.storage.local.get(HIDDEN_CHANNELS_KEY);
  return Array.isArray(data[HIDDEN_CHANNELS_KEY]) ? data[HIDDEN_CHANNELS_KEY] : [];
}

export function hideChannelRecord(stream) {
  return serializeStorageWrite(HIDDEN_CHANNELS_KEY, async () => {
    const key = getChannelBlockKey(stream);
    if (!key) return { channels: await getHiddenChannels(), record: null };

    const current = await getHiddenChannels();
    const channelId = String(stream?.channelId || "").trim();
    const rawHandle = String(stream?.handle || "").trim();
    const handle = rawHandle ? (rawHandle.startsWith("@") ? rawHandle : `@${rawHandle}`) : "";
    const normHandle = normalizeHandle(handle);
    const normUrl = normalizeChannelUrl(stream?.channelUrl);

    const record = {
      key,
      channelId,
      handle,
      channelName: String(stream?.channelName || ""),
      channelUrl: String(stream?.channelUrl || ""),
      avatar: String(stream?.avatar || ""),
      hiddenAt: Date.now()
    };

    const filtered = current.filter((item) => {
      if (!item) return false;
      if (item.key === key) return false;
      if (channelId && item.channelId === channelId) return false;
      if (normHandle && item.handle && normalizeHandle(item.handle) === normHandle) return false;
      if (normUrl && item.channelUrl && normalizeChannelUrl(item.channelUrl) === normUrl) return false;
      return true;
    });

    const next = [record, ...filtered];
    await chrome.storage.local.set({ [HIDDEN_CHANNELS_KEY]: next });
    return { channels: next, record };
  });
}

export function unhideChannelRecord(key) {
  return serializeStorageWrite(HIDDEN_CHANNELS_KEY, async () => {
    const target = String(key || "").trim();
    const current = await getHiddenChannels();
    const next = current.filter((item) => item?.key !== target);
    await chrome.storage.local.set({ [HIDDEN_CHANNELS_KEY]: next });
    return next;
  });
}

export function clearHiddenChannels() {
  return serializeStorageWrite(HIDDEN_CHANNELS_KEY, async () => {
    await chrome.storage.local.set({ [HIDDEN_CHANNELS_KEY]: [] });
    return [];
  });
}

export async function getGameSlugMap() {
  try {
    const data = await chrome.storage.local.get(GAME_SLUGS_KEY);
    const map = data?.[GAME_SLUGS_KEY];
    return map && typeof map === "object" ? map : {};
  } catch {
    return {};
  }
}

export function rememberGameSlugs(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return Promise.resolve();
  return serializeStorageWrite(GAME_SLUGS_KEY, async () => {
    try {
      const rawCurrent = await getGameSlugMap();
      const current = Object.assign(Object.create(null), rawCurrent);
      let changed = false;
      const now = Date.now();
      for (const entry of entries) {
        const slug = String(entry?.slug || "").trim();
        const browseId = String(entry?.browseId || "").trim();
        if (!slug || !browseId || slug === "__proto__") continue;
        const prev = Object.prototype.hasOwnProperty.call(current, slug) ? current[slug] : null;
        const next = {
          browseId,
          params: String(entry.params || prev?.params || ""),
          title: String(entry.title || prev?.title || ""),
          boxArt: String(entry.boxArt || prev?.boxArt || ""),
          viewers: entry.viewers ?? prev?.viewers ?? null,
          viewersText: String(entry.viewersText || prev?.viewersText || ""),
          updatedAt: now
        };
        if (
          !prev ||
          prev.browseId !== next.browseId ||
          prev.title !== next.title ||
          prev.boxArt !== next.boxArt ||
          prev.params !== next.params
        ) {
          current[slug] = next;
          changed = true;
        }
      }
      if (!changed) return;

      const keys = Object.keys(current);
      if (keys.length > MAX_GAME_SLUGS) {
        keys
          .sort((a, b) => (current[b]?.updatedAt || 0) - (current[a]?.updatedAt || 0))
          .slice(MAX_GAME_SLUGS)
          .forEach((k) => delete current[k]);
      }
      await chrome.storage.local.set({ [GAME_SLUGS_KEY]: { ...current } });
    } catch {
      // Ignore storage errors for optional slug cache.
    }
  });
}

function compactStreamForSnapshot(s) {
  if (!s?.videoId) return null;
  const out = {
    videoId: s.videoId,
    title: s.title || "",
    channelName: s.channelName || "",
    channelId: s.channelId || "",
    handle: s.handle || "",
    channelUrl: s.channelUrl || "",
    avatar: s.avatar || "",
    thumbnail: s.thumbnail || "",
    viewers: s.viewers ?? null,
    viewersText: s.viewersText || "",
    category: s.category || "",
    game: s.game || "",
    gameId: s.gameId || "",
    gameChecked: Boolean(s.gameChecked),
    isGaming: Boolean(s.isGaming),
    url: s.url || "",
    startTimestamp: s.startTimestamp || "",
    lang: s.lang || "",
    langSource: s.langSource || ""
  };
  if (s.thumbnailSmall) out.thumbnailSmall = s.thumbnailSmall;
  if (s.thumbnailSmallWidth) out.thumbnailSmallWidth = s.thumbnailSmallWidth;
  if (s.thumbnailWidth) out.thumbnailWidth = s.thumbnailWidth;
  if (s.source) out.source = s.source;
  if (s.isOfficialNews) out.isOfficialNews = true;
  return out;
}

function compactShelfForSnapshot(shelf) {
  if (!shelf?.id) return null;
  return {
    id: shelf.id,
    label: shelf.label || shelf.id,
    rawTitle: shelf.rawTitle || shelf.label || shelf.id,
    browseId: shelf.browseId || "",
    params: shelf.params || "",
    isGaming: Boolean(shelf.isGaming),
    streams: []
  };
}

function compactGameForSnapshot(g) {
  if (!g?.browseId) return null;
  const out = {
    browseId: g.browseId,
    params: g.params || "",
    title: g.title || "",
    boxArt: g.boxArt || "",
    viewers: g.viewers ?? null,
    viewersText: g.viewersText || ""
  };
  if (g.boxArtSmall) out.boxArtSmall = g.boxArtSmall;
  return out;
}

export function parseInitialStorageState(rawData) {
  const raw = rawData && typeof rawData === "object" ? rawData : {};

  const migration = evaluateRegionAutoMigration(raw);
  const prefs = migration.prefs;
  const hiddenStreams = Array.isArray(raw[HIDDEN_STREAMS_KEY]) ? raw[HIDDEN_STREAMS_KEY] : [];
  const hiddenChannels = Array.isArray(raw[HIDDEN_CHANNELS_KEY]) ? raw[HIDDEN_CHANNELS_KEY] : [];
  const gameSlugs =
    raw[GAME_SLUGS_KEY] && typeof raw[GAME_SLUGS_KEY] === "object" ? raw[GAME_SLUGS_KEY] : {};

  const rawSession =
    raw[SESSION_CACHE_KEY] && typeof raw[SESSION_CACHE_KEY] === "object"
      ? raw[SESSION_CACHE_KEY]
      : null;
  const sessionAgeMs = rawSession?.updatedAt ? Date.now() - rawSession.updatedAt : -1;
  const session =
    rawSession && sessionAgeMs >= 0 && sessionAgeMs <= SESSION_MAX_AGE_MS
      ? rawSession
      : null;

  const homeCache =
    !migration.shouldMigrateRegion && raw[HOME_CACHE_KEY] && typeof raw[HOME_CACHE_KEY] === "object"
      ? raw[HOME_CACHE_KEY]
      : {};
  const subsCache =
    raw[SUBS_CACHE_KEY] && typeof raw[SUBS_CACHE_KEY] === "object" ? raw[SUBS_CACHE_KEY] : null;

  return {
    prefs,
    needsRegionMigrationPersist: migration.needsPersist,
    hiddenStreams,
    hiddenChannels,
    gameSlugs,
    session,
    homeCache,
    subsCache
  };
}

export async function loadInitialStorageState(preloadedRaw = null) {
  let raw = preloadedRaw;
  if (!raw || typeof raw !== "object") {
    try {
      raw = await chrome.storage.local.get(INITIAL_STORAGE_KEYS);
    } catch {
      raw = {};
    }
  }
  return parseInitialStorageState(raw);
}

export async function getStoredSession() {
  try {
    const data = await chrome.storage.local.get(SESSION_CACHE_KEY);
    const s = data?.[SESSION_CACHE_KEY];
    if (!s || typeof s !== "object" || !s.updatedAt) return null;
    const ageMs = Date.now() - s.updatedAt;
    if (ageMs < 0 || ageMs > SESSION_MAX_AGE_MS) return null;
    return s;
  } catch {
    return null;
  }
}

export async function saveStoredSession(session) {
  if (!session || typeof session !== "object") return;
  try {
    const glKnown = Boolean(session.glKnown);
    await chrome.storage.local.set({
      [SESSION_CACHE_KEY]: {
        gl: glKnown ? String(session.gl || "") : "",
        glKnown,
        clientVersion: String(session.clientVersion || ""),
        visitorData: String(session.visitorData || ""),
        authUser: String(session.authUser ?? "0"),
        pageId: String(session.pageId || ""),
        loggedIn: typeof session.loggedIn === "boolean" ? session.loggedIn : null,
        updatedAt: Date.now()
      }
    });
  } catch {
    // Ignore optional session persistence errors.
  }
}

export function extractHomeSnapshot(
  homeCacheMap,
  scopeKey,
  { maxAgeMs = SNAPSHOT_MAX_AGE_MS, shelfId = "recommended" } = {}
) {
  if (!homeCacheMap || typeof homeCacheMap !== "object" || !scopeKey) return null;
  const storageKey = shelfId ? `${shelfId}:${scopeKey}` : scopeKey;
  if (!Object.prototype.hasOwnProperty.call(homeCacheMap, storageKey)) return null;
  const entry = homeCacheMap[storageKey];
  if (!entry || typeof entry !== "object" || !entry.savedAt) return null;
  const ageMs = Date.now() - entry.savedAt;
  if (ageMs < 0 || ageMs > maxAgeMs) return null;
  const hasStreams = Array.isArray(entry.streams) && entry.streams.length > 0;
  const hasGames = Array.isArray(entry.games) && entry.games.length > 0;
  if (shelfId === "games") {
    if (!hasGames) return null;
  } else if (!hasStreams) {
    return null;
  }
  return {
    shelfId: entry.shelfId || shelfId,
    shelves: Array.isArray(entry.shelves) ? entry.shelves : [],
    streams: hasStreams ? entry.streams : [],
    games: hasGames ? entry.games : [],
    savedAt: entry.savedAt,
    ageMs
  };
}

export function extractGamesSnapshot(
  homeCacheMap,
  scopeKey,
  { maxAgeMs = SNAPSHOT_MAX_AGE_MS } = {}
) {
  const direct = extractHomeSnapshot(homeCacheMap, scopeKey, { maxAgeMs, shelfId: "games" });
  if (direct && direct.games.length > 0) return direct;
  if (!homeCacheMap || typeof homeCacheMap !== "object" || !scopeKey) return null;

  const suffix = `:${scopeKey}`;
  let best = null;
  const now = Date.now();
  for (const [key, entry] of Object.entries(homeCacheMap)) {
    if (!key.endsWith(suffix)) continue;
    if (!entry || typeof entry !== "object" || !entry.savedAt) continue;
    const ageMs = now - entry.savedAt;
    if (ageMs < 0 || ageMs > maxAgeMs) continue;
    if (!Array.isArray(entry.games) || entry.games.length === 0) continue;
    if (!best || entry.savedAt > best.savedAt) {
      best = {
        shelfId: "games",
        shelves: Array.isArray(entry.shelves) ? entry.shelves : [],
        streams: [],
        games: entry.games,
        savedAt: entry.savedAt,
        ageMs
      };
    }
  }
  return best;
}

export async function getHomeSnapshot(
  scopeKey,
  { maxAgeMs = SNAPSHOT_MAX_AGE_MS, shelfId = "recommended" } = {}
) {
  try {
    const data = await chrome.storage.local.get(HOME_CACHE_KEY);
    return extractHomeSnapshot(data?.[HOME_CACHE_KEY], scopeKey, { maxAgeMs, shelfId });
  } catch {
    return null;
  }
}

export function saveHomeSnapshot(
  scopeKey,
  { shelfId = "recommended", shelves = [], streams = [], games = [], preserveOrder = true } = {}
) {
  const hasStreams = Array.isArray(streams) && streams.length > 0;
  const hasGames = Array.isArray(games) && games.length > 0;
  if (!scopeKey) return Promise.resolve();
  if (shelfId === "games") {
    if (!hasGames) return Promise.resolve();
  } else if (!hasStreams) {
    return Promise.resolve();
  }
  return serializeStorageWrite(HOME_CACHE_KEY, async () => {
    try {
      const data = await chrome.storage.local.get(HOME_CACHE_KEY);
      const current = data?.[HOME_CACHE_KEY] && typeof data[HOME_CACHE_KEY] === "object"
        ? { ...data[HOME_CACHE_KEY] }
        : {};

      const orderedStreams = hasStreams
        ? preserveOrder
          ? [...streams]
          : [...streams].sort((a, b) => (b?.viewers ?? -1) - (a?.viewers ?? -1))
        : [];
      const compactStreams = orderedStreams
        .slice(0, MAX_HOME_SNAPSHOT_STREAMS)
        .map(compactStreamForSnapshot)
        .filter(Boolean);

      const slimShelves = Array.isArray(shelves)
        ? shelves.map(compactShelfForSnapshot).filter(Boolean)
        : [];

      const slimGames = hasGames
        ? games.slice(0, MAX_HOME_SNAPSHOT_GAMES).map(compactGameForSnapshot).filter(Boolean)
        : [];

      const storageKey = shelfId ? `${shelfId}:${scopeKey}` : scopeKey;
      current[storageKey] = {
        shelfId,
        savedAt: Date.now(),
        shelves: slimShelves,
        streams: compactStreams,
        games: slimGames
      };

      const keys = Object.keys(current);
      if (keys.length > MAX_HOME_SCOPES) {
        keys
          .sort((a, b) => (current[b]?.savedAt || 0) - (current[a]?.savedAt || 0))
          .slice(MAX_HOME_SCOPES)
          .forEach((k) => delete current[k]);
      }

      await chrome.storage.local.set({ [HOME_CACHE_KEY]: current });
    } catch {
      // Ignore optional snapshot cache write errors.
    }
  });
}

export function extractSubsSnapshot(subsCache, { maxAgeMs = SNAPSHOT_MAX_AGE_MS } = {}) {
  if (!subsCache || typeof subsCache !== "object" || !subsCache.savedAt) return null;
  const ageMs = Date.now() - subsCache.savedAt;
  if (ageMs < 0 || ageMs > maxAgeMs) return null;
  return {
    loggedIn: typeof subsCache.loggedIn === "boolean" ? subsCache.loggedIn : null,
    liveStreams: Array.isArray(subsCache.liveStreams) ? subsCache.liveStreams : [],
    savedAt: subsCache.savedAt,
    ageMs
  };
}

export async function saveSubsSnapshot({ loggedIn, liveStreams = [] } = {}) {
  if (typeof loggedIn !== "boolean") return;
  try {
    const compact = Array.isArray(liveStreams)
      ? [...liveStreams]
          .sort((a, b) => (b?.viewers ?? -1) - (a?.viewers ?? -1))
          .slice(0, MAX_SUBS_SNAPSHOT_STREAMS)
          .map(compactStreamForSnapshot)
          .filter(Boolean)
      : [];
    await chrome.storage.local.set({
      [SUBS_CACHE_KEY]: {
        savedAt: Date.now(),
        loggedIn,
        liveStreams: compact
      }
    });
  } catch {
    // Ignore optional subs snapshot write errors.
  }
}

export async function clearPersistentSnapshots() {
  try {
    await chrome.storage.local.remove([HOME_CACHE_KEY, SUBS_CACHE_KEY]);
  } catch {
    // Ignore optional storage removal errors.
  }
}
