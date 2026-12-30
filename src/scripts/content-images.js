// 判断是否为 SVG 图片（忽略 .svg 地址与 SVG data URI）
function isSvgImage(src) {
  if (!src) return false;
  if (src.startsWith("data:image/svg+xml")) return true;
  try {
    const pathname = new URL(src).pathname || "";
    return /\.svg$/i.test(pathname);
  } catch {
    return /\.svg(\?|#|$)/i.test(src);
  }
}

// 元素是否位于 Elementor 的页头/页脚模板内（采集图片尺寸时忽略）
function isInHeaderOrFooter(el) {
  if (!el) return false;
  return !!el.closest('[data-elementor-type="header"], [data-elementor-type="footer"]');
}

// 查找图片所属的最外层 Elementor 板块（section / container）
function findOuterElementorBlock(img) {
  const selector = '.elementor-section, [data-element_type="container"]';
  let current = img.closest(selector);
  if (!current) return "";
  let outer = current;
  while (current) {
    outer = current;
    current = current.parentElement ? current.parentElement.closest(selector) : null;
  }
  return outer.getAttribute("data-id") || "";
}

// 解析 background-image 中的 url(...) 列表（忽略 SVG）
function parseBackgroundUrls(bgValue, baseUrl = document.baseURI) {
  const urls = [];
  const regex = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]+))\s*\)/g;
  let match;
  while ((match = regex.exec(bgValue))) {
    let url = match[1] || match[2] || match[3];
    if (!url || url.startsWith("#")) continue;
    try {
      url = new URL(url, baseUrl).href;
    } catch {
      // 保留原始值，后续加载会自行失败
    }
    if (!isSvgImage(url)) urls.push(url);
  }
  return urls;
}

// 采集上限：最多 500 条记录
const MAX_IMAGES = 500;

// 从样式表规则 + 内联样式中收集背景图片任务。
// 直接扫描 CSS 规则中的 background-image: url(...)，不受页面元素数量限制，
// 可覆盖 Elementor post-*.css 等外部样式表生成的背景图。
function findBackgroundTasks() {
  const tasks = [];
  // 同一元素 + 同一 URL 只保留一次（样式表扫描与内联样式兜底会重复命中）
  const seenByElement = new WeakMap();

  const tryAdd = (el, urls) => {
    if (tasks.length >= MAX_IMAGES) return;
    // 忽略页头/页脚模板内的背景图
    if (isInHeaderOrFooter(el)) return;
    let seen = seenByElement.get(el);
    if (!seen) {
      seen = new Set();
      seenByElement.set(el, seen);
    }
    for (const url of new Set(urls)) {
      if (tasks.length >= MAX_IMAGES) break;
      if (seen.has(url)) continue;
      seen.add(url);
      tasks.push({ el, url });
    }
  };

  // 递归遍历规则（处理 @media / @supports 嵌套）
  const walkRules = (rules, baseUrl) => {
    if (!rules) return;
    for (const rule of rules) {
      if (!rule) continue;
      if (tasks.length >= MAX_IMAGES) return;
      // 部分规则（CSSStyleRule 等）访问 cssRules 会抛 SecurityError，需安全判断
      let nested = null;
      try {
        nested = rule.cssRules;
      } catch {
        nested = null;
      }
      if (nested && nested.length > 0) {
        walkRules(nested, baseUrl);
      }

      // @import 规则的资源基准是它自己的 href，而不是外层样式表
      let imported = null;
      try {
        imported = rule.styleSheet;
      } catch {
        imported = null;
      }
      if (imported && imported.cssRules) {
        try {
          walkRules(imported.cssRules, imported.href || baseUrl);
        } catch {
          // 跨域导入的样式表无法读取，跳过
        }
      }

      const bg = rule.style ? rule.style.backgroundImage : "";
      if (!bg || !bg.includes("url(")) continue;
      const urls = parseBackgroundUrls(bg, baseUrl);
      if (!urls.length) continue;

      const selector = rule.selectorText || "";
      const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
      for (const part of parts) {
        // 去掉伪元素部分，避免 querySelectorAll 抛错
        const base = part
          .replace(/::?(before|after|first-line|first-letter|backdrop|placeholder|selection)(\([^)]*\))?/gi, "")
          .trim();
        if (!base) continue;
        try {
          const els = document.querySelectorAll(base);
          for (const el of els) {
            if (tasks.length >= MAX_IMAGES) return;
            tryAdd(el, urls);
          }
        } catch {
          // 无法解析的选择器跳过
        }
      }
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      walkRules(sheet.cssRules, sheet.href || document.baseURI);
    } catch {
      // 跨域样式表无法读取 cssRules，跳过
    }
  }

  // 内联 background 样式兜底（计算样式，含伪元素）
  const inlineEls = document.querySelectorAll('[style*="background"]');
  for (const el of inlineEls) {
    if (tasks.length >= MAX_IMAGES) break;
    const urls = [];
    for (const pseudo of ["", "::before", "::after"]) {
      const style = getComputedStyle(el, pseudo || null);
      urls.push(...parseBackgroundUrls(style.backgroundImage));
    }
    tryAdd(el, urls);
  }

  return tasks;
}

