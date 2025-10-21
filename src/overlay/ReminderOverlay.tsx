import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, CheckCircle, Maximize2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ReminderOverlayProps {
  reminder: {
    id: string;
    text: string;
    time: string;
  };
  onDismiss: () => void;
  onComplete: () => void;
  onSnooze: () => void;
}

export function ReminderOverlay({
  reminder,
  onDismiss,
  onComplete,
  onSnooze,
}: ReminderOverlayProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDismiss = () => {
    toast.info("Reminder dismissed");
    onDismiss();
  };

  const handleComplete = () => {
    toast.success("Great job! Keep it up! 🎉");
    onComplete();
  };

  const handleSnooze = () => {
    toast.info("Reminder snoozed for 10 minutes");
    onSnooze();
  };

  const handleExpand = () => {
    setIsExpanded(true);
  };

  const handleCollapse = () => {
    setIsExpanded(false);
  };

  return (
    <>
      {/* Backdrop - only visible when expanded */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleCollapse}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.6)",
              backdropFilter: "blur(12px)",
              zIndex: 2147483646,
            }}
          />
        )}
      </AnimatePresence>

      {/* PIP View - Small floating card */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 50, y: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 50, y: 50 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={{
              position: "fixed",
              bottom: "24px",
              right: "24px",
              zIndex: 2147483647,
              width: "380px",
            }}
          >
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              onClick={handleExpand}
              style={{
                background: "#ffffff",
                borderRadius: "16px",
                padding: "1.5rem",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
                cursor: "pointer",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#007fff",
                    }}
                  >
                    <Clock
                      style={{
                        width: "18px",
                        height: "18px",
                        color: "#ffffff",
                      }}
                    />
                  </motion.div>
                  <div>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        color: "#222222",
                        margin: 0,
                      }}
                    >
                      Reminder
                    </p>
                    <p
                      style={{
                        fontSize: "0.75rem",
                        color: "#666666",
                        margin: 0,
                      }}
                    >
                      Tap to expand
                    </p>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDismiss();
                  }}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#e0e0e0",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <X
                    style={{
                      width: "16px",
                      height: "16px",
                      color: "#666666",
                    }}
                  />
                </motion.button>
              </div>

              {/* Message Preview */}
              <div style={{ marginBottom: "0.75rem" }}>
                <h3
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: 500,
                    marginBottom: "0.25rem",
                    color: "#222222",
                    lineHeight: 1.4,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {reminder.text}
                </h3>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "#666666",
                    margin: 0,
                  }}
                >
                  {reminder.time}
                </p>
              </div>

              {/* Expand Hint */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                  padding: "0.5rem",
                  borderRadius: "8px",
                  background: "#f8f8f8",
                }}
              >
                <Maximize2
                  style={{ width: "14px", height: "14px", color: "#007fff" }}
                />
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "#007fff",
                    fontWeight: 500,
                    margin: 0,
                  }}
                >
                  Tap to view actions
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen View - Expanded card */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 2147483647,
              width: "90%",
              maxWidth: "700px",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                borderRadius: "24px",
                padding: "3rem",
                boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "2rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                  }}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#007fff",
                    }}
                  >
                    <Clock
                      style={{
                        width: "24px",
                        height: "24px",
                        color: "#ffffff",
                      }}
                    />
                  </motion.div>
                  <div>
                    <p
                      style={{
                        fontSize: "1rem",
                        fontWeight: 600,
                        color: "#222222",
                        margin: 0,
                      }}
                    >
                      Focus Reminder
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {/* Collapse Button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleCollapse}
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#e0e0e0",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <Maximize2
                      style={{
                        width: "18px",
                        height: "18px",
                        color: "#666666",
                      }}
                    />
                  </motion.button>

                  {/* Close Button */}
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleDismiss}
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#e0e0e0",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <X
                      style={{
                        width: "18px",
                        height: "18px",
                        color: "#666666",
                      }}
                    />
                  </motion.button>
                </div>
              </div>

              {/* Message */}
              <div style={{ marginBottom: "2.5rem" }}>
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  style={{
                    fontSize: "2rem",
                    fontWeight: 300,
                    marginBottom: "0.75rem",
                    color: "#222222",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.3,
                  }}
                >
                  {reminder.text}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  style={{
                    fontSize: "1rem",
                    color: "#666666",
                    margin: 0,
                  }}
                >
                  Scheduled for {reminder.time}
                </motion.p>
              </div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{ display: "flex", gap: "0.75rem" }}
              >
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSnooze}
                  style={{
                    flex: 1,
                    borderRadius: "999px",
                    padding: "1rem 1.5rem",
                    fontSize: "0.9375rem",
                    fontWeight: 500,
                    background: "transparent",
                    color: "#222222",
                    border: "1px solid #e0e0e0",
                    cursor: "pointer",
                  }}
                >
                  Snooze 10m
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleComplete}
                  style={{
                    flex: 1,
                    borderRadius: "999px",
                    padding: "1rem 1.5rem",
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    background: "#007fff",
                    color: "#ffffff",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 4px 16px rgba(0, 127, 255, 0.2)",
                  }}
                >
                  <CheckCircle style={{ width: "18px", height: "18px" }} />
                  Complete
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
