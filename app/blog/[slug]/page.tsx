import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, postBySlug, pickPostHeadline } from "@/lib/blog";
import { areaBySlug } from "@/lib/areas";
import { SITE, telHref, waHref } from "@/lib/site";
import { Blocks, BlogDesk, fmtDate } from "@/components/Blog";
import { Faq, Closing } from "@/components/Sections";
import LeadForm from "@/components/LeadForm";
import Icon from "@/components/Icon";
import Popup from "@/components/Popup";
import ConsultButton from "@/components/ConsultButton";
import JsonLd from "@/components/JsonLd";
import { OG_IMAGE } from "@/lib/seo";
import { page, serviceRef, ID } from "@/lib/schema";

type P = Promise<{ slug: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  return {
    title: { absolute: p.metaTitle },
    description: p.metaDesc,
    keywords: p.keywords,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.metaTitle, description: p.metaDesc, url: `/blog/${p.slug}`, siteName: SITE.name, publishedTime: p.date, locale: "he_IL", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: p.metaTitle, description: p.metaDesc, images: [OG_IMAGE.url] },
    // drafts stay out of Google until a lawyer has approved the text
    robots: p.reviewed ? undefined : { index: false, follow: true },
  };
}

export default async function PostPage({ params, searchParams }: { params: P; searchParams: SP }) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  const sp = await searchParams;
  const hit = pickPostHeadline(post, one(sp.kw) || one(sp.utm_term));
  const area = areaBySlug(post.area);
  const url = `${SITE.url}/blog/${post.slug}`;
  const ld = page({
    path: `/blog/${post.slug}`, name: post.metaTitle, description: post.metaDesc,
    crumbs: [{ name: "מאמרים", path: "/blog" }, { name: post.title }],
    about: area ? serviceRef(area) : undefined,
    extra: [{
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: post.title,
      description: post.metaDesc,
      keywords: post.keywords.join(", "),
      articleSection: post.cat,
      timeRequired: `PT${post.minutes}M`,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: "he-IL",
      image: `${SITE.url}/images/yair.jpg`,
      mainEntityOfPage: { "@id": `${url}#webpage` },
      isPartOf: { "@type": "Blog", "@id": `${SITE.url}/blog#blog`, name: "מאמרים ומדריכים", url: `${SITE.url}/blog` },
      author: { "@id": ID.person },
      publisher: { "@id": ID.office },
      ...(area ? { about: serviceRef(area) } : {}),
    }],
  });
  return (
    <>
      <section className="post-hero" data-area={area?.name}>
        <div className="post-hero-in">
          <nav className="crumbs" aria-label="פירורי לחם"><Link href="/">דף הבית</Link> / <Link href="/blog">מאמרים</Link> / <span>{post.cat}</span></nav>
          <h1>{hit.h1}</h1>
          <p className="post-lead">{hit.sub}</p>
          <p className="post-meta">עו"ד יאיר אפטרגוט · <time dateTime={post.date}>{fmtDate(post.date)}</time> · {post.minutes} דקות קריאה</p>
        </div>
      </section>

      <div className="post-wrap">
        <article className="post">
          <nav className="toc" aria-label="תוכן המאמר">
            <p>במאמר:</p>
            <ol>{post.sections.map((s, i) => <li key={s.h2}><a href={`#s${i + 1}`}>{s.h2}</a></li>)}</ol>
          </nav>
          {post.sections.map((s, i) => (
            <section key={s.h2} id={`s${i + 1}`}>
              <h2>{s.h2}</h2>
              <Blocks blocks={s.blocks} />
              {i === 1 && (
                <aside className="post-cta">
                  <b>רוצים לדעת מה מגיע לכם?</b>
                  <span>בדיקת זכויות ראשונית ללא התחייבות.</span>
                  <ConsultButton area={post.area}>השאירו פרטים</ConsultButton>
                </aside>
              )}
            </section>
          ))}
          <p className="post-note">המידע במאמר כללי ואינו מהווה ייעוץ משפטי. כל מקרה נבחן לגופו, וסכומים ומועדים עשויים להשתנות. עודכן: {fmtDate(post.date)}.</p>
          {area && <p className="post-area">עוד על התחום: <Link href={`/${area.slug}`}>עורך דין {area.name} ←</Link></p>}
        </article>

        <aside className="post-side">
          <div className="post-side-in">
            <LeadForm source={`blog:${post.slug}`} area={post.area} />
            <div className="post-side-cta">
              <a href={telHref()} className="btn-gold" data-track="call"><Icon name="phone" size={18} /><span dir="ltr">{SITE.phone}</span></a>
              <a href={waHref()} className="btn-wa" target="_blank" rel="noopener" data-track="whatsapp"><Icon name="wa" size={18} />WhatsApp</a>
            </div>
          </div>
        </aside>
      </div>

      <Faq items={post.faq} />
      <BlogDesk limit={3} title="מאמרים נוספים" exclude={post.slug} />
      <Closing area={area} />
      <JsonLd data={ld} />
      <Popup area={post.area} />
    </>
  );
}
