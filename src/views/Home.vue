<template>
  <div class="home-shell">
    <div
      class="iphone-frame"
      :class="{ 'is-unfolding': phase === 'unfold', 'is-folding': phase === 'fold' }"
    >
      <!-- 机身侧键 -->
      <span class="side-btn sb-mute" aria-hidden="true"></span>
      <span class="side-btn sb-vup" aria-hidden="true"></span>
      <span class="side-btn sb-vdn" aria-hidden="true"></span>
      <span class="side-btn sb-pwr" title="点按播放折叠动效" @click="replayUnfold"></span>

      <div class="iphone-screen">
        <!-- 壁纸铺满整块内屏，右侧应用卡片浮在壁纸之上 -->
        <div
          class="wallpaper"
          :class="'wp-' + wallpaper.kind"
          :style="wallpaper.kind === 'custom' ? { backgroundImage: `url(${wallpaper.value})` } : null"
          aria-hidden="true"
        ></div>

        <!-- ========== 左屏：iOS 主屏 ========== -->
        <div class="duo-panel duo-panel-left">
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
            <!-- Widget 组 -->
            <section class="hs-widgets">
              <!-- 照片 widget（大卡）：呼应 iPhone Duo 的沙丘主视觉 -->
              <button type="button" class="hs-widget hs-photo-widget" @click="openApp('calendar')">
                <span class="hs-photo-art" aria-hidden="true"></span>
                <span class="hs-photo-shade" aria-hidden="true"></span>
                <span class="hs-photo-caption">
                  <strong>昔年今日</strong>
                  <span>2025年4月1日</span>
                </span>
                <span class="hs-photo-play" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 6.5l8 5.5-8 5.5z"></path></svg>
                </span>
              </button>

              <div class="hs-widget-row">
                <!-- 天气 widget -->
                <button type="button" class="hs-widget hs-weather-widget" @click="openApp('settings')">
                  <span class="hs-weather-row">
                    <span class="hs-weather-city">上海市</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M17.5 19a4.5 4.5 0 10-.94-8.88 6 6 0 10-11.06 3.13A3.5 3.5 0 006.5 19z"></path>
                    </svg>
                  </span>
                  <span class="hs-weather-temp">13°</span>
                  <span class="hs-weather-desc">局部多云</span>
                  <span class="hs-weather-mm">最高 16° 最低 10°</span>
                </button>

                <!-- 日历 widget -->
                <button type="button" class="hs-widget hs-date-widget" @click="openApp('calendar')">
                  <span class="hs-date-week">周一</span>
                  <span class="hs-date-day">30</span>
                  <span class="hs-date-month">十一月</span>
                  <span class="hs-date-strip" aria-hidden="true">
                    <span>25</span><span>26</span><span>27</span>
                    <span>28</span><span>29</span><span class="is-today">30</span>
                  </span>
                </button>
              </div>
            </section>

            <!-- 图标网格 -->
            <section class="hs-grid" aria-label="应用图标">
              <button
                v-for="a in homeApps"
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

            <!-- 分页点 -->
            <div class="hs-pages" aria-hidden="true">
              <span class="is-on"></span><span></span><span></span>
            </div>

            <!-- Dock -->
            <section class="dock" aria-label="程序坞">
              <button
                v-for="a in dockApps"
                :key="a.id"
                type="button"
                class="hs-dock-app"
                @click="openApp(a.id)"
              >
                <AppIcon class="dock-icon-art" :id="a.id" :color="a.color" :size="38" :path="a.path" />
                <span class="dock-label">{{ a.label }}</span>
              </button>
            </section>
          </main>
        </div>

        <!-- ========== 中轴折痕（整块内屏，只留折痕不留缝隙） ========== -->
        <div class="hinge" aria-hidden="true"></div>

        <!-- ========== 右屏：应用页面 ========== -->
        <div class="duo-panel duo-panel-right">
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
            <!-- 概览（未打开应用时） -->
            <template v-if="app === 'home'">
              <div class="hs-app-head">
                <h2 class="hs-app-title">今日</h2>
                <p class="hs-app-sub">{{ fullDate }} · 选择左侧应用开始工作</p>
              </div>

              <div class="hs-app-body">
                <p class="ios-group-label">状态</p>
                <div class="ios-group">
                  <div class="ios-row">
                    <span class="row-icon is-blue" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"></rect><path d="M8 10V7a4 4 0 018 0v3"></path></svg>
                    </span>
                    <span class="row-copy"><span class="row-title">表单自动填充</span></span>
                    <span class="duo-state" :class="state.switchStatus ? 'is-on' : ''">{{ state.switchStatus ? '开' : '关' }}</span>
                  </div>
                  <div class="ios-row">
                    <span class="row-icon is-purple" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3V8zM7 14l2.5-3 2 2.5 1.5-1.5L17 14"></path></svg>
                    </span>
                    <span class="row-copy"><span class="row-title">验证码自动填充</span></span>
                    <span class="duo-state" :class="state.captchaAutoFill ? 'is-on' : ''">{{ state.captchaAutoFill ? '开' : '关' }}</span>
                  </div>
                  <div class="ios-row">
                    <span class="row-icon is-red" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="14" rx="2"></rect><path d="M8 6V4h8v2M9 15h6M9 11h6"></path></svg>
                    </span>
                    <span class="row-copy"><span class="row-title">新标签页日历</span></span>
                    <span class="duo-state" :class="state.newTabTodo ? 'is-on' : ''">{{ state.newTabTodo ? '开' : '关' }}</span>
                  </div>
                </div>

                <p class="ios-group-label">快捷操作</p>
                <div class="hs-quick-grid">
                  <button v-for="q in quickActions" :key="q.id" type="button" class="hs-quick" @click="openApp(q.id)">
                    <span class="hs-quick-icon" :class="q.color" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path :d="q.path"></path></svg>
                    </span>
                    <span class="hs-quick-label">{{ q.label }}</span>
                  </button>
                </div>
              </div>
            </template>

            <!-- 已打开应用 -->
            <template v-else>
              <div class="hs-app-head is-open">
                <button type="button" class="hs-back" @click="closeApp">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>
                  <span>返回</span>
                </button>
                <div class="hs-app-identity">
                  <AppIcon :id="app" :color="activeApp?.color || 'is-blue'" :size="36" />
                  <div class="hs-app-idcopy">
                    <h2 class="hs-app-title">{{ appTitle }}</h2>
                    <p class="hs-app-sub">{{ appSubtitle }}</p>
                  </div>
                </div>
              </div>

              <div class="hs-app-body" ref="appBody" @scroll.passive="onScroll">
                <!-- WordPress -->
                <section v-if="app === 'wordpress'" class="panel">
                  <div class="ios-group">
                    <div class="ios-row">
                      <span class="row-icon is-blue" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l2 2 3-4"/></svg>
                      </span>
                      <span class="row-copy">
                        <span class="row-title">表单填充</span>
                        <span class="row-sub">自动填入 Elementor 表单</span>
                      </span>
                      <SwitchCom :status="state.switchStatus" @switchChange="updateState" />
                    </div>
                  </div>

                  <p class="ios-group-label">填充内容</p>
                  <div class="ios-group">
                    <label class="ios-field">
                      <span class="ios-field-label">文本</span>
                      <input v-model="formData.text" class="ios-input" placeholder="test" @input="scheduleSaveFormData" @change="saveFormData" />
                    </label>
                    <label class="ios-field">
                      <span class="ios-field-label">手机号</span>
                      <input v-model="formData.tel" class="ios-input" type="tel" inputmode="numeric" autocomplete="tel" placeholder="13800138000" @input="scheduleSaveFormData" @change="saveFormData" />
                    </label>
                    <label class="ios-field">
                      <span class="ios-field-label">邮箱</span>
                      <input v-model="formData.email" class="ios-input" type="email" inputmode="email" autocomplete="email" placeholder="test@example.com" @input="scheduleSaveFormData" @change="saveFormData" />
                    </label>
                    <label class="ios-field">
                      <span class="ios-field-label">留言</span>
                      <textarea v-model="formData.textarea" class="ios-input" rows="2" placeholder="This is test message" @input="scheduleSaveFormData" @change="saveFormData"></textarea>
                    </label>
                  </div>
                  <p class="ios-footnote">只填充当前可见的空白字段；留空的内容类型会自动跳过。</p>

                  <CheckWordPress />
                </section>

                <!-- Shopify -->
                <section v-else-if="app === 'shopify'" class="panel">
                  <CheckShopify />
                </section>

                <!-- 图片尺寸 -->
                <section v-else-if="app === 'images'" class="panel">
                  <CheckImages />
                </section>

                <!-- 验证码 -->
                <section v-else-if="app === 'captcha'" class="panel">
                  <div class="ios-group">
                    <div class="ios-row">
                      <span class="row-copy">
                        <span class="row-title">自动填充</span>
                        <span class="row-sub">加载后自动运行</span>
                      </span>
                      <SwitchCom :status="state.captchaAutoFill" @switchChange="toggleCaptchaAuto" />
                    </div>
                  </div>

                  <button type="button" class="ios-btn-primary" :disabled="captchaLoading" @click="solveCaptcha">
                    <svg v-if="captchaLoading" class="spinner" width="15" height="15" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="42 15"></circle>
                    </svg>
                    {{ captchaLoading ? '识别中…' : '识别并填入' }}
                  </button>

                  <div v-if="captchaError" class="error-banner" role="alert">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v4M12 16h.01"></path></svg>
                    <span>{{ captchaError }}</span>
                  </div>

                  <div v-if="captchaCode" class="ios-group" role="status" aria-live="polite" aria-atomic="true">
                    <div class="ios-row">
                      <span class="row-icon is-green" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>
                      </span>
                      <span class="row-copy">
                        <span class="row-title">已填入 {{ captchaCode }}</span>
                        <span class="row-sub">{{ captchaSource === 'svg' ? '点阵解析' : 'OCR' }} · {{ captchaElapsed }} ms</span>
                      </span>
                    </div>
                  </div>
                </section>

                <!-- 日历 -->
                <section v-else-if="app === 'calendar'" class="panel">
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
                    <PhoneCalendar />
                  </div>
                </section>

                <!-- 设置 -->
                <section v-else-if="app === 'settings'" class="panel">
                  <p class="ios-group-label">外观</p>
                  <div class="ios-group">
                    <button type="button" class="ios-row is-tappable" @click="openWallpaperPicker">
                      <span class="row-icon is-orange" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="M4 17l5-5 3.5 3 2.5-2.5L20 17"></path></svg>
                      </span>
                      <span class="row-copy">
                        <span class="row-title">壁纸</span>
                        <span class="row-sub">{{ wallpaperName }}</span>
                      </span>
                      <span class="wallpaper-thumb" :class="'wp-' + wallpaper.kind" :style="wallpaper.kind === 'custom' ? { backgroundImage: `url(${wallpaper.value})` } : null" aria-hidden="true"></span>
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
                      <SwitchCom :status="state.captchaAutoFill" @switchChange="toggleCaptchaAuto" />
                    </div>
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
                </section>

                <!-- 音乐 -->
                <section v-else-if="app === 'music'" class="panel">
                  <PhoneMusic />
                </section>

                <!-- 时钟 -->
                <section v-else-if="app === 'clock'" class="panel">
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
                </section>
              </div>
            </template>
          </main>
        </div>

        <!-- Home 指示条 -->
        <div class="home-indicator-wrap" aria-hidden="true">
          <span class="home-indicator"></span>
        </div>

        <!-- 玻璃反光 -->
        <div class="screen-glare" aria-hidden="true"></div>

        <!-- 展开时扫过的一道高光 -->
        <div class="fold-sheen" aria-hidden="true"></div>

        <!-- 合拢态：屏幕熄灭，展开到一半再亮起 -->
        <div class="fold-black" aria-hidden="true"></div>
      </div>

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
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted, onUnmounted } from "vue";
import SwitchCom from "@/components/SwitchCom.vue";
import CheckShopify from "@/components/CheckShopify.vue";
import CheckImages from "@/components/CheckImages.vue";
import CheckWordPress from "@/components/CheckWordPress.vue";
import PhoneMusic from "@/components/PhoneMusic.vue";
import PhoneCalendar from "@/components/PhoneCalendar.vue";
import AppIcon from "@/components/AppIcon.vue";
import { getStorage, setStorage } from "@/utils/index.js";
import { DEFAULT_FORM_DATA, FORM_DATA_KEY, normalizeFormData } from "@/utils/formData.js";
import { useCaptchaOcr } from "@/composables/useCaptchaOcr.js";

