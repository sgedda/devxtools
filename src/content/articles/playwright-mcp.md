---
title: "Playwright MCP Setup for Test Agents | DevXTools"
description: "How Playwright MCP lets an agent explore and drive a browser, how it differs from Playwright Test in CI, and how to keep a deterministic suite as the source of truth."
slug: "/guides/playwright-mcp/"
canonical: "https://devxtools.dev/guides/playwright-mcp/"
h1: "Set up Playwright MCP for test agents"
primary_keyword: "playwright mcp"
breadcrumbs: [{ name: "Home", url: "/" }, { name: "Guides", url: "/guides/" }, { name: "Playwright MCP setup", url: "/guides/playwright-mcp/" }]
schema: ["TechArticle", "BreadcrumbList", "FAQPage"]
author: "DevXTools"
datePublished: "2026-11-30"
dateModified: "2026-12-02"
tools: ["playwright", "msw", "postman", "mockoon"]
affiliation: "**Editorial note:** devxtools.dev is independent: no vendor paid for placement or reviewed this page, and we use no affiliate links."
---

> **Facts checked on 30 Nov 2026** against [playwright.dev](https://playwright.dev/mcp/introduction), the [microsoft/playwright-mcp README](https://github.com/microsoft/playwright-mcp) and npm. `@playwright/mcp` was at 0.0.86 (released 18 Nov 2026) and Playwright at 1.65.1. The setup below follows the official docs; we haven't benchmarked it. devxtools.dev is independent and has no relationship with Microsoft.

**Playwright MCP gives an AI agent a real browser it can drive through typed tools, but it doesn't replace your Playwright Test suite.** Use it to explore an app, reproduce a bug or draft a test. Then commit the test and let [Playwright Test](/tools/playwright/) in CI decide whether the build passes. This guide covers the official setup, what the agent can and can't do, how network mocking fits in, and the security settings worth changing from the defaults.

For the wider list of MCP servers for API and test tools, see [MCP servers for API testing and mocking](/guides/mcp-servers-api-testing/). For a recorded walkthrough that installs Playwright MCP in Hermes Agent and then uses the Playwright CLI on a Next.js sample, see the [Hermes Agent tutorial](/guides/hermes-agent-tutorial/).

## Install it

Playwright MCP is an npm package published by Microsoft under Apache-2.0. Its README asks for Node.js 20 or newer and works with any MCP client, including VS Code, Cursor, Claude Desktop and Goose. Add it to your client's MCP config:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@0.0.86"]
    }
  }
}
```

The official docs use `@playwright/mcp@latest`. We pin a version here so a new release can't change the agent's tools without you noticing. Upgrade on purpose, after reading the [releases](https://github.com/microsoft/playwright-mcp/releases).

Other documented ways to run it:

- **HTTP instead of stdio:** `npx @playwright/mcp@0.0.86 --port 8931`, then point the client at `http://localhost:8931/mcp`. The README suggests this when the browser needs a display that the client's worker process doesn't have.
- **Docker:** `mcr.microsoft.com/playwright/mcp`. The README says the image only supports headless Chromium.
- **A config file:** `--config path/to/config.json` instead of a long list of flags.

## The flags that matter for testing

| Flag | Default | Why you'd change it |
|---|---|---|
| `--isolated` | Off: a persistent profile keeps cookies and logins between sessions | Start every session clean, like a test does |
| `--storage-state <path>` | None | Load a known logged-in state in isolated mode, the same `storageState` file your tests use |
| `--headless` | Headed | Run without a window, for example on a server |
| `--caps <list>` | Core tools only | Turn on extra tool groups, such as `network` for route mocking or `testing` for assertions and locator generation |
| `--browser <name>` | Not stated in the README | Pick `chrome`, `firefox`, `webkit` or `msedge` explicitly |
| `--test-id-attribute` | `data-testid` | Match the attribute your tests use |
| `--secrets <path>` | None | Read secrets from a dotenv file |
| `--allowed-origins` / `--blocked-origins` | Allow all | Narrow where the browser goes. The README says these are **not** a security boundary |

The persistent profile is stored per workspace, under `~/.cache/ms-playwright/` on Linux. If an agent logged in to staging yesterday, it's still logged in today unless you use `--isolated` or delete the profile.

## Agent exploration vs the committed suite

The two do different jobs, and it helps to keep them apart.

**Playwright MCP is for exploring.** The agent reads an accessibility snapshot of the page, picks an element by its reference, and calls a tool such as `browser_click` or `browser_type`. That's good for "find out why checkout fails on WebKit" or "click through the new settings page and list what breaks". With `--caps=testing` it can also generate a locator (`browser_generate_locator`) or check that text is visible.

**Playwright Test is the source of truth.** A `.spec.ts` file runs the same steps every time, in parallel, with retries, traces and a pass/fail exit code that CI can block on. An agent session can't give you that.

So the workflow looks like this:

1. The agent explores with Playwright MCP and finds a bug or a missing test.
2. The agent, or you, writes a Playwright Test spec using the locators it found.
3. You review the spec and commit it.
4. CI runs the spec on every change. The MCP session is thrown away.

Playwright also ships **Playwright Test Agents**: a planner, a generator and a healer, set up with `npx playwright init-agents --loop=vscode` (or `claude`, `codex`, `opencode`). The [docs](https://playwright.dev/docs/test-agents) describe them as instructions plus MCP tools that write Markdown test plans to `specs/` and Playwright tests to `tests/`. They follow the same split: the agent writes tests, and the test files are what you keep.

### MCP or the Playwright CLI?

Microsoft's own docs say coding agents working in a large codebase may do better with the [Playwright CLI and skills](https://github.com/microsoft/playwright-cli), because shell commands use fewer tokens than MCP tool schemas and page snapshots. Playwright MCP suits long exploratory sessions where the agent needs to keep the browser state and reason over the page structure. If your agent mostly edits test files and runs `npx playwright test`, it may not need MCP at all.

## Network mocking: what belongs where

With `--caps=network`, Playwright MCP adds `browser_route`, `browser_route_list`, `browser_unroute` and `browser_network_state_set` (offline mode). That's handy for quick questions such as "what does the page show if `/api/cart` returns a 500?"

But a mock the agent set up in a session disappears with the session. Mocks your tests rely on belong in code:

- **In a Playwright test:** `page.route()` in the spec or a fixture. See [mocking APIs in Playwright](/guides/mock-api-playwright/).
- **Shared between the app, unit tests and E2E:** [MSW](/tools/msw/) handlers that live in the repo. See the [MSW + React + Playwright tutorial](/guides/msw-react-playwright-tutorial/).
- **A standalone mock server** that several apps call: [Mockoon](/tools/mockoon/), which has its own MCP command. See below.

A good use of the agent is to try a failure with `browser_route`, then write the same mock as `page.route()` in a committed test.

## Security notes

The README states plainly that Playwright MCP is **not** a security boundary, and points to the MCP project's [security guidance](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices). In practice:

- **Least privilege.** Point the agent at local or staging builds, and give it test accounts, not your own logins. Use `--isolated` so sessions don't inherit cookies.
- **Be careful with code execution.** `browser_evaluate` runs JavaScript in the page, and `browser_run_code_unsafe` runs a Playwright snippet. Both are core tools.
- **Keep file access narrow.** By default the server only reads files inside the workspace roots and blocks `file://` URLs. Don't pass `--allow-unrestricted-file-access` unless you need it.
- **Pin and review versions.** As above, pin `@playwright/mcp` rather than using `@latest`.
- **Advisories.** The microsoft/playwright-mcp repo had no published GitHub security advisories when we checked on 30 Nov 2026. Microsoft asks for vulnerabilities to be reported to MSRC, per the repo's SECURITY.md. Check again before you rely on this.

## When to use Postman MCP or Mockoon instead

Playwright MCP drives a browser. If the job doesn't need a browser, another server fits better:

- **Working with API requests and collections:** [Postman MCP](/guides/mcp-servers-api-testing/#postman-mcp-collections-specs-and-mocks-in-your-workspace) edits collections, specs, environments and mocks in your Postman workspace.
- **Starting and stopping a local mock API:** [Mockoon CLI's `mcp` command](/guides/mcp-servers-api-testing/#mockoon-cli-local-mock-servers-on-demand) lists, starts and stops Mockoon mocks.
- **Testing the API directly:** a request-level test is faster and steadier than clicking through a UI. Use your API client or test runner for that, and keep the browser for UI behaviour.

## FAQ

### What is Playwright MCP?

It's Microsoft's MCP server for Playwright. It lets an AI agent control a real browser through tools such as `browser_navigate`, `browser_click` and `browser_type`, using accessibility snapshots instead of screenshots.

### How do I install Playwright MCP?

Add an entry to your MCP client's config that runs `npx @playwright/mcp` with a version. It needs Node.js 20 or newer. You can also run it over HTTP with `--port` or from the `mcr.microsoft.com/playwright/mcp` Docker image, which only supports headless Chromium.

### Is Playwright MCP the same as Playwright Test?

No. Playwright MCP lets an agent drive a browser interactively. Playwright Test runs committed spec files in CI with a pass/fail exit code. Use the first to explore and draft tests, and the second as the source of truth.

### Can Playwright MCP mock network requests?

Yes, with `--caps=network`, which adds `browser_route` and related tools. Those mocks only last for the session, so put mocks your tests depend on in `page.route()` or MSW handlers in the repo.

### Should I use Playwright MCP or the Playwright CLI with a coding agent?

Microsoft's docs suggest the CLI with skills for coding agents in large codebases, because it uses fewer tokens. MCP suits long exploratory sessions that need to keep browser state.

### Is Playwright MCP safe to point at production?

Its README says it is not a security boundary. Use test accounts, isolated sessions and local or staging builds, and keep production credentials away from the agent.
