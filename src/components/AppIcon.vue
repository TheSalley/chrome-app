<template>
  <span
    class="app-icon"
    :class="[color, 'app-' + id]"
    :style="{ width: size + 'px', height: size + 'px', borderRadius: radius }"
    aria-hidden="true"
  >
    <!-- WordPress：官方 W 圆标 -->
    <WordPressLogo v-if="id === 'wordpress'" />

    <!-- Shopify：官方购物袋 Logo -->
    <ShopifyLogo v-else-if="id === 'shopify'" />

    <!-- 图片尺寸：相框 + 山 + 太阳 -->
    <svg v-else-if="id === 'images'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3.4" y="4.6" width="17.2" height="14.8" rx="3.2"></rect>
      <circle cx="8.4" cy="9.3" r="1.7" fill="currentColor" stroke="none"></circle>
      <path d="M4.6 16.8l4.3-4.1 3.2 3 2.4-2.2 4.9 4.2"></path>
    </svg>

    <!-- 验证码：盾牌 + 勾 -->
    <svg v-else-if="id === 'captcha'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3.2l7 2.8v5.6c0 4.3-2.9 7.5-7 9.2-4.1-1.7-7-4.9-7-9.2V6z"></path>
      <path d="M8.8 12.3l2.3 2.4 4.1-4.6"></path>
    </svg>

    <!-- 设置：齿轮 -->
    <svg v-else-if="id === 'settings'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3.5"></circle>
      <circle cx="12" cy="12" r="7.2" stroke-width="1.4"></circle>
      <path stroke-width="2.3" d="M12 4.8V3.2M12 19.2v1.6M4.8 12H3.2M19.2 12h1.6M6.9 6.9L5.8 5.8M17.1 17.1l1.1 1.1M17.1 6.9l1.1-1.1M6.9 17.1l-1.1 1.1"></path>
    </svg>

    <!-- 日历：白底 + 红色星期 + 日期 -->
    <span
      v-else-if="id === 'calendar'"
      class="glyph-cal"
      :class="{ 'is-compact': size < 42 }"
      :style="{ fontSize: Math.round(size * (size < 42 ? 0.62 : 0.5)) + 'px' }"
    >
      <span class="icon-week">{{ calendarDate.weekday }}</span>
      <span class="cal-day">{{ calendarDate.day }}</span>
    </span>

    <!-- 时钟：黑底表盘 + 指针 -->
    <span v-else-if="id === 'clock'" class="glyph-clock">
      <span class="clock-ticks" aria-hidden="true"></span>
      <span class="clock-hand is-hour"></span>
      <span class="clock-hand is-minute"></span>
      <span class="clock-center"></span>
    </span>

    <!-- 兜底：使用传入 path -->
    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      <path :d="path"></path>
    </svg>
  </span>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from "vue";
import ShopifyLogo from "@/components/ShopifyLogo.vue";
import WordPressLogo from "@/components/WordPressLogo.vue";

const calendarDate = ref(readCalendarDate());
let calendarTimer = null;
function readCalendarDate() {
  const now = new Date();
  return {
    day: now.getDate(),
    weekday: `周${["日", "一", "二", "三", "四", "五", "六"][now.getDay()]}`,
  };
}
onMounted(() => {
  if (props.id !== "calendar") return;
  const now = new Date();
  const delay = (60 - now.getSeconds()) * 1000 - now.getMilliseconds();
  calendarTimer = window.setTimeout(() => {
    calendarDate.value = readCalendarDate();
    calendarTimer = window.setInterval(() => { calendarDate.value = readCalendarDate(); }, 60000);
  }, delay);
});
onUnmounted(() => {
  if (calendarTimer) {
    clearTimeout(calendarTimer);
    clearInterval(calendarTimer);
  }
});

const props = defineProps({
  id: { type: String, required: true },
  color: { type: String, default: "is-blue" },
  size: { type: Number, default: 45 },
  radius: { type: String, default: "22%" },
  path: { type: String, default: "" },
});
</script>

<style scoped>
/* WordPress 品牌蓝：官方 W 圆标放在专属渐变底上 */
.app-icon.app-wordpress {
  background: linear-gradient(168deg, #58b9dc 0%, #21759b 46%, #104b67 100%);
}

.app-icon.app-wordpress .wordpress-logo {
  width: 62%;
  height: 62%;
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.18));
}

/* Shopify 品牌绿：官方购物袋图标放在专属渐变底上 */
.app-icon.app-shopify {
  background: linear-gradient(168deg, #b6dc77 0%, #95bf47 42%, #5e8e3e 100%);
}

.app-icon.app-shopify .shopify-logo {
  width: 62%;
  height: 62%;
  filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.18));
}
</style>

