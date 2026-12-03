import type { Tables } from "./generic";

type UsersTable = Tables["Users"];

export type User = UsersTable["Row"];

export type NewUser = UsersTable["Insert"];