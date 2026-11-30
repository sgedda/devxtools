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
    expect(content).toContain('Facts checked on 30 Nov 2026');
    expect(data.author).toBe('DevXTools');
    expect(data.dateModified).toBe('2026-11-30');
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
