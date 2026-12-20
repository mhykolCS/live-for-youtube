// Replaces https://live.youtube.com/* HTML and CSS with the Live for YouTube dashboard app.

(() => {
  if (window.__ytLiveTakeoverBooted) return;
  window.__ytLiveTakeoverBooted = true;

  if (document.contentType && !document.contentType.includes("html")) {
    if (document.documentElement) {
      document.documentElement.dataset.ytliveMounted = "true";
    }
    return;
  }

  const DEFAULT_TITLE = "Live for YouTube";
  const ICON_SVG_URL = chrome.runtime.getURL("icons/icon.svg");
  const ICON_PNG_URL = chrome.runtime.getURL("icons/icon32.png");

  function isAnyIconLink(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE || node.tagName !== "LINK") {
      return false;
    }
    const rel = (node.getAttribute("rel") || "").toLowerCase();
    return rel.split(/\s+/).includes("icon");
  }

  function isExtensionIconLink(node) {
    if (!isAnyIconLink(node)) return false;
    const href = node.href || node.getAttribute("href") || "";
    return href === ICON_SVG_URL || href === ICON_PNG_URL;
  }

  function ensureExtensionIcons(head) {
    if (!head) return;
    const desired = [
      { type: "image/svg+xml", href: ICON_SVG_URL, sizes: "" },
      { type: "image/png", href: ICON_PNG_URL, sizes: "32x32" }
    ];
    for (const spec of desired) {
      let exists = false;
      for (const link of head.querySelectorAll("link")) {
        if (isExtensionIconLink(link) && (link.href || link.getAttribute("href")) === spec.href) {
          exists = true;
          break;
        }
      }
      if (!exists) {
        const link = document.createElement("link");
        link.rel = "icon";
        link.type = spec.type;
        if (spec.sizes) link.setAttribute("sizes", spec.sizes);
        link.href = spec.href;
        head.appendChild(link);
      }
    }
  }

  // Claim <head>, <title>, and favicon synchronously at document_start so Blink
  // adopts "Live for YouTube" before the parser reads live.youtube.com's 404 <title>Oops</title>.
  let earlyHead = null;
  let earlyTitle = null;

  function claimEarlyDocumentIdentity() {
    const root = document.documentElement;
    if (!root) return;

    if (!earlyHead || !earlyHead.isConnected) {
      earlyHead = document.head || document.createElement("head");
      if (!earlyHead.parentNode) {
        root.prepend(earlyHead);
      }
    }

    if (!earlyTitle || earlyTitle.parentNode !== earlyHead) {
      const existingTitle = earlyHead.querySelector("title");
      earlyTitle = existingTitle || document.createElement("title");
      if (earlyTitle.textContent !== DEFAULT_TITLE) {
        earlyTitle.textContent = DEFAULT_TITLE;
      }
      if (earlyHead.firstChild !== earlyTitle) {
        earlyHead.prepend(earlyTitle);
      }
    } else if (earlyTitle.textContent !== DEFAULT_TITLE) {
      earlyTitle.textContent = DEFAULT_TITLE;
    }

    // Strip any parser-created 404 <head>, <title>, or YouTube favicon links immediately.
    for (const child of Array.from(root.children)) {
      if (child.tagName === "HEAD" && child !== earlyHead) {
        child.remove();
      }
    }
    for (const titleNode of Array.from(document.querySelectorAll("title"))) {
      if (titleNode !== earlyTitle) {
        titleNode.remove();
      }
    }
    for (const linkNode of Array.from(document.querySelectorAll("link"))) {
      if (isAnyIconLink(linkNode) && !isExtensionIconLink(linkNode)) {
        linkNode.remove();
      }
    }

    ensureExtensionIcons(earlyHead);

    if (document.title !== DEFAULT_TITLE) {
      document.title = DEFAULT_TITLE;
    }
  }

  claimEarlyDocumentIdentity();

  let earlyGuardObserver = null;
  if (typeof MutationObserver === "function") {
    earlyGuardObserver = new MutationObserver(() => {
      claimEarlyDocumentIdentity();
    });
    try {
      earlyGuardObserver.observe(document, {
        childList: true,
        subtree: true,
        characterData: true
      });
    } catch {
      earlyGuardObserver = null;
    }
  }

  function stopEarlyGuard() {
    if (earlyGuardObserver) {
      earlyGuardObserver.disconnect();
      earlyGuardObserver = null;
    }
  }

  // Kick off local assets, storage read, JS module compile, and background data prewarm
  // immediately at document_start so they overlap with live.youtube.com DOMContentLoaded.
  const INITIAL_STORAGE_KEYS = [
    "ytlive_prefs_v1",
    "ytlive_migrated_region_auto_v1",
    "ytlive_hidden_streams_v1",
    "ytlive_hidden_channels_v1",
    "ytlive_game_slugs_v1",
    "ytlive_session_v1",
    "ytlive_home_cache_v1",
    "ytlive_subs_cache_v1"
  ];

  const appHtmlPromise = fetch(chrome.runtime.getURL("app.html")).then((res) => {
    if (!res.ok) {
      throw new Error(`Failed to fetch app.html (${res.status})`);
    }
    return res.text();
  });

  // Pre-fetch styles.css at document_start and rewrite relative font URLs so it can be
  // applied synchronously in mountAppShell without waiting on an async stylesheet load event.
  const stylesCssPromise = fetch(chrome.runtime.getURL("styles.css"))
    .then((res) => (res.ok ? res.text() : ""))
    .then((css) => {
      if (!css) return "";
      const fontsBase = chrome.runtime.getURL("fonts/");
      return css.replace(/url\((['"]?)fonts\//g, (_, quote) => `url(${quote}${fontsBase}`);
    })
    .catch(() => "");

  let earlyTheme = "dark";
  const storagePromise =
    chrome?.storage?.local?.get
      ? chrome.storage.local.get(INITIAL_STORAGE_KEYS).catch(() => ({}))
      : Promise.resolve({});

  storagePromise.then((data) => {
    if (data?.ytlive_prefs_v1?.theme === "light") {
      earlyTheme = "light";
      if (document.documentElement) {
        document.documentElement.dataset.theme = "light";
      }
    }
  });

  const appModulePromise = import(chrome.runtime.getURL("src/app.js"));

  // Start TCP/QUIC/TLS handshakes to YouTube's thumbnail, avatar, and box-art CDNs and preload core fonts at document_start.
  try {
    const preconnectHost = document.head || document.documentElement;
    if (preconnectHost) {
      for (const origin of [
        "https://i.ytimg.com",
        "https://yt3.ggpht.com",
        "https://yt3.googleusercontent.com"
      ]) {
        const link = document.createElement("link");
        link.rel = "preconnect";
        link.href = origin;
        preconnectHost.appendChild(link);
      }
      for (const fontFile of ["fonts/roboto-latin.woff2", "fonts/outfit-latin.woff2"]) {
        const link = document.createElement("link");
        link.rel = "preload";
        link.as = "font";
        link.type = "font/woff2";
        link.crossOrigin = "anonymous";
        link.href = chrome.runtime.getURL(fontFile);
        preconnectHost.appendChild(link);
      }
    }
  } catch {
    // Ignore early preconnect/preload errors.
  }

  // Prewarm active browse route and subscriptions in the service worker immediately at document_start.
  try {
    if (typeof chrome?.runtime?.sendMessage === "function") {
      const navEntry = performance?.getEntriesByType?.("navigation")?.[0];
      const isReload = navEntry?.type === "reload";
      chrome.runtime.sendMessage(
        {
          type: "YT_PREWARM_ROUTE",
          pathname: location.pathname || "/",
          search: location.search || "",
          force: isReload,
          includeSubs: true
        },
        () => {
          void chrome.runtime.lastError;
        }
      );
    }
  } catch {
    // Ignore transient messaging errors during early navigation.
  }

  let takeoverHtmlPolicy;
  function toTrustedHtml(html) {
    if (takeoverHtmlPolicy === undefined) {
      if (globalThis.trustedTypes?.createPolicy) {
        try {
          takeoverHtmlPolicy = globalThis.trustedTypes.createPolicy("ytlive-takeover", {
            createHTML: (value) => value
          });
        } catch {
          takeoverHtmlPolicy = null;
        }
      } else {
        takeoverHtmlPolicy = null;
      }
    }
    return takeoverHtmlPolicy ? takeoverHtmlPolicy.createHTML(html) : html;
  }

  function waitForDomReady() {
    if (document.readyState !== "loading") {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      document.addEventListener("DOMContentLoaded", resolve, { once: true });
    });
  }

  function clearAttributes(node) {
    if (!node?.attributes) return;
    for (const attr of Array.from(node.attributes)) {
      node.removeAttribute(attr.name);
    }
  }

  function resolveExtensionHref(rawHref) {
    if (!rawHref) return "";
    if (/^(https?:|data:|blob:|chrome-extension:)/i.test(rawHref)) {
      return rawHref;
    }
    return chrome.runtime.getURL(rawHref.replace(/^\/+/, ""));
  }

  function waitForStylesheet(linkEl) {
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      linkEl.addEventListener("load", done, { once: true });
      linkEl.addEventListener("error", done, { once: true });
      setTimeout(done, 500);
    });
  }

  function nukeOriginalDocument() {
    stopEarlyGuard();

    const root = document.documentElement;
    clearAttributes(root);
    root.setAttribute("lang", "en");
    if (earlyTheme === "light") {
      root.dataset.theme = "light";
    }

    try {
      if ("adoptedStyleSheets" in document) {
        document.adoptedStyleSheets = [];
      }
    } catch {
      // ignore
    }

    let head = earlyHead && earlyHead.isConnected ? earlyHead : document.head;
    let body = document.body;

    for (const child of Array.from(root.childNodes)) {
      if (child !== head && child !== body) {
        child.remove();
      }
    }

    if (!head) {
      head = document.createElement("head");
      root.prepend(head);
    } else {
      clearAttributes(head);
    }

    // Preserve the active <title> and extension favicon <link> elements so Chrome
    // does not briefly revert the tab title to the raw URL or reload the icon during mount.
    let keptTitle =
      earlyTitle && earlyTitle.parentNode === head ? earlyTitle : head.querySelector("title");
    if (!keptTitle) {
      keptTitle = document.createElement("title");
      keptTitle.textContent = DEFAULT_TITLE;
      head.prepend(keptTitle);
    } else if (!keptTitle.textContent || keptTitle.textContent === "Oops") {
      keptTitle.textContent = DEFAULT_TITLE;
    }

    for (const child of Array.from(head.childNodes)) {
      if (child === keptTitle || isExtensionIconLink(child)) {
        continue;
      }
      child.remove();
    }

    ensureExtensionIcons(head);

    if (!body) {
      body = document.createElement("body");
      root.appendChild(body);
    } else {
      clearAttributes(body);
      body.replaceChildren();
    }

    for (const node of document.querySelectorAll('style, link[rel="stylesheet"]')) {
      node.remove();
    }
  }

  function mountAppShell(appHtmlText, stylesCssText = "") {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(toTrustedHtml(appHtmlText), "text/html");
    const stylesheetPromises = [];
    const targetTitle = (parsed.title || "").trim() || DEFAULT_TITLE;

    for (const child of Array.from(parsed.head.children)) {
      if (child.tagName === "SCRIPT") continue;
      if (child.tagName === "TITLE") {
        let existingTitle = document.head.querySelector("title");
        if (!existingTitle) {
          existingTitle = document.createElement("title");
          document.head.prepend(existingTitle);
        }
        if (existingTitle.textContent !== targetTitle) {
          existingTitle.textContent = targetTitle;
        }
        continue;
      }
      if (
        stylesCssText &&
        child.tagName === "LINK" &&
        (child.getAttribute("rel") || "").toLowerCase() === "stylesheet" &&
        (child.getAttribute("href") || "").replace(/^\/+/, "") === "styles.css"
      ) {
        const styleEl = document.createElement("style");
        styleEl.dataset.ytliveStyles = "true";
        styleEl.textContent = stylesCssText;
        document.head.appendChild(styleEl);
        continue;
      }
      const imported = document.importNode(child, true);
      if (imported.tagName === "LINK" && imported.hasAttribute("href")) {
        const resolved = resolveExtensionHref(imported.getAttribute("href"));
        imported.setAttribute("href", resolved);
        if (isExtensionIconLink(imported)) {
          const alreadyHasIcon = Array.from(document.head.querySelectorAll("link")).some(
            (link) =>
              isExtensionIconLink(link) && (link.href || link.getAttribute("href")) === resolved
          );
          if (alreadyHasIcon) continue;
        }
        if ((imported.getAttribute("rel") || "").toLowerCase() === "stylesheet") {
          stylesheetPromises.push(waitForStylesheet(imported));
        }
      }
      document.head.appendChild(imported);
    }

    if (document.title !== targetTitle) {
      document.title = targetTitle;
    }

    for (const node of Array.from(parsed.body.childNodes)) {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "SCRIPT") {
        continue;
      }
      document.body.appendChild(document.importNode(node, true));
    }

    return stylesheetPromises;
  }

  async function takeOverPage() {
    try {
      const [appHtmlText, stylesCssText] = await Promise.all([
        appHtmlPromise,
        stylesCssPromise,
        waitForDomReady()
      ]);
      if (document.contentType && !document.contentType.includes("html")) {
        stopEarlyGuard();
        document.documentElement.dataset.ytliveMounted = "true";
        return;
      }

      nukeOriginalDocument();
      const stylesheetPromises = mountAppShell(appHtmlText, stylesCssText);

      // Boot the app synchronously from preloaded storage so translations and initial cards
      // are already in the DOM before the cloak lifts.
      const [mod, initialStorage] = await Promise.all([appModulePromise, storagePromise]);
      const bootPromise =
        typeof mod?.bootApp === "function" ? mod.bootApp({ initialStorage, storagePromise }) : Promise.resolve();

      if (stylesheetPromises.length > 0) {
        await Promise.all(stylesheetPromises);
      }
      document.documentElement.dataset.ytliveMounted = "true";
      await bootPromise;
    } catch (err) {
      stopEarlyGuard();
      console.error("[Live for YouTube] Failed to mount on live.youtube.com:", err);
      if (document.documentElement) {
        document.documentElement.dataset.ytliveMounted = "true";
      }
    }
  }

  takeOverPage();
})();
