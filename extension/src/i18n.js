// Localization engine and locale-aware formatters for Live for YouTube UI.

import en from "./locales/en.js";
import enIN from "./locales/en-IN.js";
import hi from "./locales/hi.js";
import ja from "./locales/ja.js";
import zhCN from "./locales/zh-CN.js";
import zhTW from "./locales/zh-TW.js";

export const SUPPORTED_LOCALES = [
  { code: "en", nativeName: "English" },
  { code: "en-IN", nativeName: "English (India)" },
  { code: "ja", nativeName: "日本語" },
  { code: "zh-CN", nativeName: "简体中文" },
  { code: "zh-TW", nativeName: "繁體中文" },
  { code: "hi", nativeName: "हिन्दी" }
];

export const VALID_LOCALE_PREFS = new Set(["auto", ...SUPPORTED_LOCALES.map((item) => item.code)]);

const DICTIONARIES = {
  en,
  "en-IN": { ...en, ...enIN },
  ja,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  hi
};

const CORE_SHELF_KEYS = {
  all: "shelf.all",
  recommended: "shelf.recommended",
  subscribed: "shelf.subscribed",
  gaming: "shelf.gaming",
  sports: "shelf.sports",
  news: "shelf.news",
  music: "shelf.music",
  irl: "shelf.irl",
  podcasts: "shelf.podcasts"
};

const CATEGORY_LABEL_TO_KEY = {
  "top live": "shelf.all",
  "recommended live": "shelf.recommended",
  recommended: "shelf.recommended",
  subscribed: "shelf.subscribed",
  subscriptions: "shelf.subscribed",
  gaming: "shelf.gaming",
  sports: "shelf.sports",
  news: "shelf.news",
  music: "shelf.music",
  irl: "shelf.irl",
  podcasts: "shelf.podcasts",
  "film & animation": "category.filmAnimation",
  "autos & vehicles": "category.autosVehicles",
  "pets & animals": "category.petsAnimals",
  "travel & events": "category.travelEvents",
  "people & blogs": "category.peopleBlogs",
  comedy: "category.comedy",
  entertainment: "category.entertainment",
  "news & politics": "category.newsPolitics",
  "howto & style": "category.howtoStyle",
  education: "category.education",
  "science & technology": "category.scienceTech",
  "nonprofits & activism": "category.nonprofitsActivism",
  "fashion & beauty": "category.fashionBeauty",
  learning: "category.learning",
  technology: "category.technology",
  finance: "category.finance",
  live: "common.liveLabel"
};

let localePreference = "auto";
let activeLocale = "en";

const compactNumberFormatters = new Map();
const exactNumberFormatters = new Map();
const regionDisplayNames = new Map();
const languageDisplayNames = new Map();
const shortDateFormatters = new Map();
const relativeTimeFormatters = new Map();

export function matchSupportedLocale(rawTag) {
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
  if (
    norm === "zh" ||
    norm === "zh-cn" ||
    norm === "zh-sg" ||
    norm === "zh-hans" ||
    norm.startsWith("zh-hans-") ||
    norm.startsWith("zh-")
  ) {
    return "zh-CN";
  }
  if (norm === "ja" || norm.startsWith("ja-")) return "ja";
  if (norm === "hi" || norm.startsWith("hi-")) return "hi";
  if (norm === "en" || norm.startsWith("en-")) return "en";
  return "";
}

export function detectBrowserLocale() {
  const candidates = [];
  try {
    const chromeUi = globalThis.chrome?.i18n?.getUILanguage?.();
    if (chromeUi) candidates.push(chromeUi);
  } catch {
    // Ignore restricted extension API access.
  }

  if (Array.isArray(globalThis.navigator?.languages)) {
    candidates.push(...globalThis.navigator.languages);
  }
  if (globalThis.navigator?.language) {
    candidates.push(globalThis.navigator.language);
  }

  for (const tag of candidates) {
    const matched = matchSupportedLocale(tag);
    if (matched) return matched;
  }
  return "en";
}

export function resolveLocale(pref = "auto") {
  if (!pref || pref === "auto") {
    return detectBrowserLocale();
  }
  return matchSupportedLocale(pref) || "en";
}

