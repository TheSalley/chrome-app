<template>
  <DuoDevice
    :wallpaper="wallpaper"
    :clock="clock"
    :date="fullDate"
    :picker-open="wallpaperPickerOpen"
    @touchstart.passive="onTouchStart"
    @touchend="onTouchEnd"
  >
    <template #left>
      <!-- 前摄圆孔 -->
      <div class="duo-camera" aria-hidden="true">
        <span class="island-cam"></span>
      </div>

      <!-- 左屏状态栏：时间 -->
      <div class="duo-statusbar duo-statusbar-left" aria-hidden="true">
        <span class="statusbar-time duo-status-time">{{ clock }}</span>
      </div>

      <!-- 左屏主屏内容 -->
      <main class="hs-home" aria-label="主屏幕">
        <!-- 分页轨道：每页一组应用，Widget 只放在第一页 -->
        <div
          ref="pagerEl"
          class="hs-pager"
          :class="{ 'is-dragging': dragging }"
          @pointerdown="onPagerDown"
          @pointermove="onPagerMove"
          @pointerup="onPagerUp"
          @pointercancel="onPagerCancel"
          @click.capture="onHomeClickCapture"
        >
          <div
            class="hs-track"
            :class="{ 'is-dragging': dragging }"
            :style="{ transform: `translate3d(calc(${-pageIndex * 100}% + ${dragX}px), 0, 0)` }"
          >
            <section
              v-for="(pageApps, pageIdx) in homePages"
              :key="'home-page-' + pageIdx"
              class="hs-page"
              :inert="pageIdx === pageIndex ? null : true"
            >
              <!-- Widget 组 -->
              <section v-if="pageIdx === 0" class="hs-widgets">
                <button type="button" class="hs-widget hs-photo-widget" @click="openApp('calendar')">
                  <span class="hs-photo-art" aria-hidden="true"></span>
                  <span class="hs-photo-shade" aria-hidden="true"></span>
                  <span class="hs-photo-caption">
                    <strong>今天</strong>
                    <span>{{ fullDate }}</span>
                  </span>
                  <span class="hs-photo-play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 6.5l8 5.5-8 5.5z"></path></svg>
                  </span>
                </button>

                <div class="hs-widget-row">
                  <!-- 时钟 widget -->
                  <button type="button" class="hs-widget hs-weather-widget" @click="openApp('clock')">
                    <span class="hs-weather-row">
                      <span class="hs-weather-city">本地时间</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>
                      </svg>
                    </span>
                    <span class="hs-weather-temp">{{ clock }}</span>
                    <span class="hs-weather-desc">时钟</span>
                    <span class="hs-weather-mm">查看世界时间</span>
                  </button>

                  <!-- 日历 widget -->
                  <button type="button" class="hs-widget hs-date-widget" @click="openApp('calendar')">
                    <span class="hs-date-week">{{ calendarDate.weekday }}</span>
                    <span class="hs-date-day">{{ calendarDate.day }}</span>
                    <span class="hs-date-month">{{ calendarDate.month }}月</span>
                    <span class="hs-date-strip" aria-hidden="true">
                      <span v-for="day in calendarDate.recentDays" :key="day.offset" :class="{ 'is-today': day.offset === 0 }">{{ day.day }}</span>
                    </span>
                  </button>
                </div>
              </section>

              <!-- 图标网格 -->
              <section class="hs-grid" aria-label="应用图标">
                <button
                  v-for="a in pageApps"
                  :key="a.id"
                  type="button"
                  class="hs-icon"
                  :class="{ 'is-open': app === a.id }"
                  @click="openApp(a.id)"
                >
                  <AppIcon class="hs-icon-art" :id="a.id" :color="a.color" :size="45" :path="a.path" />
                  <span class="hs-icon-label">{{ a.label }}</span>
                </button>
              </section>
            </section>
          </div>
        </div>

        <!-- 分页点：只有一页时不显示 -->
        <div v-if="homePages.length > 1" class="hs-pages" role="group" aria-label="主屏幕分页">
          <button
            v-for="(pageApps, i) in homePages"
            :key="'home-dot-' + i"
            type="button"
            class="hs-page-dot"
            :class="{ 'is-on': i === pageIndex }"
            :aria-label="`第 ${i + 1} 页`"
            :aria-current="i === pageIndex ? 'page' : null"
            @click="goToPage(i)"
          ></button>
        </div>

        <!-- Dock：只有图标，名称走 title / aria-label，避免多应用时标签被挤压 -->
        <section class="dock" aria-label="程序坞">
          <button
            v-for="a in dockApps"
            :key="a.id"
            type="button"
            class="hs-dock-app"
            :title="a.dockLabel || a.label"
            :aria-label="a.dockLabel || a.label"
            @click="openApp(a.id)"
          >
            <AppIcon class="dock-icon-art" :id="a.id" :color="a.color" :size="40" :path="a.path" />
          </button>
        </section>
      </main>
    </template>

    <template #right>
      <!-- 右屏状态栏 -->
      <div class="duo-statusbar duo-statusbar-right" aria-hidden="true">
        <span class="statusbar-icons duo-status-icons">
          <svg width="16" height="10" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
          <svg width="14" height="10" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 11L4.8 8.3a3.9 3.9 0 015.4 0L7.5 11zM2.7 6.2a6.9 6.9 0 019.6 0L11 7.4a5 5 0 00-7 0l-1.3-1.2zM.5 4A10 10 0 0114.5 4l-1.3 1.2a8 8 0 00-11.4 0L.5 4z"/></svg>
          <svg width="23" height="10" viewBox="0 0 25 11" fill="none"><rect x="0.5" y="0.5" width="20" height="10" rx="2.5" stroke="currentColor" stroke-opacity="0.4"/><rect x="2" y="2" width="16" height="7" rx="1.5" fill="currentColor"/><path d="M22.5 3.5v4a2 2 0 000-4z" fill="currentColor" fill-opacity="0.4"/></svg>
        </span>
      </div>

      <!-- 右屏应用内容 -->
      <main class="hs-app-screen" :class="{ 'is-home': app === 'home' }">
        <template v-if="app === 'home'">
          <div class="hs-app-head">
            <h2 class="hs-app-title">今日</h2>
            <p class="hs-app-sub">{{ fullDate }} · 选择左侧应用开始工作</p>
          </div>
        </template>

        <template v-else-if="activeApp">
          <div class="hs-app-head is-open">
            <div class="hs-app-nav">
              <button type="button" class="hs-back" aria-label="返回今日主页" @click="closeApp">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>
                <span class="hs-back-label">今日</span>
              </button>
            </div>
            <div class="hs-app-identity">
              <AppIcon :id="app" :color="activeApp.color" :size="36" />
              <div class="hs-app-idcopy">
                <h2 class="hs-app-title">{{ activeApp.title }}</h2>
                <p class="hs-app-sub">{{ activeApp.subtitle }}</p>
              </div>
            </div>
          </div>
        </template>

        <div ref="appBody" class="hs-app-body" @scroll.passive="onScroll">
          <HomeApp v-if="app === 'home'" @open-app="openApp" />
          <component
            v-else-if="activeApp"
            :is="activeApp.component"
            v-bind="activeApp.id === 'settings' ? { wallpaper, wallpaperName } : {}"
            @open-wallpaper="openWallpaperPicker"
          />
        </div>
      </main>

      <!-- Home 指示条 -->
      <button type="button" class="home-indicator-wrap" :class="{ 'is-app-open': app !== 'home' }" aria-label="返回主屏幕" @click="closeApp">
        <span class="home-indicator" aria-hidden="true"></span>
      </button>
    </template>

    <template #overlay>
      <!-- ============ 壁纸选择面板 ============ -->
      <transition name="sheet">
        <div v-if="wallpaperPickerOpen" class="sheet-mask" @click.self="closeWallpaperPicker">
          <div class="sheet" role="dialog" aria-label="更换壁纸">
            <div class="sheet-handle" aria-hidden="true"></div>

            <div class="sheet-head">
              <h3 class="sheet-title">更换壁纸</h3>
              <button type="button" class="sheet-done" @click="closeWallpaperPicker">完成</button>
            </div>

            <p class="sheet-label">内置</p>
            <div class="wp-grid">
              <button
                v-for="p in wallpaperPresets"
                :key="p.id"
                type="button"
                class="wp-swatch"
                :class="['wp-' + p.id, { 'is-active': wallpaper.kind === p.id }]"
                :aria-label="p.name"
                @click="chooseWallpaper(p.id)"
              >
                <span v-if="wallpaper.kind === p.id" class="wp-check" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>
                </span>
              </button>
            </div>

            <p class="sheet-label">自定义</p>
            <div class="wp-actions">
              <button type="button" class="wp-action" @click="pickImage">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
                从本地选择图片
              </button>
              <button v-if="wallpaper.kind === 'custom'" type="button" class="wp-action is-danger" @click="resetWallpaper">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
                恢复默认壁纸
              </button>
            </div>

            <p v-if="wallpaperError" class="sheet-error" role="alert">{{ wallpaperError }}</p>

            <input ref="fileInput" type="file" accept="image/*" class="hidden-file" @change="onFileChange" />
          </div>
        </div>
      </transition>
    </template>
  </DuoDevice>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from "vue";
