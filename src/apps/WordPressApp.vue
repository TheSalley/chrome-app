<template>
  <div class="wp-app">
    <!-- 品牌 Hero -->
    <section class="wp-hero" :class="{ 'is-busy': loading, 'is-done': data }">
      <span class="wp-glow" aria-hidden="true"></span>

      <div class="wp-hero-top">
        <span class="wp-brand-mark" aria-hidden="true"><WordPressLogo /></span>
        <span class="wp-brand-copy">
          <span class="wp-brand-name">WordPress</span>
          <span class="wp-brand-sub">Site Inspector</span>
        </span>
        <span class="wp-live" :class="{ 'is-live': data && !loading, 'is-busy': loading }">
          <i></i>{{ heroStatus }}
        </span>
      </div>

      <div class="wp-hero-body">
        <h2 class="wp-title">{{ heroTitle }}</h2>
        <p class="wp-desc">{{ heroDesc }}</p>
      </div>

      <button type="button" class="wp-detect" :disabled="loading" @click="check">
        <svg v-if="loading" class="wp-spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="42 15"></circle>
        </svg>
        <svg v-else-if="data" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20 11a8 8 0 10-2.3 5.7"></path>
          <path d="M20 4v7h-7"></path>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5"></circle>
          <path d="M16 16l4 4"></path>
        </svg>
        {{ loading ? "正在扫描页面…" : data ? "重新扫描页面" : "检测当前页面" }}
      </button>
    </section>

    <!-- 页面检查 -->
    <section class="wp-section">
      <div class="wp-section-head">
        <span class="wp-section-title">页面检查</span>
        <span v-if="checkedAt" class="wp-checked">{{ checkedAt }} 扫描</span>
      </div>

      <div v-if="loading" class="wp-scan-card" aria-busy="true">
        <span class="wp-scan-orb" aria-hidden="true">
          <svg class="wp-spinner" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="42 15"></circle>
          </svg>
        </span>
        <span class="wp-scan-copy">
          <strong>正在扫描页面结构</strong>
          <span>检查索引、隐藏板块与标题结构…</span>
        </span>
        <span class="wp-scan-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>

      <div v-else-if="data" class="wp-stats">
        <div class="wp-stat" :class="noIndexOn ? 'is-danger' : 'is-ok'">
          <span class="wp-stat-label">No-Index</span>
          <strong>{{ noIndexOn ? "已开启" : "未开启" }}</strong>
          <i class="wp-stat-dot" aria-hidden="true"></i>
        </div>
        <div class="wp-stat" :class="hiddenIds.length ? 'is-warn' : 'is-ok'">
          <span class="wp-stat-label">隐藏板块</span>
          <strong>{{ hiddenIds.length }}</strong>
          <i class="wp-stat-dot" aria-hidden="true"></i>
        </div>
        <div class="wp-stat" :class="h1Info.count > 1 ? 'is-warn' : h1Info.count === 1 ? 'is-ok' : 'is-neutral'">
          <span class="wp-stat-label">H1 标签</span>
          <strong>{{ h1Info.count }}</strong>
          <i class="wp-stat-dot" aria-hidden="true"></i>
        </div>
      </div>

      <div v-if="error" class="error-banner" role="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="9"></circle>
          <path d="M12 8v4M12 16h.01"></path>
        </svg>
        <span>{{ error }}</span>
      </div>

      <template v-if="!loading && data">
        <article class="wp-result">
          <div class="wp-result-head">
            <span class="wp-result-icon" :class="noIndexOn ? 'is-danger' : 'is-ok'" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="10" width="16" height="10" rx="2"></rect>
                <path d="M8 10V7a4 4 0 018 0v3"></path>
              </svg>
            </span>
            <span class="wp-result-title">No-Index 设置</span>
            <span class="status-chip" :class="noIndexOn ? 'is-danger' : 'is-success'">
              {{ noIndexOn ? "已开启" : "未开启" }}
            </span>
          </div>
          <div class="wp-code">
            <span>robots meta</span>
            <code :title="noIndexMeta">{{ noIndexMeta }}</code>
          </div>
        </article>

        <article class="wp-result">
          <div class="wp-result-head">
            <span class="wp-result-icon" :class="hiddenIds.length ? 'is-warn' : 'is-ok'" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2.2 12S5.7 5.8 12 5.8 21.8 12 21.8 12 18.3 18.2 12 18.2 2.2 12 2.2 12z"></path>
                <circle cx="12" cy="12" r="2.8"></circle>
                <path d="M3 3l18 18"></path>
              </svg>
            </span>
            <span class="wp-result-title">隐藏板块</span>
            <span class="status-chip" :class="hiddenIds.length ? 'is-warning' : 'is-success'">{{ hiddenIds.length }} 个</span>
            <button v-if="hiddenIds.length && !marked" type="button" class="wp-text-btn" @click="markHidden">标注</button>
            <button v-else-if="marked" type="button" class="wp-text-btn" @click="clearMarks">清除</button>
          </div>
          <p v-if="marked" class="wp-inline-note">已在页面标出隐藏元素（黑色蒙层）</p>
          <div v-if="hiddenIds.length" class="wp-chip-row">
            <span v-for="(item, idx) in hiddenIds" :key="idx" class="wp-chip" :title="'隐藏元素: ' + item">{{ item }}</span>
          </div>
          <p v-else class="wp-clean">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 6L9 17l-5-5"></path>
            </svg>
            未发现隐藏板块
          </p>
        </article>
      </template>

      <article class="wp-result">
        <div class="wp-result-head">
          <span class="wp-result-icon is-blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 6v12M5 6h6M5 18h6M15 6v12M15 9h4M15 12h4M15 15h4"></path>
            </svg>
          </span>
          <span class="wp-result-title">H1 标签</span>
          <span class="status-chip" :class="h1Info.count > 1 ? 'is-warning' : h1Info.count === 1 ? 'is-success' : 'is-neutral'">
            {{ h1Info.count }} 个
          </span>
          <button v-if="h1Info.count > 0 && !h1Marked" type="button" class="wp-text-btn" @click="markH1">标注</button>
          <button v-else-if="h1Marked" type="button" class="wp-text-btn" @click="clearH1">清除</button>
        </div>

        <p v-if="h1Marked" class="wp-inline-note">已在页面中标出 H1 位置</p>

        <div v-if="h1Loading" class="wp-h1-loading">
          <svg class="wp-spinner" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="42 15"></circle>
          </svg>
          正在检查 H1…
        </div>
        <p v-else-if="!h1Info.count" class="wp-clean">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"></circle>
            <path d="M9 9h.01M15 9h.01M9 15h6"></path>
          </svg>
          未检测到 H1 标签
        </p>
        <div v-else class="wp-h1-list">
          <div v-for="item in h1Info.items" :key="item.index" class="wp-h1-item">
            <div class="wp-h1-head">
              <span class="wp-h1-index">H1 #{{ item.index }}</span>
              <span class="wp-h1-desc">{{ item.desc }}</span>
            </div>
            <p :title="item.text">{{ item.text || "(无文本)" }}</p>
          </div>
        </div>
      </article>

      <button v-if="marked || h1Marked" type="button" class="wp-clear-all" @click="clearMarks">
        清除页面标记
      </button>
    </section>

    <!-- 表单填充 -->
    <section class="wp-section">
      <div class="wp-section-head">
        <span class="wp-section-title">表单填充</span>
        <span class="wp-section-note">Elementor</span>
      </div>

      <div class="wp-card">
        <div class="wp-toggle-row">
          <span class="wp-row-icon is-blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 6h16M4 12h10M4 18h7"></path>
              <path d="M17 15l2 2 3-4"></path>
            </svg>
          </span>
          <span class="wp-row-copy">
            <strong>自动填充</strong>
            <small>只填当前可见的空白字段</small>
          </span>
          <SwitchCom :status="state.switchStatus" @switchChange="updateSwitchStatus" />
        </div>

        <div class="wp-fields">
          <label class="wp-field">
            <span>文本</span>
            <input v-model="formData.text" class="wp-input" placeholder="test" @input="scheduleSaveFormData" @change="saveFormData" />
          </label>
          <label class="wp-field">
            <span>手机号</span>
            <input v-model="formData.tel" class="wp-input" type="tel" inputmode="numeric" autocomplete="tel" placeholder="13800138000" @input="scheduleSaveFormData" @change="saveFormData" />
          </label>
          <label class="wp-field">
            <span>邮箱</span>
            <input v-model="formData.email" class="wp-input" type="email" inputmode="email" autocomplete="email" placeholder="test@example.com" @input="scheduleSaveFormData" @change="saveFormData" />
          </label>
          <label class="wp-field">
            <span>留言</span>
            <textarea v-model="formData.textarea" class="wp-input" rows="2" placeholder="This is test message" @input="scheduleSaveFormData" @change="saveFormData"></textarea>
          </label>
        </div>
      </div>

      <p class="wp-footnote">留空的内容类型会自动跳过</p>

      <div v-if="saveError" class="error-banner" role="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="9"></circle>
          <path d="M12 8v4M12 16h.01"></path>
        </svg>
        <span>{{ saveError }}</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import SwitchCom from "@/components/SwitchCom.vue";
