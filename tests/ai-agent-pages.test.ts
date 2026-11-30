import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { extractFaq } from '../src/lib/faq';

// Guardrails for the AI-agent cluster (Grok Bot vs Hermes Agent, MCP servers hub):
// disclosure up top, a visible "facts checked" date, full product names, no superlatives,
// and Mockifyer / Grok Bot never listed first.
const load = (file: string) => {
  const { data, content } = matter(readFileSync(join(process.cwd(), 'src/content/articles', file), 'utf-8'));
  return { data, content };
};

const comparison = load('grok-bot-vs-hermes-agent.md');
const mcpGuide = load('mcp-servers-api-testing.md');

describe.each([
  ['grok-bot-vs-hermes-agent', comparison],
  ['mcp-servers-api-testing', mcpGuide],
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

  it('opens with a disclosure', () => {
    expect(data.affiliation).toMatch(/^\*\*Disclosure:\*\*/);
  });

  it('never calls anything "best" and never shortens Grok Bot to "Grok"', () => {
    const text = `${data.title} ${data.description} ${data.affiliation} ${content}`;
    expect(text).not.toMatch(/\bbest\b/i);
    // Allowed: "Grok Bot", the separate "Grok chat app" in the disambiguation, "SuperGrok".
    const bare = text.match(/\bGrok\b(?! Bot| chat app|, the chat app)/g) ?? [];
    expect(bare).toEqual([]);
  });

  it('has an FAQ that becomes FAQPage JSON-LD', () => {
    expect(extractFaq(content).length).toBeGreaterThanOrEqual(5);
  });
});

describe('grok-bot-vs-hermes-agent', () => {
  it('discloses that the site owner uses Grok Bot', () => {
    expect(comparison.data.affiliation).toMatch(/uses Grok Bot/);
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
  it('discloses Mockifyer and lists it last in the at-a-glance table', () => {
    expect(mcpGuide.data.affiliation).toMatch(/Mockifyer.*built by Sebastian Gedda/);
    const rows = mcpGuide.content
      .split('## At a glance')[1]
      .split('\n## ')[0]
      .split('\n')
      .filter(l => l.startsWith('| [') );
    expect(rows.length).toBeGreaterThan(1);
    expect(rows[rows.length - 1]).toContain('Mockifyer');
    expect(rows.slice(0, -1).some(r => r.includes('Mockifyer'))).toBe(false);
  });
});
