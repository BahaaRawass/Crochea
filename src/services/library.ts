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
 * Share a design to the Library. Needs a signed-in person: the database fills
 * in who shared it (their display name) and checks the picture is theirs.
 */
export async function saveDesignToLibrary(design: NewLibraryDesign) {
  const data = (await supabaseClient
    .from("LibraryDesigns")
    .insert({
      kind: design.kind,
      title: design.title.trim(),
      description: design.description?.trim() || null,
      image: design.image,
      prompt: design.prompt?.trim() || null,
      colors: design.colors ?? [],
      size: design.size ?? null,
      yarn: design.yarn ?? null,
      elements: design.elements?.trim() || null,
      product_id: design.productId ?? null,
      is_public: true,
      // Replaced by the database with the signed-in person's id and name.
      user_id: (await supabaseClient.auth.getUser()).data.user?.id ?? null,
    })
    .select()
    .single()) as Data<LibraryDesign>;

  return data;
}

/** Uploads a picture to the person's own folder of the public "designs" bucket and returns its address. */
export async function uploadDesignImage(image: Blob, folder: "library" | "cart") {
  const { data: auth } = await supabaseClient.auth.getUser();
  const userId = auth.user?.id;
  if (!userId) return { url: null, error: new Error("Sign in first") };

  const type = image.type || "image/png";
  const extension = type === "image/webp" ? "webp" : type === "image/jpeg" ? "jpg" : "png";
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabaseClient.storage.from("designs").upload(path, image, { contentType: type, upsert: false });
  if (error) return { url: null, error };
  return { url: supabaseClient.storage.from("designs").getPublicUrl(path).data.publicUrl, error: null };
}

/** The signed-in person's display name, as it will be shown on their designs. */
export async function fetchMyDisplayName() {
  const { data: auth } = await supabaseClient.auth.getUser();
  const user = auth.user;
  if (!user) return null;
  const { data } = await supabaseClient.from("Users").select("display_name").eq("id", user.id).maybeSingle();
  const fromMetadata = typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "";
  return data?.display_name?.trim() || fromMetadata.trim() || user.email?.split("@")[0] || "Crochea friend";
}
