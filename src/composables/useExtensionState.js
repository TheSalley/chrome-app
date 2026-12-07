import { reactive, ref } from "vue";
import { getStorage, setStorage } from "@/utils/index.js";
import { DEFAULT_FORM_DATA, FORM_DATA_KEY, normalizeFormData } from "@/utils/formData.js";

const NEW_TAB_TODO_KEY = "newTabTodo";
const CAPTCHA_AUTO_KEY = "captchaAutoFill";

// 所有应用共享同一份设置状态，避免 Home.vue 成为状态中转站。
const state = reactive({
  switchStatus: false,
  newTabTodo: false,
  captchaAutoFill: true,
});

const formData = reactive({ ...DEFAULT_FORM_DATA });
const saveError = ref("");

let loadPromise = null;
let formSaveTimer = null;

async function loadState() {
  const [switchRes, newTabRes, formRes, captchaAutoRes] = await Promise.all([
    getStorage("switchStatus"),
    getStorage(NEW_TAB_TODO_KEY),
    getStorage(FORM_DATA_KEY),
    getStorage(CAPTCHA_AUTO_KEY),
  ]);
  state.switchStatus = switchRes ?? false;
  state.newTabTodo = newTabRes ?? false;
  state.captchaAutoFill = captchaAutoRes ?? true;
  Object.assign(formData, normalizeFormData(formRes));
}

export function useExtensionState() {
  function ensureLoaded() {
    if (!loadPromise) loadPromise = loadState();
    return loadPromise;
  }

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

  async function updateSwitchStatus(value) {
    const previous = state.switchStatus;
    saveError.value = "";
    if (formSaveTimer) await saveFormData();
    state.switchStatus = value;
    if (!(await setStorage("switchStatus", value))) {
      state.switchStatus = previous;
      saveError.value = "设置保存失败，请重试";
    }
  }

  async function toggleNewTabTodo(value) {
    const previous = state.newTabTodo;
    state.newTabTodo = value;
    saveError.value = "";
    if (!(await setStorage(NEW_TAB_TODO_KEY, value))) {
      state.newTabTodo = previous;
      saveError.value = "设置保存失败，请重试";
    }
  }

  async function toggleCaptchaAutoFill(value) {
    const previous = state.captchaAutoFill;
    state.captchaAutoFill = value;
    saveError.value = "";
    if (!(await setStorage(CAPTCHA_AUTO_KEY, value))) {
      state.captchaAutoFill = previous;
      saveError.value = "设置保存失败，请重试";
    }
  }

  return {
    state,
    formData,
    saveError,
    ensureLoaded,
    saveFormData,
    scheduleSaveFormData,
    updateSwitchStatus,
    toggleNewTabTodo,
    toggleCaptchaAutoFill,
  };
}
