/// <reference types="chrome"/>
import { Reminder } from "@/types/reminder";

console.log("🚀 Focus Flow background service worker loaded");

interface AlarmInstance {
  alarmId: string;
  reminderId: string;
  scheduledFor: number;
  isFired: boolean;
}

const STORAGE_KEY = "focus-flow-reminders";
const ALARMS_KEY = "focus-flow-alarm-instances";

// Send toast to popup if open
async function sendToastToPopup(
  message: string,
  type: "success" | "error" | "info" = "info"
) {
  try {
    await chrome.runtime.sendMessage({
      type: "SHOW_TOAST",
      message,
      toastType: type,
    });
  } catch {
    // Popup not open, ignore
  }
}

// Generate unique alarm ID
function generateAlarmId(reminderId: string): string {
  return `${reminderId}_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 9)}`;
}

// Listen for extension install/update
chrome.runtime.onInstalled.addListener(() => {
  console.log("✅ Focus Flow installed");
  rescheduleAllAlarms();
});

// Listen for browser startup
chrome.runtime.onStartup.addListener(() => {
  console.log("🔄 Browser started, rescheduling alarms");
  rescheduleAllAlarms();
});

// Listen for storage changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]) {
    console.log("📝 Reminders updated, rescheduling...");
    rescheduleAllAlarms();
  }
});

// Listen for alarm triggers
chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log("⏰ Alarm triggered:", alarm.name);

  if (alarm.name.startsWith("snooze-")) {
    await handleSnoozeAlarm(alarm.name);
  } else {
    await handleAlarm(alarm);
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log("📨 Message received:", message.type);

  if (message.type === "SNOOZE_REMINDER") {
    console.log("Processing SNOOZE_REMINDER message");
    handleSnooze(message.reminderId, message.snoozeMinutes || 10);
    sendResponse({ success: true });
  } else if (message.type === "COMPLETE_REMINDER") {
    console.log("Processing COMPLETE_REMINDER message");
    handleComplete(message.reminderId);
    sendResponse({ success: true });
  } else if (message.type === "DISMISS_REMINDER") {
    console.log("Processing DISMISS_REMINDER message");
    handleDismiss();
    sendResponse({ success: true });
  }

  return true;
});

// Reschedule all active reminders
async function rescheduleAllAlarms() {
  console.log("🔄 Rescheduling all alarms...");

  // Get existing alarm instances BEFORE clearing
  const instancesResult = await chrome.storage.local.get(ALARMS_KEY);
  const existingInstances: AlarmInstance[] = instancesResult[ALARMS_KEY] || [];

  // Separate snooze alarms from regular alarms
  const snoozeInstances = existingInstances.filter(
    (inst) => inst.alarmId.startsWith("snooze-") && !inst.isFired
  );

  console.log(
    `Found ${snoozeInstances.length} active snooze alarms to preserve`
  );

  // Get all current Chrome alarms
  const allChromeAlarms = await chrome.alarms.getAll();
  const snoozeAlarms = allChromeAlarms.filter((alarm) =>
    alarm.name.startsWith("snooze-")
  );

  console.log(`Found ${snoozeAlarms.length} Chrome snooze alarms`);

  // Clear only NON-SNOOZE alarms
  const regularAlarms = allChromeAlarms.filter(
    (alarm) => !alarm.name.startsWith("snooze-")
  );
  for (const alarm of regularAlarms) {
    await chrome.alarms.clear(alarm.name);
  }
  console.log(
    `Cleared ${regularAlarms.length} regular alarms, preserved ${snoozeAlarms.length} snooze alarms`
  );

  // Get all reminders
  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];

  // Start with preserved snooze instances
  const alarmInstances: AlarmInstance[] = [...snoozeInstances];

  // Schedule each active reminder
  for (const reminder of reminders) {
    if (reminder.isActive) {
      const instance = await scheduleReminder(reminder);
      if (instance) {
        alarmInstances.push(instance);
      }
    }
  }

  // Store all alarm instances (including preserved snooze instances)
  await chrome.storage.local.set({ [ALARMS_KEY]: alarmInstances });

  console.log(
    `✅ Scheduled ${alarmInstances.length} alarm instances (${
      snoozeInstances.length
    } snooze + ${alarmInstances.length - snoozeInstances.length} regular)`
  );
}

