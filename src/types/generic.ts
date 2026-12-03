import type { PostgrestError } from "@supabase/supabase-js";
import type { Database } from "../../database.types";

type PublicSchema = Database["public"];

export type Tables = PublicSchema["Tables"];

export type Data<T> =
  | { data: T; error: null }
  | { data: null; error: PostgrestError };
