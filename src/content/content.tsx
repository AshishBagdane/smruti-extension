/// <reference types="chrome"/>
import React from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "sonner";
import { ReminderOverlay } from "../overlay/ReminderOverlay";

// Extend Window interface to include our flag
declare global {
  interface Window {
    __FOCUS_FLOW_CONTENT_SCRIPT_LOADED__?: boolean;
  }
}

// Prevent duplicate script execution
if (window.__FOCUS_FLOW_CONTENT_SCRIPT_LOADED__) {
  console.log("🛑 Content script already loaded, skipping duplicate");
} else {
  window.__FOCUS_FLOW_CONTENT_SCRIPT_LOADED__ = true;

  console.log("🎯 Focus Flow content script loaded - v2.0");
  console.log("📍 Script location:", window.location.href);
  console.log(
    "🔌 Chrome runtime available:",
    typeof chrome !== "undefined" && !!chrome.runtime
  );

  let overlayRoot: ReactDOM.Root | null = null;
  let overlayContainer: HTMLDivElement | null = null;
  let currentAlarmId: string | null = null;
  let currentReminderId: string | null = null;

  interface ReminderData {
    id: string;
    alarmId: string;
    text: string;
    time: string;
  }

  interface ShowReminderMessage {
    type: "SHOW_REMINDER";
    reminder: ReminderData;
  }

  interface PingMessage {
    type: "PING";
  }

  type ContentMessage = ShowReminderMessage | PingMessage;

  // Add listener
  console.log("🔧 Adding message listener...");

  chrome.runtime.onMessage.addListener(
    (
      message: ContentMessage,
      _sender: chrome.runtime.MessageSender,
      sendResponse: (response: { success: boolean }) => void
    ) => {
      console.log("📨 Message received in content script:", message);

      if (message.type === "PING") {
        console.log("🏓 Responding to PING");
        sendResponse({ success: true });
        return true;
      }

      if (message.type === "SHOW_REMINDER") {
        console.log("🎨 Processing SHOW_REMINDER");
        showReminderOverlay(message.reminder);
        sendResponse({ success: true });
      }

      return true;
    }
  );

  console.log("✅ Message listener registered");

  function showReminderOverlay(reminder: ReminderData) {
    console.log("🎨 Creating overlay for:", reminder);
    console.log("Reminder data:", JSON.stringify(reminder));

    // Remove any existing overlay DOM elements first
    if (overlayRoot) {
      overlayRoot.unmount();
      overlayRoot = null;
    }
    if (overlayContainer && overlayContainer.parentNode) {
      overlayContainer.parentNode.removeChild(overlayContainer);
      overlayContainer = null;
    }

    // NOW store the new alarm and reminder IDs
    currentAlarmId = reminder.alarmId;
    currentReminderId = reminder.id;

    console.log("✅ Stored alarmId:", currentAlarmId);
    console.log("✅ Stored reminderId:", currentReminderId);

    overlayContainer = document.createElement("div");
    overlayContainer.id = "focus-flow-overlay-root";
    document.body.appendChild(overlayContainer);

    console.log("✅ Overlay container created");

    overlayRoot = ReactDOM.createRoot(overlayContainer);
    overlayRoot.render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Toaster, {
          position: "bottom-right",
          theme: "light",
          richColors: true,
          closeButton: true,
        }),
        React.createElement(ReminderOverlay, {
          reminder: {
            id: reminder.id,
            text: reminder.text,
            time: reminder.time,
          },
          onDismiss: handleDismiss,
          onComplete: handleComplete,
          onSnooze: handleSnooze,
        })
      )
    );

    console.log("✅ Overlay rendered");
  }

  function handleDismiss() {
    console.log("🚫 User dismissed reminder");

    if (currentAlarmId) {
      chrome.runtime
        .sendMessage({
          type: "DISMISS_REMINDER",
          alarmId: currentAlarmId,
        })
        .catch((error) => {
          console.error("Error sending dismiss message:", error);
        });
    }

    removeOverlay();
  }

  function handleComplete() {
    console.log("✅ User completed reminder");

    if (currentAlarmId && currentReminderId) {
      chrome.runtime
        .sendMessage({
          type: "COMPLETE_REMINDER",
          alarmId: currentAlarmId,
          reminderId: currentReminderId,
        })
        .catch((error) => {
          console.error("Error sending complete message:", error);
        });
    }

    removeOverlay();
  }

  function handleSnooze() {
    console.log("⏰ User snoozed reminder");
    console.log("Current alarmId:", currentAlarmId);
    console.log("Current reminderId:", currentReminderId);

    if (currentAlarmId && currentReminderId) {
      const sendSnoozeMessage = async () => {
        try {
          console.log("Sending SNOOZE_REMINDER message...");
          const response = await chrome.runtime.sendMessage({
            type: "SNOOZE_REMINDER",
            alarmId: currentAlarmId,
            reminderId: currentReminderId,
            snoozeMinutes: 10,
          });
          console.log("Snooze message response:", response);
        } catch (error) {
          console.error("Error sending snooze message:", error);
          setTimeout(async () => {
            try {
              console.log("Retrying snooze message...");
              await chrome.runtime.sendMessage({
                type: "SNOOZE_REMINDER",
                alarmId: currentAlarmId,
                reminderId: currentReminderId,
                snoozeMinutes: 10,
              });
              console.log("Retry successful");
            } catch (retryError) {
              console.error("Retry failed:", retryError);
            }
          }, 500);
        }
      };

      sendSnoozeMessage();
    }

    removeOverlay();
  }

  function removeOverlay() {
    if (overlayRoot) {
      overlayRoot.unmount();
      overlayRoot = null;
    }
    if (overlayContainer && overlayContainer.parentNode) {
      overlayContainer.parentNode.removeChild(overlayContainer);
      overlayContainer = null;
    }

    currentAlarmId = null;
    currentReminderId = null;
  }

  console.log("✅ Focus Flow content script ready - listening for messages");

  window.addEventListener("load", () => {
    console.log("📄 Page fully loaded, content script active");
  });
}

export {};
