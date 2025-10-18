import { motion } from "framer-motion";
import { Clock, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { Reminder } from "@/types/reminder";

interface ReminderItemProps {
  reminder: Reminder;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ReminderItem({
  reminder,
  onToggle,
  onDelete,
}: ReminderItemProps) {
  const intervalLabels = {
    once: "Once",
    daily: "Daily",
    hourly: "Hourly",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className="card-interactive"
      style={{
        padding: "1rem",
        opacity: reminder.isActive ? 1 : 0.6,
      }}
    >
      <div className="flex items-start gap-3">
        {/* Toggle Active State */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onToggle(reminder.id)}
          className="flex-shrink-0 mt-1"
          style={{
            color: reminder.isActive
              ? "var(--electric)"
              : "var(--muted-foreground)",
          }}
        >
          {reminder.isActive ? (
            <ToggleRight className="w-6 h-6" />
          ) : (
            <ToggleLeft className="w-6 h-6" />
          )}
        </motion.button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p
            className="text-body font-medium mb-1"
            style={{
              color: "var(--foreground)",
              textDecoration: reminder.isActive ? "none" : "line-through",
            }}
          >
            {reminder.text}
          </p>
          <div className="flex items-center gap-2 text-body-sm text-muted-foreground">
            <Clock className="w-3.5 h-3.5" />
            <span>{reminder.time}</span>
            <span>•</span>
            <span>{intervalLabels[reminder.interval || "once"]}</span>
          </div>
        </div>

        {/* Delete Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onDelete(reminder.id)}
          className="flex-shrink-0 p-2 rounded-lg hover:bg-destructive/10 transition-colors"
          style={{ color: "var(--destructive)" }}
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
