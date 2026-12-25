---
title: "Grok Bot vs Hermes Agent for Developers | DevXTools"
description: "Grok Bot and Nous Research's Hermes Agent compared: where each runs, model choice, cost, always-on jobs, MCP and coding handoff. Sourced and dated."
slug: "/comparisons/grok-bot-vs-hermes-agent/"
canonical: "https://devxtools.dev/comparisons/grok-bot-vs-hermes-agent/"
h1: "Grok Bot vs Hermes Agent: how they differ"
primary_keyword: "grok bot vs hermes agent"
breadcrumbs: [{ name: "Home", url: "/" }, { name: "Comparisons", url: "/comparisons/" }, { name: "Grok Bot vs Hermes Agent", url: "/comparisons/grok-bot-vs-hermes-agent/" }]
schema: ["TechArticle", "BreadcrumbList", "FAQPage"]
author: "DevXTools"
datePublished: "2026-11-30"
dateModified: "2026-12-25"
affiliation: "**Editorial note:** devxtools.dev is independent: no vendor paid for placement or reviewed this page, and we use no affiliate links."
---

> **Facts checked on 2 Dec 2026** (Hermes release versions updated 25 Dec 2026) against official docs, pricing pages, GitHub and release notes only. Both products change every week, so check prices and plan names again before you buy. This comparison's Hermes Agent details come from Nous Research's docs and repo, not from a run done for this page. For a recorded hands-on run (Hermes Agent v0.23.6, 2 Dec 2026), see the [Hermes Agent tutorial](/guides/hermes-agent-tutorial/). Prices dated 30 Nov 2026 stay as of that check.