// 异步获取图片原始尺寸（失败或超时返回 null）
function loadNaturalSize(src, timeout = 8000) {
  return new Promise((resolve) => {
    const img = new Image();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(
        img.naturalWidth && img.naturalHeight
          ? { w: img.naturalWidth, h: img.naturalHeight }
          : null
      );
    };
    img.onload = finish;
    img.onerror = finish;
    setTimeout(finish, timeout);
    img.src = src;
  });
}

// 限制背景图尺寸探测的并发数，避免一次性发起数百个图片请求。
async function loadNaturalSizes(urls, concurrency = 8) {
  const list = Array.from(urls);
  const result = new Map();
  let next = 0;

  const worker = async () => {
    while (next < list.length) {
      const url = list[next++];
      result.set(url, await loadNaturalSize(url));
    }
  };

  const workerCount = Math.min(concurrency, list.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return result;
}

// 统一构造图片条目（尺寸取整到 10px，状态判断用原始值）
function buildImageItem({ src, moduleId, alt, rect, naturalWidth, naturalHeight, type }) {
  const rawWidth = rect.width;
  const rawHeight = rect.height;
  const displayWidth = rawWidth > 0 ? Math.max(10, Math.round(rawWidth / 10) * 10) : 0;
  const displayHeight = rawHeight > 0 ? Math.max(10, Math.round(rawHeight / 10) * 10) : 0;

  let status = "normal";
  if (!naturalWidth || !naturalHeight) {
    status = "unloaded"; // 未加载完成或加载失败
  } else if (rawWidth <= 0 || rawHeight <= 0) {
    status = "hidden"; // 未显示（隐藏/不可见）
  } else {
    const ratio = naturalWidth / rawWidth;
    if (ratio > 1.05) {
      status = "downscaled"; // 原始尺寸大于显示尺寸（被缩小）
    } else if (ratio < 0.95) {
      status = "upscaled"; // 显示尺寸大于原始尺寸（被放大）
    }
  }

  return {
    src,
    moduleId,
    alt: alt || "",
    displayWidth,
    displayHeight,
    naturalWidth,
    naturalHeight,
    status,
    type,
  };
}

// 收集页面图片的真实尺寸信息（忽略 SVG）：<img> 标签 + CSS 背景图片
// 去重口径：同一模块（最外层 Elementor 板块）内，相同图片 URL 只保留一条；
// 不同模块中的相同图片仍分别统计。
async function collectImageSizes() {
  const list = [];
  const seenKeys = new Set(); // "moduleId\u0000src" 组合，模块内按 URL 去重
  const addItem = (item) => {
    if (list.length >= MAX_IMAGES) return;
    const key = (item.moduleId || "") + "\u0000" + (item.src || "");
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    list.push(item);
  };

  // 1) <img> 标签（忽略 SVG 与页头/页脚模板内的图片）
  const images = Array.from(document.images).filter(
    (img) =>
      !isSvgImage(img.currentSrc || img.src || "") && !isInHeaderOrFooter(img)
  );
  for (const img of images) {
    if (list.length >= MAX_IMAGES) break;
    addItem(
      buildImageItem({
        src: img.currentSrc || img.src || "",
        moduleId: findOuterElementorBlock(img),
        alt: img.alt || "",
        rect: img.getBoundingClientRect(),
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        type: "img",
      })
    );
  }

  // 2) CSS 背景图片：全量扫描元素自身与伪元素的背景图
  const bgTasks = findBackgroundTasks();
  const seenUrls = new Set(bgTasks.map((task) => task.url));

  // 限制并发加载所有不重复背景图的原始尺寸
  const sizeCache = await loadNaturalSizes(seenUrls);

  for (const { el, url } of bgTasks) {
    if (list.length >= MAX_IMAGES) break;
    const natural = sizeCache.get(url);
    addItem(
      buildImageItem({
        src: url,
        moduleId: findOuterElementorBlock(el),
        alt: "",
        rect: el.getBoundingClientRect(),
        naturalWidth: natural?.w || 0,
        naturalHeight: natural?.h || 0,
        type: "bg",
      })
    );
  }

  return { total: list.length, list };
}


export { collectImageSizes };
