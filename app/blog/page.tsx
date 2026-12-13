import type { Metadata } from "next";
import { PostGrid } from "@/components/Blog";
import { Closing } from "@/components/Sections";
import { POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "מאמרים ומדריכים לנפגעי עבודה ותאונות",
  description: "מדריכים מעשיים מעו\"ד יאיר אפטרגוט: תאונות עבודה, דמי פגיעה, ועדות רפואיות בביטוח הלאומי, תאונות דרכים בדרך לעבודה ועוד.",
  alternates: { canonical: "/blog" },
  // indexed once every article has passed legal review
  robots: POSTS.every((p) => p.reviewed) ? undefined : { index: false, follow: true },
};

export default function BlogIndex() {
  return (
    <>
      <section className="band desk desk-page">
        <div className="desk-head">
          <div>
            <p className="desk-kick">מאמרים ומדריכים</p>
            <h1>מהשולחן של עו"ד אפטרגוט</h1>
            <p className="desk-sub">כל מה שצריך לדעת אחרי פגיעה בעבודה או בתאונה: זכויות, טפסים, מועדים וטעויות שעולות בכסף.</p>
          </div>
        </div>
        <PostGrid />
      </section>
      <Closing />
    </>
  );
}
