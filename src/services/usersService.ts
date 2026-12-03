import type { Data } from "../types/generic";
import type { NewUser, User } from "../types/users";
import { supabaseClient } from "../utils/supabase";

export async function fetchUsers() {
  const data = (await supabaseClient.from("Users").select("*")) as Data<User[]>;

  return data;
}

export async function addUser(user: NewUser) {
  const data = (await supabaseClient
    .from("Users")
    .insert(user)
    .select("*")
    .single()) as Data<User[]>;

  return data;
}
