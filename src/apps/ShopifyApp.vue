<template>
  <div class="shopify-app">
    <section class="sp-hero" :class="{ 'is-found': info?.isShopify, 'is-miss': info && !info.isShopify }">
      <span class="sp-hero-glow" aria-hidden="true"></span>

      <div class="sp-hero-top">
        <div class="sp-brand">
          <span class="sp-brand-mark" aria-hidden="true"><ShopifyLogo /></span>
          <span class="sp-brand-copy">
            <span class="sp-brand-name">Shopify</span>
            <span class="sp-brand-sub">Store Inspector</span>
          </span>
        </div>
        <span v-if="info?.isShopify" class="sp-live"><i></i>已连接</span>
        <span v-else-if="info && !info.isShopify" class="sp-live is-off"><i></i>未识别</span>
        <span v-else class="sp-live is-idle"><i></i>待检测</span>
      </div>

      <div class="sp-hero-body">
        <h2 class="sp-title">{{ heroTitle }}</h2>
        <p class="sp-desc">{{ heroDesc }}</p>
      </div>

      <button
        type="button"
        class="sp-detect"
        :class="{ 'is-soft': info?.isShopify }"
        :disabled="loading"
        @click="detect"
      >
        <svg v-if="loading" class="sp-spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="42 15"></circle>
        </svg>
        <svg v-else-if="info?.isShopify" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 11a8 8 0 10-2.3 5.7"></path>
          <path d="M20 4v7h-7"></path>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5"></circle>
          <path d="M16 16l4 4"></path>
        </svg>
        {{ loading ? "正在识别…" : info?.isShopify ? "重新读取店铺信息" : info ? "重新检测" : "检测当前页面" }}
      </button>
    </section>

    <div v-if="loading" class="sp-scan" aria-busy="true">
      <span class="sp-scan-orb" aria-hidden="true"><ShopifyLogo /></span>
      <div class="sp-scan-copy">
        <strong>正在读取店铺信息</strong>
        <span>识别 Shopify 环境、主题与页面标识…</span>
      </div>
      <span class="sp-scan-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>

    <template v-else-if="info?.isShopify">
      <div class="sp-section-head">
        <span class="sp-section-title">店铺概况</span>
        <span class="sp-checked">{{ checkedAt }} 检测</span>
      </div>

      <div class="sp-card">
        <div class="sp-row">
          <span class="sp-row-icon is-green" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="8.5"></circle>
              <path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.2 3.4 8.5s-1.2 6.2-3.4 8.5c-2.2-2.3-3.4-5.2-3.4-8.5s1.2-6.2 3.4-8.5z"></path>
            </svg>
          </span>
          <span class="sp-row-copy">
            <span class="sp-row-label">店铺域名</span>
            <strong class="sp-row-value" :title="cleanShop">{{ cleanShop }}</strong>
          </span>
          <button
            type="button"
            class="sp-copy"
            :title="copied ? '已复制' : '复制店铺域名'"
            :aria-label="copied ? '已复制' : '复制店铺域名'"
            @click="copyShop"
          >
            <svg v-if="copied" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 6L9 17l-5-5"></path>
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="10" height="10" rx="2"></rect>
              <path d="M15 9V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2h3"></path>
            </svg>
          </button>
        </div>

        <div v-if="themeName" class="sp-row">
          <span class="sp-row-icon is-theme" aria-hidden="true">{{ themeInitial }}</span>
          <span class="sp-row-copy">
            <span class="sp-row-label">当前主题</span>
            <strong class="sp-row-value" :title="themeName">{{ themeName }}</strong>
          </span>
          <span v-if="themeId" class="sp-id">#{{ themeId }}</span>
        </div>

        <div v-if="handle" class="sp-row">
          <span class="sp-row-icon is-muted" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10 13a4.5 4.5 0 006.4 0l2.3-2.3a4.5 4.5 0 00-6.4-6.4L11 5.6"></path>
              <path d="M14 11a4.5 4.5 0 00-6.4 0l-2.3 2.3a4.5 4.5 0 006.4 6.4l1.3-1.3"></path>
            </svg>
          </span>
          <span class="sp-row-copy">
            <span class="sp-row-label">页面 Handle</span>
            <strong class="sp-row-value sp-mono" :title="handle">{{ handle }}</strong>
          </span>
        </div>
      </div>

      <p class="sp-note">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="5" y="10" width="14" height="10" rx="2"></rect>
          <path d="M8 10V7a4 4 0 018 0v3"></path>
        </svg>
        数据仅在本地读取，不会上传
      </p>
    </template>

    <template v-else-if="info">
      <div class="sp-miss">
        <div class="sp-miss-head">
          <span class="sp-miss-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="8.5"></circle>
              <path d="M12 8v4.5M12 16h.01"></path>
            </svg>
          </span>
          <div class="sp-miss-copy">
            <strong>当前页面不是 Shopify 店铺</strong>
            <span>{{ info.error || "页面中没有找到 Shopify 运行时信息" }}</span>
          </div>
        </div>
        <div class="sp-miss-tip">
          <span class="sp-tip-dot" aria-hidden="true"></span>
          <p>打开 Shopify 店铺前台页面并刷新，然后重新检测。</p>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="sp-feature-card">
        <div class="sp-feature">
          <span class="sp-feature-icon is-green" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="8.5"></circle><path d="M3.5 12h17"></path>
            </svg>
          </span>
          <span class="sp-feature-copy"><strong>店铺域名</strong><span>读取 shop 与页面标识</span></span>
        </div>
        <div class="sp-feature">
          <span class="sp-feature-icon is-lime" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3.5" y="4" width="17" height="16" rx="3"></rect>
              <path d="M3.5 9h17M8 3v3M16 3v3"></path>
            </svg>
          </span>
          <span class="sp-feature-copy"><strong>当前主题</strong><span>主题名称与 ID</span></span>
        </div>
        <div class="sp-feature">
          <span class="sp-feature-icon is-gray" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10 13a4.5 4.5 0 006.4 0l2.3-2.3a4.5 4.5 0 00-6.4-6.4L11 5.6"></path>
              <path d="M14 11a4.5 4.5 0 00-6.4 0l-2.3 2.3a4.5 4.5 0 006.4 6.4l1.3-1.3"></path>
            </svg>
          </span>
          <span class="sp-feature-copy"><strong>页面 Handle</strong><span>识别当前页面类型</span></span>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import ShopifyLogo from "@/components/ShopifyLogo.vue";