const {
  recognizing: captchaLoading,
  error: captchaError,
  code: captchaCode,
  elapsed: captchaElapsed,
  source: captchaSource,
  solve: solveCaptcha,
} = useCaptchaOcr();

/* ---------- 折叠展开动效 ---------- */
// unfold = 弹开，fold = 合拢；切换时同一个 DOM 帧内换类名，避免中间态闪一下
const phase = ref("unfold");
let foldBusy = false;

/* 点折痕 / 电源键：先合拢，再自动弹开 */
function replayUnfold() {
  if (foldBusy) return;
  foldBusy = true;
  phase.value = "fold";
  window.setTimeout(() => {
    phase.value = "unfold";
    window.setTimeout(() => { foldBusy = false; }, 820);
  }, 560);
}

/* ---------- 状态栏实时时钟 ---------- */
const clock = ref("");
let clockTimer = null;
function tickClock() {
  const now = new Date();
  clock.value = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
}
const fullDate = computed(() => {
  const now = new Date();
  const week = ["日", "一", "二", "三", "四", "五", "六"][now.getDay()];
  return `${now.getMonth() + 1}月${now.getDate()}日 周${week}`;
});
function worldTime(offsetHours) {
  const now = new Date();
  const t = new Date(now.getTime() + offsetHours * 3600 * 1000);
  return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
}
/* 表盘指针角度 */
const handAngles = computed(() => {
  const [h, m] = (clock.value || "0:0").split(":").map(Number);
  return { hour: (h % 12) * 30 + (m || 0) * 0.5, minute: (m || 0) * 6 };
});
const worldClocks = [
  { city: "北京", offset: 0, diff: "本地时间" },
  { city: "纽约", offset: -13, diff: "比北京晚 13 小时" },
  { city: "伦敦", offset: -8, diff: "比北京晚 8 小时" },
  { city: "东京", offset: 1, diff: "比北京早 1 小时" },
  { city: "悉尼", offset: 2, diff: "比北京早 2 小时" },
];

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

