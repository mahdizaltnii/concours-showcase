/**
 * Looks for new concours on other websites and lists them in a GitHub issue for approval.
 * It never changes the site. With --dry-run it only prints what it would list.
 */
import { readdir, readFile } from 'node:fs/promises';
import { todayInTunis } from '../src/lib/dates.ts';
import type { Concours } from '../src/lib/schema.ts';
import { findNew, issueBody, parseBlogger, parseTunisieConcours, type Known, type Lead } from './leads.ts';

const LABEL = 'new-concours';
const SITE = 'https://mahdizaltnii.github.io/concours-showcase/';
const DATA = new URL('../src/data/concours/', import.meta.url);

// concours.gov.tn and emploi.nat.tn do not answer GitHub's servers, so the
// official notices are followed through Tunisie Concours.
const SOURCES = [
  { name: 'Tunisie Concours', url: 'https://tunisie-concours.tn/ar/concours/', parse: parseTunisieConcours },
  { name: 'Kedma.TN', url: 'https://www.kedma.tn/feeds/posts/summary?alt=json&max-results=40', parse: parseBlogger },
  { name: 'Concouret', url: 'https://www.concouret.tn/feeds/posts/summary?alt=json&max-results=40', parse: parseBlogger },
];

async function download(url: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'concours-showcase-bot' },
        signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
    }
  }
}

async function github<T>(path: string, body?: object): Promise<T> {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;
  const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`GitHub ${path}: HTTP ${response.status} ${await response.text()}`);
  return (await response.json()) as T;
}

/** Every link listed in an earlier issue, open or closed. */
async function reportedUrls(): Promise<string[]> {
  const urls: string[] = [];
  for (let page = 1; ; page++) {
    const issues = await github<{ body: string | null }[]>(
      `issues?labels=${LABEL}&state=all&per_page=100&page=${page}`,
    );
    for (const { body } of issues)
      for (const [, url] of (body ?? '').matchAll(/\]\((https?:[^)\s]+)\)/g)) if (!url!.startsWith(SITE)) urls.push(url!);
    if (issues.length < 100) return urls;
  }
}

async function knownConcours(): Promise<Known[]> {
  const files = (await readdir(DATA)).filter((file) => file.endsWith('.json'));
  return Promise.all(
    files.map(async (file) => {
      const c = JSON.parse(await readFile(new URL(file, DATA), 'utf8')) as Concours;
      return {
        id: file.replace(/\.json$/, ''),
        organisation: c.organisation.ar,
        posts: c.posts,
        closes: c.closes,
        urls: c.sources.map((s) => s.url),
      };
    }),
  );
}

const dryRun = process.argv.includes('--dry-run');
const leads: Lead[] = [];
await Promise.all(
  SOURCES.map(async ({ name, url, parse }) => {
    try {
      const found = parse(await download(url), name);
      if (found.length === 0) throw new Error('no concours found, the page format may have changed');
      console.log(`${name}: ${found.length} entries read`);
      leads.push(...found);
    } catch (error) {
      console.error(`::error::${name} could not be read: ${error instanceof Error ? error.message : error}`);
      process.exitCode = 1;
    }
  }),
);
// Keep the order of SOURCES, whichever answered first.
const rank = (lead: Lead) => SOURCES.findIndex((s) => s.name === lead.source);
leads.sort((a, b) => rank(a) - rank(b));

const today = todayInTunis();
const findings = findNew(leads, await knownConcours(), await reportedUrls(), today);
console.log(`${findings.length} new concours to review`);

if (findings.length > 0) {
  const body = issueBody(findings, SITE);
  if (dryRun) console.log(body);
  else {
    const issue = await github<{ html_url: string }>('issues', {
      title: `${findings.length} new concours to review (${today})`,
      body,
      labels: [LABEL],
      assignees: [process.env.GITHUB_REPOSITORY_OWNER],
    });
    console.log(issue.html_url);
  }
}
