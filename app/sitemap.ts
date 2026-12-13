import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { AREAS } from "@/lib/areas";
import { POSTS } from "@/lib/blog";

// Date the page content last really changed. Bump it when copy changes, so Google trusts lastmod.
const UPDATED = "2026-12-13";
const IMG = (n: string) => `${SITE.url}/images/${n}`;

// Only indexable pages: articles join once their legal review flips `reviewed` to true.
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, priority: number, images?: string[], lastModified = UPDATED) => ({ url: `${SITE.url}${p}`, lastModified, priority, ...(images ? { images } : {}) });
  return [
    u("/", 1, [IMG("yair-cut.webp"), IMG("about-shirt-smile.webp")]),
    ...AREAS.map((a) => u(`/${a.slug}`, a.main ? 0.9 : 0.8, [IMG("yair-cut.webp")])),
    u("/practice-areas", 0.8),
    u("/about", 0.7, ["about-suit-smile.webp", "about-shirt.webp", "about-suit.webp", "about-shirt-smile.webp"].map(IMG)),
    u("/contact", 0.7),
    u("/faq", 0.7),
    ...(POSTS.every((p) => p.reviewed) ? [u("/blog", 0.6)] : []),
    ...POSTS.filter((p) => p.reviewed).map((p) => u(`/blog/${p.slug}`, 0.6, undefined, p.date)),
    u("/privacy", 0.2), u("/terms", 0.2), u("/accessibility", 0.2),
  ];
}
