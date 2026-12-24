import { z } from 'astro/zod';

const bilingual = z.object({ ar: z.string().min(1), fr: z.string().min(1) }).strict();
const bilingualList = z
  .object({ ar: z.array(z.string().min(1)), fr: z.array(z.string().min(1)) })
  .strict()
  .refine((v) => v.ar.length === v.fr.length, 'Arabic and French lists must have the same length');
const day = z.iso.date();
const link = z.url({ protocol: /^https?$/ });

/** Lowest to highest. A concours lists every level it recruits at. */
export const LEVELS = ['school', 'vocational', 'bac', 'technician', 'licence', 'master', 'engineer', 'doctorate'] as const;

export const concoursSchema = z
  .object({
    /** Only "published" entries appear on the site. New ones start as "draft". */
    status: z.enum(['draft', 'published']),
    organisation: bilingual,
    title: bilingual,
    posts: z.number().int().positive(),
    /** Omit `count` when the notice does not give a number for that post. */
    positions: z.array(
      z.object({ name: bilingual, count: z.number().int().positive().optional() }).strict(),
    ),
    /** Leave empty when no source states the diploma. The site then says "to check". */
    levels: z.array(z.enum(LEVELS)),
    opens: day.optional(),
    closes: day,
    examDate: day.optional(),
    apply: z
      .object({
        /** The online form, when there is one. */
        online: link.optional(),
        /** now: send it to apply. if-invited: only when asked. none: no paper file. */
        paper: z.enum(['now', 'if-invited', 'none']),
        paperBy: z.array(z.enum(['post', 'in-person'])).default([]),
        address: bilingual.optional(),
        steps: bilingualList,
      })
      .strict(),
    conditions: bilingualList.optional(),
    documents: bilingualList.optional(),
    /** Something the candidate must know, such as two sources that disagree. */
    warning: bilingual.optional(),
    /** The official notice itself. */
    communique: link.optional(),
    website: link.optional(),
    sources: z.array(z.object({ name: z.string().min(1), url: link }).strict()).min(1),
    /** True once the deadline, posts, conditions and steps match the official notice. */
    checkedAgainstNotice: z.boolean(),
    updated: day,
  })
  .strict()
  .superRefine((c, ctx) => {
    if (c.opens && c.opens > c.closes)
      ctx.addIssue({ code: 'custom', path: ['closes'], message: 'closes is before opens' });
    if (c.examDate && c.examDate < c.closes)
      ctx.addIssue({ code: 'custom', path: ['examDate'], message: 'examDate is before closes' });
    if (!c.apply.online && c.apply.paper !== 'now')
      ctx.addIssue({ code: 'custom', path: ['apply'], message: 'no way to apply is given' });
    if (c.apply.paper === 'now' && c.apply.paperBy.length === 0)
      ctx.addIssue({ code: 'custom', path: ['apply', 'paperBy'], message: 'say how to send the file' });
    if (c.positions.length && c.positions.every((p) => p.count)) {
      const sum = c.positions.reduce((n, p) => n + (p.count ?? 0), 0);
      if (sum !== c.posts)
        ctx.addIssue({ code: 'custom', path: ['posts'], message: `positions add up to ${sum}, not ${c.posts}` });
    }
  });

export type Concours = z.infer<typeof concoursSchema>;
