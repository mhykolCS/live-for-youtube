// MAIN-world helper on www.youtube.com:
// 1. Inspects YouTube's authoritative playerResponse (initial load & SPA navigations)
//    and reports whether the current watch/live route is an active, embeddable livestream.
// 2. Enforces the user's configured maximum quality cap across all YouTube players
//    (watch, Shorts, channel trailers) with no Auto downgrade.

(() => {
  "use strict";

  const YT_ORIGIN = "https://www.youtube.com";
  const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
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

  const initialPageHref = location.href;
  let lastEventPlayerResponse = null;
  let lastEventHref = "";
  let maxQualityCap = "hd2160";
  let qualityLockEnabled = false;
  let hasSyncedPref = false;
  let stayVideoId = "";
  let qualityPollTimer = null;
  const playerLockState = new WeakMap(); // playerEl -> { videoId, cap, lockedCode, appliedAt }
  const attachedPlayers = new WeakSet();

  function hasStayFlag(u) {
    return Boolean(u && (u.searchParams.has("ytlive_stay") || u.hash.includes("ytlive_stay")));
  }

  function extractVideoIdFromUrlObj(u) {
    if (!u) return "";
    if (u.pathname === "/watch") {
      const v = u.searchParams.get("v") || "";
      return VIDEO_ID_RE.test(v) ? v : "";
    }
    const liveMatch = u.pathname.match(/^\/live\/([A-Za-z0-9_-]{11})\/?$/);
    return liveMatch ? liveMatch[1] : "";
  }

  function captureStayFromCurrentUrl() {
    try {
      const u = new URL(location.href);
      if (hasStayFlag(u)) {
        stayVideoId = extractVideoIdFromUrlObj(u) || u.pathname;
      }
    } catch {
      // ignore
    }
  }

  captureStayFromCurrentUrl();

  function safeCall(fn, fallback = null) {
    try {
      return fn();
    } catch {
      return fallback;
    }
  }

  function isWatchOrLivePath(pathname) {
    if (pathname === "/live" || pathname === "/live/") return false;
    return (
      pathname === "/watch" ||
      /^\/live\/[A-Za-z0-9_-]{11}\/?$/.test(pathname) ||
      /\/live\/?$/.test(pathname)
    );
  }

  function extractUrlVideoId() {
    try {
      const u = new URL(location.href);
      if (hasStayFlag(u)) {
        stayVideoId = extractVideoIdFromUrlObj(u) || u.pathname;
        return { stay: true, videoId: "" };
      }
      const vid = extractVideoIdFromUrlObj(u);
      if (vid) {
        if (stayVideoId && vid === stayVideoId) return { stay: true, videoId: "" };
        return { stay: false, videoId: vid };
      }
      if (stayVideoId && u.pathname === stayVideoId) {
        return { stay: true, videoId: "" };
      }
      return { stay: false, videoId: "" };
    } catch {
      return { stay: false, videoId: "" };
    }
  }

  function evaluatePlayerResponse(pr, expectedVid) {
    if (!pr || typeof pr !== "object") return null;
    const vd = pr.videoDetails || null;
    const vid = String(vd?.videoId || "");
    if (!VIDEO_ID_RE.test(vid)) return null;
    if (expectedVid && vid !== expectedVid) return null;

    const lbd = pr.microformat?.playerMicroformatRenderer?.liveBroadcastDetails || null;
    const ps = pr.playabilityStatus || null;
    const status = String(ps?.status || "");
    const playableInEmbed = ps?.playableInEmbed !== false;
    const isLiveNow =
      status !== "LIVE_STREAM_OFFLINE" &&
      status !== "ERROR" &&
      vd?.isUpcoming !== true &&
      (lbd?.isLiveNow === true ||
        (vd?.isLive === true && lbd?.isLiveNow !== false && !lbd?.endTimestamp));

    return {
      videoId: vid,
      isLiveNow: Boolean(isLiveNow),
      playableInEmbed
    };
  }

  function inspectAndReport() {
    if (!isWatchOrLivePath(location.pathname)) return;
    const { stay, videoId: urlVid } = extractUrlVideoId();
    if (stay) return;

    const flexy = document.querySelector("ytd-watch-flexy");
    const isInitialHref = location.href === initialPageHref;
    const eventMatchesHref = Boolean(lastEventPlayerResponse && lastEventHref === location.href);
    const candidates = [
      eventMatchesHref ? lastEventPlayerResponse : null,
      urlVid ? flexy?.playerData : null,
      urlVid ? flexy?.__data?.playerData : null,
      isInitialHref || urlVid ? window.ytInitialPlayerResponse : null
    ];

    for (const pr of candidates) {
      const result = evaluatePlayerResponse(pr, urlVid);
      if (result) {
        window.postMessage(
          {
            type: "YTLIVE_YT_WATCH_STATUS",
            href: location.href,
            videoId: result.videoId,
            isLiveNow: result.isLiveNow,
            playableInEmbed: result.playableInEmbed
          },
          YT_ORIGIN
        );
        return;
      }
    }

    if (!urlVid && !eventMatchesHref && !isInitialHref) {
      return;
    }

    try {
      const mp = document.getElementById("movie_player");
      const mpPr = mp?.getPlayerResponse?.();
      const fromMpPr = evaluatePlayerResponse(mpPr, urlVid);
      if (fromMpPr) {
        window.postMessage(
          {
            type: "YTLIVE_YT_WATCH_STATUS",
            href: location.href,
            videoId: fromMpPr.videoId,
            isLiveNow: fromMpPr.isLiveNow,
            playableInEmbed: fromMpPr.playableInEmbed
          },
          YT_ORIGIN
        );
      }
    } catch {
      // ignore
    }
  }

  // -------------------------------------------------------------------------
  // Maximum Quality Enforcement Across YouTube Players (No Auto)
  // -------------------------------------------------------------------------

  function getQualityHeight(qualityCode, label = "") {
    if (QUALITY_HEIGHT[qualityCode]) return QUALITY_HEIGHT[qualityCode];
    const m = String(label || "").match(/(\d{3,4})p/i);
    return m ? Number(m[1]) || 0 : 0;
  }

  function getPlayableQualityLevels(player) {
    const data = safeCall(() => player.getAvailableQualityData?.(), null);
    if (Array.isArray(data) && data.length > 0) {
      const seen = new Set();
      const list = [];
      for (const item of data) {
        if (!item?.quality || item.quality === "auto" || item.isPlayable === false) continue;
        if (seen.has(item.quality)) continue;
        seen.add(item.quality);
        list.push({
          quality: item.quality,
          height: getQualityHeight(item.quality, item.qualityLabel)
        });
      }
      if (list.length > 0) return list;
    }

    const levels = safeCall(() => player.getAvailableQualityLevels?.(), null);
    if (Array.isArray(levels)) {
      return levels
        .filter((q) => q && q !== "auto")
        .map((q) => ({ quality: q, height: getQualityHeight(q) }));
    }
    return [];
  }

  function pickBestQualityForCap(levels, capCode) {
    if (!Array.isArray(levels) || levels.length === 0) return "";
    const capHeight = QUALITY_HEIGHT[capCode] || 2160;
    const allowed = levels.filter((item) => item.height > 0 && item.height <= capHeight);
    if (allowed.length > 0) {
      allowed.sort((a, b) => b.height - a.height);
      return allowed[0].quality;
    }
    const positive = levels.filter((item) => item.height > 0);
    const sorted = (positive.length > 0 ? positive : levels).slice().sort((a, b) => a.height - b.height);
    return sorted[0].quality;
  }

  function getActiveYouTubePlayers() {
    const players = [];
    for (const id of ["movie_player", "shorts-player", "c4-player"]) {
      const node = document.getElementById(id);
      if (node && typeof node.setPlaybackQualityRange === "function") {
        players.push(node);
      }
    }
    return players;
  }

  function enforceQualityOnPlayer(player, { force = false } = {}) {
    if (!player || !hasSyncedPref || !qualityLockEnabled) return;
    if (player.classList?.contains("ad-showing") || player.classList?.contains("ad-interrupting")) return;

    const vd = safeCall(() => player.getVideoData?.(), null);
    const vid = String(vd?.video_id || "");
    if (!vid) return;

    const levels = getPlayableQualityLevels(player);
    if (levels.length === 0) return;

    const best = pickBestQualityForCap(levels, maxQualityCap);
    if (!best) return;

    const prev = playerLockState.get(player);
    const sameContext = prev && prev.videoId === vid && prev.cap === maxQualityCap;
    const currentCode = safeCall(() => player.getPlaybackQuality?.(), "");

    // Respect manual per-video cogwheel changes once initial startup settling has completed
    if (sameContext && !force) {
      const elapsed = Date.now() - prev.appliedAt;
      if (prev.lockedCode === best && (currentCode === best || elapsed > 4000)) {
        return;
      }
    }

    safeCall(() => player.setPlaybackQualityRange(best, best));
    safeCall(() => player.setPlaybackQuality?.(best));
    playerLockState.set(player, {
      videoId: vid,
      cap: maxQualityCap,
      lockedCode: best,
      appliedAt: sameContext && !force ? prev.appliedAt : Date.now()
    });
  }

  function attachPlayerListeners(player) {
    if (!player || attachedPlayers.has(player)) return;
    attachedPlayers.add(player);
    safeCall(() =>
      player.addEventListener?.("onStateChange", (state) => {
        if (state === 1 || state === 3 || state === 5) {
          enforceQualityOnPlayer(player);
        }
      })
    );
    safeCall(() =>
      player.addEventListener?.("onPlaybackQualityChange", () => {
        enforceQualityOnPlayer(player);
      })
    );
  }

  function enforceQualityAll({ force = false } = {}) {
    if (!hasSyncedPref || !qualityLockEnabled) return;
    for (const player of getActiveYouTubePlayers()) {
      attachPlayerListeners(player);
      enforceQualityOnPlayer(player, { force });
    }
  }

  function syncQualityPolling() {
    if (hasSyncedPref && qualityLockEnabled) {
      if (qualityPollTimer === null) {
        qualityPollTimer = setInterval(() => {
          enforceQualityAll({ force: false });
        }, 1000);
      }
    } else if (qualityPollTimer !== null) {
      clearInterval(qualityPollTimer);
      qualityPollTimer = null;
    }
  }

  let burstTimers = [];
  function scheduleInspectionBurst({ forceQuality = false } = {}) {
    for (const t of burstTimers) clearTimeout(t);
    burstTimers = [0, 150, 500, 1200, 2400].map((delay) =>
      setTimeout(() => {
        inspectAndReport();
        enforceQualityAll({ force: forceQuality && delay === 0 });
      }, delay)
    );
  }

  function releaseQualityLockAll() {
    for (const player of getActiveYouTubePlayers()) {
      if (!playerLockState.has(player)) continue;
      playerLockState.delete(player);
      safeCall(() => player.setPlaybackQualityRange("tiny", "highres"));
      safeCall(() => player.setPlaybackQuality?.("default"));
    }
  }

  window.addEventListener("yt-navigate-start", () => {
    lastEventPlayerResponse = null;
    lastEventHref = "";
  });

  window.addEventListener("yt-page-data-updated", (e) => {
    captureStayFromCurrentUrl();
    const pr = e?.detail?.pageData?.playerResponse || e?.detail?.response?.playerResponse || null;
    if (pr) {
      lastEventPlayerResponse = pr;
      lastEventHref = location.href;
    }
    scheduleInspectionBurst();
  });

  window.addEventListener("yt-navigate-finish", (e) => {
    captureStayFromCurrentUrl();
    const pr = e?.detail?.response?.playerResponse || null;
    if (pr) {
      lastEventPlayerResponse = pr;
      lastEventHref = location.href;
    }
    scheduleInspectionBurst();
  });

  window.addEventListener("message", (e) => {
    if (e.source !== window || e.origin !== YT_ORIGIN) return;
    if (e.data?.type === "YTLIVE_YT_QUERY_STATUS") {
      inspectAndReport();
    } else if (e.data?.type === "YTLIVE_YT_SET_MAX_QUALITY") {
      const nextCap = String(e.data.maxQuality || "");
      const nextEnabled = Boolean(e.data.enabled) && Boolean(QUALITY_HEIGHT[nextCap]);
      const wasEnabled = qualityLockEnabled;
      const changed =
        !hasSyncedPref ||
        nextEnabled !== qualityLockEnabled ||
        (nextEnabled && nextCap !== maxQualityCap);
      qualityLockEnabled = nextEnabled;
      if (QUALITY_HEIGHT[nextCap]) {
        maxQualityCap = nextCap;
      }
      hasSyncedPref = true;
      syncQualityPolling();
      if (changed && qualityLockEnabled) {
        enforceQualityAll({ force: true });
        scheduleInspectionBurst({ forceQuality: true });
      } else if (wasEnabled && !qualityLockEnabled) {
        releaseQualityLockAll();
      }
    }
  });

  // Request current maxQuality preference immediately if ytSidebar is already ready
  try {
    window.postMessage({ type: "YTLIVE_YT_REQUEST_QUALITY" }, YT_ORIGIN);
  } catch {
    // ignore
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scheduleInspectionBurst(), { once: true });
  }
  scheduleInspectionBurst();
})();
