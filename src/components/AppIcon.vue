<template>
  <span
    class="app-icon"
    :class="[color, 'app-' + id]"
    :style="{ width: size + 'px', height: size + 'px', borderRadius: radius }"
    aria-hidden="true"
  >
    <!-- WordPress：圆环 + W -->
    <svg v-if="id === 'wordpress'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9.2"></circle>
      <path d="M6.4 8.2h3.1l2.5 7 2.5-7h3.1"></path>
      <path d="M8.6 8.2l3.4 9.6 3.4-9.6"></path>
    </svg>

    <!-- Shopify：购物袋 -->
    <svg v-else-if="id === 'shopify'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 8h14l-1.1 11.7a1.3 1.3 0 01-1.3 1.2H7.4a1.3 1.3 0 01-1.3-1.2L5 8z"></path>
      <path d="M9 8.6V6.8a3 3 0 016 0v1.8"></path>
      <path d="M9.6 13.2c.3.6 1.2 1 2.4 1 1.5 0 2.4-.5 2.4-1.5 0-.9-.8-1.2-2-1.5-1-.2-1.4-.5-1.4-1 0-.7.7-1.1 1.8-1.1"></path>
    </svg>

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

    <!-- 音乐：音符 -->
    <svg v-else-if="id === 'music'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.2 17.2V6.4l9-1.8v10.6"></path>
      <circle cx="6.7" cy="17.4" r="2.6" fill="currentColor" stroke="none"></circle>
      <circle cx="15.7" cy="15.4" r="2.6" fill="currentColor" stroke="none"></circle>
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
      <span class="icon-week">周一</span>
      <span class="cal-day">30</span>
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
defineProps({
  id: { type: String, required: true },
  color: { type: String, default: "is-blue" },
  size: { type: Number, default: 45 },
  radius: { type: String, default: "22%" },
  path: { type: String, default: "" },
});
</script>