// Schedule a single reminder
async function scheduleReminder(
  reminder: Reminder
): Promise<AlarmInstance | null> {
  const now = new Date();
  const [hours, minutes] = reminder.time.split(":").map(Number);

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

  const alarmId = generateAlarmId(reminder.id);

  if (reminder.interval === "hourly") {
    chrome.alarms.create(alarmId, {
      delayInMinutes: Math.max(1, delayInMinutes % 60),
      periodInMinutes: 60,
    });
  } else if (reminder.interval === "daily") {
    chrome.alarms.create(alarmId, {
      delayInMinutes: Math.max(1, delayInMinutes),
      periodInMinutes: 24 * 60,
    });
  } else {
    chrome.alarms.create(alarmId, {
      delayInMinutes: Math.max(1, delayInMinutes),
    });
  }

  console.log(
    `⏰ Scheduled alarm "${alarmId}" for reminder "${reminder.text}" at ${
      reminder.time
    } (${reminder.interval || "once"})`
  );

  return {
    alarmId,
    reminderId: reminder.id,
    scheduledFor: scheduledTime.getTime(),
    isFired: false,
  };
}

// Handle alarm trigger
async function handleAlarm(alarm: chrome.alarms.Alarm) {
  const instancesResult = await chrome.storage.local.get(ALARMS_KEY);
  const alarmInstances: AlarmInstance[] = instancesResult[ALARMS_KEY] || [];

  const alarmInstance = alarmInstances.find((a) => a.alarmId === alarm.name);

  if (!alarmInstance) {
    console.log("⚠️ Alarm instance not found:", alarm.name);
    return;
  }

  if (alarmInstance.isFired) {
    console.log("⚠️ Alarm already fired, skipping:", alarm.name);
    return;
  }

  alarmInstance.isFired = true;
  await chrome.storage.local.set({ [ALARMS_KEY]: alarmInstances });

  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === alarmInstance.reminderId);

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
          reminder: {
            id: reminder.id,
            alarmId: alarm.name,
            text: reminder.text,
            time: reminder.time,
          },
        });

        console.log("✅ Message sent to new tab");
      } catch (error) {
        console.error("❌ Error creating tab:", error);
        showNotification(reminder);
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
    await new Promise((resolve) => setTimeout(resolve, 500));

    let messageSuccess = false;
    for (let i = 0; i < 3; i++) {
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: "SHOW_REMINDER",
          reminder: {
            id: reminder.id,
            alarmId: alarm.name,
            text: reminder.text,
            time: reminder.time,
          },
        });
        console.log("✅ Message sent successfully");
        messageSuccess = true;
        break;
      } catch (error) {
        console.log(`⚠️ Attempt ${i + 1} failed, retrying...`, error);
        if (i < 2) {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }
    }

    if (!messageSuccess) {
      throw new Error("Failed to send message after 3 attempts");
    }

    await chrome.tabs.update(tabId, { active: true });
    if (targetTab.windowId) {
      await chrome.windows.update(targetTab.windowId, { focused: true });
    }
  } catch (error) {
    console.error("❌ Error:", error);
    showNotification(reminder);
  }

  // IMPORTANT: Only deactivate 'once' reminders when user COMPLETES them,
  // not when they snooze or dismiss
  // The alarm has already been marked as fired, so it won't trigger again
  // A new snooze alarm will be created if user snoozes
}

