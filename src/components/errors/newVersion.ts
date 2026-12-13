/*
 * Pages like AR are downloaded only when opened. Each site update renames
 * those files, so a tab opened before an update asks for a file that no
 * longer exists. Reloading the page once picks up the new version.
 */
const RELOAD_KEY = "crochea:reloaded-for-update";

/** True when a page's code could not be downloaded. */
export function isOldVersionError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk|Unable to preload CSS/i.test(
    message,
  );
}

/** Reloads the page, at most once a minute so a real outage cannot loop. Returns true if it reloads. */
export function reloadForNewVersion() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
