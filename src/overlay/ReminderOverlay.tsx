import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, CheckCircle, Maximize2 } from "lucide-react";
import { useState, useEffect } from "react";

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
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false); // PIP vs Fullscreen

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  const handleComplete = () => {
    setIsVisible(false);
    setTimeout(onComplete, 300);
  };

  const handleSnooze = () => {
    setIsVisible(false);
    setTimeout(onSnooze, 300);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop - only show when expanded */}
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleExpand}
              style={{
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(0, 0, 0, 0.6)",
                backdropFilter: "blur(12px)",
                zIndex: 2147483646,
              }}
            />
          )}

          {/* PIP or Fullscreen Overlay */}
          <motion.div
            initial={
              isExpanded
                ? { opacity: 0, scale: 0.9 }
                : { opacity: 0, scale: 0.8, x: 50, y: 50 }
            }
            animate={
              isExpanded
                ? { opacity: 1, scale: 1, x: 0, y: 0 }
                : { opacity: 1, scale: 1, x: 0, y: 0 }
            }
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={
              isExpanded
                ? {
                    // Fullscreen centered
                    position: "fixed",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    zIndex: 2147483647,
                    width: "90%",
                    maxWidth: "700px",
                  }
                : {
                    // PIP bottom-right
                    position: "fixed",
                    bottom: "24px",
                    right: "24px",
                    zIndex: 2147483647,
                    width: "380px",
                  }
            }
          >
            <div
              onClick={isExpanded ? undefined : toggleExpand}
              style={{
                background: "#ffffff",
                borderRadius: isExpanded ? "24px" : "16px",
                padding: isExpanded ? "3rem" : "1.5rem",
                boxShadow: isExpanded
                  ? "0 20px 60px rgba(0, 0, 0, 0.3)"
                  : "0 8px 32px rgba(0, 0, 0, 0.2)",
                cursor: isExpanded ? "default" : "pointer",
                transition: "all 0.3s ease",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: isExpanded ? "2rem" : "1rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      width: isExpanded ? "48px" : "36px",
                      height: isExpanded ? "48px" : "36px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "#007fff",
                    }}
                  >
                    <Clock
                      style={{
                        width: isExpanded ? "24px" : "18px",
                        height: isExpanded ? "24px" : "18px",
                        color: "#ffffff",
                      }}
                    />
                  </div>
                  {!isExpanded && (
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
                        Click to expand
                      </p>
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {/* Expand/Collapse Button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand();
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
                    <Maximize2
                      style={{
                        width: "16px",
                        height: "16px",
                        color: "#666666",
                      }}
                    />
                  </motion.button>

                  {/* Close Button */}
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
              </div>

              {/* Message */}
              <div style={{ marginBottom: isExpanded ? "2rem" : "1rem" }}>
                <h2
                  style={{
                    fontSize: isExpanded ? "2rem" : "1.125rem",
                    fontWeight: isExpanded ? 300 : 500,
                    marginBottom: "0.5rem",
                    color: "#222222",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {reminder.text}
                </h2>
                <p
                  style={{
                    fontSize: isExpanded ? "1rem" : "0.875rem",
                    color: "#666666",
                    margin: 0,
                  }}
                >
                  Scheduled for {reminder.time}
                </p>
              </div>

              {/* Actions - only show in expanded mode */}
              {isExpanded && (
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <motion.button
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSnooze}
                    style={{
                      flex: 1,
                      borderRadius: "999px",
                      padding: "0.875rem 1.5rem",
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
                      padding: "0.875rem 1.5rem",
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
                </div>
              )}

              {/* Hint in PIP mode */}
              {!isExpanded && (
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "#999999",
                    textAlign: "center",
                    margin: "0.75rem 0 0 0",
                  }}
                >
                  Tap expand for actions
                </p>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
