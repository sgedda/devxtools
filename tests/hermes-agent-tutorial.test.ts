import { existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it } from 'vitest';
import { extractFaq } from '../src/lib/faq';

const file = join(process.cwd(), 'src/content/articles/hermes-agent-tutorial.mdx');
const { data, content } = matter(readFileSync(file, 'utf-8'));
const EDITORIAL_NOTE =
  'devxtools.dev is independent: no vendor paid for placement or reviewed this page, and we use no affiliate links.';

const SLUGS = [
  'hermes-step-0a-install',
  'hermes-step-0b-portal-login',
  'hermes-step-0c-model',
  'hermes-step-0d-mcp-and-skills',
  'hermes-step-1-clone-and-read',
  'hermes-step-2-add-test',
  'hermes-step-3-run-tests',
  'hermes-step-4-fix',
  'hermes-step-5-summary',
] as const;

const proseOnly = (text: string) =>
  text
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '')
    .replace(/^\s*\|?[\s:|-]*-{3,}[\s:|-]*\|?\s*$/gm, '')
    .replace(/`[^`\n]+`/g, '');

describe('hermes-agent-tutorial', () => {
  it('has a title of 60 characters or fewer ending in "| DevXTools"', () => {
    expect(data.title.length).toBeLessThanOrEqual(60);
    expect(data.title).toMatch(/\| DevXTools$/);
    expect(data.slug).toBe('/guides/hermes-agent-tutorial/');
    expect(data.author).toBe('DevXTools');
  });

  it('shows the facts-checked date, version, model and editorial note', () => {
    expect(content).toContain('Facts checked on 2 Dec 2026');
    expect(content).toContain('v0.23.6');
    expect(content).toContain('openai/gpt-6.2-sol');
    expect(data.affiliation).toBe(`**Editorial note:** ${EDITORIAL_NOTE}`);
    expect(`${data.affiliation} ${content}`).not.toMatch(/uses Grok Bot/);
  });

  it('never calls anything best, never shortens Grok Bot, and has no bare double hyphen', () => {
    const text = `${data.title} ${data.description} ${data.affiliation} ${content}`;
    expect(text).not.toMatch(/\bbest\b/i);
    const bare = text.match(/\bGrok\b(?! Bot)/g) ?? [];
    expect(bare).toEqual([]);
    expect(proseOnly(content)).not.toMatch(/--/);
  });

  it('links both required pages, describes the replay login, and keeps smart approvals', () => {
    expect(content).toContain('](/comparisons/grok-bot-vs-hermes-agent/)');
    expect(content).toContain('](/guides/playwright-mcp/)');
    expect(content).toMatch(/replay/i);
    expect(content).toMatch(/\[redacted\]/);
    expect(content).toMatch(/smart/);
    expect(content).toContain('`--yolo`');
    expect(extractFaq(content).length).toBeGreaterThanOrEqual(5);
  });

  it('describes the recorded @latest command and pins 0.0.86 for copy-paste', () => {
    expect(content).toContain('@playwright/mcp@latest');
    expect(content).toMatch(/resolved to 0\.0\.86 on 2 Dec 2026/);
    const fences = [...content.matchAll(/^```(?:bash)?\n([\s\S]*?)^```/gm)].map(m => m[1]);
    const pinned = fences.filter(f => f.includes('@playwright/mcp@0.0.86'));
    const recorded = fences.filter(f => f.includes('@playwright/mcp@latest'));
    expect(pinned.length).toBeGreaterThanOrEqual(1);
    expect(recorded.length).toBeGreaterThanOrEqual(1);
    expect(pinned.some(f => f.includes('hermes mcp add playwright'))).toBe(true);
  });

  it('ships all nine StepClips as mp4, webm and webp', () => {
    const dir = join(process.cwd(), 'public/videos/tutorials/hermes-agent');
    for (const slug of SLUGS) {
      for (const ext of ['mp4', 'webm', 'webp'] as const) {
        expect(existsSync(join(dir, `${slug}.${ext}`)), `${slug}.${ext}`).toBe(true);
      }
    }
  });
});
