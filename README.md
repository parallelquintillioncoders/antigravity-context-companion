# Antigravity Context Companion (ACC)

Local-first project indexing, a human-readable project tree/dashboard, and MCP context tools for Antigravity.

## Install

Requirements: Node.js 18+ and Python 3.10+.

```bash
npm install -g github:parallelquintillioncoders/antigravity-context-companion
```

Open a terminal in the project folder and run:

```bash
acc init
```

The first run creates an isolated Python environment under `~/.acc/runtime`, installs engine dependencies, indexes the current project, and registers ACC with Antigravity's user MCP configuration. Restart/refresh Antigravity MCP servers afterward.

Use without global installation:

```bash
npx github:parallelquintillioncoders/antigravity-context-companion init
```

## Commands

- `acc init` — first-time setup, index current directory and register MCP
- `acc index` — incremental index refresh
- `acc dashboard` — local dashboard at http://127.0.0.1:8765
- `acc install-mcp` — register/update the Antigravity MCP entry
- `acc mcp` — run MCP server over stdio

## Features

- Incremental SHA-256 file indexing
- SQLite FTS5 full-text search; no vector database required
- Human-readable project tree and browser dashboard
- MCP tools for overview, tree, search, symbol lookup, bounded file reads and edit-context candidates
- Recursive file watcher while MCP server or dashboard is running
- Common generated/dependency directories excluded
- Local-first: project content and index remain on the developer's machine

ACC does not edit project files. The AI remains responsible for edits and verification.

## Suggested Antigravity rule

> Before exploring the repository manually, use ACC MCP tools. Start with `acc_project_overview` when structure is unknown. For a task, call `acc_prepare_edit_context`, then `acc_find_symbol` and `acc_search_files` as needed. Read only relevant line ranges with `acc_get_file_context`. Verify current file contents before editing.

## MVP limitations

- Python symbols use AST parsing; other languages use lightweight declaration-pattern detection.
- Dependency edges are preliminary text-derived hints.
- Context selection is keyword-based, not an LLM semantic planner.
- Token counts are estimates, not Antigravity billing metrics.
- Optional VS Code-compatible extension is source-only; it is not automatically installed into Antigravity.

## Security

- Dashboard binds to 127.0.0.1 only.
- MCP reads are restricted to the configured project root.
- Avoid indexing secrets or sensitive files.
- Review the selected project root before enabling MCP access.

## License

MIT