export function setLocalePreference(pref = "auto") {
  const normalizedPref = VALID_LOCALE_PREFS.has(pref) ? pref : "auto";
  localePreference = normalizedPref;
  activeLocale = resolveLocale(normalizedPref);
  return activeLocale;
}

export function getLocalePreference() {
  return localePreference;
}

export function getLocale() {
  return activeLocale;
}

export function getLocaleNativeName(code) {
  const match = SUPPORTED_LOCALES.find((item) => item.code === code);
  return match ? match.nativeName : "English";
}

export function getDisplayLocaleOptions() {
  const detectedCode = detectBrowserLocale();
  const detectedName = getLocaleNativeName(detectedCode);
  return [
    {
      code: "auto",
      label: t("settings.localeAuto", { language: detectedName })
    },
    ...SUPPORTED_LOCALES.map((item) => ({
      code: item.code,
      label: item.nativeName
    }))
  ];
}

export function t(key, vars = null, locale = activeLocale) {
  const dict = DICTIONARIES[locale] || DICTIONARIES.en;
  let template = Object.prototype.hasOwnProperty.call(dict, key)
    ? dict[key]
    : Object.prototype.hasOwnProperty.call(DICTIONARIES.en, key)
      ? DICTIONARIES.en[key]
      : key;

  if (!vars || typeof vars !== "object") {
    return template;
  }

  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => {
    if (Object.prototype.hasOwnProperty.call(vars, name) && vars[name] != null) {
      return String(vars[name]);
    }
    return match;
  });
}

function getCompactFormatter(locale) {
  let fmt = compactNumberFormatters.get(locale);
  if (fmt === undefined) {
    try {
      fmt = new Intl.NumberFormat(locale, {
        notation: "compact",
        maximumFractionDigits: 1,
        useGrouping: true
      });
    } catch {
      fmt = null;
    }
    compactNumberFormatters.set(locale, fmt);
  }
  return fmt;
}

function getExactFormatter(locale) {
  let fmt = exactNumberFormatters.get(locale);
  if (fmt === undefined) {
    try {
      fmt = new Intl.NumberFormat(locale);
    } catch {
      fmt = null;
    }
    exactNumberFormatters.set(locale, fmt);
  }
  return fmt;
}

export function formatExactNumber(num, locale = activeLocale) {
  if (num == null || !Number.isFinite(num)) return "";
  const fmt = getExactFormatter(locale);
  return fmt ? fmt.format(num) : String(num);
}

export function formatCompactNumber(num, locale = activeLocale) {
  if (num == null || !Number.isFinite(num)) return "";
  if (locale === "en") {
    if (num >= 999_950_000) return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
    if (num >= 999_500) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    if (num >= 10_000) return `${Math.round(num / 1_000)}K`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
    return String(num);
  }
  if ((locale === "ja" || locale === "zh-CN" || locale === "zh-TW") && num < 10_000) {
    return formatExactNumber(num, locale);
  }
  const fmt = getCompactFormatter(locale);
  return fmt ? fmt.format(num) : String(num);
}

export function formatViewersLocalized(count, locale = activeLocale) {
  if (count == null || !Number.isFinite(count)) {
    return t("common.live", null, locale);
  }
  return formatCompactNumber(count, locale);
}

export function formatWatchingLocalized(count, locale = activeLocale) {
  if (count == null || !Number.isFinite(count)) {
    return t("common.live", null, locale);
  }
  return t("common.watching", { count: formatCompactNumber(count, locale) }, locale);
}

export function formatExactViewersLocalized(count, locale = activeLocale) {
  if (count == null || !Number.isFinite(count)) {
    return t("common.liveNow", null, locale);
  }
  return t("common.watching", { count: formatExactNumber(count, locale) }, locale);
}

export function formatUptimeLocalized(isoStart, locale = activeLocale) {
  if (!isoStart) return "";
  const startMs = Date.parse(isoStart);
  if (!Number.isFinite(startMs)) return "";
  const diffMin = Math.max(0, Math.floor((Date.now() - startMs) / 60_000));
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (h >= 24) {
    return t("common.uptimeDays", { days: Math.floor(h / 24), hours: h % 24 }, locale);
  }
  if (h > 0) {
    return t("common.uptimeHours", { hours: h, minutes: m }, locale);
  }
  return t("common.uptimeMinutes", { minutes: m }, locale);
}

