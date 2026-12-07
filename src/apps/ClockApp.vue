<template>
  <div class="hs-clock-panel">
    <div class="hs-clock-dial">
      <span class="dial-ticks" aria-hidden="true"></span>
      <span
        class="dial-hand is-hour"
        :style="{ transform: `translateX(-50%) rotate(${handAngles.hour}deg)` }"
      ></span>
      <span
        class="dial-hand is-minute"
        :style="{ transform: `translateX(-50%) rotate(${handAngles.minute}deg)` }"
      ></span>
      <span class="dial-center"></span>
    </div>

    <div class="hs-clock-caption">
      <strong>{{ clock }}</strong>
      <span>上海 · {{ fullDate }}</span>
    </div>

    <p class="ios-group-label">世界时钟</p>
    <div class="ios-group">
      <div v-for="c in worldClocks" :key="c.city" class="ios-row">
        <span class="row-copy">
          <span class="row-title">{{ c.city }}</span>
          <span class="row-sub">{{ c.diff }}</span>
        </span>
        <span class="clock-time">{{ worldTime(c.offset) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useClock } from "@/composables/useClock.js";

const { clock, fullDate, handAngles } = useClock();

const worldClocks = [
  { city: "北京", offset: 0, diff: "本地时间" },
  { city: "纽约", offset: -13, diff: "比北京晚 13 小时" },
  { city: "伦敦", offset: -8, diff: "比北京晚 8 小时" },
  { city: "东京", offset: 1, diff: "比北京早 1 小时" },
  { city: "悉尼", offset: 2, diff: "比北京早 2 小时" },
];

function worldTime(offsetHours) {
  const now = new Date();
  const t = new Date(now.getTime() + offsetHours * 3600 * 1000);
  return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
}
</script>
