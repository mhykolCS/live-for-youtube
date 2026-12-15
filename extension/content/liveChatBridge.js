// MAIN-world bridge for https://www.youtube.com/live_chat iframes embedded on live.youtube.com.
// Reports native support/gift picker availability and opens the in-chat Gift panel on demand.

(() => {
  "use strict";

  const LIVE_ORIGIN = "https://live.youtube.com";

  function isLiveWatchChatFrame() {
    try {
      if (window.top === window) return false;
      const params = new URLSearchParams(location.search);
      if (params.get("embed_domain") !== "live.youtube.com") return false;
      const ancestors = location.ancestorOrigins ? Array.from(location.ancestorOrigins) : [];
      if (ancestors.includes(LIVE_ORIGIN)) return true;
      if (document.referrer && document.referrer.startsWith(`${LIVE_ORIGIN}/`)) return true;
    } catch {
      // ignore
    }
    return false;
  }

  if (!isLiveWatchChatFrame()) return;

  function isVisible(node) {
    if (!(node instanceof Element)) return false;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = getComputedStyle(node);
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0;
  }

  function hasGiftOfferInInitialData() {
    try {
      const lcr = window.ytInitialData?.contents?.liveChatRenderer;
      const mir = lcr?.actionPanel?.liveChatMessageInputRenderer;
      const pickers = Array.isArray(mir?.pickers) ? mir.pickers : [];
      for (const picker of pickers) {
        const items = picker?.liveChatProductPickerPanelViewModel?.items;
        if (!Array.isArray(items)) continue;
        for (const entry of items) {
          const vm = entry?.liveChatProductPickerPanelItemViewModel;
          if (!vm) continue;
          const raw = JSON.stringify(vm);
          if (
            raw.includes("showSponsorshipsGiftOfferDialogCommand") ||
            raw.includes("sponsorship_gifting") ||
            raw.includes("PApdg_gift_buy_flow")
          ) {
            return true;
          }
        }
      }
    } catch {
      // ignore
    }
    return false;
  }

  function findProductPickerButton() {
    const directSelectors = [
      '#product-picker button',
      'yt-live-chat-icon-toggle-button-renderer[id="product-picker"] button',
      '#picker-buttons yt-live-chat-icon-toggle-button-renderer button',
      'yt-live-chat-product-button-renderer button'
    ];
    for (const sel of directSelectors) {
      const candidates = document.querySelectorAll(sel);
      for (const btn of candidates) {
        const host = btn.closest("yt-live-chat-icon-toggle-button-renderer");
        if (host && host.id && host.id !== "product-picker") {
          const targetId = host.data?.targetId || host.__data?.data?.targetId || "";
          if (targetId && targetId !== "product-picker") continue;
        }
        if (isVisible(btn)) return btn;
      }
    }

    const toggles = document.querySelectorAll("yt-live-chat-icon-toggle-button-renderer");
    for (const host of toggles) {
      const data = host.data || host.__data?.data || null;
      const targetId = String(data?.targetId || "");
      const iconType = String(data?.icon?.iconType || "");
      if (targetId === "product-picker" || iconType === "DOLLAR_SIGN_CONTAINER") {
        const btn = host.querySelector("button") || host;
        if (isVisible(btn)) return btn;
      }
    }
    return null;
  }

  function findGiftPickerMenuItem() {
    // 1. Locale-independent image URL check (sponsorship_gifting / gift icon)
    const imgs = document.querySelectorAll(
      'img[src*="sponsorship_gifting"], img[src*="gift_buy"], img[src*="gifting"]'
    );
    for (const img of imgs) {
      if (!isVisible(img)) continue;
      const target =
        img.closest('[role="menuitem"], button, a, yt-live-chat-product-button-renderer') || img;
      if (isVisible(target)) return target;
    }

    // 2. Inspect visible menu items inside open product picker panel
    const menuItems = document.querySelectorAll('[role="menuitem"]');
    for (const item of menuItems) {
      if (!isVisible(item)) continue;
      const data = item.data || item.__data?.data || null;
      if (data) {
        try {
          const raw = JSON.stringify(data);
          if (
            raw.includes("showSponsorshipsGiftOfferDialogCommand") ||
            raw.includes("sponsorship_gifting") ||
            raw.includes("PApdg_gift_buy_flow")
          ) {
            return item;
          }
        } catch {
          // ignore circular structures
        }
      }
      const label = `${item.getAttribute("aria-label") || ""} ${item.textContent || ""}`;
      if (/\b(membership gifting|send a gift|gift memberships?)\b/i.test(label)) {
        return item;
      }
    }
    return null;
  }

  function findOpenGiftDialogCloseButton() {
    // Check visible sponsorship / gift dialog or overlay close buttons inside live chat
    const dialogSelectors = [
      'ytd-sponsorships-gift-offer-dialog-renderer button[aria-label]',
      'yt-live-chat-dialog-renderer button[aria-label]',
      'tp-yt-paper-dialog[aria-hidden="false"] button[aria-label]',
      '[role="dialog"] button[aria-label]',
      'button[aria-label="Close dialog"]'
    ];
    for (const sel of dialogSelectors) {
      const nodes = document.querySelectorAll(sel);
      for (const btn of nodes) {
        if (!isVisible(btn)) continue;
        // Skip unrelated popups outside the support/gift purchase sheet
        const container = btn.closest(
          'ytd-sponsorships-gift-offer-dialog-renderer, tp-yt-paper-dialog, [role="dialog"], #modal-content, #dialog, yt-live-chat-renderer'
        );
        if (!container) continue;
        const label = String(btn.getAttribute("aria-label") || "");
        if (/close/i.test(label) || btn.id === "close-button") {
          const text = container.textContent || "";
          if (
            container.matches("ytd-sponsorships-gift-offer-dialog-renderer") ||
            btn.getAttribute("aria-label") === "Close dialog" ||
            /gift|membership|super chat/i.test(text)
          ) {
            return btn;
          }
        }
      }
    }
    return null;
  }

  function findOpenProductPickerCloseButton() {
    const visibleItems = document.querySelectorAll('[role="menuitem"]');
    let panelHost = null;
    for (const item of visibleItems) {
      if (isVisible(item)) {
        panelHost = item.closest("yt-live-chat-product-picker-panel-renderer, [role='menu'], div");
        break;
      }
    }
    if (!panelHost) return null;
    const parent = panelHost.parentElement || panelHost;
    const closeBtns = parent.querySelectorAll('button:not([role="menuitem"])');
    for (const btn of closeBtns) {
      if (isVisible(btn) && !btn.closest("#picker-buttons")) {
        return btn;
      }
    }
    return null;
  }

  let lastReportedKey = "";

  function reportGiftState(force = false) {
    const hasButton = Boolean(findProductPickerButton());
    const hasGiftItem = hasGiftOfferInInitialData();
    const available = hasButton;
    const key = `${available}|${hasGiftItem}`;
    if (!force && key === lastReportedKey) return;
    lastReportedKey = key;
    try {
      window.parent.postMessage(
        {
          type: "YTLIVE_CHAT_GIFT_STATE",
          available,
          hasGiftItem
        },
        LIVE_ORIGIN
      );
    } catch {
      // ignore
    }
  }

  async function openGiftFlow() {
    // 1. Toggle closed if Gift memberships dialog is already open.
    const dialogCloseBtn = findOpenGiftDialogCloseButton();
    if (dialogCloseBtn) {
      dialogCloseBtn.click();
      return { ok: true, action: "closed" };
    }

    // 2. If the support picker panel is already open, click the Gift item directly (or close if absent).
    const existingGiftItem = findGiftPickerMenuItem();
    if (existingGiftItem) {
      existingGiftItem.click();
      return { ok: true, action: "opened_gift" };
    }
    const pickerCloseBtn = findOpenProductPickerCloseButton();
    if (pickerCloseBtn) {
      pickerCloseBtn.click();
      return { ok: true, action: "closed" };
    }

    // 3. Click YouTube's native $ support/product-picker button inside live chat.
    const productBtn = findProductPickerButton();
    if (!productBtn) {
      return { ok: false, reason: "unavailable" };
    }
    productBtn.click();

    // 4. Wait for YouTube's picker panel to render and attach handlers, then click the Gift item.
    await new Promise((r) => setTimeout(r, 90));
    const deadline = Date.now() + 900;
    while (Date.now() < deadline) {
      const giftItem = findGiftPickerMenuItem();
      if (giftItem) {
        giftItem.click();
        await new Promise((r) => setTimeout(r, 150));
        if (!findGiftPickerMenuItem() || findOpenGiftDialogCloseButton()) {
          return { ok: true, action: "opened_gift" };
        }
        const retryItem = findGiftPickerMenuItem();
        if (retryItem) {
          retryItem.click();
        }
        return { ok: true, action: "opened_gift" };
      }
      await new Promise((r) => setTimeout(r, 35));
    }

    return { ok: true, action: "opened_picker" };
  }

  window.addEventListener("message", async (e) => {
    if (e.origin !== LIVE_ORIGIN || e.source !== window.parent || !e.data || typeof e.data !== "object") {
      return;
    }
    if (e.data.type === "YTLIVE_CHAT_QUERY_GIFT") {
      reportGiftState(true);
    } else if (e.data.type === "YTLIVE_CHAT_OPEN_GIFT") {
      const result = await openGiftFlow();
      try {
        window.parent.postMessage(
          {
            type: "YTLIVE_CHAT_GIFT_RESULT",
            ok: Boolean(result?.ok),
            action: result?.action || ""
          },
          LIVE_ORIGIN
        );
      } catch {
        // ignore
      }
    }
  });

  // Watch for live chat action bar hydration, then settle cleanly.
  let reportTimer = null;
  const scheduleReport = () => {
    if (reportTimer) return;
    reportTimer = setTimeout(() => {
      reportTimer = null;
      reportGiftState(false);
    }, 120);
  };

  const observer = new MutationObserver(() => {
    scheduleReport();
    if (findProductPickerButton()) {
      observer.disconnect();
    }
  });

  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  setTimeout(() => observer.disconnect(), 12_000);

  reportGiftState(true);
  setTimeout(() => reportGiftState(false), 400);
  setTimeout(() => reportGiftState(false), 1200);
})();
