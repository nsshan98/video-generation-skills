import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import fs from "node:fs";

const copyMediaPlugin = () => ({
  name: "copy-media-safe",
  closeBundle() {
    const outDir = path.resolve(__dirname, "../../generated/latest/player");
    const pubDir = path.resolve(__dirname, "../public");
    if (!fs.existsSync(pubDir)) return;
    for (const entry of fs.readdirSync(pubDir)) {
      if (entry === "generated") continue;
      const src = path.join(pubDir, entry);
      const dst = path.join(outDir, entry);
      fs.cpSync(src, dst, { recursive: true, dereference: false });
    }
  },
});

export default defineConfig({
  root: path.resolve(__dirname),
  plugins: [react(), copyMediaPlugin()],
  publicDir: false,
  build: {
    outDir: path.resolve(__dirname, "../../generated/latest/player"),
    emptyOutDir: true,
  },
});
