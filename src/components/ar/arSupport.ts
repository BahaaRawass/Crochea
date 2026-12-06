/*
 * Which "View in your room" each device gets:
 * - iPhone / iPad (Safari): Apple's AR Quick Look with the .usdz file.
 * - Android phones whose Chrome supports WebXR: AR inside Chrome (startWebXR).
 * - Other Android phones: Google's AR viewer (Scene Viewer) through an app link.
 * - Laptops and computers: no camera AR, so the page points to the QR code.
 */
export type ArMethod = "quick-look" | "webxr" | "scene-viewer" | "none";

export function isAndroid() {
  return /android/i.test(navigator.userAgent);
}

/** Safari on iPhone / iPad can open .usdz files in AR Quick Look. */
export function supportsQuickLook() {
  return document.createElement("a").relList.supports("ar");
}

async function supportsWebXR() {
  try {
    return Boolean(navigator.xr && (await navigator.xr.isSessionSupported("immersive-ar")));
  } catch {
    return false;
  }
}

export async function detectArMethod(hasIosModel: boolean): Promise<ArMethod> {
  if (hasIosModel && supportsQuickLook()) return "quick-look";
  if (await supportsWebXR()) return "webxr";
  if (isAndroid()) return "scene-viewer";
  return "none";
}

/** Full address of a file on this site (AR apps need the whole address). */
export function absoluteUrl(path: string) {
  return new URL(path, window.location.href).href;
}

/** Opens Google's AR viewer app with the model; falls back to this page if the app is missing. */
export function sceneViewerLink(modelUrl: string, title: string) {
  const file = encodeURIComponent(absoluteUrl(modelUrl));
  const fallback = encodeURIComponent(`${window.location.href.split("#")[0]}#ar-unavailable`);
  return (
    `intent://arvr.google.com/scene-viewer/1.0?file=${file}&mode=ar_preferred&resizable=false` +
    `&title=${encodeURIComponent(title)}` +
    `#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;` +
    `S.browser_fallback_url=${fallback};end;`
  );
}

/** Opens the .usdz file in AR Quick Look (iPhone). Safari only does this for a link with rel="ar" holding an image. */
export function openQuickLook(iosModelUrl: string) {
  const link = document.createElement("a");
  link.rel = "ar";
  link.href = absoluteUrl(iosModelUrl);
  link.style.display = "none";
  link.appendChild(document.createElement("img"));
  document.body.appendChild(link);
  link.click();
  link.remove();
}
