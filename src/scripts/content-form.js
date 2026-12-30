// 填充内容从设置页读取，未设置时使用默认值。
// 注意：content script 必须自包含，不能引用 Vite 拆分出的共享 chunk。
const FORM_DATA_KEY = "elementorFormData";
const DEFAULT_FORM_DATA = {
  text: "test",
  tel: "13800138000",
  email: "test@example.com",
  textarea: "This is test message",
};

function normalizeFormData(value) {
  const source = value && typeof value === "object" ? value : {};
  return {
    text: typeof source.text === "string" ? source.text : DEFAULT_FORM_DATA.text,
    tel: typeof source.tel === "string" ? source.tel : DEFAULT_FORM_DATA.tel,
    email: typeof source.email === "string" ? source.email : DEFAULT_FORM_DATA.email,
    textarea: typeof source.textarea === "string" ? source.textarea : DEFAULT_FORM_DATA.textarea,
  };
}

let formData = { ...DEFAULT_FORM_DATA };

function setFieldValue(el, value) {
  if (!el || el.value === value) return false;
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}

function shouldSkipField(el) {
  if (!el || !el.isConnected || el.disabled || el.readOnly) return true;
  const type = (el.type || "text").toLowerCase();
  if (["hidden", "submit", "button", "reset", "file", "password", "checkbox", "radio", "search"].includes(type)) {
    return true;
  }
  // 跳过 Elementor 蜜罐/多步骤表单中当前不可见的字段，避免误触反垃圾逻辑
  return el.getClientRects().length === 0;
}

function fillElementorForms() {
  const forms = document.querySelectorAll("form.elementor-form");
  if (!forms.length) return { filled: 0, error: "未找到 Elementor 表单" };
  let filled = 0;
  try {
    forms.forEach((form) => {
      const inputs = form.querySelectorAll("input, textarea");
      inputs.forEach((el) => {
        if (shouldSkipField(el)) return;
        if (el.value && el.value.trim()) return;

        if (el.name === "zendkee_captcha" || el.name === "anti_spam_captcha") {
          const group = el.closest(".elementor-field-group");
          const codeEl = group?.querySelector(".captcha_code");
          if (codeEl && setFieldValue(el, codeEl.textContent?.trim() || "")) filled++;
          return;
        }

        if (el.tagName === "TEXTAREA") {
          if (formData.textarea && setFieldValue(el, formData.textarea)) filled++;
          return;
        }

        const type = (el.type || "text").toLowerCase();
        if (type === "email") {
          if (formData.email && setFieldValue(el, formData.email)) filled++;
        } else if (type === "tel") {
          if (formData.tel && setFieldValue(el, formData.tel)) filled++;
        } else if (type === "text" || type === "url") {
          if (formData.text && setFieldValue(el, formData.text)) filled++;
        }
      });
    });
    return { filled, error: null };
  } catch (err) {
    console.error("表单填充异常", err);
    return { filled, error: String(err) };
  }
}

function website() {
  if (location.origin !== "https://download.ehaitech.com") return;

  const items = document.querySelectorAll(".layui-form-item");
  const codeEl = items[3]?.querySelector(".layui-input-inline");
  const target = items[4]?.querySelector("input");
  if (!codeEl || !target) return;

  const code = (codeEl.innerText || "").trim();
  if (code && target.value !== code) {
    target.value = code;
    target.dispatchEvent(new Event("input", { bubbles: true }));
    target.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

// 页面加载后根据开关状态自动填充；只填空白字段，避免覆盖用户输入
function debounce(fn, delay = 200) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

let autoFillObserver = null;
let autoFillStopTimer = null;
let autoFillEnabled = false;

function stopAutoFillWatcher() {
  if (autoFillObserver) autoFillObserver.disconnect();
  autoFillObserver = null;
  if (autoFillStopTimer) clearTimeout(autoFillStopTimer);
  autoFillStopTimer = null;
}

function startAutoFillWatcher() {
  if (!autoFillEnabled || autoFillObserver) return;

  const fill = debounce(() => {
    if (autoFillEnabled) fillElementorForms();
  }, 200);
  fill();

  autoFillObserver = new MutationObserver(() => {
    if (autoFillEnabled && document.querySelector("form.elementor-form")) fill();
  });
  autoFillObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style", "hidden"],
  });
  autoFillStopTimer = setTimeout(stopAutoFillWatcher, 15000);
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;
  if (changes[FORM_DATA_KEY]) {
    formData = normalizeFormData(changes[FORM_DATA_KEY].newValue);
  }
  if (changes.switchStatus) {
    autoFillEnabled = changes.switchStatus.newValue === true;
    if (autoFillEnabled) {
      chrome.storage.local.get([FORM_DATA_KEY], (result) => {
        formData = normalizeFormData(result[FORM_DATA_KEY]);
        startAutoFillWatcher();
      });
    } else {
      stopAutoFillWatcher();
    }
  }
});

chrome.storage.local.get(["switchStatus", FORM_DATA_KEY], (result) => {
  formData = normalizeFormData(result[FORM_DATA_KEY]);
  autoFillEnabled = result.switchStatus === true;
  if (autoFillEnabled) startAutoFillWatcher();
});
setTimeout(website, 2000);


export { fillElementorForms };
