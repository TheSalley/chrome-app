<template>
  <div class="home-shell">
    <div class="iphone-frame" ref="frame" :class="{ 'in-motion': moving }">
      <div class="duo-shadow" aria-hidden="true"></div>
      <div class="iphone-screen" :inert="moving || pickerOpen" v-bind="$attrs">
        <div v-for="side in ['left', 'right']" :key="side" class="duo-wing" :class="'wing-' + side">
          <template v-if="moving">
            <div v-for="layer in 7" :key="layer" class="rim-layer" aria-hidden="true"
              :style="{ transform: 'translateZ(-' + layer * 2 + 'px)' }"></div>
            <div class="metal-edge" aria-hidden="true"></div>
          </template>
          <div class="duo-face">
            <div class="duo-panel" :class="'duo-panel-' + side">
              <div class="wallpaper" v-bind="wallpaperAttrs" aria-hidden="true"></div>
              <slot :name="side" />
              <div v-if="side === 'left'" class="screen-defocus" aria-hidden="true"></div>
              <div class="hinge" aria-hidden="true"></div>
              <div class="glass-shade" aria-hidden="true"></div>
              <div class="glass-light" aria-hidden="true"></div>
            </div>
          </div>
          <template v-if="side === 'left'">
            <div class="duo-cover" aria-hidden="true">
              <div class="cover-screen" v-bind="wallpaperAttrs">
                <span class="cover-camera"></span>
                <span class="cover-date">{{ date }}</span>
                <span class="cover-clock">{{ clock }}</span>
                <span class="home-indicator"></span>
                <div class="screen-defocus"></div>
                <div class="cover-reflection"></div>
              </div>
            </div>
            <span class="side-btn sb-mute" aria-hidden="true"></span>
            <span class="side-btn sb-vup" aria-hidden="true"></span>
            <span class="side-btn sb-vdn" aria-hidden="true"></span>
          </template>
          <button v-else type="button" class="side-btn sb-pwr" :disabled="reduceMotion" title="重播折叠动画"
            aria-label="重播折叠动画" @click="play(true)"></button>
        </div>
      </div>
      <slot name="overlay" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";

defineOptions({ inheritAttrs: false });
const props = defineProps({ wallpaper: Object, clock: String, date: String, pickerOpen: Boolean });
const wallpaperAttrs = computed(() => ({
  class: "wp-" + props.wallpaper.kind,
  style: props.wallpaper.kind === "custom" ? { backgroundImage: `url(${props.wallpaper.value})` } : null,
}));

const frame = ref(null);
const moving = ref(false);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const reduceMotion = ref(reduced.matches);
let animations = [];

// 外屏在左翼背面。转至侧面时中轴往后退，给靠近镜头的自由边留出空间。
const poses = [
  { offset: 0,    x: -25, z: -16,  left: 180, right: 0,   shade: 1,    light: 0,    blur: 0 },
  { offset: 0.16, x: -25, z: -54,  left: 173, right: -4,  shade: 0.96, light: 0.2,  blur: 5 },
  { offset: 0.32, x: -23, z: -166, left: 141, right: -11, shade: 0.76, light: 0.5,  blur: 11 },
  { offset: 0.46, x: -16, z: -245, left: 93,  right: -15, shade: 0.56, light: 0.9,  blur: 16 },
  { offset: 0.6,  x: -6,  z: -194, left: 46,  right: -12, shade: 0.34, light: 0.5,  blur: 13 },
  { offset: 0.76, x: -1,  z: -84,  left: 14,  right: -6,  shade: 0.13, light: 0.17, blur: 8 },
  { offset: 0.9,  x: 0,   z: -16,  left: 2,   right: -1,  shade: 0.02, light: 0.03, blur: 2.5 },
  { offset: 1,    x: 0,   z: 0,    left: 0,   right: 0,   shade: 0,    light: 0,    blur: 0 },
];

function stop() {
  for (const animation of animations) animation.cancel();
  animations = [];
  moving.value = false;
}

function onMotionChange() {
  reduceMotion.value = reduced.matches;
  stop();
}

