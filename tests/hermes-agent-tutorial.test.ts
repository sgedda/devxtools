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
  'hermes-step-6a-save-skill-and-memory',
  'hermes-step-6b-recall-new-session',
  'hermes-step-6c-cron-telegram',
  'hermes-step-6d-cron-telegram-result',
] as const;

const proseOnly = (text: string) =>
  text
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '')
    .replace(/^\s*\|?[\s:|-]*-{3,}[\s:|-]*\|?\s*$/gm, '')
    .replace(/\blabel="[^"]*"/g, '')
    .replace(/\bclass="[^"]*"/g, '')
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
    expect(content).toContain('https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp');
    expect(content).toContain('https://hermes-agent.nousresearch.com/docs/reference/cli-commands');
    const fences = [...content.matchAll(/^```(?:bash|yaml)?\n([\s\S]*?)^```/gm)].map(m => m[1]);
    const pinned = fences.filter(f => f.includes('@playwright/mcp@0.0.86'));
    const recorded = fences.filter(f => f.includes('@playwright/mcp@latest'));
    expect(pinned.length).toBeGreaterThanOrEqual(2); // YAML + bash
    expect(recorded.length).toBeGreaterThanOrEqual(1);
    expect(pinned.some(f => f.includes('hermes mcp add playwright'))).toBe(true);
    expect(pinned.some(f => f.includes('mcp_servers:'))).toBe(true);
  });

  it('does not guess a ChatGPT-plan cause for the $0.00 credits, in the page or the FAQ', () => {
    expect(content).not.toMatch(/likely coverage/i);
    expect(content).not.toContain('ChatGPT-linked');
    expect(content).toContain('Portal credits showed **$0.00** when we checked (not captured in a clip), and a test request still succeeded. We do not know why: we did not confirm that a ChatGPT account was connected.');
    const faq = extractFaq(content).find(q => /which model/i.test(q.question));
    expect(faq?.answer).toContain('Portal credits showed $0.00 when we checked (not captured in a clip), and a request still succeeded; we do not know why.');
    expect(faq?.answer).not.toMatch(/likely coverage/i);
  });

  it('uses Hermes Agent in full, calls clip 0b a scripted re-creation, and explains clip 2', () => {
    const stripped = content
      .replace(/Hermes Agent/g, '')
      .replace(/Hermes Cloud/g, '')
      .replace(/Hermes JavaScript engine/g, '')
      .replace(/Hermes models/g, '')
      .replace(/Which Hermes\?/g, '')
      .replace(/`[^`]+`/g, '')
      .replace(/hermes-agent[^\s)"']*/g, '');
    expect(stripped).not.toMatch(/\bHermes\b/);
    expect(content).toMatch(/scripted, redacted re-creation/);
    expect(content).toMatch(/three failed test runs, each marked ✗ with exit 1/);
    expect(content).toMatch(/at normal speed the recording runs about 4 minutes 33 seconds/);
  });

  it('ships all StepClips as mp4, webm and webp', () => {
    const dir = join(process.cwd(), 'public/videos/tutorials/hermes-agent');
    for (const slug of SLUGS) {
      for (const ext of ['mp4', 'webm', 'webp'] as const) {
        expect(existsSync(join(dir, `${slug}.${ext}`)), `${slug}.${ext}`).toBe(true);
      }
    }
  });

  it('adds the coding-CLI section, cron-to-Telegram clips, and FAQ, and mentions Claude Code and Codex once', () => {
    expect(content).toContain('## Why use Hermes Agent instead of a coding CLI');
    expect(content).toContain('### Memory and skills that carry over between sessions');
    expect(content).toContain('### Scheduled test runs that report to Telegram');
    expect(content).not.toContain('Clip placeholder — not recorded yet.');
    expect(content).toContain('hermes-step-6c-cron-telegram');
    expect(content).toContain('hermes-step-6d-cron-telegram-result');
    expect(content).toContain('/assets/tutorials/hermes-agent/telegram-cron-messages.webp');
    expect(content).toContain('/assets/tutorials/hermes-agent/telegram-cron-messages.png');
    expect(content).toContain('The two messages Hermes Agent delivered to Telegram on 2 Dec 2026');
    expect(content).toMatch(/fakes a declined card on purpose/);
    expect(content).toMatch(/expected result, not an error/);
    expect(content).not.toContain('could not capture the phone');
    expect(content).not.toContain('recorded both job executions as delivered');
    const shotDir = join(process.cwd(), 'public/assets/tutorials/hermes-agent');
    expect(existsSync(join(shotDir, 'telegram-cron-messages.webp'))).toBe(true);
    expect(existsSync(join(shotDir, 'telegram-cron-messages.png'))).toBe(true);
    expect(content).toContain('approvals.cron_mode');
    expect(content).toContain('command_allowlist');
    expect(content).toContain('create plus an immediate patch of the same');
    expect(content).not.toMatch(/TELEGRAM_BOT_TOKEN\s*=/);
    expect(content).toContain('### Can a coding CLI do this?');
    const faq = extractFaq(content).find(q => q.question === 'Can a coding CLI do this?');
    expect(faq?.answer).toBe(
      'A coding CLI can write and run the same Playwright tests in a terminal. Hermes Agent memory and skills can carry that work into a later session, and Hermes Agent cron can run a scheduled task and deliver the result to Telegram. This page does not compare pass rates or call either approach better.',
    );
    const mentions = [...content.matchAll(/Claude Code/g), ...content.matchAll(/\bCodex\b/g)];
    expect(mentions).toHaveLength(2); // once each, same sentence
    expect(content).toContain('CLAUDE.md');
    expect(content).toContain('AGENTS.md');
    expect(content).toContain('Hermes Agent loads those too');
    expect(content).not.toMatch(/only agent with memory/i);
    expect(content).not.toMatch(/Claude Code alternative/i);
    const headings = content.split('\n').filter(l => /^#{1,3} /.test(l));
    expect(headings.some(h => /\bvs\b/i.test(h))).toBe(false);
  });


});
