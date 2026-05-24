import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = (env.VITE_API_CORE_URL || "http://localhost:5062").replace(/\/+$/, "");
  const apiMask = (env.VITE_API_PROXY_PREFIX || "/api-core").replace(/\/+$/, "");
  const devPort = Number(env.VITE_DEV_PORT || 5173);
  const previewPort = Number(env.VITE_PREVIEW_PORT || 4173);

  return {
    plugins: [react()],
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.[jt]sx?$/,
      exclude: [],
    },
    server: {
      port: devPort,
      strictPort: true,
      proxy: {
        [apiMask]: {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (requestPath) => requestPath.slice(apiMask.length) || "/",
        },
      },
    },
    preview: {
      port: previewPort,
      strictPort: true,
    },
    resolve: {
      alias: {
        App: path.resolve(__dirname, "./src/App.jsx"),
        assets: path.resolve(__dirname, "./src/assets"),
        components: path.resolve(__dirname, "./src/components"),
        context: path.resolve(__dirname, "./src/context"),
        examples: path.resolve(__dirname, "./src/examples"),
        layouts: path.resolve(__dirname, "./src/layouts"),
        services: path.resolve(__dirname, "./src/services"),
        routes: path.resolve(__dirname, "./src/routes.js"),
        api: path.resolve(__dirname, "./src/api"),
        mappers: path.resolve(__dirname, "./src/mappers"),
        config: path.resolve(__dirname, "./src/config"),
        hooks: path.resolve(__dirname, "./src/hooks"),
        utils: path.resolve(__dirname, "./src/utils"),
      },
    },
  };
});
