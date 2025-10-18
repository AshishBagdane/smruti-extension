/// <reference types="chrome"/>

console.log("🚀 Focus Flow background service worker loaded");

const STORAGE_KEY = "focus-flow-reminders";

interface Reminder {
  id: string;
  text: string;
  time: string;
  interval?: "once" | "daily" | "hourly";
  isActive: boolean;
  createdAt: number;
}

async function handleSnooze(reminderId: string, snoozeMinutes: number) {
  console.log(
    `⏰ Snoozing reminder ${reminderId} for ${snoozeMinutes} minutes`
  );

  // Get the reminder
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === reminderId);

  if (!reminder) {
    console.log("⚠️ Reminder not found for snooze");
    return;
  }

  // Create a snooze alarm
  const snoozeAlarmName = `snooze-${reminderId}`;
  await chrome.alarms.create(snoozeAlarmName, {
    delayInMinutes: snoozeMinutes,
  });

  console.log(
    `✅ Snooze alarm created: ${snoozeAlarmName} for ${snoozeMinutes} minutes`
  );
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener(
  (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    message: any,
    sender: chrome.runtime.MessageSender,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sendResponse: (response?: any) => void
  ) => {
    if (message.type === "SNOOZE_REMINDER") {
      handleSnooze(message.reminderId, message.snoozeMinutes);
      sendResponse({ success: true });
    }
    return true;
  }
);

chrome.runtime.onInstalled.addListener(() => {
  console.log("✅ Focus Flow installed");
  scheduleAllReminders();
});

chrome.storage.onChanged.addListener(
  (
    changes: { [key: string]: chrome.storage.StorageChange },
    area: chrome.storage.AreaName
  ) => {
    if (area === "local" && changes[STORAGE_KEY]) {
      console.log("📝 Reminders updated, rescheduling...");
      scheduleAllReminders();
    }
  }
);

async function handleSnoozeAlarm(reminderId: string) {
  console.log("⏰ Snooze alarm triggered for:", reminderId);

  // Get the reminder
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === reminderId);

  if (!reminder) {
    console.log("⚠️ Reminder not found");
    return;
  }

  // Show the reminder again (reuse existing logic)
  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });

    const accessibleTabs = tabs.filter(
      (tab) =>
        tab.url &&
        !tab.url.startsWith("chrome://") &&
        !tab.url.startsWith("chrome-extension://") &&
        !tab.url.startsWith("edge://") &&
        !tab.url.startsWith("about:")
    );

    if (accessibleTabs.length === 0) {
      showNotification(reminder);
      return;
    }

    const activeTab = accessibleTabs.find((tab) => tab.active);
    const targetTab = activeTab || accessibleTabs[0];

    if (!targetTab.id) {
      showNotification(reminder);
      return;
    }

    const tabId = targetTab.id;

    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content/content.js"],
    });

    await new Promise((resolve) => setTimeout(resolve, 500));

    await chrome.tabs.sendMessage(tabId, {
      type: "SHOW_REMINDER",
      reminder: reminder,
    });

    await chrome.tabs.update(tabId, { active: true });
  } catch (err) {
    console.error("❌ Error showing snoozed reminder:", err);
    showNotification(reminder);
  }
}

chrome.alarms.onAlarm.addListener((alarm: chrome.alarms.Alarm) => {
  console.log("⏰ Alarm triggered:", alarm.name);

  // Check if it's a snooze alarm
  if (alarm.name.startsWith("snooze-")) {
    const reminderId = alarm.name.replace("snooze-", "");
    handleSnoozeAlarm(reminderId);
  } else {
    handleAlarm(alarm);
  }
});

async function scheduleAllReminders() {
  await chrome.alarms.clearAll();
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];

  reminders.forEach((reminder) => {
    if (reminder.isActive) {
      scheduleReminder(reminder);
    }
  });

  console.log(
    `📅 Scheduled ${reminders.filter((r) => r.isActive).length} reminders`
  );
}