/* ---------- 主屏图标 ---------- */
const homeApps = [
  { id: "wordpress", label: "WordPress", color: "is-blue", path: "M12 3c2.2 2.5 3.3 5.5 3.3 9S14.2 18.5 12 21c-2.2-2.5-3.3-5.5-3.3-9S9.8 5.5 12 3zM3 12a9 9 0 0018 0 9 9 0 00-18 0z" },
  { id: "shopify", label: "Shopify", color: "is-green", path: "M5 8h14l-1 12H6L5 8zM9 9V6.7a3 3 0 016 0V9" },
  { id: "images", label: "图片尺寸", color: "is-orange", path: "M3 7a3 3 0 013-3h12a3 3 0 013 3v10a3 3 0 01-3 3H6a3 3 0 01-3-3V7zM3 16l5-5 3.5 3 2.5-2.5L21 16M9 9.5a1 1 0 11-2 0 1 1 0 012 0z" },
  { id: "captcha", label: "验证码", color: "is-indigo", path: "M4 8a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3V8zM7 14l2.5-3 2 2.5 1.5-1.5L17 14M9 10.5a1 1 0 11-2 0 1 1 0 012 0z" },
  { id: "calendar", label: "日历", color: "is-red", path: "M4 7a3 3 0 013-3h10a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7zM8 3v4M16 3v4M4 10h16" },
  { id: "music", label: "音乐", color: "is-pink", path: "M9 18V5l10-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z" },
  { id: "settings", label: "设置", color: "is-gray", path: "M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" },
  { id: "clock", label: "时钟", color: "is-teal", path: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3.2 2" },
];

const dockApps = [
  { id: "wordpress", label: "WordPress", color: "is-blue", path: "M12 3c2.2 2.5 3.3 5.5 3.3 9S14.2 18.5 12 21c-2.2-2.5-3.3-5.5-3.3-9S9.8 5.5 12 3zM3 12a9 9 0 0018 0 9 9 0 00-18 0z" },
  { id: "captcha", label: "验证码", color: "is-indigo", path: "M4 8a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3V8zM7 14l2.5-3 2 2.5 1.5-1.5L17 14M9 10.5a1 1 0 11-2 0 1 1 0 012 0z" },
  { id: "images", label: "图片", color: "is-orange", path: "M3 7a3 3 0 013-3h12a3 3 0 013 3v10a3 3 0 01-3 3H6a3 3 0 01-3-3V7zM3 16l5-5 3.5 3 2.5-2.5L21 16M9 9.5a1 1 0 11-2 0 1 1 0 012 0z" },
  { id: "settings", label: "设置", color: "is-gray", path: "M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" },
];

const quickActions = [
  { id: "wordpress", label: "检测页面", color: "is-blue", path: "M12 3c2.2 2.5 3.3 5.5 3.3 9S14.2 18.5 12 21c-2.2-2.5-3.3-5.5-3.3-9S9.8 5.5 12 3z" },
  { id: "shopify", label: "识别店铺", color: "is-green", path: "M5 8h14l-1 12H6L5 8zM9 9V6.7a3 3 0 016 0V9" },
  { id: "images", label: "采集图片", color: "is-orange", path: "M3 7a3 3 0 013-3h12a3 3 0 013 3v10a3 3 0 01-3 3H6a3 3 0 01-3-3V7zM3 16l5-5 3.5 3 2.5-2.5L21 16" },
  { id: "captcha", label: "识别验证码", color: "is-indigo", path: "M4 8a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3V8zM7 14l2.5-3 2 2.5 1.5-1.5L17 14" },
  { id: "calendar", label: "任务日历", color: "is-red", path: "M4 7a3 3 0 013-3h10a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7zM8 3v4M16 3v4M4 10h16" },
  { id: "music", label: "播放音乐", color: "is-pink", path: "M9 18V5l10-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z" },
];

/* ---------- 应用导航 ---------- */
const app = ref("home");
const scrolled = ref(false);
const appTitles = {
  wordpress: "WordPress",
  shopify: "Shopify",
  images: "图片尺寸",
  captcha: "验证码",
  calendar: "日历",
  music: "音乐",
  settings: "设置",
  clock: "时钟",
};
const appTitle = computed(() => appTitles[app.value] || "");
const appSubtitles = {
  wordpress: "表单填充 · 结构检测",
  shopify: "域名 · 主题 · 店铺信息",
  images: "采集 · 导出 JSON / Excel",
  captcha: "自动识别并填入当前页面",
  calendar: "用任务清单替换新标签页",
  music: "聆听本机精选",
  settings: "外观 · 通用 · 关于",
  clock: "世界时间",
};
const appSubtitle = computed(() => appSubtitles[app.value] || "");
/* 当前应用对应的图标配色，详情页头部复用 */
const activeApp = computed(() => [...homeApps, ...dockApps].find((a) => a.id === app.value));
function openApp(id) {
  app.value = id;
  scrolled.value = false;
}
function closeApp() {
  app.value = "home";
  scrolled.value = false;
}
function onScroll(e) {
  scrolled.value = e.target.scrollTop > 12;
}

/* ---------- 业务状态 ---------- */
const state = reactive({
  switchStatus: false,
  newTabTodo: false,
  captchaAutoFill: true,
});

const NEW_TAB_TODO_KEY = "newTabTodo";
const saveError = ref("");
const formData = reactive({ ...DEFAULT_FORM_DATA });
let formSaveTimer = null;

async function saveFormData() {
  clearTimeout(formSaveTimer);
  formSaveTimer = null;
  saveError.value = "";
  if (!(await setStorage(FORM_DATA_KEY, { ...formData }))) {
    saveError.value = "填充内容保存失败，请重试";
  }
}

function scheduleSaveFormData() {
  clearTimeout(formSaveTimer);
  formSaveTimer = setTimeout(saveFormData, 300);
}

async function updateState(data) {
  const previous = state.switchStatus;
  saveError.value = "";
  if (formSaveTimer) await saveFormData();
  state.switchStatus = data;
  if (!(await setStorage("switchStatus", data))) {
    state.switchStatus = previous;
    saveError.value = "设置保存失败，请重试";
  }
}

async function toggleNewTabTodo(checked) {
  const previous = state.newTabTodo;
  state.newTabTodo = checked;
  saveError.value = "";
  if (!(await setStorage(NEW_TAB_TODO_KEY, checked))) {
    state.newTabTodo = previous;
    saveError.value = "设置保存失败，请重试";
  }
}

async function toggleCaptchaAuto(checked) {
  const previous = state.captchaAutoFill;
  state.captchaAutoFill = checked;
  saveError.value = "";
  if (!(await setStorage("captchaAutoFill", checked))) {
    state.captchaAutoFill = previous;
    saveError.value = "设置保存失败，请重试";
  }
}

onMounted(async () => {
  tickClock();
  clockTimer = setInterval(tickClock, 1000);
  loadWallpaper();

  const [switchRes, newTabRes, formRes, captchaAutoRes] = await Promise.all([
    getStorage("switchStatus"),
    getStorage(NEW_TAB_TODO_KEY),
    getStorage(FORM_DATA_KEY),
    getStorage("captchaAutoFill"),
  ]);
  state.switchStatus = switchRes ?? false;
  state.newTabTodo = newTabRes ?? false;
  state.captchaAutoFill = captchaAutoRes ?? true;
  Object.assign(formData, normalizeFormData(formRes));
});

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer);
});
</script>