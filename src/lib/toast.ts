/// <reference types="chrome"/>

/**
 * Toast utility for Chrome Extension
 * Uses chrome.notifications for background worker
 * Uses Sonner for popup/content script
 */

// Background worker toast (uses Chrome notifications)
export function showBackgroundToast(
  message: string,
  type: "success" | "error" | "info" = "info"
) {
  const iconDataUrl =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  let title = "Focus Flow";

  switch (type) {
    case "success":
      title = "✅ Success";
      break;
    case "error":
      title = "❌ Error";
      break;
    case "info":
      title = "ℹ️ Info";
      break;
  }

  chrome.notifications.create({
    type: "basic",
    iconUrl: iconDataUrl,
    title,
    message,
    priority: 1,
  });
}

// Send toast to popup (if open)
export async function sendToastToPopup(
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