const info = ref(null);
const loading = ref(false);
const checkedAt = ref("");
const copied = ref(false);
let copyTimer = null;

const cleanShop = computed(() =>
  String(info.value?.shop || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")
);

const shopName = computed(() => cleanShop.value.replace(/\.myshopify\.com$/i, ""));

const themeName = computed(() => {
  const theme = info.value?.theme;
  if (!theme) return "";
  return typeof theme === "string" ? theme : theme.name || "";
});

const themeId = computed(() => {
  const theme = info.value?.theme;
  return theme && typeof theme === "object" ? theme.id || "" : "";
});

const themeInitial = computed(() => (themeName.value.trim()[0] || "S").toUpperCase());
const handle = computed(() => info.value?.meta?.handle || "");

const heroTitle = computed(() => {
  if (loading.value) return "正在识别店铺";
  if (info.value?.isShopify) return shopName.value || "Shopify 店铺";
  if (info.value) return "未识别到 Shopify";
  return "Shopify 店铺识别";
});

const heroDesc = computed(() => {
  if (loading.value) return "读取 Shopify 环境与主题信息…";
  if (info.value?.isShopify) return "Shopify 店铺 · 信息已同步";
  if (info.value) return "请切换到店铺前台页面后重试";
  return "读取域名、主题与页面信息";
});

async function detect() {
  loading.value = true;
  info.value = null;
  copied.value = false;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    loading.value = false;
    info.value = { isShopify: false, error: "无法获取当前标签页" };
    return;
  }

  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "judgePage" });
    info.value = result ?? { isShopify: false, error: "未检测到 Shopify，请确保在店铺页面并刷新后重试" };
    if (info.value?.isShopify) {
      checkedAt.value = new Date().toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  } catch (e) {
    info.value = { isShopify: false, error: "请先在目标页面刷新后再点击检测" };
  }
  loading.value = false;
}

async function copyShop() {
  if (!info.value?.shop) return;
  try {
    await navigator.clipboard.writeText(info.value.shop);
    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied.value = false;
    }, 1600);
  } catch {
    copied.value = false;
  }
}
</script>

<style scoped>
.shopify-app {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--ios-label);
}

