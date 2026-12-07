<template>
  <div class="captcha-app">
    <div class="ios-group">
      <div class="ios-row">
        <span class="row-icon is-purple" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3.2l7 2.8v5.6c0 4.3-2.9 7.5-7 9.2-4.1-1.7-7-4.9-7-9.2V6z"></path>
            <path d="M8.8 12.3l2.3 2.4 4.1-4.6"></path>
          </svg>
        </span>
        <span class="row-copy">
          <span class="row-title">自动填充</span>
          <span class="row-sub">加载后自动运行</span>
        </span>
        <SwitchCom :status="state.captchaAutoFill" @switchChange="toggleCaptchaAutoFill" />
      </div>
    </div>

    <button type="button" class="ios-btn-primary" :disabled="captchaLoading" @click="solveCaptcha">
      <svg v-if="captchaLoading" class="spinner" width="15" height="15" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="42 15"></circle>
      </svg>
      {{ captchaLoading ? "识别中…" : "识别并填入" }}
    </button>

    <div v-if="captchaError" class="error-banner" role="alert">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M12 8v4M12 16h.01"></path>
      </svg>
      <span>{{ captchaError }}</span>
    </div>

    <div v-if="captchaCode" class="ios-group" role="status" aria-live="polite" aria-atomic="true">
      <div class="ios-row">
        <span class="row-icon is-green" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 6L9 17l-5-5"></path>
          </svg>
        </span>
        <span class="row-copy">
          <span class="row-title">已填入 {{ captchaCode }}</span>
          <span class="row-sub">{{ captchaSource === "svg" ? "点阵解析" : "OCR" }} · {{ captchaElapsed }} ms</span>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from "vue";
import SwitchCom from "@/components/SwitchCom.vue";
import { useExtensionState } from "@/composables/useExtensionState.js";
import { useCaptchaOcr } from "@/composables/useCaptchaOcr.js";

const {
  recognizing: captchaLoading,
  error: captchaError,
  code: captchaCode,
  elapsed: captchaElapsed,
  source: captchaSource,
  solve: solveCaptcha,
} = useCaptchaOcr();

const { state, ensureLoaded, toggleCaptchaAutoFill } = useExtensionState();

onMounted(() => {
  ensureLoaded();
});
</script>

<style scoped>
.captcha-app {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
