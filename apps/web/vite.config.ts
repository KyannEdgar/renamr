import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "");
  const apiTarget =
    env.VITE_API_URL ||
    "https://8k0t4kgtbj.execute-api.ap-southeast-1.amazonaws.com/dev";

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@image-renamer/shared": path.resolve(__dirname, "../../packages/shared/src/index.ts"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            "vendor-react": ["react", "react-dom", "wouter"],
            "vendor-motion": ["motion"],
            "vendor-ogl": ["ogl"],
            "vendor-icons": ["lucide-react"],
            "vendor-zip": ["jszip"],
          },
        },
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        "/aws-api": {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          rewrite: (reqPath) => reqPath.replace(/^\/aws-api/, ""),
        },
      },
    },
  };
});