/* ---- 品牌 Hero ---- */
.sp-hero {
  position: relative;
  display: flex;
  min-height: 158px;
  flex-direction: column;
  overflow: hidden;
  padding: 13px 14px 14px;
  border-radius: 18px;
  background:
    radial-gradient(120% 90% at 90% -10%, rgba(149, 191, 71, 0.34) 0%, rgba(149, 191, 71, 0) 58%),
    linear-gradient(145deg, #26471f 0%, #153116 52%, #091b0c 100%);
  box-shadow:
    0 12px 24px rgba(18, 49, 20, 0.24),
    inset 0 0 0 0.5px rgba(255, 255, 255, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
  color: #fff;
}

.sp-hero.is-miss {
  background:
    radial-gradient(120% 90% at 90% -10%, rgba(255, 149, 0, 0.18) 0%, rgba(255, 149, 0, 0) 58%),
    linear-gradient(145deg, #363129 0%, #23211c 55%, #11100d 100%);
}

.sp-hero-glow {
  position: absolute;
  top: -76px;
  right: -54px;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(149, 191, 71, 0.46) 0%, rgba(149, 191, 71, 0) 68%);
  pointer-events: none;
  animation: sp-breathe 5s ease-in-out infinite;
}

.sp-hero-top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sp-brand {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.sp-brand-mark {
  display: grid;
  width: 34px;
  height: 34px;
  flex: none;
  place-items: center;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.22), 0 4px 10px rgba(0, 0, 0, 0.18);
  color: #fff;
}

.sp-brand-mark :deep(svg),
.sp-brand-mark svg {
  width: 21px;
  height: 21px;
}

.sp-brand-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}

.sp-brand-name {
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.1em;
  line-height: 1.1;
  text-transform: uppercase;
}

.sp-brand-sub {
  font-size: 7.5px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: rgba(255, 255, 255, 0.48);
}

.sp-live {
  display: inline-flex;
  margin-left: auto;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border: 0.5px solid rgba(149, 191, 71, 0.36);
  border-radius: 999px;
  background: rgba(149, 191, 71, 0.16);
  color: #cbe894;
  font-size: 8.5px;
  font-weight: 600;
  white-space: nowrap;
}

.sp-live i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #a6d75a;
  box-shadow: 0 0 6px rgba(166, 215, 90, 0.9);
}

.sp-live.is-idle {
  border-color: rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.62);
}

.sp-live.is-idle i { background: rgba(255, 255, 255, 0.55); box-shadow: none; }

.sp-live.is-off {
  border-color: rgba(255, 149, 0, 0.28);
  background: rgba(255, 149, 0, 0.12);
  color: #ffc06a;
}

.sp-live.is-off i { background: #ff9f0a; box-shadow: 0 0 6px rgba(255, 159, 10, 0.8); }

.sp-hero-body { position: relative; margin-top: 13px; }

.sp-title {
  overflow: hidden;
  font-size: 17px;
  font-weight: 720;
  letter-spacing: -0.02em;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sp-desc {
  margin-top: 3px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 9.5px;
  line-height: 1.4;
}

.sp-detect {
  position: relative;
  display: flex;
  width: 100%;
  min-height: 34px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: auto;
  padding: 7px 10px;
  border: 0;
  border-radius: 10px;
  background: linear-gradient(180deg, #ffffff 0%, #eef6e1 100%);
  color: #1d3b1f;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18), inset 0 -0.5px 0 rgba(0, 0, 0, 0.08);
  transition: transform 140ms var(--ease-apple), opacity 120ms linear;
}

.sp-detect svg { width: 13px; height: 13px; flex: none; }
.sp-detect:active:not(:disabled) { transform: scale(0.975); opacity: 0.92; }
.sp-detect:disabled { cursor: wait; opacity: 0.82; }

.sp-detect.is-soft {
  background: rgba(255, 255, 255, 0.09);
  color: rgba(255, 255, 255, 0.78);
  box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.16);
  font-weight: 600;
}
.sp-detect.is-soft:active:not(:disabled) { background: rgba(255, 255, 255, 0.15); }
.sp-spinner { animation: sp-spin 0.9s linear infinite; }

/* ---- 扫描中 ---- */
.sp-scan {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 12px;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
}

.sp-scan-orb {
  display: grid;
  width: 32px;
  height: 32px;
  flex: none;
  place-items: center;
  border-radius: 10px;
  background: rgba(149, 191, 71, 0.14);
  color: #5e8e3e;
}

.sp-scan-orb svg { width: 19px; height: 19px; }
.sp-scan-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 1px; }
.sp-scan-copy strong { font-size: 11.5px; font-weight: 600; }
.sp-scan-copy span { color: var(--ios-label3); font-size: 9px; line-height: 1.4; }

.sp-scan-dots { display: flex; flex: none; gap: 3px; }
.sp-scan-dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #95bf47;
  animation: sp-dot 1.1s ease-in-out infinite;
}
.sp-scan-dots i:nth-child(2) { animation-delay: 0.15s; }
.sp-scan-dots i:nth-child(3) { animation-delay: 0.3s; }

/* ---- 店铺信息 ---- */
.sp-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 3px;
}

