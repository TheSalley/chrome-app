// 检查页面 no-index 状态（合并 robots / googlebot / bingbot meta）
function getNoIndexStatus() {
  const metas = Array.from(document.querySelectorAll("meta[name]")).filter((meta) =>
    /^(robots|googlebot|bingbot)$/i.test(meta.getAttribute("name") || "")
  );
  const contents = metas.map((meta) => (meta.content || "").trim()).filter(Boolean);
  const content = contents.join(", ");
  const tokens = content.toLowerCase().split(/[\s,]+/);
  const noindex = tokens.includes("noindex") || tokens.includes("none");
  return {
    noindex,
    metaContent: content,
    hasMeta: metas.length > 0,
  };
}

function describeHiddenSection(el) {
  const parts = [el.tagName.toLowerCase()];
  const id = el.getAttribute("id");
  if (id) parts.push("#" + id);
  const cls = (el.className && typeof el.className === "string") ? el.className : "";
  const meaningful = cls.split(/\s+/).filter((c) => c && !c.startsWith("elementor-hidden-"));
  if (meaningful.length) parts.push("." + meaningful.slice(0, 3).join("."));
  return parts.join("");
}

// 返回隐藏元素的标识描述：tag + #id + 相关 class
function getHiddenSections(elements = findHiddenSectionEls()) {
  return elements.map(describeHiddenSection);
}

// ===== 隐藏板块页面标记（强制显示 + 黑色蒙层） =====
let hiddenMarkActive = false;

// 清除已添加的标记，恢复元素原始样式
function clearHiddenSectionMarks() {
  if (!hiddenMarkActive) return 0;
  const overlays = document.querySelectorAll(".wp-tools-hidden-mask");
  let cleared = 0;
  overlays.forEach((overlay) => {
    const el = overlay.parentElement;
    let orig = {};
    try {
      orig = overlay.dataset.origStyle ? JSON.parse(overlay.dataset.origStyle) : {};
    } catch (_) {
      orig = {};
    }
    if (el) {
      if (orig.display !== undefined) el.style.display = orig.display;
      if (orig.visibility !== undefined) el.style.visibility = orig.visibility;
      if (orig.opacity !== undefined) el.style.opacity = orig.opacity;
      if (orig.position !== undefined) el.style.position = orig.position;
    }
    overlay.remove();
    cleared++;
  });
  hiddenMarkActive = false;
  return cleared;
}

// 查找隐藏板块（同时包含 desktop 与 mobile 隐藏 class）
function findHiddenSectionEls() {
  return Array.from(
    document.querySelectorAll(".elementor-hidden-desktop.elementor-hidden-mobile")
  );
}

// 强制显示隐藏板块，并添加黑色蒙层
function markHiddenSections(hidden = findHiddenSectionEls()) {
  clearHiddenSectionMarks();
  hidden.forEach((el) => {
    // 记录原始 inline 样式以便恢复
    const orig = {
      display: el.style.display,
      visibility: el.style.visibility,
      opacity: el.style.opacity,
      position: el.style.position,
    };
    // 强制显示（覆盖 Elementor 媒体查询的隐藏规则）
    el.style.setProperty("display", "block", "important");
    el.style.setProperty("visibility", "visible", "important");
    el.style.setProperty("opacity", "1", "important");
    el.style.setProperty("position", "relative", "important");

    // 黑色蒙层遮罩
    const overlay = document.createElement("div");
    overlay.className = "wp-tools-hidden-mask";
    overlay.setAttribute("aria-hidden", "true");
    overlay.dataset.origStyle = JSON.stringify(orig);
    overlay.style.cssText =
      "position:absolute;inset:0;background:rgba(0,0,0,0.65);" +
      "z-index:999999;display:flex;align-items:center;justify-content:center;" +
      "pointer-events:none;border:2px dashed #ef4444;box-sizing:border-box;";

    const label = document.createElement("span");
    const tagName = el.tagName.toLowerCase(); const elId = el.getAttribute("id");
    label.textContent = "隐藏元素 " + tagName + (elId ? "#" + elId : "");
    label.style.cssText =
      "color:#fff;font-size:13px;font-weight:700;" +
      "background:rgba(220,38,38,0.85);padding:4px 10px;border-radius:6px;" +
      "box-shadow:0 2px 8px rgba(0,0,0,0.5);";

    overlay.appendChild(label);
    el.appendChild(overlay);
  });
  hiddenMarkActive = hidden.length > 0;
  return hidden.length;
}
// ===== H1 标签统计与页面标注 =====
let h1MarkActive = false;

