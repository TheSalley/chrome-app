import { fillElementorForms } from "./content-form.js";
import { collectImageSizes } from "./content-images.js";
import { checkWpPage, findHiddenSectionEls, markHiddenSections, markH1Tags, getH1Info, clearHiddenSectionMarks, clearH1Marks, getMarkStatus } from "./content-wordpress.js";
import { grabCaptchaImage, fillCaptchaInput } from "./content-captcha.js";
import { handleShopifyMessage } from "./content-shopify.js";
import { inspectPage, inspectResources } from "./content-inspector.js";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "popupOpened") {
    const shouldFill = message.data?.isChecked === true;
    if (shouldFill) {
      const result = fillElementorForms();
      sendResponse({ ok: true, filled: result.filled, error: result.error });
    } else {
      sendResponse({ ok: true, filled: 0 });
    }
    return false;
  }
  if (message.action === "collectImages") {
    collectImageSizes()
      .then((result) => {
        sendResponse({ ok: true, ...result });
      })
      .catch((err) => {
        console.error("collectImages 采集失败", err);
        sendResponse({ ok: false, error: String(err?.message || err) });
      });
    return true;
  }
  if (message.action === "checkWp") {
    sendResponse(checkWpPage(message.mark === true));
    return false;
  }
  if (message.action === "markHiddenSections") {
    const hidden = findHiddenSectionEls();
    sendResponse({
      ok: true,
      marked: markHiddenSections(hidden),
      hiddenMarked: getMarkStatus().hiddenMarked,
    });
    return false;
  }
  if (message.action === "markH1") {
    const count = markH1Tags();
    sendResponse({ ok: true, h1Marked: count > 0, h1: getH1Info() });
    return false;
  }
  if (message.action === "checkH1") {
    const h1 = getH1Info();
    let h1Marked = getMarkStatus().h1Marked;
    if (message.mark === true) h1Marked = markH1Tags() > 0;
    sendResponse({ ok: true, h1, h1Marked });
    return false;
  }
  if (message.action === "getMarkStatus") {
    sendResponse({ ok: true, ...getMarkStatus() });
    return false;
  }
  if (message.action === "clearHiddenMarks") {
    sendResponse({ ok: true, cleared: clearHiddenSectionMarks() });
    return false;
  }
  if (message.action === "clearH1Marks") {
    sendResponse({ ok: true, cleared: clearH1Marks() });
    return false;
  }
  if (message.action === "grabCaptcha") {
    grabCaptchaImage()
      .then((result) => sendResponse(result))
      .catch((err) => sendResponse({ ok: false, error: String(err?.message || err) }));
    return true;
  }
  if (message.action === "fillCaptcha") {
    try {
      sendResponse(fillCaptchaInput(String(message.code || "")));
    } catch (err) {
      sendResponse({ ok: false, error: String(err?.message || err) });
    }
    return false;
  }
  if (message.action === "inspectPage") {
    sendResponse({ ok: true, ...inspectPage() });
    return false;
  }
  if (message.action === "inspectResources") {
    sendResponse({ ok: true, ...inspectResources() });
    return false;
  }
  return handleShopifyMessage(message, sendResponse);
});
