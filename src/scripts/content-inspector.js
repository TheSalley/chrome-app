function selectorFor(el) {
  if (!el || el.nodeType !== 1) return "";
  if (el.id) return "#" + CSS.escape(el.id);
  const parts = [];
  let node = el;
  while (node && node.nodeType === 1 && node !== document.documentElement) {
    let part = node.localName;
    if (node.classList?.length) part += [...node.classList].slice(0, 2).map((name) => "." + CSS.escape(name)).join("");
    const parent = node.parentElement;
    if (parent) {
      const peers = [...parent.children].filter((child) => child.localName === node.localName);
      if (peers.length > 1) part += ":nth-of-type(" + (peers.indexOf(node) + 1) + ")";
    }
    parts.unshift(part);
    if (parts.length >= 5) break;
    node = parent;
  }
  return parts.join(" > ");
}

function textOf(value, max = 500) { return String(value || "").replace(/\\s+/g, " ").trim().slice(0, max); }
function metaValue(name) { return document.querySelector('meta[name="' + name + '" i]')?.content?.trim() || ""; }
function propertyValue(name) { return document.querySelector('meta[property="' + name + '" i]')?.content?.trim() || ""; }

function collectLinks() {
  return [...document.querySelectorAll("a")].map((el) => {
    const href = (el.getAttribute("href") || "").trim();
    let url = "";
    try { url = href ? new URL(href, document.baseURI).href : ""; } catch {}
    let issue = "";
    if (!href) issue = "missing-href";
    else if (href === "#") issue = "placeholder";
    else if (url.startsWith(location.origin + location.pathname + "#")) {
      const id = decodeURIComponent(new URL(url).hash.slice(1));
      if (id && !document.getElementById(id)) issue = "missing-anchor";
    }
    return { text: textOf(el.innerText || el.getAttribute("aria-label"), 120), href, url, issue, selector: selectorFor(el), external: !!url && new URL(url).origin !== location.origin };
  });
}

export function inspectPage() {
  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((el) => ({ level: Number(el.tagName.slice(1)), text: textOf(el.innerText, 240), selector: selectorFor(el) }));
  const images = [...document.images].map((img) => { const r = img.getBoundingClientRect(); return { src: img.currentSrc || img.src || "", alt: img.getAttribute("alt"), width: img.naturalWidth || 0, height: img.naturalHeight || 0, displayWidth: Math.round(r.width), displayHeight: Math.round(r.height), loaded: img.complete && img.naturalWidth > 0, selector: selectorFor(img) }; });
  const links = collectLinks();
  const forms = [...document.querySelectorAll("input:not([type=hidden]),textarea,select")].map((el) => ({ tag: el.tagName.toLowerCase(), type: el.type || "", name: el.name || "", label: textOf(el.labels?.[0]?.innerText || el.getAttribute("aria-label") || el.placeholder, 120), selector: selectorFor(el) }));
  const scripts = [...document.scripts].map((s) => s.src).filter(Boolean); const counts = new Map(); scripts.forEach((s) => counts.set(s, (counts.get(s) || 0) + 1));
  const duplicates = [...counts].filter(([, count]) => count > 1).map(([src, count]) => ({ src, count }));
  const bodyText = textOf(document.body?.innerText, 50000).toLowerCase();
  const placeholders = ["lorem ipsum", "hello world", "your title here", "test@example.com", "sample text"].filter((term) => bodyText.includes(term));
  const nav = performance.getEntriesByType("navigation")[0];
  return { url: location.href, title: document.title || "", description: metaValue("description"), robots: metaValue("robots") || metaValue("googlebot"), canonical: document.querySelector('link[rel~="canonical"]')?.href || "", lang: document.documentElement.lang || "", viewport: document.querySelector('meta[name="viewport" i]')?.content || "", openGraph: { title: propertyValue("og:title"), description: propertyValue("og:description"), image: propertyValue("og:image") }, schemaScripts: document.querySelectorAll('script[type="application/ld+json"]').length, headings, images, links, forms, duplicates, placeholders, viewportSize: { width: innerWidth, height: innerHeight }, performance: nav ? { domContentLoaded: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), transferSize: nav.transferSize || 0 } : null };
}

export function inspectResources() { return { resources: performance.getEntriesByType("resource").map((e) => ({ url: e.name, type: e.initiatorType, duration: Math.round(e.duration), transferSize: e.transferSize || 0 })) }; }
