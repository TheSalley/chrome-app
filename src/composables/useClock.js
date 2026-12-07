import { computed, onMounted, onUnmounted, ref } from "vue";

// 时钟在状态栏、首页概览和时钟应用之间共享，只维护一个定时器。
const clock = ref("");
let timer = null;
let consumers = 0;

function tick() {
  const now = new Date();
  clock.value = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
}

const fullDate = computed(() => {
  clock.value; // 让日期在跨天时随分钟刷新
  const now = new Date();
  const week = ["日", "一", "二", "三", "四", "五", "六"][now.getDay()];
  return `${now.getMonth() + 1}月${now.getDate()}日 周${week}`;
});

const handAngles = computed(() => {
  const [h, m] = (clock.value || "0:0").split(":").map(Number);
  return { hour: (h % 12) * 30 + (m || 0) * 0.5, minute: (m || 0) * 6 };
});

export function useClock() {
  onMounted(() => {
    consumers += 1;
    if (!timer) {
      tick();
      timer = window.setInterval(tick, 1000);
    }
  });

  onUnmounted(() => {
    consumers -= 1;
    if (consumers <= 0 && timer) {
      clearInterval(timer);
      timer = null;
      consumers = 0;
    }
  });

  return { clock, fullDate, handAngles };
}
