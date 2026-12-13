import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { AREAS } from "@/lib/areas";
import { POSTS } from "@/lib/blog";

// Only indexable pages: articles join once their legal review flips `reviewed` to true.
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, priority: number) => ({ url: `${SITE.url}${p}`, lastModified: new Date(), priority });
  return [
    u("/", 1),
    ...AREAS.map((a) => u(`/${a.slug}`, a.main ? 0.9 : 0.8)),
    u("/about", 0.7),
    u("/contact", 0.7),
    u("/faq", 0.7),
    ...(POSTS.every((p) => p.reviewed) ? [u("/blog", 0.6)] : []),
    ...POSTS.filter((p) => p.reviewed).map((p) => u(`/blog/${p.slug}`, 0.6)),
    u("/privacy", 0.2), u("/terms", 0.2), u("/accessibility", 0.2),
  ];
}