import WordPressLogo from "@/components/WordPressLogo.vue";
import { useExtensionState } from "@/composables/useExtensionState.js";

const {
  state,
  formData,
  saveError,
  ensureLoaded,
  saveFormData,
  scheduleSaveFormData,
  updateSwitchStatus,
} = useExtensionState();

const data = ref(null);
const loading = ref(false);
const error = ref("");

const hiddenIds = computed(() => data.value?.hiddenSections || []);
const checkedAt = ref("");
const marked = ref(false);
const h1Info = ref({ count: 0, items: [] });
const h1Marked = ref(false);
const h1Loading = ref(false);

const noIndexOn = computed(() => !!data.value?.noIndex?.noindex);
const noIndexMeta = computed(() => {
  const info = data.value?.noIndex;
  return info?.hasMeta ? info.metaContent : "未检测到 robots meta 标签";
});

const heroStatus = computed(() => {
  if (loading.value) return "扫描中";
  return data.value ? "已扫描" : "待检测";
});

const heroTitle = computed(() => {
  if (loading.value) return "正在扫描页面";
  return data.value ? "页面体检完成" : "WordPress 页面体检";
});

const heroDesc = computed(() => {
  if (loading.value) return "检查索引、隐藏板块与标题结构…";
  if (data.value) {
    return `No-Index ${noIndexOn.value ? "已开启" : "未开启"} · 隐藏板块 ${hiddenIds.value.length} · H1 ${h1Info.value.count}`;
  }
  return "表单填充 · 索引状态 · 隐藏板块 · H1";
});