function play(replay = false) {
  if (moving.value || reduceMotion.value || props.pickerOpen) return;
  moving.value = true;
  const close = replay ? 720 : 0;
  const hold = replay ? 340 : 70;
  const open = replay ? 1180 : 930;
  const duration = close + hold + open;
  const frames = replay
    ? poses.slice().reverse().map(p => ({ ...p, offset: (1 - p.offset) * close / duration }))
    : [poses[0]];
  frames.push(...poses.map(p => ({ ...p, offset: (close + hold + p.offset * open) / duration })));

  // 按相邻角速度设置每段的起止斜率，避免经过关键帧时突然加速或停顿。
  const speeds = frames.slice(1).map((p, i) => Math.abs(p.left - frames[i].left) / (p.offset - frames[i].offset));
  const easing = speeds.map((speed, i) => {
    if (!speed) return "linear";
    const slope = neighbor => 2 * neighbor / (speed + neighbor) / 3;
    return `cubic-bezier(.333, ${slope(speeds[i - 1] || 0)}, .667, ${1 - slope(speeds[i + 1] || 0)})`;
  });
  function animate(selector, style) {
    const keys = frames.map((p, i) => ({ offset: p.offset, easing: easing[i] || "linear", ...style(p) }));
    animations.push(frame.value.querySelector(selector).animate(keys, { duration, fill: "both" }));
  }
  animate(".iphone-screen", p => ({ transform: `translate3d(${p.x}%, 0, ${p.z}px)` }));
  // 两个显示面朝向相反。展开时从铰链向外恢复清晰，合拢时沿原路径反向变化。
  for (const face of ["duo-panel-left", "cover-screen"]) {
    animate(`.${face} .screen-defocus`, p => {
      const coverage = Math.min(100, p.blur * 8);
      return {
        backdropFilter: `blur(${p.blur}px)`,
        maskPosition: `${face === "cover-screen" ? coverage : 100 - coverage}% 0%`,
        opacity: Math.min(1, p.blur / 4),
      };
    });
  }
  for (const side of ["left", "right"]) {
    animate(".wing-" + side, p => ({ transform: `rotateY(${p[side]}deg)` }));
    animate(`.wing-${side} .glass-shade`, p => ({ opacity: p.shade * (side === "left" ? 1 : 0.56) }));
    animate(`.wing-${side} .glass-light`, p => ({ opacity: p.light, transform: `translateX(${p.shade * 65 - 30}%)` }));
  }
  animate(".cover-reflection", p => ({ opacity: p.light, transform: `translateX(${(1 - p.shade) * 70}%)` }));
  animate(".duo-shadow", p => ({ transform: `scaleX(${1 + p.x / 50})`, opacity: 1 - p.light * 0.7 }));
  animations[0].onfinish = stop;
}

onMounted(() => {
  reduced.addEventListener("change", onMotionChange);
  play();
});
onUnmounted(() => {
  reduced.removeEventListener("change", onMotionChange);
  stop();
});
</script>

