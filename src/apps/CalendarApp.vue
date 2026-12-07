<template>
  <div class="calendar-app">
    <div class="ios-group">
      <div class="ios-row">
        <span class="row-copy">
          <span class="row-title">启用新标签页</span>
          <span class="row-sub">打开新标签页时显示任务清单</span>
        </span>
        <SwitchCom :status="state.newTabTodo" @switchChange="toggleNewTabTodo" />
      </div>
    </div>

    <div class="hs-cal-wrap">
      <div class="pcal">
        <!-- 月份导航 -->
    <div class="pcal-head">
      <button type="button" class="pcal-nav" aria-label="上个月" @click="shift(-1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"></path></svg>
      </button>
      <button type="button" class="pcal-month" @click="backToToday">
        {{ monthTitle }}
      </button>
      <button type="button" class="pcal-nav" aria-label="下个月" @click="shift(1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"></path></svg>
      </button>
    </div>

    <!-- 周表头 -->
    <div class="pcal-week">
      <span v-for="d in ['日','一','二','三','四','五','六']" :key="d">{{ d }}</span>
    </div>

    <!-- 日期格 -->
    <div class="pcal-grid">
      <button
        v-for="(cell, i) in cells"
        :key="'cal-' + i"
        type="button"
        class="pcal-cell"
        :class="{
          'is-dim': !cell.inMonth,
          'is-today': cell.isToday,
          'is-selected': cell.key === selectedKey,
        }"
        @click="select(cell)"
      >
        <span class="pcal-day">{{ cell.day }}</span>
        <span v-if="cell.events" class="pt-dots" aria-hidden="true">
          <span v-for="n in Math.min(cell.events, 3)" :key="'d' + n"></span>
        </span>
      </button>
    </div>

    <!-- 选中日期详情 -->
    <div v-if="selected" class="pcal-detail">
      <p class="pcal-detail-date">{{ selected.dateLabel }}</p>
      <div v-if="selected.events" class="pcal-events">
        <div v-for="(ev, i) in selected.events" :key="'ev' + i" class="pcal-event">
          <span class="pcal-event-dot" :style="{ background: ev.color }"></span>
          <span class="pcal-event-time">{{ ev.time }}</span>
          <span class="pcal-event-title">{{ ev.title }}</span>
        </div>
      </div>
      <p v-else class="pcal-none">这一天没有安排</p>
      </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import SwitchCom from "@/components/SwitchCom.vue";
import { useExtensionState } from "@/composables/useExtensionState.js";

const { state, ensureLoaded, toggleNewTabTodo } = useExtensionState();

onMounted(() => {
  ensureLoaded();
});

const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
const today = new Date();
const viewYear = ref(today.getFullYear());
const viewMonth = ref(today.getMonth()); // 0-11
const selectedKey = ref(`${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`);

// 示例日程：今天为锚点生成少量事件，让日历看起来像真实使用中
const EVENTS = [
  { monthOffset: 0, day: 1, time: "09:00", title: "流程评审", color: "#ff2d55" },
  { monthOffset: 0, day: 1, time: "14:30", title: "与设计师对稿", color: "#0a84ff" },
  { monthOffset: 0, day: 4, time: "10:00", title: "团队同步", color: "#30d158" },
  { monthOffset: 0, day: 7, time: "15:00", title: "游泳与桑拿", color: "#64d2ff" },
  { monthOffset: 0, day: 12, time: "19:30", title: "户外晚餐", color: "#ff9f0a" },
  { monthOffset: -1, day: 18, time: "11:00", title: "深度工作", color: "#bf5af2" },
  { monthOffset: -1, day: 22, time: "16:00", title: "供应商会议", color: "#ff2d55" },
];

function monthKey(year, month) {
  return `${year}-${month}`;
}
function buildEventsMap(year, month) {
  const map = {};
  for (const ev of EVENTS) {
    const d = new Date(year, month + ev.monthOffset, ev.day);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!map[key]) map[key] = [];
    map[key].push(ev);
  }
  return map;
}

