import WordPressApp from "./WordPressApp.vue";
import ShopifyApp from "./ShopifyApp.vue";
import ImagesApp from "./ImagesApp.vue";
import CaptchaApp from "./CaptchaApp.vue";
import CalendarApp from "./CalendarApp.vue";
import SettingsApp from "./SettingsApp.vue";
import ClockApp from "./ClockApp.vue";
import AuditApp from "./AuditApp.vue";

// 应用注册表：桌面、Dock、快捷操作与详情页路由都从这里取，避免 Home.vue 重复维护。
export const apps = [
  { id: "audit", label: "网站验收", title: "网站验收", subtitle: "SEO · 图片 · 链接 · 表单", color: "is-teal", path: "M4 5h16v14H4zM8 9h8M8 13h5", onHome: true, inDock: true, quickLabel: "网站验收", component: AuditApp },
  {
    id: "wordpress",
    label: "WordPress",
    title: "WordPress",
    subtitle: "表单填充 · 结构检测",
    color: "is-blue",
    path: "M12 3c2.2 2.5 3.3 5.5 3.3 9S14.2 18.5 12 21c-2.2-2.5-3.3-5.5-3.3-9S9.8 5.5 12 3zM3 12a9 9 0 0018 0 9 9 0 00-18 0z",
    onHome: true,
    inDock: true,
    quickLabel: "检测页面",
    component: WordPressApp,
  },
  {
    id: "shopify",
    label: "Shopify",
    title: "Shopify",
    subtitle: "店铺识别 · 主题信息",
    color: "is-green",
    path: "",
    onHome: true,
    quickLabel: "识别店铺",
    component: ShopifyApp,
  },
  {
    id: "images",
    label: "图片尺寸",
    dockLabel: "图片",
    title: "图片尺寸",
    subtitle: "采集 · 导出 JSON / Excel",
    color: "is-orange",
    path: "M3 7a3 3 0 013-3h12a3 3 0 013 3v10a3 3 0 01-3 3H6a3 3 0 01-3-3V7zM3 16l5-5 3.5 3 2.5-2.5L21 16M9 9.5a1 1 0 11-2 0 1 1 0 012 0z",
    onHome: true,
    inDock: true,
    quickLabel: "采集图片",
    component: ImagesApp,
  },
  {
    id: "captcha",
    label: "验证码",
    title: "验证码",
    subtitle: "自动识别并填入当前页面",
    color: "is-indigo",
    path: "M4 8a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3V8zM7 14l2.5-3 2 2.5 1.5-1.5L17 14M9 10.5a1 1 0 11-2 0 1 1 0 012 0z",
    onHome: true,
    inDock: true,
    quickLabel: "识别验证码",
    component: CaptchaApp,
  },
  {
    id: "calendar",
    label: "日历",
    title: "日历",
    subtitle: "用任务清单替换新标签页",
    color: "is-red",
    path: "M4 7a3 3 0 013-3h10a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7zM8 3v4M16 3v4M4 10h16",
    onHome: true,
    quickLabel: "任务日历",
    component: CalendarApp,
  },
  {
    id: "settings",
    label: "设置",
    title: "设置",
    subtitle: "外观 · 通用 · 关于",
    color: "is-gray",
    path: "M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1",
    onHome: true,
    inDock: true,
    component: SettingsApp,
  },
  {
    id: "clock",
    label: "时钟",
    title: "时钟",
    subtitle: "世界时间",
    color: "is-teal",
    path: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3.2 2",
    onHome: true,
    component: ClockApp,
  },
];

export const homeApps = apps.filter((item) => item.onHome);
export const dockApps = apps.filter((item) => item.inDock);
export const quickActions = apps.filter((item) => item.quickLabel);

export function getApp(id) {
  return apps.find((item) => item.id === id) || null;
}