<style scoped>
.home-shell {
  display: grid;
  place-items: center;
  height: 100%;
  background: radial-gradient(ellipse at 48% 8%, #39404d, #1c2028 56%, #0d1016 100%);
}
.iphone-frame {
  position: relative;
  width: 692px;
  height: 516px;
  perspective: 1650px;
}
.duo-shadow {
  position: absolute;
  inset: 30px 14px -14px;
  border-radius: 40px;
  background: #000c;
  filter: blur(17px);
  pointer-events: none;
}
.iphone-screen, .duo-wing, .duo-face, .duo-cover { position: absolute; inset: 0; }
.duo-wing { width: 50%; }
.wing-left {
  --rim: 39px 0 0 39px;
  --glass: 30px 0 0 30px;
  --inset: 9px 0 9px 9px;
  --direction: to left;
  transform-origin: right center;
}
.wing-right {
  --rim: 0 39px 39px 0;
  --glass: 0 30px 30px 0;
  --inset: 9px 9px 9px 0;
  --direction: to right;
  left: 50%;
  transform-origin: left center;
}
/* 仅运动期间保留深度，静止后让滚动层和毛玻璃恢复普通合成。 */
.in-motion :is(.iphone-screen, .duo-wing) { transform-style: preserve-3d; }
.duo-cover { display: none; }
.in-motion .duo-cover { display: block; }
.rim-layer {
  position: absolute;
  inset: 0;
  border-radius: var(--rim);
  background: linear-gradient(#bab9b6, #5c5b5a 5%, #303035 93%, #878786);
  pointer-events: none;
}
.duo-face, .duo-cover {
  backface-visibility: hidden;
  border-radius: var(--rim);
  background: linear-gradient(180deg, #ecebea, #868682 2%, #333334 6%, #98999c 18%, #44454a 38%, #adaca8 72%, #37373a 95%, #aaa9a5 99%, #494a4d);
  box-shadow: 0 1px 0 #090a0c;
}
.duo-face::before, .duo-cover::before {
  content: "";
  position: absolute;
  inset: 3px;
  background: #08080a;
  border-radius: inherit;
  box-shadow: 0 0 0 1px #191a1e, 0 0 0 1.5px #ffffff54;
}
.duo-face { overflow: hidden; }
.wing-left .duo-face::before { right: -2px; }
.wing-right .duo-face::before { left: -2px; }
.duo-panel, .cover-screen {
  position: absolute;
  inset: var(--inset);
  border-radius: var(--glass);
  overflow: clip;
  background-color: #18181b;
  isolation: isolate;
}
/* 两侧使用同一尺寸和裁剪中心，内屏展开后壁纸无缝相接。 */
.wallpaper {
  position: absolute;
  inset: 0 auto 0 0;
  width: 200%;
  border-radius: 0;
  background-position: 50% 44%;
  background-size: cover;
  z-index: -1;
}
.wing-right .wallpaper { left: -100%; }
.wallpaper::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(#080d1c59, #07091b24 33%, #0001 55%, #0a0a164d);
}
.metal-edge {
  position: absolute;
  top: 36px;
  bottom: 36px;
  width: 15px;
  left: 0;
  transform-origin: left;
  transform: rotateY(90deg);
  background: linear-gradient(90deg, #141519, #999996 12%, #ededeb 25%, #888882 54%, #696964 90%, #15161b);
  border-radius: 2px;
}
.wing-right .metal-edge { left: auto; right: 0; transform-origin: right; transform: rotateY(-90deg); }
.metal-edge::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 7%, #242427 7% 7.7%, transparent 7.7% 92%, #242427 92% 92.7%, transparent 92.7%);
}
.side-btn {
  position: absolute;
  left: -4px;
  width: 4px;
  border-radius: 3px 0 0 3px;
  background: linear-gradient(90deg, #38393c, #b1b1ae 38%, #656565 80%, #111);
  box-shadow: 0 1px 2px #000a;
}
.sb-mute { top: 105px; height: 24px; }
.sb-vup { top: 152px; height: 44px; }
.sb-vdn { top: 208px; height: 44px; }
.sb-pwr { left: auto; right: -4px; top: 162px; height: 80px; border-radius: 0 3px 3px 0; }
.sb-pwr::after { content: ""; position: absolute; inset: -8px -14px -8px -7px; }
.sb-pwr:is(:hover, :focus-visible) { background: #e5e5e5; box-shadow: 0 0 8px #ffffff91; }
.sb-pwr:active { transform: translateX(-1px); }
.hinge, .glass-shade, .glass-light, .cover-reflection {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 48;
}
.hinge {
  width: 27px;
  background: linear-gradient(var(--direction), #11101a1c, #1618220c 30%, transparent);
}
.wing-left .hinge { left: auto; }
.in-motion .screen-defocus {
  --fade: to right;
  position: absolute;
  inset: 0;
  border-radius: inherit;
  z-index: 46;
  pointer-events: none;
  background: linear-gradient(var(--fade), #070a14a3, #070a143d 20%, transparent 70%);
  mask-image: linear-gradient(var(--fade), #000 26%, #000e 36%, #0003 54%, transparent 63%);
  mask-size: 200% 100%;
  mask-repeat: no-repeat;
}
.in-motion .cover-screen .screen-defocus { --fade: to left; }
.duo-panel-left :slotted(.duo-camera), .cover-camera { z-index: 47; }
.glass-shade, .glass-light, .cover-reflection { opacity: 0; }
.glass-shade { background: linear-gradient(var(--direction), #090714fa, #10111bee 20%, #13172270); }
.glass-light { background: linear-gradient(108deg, transparent 20%, #fff4 45%, #fff1 48%, transparent 70%); }
.duo-cover {
  transform: translateZ(-15px) rotateY(180deg);
  border-radius: 12px 39px 39px 12px;
}
.cover-screen {
  inset: 9px;
  display: flex;
  align-items: center;
  flex-direction: column;
  padding-top: 34px;
  border-radius: 5px 30px 30px 5px;
  color: #fff;
  text-shadow: 0 1px 15px #48301e38;
  background-position: center;
  background-size: cover;
}
.cover-screen::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(#1023334d, transparent 54%, #0809123d);
  z-index: -1;
}
.cover-camera {
  position: absolute;
  top: 17px;
  right: 17px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(circle at 42% 40%, #46486c, #101120 24%, #000 42%);
}
.cover-date { font-size: 15px; font-weight: 600; }
.cover-clock {
  margin-top: -3px;
  font: 600 102px/1 "Segoe UI", sans-serif;
  letter-spacing: -0.06em;
  transform: scaleY(1.24);
  transform-origin: top;
}
.cover-screen .home-indicator { position: absolute; bottom: 9px; width: 113px; }
.cover-reflection {
  inset: 0 -40%;
  background: linear-gradient(105deg, #fff0, #fff4 40%, #16131c0d 42%, #020308a6 75%);
}
@media (prefers-reduced-motion: reduce) {
  .sb-pwr { pointer-events: none; }
}
</style>
