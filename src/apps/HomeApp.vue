<template>
  <div class="home-overview">
    <p class="ios-group-label">状态</p>
    <div class="ios-group">
      <div class="ios-row">
        <span class="row-icon is-blue" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="10" width="16" height="10" rx="2"></rect>
            <path d="M8 10V7a4 4 0 018 0v3"></path>
          </svg>
        </span>
        <span class="row-copy"><span class="row-title">表单自动填充</span></span>
        <span class="duo-state" :class="state.switchStatus ? 'is-on' : ''">{{ state.switchStatus ? "开" : "关" }}</span>
      </div>
      <div class="ios-row">
        <span class="row-icon is-purple" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 8a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3V8zM7 14l2.5-3 2 2.5 1.5-1.5L17 14"></path>
          </svg>
        </span>
        <span class="row-copy"><span class="row-title">验证码自动填充</span></span>
        <span class="duo-state" :class="state.captchaAutoFill ? 'is-on' : ''">{{ state.captchaAutoFill ? "开" : "关" }}</span>
      </div>
      <div class="ios-row">
        <span class="row-icon is-red" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="6" width="16" height="14" rx="2"></rect>
            <path d="M8 6V4h8v2M9 15h6M9 11h6"></path>
          </svg>
        </span>
        <span class="row-copy"><span class="row-title">新标签页日历</span></span>
        <span class="duo-state" :class="state.newTabTodo ? 'is-on' : ''">{{ state.newTabTodo ? "开" : "关" }}</span>
      </div>
    </div>

    <p class="ios-group-label">快捷操作</p>
    <div class="hs-quick-grid">
      <button
        v-for="q in quickActions"
        :key="q.id"
        type="button"
        class="hs-quick"
        @click="$emit('open-app', q.id)"
      >
        <span class="hs-quick-icon" :class="q.color" aria-hidden="true">
          <WordPressLogo v-if="q.id === 'wordpress'" />
          <ShopifyLogo v-else-if="q.id === 'shopify'" />
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path :d="q.path"></path>
          </svg>
        </span>
        <span class="hs-quick-label">{{ q.quickLabel }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from "vue";
import ShopifyLogo from "@/components/ShopifyLogo.vue";
import WordPressLogo from "@/components/WordPressLogo.vue";
import { useExtensionState } from "@/composables/useExtensionState.js";
import { quickActions } from "@/apps/registry.js";

defineEmits(["open-app"]);

const { state, ensureLoaded } = useExtensionState();

onMounted(() => {
  ensureLoaded();
});
</script>