import DuoDevice from "@/components/DuoDevice.vue";
import AppIcon from "@/components/AppIcon.vue";
import HomeApp from "@/apps/HomeApp.vue";
import { dockApps, getApp, homeApps } from "@/apps/registry.js";
import { useClock } from "@/composables/useClock.js";
import { getStorage, setStorage } from "@/utils/index.js";

const { clock, fullDate } = useClock();
const calendarDate = computed(() => {
  clock.value;
  const now = new Date();
  const recentDays = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i - 5);
    return { offset: i - 5, day: date.getDate() };
  });
  const weekday = ["日", "一", "二", "三", "四", "五", "六"][now.getDay()];
  return { weekday: `周${weekday}`, day: now.getDate(), month: now.getMonth() + 1, recentDays };
});

/* ---------- 应用导航 ---------- */
const app = ref("home");
const appBody = ref(null);
const activeApp = computed(() => getApp(app.value));

function openApp(id) {
  app.value = id;
  nextTick(() => {
    if (appBody.value) appBody.value.scrollTop = 0;
  });
}

function closeApp() {
  openApp("home");
}

/* ---------- 主屏分页：左右滑动切换 ---------- */
// 第一页顶部有 Widget，只放一行图标；其余页放满两行
const FIRST_PAGE_SIZE = 4;
const PAGE_SIZE = 8;
const homePages = computed(() => {
  const pages = [homeApps.slice(0, FIRST_PAGE_SIZE)];
  for (let i = FIRST_PAGE_SIZE; i < homeApps.length; i += PAGE_SIZE) {
    pages.push(homeApps.slice(i, i + PAGE_SIZE));
  }
  return pages;
});

