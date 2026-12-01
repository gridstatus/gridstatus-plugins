# Grid Status plugins

Plugins that connect AI assistants to [Grid Status](https://www.gridstatus.io) electricity grid data, for Claude, Cursor, ChatGPT and Codex.

| Plugin | What it adds |
| --- | --- |
| [`gridstatus`](plugins/gridstatus) | The Grid Status MCP server: grid datasets, SQL, interconnection queues, Insights, dashboards, exports and docs |

## Install

- **Claude Code:** run `/plugin marketplace add gridstatus/gridstatus-plugins`, then `/plugin install gridstatus@gridstatus-plugins`.
- **Codex:** run `codex plugin marketplace add gridstatus/gridstatus-plugins`, then `codex plugin add gridstatus@gridstatus-plugins`.
- **Cursor:** import this repository as a team marketplace under **Dashboard → Plugins & MCPs**.

To connect the MCP server without a plugin, follow the [setup guide](https://docs.gridstatus.io/developers/ai-agents/mcp-server).

## Layout

Each plugin under `plugins/` has one manifest per client, in `.claude-plugin/`, `.cursor-plugin/` and `.codex-plugin/`, and they share one `.mcp.json`. Each client also has a marketplace file at the repository root. Check them before you push:

```bash
node scripts/check-manifests.mjs
claude plugin validate . --strict
claude plugin validate plugins/gridstatus --profile directory --strict
```

## License

BSD 3-Clause. See [LICENSE](LICENSE).
