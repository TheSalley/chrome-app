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
      <span>本地时间 · {{ fullDate }}</span>
    </div>

    <p class="ios-group-label">世界时钟</p>
    <div class="ios-group">
      <div v-for="c in worldClocks" :key="c.city" class="ios-row">
        <span class="row-copy">
          <span class="row-title">{{ c.city }}</span>
          <span class="row-sub">{{ c.zoneLabel }}</span>
        </span>
        <span class="clock-time">{{ worldTime(c.timeZone) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useClock } from "@/composables/useClock.js";

const { clock, fullDate, handAngles } = useClock();

const worldClocks = [
  { city: "北京", timeZone: "Asia/Shanghai", zoneLabel: "中国" },
  { city: "纽约", timeZone: "America/New_York", zoneLabel: "美国" },
  { city: "伦敦", timeZone: "Europe/London", zoneLabel: "英国" },
  { city: "东京", timeZone: "Asia/Tokyo", zoneLabel: "日本" },
  { city: "悉尼", timeZone: "Australia/Sydney", zoneLabel: "澳大利亚" },
];

function worldTime(timeZone) {
  return new Intl.DateTimeFormat("zh-CN", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
}
</script>