const pageIndex = ref(0);
const pagerEl = ref(null);
const dragX = ref(0);
const dragging = ref(false);
let pointerId = null;
let startX = 0;
let startY = 0;
let axisLock = "";
let lastDragEndAt = 0;

function maxPage() {
  return homePages.value.length - 1;
}

function goToPage(index) {
  pageIndex.value = Math.min(Math.max(index, 0), maxPage());
}

function releasePointer() {
  pointerId = null;
  axisLock = "";
  dragging.value = false;
  dragX.value = 0;
}

function onPagerDown(event) {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (pointerId !== null) return;
  lastDragEndAt = 0;
  pointerId = event.pointerId;
  startX = event.clientX;
  startY = event.clientY;
  axisLock = "";
  dragging.value = false;
  dragX.value = 0;
}

function onPagerMove(event) {
  if (pointerId === null || event.pointerId !== pointerId) return;
  const dx = event.clientX - startX;
  const dy = event.clientY - startY;

  // 先判断主轴，避免纵向手势被误当成翻页
  if (!axisLock) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    axisLock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (axisLock === "y") {
      releasePointer();
      return;
    }
    dragging.value = true;
    pagerEl.value?.setPointerCapture?.(event.pointerId);
  }

  // 首尾页拖动时加阻尼，做出 iOS 拉不动的回弹手感
  const overscrollStart = pageIndex.value === 0 && dx > 0;
  const overscrollEnd = pageIndex.value === maxPage() && dx < 0;
  dragX.value = overscrollStart || overscrollEnd ? dx * 0.3 : dx;
}

function onPagerUp() {
  if (pointerId === null) {
    releasePointer();
    return;
  }
  const dx = dragX.value;
  const wasDragging = dragging.value;
  const width = pagerEl.value?.clientWidth || 0;
  const threshold = Math.max(42, Math.min(76, width * 0.2));

  if (wasDragging && Math.abs(dx) >= threshold) {
    goToPage(pageIndex.value + (dx < 0 ? 1 : -1));
  }

  if (wasDragging) lastDragEndAt = Date.now();
  releasePointer();
}

