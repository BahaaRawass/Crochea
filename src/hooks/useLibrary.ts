import { useCallback, useEffect, useState } from "react";
import { fetchLibraryDesigns } from "../services/library";
import type { LibraryDesign, LibraryKind } from "../types/library";

type LibraryList = { designs: LibraryDesign[]; total: number };

// Lists already loaded during this visit, per filter ("all", "ai", "custom").
const cache = new Map<string, LibraryList>();
const keyOf = (kind: LibraryKind | null) => kind ?? "all";

/** Forget loaded lists, e.g. after a new design was saved, so the Library shows it. */
export function refreshLibrary() {
  cache.clear();
}

/** Library designs for a filter (`null` = all), newest first, loaded 8 at a time. */
export function useLibrary(kind: LibraryKind | null) {
  const key = keyOf(kind);
  const [state, setState] = useState(() => ({ key, list: cache.get(key) ?? null, error: "", loadingMore: false }));

  // Another filter: show its cached list at once, or nothing until it loads.
  if (state.key !== key) {
    setState({ key, list: cache.get(key) ?? null, error: "", loadingMore: false });
  }

  useEffect(() => {
    if (cache.has(key)) return;
    let ignore = false;

    fetchLibraryDesigns(kind, 0).then(({ data, error, count }) => {
      if (ignore) return;
      if (error || !data) {
        console.error("Error fetching the library:\n", error);
        setState((current) => ({ ...current, error: "An Error has occurred while fetching the library" }));
        return;
      }
      const list = { designs: data, total: count };
      cache.set(key, list);
      setState({ key, list, error: "", loadingMore: false });
    });

    return () => {
      ignore = true;
    };
  }, [key, kind]);

  const list = state.key === key ? state.list : null;

  const loadMore = useCallback(async () => {
    const current = cache.get(key);
    if (!current || current.designs.length >= current.total) return;
    setState((value) => ({ ...value, loadingMore: true }));

    const { data, error, count } = await fetchLibraryDesigns(kind, current.designs.length);
    if (error || !data) {
      console.error("Error fetching more designs:\n", error);
      setState((value) => ({ ...value, loadingMore: false, error: "Could not load more designs, please try again" }));
      return;
    }
    // Skip any design already shown (new ones may have been added meanwhile).
    const seen = new Set(current.designs.map((design) => design.id));
    const next = { designs: [...current.designs, ...data.filter((design) => !seen.has(design.id))], total: count };
    cache.set(key, next);
    setState((value) => (value.key === key ? { key, list: next, error: "", loadingMore: false } : value));
  }, [key, kind]);

  return {
    Designs: list?.designs ?? [],
    Total: list?.total ?? 0,
    Loading: !list && !state.error,
    LoadingMore: state.loadingMore,
    HasMore: !!list && list.designs.length < list.total,
    Error: state.error,
    loadMore,
  };
}
