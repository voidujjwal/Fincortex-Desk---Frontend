import type { NotificationType } from "./enums";
import type { Database, Json } from "./database";

export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type NotificationInsert = Database["public"]["Tables"]["notifications"]["Insert"];
export type NotificationUpdate = Database["public"]["Tables"]["notifications"]["Update"];

/** Push-notification payload created by backend. */
export interface CreateNotificationPayload {
  user_id: string;
  type: NotificationType;
  title: string;
  body?: string;
  data?: Json;
}