async function check() {
  loading.value = true;
  error.value = "";
  data.value = null;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    loading.value = false;
    error.value = "无法获取当前标签页";
    return;
  }
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "checkWp", mark: false });
    if (result?.ok) {
      data.value = result;
      checkedAt.value = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
      marked.value = result.hiddenMarked === true;
      h1Info.value = result.h1 || { count: 0, items: [] };
      h1Marked.value = result.h1Marked === true;
    } else {
      error.value = "页面未响应，请刷新页面后重试";
    }
  } catch (e) {
    error.value = "无法连接到页面，请刷新页面后重试";
  }
  loading.value = false;
}

async function checkH1() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  h1Loading.value = true;
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "checkH1" });
    if (result?.ok) {
      h1Info.value = result.h1 || { count: 0, items: [] };
      h1Marked.value = result.h1Marked === true;
    }
  } catch (e) {
    // 页面未响应：保持原状态
  }
  h1Loading.value = false;
}

async function syncMarkStatus() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "getMarkStatus" });
    if (result?.ok) {
      marked.value = result.hiddenMarked === true;
      h1Marked.value = result.h1Marked === true;
    }
  } catch (e) {
    // 页面未响应：保持默认状态
  }
}

async function markHidden() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  error.value = "";
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "markHiddenSections" });
    if (result?.ok) {
      marked.value = result.hiddenMarked === true;
      if (!result.marked) error.value = "未发现可标注的隐藏板块";
    } else {
      error.value = "标注失败，请刷新页面后重试";
    }
  } catch (e) {
    error.value = "无法连接到页面，请刷新页面后重试";
  }
}

