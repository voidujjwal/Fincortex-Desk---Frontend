import type { Database } from "./database";

export type Usage = Database["public"]["Tables"]["usage"]["Row"];
export type UsageInsert = Database["public"]["Tables"]["usage"]["Insert"];
export type UsageUpdate = Database["public"]["Tables"]["usage"]["Update"];