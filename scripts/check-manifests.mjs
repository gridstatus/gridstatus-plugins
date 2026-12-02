#!/usr/bin/env node
// Each plugin carries three per-tool manifests, and each tool has its own
// marketplace file at the repo root. This checks they stay in sync: every
// plugin directory has all three manifests, manifest names match the
// directory, and every plugin is listed in all three marketplace files.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve, relative, isAbsolute } from "node:path";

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
    // Codex supports skills and MCP servers; this compatibility manifest
    // must explicitly reference the components included in the package.
    if (tool === "codex" && existsSync(join(root, "plugins", plugin, "skills")) && !manifest.skills) {
      err(`${plugin}: has skills/ but codex manifest is missing "skills": "./skills/"`);
    }
    // Both clients need a reference to the shared MCP configuration.
    if (["cursor", "codex"].includes(tool) && existsSync(join(root, "plugins", plugin, ".mcp.json")) && !manifest.mcpServers) {
      err(`${plugin}: has .mcp.json but ${tool} manifest is missing "mcpServers": "./.mcp.json"`);
    }
    if (tool === "codex") {
      const pluginRoot = join(root, "plugins", plugin);
      const references = {
        skills: manifest.skills,
        mcpServers: manifest.mcpServers,
        apps: manifest.apps,
        hooks: manifest.hooks,
        "interface.composerIcon": manifest.interface?.composerIcon,
        "interface.logo": manifest.interface?.logo,
      };
      for (const [field, value] of Object.entries(references)) {
        // Inline configuration is allowed; only path references need files.
        for (const ref of [value].flat().filter((v) => typeof v === "string")) {
          const target = resolve(pluginRoot, ref);
          const local = relative(pluginRoot, target);
          if (!ref.startsWith("./") || local === ".." || local.startsWith("../") || isAbsolute(local)) {
            err(`${plugin}: codex ${field} must reference a path inside the plugin starting with "./" (${ref})`);
          } else if (!existsSync(target)) {
            err(`${plugin}: codex ${field} references a missing path (${ref})`);
          }
        }
      }
    }
    if (!listed[tool].has(plugin)) {
      err(`${plugin}: not listed in ${marketplaceFiles[tool]}`);
    }
  }
  // Claude's directory refuses any other server field unless the publishing org is Verified.
  const claudeServerFields = new Set(["type", "url", "headers", "timeout", "alwaysLoad", "oauth", "name", "title", "displayName", "description"]);
  const mcpPath = join(root, "plugins", plugin, ".mcp.json");
  if (existsSync(mcpPath)) {
    for (const [name, server] of Object.entries(read(mcpPath).mcpServers ?? {})) {
      for (const field of Object.keys(server).filter((f) => !claudeServerFields.has(f))) {
        err(`${plugin}: .mcp.json server "${name}" has "${field}", which Claude's directory refuses from unverified organizations`);
      }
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