function onPagerCancel() {
  lastDragEndAt = 0;
  releasePointer();
}

// 拖动结束后紧跟的 click 需要吞掉，否则松手会误打开应用
function onHomeClickCapture(event) {
  if (!lastDragEndAt || Date.now() - lastDragEndAt > 400) return;
  lastDragEndAt = 0;
  event.preventDefault();
  event.stopPropagation();
}

let touchStartX = 0;
let touchStartY = 0;
function onTouchStart(event) {
  const touch = event.changedTouches?.[0];
  if (!touch || app.value === "home") return;
  const screen = event.currentTarget.getBoundingClientRect();
  touchStartX = touch.clientX - screen.left;
  touchStartY = touch.clientY;
}
function onTouchEnd(event) {
  if (app.value === "home" || !touchStartX) return;
  const touch = event.changedTouches?.[0];
  if (!touch) return;
  const dx = touch.clientX - (event.currentTarget.getBoundingClientRect().left + touchStartX);
  const dy = touch.clientY - touchStartY;
  const appPaneLeadingEdge = event.currentTarget.clientWidth / 2;
  if (touchStartX >= appPaneLeadingEdge && touchStartX <= appPaneLeadingEdge + 38 && dx > 68 && Math.abs(dy) < 54) {
    closeApp();
  }
  touchStartX = 0;
}
function onWindowKeydown(event) {
  if (event.key !== "Escape") return;
  if (wallpaperPickerOpen.value) closeWallpaperPicker();
  else if (app.value !== "home") closeApp();
}

function onScroll() {
  // 预留：应用详情头部滚动状态目前由各应用自行控制
}

/* ---------- 壁纸 ---------- */
const WALLPAPER_KEY = "wallpaper";
const wallpaperPresets = [
  { id: "default", name: "沙丘" },
  { id: "aurora", name: "极光" },
  { id: "sunset", name: "日落" },
  { id: "ocean", name: "深海" },
  { id: "mono", name: "石墨" },
];
const wallpaper = reactive({ kind: "default", value: "" });
const wallpaperPickerOpen = ref(false);
const wallpaperError = ref("");
const fileInput = ref(null);
const wallpaperName = computed(() => {
  if (wallpaper.kind === "custom") return "自定义图片";
  const p = wallpaperPresets.find((x) => x.id === wallpaper.kind);
  return p ? p.name : "默认";
});

function openWallpaperPicker() {
  wallpaperPickerOpen.value = true;
  wallpaperError.value = "";
}
function closeWallpaperPicker() {
  wallpaperPickerOpen.value = false;
}

async function chooseWallpaper(kind) {
  wallpaper.kind = kind;
  wallpaper.value = "";
  wallpaperError.value = "";
  if (!(await setStorage(WALLPAPER_KEY, { kind, value: "" }))) {
    wallpaperError.value = "壁纸保存失败";
  }
}

function pickImage() {
  wallpaperError.value = "";
  fileInput.value?.click();
}

async function onFileChange(e) {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    wallpaperError.value = "请选择图片文件";
    return;
  }
  try {
    const dataUrl = await compressImage(file, 720, 0.82);
    wallpaper.kind = "custom";
    wallpaper.value = dataUrl;
    wallpaperError.value = "";
    if (!(await setStorage(WALLPAPER_KEY, { kind: "custom", value: dataUrl }))) {
      wallpaperError.value = "图片过大，保存失败，请换一张";
      await loadWallpaper();
    }
  } catch {
    wallpaperError.value = "图片读取失败，请重试";
  }
}

function compressImage(file, maxSize, quality) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function resetWallpaper() {
  await chooseWallpaper("default");
}

async function loadWallpaper() {
  const saved = await getStorage(WALLPAPER_KEY);
  if (saved && typeof saved === "object" && saved.kind) {
    wallpaper.kind = saved.kind;
    wallpaper.value = saved.value || "";
  }
}

onMounted(() => {
  window.addEventListener("keydown", onWindowKeydown);
  loadWallpaper();
});
onUnmounted(() => window.removeEventListener("keydown", onWindowKeydown));
</script>
