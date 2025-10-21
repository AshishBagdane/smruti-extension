import { motion, AnimatePresence } from "framer-motion";
import { Plus, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import { AddReminderDialog } from "@/components/AddReminderDialog";
import { ReminderItem } from "@/components/ReminderItem";
import { storage } from "@/lib/storage";
import { Reminder } from "@/types/reminder";

export default function Popup() {
  const [isDark, setIsDark] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Load reminders on mount
  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    const data = await storage.getReminders();
    setReminders(data);
  };

  // Theme toggle
  useEffect(() => {
    const isDarkMode = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    setIsDark(isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Listen for toast messages from background
  useEffect(() => {
    const handleMessage = (message: {
      type: string;
      message: string;
      toastType?: string;
    }) => {
      if (message.type === "SHOW_TOAST") {
        const type = message.toastType || "info";
        if (type === "success") {
          toast.success(message.message);
        } else if (type === "error") {
          toast.error(message.message);
        } else {
          toast.info(message.message);
        }
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };

  // Reminder actions
  const handleSaveReminder = async (data: {
    text: string;
    time: string;
    interval: string;
  }) => {
    try {
      await storage.saveReminder({
        text: data.text,
        time: data.time,
        interval: data.interval as "once" | "daily" | "hourly",
        isActive: true,
      });
      loadReminders();
      toast.success("Reminder created successfully! 🎉");
    } catch (error) {
      toast.error("Failed to create reminder");
      console.error(error);
    }
  };

  const handleToggleReminder = async (id: string) => {
    try {
      await storage.toggleReminder(id);
      loadReminders();

      const reminder = reminders.find((r) => r.id === id);
      if (reminder) {
        if (!reminder.isActive) {
          toast.success("Reminder activated");
        } else {
          toast.info("Reminder paused");
        }
      }
    } catch (error) {
      toast.error("Failed to toggle reminder");
      console.error(error);
    }
  };

  const handleDeleteReminder = async (id: string) => {
    try {
      await storage.deleteReminder(id);
      loadReminders();
      toast.success("Reminder deleted");
    } catch (error) {
      toast.error("Failed to delete reminder");
      console.error(error);
    }
  };

  return (
    <div className="w-[400px] h-[600px] flex flex-col">
      {/* Toaster */}
      <Toaster
        position="top-center"
        theme={isDark ? "dark" : "light"}
        richColors
        closeButton
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="px-6 pt-6 pb-4"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-title-2">Focus Flow</h3>

          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <motion.button
              onClick={toggleTheme}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-full flex items-center justify-center border"
              style={{
                background: "var(--card)",
                borderColor: "var(--border)",
              }}
              aria-label="Toggle theme"
            >
              <motion.div
                initial={false}
                animate={{ rotate: isDark ? 180 : 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                {isDark ? (
                  <Moon className="w-4 h-4 text-electric" />
                ) : (
                  <Sun className="w-4 h-4 text-electric" />
                )}
              </motion.div>
            </motion.button>

            {/* Add Button */}
            <motion.button
              onClick={() => setDialogOpen(true)}
              whileHover={{ scale: 1.05, rotate: 90 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                background: "var(--electric)",
                color: "#ffffff",
              }}
              aria-label="Add reminder"
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
        <p className="text-body-sm text-muted-foreground">
          {reminders.length === 0
            ? "Your mindful reminders"
            : `${reminders.length} reminder${
                reminders.length === 1 ? "" : "s"
              }`}
        </p>
      </motion.div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-6">
        {reminders.length === 0 ? (
          // Empty State
          <div className="h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-center space-y-6 max-w-xs"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="flex justify-center"
              >
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center relative"
                  style={{ background: "var(--muted)" }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 0.8, 0.5],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: "var(--electric)", opacity: 0.1 }}
                  />
                  <svg
                    className="w-10 h-10 relative z-10"
                    style={{ color: "var(--muted-foreground)" }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                </div>
              </motion.div>

              <div>
                <p className="text-body text-muted-foreground mb-2">
                  No reminders yet
                </p>
                <p className="text-body-sm text-muted-foreground">
                  Click the + button to create your first reminder
                </p>
              </div>

              <motion.button
                onClick={() => setDialogOpen(true)}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-full px-6 py-3 font-semibold"
                style={{
                  background: "var(--electric)",
                  color: "#ffffff",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                Create Your First Reminder
              </motion.button>
            </motion.div>
          </div>
        ) : (
          // Reminders List
          <div className="space-y-3 pb-4">
            <AnimatePresence>
              {reminders.map((reminder) => (
                <ReminderItem
                  key={reminder.id}
                  reminder={reminder}
                  onToggle={handleToggleReminder}
                  onDelete={handleDeleteReminder}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="px-6 py-4 border-t"
        style={{ borderColor: "var(--border)" }}
      >
        <p className="text-caption text-center text-muted-foreground">
          Press{" "}
          <kbd
            className="px-2 py-1 rounded text-caption font-medium"
            style={{
              background: "var(--muted)",
              color: "var(--foreground)",
            }}
          >
            ⌘K
          </kbd>{" "}
          to quick add
        </p>
      </motion.div>

      {/* Add Reminder Dialog */}
      <AnimatePresence>
        {dialogOpen && (
          <AddReminderDialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            onSave={handleSaveReminder}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