export function getRegionLabel(code, fallbackLabel = "", { detectedGl = "", locale = activeLocale } = {}) {
  if (code === "ALL") return t("region.worldwide", null, locale);
  if (code === "AUTO") {
    return detectedGl
      ? t("region.myRegionWithCode", { code: detectedGl }, locale)
      : t("region.myRegion", null, locale);
  }
  if (locale === "ja" && code === "US") return "アメリカ";

  let dn = regionDisplayNames.get(locale);
  if (dn === undefined) {
    try {
      dn = typeof Intl?.DisplayNames === "function"
        ? new Intl.DisplayNames([locale], { type: "region" })
        : null;
    } catch {
      dn = null;
    }
    regionDisplayNames.set(locale, dn);
  }

  try {
    const resolved = dn?.of(code);
    if (resolved && resolved !== code) return resolved;
  } catch {
    // Fall back to English label.
  }
  return fallbackLabel || code;
}

export function getLanguageFilterLabel(code, fallbackLabel = "", locale = activeLocale) {
  if (code === "all") return t("language.all", null, locale);

  let dn = languageDisplayNames.get(locale);
  if (dn === undefined) {
    try {
      dn = typeof Intl?.DisplayNames === "function"
        ? new Intl.DisplayNames([locale], { type: "language" })
        : null;
    } catch {
      dn = null;
    }
    languageDisplayNames.set(locale, dn);
  }

  try {
    const resolved = dn?.of(code);
    if (resolved && resolved !== code) return resolved;
  } catch {
    // Fall back to English label.
  }
  return fallbackLabel || code;
}

export function getShelfLocalizedLabel(shelfId, fallbackLabel = "", locale = activeLocale) {
  const key = CORE_SHELF_KEYS[shelfId];
  if (key) return t(key, null, locale);
  if (fallbackLabel) return localizeCategoryLabel(fallbackLabel, locale);
  return localizeCategoryLabel(shelfId, locale);
}

export function localizeCategoryLabel(rawLabel, locale = activeLocale) {
  const trimmed = String(rawLabel || "").trim();
  if (!trimmed) return "";
  const key = CATEGORY_LABEL_TO_KEY[trimmed.toLowerCase()];
  if (key) return t(key, null, locale);
  return trimmed;
}

const ENGLISH_MONTHS = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11
};

const COMPACT_MULTIPLIERS = {
  K: 1_000,
  M: 1_000_000,
  B: 1_000_000_000
};

function parseEnglishCount(numPart, suffixPart = "") {
  const cleaned = String(numPart || "").replace(/,/g, "");
  const base = Number(cleaned);
  if (!Number.isFinite(base)) return null;
  const suffix = String(suffixPart || "").trim().toUpperCase();
  const mult = suffix ? COMPACT_MULTIPLIERS[suffix] || 1 : 1;
  return {
    value: Math.round(base * mult),
    isCompact: Boolean(suffix)
  };
}

function getShortDateFormatter(locale) {
  let fmt = shortDateFormatters.get(locale);
  if (fmt === undefined) {
    try {
      fmt = new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      fmt = null;
    }
    shortDateFormatters.set(locale, fmt);
  }
  return fmt;
}

function getRelativeTimeFormatter(locale) {
  let fmt = relativeTimeFormatters.get(locale);
  if (fmt === undefined) {
    try {
      fmt = typeof Intl?.RelativeTimeFormat === "function"
        ? new Intl.RelativeTimeFormat(locale, { numeric: "always" })
        : null;
    } catch {
      fmt = null;
    }
    relativeTimeFormatters.set(locale, fmt);
  }
  return fmt;
}

