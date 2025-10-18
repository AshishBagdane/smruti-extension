import React from "react";
import ReactDOM from "react-dom/client";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, Zap, Clock, Bell } from "lucide-react";
import { ThemeToggle } from "./components/ThemeToggle";
import "./styles/globals.css";

function App() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Theme Toggle */}
      <ThemeToggle />

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 -left-20 w-96 h-96 bg-electric/5 dark:bg-electric/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 -right-20 w-96 h-96 bg-electric/5 dark:bg-electric/10 rounded-full blur-3xl"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 mb-6"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-4 h-4 text-electric" />
            </motion.div>
            <span className="text-sm tracking-wider uppercase text-muted-foreground font-light">
              Design System Showcase
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-title-1 mb-6"
          >
            Focus Flow
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-body-lg text-muted-foreground max-w-2xl mx-auto mb-8"
          >
            Beautiful reminders with Apple-quality design. Every component
            crafted for elegance and focus.
          </motion.p>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex items-center justify-center gap-6 text-caption text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-electric" />
              <span>Free Forever</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-electric" />
              <span>No Signup</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-electric" />
              <span>Privacy First</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Buttons Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="mb-20"
        >
          <h2 className="text-title-3 mb-8 text-center">Button Variants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-full px-8 py-3 font-semibold"
              style={{
                background: "var(--electric)",
                color: "#ffffff",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              Electric Button
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-full px-8 py-3 font-medium"
              style={{
                background: "var(--primary)",
                color: "var(--primary-foreground)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              Primary Button
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-full px-8 py-3 font-medium border"
              style={{
                background: "transparent",
                color: "var(--foreground)",
                borderColor: "var(--border)",
              }}
            >
              Secondary Button
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-full px-8 py-3 font-medium"
              style={{
                background: "transparent",
                color: "var(--foreground)",
              }}
            >
              Ghost Button
            </motion.button>
          </div>
        </motion.div>

        {/* Cards Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="mb-20"
        >
          <h2 className="text-title-3 mb-8 text-center">Card Components</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature Card 1 */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3 }}
              className="card-interactive"
            >
              <div className="w-12 h-12 rounded-2xl bg-electric/10 dark:bg-electric/20 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-electric" />
              </div>
              <h3 className="text-title-3 mb-2">Instant Focus</h3>
              <p className="text-body-sm text-muted-foreground">
                Beautiful overlays that capture attention without disruption.
              </p>
            </motion.div>

            {/* Feature Card 2 */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3 }}
              className="card-interactive"
            >
              <div className="w-12 h-12 rounded-2xl bg-electric/10 dark:bg-electric/20 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-electric" />
              </div>
              <h3 className="text-title-3 mb-2">Smart Timing</h3>
              <p className="text-body-sm text-muted-foreground">
                Set intervals or specific times. Intelligent scheduling.
              </p>
            </motion.div>

            {/* Feature Card 3 */}
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.3 }}
              className="card-interactive"
            >
              <div className="w-12 h-12 rounded-2xl bg-electric/10 dark:bg-electric/20 flex items-center justify-center mb-4">
                <Bell className="w-6 h-6 text-electric" />
              </div>
              <h3 className="text-title-3 mb-2">Zero Friction</h3>
              <p className="text-body-sm text-muted-foreground">
                Works locally. No accounts, no servers, no tracking.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Badges & Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.3 }}
          className="max-w-2xl mx-auto"
        >
          <h2 className="text-title-3 mb-8 text-center">Form Elements</h2>

          {/* Badges */}
          <div className="flex gap-3 flex-wrap justify-center mb-8">
            <span className="badge">Default Badge</span>
            <span className="badge-electric">Electric Badge</span>
            <span className="badge">Another Badge</span>
          </div>

          {/* Input */}
          <motion.input
            whileFocus={{ scale: 1.01 }}
            type="text"
            className="input"
            placeholder="Try typing here..."
          />
        </motion.div>

        {/* Divider */}
        <div className="divider my-16" />

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.5 }}
          className="text-center"
        >
          <p className="text-caption text-muted-foreground">
            All components from your Focus Flow design system
          </p>
          <p className="text-caption text-muted-foreground mt-2">
            Toggle theme with the button in the top-right corner
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default App;

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
