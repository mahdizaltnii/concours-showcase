import { normalise } from '../src/lib/i18n.ts';

/** A possible new concours found on another website. */
export interface Lead {
  title: string;
  organisation?: string;
  url: string;
  source: string;
  published: string;
  closes?: string;
  posts?: number;
}

/** What the search needs to know about a concours that is already in the repository. */
export interface Known {
  id: string;
  organisation: string;
  posts: number;
  closes: string;
  urls: string[];
}

const MONTHS: Record<string, string> = {
  جانفي: '01', فيفري: '02', مارس: '03', افريل: '04', ماي: '05', جوان: '06',
  جويليه: '07', اوت: '08', سبتمبر: '09', اكتوبر: '10', نوفمبر: '11', ديسمبر: '12',
};

/** Reads "آخر أجل ... 14 جانفي 2027". */
export function deadlineIn(title: string): string | undefined {
  const match = normalise(title).match(/ا?خر اجل\D*?(\d{1,2}) (\p{L}+) (\d{4})/u);
  const month = match && MONTHS[match[2]!];
  return month ? `${match[3]}-${month}-${match[1]!.padStart(2, '0')}` : undefined;
}

/** Reads the number after "انتداب", such as "لانتداب 65 عونا" or "إنتداب (53) ضابط". */
export function postsIn(title: string): number | undefined {
  const match = normalise(title).match(/نتداب(?: عدد)? ?\(?(\d{1,4})\)? /);
  return match ? Number(match[1]) : undefined;
}

