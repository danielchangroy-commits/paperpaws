import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves this project from /paperpaws/, while local dev and
// root-domain hosts (Netlify, Vercel) serve it from /.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/paperpaws/" : "/",
  plugins: [react()],
});