async function markH1() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  error.value = "";
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "markH1" });
    if (result?.ok) {
      h1Marked.value = result.h1Marked === true;
      if (result.h1) h1Info.value = result.h1;
      if (!result.h1Marked) error.value = "未检测到 H1 标签";
    } else {
      error.value = "标注 H1 失败，请刷新页面后重试";
    }
  } catch (e) {
    error.value = "无法连接到页面，请刷新页面后重试";
  }
}

async function clearH1() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { action: "clearH1Marks" });
    if (result?.ok) {
      h1Marked.value = false;
    }
  } catch (e) {
    // 忽略
  }
}

async function clearMarks() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  try {
    const [hideResult, h1Result] = await Promise.all([
      chrome.tabs.sendMessage(tab.id, { action: "clearHiddenMarks" }),
      chrome.tabs.sendMessage(tab.id, { action: "clearH1Marks" }),
    ]);
    if (hideResult?.ok) {
      marked.value = false;
    }
    if (h1Result?.ok) {
      h1Marked.value = false;
    }
  } catch (e) {
    // 忽略：页面可能已刷新
  }
}

onMounted(() => {
  ensureLoaded();
  syncMarkStatus();
  checkH1();
});
</script>

<style scoped>
.wp-app {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--ios-label);
}

/* ---- 品牌 Hero ---- */
.wp-hero {
  position: relative;
  display: flex;
  min-height: 156px;
  flex-direction: column;
  overflow: hidden;
  padding: 13px 14px 14px;
  border-radius: 18px;
  background:
    radial-gradient(120% 90% at 88% -10%, rgba(88, 185, 220, 0.4) 0%, rgba(88, 185, 220, 0) 58%),
    linear-gradient(145deg, #104b68 0%, #0a344a 52%, #06202e 100%);
  box-shadow:
    0 12px 24px rgba(8, 42, 60, 0.24),
    inset 0 0 0 0.5px rgba(255, 255, 255, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.12);
  color: #fff;
}

.wp-glow {
  position: absolute;
  top: -76px;
  right: -54px;
  width: 170px;
  height: 170px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(88, 185, 220, 0.5) 0%, rgba(88, 185, 220, 0) 68%);
  pointer-events: none;
  animation: wp-breathe 5s ease-in-out infinite;
}

.wp-hero-top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
}

.wp-brand-mark {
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

.wp-brand-mark :deep(svg) {
  width: 21px;
  height: 21px;
}

.wp-brand-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}

.wp-brand-name {
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.1em;
  line-height: 1.1;
  text-transform: uppercase;
}

.wp-brand-sub {
  font-size: 7.5px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: rgba(255, 255, 255, 0.48);
}

.wp-live {
  display: inline-flex;
  margin-left: auto;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border: 0.5px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.62);
  font-size: 8.5px;
  font-weight: 600;
  white-space: nowrap;
}

.wp-live i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
}

.wp-live.is-live {
  border-color: rgba(88, 185, 220, 0.38);
  background: rgba(88, 185, 220, 0.16);
  color: #a8e2f5;
}

.wp-live.is-live i {
  background: #7fd5f0;
  box-shadow: 0 0 6px rgba(127, 213, 240, 0.9);
}

.wp-live.is-busy {
  border-color: rgba(255, 214, 102, 0.3);
  background: rgba(255, 214, 102, 0.12);
  color: #ffe3a0;
}

.wp-live.is-busy i {
  background: #ffd666;
  box-shadow: 0 0 6px rgba(255, 214, 102, 0.9);
}

.wp-hero-body { position: relative; margin-top: 13px; }