function formatEnglishDateString(rawDateStr, locale = activeLocale) {
  const trimmed = String(rawDateStr || "").trim();
  if (!trimmed) return "";
  let dateObj = null;
  const mdy = trimmed.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),\s*(\d{4})$/);
  if (mdy) {
    const monthIdx = ENGLISH_MONTHS[mdy[1].toLowerCase()];
    const day = Number(mdy[2]);
    const year = Number(mdy[3]);
    if (monthIdx !== undefined && day >= 1 && day <= 31 && year >= 1970) {
      dateObj = new Date(year, monthIdx, day);
    }
  } else {
    const dmy = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/);
    if (dmy) {
      const day = Number(dmy[1]);
      const monthIdx = ENGLISH_MONTHS[dmy[2].toLowerCase()];
      const year = Number(dmy[3]);
      if (monthIdx !== undefined && day >= 1 && day <= 31 && year >= 1970) {
        dateObj = new Date(year, monthIdx, day);
      }
    }
  }
  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    return "";
  }
  const fmt = getShortDateFormatter(locale);
  return fmt ? fmt.format(dateObj) : trimmed;
}

function formatRelativePast(amount, unit, locale = activeLocale) {
  const fmt = getRelativeTimeFormatter(locale);
  if (!fmt) return "";
  try {
    return fmt.format(-Math.abs(amount), unit);
  } catch {
    return "";
  }
}

export function localizeSubscriberCount(rawText, locale = activeLocale) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed || locale === "en") return trimmed;
  const m = trimmed.match(/^([\d,.]+)\s*([KMB])?\s+subscribers?$/i);
  if (!m) return trimmed;
  const parsed = parseEnglishCount(m[1], m[2]);
  if (!parsed) return trimmed;
  const formatted = parsed.isCompact
    ? formatCompactNumber(parsed.value, locale)
    : formatExactNumber(parsed.value, locale);
  const key = parsed.value === 1 ? "meta.subscribersOne" : "meta.subscribersOther";
  return t(key, { count: formatted }, locale);
}

export function localizeViewCount(rawText, locale = activeLocale) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed || locale === "en") return trimmed;
  if (/^no\s+views?$/i.test(trimmed)) {
    return t("meta.noViews", null, locale);
  }
  const m = trimmed.match(/^([\d,.]+)\s*([KMB])?\s+views?$/i);
  if (!m) return trimmed;
  const parsed = parseEnglishCount(m[1], m[2]);
  if (!parsed) return trimmed;
  const formatted = parsed.isCompact
    ? formatCompactNumber(parsed.value, locale)
    : formatExactNumber(parsed.value, locale);
  const key = parsed.value === 1 ? "meta.viewsOne" : "meta.viewsOther";
  return t(key, { count: formatted }, locale);
}

export function localizeJoinedDate(rawText, locale = activeLocale) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed || locale === "en") return trimmed;
  const m = trimmed.match(/^Joined\s+(.+)$/i);
  if (!m) return trimmed;
  const formattedDate = formatEnglishDateString(m[1], locale);
  if (!formattedDate) return trimmed;
  return t("meta.joined", { date: formattedDate }, locale);
}

export function localizeWatchingText(rawText, locale = activeLocale) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed) return "";
  if (locale === "en") return trimmed;
  const m = trimmed.match(/^([\d,.]+)\s*([KMB])?\s+watching$/i);
  if (!m) return trimmed;
  const parsed = parseEnglishCount(m[1], m[2]);
  if (!parsed) return trimmed;
  const formatted = parsed.isCompact
    ? formatCompactNumber(parsed.value, locale)
    : formatExactNumber(parsed.value, locale);
  return t("common.watching", { count: formatted }, locale);
}

