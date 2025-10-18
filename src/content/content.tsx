/// <reference types="chrome"/>
import React from "react";
import ReactDOM from "react-dom/client";
import { ReminderOverlay } from "../overlay/ReminderOverlay";

console.log("🎯 Focus Flow content script loaded - v1.0");
console.log("📍 Script location:", window.location.href);
console.log(
  "📍 Chrome runtime available:",
  typeof chrome !== "undefined" && !!chrome.runtime
);

let overlayRoot: ReactDOM.Root | null = null;
let overlayContainer: HTMLDivElement | null = null;

interface ShowReminderMessage {
  type: "SHOW_REMINDER";
  reminder: {
    id: string;
    text: string;
    time: string;
  };
}

// Add listener
console.log("🔧 Adding message listener...");

chrome.runtime.onMessage.addListener(
  (
    message: ShowReminderMessage | { type: "PING" },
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

function showReminderOverlay(reminder: ShowReminderMessage["reminder"]) {
  console.log("🎨 Creating overlay for:", reminder);

  removeOverlay();

  overlayContainer = document.createElement("div");
  overlayContainer.id = "focus-flow-overlay-root";
  document.body.appendChild(overlayContainer);

  console.log("✅ Overlay container created");

  overlayRoot = ReactDOM.createRoot(overlayContainer);
  overlayRoot.render(
    React.createElement(ReminderOverlay, {
      reminder,
      onDismiss: () => {
        console.log("🚫 Reminder dismissed");
        removeOverlay();
      },
      onComplete: () => {
        console.log("✅ Reminder completed");
        removeOverlay();
      },
      onSnooze: () => {
        console.log("⏰ Reminder snoozed");
        removeOverlay();

        // Tell background worker to snooze this reminder
        chrome.runtime.sendMessage({
          type: "SNOOZE_REMINDER",
          reminderId: reminder.id,
          snoozeMinutes: 10,
        });
      },
    })
  );

  console.log("✅ Overlay rendered");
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
}

console.log("✅ Focus Flow content script ready - listening for messages");

// Test that the script is running
window.addEventListener("load", () => {
  console.log("📄 Page fully loaded, content script active");
});
