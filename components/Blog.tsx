import Link from "next/link";
import { Fragment } from "react";
import { POSTS, type Block, type Post } from "@/lib/blog";

/** Paragraph text with [label](/path) links. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        return <Link key={i} href={m[2]}>{m[1]}</Link>;
      })}
    </>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (typeof b === "string") return <p key={i}><Rich text={b} /></p>;
        if ("ol" in b) return <ol key={i}>{b.ol.map((t) => <li key={t}><Rich text={t} /></li>)}</ol>;
        return <ul key={i}>{b.ul.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>;
      })}
    </>
  );
}

export const fmtDate = (d: string) => new Date(d).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });

function PostCard({ p, n }: { p: Post; n: number }) {
  return (
    <Link href={`/blog/${p.slug}`} className="desk-card">
      <span className="desk-n">{String(n).padStart(2, "0")}</span>
      <span className="desk-cat">{p.cat} · {p.minutes} דק׳ קריאה</span>
      <b>{p.title}</b>
      <span className="desk-ex">{p.excerpt}</span>
      <em>לקריאה ←</em>
    </Link>
  );
}

/** "Executive desk": the articles band at the bottom of the home page. */
export function BlogDesk({ limit = 6, title = "מהשולחן של עו\"ד אפטרגוט", exclude }: { limit?: number; title?: string; exclude?: string }) {
  const list = POSTS.filter((p) => p.slug !== exclude).slice(0, limit);
  return (
    <section className="band desk" aria-labelledby="desk-h">
      <div className="desk-head">
        <div>
          <p className="desk-kick">מאמרים ומדריכים</p>
          <h2 id="desk-h">{title}</h2>
          <p className="desk-sub">מדריכים מעשיים לנפגעי עבודה ותאונות, בשפה פשוטה. מה מגיע לכם, איך מגישים ומה לא לפספס.</p>
        </div>
        <Link href="/blog" className="btn-more">לכל המאמרים ←</Link>
      </div>
      <div className="desk-grid">
        {list.map((p) => <PostCard key={p.slug} p={p} n={POSTS.indexOf(p) + 1} />)}
      </div>
    </section>
  );
}

export function PostGrid() {
  return (
    <div className="desk-grid">
      {POSTS.map((p, i) => <PostCard key={p.slug} p={p} n={i + 1} />)}
    </div>
  );
}