.sp-section-title {
  color: var(--ios-label2);
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.sp-checked { color: var(--ios-label3); font-size: 8.5px; }

.sp-card {
  overflow: hidden;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 10px rgba(0, 0, 0, 0.045);
}

.sp-row {
  position: relative;
  display: flex;
  min-height: 44px;
  align-items: center;
  gap: 8px;
  padding: 8px 11px;
}

.sp-row + .sp-row::before {
  content: "";
  position: absolute;
  top: 0;
  right: 11px;
  left: 47px;
  height: 0.5px;
  background: var(--ios-separator);
}

.sp-row-icon {
  display: grid;
  width: 28px;
  height: 28px;
  flex: none;
  place-items: center;
  border-radius: 8px;
}

.sp-row-icon svg { width: 15px; height: 15px; }
.sp-row-icon.is-green { background: rgba(149, 191, 71, 0.16); color: #5e8e3e; }
.sp-row-icon.is-theme {
  background: linear-gradient(160deg, #a9d35c 0%, #6f9c3f 100%);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
}
.sp-row-icon.is-muted { background: var(--ios-fill); color: var(--ios-label2); }

.sp-row-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 1px; }
.sp-row-label { color: var(--ios-label3); font-size: 8.5px; font-weight: 500; }
.sp-row-value {
  overflow: hidden;
  color: var(--ios-label);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sp-mono { font-family: var(--font-apple-mono); font-size: 10px; font-weight: 500; }

.sp-copy {
  display: grid;
  width: 26px;
  height: 26px;
  flex: none;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: rgba(149, 191, 71, 0.13);
  color: #4f7a32;
  cursor: pointer;
  transition: opacity 120ms linear, transform 120ms var(--ease-apple);
}
.sp-copy svg { width: 13px; height: 13px; }
.sp-copy:active { transform: scale(0.94); opacity: 0.7; }

.sp-id {
  flex: none;
  padding: 3px 5px;
  border-radius: 5px;
  background: var(--ios-fill);
  color: var(--ios-label3);
  font-family: var(--font-apple-mono);
  font-size: 8px;
  font-weight: 600;
}

.sp-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--ios-label3);
  font-size: 8.5px;
}
.sp-note svg { width: 10px; height: 10px; flex: none; }

/* ---- 未识别 ---- */
.sp-miss {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
}

.sp-miss-head { display: flex; align-items: flex-start; gap: 9px; }
.sp-miss-icon {
  display: grid;
  width: 30px;
  height: 30px;
  flex: none;
  place-items: center;
  border-radius: 9px;
  background: rgba(255, 149, 0, 0.12);
  color: #b26a00;
}
.sp-miss-icon svg { width: 17px; height: 17px; }
.sp-miss-copy { display: flex; min-width: 0; flex-direction: column; gap: 2px; }
.sp-miss-copy strong { font-size: 11.5px; font-weight: 650; line-height: 1.3; }
.sp-miss-copy span { color: var(--ios-label3); font-size: 9px; line-height: 1.45; word-break: break-word; }

.sp-miss-tip {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 8px 9px;
  border-radius: 9px;
  background: var(--ios-fill);
}
.sp-tip-dot {
  width: 5px;
  height: 5px;
  flex: none;
  margin-top: 4px;
  border-radius: 50%;
  background: #ff9500;
}
.sp-miss-tip p { color: var(--ios-label2); font-size: 9px; line-height: 1.5; }

/* ---- 待检测功能列表 ---- */
.sp-feature-card {
  overflow: hidden;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 10px rgba(0, 0, 0, 0.04);
}

.sp-feature {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 11px;
}
.sp-feature + .sp-feature::before {
  content: "";
  position: absolute;
  top: 0;
  right: 11px;
  left: 44px;
  height: 0.5px;
  background: var(--ios-separator);
}
.sp-feature-icon {
  display: grid;
  width: 26px;
  height: 26px;
  flex: none;
  place-items: center;
  border-radius: 7px;
}
.sp-feature-icon svg { width: 14px; height: 14px; }
.sp-feature-icon.is-green { background: rgba(149, 191, 71, 0.16); color: #5e8e3e; }
.sp-feature-icon.is-lime { background: rgba(52, 199, 89, 0.12); color: #2f9e4f; }
.sp-feature-icon.is-gray { background: var(--ios-fill); color: var(--ios-label2); }
.sp-feature-copy { display: flex; min-width: 0; flex-direction: column; gap: 1px; }
.sp-feature-copy strong { font-size: 10.5px; font-weight: 600; }
.sp-feature-copy span { color: var(--ios-label3); font-size: 8.5px; }

@keyframes sp-breathe {
  0%, 100% { opacity: 0.7; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.06); }
}

@keyframes sp-spin { to { transform: rotate(360deg); } }

@keyframes sp-dot {
  0%, 100% { opacity: 0.25; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-2px); }
}

@media (prefers-reduced-motion: reduce) {
  .sp-hero-glow,
  .sp-spinner,
  .sp-scan-dots i { animation: none; }
}
</style>
