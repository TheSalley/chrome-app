// 非 Shopify 主题商店页面才注入 inject.js
if (location.hostname !== "themes.shopify.com") {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("assets/inject.js");
  (document.head || document.documentElement).appendChild(script);
}

// 在 Shopify 主题商店页面注入“真实主题网址”按钮（插到底部预览条里）
function setupShopifyThemeButton() {
  if (location.hostname !== "themes.shopify.com") return;

  let inserted = false;

  function tryInsert() {
    if (inserted) return true;
    const demoContainer = document.querySelector("#demo-container");
    const realUrl = demoContainer?.getAttribute("data-demo-store-iframe-url-value");
    if (!realUrl) return false;
    const viewDemoButton = document.querySelector('[data-demo-store-responder-target="viewDemoButton"]');
    if (!viewDemoButton) return false;

    inserted = true;
    const btn = document.createElement("a");
    btn.textContent = "真实地址";
    btn.href = realUrl;
    btn.target = "_blank";
    btn.rel = "noopener noreferrer";
    btn.style.padding = "8px 16px";
    btn.style.borderRadius = "999px";
    btn.style.border = "1px solid rgba(15,23,42,0.15)";
    btn.style.background = "#10b981";
    btn.style.color = "#fff";
    btn.style.fontSize = "13px";
    btn.style.fontWeight = "600";
    btn.style.cursor = "pointer";
    btn.style.whiteSpace = "nowrap";
    viewDemoButton.parentElement.insertBefore(btn, viewDemoButton);
    return true;
  }

  // 立即尝试一次
  if (tryInsert()) return;

  // 用 MutationObserver：DOM 一出现目标就插入
  const observer = new MutationObserver(() => {
    if (tryInsert()) observer.disconnect();
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // 备用：短间隔轮询，最多 15 秒
  const deadline = Date.now() + 15000;
  const timer = setInterval(() => {
    if (inserted || Date.now() > deadline) {
      clearInterval(timer);
      observer.disconnect();
      return;
    }
    if (tryInsert()) {
      clearInterval(timer);
      observer.disconnect();
    }
  }, 150);
}

// 监听页面加载，若在 Shopify 主题商店则注入按钮
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupShopifyThemeButton);
} else {
  setupShopifyThemeButton();
}


export function handleShopifyMessage(message, sendResponse) {
  if (message.action === "judgePage") {
    let responded = false;
    let retryTimer = null;
    const handler = (event) => {
      if (event.source !== window || event.data?.type !== "FROM_PAGE_SHOPIFY_INFO") return;
      if (responded) return;
      responded = true;
      if (retryTimer) clearInterval(retryTimer);
      window.removeEventListener("message", handler);
      sendResponse(event.data.payload);
    };
    window.addEventListener("message", handler);
    const request = () => window.postMessage({ type: "REQUEST_SHOPIFY_INFO" }, "*");
    request();
    retryTimer = setInterval(() => {
      if (!responded) request();
    }, 400);
    setTimeout(() => {
      if (responded) return;
      responded = true;
      if (retryTimer) clearInterval(retryTimer);
      window.removeEventListener("message", handler);
      sendResponse({ isShopify: false, error: "未检测到 Shopify 或页面未响应，请刷新后重试" });
    }, 3000);
    return true;
  }
  return false;
}
