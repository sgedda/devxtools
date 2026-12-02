import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { extractFaq } from '../src/lib/faq';

// Guardrails for the AI-agent cluster: a visible "facts checked" date, full product names,
// no superlatives, Hermes Agent before Grok Bot, and Mockifyer disclosed and never first.
const load = (file: string) => {
  const { data, content } = matter(readFileSync(join(process.cwd(), 'src/content/articles', file), 'utf-8'));
  return { data, content };
};

const comparison = load('grok-bot-vs-hermes-agent.md');
const mcpGuide = load('mcp-servers-api-testing.md');
const playwrightMcp = load('playwright-mcp.md');
const agentsForTesting = load('ai-agents-for-testing.md');

const EDITORIAL_NOTE =
  'devxtools.dev is independent: no vendor paid for placement or reviewed this page, and we use no affiliate links.';

describe.each([
  ['grok-bot-vs-hermes-agent', comparison],
  ['mcp-servers-api-testing', mcpGuide],
  ['playwright-mcp', playwrightMcp],
  ['ai-agents-for-testing', agentsForTesting],
])('%s', (_name, { data, content }) => {
  it('has a title of 60 characters or fewer ending in "| DevXTools"', () => {
    expect(data.title.length).toBeLessThanOrEqual(60);
    expect(data.title).toMatch(/\| DevXTools$/);
  });

  it('shows the facts-checked date and DevXTools as author', () => {
    expect(content).toMatch(/Facts checked on \d{1,2} [A-Z][a-z]{2} 2026/);
    expect(data.author).toBe('DevXTools');
    expect(data.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(data.dateModified >= data.datePublished).toBe(true);
  });

  it('never calls anything "best" and never shortens Grok Bot to "Grok"', () => {
    const text = `${data.title} ${data.description} ${data.affiliation ?? ''} ${content}`;
    expect(text).not.toMatch(/\bbest\b/i);
    // Allowed: "Grok Bot", the separate "Grok chat app" in the disambiguation, "SuperGrok".
    const bare = text.match(/\bGrok\b(?! Bot| chat app|, the chat app)/g) ?? [];
    expect(bare).toEqual([]);
  });

  it('has an FAQ that becomes FAQPage JSON-LD', () => {
    expect(data.schema).toContain('FAQPage');
    expect(extractFaq(content).length).toBeGreaterThanOrEqual(5);
  });

  it('names Mockifyer only with a disclosure', () => {
    if (/Mockifyer/.test(content)) {
      expect(data.affiliation).toMatch(/^\*\*Disclosure:\*\* Mockifyer.*built by Sebastian Gedda/);
    }
  });
});

describe('grok-bot-vs-hermes-agent', () => {
  it('keeps the editorial note in one spot (the affiliation field) with no maintainer-usage line', () => {
    expect(comparison.data.affiliation).toBe(`**Editorial note:** ${EDITORIAL_NOTE}`);
    expect(comparison.content).not.toContain('Editorial note');
    expect(`${comparison.data.affiliation} ${comparison.content}`).not.toMatch(/uses Grok Bot/);
  });

  it('lists Hermes Agent before Grok Bot in the comparison table', () => {
    const header = comparison.content.split('\n').find(l => l.startsWith('| |'));
    expect(header).toBe('| | Hermes Agent | Grok Bot |');
  });

  it('has a section on where Hermes Agent wins', () => {
    expect(comparison.content).toContain('## Where Hermes Agent wins');
  });
});

describe('mcp-servers-api-testing', () => {
  it('keeps the Mockifyer disclosure, drops the Grok Bot one, and reuses the editorial note', () => {
    expect(mcpGuide.data.affiliation).not.toMatch(/Grok Bot/);
    expect(mcpGuide.data.affiliation).toContain(EDITORIAL_NOTE);
  });

  it('lists Mockifyer last in the at-a-glance table', () => {
    const rows = mcpGuide.content
      .split('## At a glance')[1]
      .split('\n## ')[0]
      .split('\n')
      .filter(l => l.startsWith('| ['));
    expect(rows.length).toBeGreaterThan(1);
    expect(rows[rows.length - 1]).toContain('Mockifyer');
    expect(rows.slice(0, -1).some(r => r.includes('Mockifyer'))).toBe(false);
  });
});

describe('ai-agents-for-testing', () => {
  it('does not list Grok Bot first among always-on agents', () => {
    const rows = agentsForTesting.content
      .split('**Always-on personal agents**')[1]
      .split('\n\n')[1]
      .split('\n')
      .filter(l => l.startsWith('| ['));
    expect(rows[0]).toContain('Hermes Agent');
    expect(rows[rows.length - 1]).toContain('Grok Bot');
  });

  it('mentions Mockifyer last in the mock-server list', () => {
    const items = agentsForTesting.content
      .split('## Pattern 3: stand up a mock server')[1]
      .split('\n## ')[0]
      .split('\n')
      .filter(l => l.startsWith('- '));
    expect(items[items.length - 1]).toMatch(/^- Mockifyer \(disclosed/);
    expect(items.slice(0, -1).some(i => i.includes('Mockifyer'))).toBe(false);
  });
});

// Markdown smart punctuation turns a bare "--flag" into an en/em dash, so CLI flags must sit in
// `code` (or a fenced block). Strip fences and inline code, then look for any leftover "--".
const proseOnly = (content: string) =>
  content
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '')
    .replace(/^\s*\|?[\s:|-]*-{3,}[\s:|-]*\|?\s*$/gm, '') // table separator rows and --- rules
    .replace(/`[^`\n]+`/g, '');

describe.each([
  ['grok-bot-vs-hermes-agent', comparison],
  ['mcp-servers-api-testing', mcpGuide],
  ['playwright-mcp', playwrightMcp],
  ['ai-agents-for-testing', agentsForTesting],
])('%s punctuation', (_name, { content }) => {
  it('has no double hyphen outside code (it would render as a dash)', () => {
    expect(proseOnly(content)).not.toMatch(/--/);
  });
});

describe('cross-page leftovers', () => {
  it('has no "uses Grok Bot" / site-owner usage line on the /comparisons/ index or the new pages', () => {
    const index = readFileSync(join(process.cwd(), 'src/pages/comparisons/index.astro'), 'utf-8');
    const all = [index, comparison.content, mcpGuide.content, playwrightMcp.content, agentsForTesting.content,
      comparison.data.affiliation, mcpGuide.data.affiliation, agentsForTesting.data.affiliation].join('\n');
    expect(all).not.toMatch(/uses Grok Bot|owner uses|maintainer uses/i);
  });

  it('keeps the FAQ JSON-LD flags literal (no dashes) in the Playwright MCP guide', () => {
    const answers = extractFaq(playwrightMcp.content).map(f => f.answer).join(' ');
    expect(answers).toContain('--port');
    expect(answers).toContain('--caps=network');
    expect(answers).not.toMatch(/[\u2013\u2014](port|caps)/);
  });

  it('has no @playwright/mcp@latest install snippet in the MCP hub, and links to the setup guide', () => {
    const fences = mcpGuide.content.match(/^```[\s\S]*?^```/gm) ?? [];
    expect(fences.some(f => f.includes('@playwright/mcp'))).toBe(false);
    expect(mcpGuide.content).toContain('](/guides/playwright-mcp/)');
  });

  it('links the AI-agents guide to the Playwright tool page', () => {
    expect(agentsForTesting.content).toContain('](/tools/playwright/)');
  });
});

describe('editor tweaks', () => {
  it('gives the Playwright MCP guide the same editorial note as the comparison', () => {
    expect(playwrightMcp.data.affiliation).toBe(`**Editorial note:** ${EDITORIAL_NOTE}`);
  });

  it('opens the comparison with Hermes Agent named first', () => {
    const firstPara = comparison.content.split('\n').find(l => l.startsWith('**'));
    expect(firstPara).toMatch(/^\*\*Hermes Agent and Grok Bot/);
  });

  it('dates the k6 MCP release instead of implying it is new', () => {
    expect(mcpGuide.content).toMatch(/v0\.7\.0 \(released 5 Oct 2026/);
  });

  it('keeps comparison facts on the 2 Dec docs check and points to the recorded tutorial', () => {
    expect(comparison.content).toContain('Facts checked on 2 Dec 2026');
    expect(comparison.content).toContain('v0.23.6');
    expect(comparison.content).toContain('release notes dated 1 Dec 2026, published on GitHub 2 Dec 2026');
    expect(comparison.content).toContain('as of 30 Nov 2026');
    expect(comparison.content).not.toContain('v0.23.5');
    expect(comparison.content).toContain("This comparison's Hermes Agent details come from Nous Research's docs and repo, not from a run done for this page.");
    expect(comparison.content).toContain('](/guides/hermes-agent-tutorial/)');
    expect(comparison.content).toContain('Hermes Agent v0.23.6, 2 Dec 2026');
    expect(comparison.content).not.toContain("We haven't run Hermes Agent for this page");
  });
  it('points the comparison memory/scheduling copy at the tutorial fragment', () => {
    expect(comparison.content).toContain("](/guides/hermes-agent-tutorial/#why-use-hermes-agent-instead-of-a-coding-cli)");
    expect(comparison.content).toContain("Hermes Agent's memory and scheduled runs in practice");
  });

});
