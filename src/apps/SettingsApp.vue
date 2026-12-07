<template>
  <div class="settings-app">
    <p class="ios-group-label">外观</p>
    <div class="ios-group">
      <button type="button" class="ios-row is-tappable" @click="$emit('open-wallpaper')">
        <span class="row-icon is-orange" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3"></rect>
            <circle cx="8.5" cy="9" r="1.5"></circle>
            <path d="M4 17l5-5 3.5 3 2.5-2.5L20 17"></path>
          </svg>
        </span>
        <span class="row-copy">
          <span class="row-title">壁纸</span>
          <span class="row-sub">{{ wallpaperName }}</span>
        </span>
        <span
          class="wallpaper-thumb"
          :class="'wp-' + wallpaper.kind"
          :style="wallpaper.kind === 'custom' ? { backgroundImage: `url(${wallpaper.value})` } : null"
          aria-hidden="true"
        ></span>
        <svg class="row-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>
      </button>
    </div>

    <p class="ios-group-label">通用</p>
    <div class="ios-group">
      <div class="ios-row">
        <span class="row-copy">
          <span class="row-title">新标签页日历</span>
          <span class="row-sub">替换为任务清单</span>
        </span>
        <SwitchCom :status="state.newTabTodo" @switchChange="toggleNewTabTodo" />
      </div>
      <div class="ios-row">
        <span class="row-copy">
          <span class="row-title">验证码填充</span>
          <span class="row-sub">加载后自动识别</span>
        </span>
        <SwitchCom :status="state.captchaAutoFill" @switchChange="toggleCaptchaAutoFill" />
      </div>
    </div>

    <div v-if="saveError" class="error-banner" role="alert">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M12 8v4M12 16h.01"></path>
      </svg>
      <span>{{ saveError }}</span>
    </div>

    <p class="ios-group-label">关于</p>
    <div class="ios-group">
      <div class="ios-row">
        <span class="row-copy">
          <span class="row-title">网站部工具箱</span>
          <span class="row-sub">版本 1.0.0</span>
        </span>
        <span class="row-value">QA</span>
      </div>
    </div>

    <p class="home-footer">网站部 · 内部工具</p>
  </div>
</template>

<script setup>
import { onMounted } from "vue";
import SwitchCom from "@/components/SwitchCom.vue";
import { useExtensionState } from "@/composables/useExtensionState.js";

defineProps({
  wallpaper: { type: Object, required: true },
  wallpaperName: { type: String, default: "" },
});

defineEmits(["open-wallpaper"]);

const { state, saveError, ensureLoaded, toggleNewTabTodo, toggleCaptchaAutoFill } = useExtensionState();

onMounted(() => {
  ensureLoaded();
});
</script>

<style scoped>
.settings-app {
  display: flex;
  flex-direction: column;
}
</style>
