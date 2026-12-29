import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ command }) => ({
  define: {
    "import.meta.env.CONTACT_DEV_SERVER": JSON.stringify(command === "serve"),
    "import.meta.env.ALFRED_DEV_SERVER": JSON.stringify(command === "serve"),
  },
  plugins: [
    react(),
    {
      name: "production-content-policy",
      apply: "build",
      transformIndexHtml: html =>
        html.replace(
          "<!--production-policy-->",
          `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; connect-src 'self' https://api.web3forms.com; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'">`
        ),
    },
  ],
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@assets": path.resolve(import.meta.dirname, "./src/assets"),
      "@components": path.resolve(import.meta.dirname, "./src/components"),
      "@config": path.resolve(import.meta.dirname, "./src/config"),
      "@context": path.resolve(import.meta.dirname, "./src/context"),
      "@data": path.resolve(import.meta.dirname, "src/data"),
      "@models": path.resolve(import.meta.dirname, "./src/models"),
      "@pages": path.resolve(import.meta.dirname, "./src/pages"),
      "@styles": path.resolve(import.meta.dirname, "./src/styles"),
      "@utils": path.resolve(import.meta.dirname, "./src/utils"),
    },
  },
  build: {
    // Preserve the browser versions targeted by the previous build.
    target: ["chrome107", "edge107", "firefox104", "safari16"],
    outDir: "dist",
    assetsInlineLimit: 0,
    assetsDir: "assets",
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
  },
}));
