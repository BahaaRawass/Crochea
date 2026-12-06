/*
 * The AR page and its 3D model are only downloaded when needed. As soon as a
 * visitor points at (or touches) a "View in your room" link, start fetching
 * them in the background, so the page opens at once when they click.
 */
const started = new Set<string>();

export function preloadArPage(modelUrl?: string | null) {
  if (!started.has("page")) {
    started.add("page");
    import("../../pages/ARPage").catch(() => started.delete("page"));
  }
  if (modelUrl && !started.has(modelUrl)) {
    started.add(modelUrl);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "fetch";
    link.href = modelUrl;
    document.head.appendChild(link);
  }
}
