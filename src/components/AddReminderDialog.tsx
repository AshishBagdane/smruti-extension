import { motion } from "framer-motion";
import { useState } from "react";
import { X } from "lucide-react";

interface AddReminderDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { text: string; time: string; interval: string }) => void;
}

export function AddReminderDialog({
  open,
  onClose,
  onSave,
}: AddReminderDialogProps) {
  const [text, setText] = useState("");
  const [time, setTime] = useState("");
  const [interval, setInterval] = useState("once");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !time) return;

    onSave({ text, time, interval });

    // Reset form
    setText("");
    setTime("");
    setInterval("once");
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-2xl p-6 shadow-lg"
          style={{
            background: "var(--background)",
            border: "1px solid var(--border)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-title-3">New Reminder</h3>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-muted transition-colors"
              style={{ color: "var(--muted-foreground)" }}
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Reminder Text */}
            <div className="space-y-2">
              <label
                htmlFor="text"
                className="text-body-sm font-medium"
                style={{ color: "var(--foreground)" }}
              >
                Reminder Message
              </label>
              <input
                id="text"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Take a break and stretch..."
                className="input"
                autoFocus
                required
              />
            </div>

            {/* Time */}
            <div className="space-y-2">
              <label
                htmlFor="time"
                className="text-body-sm font-medium"
                style={{ color: "var(--foreground)" }}
              >
                Time
              </label>
              <input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="input"
                required
              />
            </div>

            {/* Interval */}
            <div className="space-y-2">
              <label
                htmlFor="interval"
                className="text-body-sm font-medium"
                style={{ color: "var(--foreground)" }}
              >
                Repeat
              </label>
              <select
                id="interval"
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
                className="input"
              >
                <option value="once">Once</option>
                <option value="daily">Daily</option>
                <option value="hourly">Hourly</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="flex-1 rounded-full px-6 py-3 font-medium border"
                style={{
                  background: "transparent",
                  color: "var(--foreground)",
                  borderColor: "var(--border)",
                }}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 rounded-full px-6 py-3 font-semibold"
                style={{
                  background: "var(--electric)",
                  color: "#ffffff",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                Create
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </>
  );
}
