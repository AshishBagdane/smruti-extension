export interface Reminder {
  id: string;
  text: string;
  time: string; // HH:mm format or "every-hour"
  interval?: "once" | "daily" | "hourly";
  isActive: boolean;
  createdAt: number;
}

export type ReminderFormData = Omit<Reminder, "id" | "createdAt">;
