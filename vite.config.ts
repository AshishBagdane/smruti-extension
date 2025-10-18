import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig(() => {
  // Special config for content script
  if (process.env.BUILD_CONTENT === "true") {
    return {
      plugins: [react()],
      resolve: {
        alias: {
          "@": resolve(__dirname, "./src"),
        },
      },
      define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
      },
      build: {
        outDir: "dist/content",
        emptyOutDir: false,
        minify: false, // Don't minify for debugging
        lib: {
          entry: resolve(__dirname, "src/content/content.tsx"),
          name: "ContentScript",
          fileName: () => "content.js",
          formats: ["iife"],
        },
        rollupOptions: {
          output: {
            inlineDynamicImports: true,
            extend: true,
            globals: {
              react: "React",
              "react-dom": "ReactDOM",
              "react-dom/client": "ReactDOMClient",
            },
          },
          external: [], // Don't externalize anything - bundle everything
        },
      },
    };
  }

  // Default config for popup and background
  return {
    plugins: [
      react(),
      viteStaticCopy({
        targets: [
          {
            src: "public/manifest.json",
            dest: ".",
          },
        ],
      }),
    ],
    resolve: {
      alias: {
        "@": resolve(__dirname, "./src"),
      },
    },
    build: {
      outDir: "dist",
      emptyOutDir: true,
      rollupOptions: {
        input: {
          popup: resolve(__dirname, "popup.html"),
          background: resolve(__dirname, "src/background/service-worker.ts"),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name === "background") {
              return "background/service-worker.js";
            }
            return "assets/[name]-[hash].js";
          },
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash][extname]",
        },
      },
    },
    server: {
      fs: {
        strict: false,
      },
    },
  };
});
