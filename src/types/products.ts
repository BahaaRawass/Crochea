import type { Tables } from "./generic";

type ProductsTable = Tables["Products"];

export type Product = ProductsTable["Row"];