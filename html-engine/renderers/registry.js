import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { lintRendererSource } from "../scripts/lint-renderers.mjs";

const RENDERERS_DIR = path.resolve(import.meta.dirname);
const GENERATED_DIR = path.resolve(import.meta.dirname, "../generated-renderers");

export async function loadRegistry() {
  const blocks = {};
  if (fs.existsSync(RENDERERS_DIR)) {
    for (const entry of fs.readdirSync(RENDERERS_DIR, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const blockName = entry.name;
      const bDir = path.join(RENDERERS_DIR, blockName);
      blocks[blockName] = [];
      for (const file of fs.readdirSync(bDir).sort()) {
        if (!file.endsWith(".js")) continue;
        const full = path.join(bDir, file);
        const src = fs.readFileSync(full, "utf8");
        const errs = lintRendererSource(src, `${blockName}/${file}`);
        if (errs.length > 0) continue;
        const mod = await import(pathToFileURL(full).href);
        blocks[blockName].push({
          id: mod.id || path.basename(file, ".js"),
          block: blockName,
          file: path.relative(RENDERERS_DIR, full),
          generated: false,
          render: mod.render,
        });
      }
    }
  }

  if (fs.existsSync(GENERATED_DIR)) {
    for (const file of fs.readdirSync(GENERATED_DIR).sort()) {
      if (!file.endsWith(".js")) continue;
      const full = path.join(GENERATED_DIR, file);
      const src = fs.readFileSync(full, "utf8");
      const errs = lintRendererSource(src, `generated-renderers/${file}`);
      if (errs.length > 0) continue;
      const mod = await import(pathToFileURL(full).href);
      const bName = mod.block;
      if (!bName) continue;
      if (!blocks[bName]) blocks[bName] = [];
      blocks[bName].push({
        id: mod.id || path.basename(file, ".js"),
        block: bName,
        file: `generated-renderers/${file}`,
        generated: true,
        render: mod.render,
      });
    }
  }

  return blocks;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const reg = await loadRegistry();
  console.log("Renderer Registry (scanned from disk):");
  for (const [b, list] of Object.entries(reg).sort()) {
    console.log(`  ${b}: ${list.length} families [${list.map((x) => x.id).join(", ")}]`);
  }
}
