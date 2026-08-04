import type { UiTheme } from "./enums";
import type { Database } from "./database";

export type Settings = Database["public"]["Tables"]["settings"]["Row"];
export type SettingsInsert = Database["public"]["Tables"]["settings"]["Insert"];
export type SettingsUpdate = Database["public"]["Tables"]["settings"]["Update"];

/** Settings update form payload from the UI. */
export interface SettingsFormPayload {
  theme: UiTheme;
  streaming_enabled: boolean;
  auto_scroll: boolean;
  markdown_enabled: boolean;
  email_notifications: boolean;
  timezone: string;
}