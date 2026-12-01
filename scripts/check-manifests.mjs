#!/usr/bin/env node
// Each plugin carries three per-tool manifests, and each tool has its own
// marketplace file at the repo root. This checks they stay in sync: every
// plugin directory has all three manifests, manifest names match the
// directory, and every plugin is listed in all three marketplace files.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => JSON.parse(readFileSync(path, "utf8"));

let failed = false;
const err = (msg) => {
  console.error(`FAIL ${msg}`);
  failed = true;
};

const marketplaceFiles = {
  claude: ".claude-plugin/marketplace.json",
  cursor: ".cursor-plugin/marketplace.json",
  codex: ".agents/plugins/marketplace.json",
};
const listed = {};
for (const [tool, file] of Object.entries(marketplaceFiles)) {
  listed[tool] = new Set(read(join(root, file)).plugins.map((p) => p.name));
}

const plugins = readdirSync(join(root, "plugins"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

for (const plugin of plugins) {
  const manifests = {
    claude: ".claude-plugin/plugin.json",
    cursor: ".cursor-plugin/plugin.json",
    codex: ".codex-plugin/plugin.json",
  };
  const versions = new Set();
  for (const [tool, file] of Object.entries(manifests)) {
    const path = join(root, "plugins", plugin, file);
    if (!existsSync(path)) {
      err(`${plugin}: missing ${tool} manifest (${file})`);
      continue;
    }
    const manifest = read(path);
    if (manifest.name !== plugin) {
      err(`${plugin}: ${tool} manifest name is "${manifest.name}", expected "${plugin}"`);
    }
    if (!manifest.version) {
      err(`${plugin}: ${tool} manifest is missing version`);
    } else {
      versions.add(manifest.version);
    }
    if (tool === "codex" && !manifest.description) {
      err(`${plugin}: codex manifest requires description`);
    }
    // Codex only loads skills, and only via an explicit manifest pointer —
    // without it the plugin installs but does nothing there.
    if (tool === "codex" && existsSync(join(root, "plugins", plugin, "skills")) && !manifest.skills) {
      err(`${plugin}: has skills/ but codex manifest is missing "skills": "./skills/"`);
    }
    // Cursor reads mcp.json, not .mcp.json — sharing one file requires the
    // manifest to point at it.
    if (tool === "cursor" && existsSync(join(root, "plugins", plugin, ".mcp.json")) && !manifest.mcpServers) {
      err(`${plugin}: has .mcp.json but cursor manifest is missing "mcpServers": "./.mcp.json"`);
    }
    if (!listed[tool].has(plugin)) {
      err(`${plugin}: not listed in ${marketplaceFiles[tool]}`);
    }
  }
  if (versions.size > 1) {
    err(`${plugin}: manifest versions disagree (${[...versions].join(", ")})`);
  }
}

for (const [tool, names] of Object.entries(listed)) {
  for (const name of names) {
    if (!plugins.includes(name)) {
      err(`${marketplaceFiles[tool]}: lists "${name}" but plugins/${name}/ does not exist`);
    }
  }
}

if (failed) process.exit(1);
console.log(`OK ${plugins.length} plugin(s) consistent across claude, cursor, and codex`);
