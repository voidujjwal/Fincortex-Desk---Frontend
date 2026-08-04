import type { Database } from "./database";

export type WatchlistItem = Database["public"]["Tables"]["watchlist"]["Row"];
export type WatchlistInsert = Database["public"]["Tables"]["watchlist"]["Insert"];
export type WatchlistUpdate = Database["public"]["Tables"]["watchlist"]["Update"];

/** Add-to-watchlist request from the UI. */
export interface AddToWatchlistPayload {
  ticker: string;
  company_name?: string;
  market?: string;
}