import type { Tables } from "./generic";

type CategoriesTable = Tables["Categories"];

export type Category = CategoriesTable["Row"];