**Hermes Agent and Grok Bot are both always-on AI agents with memory, skills, schedules and MCP support, but they make opposite choices about who runs the machine.** [Hermes Agent](https://hermes-agent.nousresearch.com/docs) from Nous Research is MIT-licensed software you install on your own laptop, server or sandbox (or pay Nous to host), with the model you choose. [Grok Bot](https://docs.x.ai/grok-bot/overview) from SpaceXSI is a hosted service: your Bots share a cloud computer that SpaceXSI runs, and the service picks the model for each task.

## Which Hermes, and Grok Bot vs the Grok chat app

Search results mix up four products, so to be clear:

- **Hermes Agent** (this page) is Nous Research's agent: [github.com/NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent).
- **Hermes the JavaScript engine** is an open-source JavaScript engine optimized for React Native and used by default in React Native apps ([React Native docs](https://reactnative.dev/docs/hermes)). Its source lives in the MIT-licensed [meta/hermes](https://github.com/meta/hermes) repo. It has nothing to do with agents. Our [React Native guides](/guides/mock-api-react-native/) mean this one.
- **Hermes models** are Nous Research's LLMs. For example, [Hermes 4 405B](https://huggingface.co/NousResearch/Hermes-4-405B) is fine-tuned from Llama 3.1 405B, and its weights are published on Hugging Face under the Llama 3 licence, per its model card. Hermes Agent isn't tied to them.
- **Grok Bot** is not the Grok chat app. SpaceXSI's own [FAQ](https://docs.x.ai/grok-bot/faq) says they are two different apps, and Grok Bot signs in with a Cursor account.

## What each one is

**Hermes Agent.** Nous Research calls it "an autonomous agent that gets more capable the longer it runs" ([docs](https://hermes-agent.nousresearch.com/docs)). It runs from a CLI, a terminal UI or the Hermes Desktop app, keeps memory in `MEMORY.md` and `USER.md`, writes its own skills, runs cron jobs and spawns subagents ([features overview](https://hermes-agent.nousresearch.com/docs/user-guide/features/overview)). The repo was created on 22 Jul 2025, is [MIT-licensed](https://github.com/NousResearch/hermes-agent/blob/main/LICENSE), and the latest stable release is [v1.1.1](https://github.com/NousResearch/hermes-agent/releases/tag/v1.1.1) (published on GitHub 24 Dec 2026; the previous stable release was v1.1.0, published on GitHub 23 Dec 2026). An earlier stable release, v0.23.6, had release notes dated 1 Dec 2026, published on GitHub 2 Dec 2026. v1.0.0's upgrade notes list breaking points: the old body-only `X-Webhook-Signature` header is now rejected with a 401, `/reload-mcp` and `/reload-skills` became `/reload mcp` and `/reload skills`, and some messaging platforms and the ByteRover and RetainDB memory providers moved to plugins. See [Hermes Agent's memory and scheduled runs in practice](/guides/hermes-agent-tutorial/#why-use-hermes-agent-instead-of-a-coding-cli).

**Grok Bot.** SpaceXSI describes it as an AI teammate "with access to a real computer in the cloud" ([overview](https://docs.x.ai/grok-bot/overview)). All your Bots share one persistent cloud computer with a browser, terminal and files, keep their own memory, learn skills and run routines, and keep working when your laptop is closed ([how it works](https://docs.x.ai/grok-bot/how-grok-bot-works)). It launched in beta on 11 Aug 2026 ([SpaceXSI](https://x.ai/news/grok-bot-more-plans)).

## At a glance

| | Hermes Agent | Grok Bot |
|---|---|---|
| Maker | Nous Research | SpaceXSI |
| Licence | MIT, open source ([LICENSE](https://github.com/NousResearch/hermes-agent/blob/main/LICENSE)) | Proprietary hosted service. We found no source code or licence in the docs. |
| Where it runs | Your machine (Linux, macOS, WSL2, Windows, Nix, Android/Termux) with local, Docker, SSH, Daytona, Modal or Vercel Sandbox backends, or Hermes Cloud ([docs](https://hermes-agent.nousresearch.com/docs)) | A cloud computer run for you, shared by all your Bots. Runs commands on your own desktop only if you allow it ([FAQ](https://docs.x.ai/grok-bot/faq)). No self-hosted option is documented. |
| Model choice | You pick: Nous Portal, OpenRouter, OpenAI, Anthropic, Google, any OpenAI-compatible endpoint or local models; switch with `/model` | No model picker. Grok Bot picks a SpaceXSI or third-party model per task and doesn't show which ([FAQ](https://docs.x.ai/grok-bot/faq)) |
| Chat surfaces | CLI, Hermes Desktop and 20+ messaging platforms, including Telegram, Discord, Slack, WhatsApp, Signal and Microsoft Teams | Desktop app (macOS, Windows, Linux), iOS and Android, X Chat, @bot on X, and Team Bots in Slack and Microsoft Teams |
| Always on / schedules | Built-in cron with delivery to any platform; always-on if you host it somewhere that stays up, or on Hermes Cloud | Routines on a schedule or trigger; keeps running when your laptop is closed |
| MCP | Any MCP server over stdio or HTTP, with per-server tool filtering | Connectors plus custom MCP servers by URL or command |
| Coding handoff | Bundled skills hand work to the Claude Code and Codex CLIs; optional skill for OpenCode; ACP for VS Code, Zed and JetBrains | Hands coding work to Cursor Cloud Agents |
| Safety defaults | Dangerous-command approval (`smart` mode by default), user allowlists, optional container isolation, MCP credential filtering ([security](https://hermes-agent.nousresearch.com/docs/user-guide/security)) | Auto Review checks actions and is on by default; "Ask first" rules; Vault fills logins without the Bot seeing them. Bots share one computer, so they aren't isolated from each other |
| Price, 30 Nov 2026 | Software free. Optional Nous Portal: Free (pay as you go), Plus $20, Super $100, Ultra $200 a month; paid plans include one Hermes Cloud agent ([pricing](https://hermes-agent.nousresearch.com/ai-models)) | Included in The X Subscription Premium $30, Super $100 and Ultra $200 a month for individuals ([x.ai/bot](https://x.ai/bot)); not in Plus or Free. Also included with legacy Cursor Pro, Pro+, Ultra and Teams plans |

## Where Hermes Agent wins

- **You can read and run the code.** MIT licence, public repo, and you can pin a version. Grok Bot has no public source we could find.
- **Your machine, your data path.** Hermes Agent can run on your laptop, a VPS, a Docker container or a serverless sandbox. Nothing has to leave your network except the model calls you choose, and those can go to a local model. Grok Bot always runs on SpaceXSI's cloud computer.
- **You choose the model.** Pick a provider per task, use a local model, or set fallback providers. Grok Bot doesn't let you pick or see the model.
- **More chat apps.** Telegram, Discord, Signal and WhatsApp are built in. Those aren't listed in Grok Bot's docs.
- **Lower entry cost.** The software is free, the Nous Portal Free tier is pay as you go, and Plus is $20 a month. On The X Subscription, where new Grok Bot customers start, the cheapest plan that includes Grok Bot is Premium at $30 a month.
- **Editor integration.** ACP puts Hermes Agent inside VS Code, Zed or JetBrains, which suits developers who live in an editor.

## Where Grok Bot wins

- **Nothing to host.** No server, Docker or API keys to set up. The cloud computer already has a browser, terminal and files, and it keeps working with your laptop closed.
- **Sign-ins without sharing passwords with the agent.** Vault, 1Password and Secure Forms fill logins into the page, and Grok Bot's docs say the Bot never sees them ([how it works](https://docs.x.ai/grok-bot/how-grok-bot-works)).
- **Approval gate on by default.** Auto Review checks commands and app actions before they run, and you can add plain-language "Ask first" rules.
- **Coding handoff to Cursor.** A Bot can hand a coding job to Cursor Cloud Agents and attach the result to its reply.
- **Team features.** Team Bots in Slack and Microsoft Teams, admin controls, private networks and meetings on Google Meet, Zoom or Microsoft Teams (on Team, Enterprise, Ultra and Super plans, per the [meetings docs](https://docs.x.ai/grok-bot/meetings)).

## The developer angle: API and test work

Both agents can drive the same tools through MCP. If you want an agent to start a mock server, run a k6 smoke test or click through a staging build with Playwright, the MCP server matters more than the agent. See [MCP servers for API testing and mocking](/guides/mcp-servers-api-testing/) for the servers and their limits.

The real differences for API and test work:

- **Where the commands run.** Hermes Agent runs `npm test` or `k6 run` where you installed it, which can be next to your local services. Grok Bot runs them on its cloud computer, so a mock server on `localhost` there is not your laptop's `localhost`. Grok Bot can run commands on your desktop only if you turn that on.
- **Secrets.** Hermes Agent reads keys from your config and filters environment variables passed to MCP subprocesses. Grok Bot asks for API keys through a secret card and keeps logins in Vault. Either way, don't hand an agent production write access.
- **CI is still the judge.** Neither agent replaces a deterministic suite. Let the agent write or fix [Playwright](/tools/playwright/) tests or [Postman](/tools/postman/) collections, then let CI decide. See [using AI agents in API and E2E testing](/guides/ai-agents-for-testing/) for patterns that keep this safe. For a recorded walkthrough that installs Hermes Agent and uses it to add a Playwright test, see the [Hermes Agent tutorial](/guides/hermes-agent-tutorial/).

## Choose Hermes Agent if

- You want open source and self-hosting, or your data can't leave your own infrastructure.
- You want to pick the model per task, including local models.
- Your team talks in Telegram, Discord, Signal or WhatsApp.
- You're happy to run and update a service yourself.

## Choose Grok Bot if

- You want a hosted agent with a browser and terminal and no server to maintain.
- You already pay for The X Subscription or a Cursor plan that includes it.
- You want approval cards and a credential vault turned on from day one.
- Your team works in Slack or Microsoft Teams and you want shared Team Bots.

Neither is the right pick for everyone. If you're unsure, Hermes Agent costs nothing to try with free or local models, and Hermes Agent can import a Grok Bot setup with `hermes migrate grok-bot` ([Nous Research](https://hermes-agent.nousresearch.com/compare)).

## What we couldn't confirm

These aren't published on the official pages we checked on 30 Nov 2026, so we've left them as unknown:

- Grok Bot team-seat prices. The team tab on [x.ai/bot](https://x.ai/bot) didn't render prices for us.
- How much weekly usage each Grok Bot plan includes, in tokens or tasks. The docs only say Super and Ultra get larger pools than Premium.
- Which models Grok Bot uses for a given request. SpaceXSI says it doesn't show them.
- Hermes Cloud's per-day rates for extra or larger agents. Nous says they're "billed by the day" but the rates weren't on the pages we could load.
- How much model usage each Nous Portal plan includes. Nous lists Super as "5× Plus" and Ultra as "10× Plus" without absolute numbers.

## FAQ

### Is Grok Bot the same as the Grok chat app?

No. SpaceXSI's FAQ says Grok, the chat app, and Grok Bot are two different apps. Grok Bot signs in with a Cursor account.

### Is Hermes Agent the same as the Hermes JavaScript engine?

No. Hermes Agent is Nous Research's AI agent. Hermes the JavaScript engine is an open-source engine optimized for React Native, maintained in the meta/hermes repo. Nous Research's Hermes models are a third, separate product.

### Is Hermes Agent free?

The software is free and MIT-licensed. You pay for the models you use, unless you run a local one, and Nous Portal plans cost $0 (pay as you go), $20, $100 or $200 a month as of 30 Nov 2026.

### How much does Grok Bot cost?

As of 30 Nov 2026, Grok Bot is included in The X Subscription Premium ($30 a month), Super ($100) and Ultra ($200) for individuals. Plus and Free don't include it. Legacy Cursor Pro, Pro+, Ultra and Teams plans also include it. Team-seat prices weren't shown on the page we checked.

### Can I self-host Grok Bot?

We found no self-hosted option in Grok Bot's docs. Bots run on a cloud computer assigned to your account. Hermes Agent can be self-hosted.

### Can I choose the model?

In Hermes Agent, yes: any supported provider or a local model. In Grok Bot, no: it picks a model per task and doesn't show which one.

### Do both support MCP?

Yes. Hermes Agent connects to MCP servers over stdio or HTTP with per-server tool filtering. Grok Bot adds MCP servers as connectors by URL or by a command on its computer.

### Which one is better for API testing?

Neither is better in general. Hermes Agent suits you if your services and test tools run on machines you control. Grok Bot suits you if you want a hosted computer with a browser and approval gates. In both cases, the MCP servers you connect and your CI suite do the real testing work.