function scheduleReminder(reminder: Reminder) {
  const [hours, minutes] = reminder.time.split(":").map(Number);
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  if (
    scheduledTime.getTime() <= now.getTime() &&
    reminder.interval !== "hourly"
  ) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  const delayInMinutes =
    (scheduledTime.getTime() - now.getTime()) / (1000 * 60);

  if (reminder.interval === "hourly") {
    chrome.alarms.create(reminder.id, {
      delayInMinutes: Math.max(1, delayInMinutes % 60),
      periodInMinutes: 60,
    });
  } else if (reminder.interval === "daily") {
    chrome.alarms.create(reminder.id, {
      delayInMinutes: Math.max(1, delayInMinutes),
      periodInMinutes: 24 * 60,
    });
  } else {
    chrome.alarms.create(reminder.id, {
      delayInMinutes: Math.max(1, delayInMinutes),
    });
  }

  console.log(
    `⏰ Scheduled "${reminder.text}" for ${reminder.time} (${
      reminder.interval || "once"
    })`
  );
}

async function handleAlarm(alarm: chrome.alarms.Alarm) {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === alarm.name);

  if (!reminder || !reminder.isActive) {
    console.log("⚠️ Reminder not found or inactive, skipping");
    return;
  }

  console.log("🔔 Showing reminder:", reminder.text);

  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });

    const accessibleTabs = tabs.filter(
      (tab) =>
        tab.url &&
        !tab.url.startsWith("chrome://") &&
        !tab.url.startsWith("chrome-extension://") &&
        !tab.url.startsWith("edge://") &&
        !tab.url.startsWith("about:")
    );

    if (accessibleTabs.length === 0) {
      console.log("⚠️ No accessible tabs, creating new one");

      try {
        const newTab = await chrome.tabs.create({
          url: "https://www.google.com",
          active: true,
        });

        if (!newTab.id) {
          console.log("❌ Failed to create tab");
          showNotification(reminder);
          return;
        }

        console.log(`📤 Created tab ${newTab.id}, waiting for load...`);
        await new Promise((resolve) => setTimeout(resolve, 2000));

        await chrome.scripting.executeScript({
          target: { tabId: newTab.id },
          files: ["content/content.js"],
        });

        console.log("✅ Content script injected into new tab");
        await new Promise((resolve) => setTimeout(resolve, 100));

        await chrome.tabs.sendMessage(newTab.id, {
          type: "SHOW_REMINDER",
          reminder: reminder,
        });

        console.log("✅ Message sent to new tab");
      } catch (err) {
        console.error("❌ Error creating tab:", err);
        showNotification(reminder);
      }

      if (reminder.interval === "once") {
        reminder.isActive = false;
        await chrome.storage.local.set({ [STORAGE_KEY]: reminders });
        console.log("📝 Deactivated one-time reminder");
      }

      return;
    }

    const activeTab = accessibleTabs.find((tab) => tab.active);
    const targetTab = activeTab || accessibleTabs[0];

    if (!targetTab.id) {
      console.log("⚠️ No valid tab ID");
      showNotification(reminder);
      return;
    }

    const tabId = targetTab.id;
    console.log(`📤 Injecting into tab ${tabId}: ${targetTab.url}`);

    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content/content.js"],
    });

    console.log("✅ Content script injected, waiting for initialization...");

    // Wait longer for script to initialize
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Retry logic for sending message
    let messageSuccess = false;
    for (let i = 0; i < 3; i++) {
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: "SHOW_REMINDER",
          reminder: reminder,
        });
        console.log("✅ Message sent successfully");
        messageSuccess = true;
        break;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (err) {
        console.log(`⚠️ Attempt ${i + 1} failed, retrying...`);
        if (i < 2) {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }
    }

    if (!messageSuccess) {
      throw new Error("Failed to send message after 3 attempts");
    }

    await chrome.tabs.update(tabId, { active: true });
    await chrome.windows.update(targetTab.windowId!, { focused: true });
  } catch (err) {
    console.error("❌ Error:", err);
    showNotification(reminder);
  }

  if (reminder.interval === "once") {
    reminder.isActive = false;
    await chrome.storage.local.set({ [STORAGE_KEY]: reminders });
    console.log("📝 Deactivated one-time reminder");
  }
}

function showNotification(reminder: Reminder) {
  const iconDataUrl =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  chrome.notifications.create({
    type: "basic",
    iconUrl: iconDataUrl,
    title: "Focus Flow Reminder",
    message: reminder.text,
    priority: 2,
  });
}

scheduleAllReminders();
