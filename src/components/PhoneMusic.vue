<template>
  <div class="pmusic">
    <!-- 大封面 -->
    <div class="pm-cover" :class="'accent-' + track.accent" :style="{ '--acc': track.acc }">
      <div class="pm-cover-art">
        <span class="pm-disc" :class="{ 'is-spinning': isPlaying }"></span>
        <svg class="pm-cover-wave" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <path d="M3 12h1.5M6.5 9v6M10 6v12M13.5 8.5v7M17 4.5v15M20.5 8v8"></path>
        </svg>
      </div>
      <div class="pm-cover-shade" aria-hidden="true"></div>
      <span class="pm-badge">播放中</span>
    </div>

    <!-- 曲目信息 -->
    <div class="pm-info">
      <h3 class="pm-title">{{ track.title }}</h3>
      <p class="pm-artist">{{ track.artist }}</p>
      <p class="pm-meta">{{ track.meta }}</p>
    </div>

    <!-- 进度条 -->
    <div class="pm-progress" ref="progressEl" @pointerdown="onSeek">
      <div class="pm-progress-track"><span class="pm-progress-fill" :style="{ width: progress + '%' }"></span></div>
      <div class="pm-times">
        <span>{{ fmt(curTime) }}</span>
        <span>{{ fmt(track.duration) }}</span>
      </div>
    </div>

    <!-- 控制 -->
    <div class="pm-controls">
      <button type="button" class="pm-ctl" aria-label="上一首" @click="prev">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h2v14H7zM20 5v14L9.5 12z"></path></svg>
      </button>
      <button type="button" class="pm-play" :aria-label="isPlaying ? '暂停' : '播放'" @click="toggle">
        <svg v-if="isPlaying" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4h3.6v16H7zM13.4 4H17v16h-3.6z"></path></svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"></path></svg>
      </button>
      <button type="button" class="pm-ctl" aria-label="下一首" @click="next">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15 5h2v14h-2zM4 5l10.5 7L4 19z"></path></svg>
      </button>
    </div>

    <!-- 列表 -->
    <p class="pm-list-label">播放列表</p>
    <div class="pm-list">
      <button
        v-for="(t, i) in tracks"
        :key="'music-' + i"
        type="button"
        class="pm-row"
        :class="{ 'is-active': i === currentIndex }"
        @click="select(i)"
      >
        <span class="pm-row-art" :class="'accent-' + t.accent">
          <svg v-if="i === currentIndex && isPlaying" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h3v18H5zM11 3h3v18h-3zM17 3h2v18h-2z"></path></svg>
          <svg v-else viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 5v14l11-7z"></path></svg>
        </span>
        <span class="pm-row-copy">
          <span class="pm-row-title">{{ t.title }}</span>
          <span class="pm-row-artist">{{ t.artist }}</span>
        </span>
        <span class="pm-row-time">{{ fmt(t.duration) }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";

const tracks = [
  { title: "COME CLOSER", artist: "TOMORA", acc: "pink", duration: 214, meta: "电子音乐 · 2026 年 · Dolby Atmos · 高解析度无损" },
  { title: "黄昏海岸线", artist: "雾屿电台", acc: "orange", duration: 187, meta: "氛围 · 2025 年 · 空间音频" },
  { title: "Midnight Drive", artist: "Kite Runner", acc: "indigo", duration: 243, meta: "Synthwave · 2026 年 · 高解析度无损" },
  { title: "给植物的情书", artist: "小舟与海", acc: "green", duration: 196, meta: "民谣 · 2025 年 · Dolby Atmos" },
];

const currentIndex = ref(0);
const isPlaying = ref(false);
const curTime = ref(0);
const progressEl = ref(null);
let timer = null;

const track = computed(() => tracks[currentIndex.value]);
const progress = computed(() => (track.value.duration ? (curTime.value / track.value.duration) * 100 : 0));

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function select(i) {
  currentIndex.value = i;
  curTime.value = 0;
  isPlaying.value = true;
}

function toggle() {
  isPlaying.value = !isPlaying.value;
}
function next() {
  select((currentIndex.value + 1) % tracks.length);
}
function prev() {
  currentIndex.value = (currentIndex.value - 1 + tracks.length) % tracks.length;
  curTime.value = 0;
  isPlaying.value = true;
}

function onSeek(e) {
  const el = progressEl.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  curTime.value = track.value.duration * ratio;
}

onMounted(() => {
  timer = setInterval(() => {
    if (!isPlaying.value) return;
    curTime.value += 0.5;
    if (curTime.value >= track.value.duration) {
      next();
    }
  }, 500);
});
onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.pmusic { display: flex; flex-direction: column; gap: 14px; }

/* ---- 封面 ---- */
.pm-cover {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(135deg, color-mix(in srgb, var(--acc) 55%, #fff) 0%, var(--acc) 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 6px 18px rgba(0,0,0,.14);
}
.pm-cover.accent-pink, .accent-pink { --acc: #b31e6e; }
.pm-cover.accent-orange, .accent-orange { --acc: #c2571b; }
.pm-cover.accent-indigo, .accent-indigo { --acc: #3b3aa8; }
.pm-cover.accent-green, .accent-green { --acc: #1c7a4a; }

.pm-cover-art {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pm-disc {
  position: relative;
  width: 122px;
  height: 122px;
  border-radius: 50%;
  background:
    repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.05) 0 1px, rgba(0,0,0,0) 1px 3px),
    radial-gradient(circle at 50% 50%, #14141a 0 17%, #d9dde3 18% 19%, #1d1d22 20% 21%, #0e0e12 22% 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.12),
    0 12px 26px rgba(0,0,0,.38);
}
.pm-disc::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(from 0deg, transparent 0 58deg, rgba(255,255,255,.18) 58deg 92deg, transparent 92deg 155deg, rgba(255,255,255,.1) 155deg 188deg, transparent 188deg 360deg);
  -webkit-mask: radial-gradient(circle, transparent 0 18%, #000 19%);
  mask: radial-gradient(circle, transparent 0 18%, #000 19%);
}
.pm-disc.is-spinning { animation: pm-spin 4s linear infinite; }
@keyframes pm-spin { to { transform: rotate(360deg); } }

.pm-cover-wave {
  position: absolute;
  right: 18px;
  bottom: 16px;
  width: 42px;
  height: 42px;
  color: rgba(255,255,255,.75);
}
.pm-cover-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 42%);
  pointer-events: none;
}
.pm-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 9px;
  border-radius: 999px;
  background: rgba(0,0,0,.38);
  backdrop-filter: blur(8px);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: .02em;
}

/* ---- 信息 ---- */
.pm-title { font-size: 17px; font-weight: 700; color: var(--ios-label); letter-spacing: -.01em; }
.pm-artist { margin-top: 2px; font-size: 12px; color: var(--ios-label2); }
.pm-meta { margin-top: 4px; font-size: 10px; color: var(--ios-label3); line-height: 1.4; }

/* ---- 进度 ---- */
.pm-progress { cursor: pointer; touch-action: none; }
.pm-progress-track {
  position: relative;
  height: 4px;
  border-radius: 999px;
  background: var(--ios-fill);
}
.pm-progress-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 999px;
  background: var(--ios-pink, #ff2d55);
}
.pm-times {
  display: flex;
  justify-content: space-between;
  margin-top: 5px;
  font-size: 9.5px;
  color: var(--ios-label3);
  font-variant-numeric: tabular-nums;
}

/* ---- 控制 ---- */
.pm-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 26px;
}
.pm-ctl {
  display: flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--ios-label);
  cursor: pointer;
  transition: opacity 120ms linear, transform 120ms var(--ease-apple);
}
.pm-ctl svg { width: 22px; height: 22px; }
.pm-ctl:active { transform: scale(.86); opacity: .6; }
.pm-play {
  display: flex;
  width: 54px;
  height: 54px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: var(--ios-label);
  color: var(--ios-bg);
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,.2);
  transition: transform 140ms var(--ease-apple), opacity 120ms linear;
}
.pm-play svg { width: 24px; height: 24px; }
.pm-play:active { transform: scale(.9); }

/* ---- 列表 ---- */
.pm-list-label {
  margin: 2px 2px 0;
  font-size: 11px;
  font-weight: 600;
  color: var(--ios-label2);
  letter-spacing: .02em;
}
.pm-list {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  overflow: hidden;
  background: var(--ios-grouped-bg);
  box-shadow: 0 0 0 .5px rgba(60,60,67,.06), 0 1px 3px rgba(0,0,0,.04);
}
.pm-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  background: transparent;
  text-align: left;
  position: relative;
  transition: background-color 120ms linear;
}
.pm-row + .pm-row::before {
  content: "";
  position: absolute;
  top: 0;
  left: 44px;
  right: 10px;
  height: .5px;
  background: var(--ios-separator);
  transform: scaleY(.5);
}
.pm-row:active { background: var(--ios-fill); }
.pm-row-art {
  display: flex;
  width: 26px;
  height: 26px;
  flex: none;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  color: #fff;
  background: var(--acc);
}
.pm-row-art svg { width: 12px; height: 12px; }
.pm-row-copy { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 1px; }
.pm-row-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ios-label);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pm-row.is-active .pm-row-title { color: var(--ios-pink, #ff2d55); }
.pm-row-artist { font-size: 10px; color: var(--ios-label2); }
.pm-row-time { flex: none; font-size: 10px; color: var(--ios-label3); font-variant-numeric: tabular-nums; }
</style>