export function localizePublishedTime(rawText, locale = activeLocale) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed || locale === "en") return trimmed;

  if (/^just now$/i.test(trimmed)) {
    return t("meta.justNow", null, locale);
  }

  const streamedAgoMatch = trimmed.match(
    /^Streamed\s+(?:live\s+)?(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/i
  );
  if (streamedAgoMatch) {
    const rel = formatRelativePast(Number(streamedAgoMatch[1]), streamedAgoMatch[2].toLowerCase(), locale);
    return rel ? t("meta.streamedAgo", { time: rel }, locale) : trimmed;
  }

  const streamedOnMatch = trimmed.match(/^Streamed\s+(?:live\s+)?(?:on\s+)?(.+)$/i);
  if (streamedOnMatch) {
    const formattedDate = formatEnglishDateString(streamedOnMatch[1], locale);
    if (formattedDate) return t("meta.streamedOn", { date: formattedDate }, locale);
  }

  const premieredAgoMatch = trimmed.match(
    /^Premiered\s+(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/i
  );
  if (premieredAgoMatch) {
    const rel = formatRelativePast(Number(premieredAgoMatch[1]), premieredAgoMatch[2].toLowerCase(), locale);
    return rel ? t("meta.premieredAgo", { time: rel }, locale) : trimmed;
  }

  const premieredOnMatch = trimmed.match(/^Premiered\s+(?:on\s+)?(.+)$/i);
  if (premieredOnMatch) {
    const formattedDate = formatEnglishDateString(premieredOnMatch[1], locale);
    if (formattedDate) return t("meta.premieredOn", { date: formattedDate }, locale);
  }

  const startedAgoMatch = trimmed.match(
    /^Started streaming\s+(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/i
  );
  if (startedAgoMatch) {
    const rel = formatRelativePast(Number(startedAgoMatch[1]), startedAgoMatch[2].toLowerCase(), locale);
    return rel ? t("meta.startedStreamingAgo", { time: rel }, locale) : trimmed;
  }

  const startedOnMatch = trimmed.match(/^Started streaming\s+(?:on\s+)?(.+)$/i);
  if (startedOnMatch) {
    const formattedDate = formatEnglishDateString(startedOnMatch[1], locale);
    if (formattedDate) return t("meta.startedStreamingOn", { date: formattedDate }, locale);
  }

  const plainAgoMatch = trimmed.match(/^(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/i);
  if (plainAgoMatch) {
    const rel = formatRelativePast(Number(plainAgoMatch[1]), plainAgoMatch[2].toLowerCase(), locale);
    return rel || trimmed;
  }

  const bareDate = formatEnglishDateString(trimmed, locale);
  if (bareDate) return bareDate;

  return trimmed;
}

export function localizeLikeInfo(likeCountText, likeExactText, locale = activeLocale) {
  const rawCount = String(likeCountText || "").trim();
  const rawExact = String(likeExactText || "").trim();

  let label = t("watch.like", null, locale);
  if (rawCount) {
    if (locale === "en") {
      label = rawCount;
    } else {
      const m = rawCount.match(/^([\d,.]+)\s*([KMB])?$/i);
      const parsed = m ? parseEnglishCount(m[1], m[2]) : null;
      if (parsed) {
        label = parsed.isCompact
          ? formatCompactNumber(parsed.value, locale)
          : formatExactNumber(parsed.value, locale);
      } else {
        label = rawCount;
      }
    }
  }

  let tooltip = "";
  const exactMatch =
    rawExact.match(/along with\s+([\d,]+)\s+other/i) ||
    rawExact.match(/^([\d,]+)\s+likes?$/i);
  if (exactMatch) {
    const exactNum = Number(exactMatch[1].replace(/,/g, ""));
    if (Number.isFinite(exactNum) && exactNum > 0) {
      const key = exactNum === 1 ? "watch.likeCountOne" : "watch.likeCountOther";
      tooltip = t(key, { count: formatExactNumber(exactNum, locale) }, locale);
    }
  }
  if (!tooltip) {
    tooltip =
      (locale === "en" || locale === "en-IN") && rawExact
        ? rawExact
        : t("watch.rateOnYoutube", null, locale);
  }

  return { label, tooltip };
}

const FALLBACK_STREAM_TITLES = new Set(["Untitled Live Stream", "Live Stream"]);
const FALLBACK_CHANNEL_NAMES = new Set(["Unknown", "Channel", "Live Channel", "Unknown Channel"]);

export function localizeStreamFallbackTitle(rawTitle, locale = activeLocale) {
  const trimmed = String(rawTitle || "").trim();
  if (!trimmed || FALLBACK_STREAM_TITLES.has(trimmed)) {
    return t("common.liveStream", null, locale);
  }
  return trimmed;
}

export function localizeStreamFallbackChannel(rawChannel, locale = activeLocale) {
  const trimmed = String(rawChannel || "").trim();
  if (!trimmed || FALLBACK_CHANNEL_NAMES.has(trimmed)) {
    return t("common.channel", null, locale);
  }
  return trimmed;
}

// Initialize from browser language synchronously so early renders use the user's locale.
setLocalePreference("auto");