// Handle snooze alarm trigger
async function handleSnoozeAlarm(alarmId: string) {
  console.log("⏰ Snooze alarm triggered:", alarmId);

  const instancesResult = await chrome.storage.local.get(ALARMS_KEY);
  const alarmInstances: AlarmInstance[] = instancesResult[ALARMS_KEY] || [];

  console.log("All alarm instances:", alarmInstances);

  const alarmInstance = alarmInstances.find((a) => a.alarmId === alarmId);

  if (!alarmInstance) {
    console.error("⚠️ Snooze alarm instance not found:", alarmId);
    console.log(
      "Available instances:",
      alarmInstances.map((a) => a.alarmId)
    );
    return;
  }

  if (alarmInstance.isFired) {
    console.log("⚠️ Snooze alarm already fired, skipping");
    return;
  }

  console.log("Marking snooze alarm as fired:", alarmId);
  alarmInstance.isFired = true;
  await chrome.storage.local.set({ [ALARMS_KEY]: alarmInstances });

  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === alarmInstance.reminderId);

  if (!reminder) {
    console.error(
      "⚠️ Reminder not found for snooze:",
      alarmInstance.reminderId
    );
    console.log(
      "Available reminders:",
      reminders.map((r) => ({ id: r.id, text: r.text }))
    );
    return;
  }

  console.log("🔔 Showing snoozed reminder:", reminder.text);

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
      console.log("⚠️ No accessible tabs for snooze");
      showNotification(reminder);
      return;
    }

    const activeTab = accessibleTabs.find((tab) => tab.active);
    const targetTab = activeTab || accessibleTabs[0];

    if (!targetTab.id) {
      console.log("⚠️ No valid tab ID for snooze");
      showNotification(reminder);
      return;
    }

    const tabId = targetTab.id;
    console.log(
      `Injecting content script into tab ${tabId} for snoozed reminder`
    );

    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content/content.js"],
    });

    console.log("Waiting 500ms before sending message...");
    await new Promise((resolve) => setTimeout(resolve, 500));

    console.log("Sending SHOW_REMINDER message for snoozed alarm");
    await chrome.tabs.sendMessage(tabId, {
      type: "SHOW_REMINDER",
      reminder: {
        id: reminder.id,
        alarmId: alarmId,
        text: reminder.text,
        time: reminder.time,
      },
    });

    console.log("Activating tab for snoozed reminder");
    await chrome.tabs.update(tabId, { active: true });

    console.log("✅ Snoozed reminder displayed successfully");
  } catch (error) {
    console.error("❌ Error showing snoozed reminder:", error);
    showNotification(reminder);
  }
}

// Handle snooze request
async function handleSnooze(reminderId: string, snoozeMinutes: number) {
  console.log(`⏰ Snoozing reminder for ${snoozeMinutes} minutes`);
  console.log("Reminder ID:", reminderId);

  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === reminderId);

  if (!reminder) {
    console.error("⚠️ Reminder not found for snooze:", reminderId);
    return;
  }

  console.log("Found reminder:", reminder.text, "Active:", reminder.isActive);

  const snoozeAlarmId = `snooze-${reminderId}-${Date.now()}`;
  console.log("Creating snooze alarm with ID:", snoozeAlarmId);

  chrome.alarms.create(snoozeAlarmId, {
    delayInMinutes: snoozeMinutes,
  });

  // Verify alarm was created
  const createdAlarm = await chrome.alarms.get(snoozeAlarmId);
  console.log("Snooze alarm created:", createdAlarm);

  const instancesResult = await chrome.storage.local.get(ALARMS_KEY);
  const alarmInstances: AlarmInstance[] = instancesResult[ALARMS_KEY] || [];

  const newInstance = {
    alarmId: snoozeAlarmId,
    reminderId: reminder.id,
    scheduledFor: Date.now() + snoozeMinutes * 60 * 1000,
    isFired: false,
  };

  alarmInstances.push(newInstance);
  console.log("Adding alarm instance:", newInstance);

  await chrome.storage.local.set({ [ALARMS_KEY]: alarmInstances });
  console.log(
    "✅ Reminder snoozed, total alarm instances:",
    alarmInstances.length
  );

  // List all active alarms
  const allAlarms = await chrome.alarms.getAll();
  console.log(
    "All active Chrome alarms:",
    allAlarms.map((a) => ({
      name: a.name,
      scheduledTime: new Date(a.scheduledTime),
    }))
  );

  await sendToastToPopup(
    `Reminder snoozed for ${snoozeMinutes} minutes`,
    "info"
  );
}

// Handle complete
async function handleComplete(reminderId: string) {
  console.log("✅ Marking reminder as complete");

  const result = await chrome.storage.local.get(STORAGE_KEY);
  const reminders: Reminder[] = result[STORAGE_KEY] || [];
  const reminder = reminders.find((r) => r.id === reminderId);

  if (reminder && reminder.interval === "once") {
    reminder.isActive = false;
    await chrome.storage.local.set({ [STORAGE_KEY]: reminders });
    console.log("✅ One-time reminder marked inactive");
  }
}

// Handle dismiss
async function handleDismiss() {
  console.log("👋 Reminder dismissed");
}

// Show notification fallback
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

// Initialize on load
rescheduleAllAlarms();
