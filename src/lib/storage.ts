/// <reference types="chrome"/>
import { Reminder } from "@/types/reminder";

const STORAGE_KEY = "focus-flow-reminders";

export const storage = {
  // Get all reminders
  async getReminders(): Promise<Reminder[]> {
    // Check if we're in extension context
    if (typeof chrome !== "undefined" && chrome.storage) {
      const result = await chrome.storage.local.get(STORAGE_KEY);
      return result[STORAGE_KEY] || [];
    }
    // Fallback to localStorage for dev
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Save a new reminder
  async saveReminder(
    reminder: Omit<Reminder, "id" | "createdAt">
  ): Promise<Reminder> {
    const reminders = await this.getReminders();
    const newReminder: Reminder = {
      ...reminder,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    reminders.push(newReminder);

    // Save to storage
    if (typeof chrome !== "undefined" && chrome.storage) {
      await chrome.storage.local.set({ [STORAGE_KEY]: reminders });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    }

    return newReminder;
  },

  // Update a reminder
  async updateReminder(id: string, updates: Partial<Reminder>): Promise<void> {
    const reminders = await this.getReminders();
    const index = reminders.findIndex((r) => r.id === id);
    if (index !== -1) {
      reminders[index] = { ...reminders[index], ...updates };

      if (typeof chrome !== "undefined" && chrome.storage) {
        await chrome.storage.local.set({ [STORAGE_KEY]: reminders });
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
      }
    }
  },

  // Delete a reminder
  async deleteReminder(id: string): Promise<void> {
    const reminders = await this.getReminders();
    const filtered = reminders.filter((r) => r.id !== id);

    if (typeof chrome !== "undefined" && chrome.storage) {
      await chrome.storage.local.set({ [STORAGE_KEY]: filtered });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    }
  },

  // Toggle reminder active state
  async toggleReminder(id: string): Promise<void> {
    const reminders = await this.getReminders();
    const reminder = reminders.find((r) => r.id === id);
    if (reminder) {
      reminder.isActive = !reminder.isActive;

      if (typeof chrome !== "undefined" && chrome.storage) {
        await chrome.storage.local.set({ [STORAGE_KEY]: reminders });
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
      }
    }
  },
};