.wp-title {
  overflow: hidden;
  font-size: 17px;
  font-weight: 720;
  letter-spacing: -0.02em;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wp-desc {
  margin-top: 3px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 9.5px;
  line-height: 1.4;
}

.wp-detect {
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
  background: linear-gradient(180deg, #ffffff 0%, #e8f6fb 100%);
  color: #0a364c;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18), inset 0 -0.5px 0 rgba(0, 0, 0, 0.08);
  transition: transform 140ms var(--ease-apple), opacity 120ms linear;
}

.wp-detect svg { width: 13px; height: 13px; flex: none; }
.wp-detect:active:not(:disabled) { transform: scale(0.975); opacity: 0.92; }
.wp-detect:disabled { cursor: wait; opacity: 0.82; }

/* ---- 区块 ---- */
.wp-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wp-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 3px;
}

.wp-section-title {
  color: var(--ios-label2);
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.wp-section-note,
.wp-checked { color: var(--ios-label3); font-size: 8.5px; }

/* ---- 扫描卡 ---- */
.wp-scan-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 12px;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
}

.wp-scan-orb {
  display: grid;
  width: 32px;
  height: 32px;
  flex: none;
  place-items: center;
  border-radius: 10px;
  background: rgba(33, 117, 155, 0.12);
  color: #21759b;
}

.wp-scan-orb svg { width: 18px; height: 18px; }
.wp-scan-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 1px; }
.wp-scan-copy strong { font-size: 11.5px; font-weight: 600; }
.wp-scan-copy span { color: var(--ios-label3); font-size: 9px; line-height: 1.4; }

.wp-scan-dots { display: flex; flex: none; gap: 3px; }
.wp-scan-dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #58b9dc;
  animation: wp-dot 1.1s ease-in-out infinite;
}
.wp-scan-dots i:nth-child(2) { animation-delay: 0.15s; }
.wp-scan-dots i:nth-child(3) { animation-delay: 0.3s; }

/* ---- 概览统计 ---- */
.wp-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.wp-stat {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
  padding: 8px 9px;
  border-radius: 11px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 8px rgba(0, 0, 0, 0.04);
}