// 清除 H1 标注
function clearH1Marks() {
  if (!h1MarkActive) return 0;
  const badges = document.querySelectorAll(".wp-tools-h1-badge");
  let cleared = 0;
  badges.forEach((badge) => {
    const el = badge.parentElement;
    let orig = {};
    try {
      orig = badge.dataset.orig ? JSON.parse(badge.dataset.orig) : {};
    } catch (_) {
      orig = { position: badge.dataset.origPos };
    }
    if (el) {
      if (orig.position !== undefined) el.style.position = orig.position;
      if (orig.outline !== undefined) el.style.outline = orig.outline;
      if (orig.outlineOffset !== undefined) el.style.outlineOffset = orig.outlineOffset;
    }
    badge.remove();
    cleared++;
  });
  h1MarkActive = false;
  return cleared;
}

// 统计页面 H1 标签信息（数量 + 文本 + 定位描述）
function getH1Info() {
  const h1s = Array.from(document.querySelectorAll("h1"));
  return {
    count: h1s.length,
    items: h1s.map((el, index) => {
      const text = Array.from(el.childNodes)
        .filter((node) => !(node.nodeType === 1 && node.classList.contains("wp-tools-h1-badge")))
        .map((node) => node.textContent || "")
        .join("")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80);
      const elId = el.getAttribute("id");
      const cls = typeof el.className === "string" ? el.className.trim() : "";
      const meaningful = cls.split(/\s+/).filter((c) => c && !c.startsWith("elementor-hidden-"));
      const clsDesc = meaningful.length ? "." + meaningful.slice(0, 3).join(".") : "";
      return {
        index: index + 1,
        text,
        desc: "h1" + (elId ? "#" + elId : "") + clsDesc,
      };
    }),
  };
}

// 在每个 H1 上添加醒目标注（橙色虚线高亮框 + 大号角标）
function markH1Tags() {
  clearH1Marks();
  const h1s = Array.from(document.querySelectorAll("h1"));
  h1s.forEach((el, index) => {
    const badge = document.createElement("span");
    badge.className = "wp-tools-h1-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.dataset.orig = JSON.stringify({
      position: el.style.position,
      outline: el.style.outline,
      outlineOffset: el.style.outlineOffset,
    });
    if (getComputedStyle(el).position === "static") {
      el.style.position = "relative";
    }
    el.style.setProperty("outline", "3px dashed #ff7a00", "important");
    el.style.setProperty("outline-offset", "3px", "important");

    badge.style.cssText =
      "position:absolute;top:4px;right:4px;z-index:2147483647;" +
      "background:#ff6a00;color:#fff;font-size:13px;font-weight:800;" +
      "padding:5px 12px;border-radius:8px;border:2px solid #fff;" +
      "letter-spacing:0.5px;line-height:1.2;box-shadow:0 3px 10px rgba(0,0,0,0.45);" +
      "pointer-events:none;user-select:none;";
    badge.textContent = "H1 #" + (index + 1);
    el.appendChild(badge);
  });
  h1MarkActive = h1s.length > 0;
  return h1s.length;
}


function checkWpPage(mark = false) {
  const noIndex = getNoIndexStatus();
  const hiddenElements = findHiddenSectionEls();
  const hiddenSections = getHiddenSections(hiddenElements);
  const h1 = getH1Info();
  if (mark) {
    markHiddenSections(hiddenElements);
    markH1Tags();
  }
  return {
    ok: true,
    noIndex,
    hiddenSections,
    marked: hiddenMarkActive ? hiddenElements.length : 0,
    hiddenMarked: hiddenMarkActive,
    h1,
    h1Marked: h1MarkActive,
  };
}


export { checkWpPage, findHiddenSectionEls, markHiddenSections, markH1Tags, getH1Info, clearHiddenSectionMarks, clearH1Marks };
export function getMarkStatus() { return { hiddenMarked: hiddenMarkActive, h1Marked: h1MarkActive }; }
