# Grid Status

Real-time and historical electricity grid data from the EIA and from North American ISOs, including CAISO, ERCOT, ISO-NE, MISO, NYISO, PJM, SPP, IESO and AESO. Ask about prices, load, fuel mix or forecasts, and your assistant finds the right dataset, queries it and answers with the numbers.

This plugin connects your assistant to the Grid Status MCP server at `https://api.gridstatus.io/mcp`. It contains no code and runs nothing on your machine.

To install it in Claude Code, run:

```text
/plugin install gridstatus --marketplace gridstatus/gridstatus-plugins
```

## Sign in

The first time you use it, your client opens a browser window where you sign in to your Grid Status account and approve access. There's no API key to create or paste. If you don't have an account, [sign up for free](https://www.gridstatus.io/sign-up).

It works on every Grid Status plan, including Free, and sees the same datasets and features your plan includes. The dashboard tools need a plan with dashboards and the export tools need a plan with bulk CSV exports; on other plans they say the feature isn't available. `gridstatus_run_sql` appears only if your plan includes SQL access.

## Tools

| Tool | What it does |
| --- | --- |
| `gridstatus_whoami` | Shows the signed-in account, organization and plan |
| `gridstatus_search_datasets` | Searches datasets and their columns |
| `gridstatus_query_dataset` | Fetches rows with time ranges, filters and resampling |
| `gridstatus_run_sql` | Runs a read-only SQL query across datasets |
| `gridstatus_search_interconnection_queue` | Searches interconnection queues for planned plants |
| `gridstatus_search_insights` | Searches Grid Status Insights posts |
| `gridstatus_get_insight` | Reads an Insights post |
| `gridstatus_list_dashboards` | Lists the dashboards saved to your account |
| `gridstatus_get_dashboard` | Reads one of your dashboards |
| `gridstatus_list_dataset_exports` | Lists the daily bulk CSV exports for a dataset |
| `gridstatus_get_dataset_export_url` | Returns a download link for an export |
| `gridstatus_search_docs` | Searches the Grid Status docs |
| `gridstatus_get_doc_page` | Reads a docs page |
| `gridstatus_send_feedback` | Sends a bug report or suggestion to the Grid Status team |

All tools are read-only except `gridstatus_send_feedback`. No tool changes your account or dashboards.

## Data handling

Each tool call sends Grid Status the inputs your assistant chose, such as a dataset name, a SQL query or a search phrase. Grid Status logs each call, including those inputs, to fix failures and to see which tools people use. The server doesn't see the rest of your conversation. `gridstatus_send_feedback` sends the report your assistant writes to the Grid Status team. See the [privacy policy](https://www.gridstatus.io/privacy-policy).

## Links

- [Documentation](https://docs.gridstatus.io/developers/ai-agents/mcp-server)
- [Support](https://www.gridstatus.io/contact), or email support@gridstatus.io
- [Terms of use](https://www.gridstatus.io/legal/terms_of_use.pdf)