.wp-stat-label {
  overflow: hidden;
  color: var(--ios-label3);
  font-size: 8px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wp-stat strong {
  overflow: hidden;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wp-stat-dot {
  position: absolute;
  top: 9px;
  right: 9px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
}

.wp-stat.is-ok strong { color: #2f9e4f; }
.wp-stat.is-ok .wp-stat-dot { background: #34c759; box-shadow: 0 0 5px rgba(52, 199, 89, 0.5); }
.wp-stat.is-warn strong { color: #c27400; }
.wp-stat.is-warn .wp-stat-dot { background: #ff9500; box-shadow: 0 0 5px rgba(255, 149, 0, 0.5); }
.wp-stat.is-danger strong { color: #d92d23; }
.wp-stat.is-danger .wp-stat-dot { background: #ff3b30; box-shadow: 0 0 5px rgba(255, 59, 48, 0.5); }
.wp-stat.is-neutral strong { color: var(--ios-label2); }
.wp-stat.is-neutral .wp-stat-dot { background: var(--ios-label3); }

/* ---- 检查结果卡 ---- */
.wp-result {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 10px 11px;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 10px rgba(0, 0, 0, 0.045);
}

.wp-result-head {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 7px;
}

.wp-result-icon {
  display: grid;
  width: 26px;
  height: 26px;
  flex: none;
  place-items: center;
  border-radius: 7px;
}

.wp-result-icon svg { width: 14px; height: 14px; }
.wp-result-icon.is-blue { background: rgba(33, 117, 155, 0.13); color: #21759b; }
.wp-result-icon.is-ok { background: rgba(52, 199, 89, 0.12); color: #2f9e4f; }
.wp-result-icon.is-warn { background: rgba(255, 149, 0, 0.12); color: #c27400; }
.wp-result-icon.is-danger { background: rgba(255, 59, 48, 0.12); color: #d92d23; }

.wp-result-title {
  flex: 1;
  overflow: hidden;
  font-size: 11.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wp-result-head .status-chip {
  min-height: 18px;
  padding: 1px 6px;
  font-size: 8.5px;
}

.wp-text-btn {
  flex: none;
  padding: 3px 4px;
  border: 0;
  background: transparent;
  color: #21759b;
  font-size: 9px;
  font-weight: 650;
  cursor: pointer;
}
.wp-text-btn:active { opacity: 0.55; }

.wp-code {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 7px;
  margin-top: 8px;
  padding: 7px 9px;
  border-radius: 8px;
  background: var(--ios-inset);
}

.wp-code span { flex: none; color: var(--ios-label3); font-size: 8.5px; }
.wp-code code {
  min-width: 0;
  overflow: hidden;
  color: var(--ios-label2);
  font-family: var(--font-apple-mono);
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wp-inline-note {
  margin-top: 7px;
  padding: 6px 8px;
  border-radius: 7px;
  background: rgba(255, 59, 48, 0.08);
  color: var(--ios-red);
  font-size: 9px;
  line-height: 1.45;
}

.wp-chip-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 8px; }
.wp-chip {
  max-width: 100%;
  overflow: hidden;
  padding: 3px 6px;
  border-radius: 5px;
  background: var(--ios-inset);
  color: var(--ios-label2);
  font-size: 8.5px;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wp-clean {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 7px;
  color: #2f9e4f;
  font-size: 9px;
}
.wp-clean svg { width: 12px; height: 12px; flex: none; }

.wp-h1-loading {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  color: var(--ios-label3);
  font-size: 9px;
}
.wp-h1-loading svg { width: 13px; height: 13px; color: #21759b; }

.wp-h1-list { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
.wp-h1-item {
  padding: 7px 8px;
  border-radius: 8px;
  background: rgba(33, 117, 155, 0.06);
}
.wp-h1-head { display: flex; min-width: 0; align-items: center; gap: 5px; }
.wp-h1-index {
  flex: none;
  padding: 2px 5px;
  border-radius: 4px;
  background: #21759b;
  color: #fff;
  font-size: 8px;
  font-weight: 700;
}
.wp-h1-desc {
  overflow: hidden;
  color: var(--ios-label3);
  font-family: var(--font-apple-mono);
  font-size: 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wp-h1-item p {
  margin-top: 4px;
  color: var(--ios-label2);
  font-size: 9px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.wp-clear-all {
  min-height: 30px;
  border: 0;
  border-radius: 9px;
  background: rgba(255, 59, 48, 0.08);
  color: var(--ios-red);
  font-size: 9.5px;
  font-weight: 600;
  cursor: pointer;
}
.wp-clear-all:active { opacity: 0.65; }

/* ---- 表单填充 ---- */
.wp-card {
  overflow: hidden;
  border-radius: 14px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 0.5px rgba(60, 60, 67, 0.06), 0 2px 10px rgba(0, 0, 0, 0.045);
}

.wp-toggle-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 11px;
}

.wp-row-icon {
  display: grid;
  width: 28px;
  height: 28px;
  flex: none;
  place-items: center;
  border-radius: 8px;
}
.wp-row-icon.is-blue { background: rgba(33, 117, 155, 0.13); color: #21759b; }
.wp-row-icon svg { width: 15px; height: 15px; }

.wp-row-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 1px; }
.wp-row-copy strong { font-size: 11.5px; font-weight: 600; }
.wp-row-copy small { color: var(--ios-label3); font-size: 8.5px; }

.wp-fields { border-top: 0.5px solid var(--ios-separator); }
.wp-field {
  position: relative;
  display: flex;
  min-height: 36px;
  align-items: center;
  gap: 10px;
  padding: 7px 11px;
}
.wp-field + .wp-field { box-shadow: inset 0 0.5px 0 var(--ios-separator); }
.wp-field > span {
  width: 36px;
  flex: none;
  color: var(--ios-label3);
  font-size: 9px;
  font-weight: 500;
}
.wp-input {
  min-width: 0;
  flex: 1;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--ios-label);
  font-family: inherit;
  font-size: 10.5px;
  line-height: 1.4;
  text-align: right;
}
.wp-input::placeholder { color: var(--ios-placeholder); }
.wp-input:focus { color: #21759b; }
textarea.wp-input {
  min-height: 30px;
  resize: none;
}

.wp-footnote {
  padding: 0 4px;
  color: var(--ios-label3);
  font-size: 8.5px;
  line-height: 1.45;
}

.wp-spinner { animation: wp-spin 0.9s linear infinite; }

@keyframes wp-breathe {
  0%, 100% { opacity: 0.7; transform: scale(1); }
  50% { opacity: 1; transform: scale(1.06); }
}

@keyframes wp-spin { to { transform: rotate(360deg); } }

@keyframes wp-dot {
  0%, 100% { opacity: 0.25; transform: translateY(0); }
  50% { opacity: 1; transform: translateY(-2px); }
}

@media (prefers-reduced-motion: reduce) {
  .wp-glow,
  .wp-spinner,
  .wp-scan-dots i { animation: none; }
}
</style>
