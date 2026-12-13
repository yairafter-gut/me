import type { HeadlineRule } from "./areas";
import { POSTS_A } from "./posts/a";
import { POSTS_B } from "./posts/b";
import { POSTS_C } from "./posts/c";

/** A paragraph (supports [text](/link)) or a bullet list. */
export type Block = string | { ul: string[] } | { ol: string[] };

export type Post = {
  slug: string;
  /** short label on the card ("תאונות עבודה", "ביטוח לאומי") */
  cat: string;
  /** default H1, also the card title */
  title: string;
  /** <title> tag, up to ~60 chars */
  metaTitle: string;
  /** meta description, up to ~155 chars */
  metaDesc: string;
  /** main keyword first, then secondary keywords from the Keyword Planner file */
  keywords: string[];
  /** practice-area slug for the lead form and the "related area" link */
  area: string;
  excerpt: string;
  date: string;
  minutes: number;
  /** dynamic H1 by search term (?kw= / utm_term), same mechanism as the landing pages */
  rules: HeadlineRule[];
  lead: string;
  sections: { h2: string; blocks: Block[] }[];
  faq: { q: string; a: string }[];
  /** claims the legal reviewer must confirm before the article is indexed (never rendered) */
  verify: string[];
  /** false until a lawyer confirmed the text: the page is served with noindex */
  reviewed: boolean;
};

export const POSTS: Post[] = [...POSTS_A, ...POSTS_B, ...POSTS_C];

export const postBySlug = (s: string) => POSTS.find((p) => p.slug === s);

export function pickPostHeadline(p: Post, kw: string | undefined) {
  const term = (kw || "").replace(/\+/g, " ").trim().slice(0, 120);
  const rule = term ? p.rules.find((r) => r.match.test(term)) : undefined;
  return { h1: rule?.h1 || p.title, sub: rule?.sub || p.lead };
}