const cells = computed(() => {
  const first = new Date(viewYear.value, viewMonth.value, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const daysPrev = new Date(viewYear.value, viewMonth.value, 0).getDate();
  const events = buildEventsMap(viewYear.value, viewMonth.value);
  const out = [];
  for (let i = 0; i < startPad; i++) {
    const d = daysPrev - startPad + 1 + i;
    const key = monthKey(
      viewMonth.value === 0 ? viewYear.value - 1 : viewYear.value,
      viewMonth.value === 0 ? 11 : viewMonth.value - 1
    );
    out.push({ day: d, inMonth: false, key: `${key}-${d}`, isToday: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const key = monthKey(viewYear.value, viewMonth.value);
    const isToday = key === monthKey(today.getFullYear(), today.getMonth()) && d === today.getDate();
    const evs = events[`${key}-${d}`];
    out.push({ day: d, inMonth: true, key: `${key}-${d}`, isToday, events: evs?.length || 0 });
  }
  const total = out.length;
  const rem = (7 - (total % 7)) % 7;
  for (let i = 1; i <= rem; i++) {
    const nextKey = monthKey(
      viewMonth.value === 11 ? viewYear.value + 1 : viewYear.value,
      viewMonth.value === 11 ? 0 : viewMonth.value + 1
    );
    out.push({ day: i, inMonth: false, key: `${nextKey}-${i}`, isToday: false });
  }
  return out;
});

const monthTitle = computed(() => `${viewYear.value}年${viewMonth.value + 1}月`);

const selected = computed(() => {
  const [y, m, d] = selectedKey.value.split("-").map(Number);
  const events = buildEventsMap(viewYear.value, viewMonth.value)[selectedKey.value];
  const date = new Date(y, m, d);
  return {
    key: selectedKey.value,
    dateLabel: `${m + 1}月${d}日 ${WEEK[date.getDay()]}`,
    events: events,
  };
});

function shift(delta) {
  let y = viewYear.value;
  let m = viewMonth.value + delta;
  if (m < 0) { m = 11; y--; }
  if (m > 11) { m = 0; y++; }
  viewYear.value = y;
  viewMonth.value = m;
}
function backToToday() {
  viewYear.value = today.getFullYear();
  viewMonth.value = today.getMonth();
  selectedKey.value = monthKey(today.getFullYear(), today.getMonth()) + `-${today.getDate()}`;
}
function select(cell) {
  selectedKey.value = cell.key;
}
</script>

<style scoped>
.calendar-app { display: flex; flex-direction: column; gap: 12px; }
.pcal { display: flex; flex-direction: column; gap: 4px; }

.pcal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 2px 8px;
}
.pcal-nav {
  display: flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: var(--ios-fill);
  color: var(--ios-blue);
  cursor: pointer;
  transition: transform 120ms var(--ease-apple), opacity 120ms linear;
}
.pcal-nav svg { width: 15px; height: 15px; }
.pcal-nav:active { transform: scale(.85); opacity: .6; }
.pcal-month {
  border: 0;
  background: transparent;
  color: var(--ios-label);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -.01em;
  cursor: pointer;
  padding: 4px 8px;
}

.pcal-week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  padding-bottom: 5px;
  box-shadow: inset 0 -.5px 0 var(--ios-separator);
}
.pcal-week span {
  text-align: center;
  font-size: 10px;
  font-weight: 500;
  color: var(--ios-label3);
}
.pcal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px 0;
  padding-top: 4px;
}
.pcal-cell {
  position: relative;
  display: flex;
  height: 32px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  transition: background-color 100ms linear, transform 100ms var(--ease-apple);
}
.pcal-cell:active { transform: scale(.86); background: var(--ios-fill); }
.pcal-day {
  font-size: 12.5px;
  color: var(--ios-label);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}
.pcal-cell.is-dim .pcal-day { color: var(--ios-label3); opacity: .45; }
.pcal-cell.is-selected { background: var(--ios-blue); }
.pcal-cell.is-selected .pcal-day { color: #fff; font-weight: 600; }
.pcal-cell.is-today .pcal-day {
  color: var(--ios-red);
  font-weight: 700;
}
.pcal-cell.is-today.is-selected .pcal-day { color: #fff; }

.pt-dots {
  position: absolute;
  bottom: 3.5px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 2.5px;
}
.pt-dots span {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--ios-pink, #ff2d55);
}
.pcal-cell.is-selected .pt-dots span { background: rgba(255,255,255,.9); }

/* 选中日期详情 */
.pcal-detail {
  margin-top: 8px;
  padding: 10px 11px;
  border-radius: 11px;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 .5px rgba(60,60,67,.06), 0 1px 3px rgba(0,0,0,.04);
}
.pcal-detail-date {
  font-size: 11px;
  font-weight: 600;
  color: var(--ios-red);
}
.pcal-events { display: flex; flex-direction: column; gap: 5px; margin-top: 7px; }
.pcal-event {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11.5px;
}
.pcal-event-dot { width: 7px; height: 7px; flex: none; border-radius: 3px; }
.pcal-event-time {
  flex: none;
  color: var(--ios-label3);
  font-variant-numeric: tabular-nums;
  font-size: 10px;
}
.pcal-event-title {
  color: var(--ios-label);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pcal-none { margin-top: 7px; font-size: 11px; color: var(--ios-label3); }
</style>