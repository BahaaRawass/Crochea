import type { Data } from "../types/generic";
import type { LibraryDesign, LibraryKind, NewLibraryDesign } from "../types/library";
import { supabaseClient } from "../utils/supabase";

/** Designs per "Load more". */
export const LIBRARY_PAGE_SIZE = 8;

/** One page of Library designs, newest first (`kind` null = all of them), with the total count. */
export async function fetchLibraryDesigns(kind: LibraryKind | null, from: number) {
  let query = supabaseClient
    .from("LibraryDesigns")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + LIBRARY_PAGE_SIZE - 1);
  if (kind) query = query.eq("kind", kind);

  const { data, error, count } = await query;
  return { data: data as LibraryDesign[] | null, error, count: count ?? 0 };
}

/**
 * Put a new design in the Library. Call it from the AI generator and the
 * Customize page when someone creates or orders a design.
 */
export async function saveDesignToLibrary(design: NewLibraryDesign) {
  const data = (await supabaseClient
    .from("LibraryDesigns")
    .insert({
      kind: design.kind,
      title: design.title.trim(),
      image: design.image,
      prompt: design.prompt?.trim() || null,
      colors: design.colors ?? [],
      size: design.size ?? null,
      yarn: design.yarn ?? null,
      elements: design.elements?.trim() || null,
      product_id: design.productId ?? null,
      ordered: design.ordered ?? false,
      creator_name: design.creatorName?.trim() || "Guest",
    })
    .select()
    .single()) as Data<LibraryDesign>;

  return data;
}