const decode = (text: string) =>
  text
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&quot;/g, '"')
    .replace(/&(?:apos|#x27);/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Kedma.TN and Concouret are Blogger sites, which publish a JSON feed. */
export function parseBlogger(json: string, source: string): Lead[] {
  interface Entry {
    title: { $t: string };
    published: { $t: string };
    link: { rel: string; href: string }[];
  }
  const entries = (JSON.parse(json) as { feed: { entry?: Entry[] } }).feed.entry ?? [];
  return entries.flatMap((entry) => {
    const title = decode(entry.title.$t);
    const href = entry.link.find((l) => l.rel === 'alternate')?.href;
    if (!href) return [];
    return {
      title,
      url: new URL(href).href,
      source,
      published: entry.published.$t.slice(0, 10),
      closes: deadlineIn(title),
      posts: postsIn(title),
    };
  });
}

/** Tunisie Concours lists the notices of concours.gov.tn, one <article> each. */
export function parseTunisieConcours(html: string, source: string): Lead[] {
  return html.split(/<article /).slice(1).flatMap((card) => {
    const attribute = (name: string) => card.match(new RegExp(`data-${name}="([^"]*)"`))?.[1];
    const link = card.match(/<a href="(\/ar\/concours\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const published = attribute('posted');
    if (!link || !published) return [];
    return {
      title: decode(link[2]!),
      organisation: decode(card.match(/<bdi>([\s\S]*?)<\/bdi>/)?.[1] ?? '') || undefined,
      url: new URL(link[1]!, 'https://tunisie-concours.tn').href,
      source,
      published,
      closes: attribute('deadline') || undefined,
      posts: Number(attribute('positions')) || undefined,
    };
  });
}

/** Words found in most titles, which say nothing about who is recruiting. */
const COMMON = new Set(
  `مناظره مناظرات المناظره خارجيه الخارجيه انتداب لانتداب للانتداب بالاختبارات بالملفات والاختبارات عون عونا
  واطارا اطارا اطارات اعوان واطارات اختصاصات مختلفه عده مختلف اخر اجل للتسجيل للترشح بعنوان سنه فتح تفتح
  وزاره الوطني الوطنيه الوطن الشركه التونسيه الديوان ديوان العموميه جديد جديده بخصوص بلاغ`
    .split(/\s+/)
    .filter(Boolean),
);

function tellingWords(text: string): Set<string> {
  return new Set(
    normalise(text)
      .split(/[^\p{L}]+/u)
      .filter((word) => word.length > 2 && !COMMON.has(word) && !(word in MONTHS)),
  );
}

function shared(a: string, b: string): number {
  const words = tellingWords(b);
  return [...tellingWords(a)].filter((word) => words.has(word)).length;
}

const conflict = <T>(a: T | undefined, b: T | undefined) => a !== undefined && b !== undefined && a !== b;
const describe = (lead: Lead) => `${lead.organisation ?? ''} ${lead.title}`;

/** Compares addresses however the spaces in them are written. */
export function sameUrl(a: string): string {
  return decodeURI(new URL(a).href).replace(/^http:/, 'https:').replace('/fr/concours/', '/ar/concours/');
}

export interface Finding {
  /** The same concours, as found on one or more websites. */
  leads: Lead[];
  /** A concours on the site from the same organisation, which may be this one. */
  maybe?: string;
}

const OLD_DAYS = 30;

export function findNew(leads: Lead[], known: Known[], reported: string[], today: string): Finding[] {
  const seen = new Set([...reported, ...known.flatMap((k) => k.urls)].map(sameUrl));
  const oldest = new Date(Date.parse(today) - OLD_DAYS * 86_400_000).toISOString().slice(0, 10);

  // Group first: one website may give the deadline that another leaves out.
  const groups: Lead[][] = [];
  for (const lead of leads) {
    const text = normalise(describe(lead));
    // normalise() turns "نتائج" (results) into "نتايج". "المفتوحة حاليا" marks a page that lists many concours.
    if (!/مناظر|نتداب/.test(text) || /نتايج|نموذج|المفتوحه حاليا/.test(text)) continue;
    const group = groups.find((others) =>
      others.every(
        (other) =>
          other.source !== lead.source &&
          other.posts !== undefined &&
          other.posts === lead.posts &&
          !conflict(other.closes, lead.closes) &&
          shared(describe(other), describe(lead)) > 0,
      ),
    );
    if (group) group.push(lead);
    else groups.push([lead]);
  }

  const findings = groups.flatMap((group): Finding[] => {
    const closes = group.find((lead) => lead.closes)?.closes;
    const posts = group.find((lead) => lead.posts)?.posts;
    if (closes ? closes < today : group.every((lead) => lead.published < oldest)) return [];
    if (group.some((lead) => seen.has(sameUrl(lead.url)))) return [];

    const text = group.map(describe).join(' ');
    const alike = known.filter(
      (k) =>
        shared(text, k.organisation) * 2 >= tellingWords(k.organisation).size &&
        !conflict(closes, k.closes) &&
        !conflict(posts, k.posts),
    );
    alike.sort((a, b) => shared(text, b.organisation) - shared(text, a.organisation));
    // Only the same organisation and number of posts is safe to leave out.
    if (alike.some((k) => posts === k.posts)) return [];
    return [{ leads: group, maybe: alike[0]?.id }];
  });
  const day = (f: Finding) => f.leads.find((l) => l.closes)?.closes ?? '9999';
  return findings.sort((a, b) => day(a).localeCompare(day(b)));
}

/** Titles come from other websites, so nothing in them may act as Markdown or mention anyone. */
const plain = (text: string) =>
  text.replace(/[\\`*_[\]<>#|~]/g, ' ').replace(/@/g, '@\u200b').replace(/\s+/g, ' ').trim().slice(0, 300);

export function issueBody(findings: Finding[], siteUrl: string): string {
  const lines = findings.map(({ leads, maybe }) => {
    const [first] = leads;
    const closes = leads.find((l) => l.closes)?.closes;
    const title = [first!.organisation, first!.title].filter(Boolean).map((t) => plain(t!)).join(': ');
    const links = leads.map((l) => `[${l.source}](${l.url.replace(/[()]/g, (c) => (c === '(' ? '%28' : '%29'))})`).join(', ');
    return [
      `- [ ] **${title}**`,
      `  Deadline: ${closes ?? 'not stated'}. Source: ${links}`,
      ...(maybe ? [`  Same organisation as [a concours on the site](${siteUrl}concours/${maybe}/). Check it is not the same one.`] : []),
    ].join('\n');
  });
  return [
    'The daily search found these. **Nothing here is on the site yet.**',
    'Tick the ones you want to add, then ask Claude to prepare the ticked concours. Close this issue when you have finished with it: the search will not list these links again.',
    ...lines,
  ].join('\n\n');
}
