import { NextResponse, type NextRequest } from "next/server";
import { PAUSED } from "@/lib/site";

// While the site is paused, every page URL shows /coming-soon (the address bar keeps the original URL).
// Static files, images, icons, robots.txt, sitemap.xml and the lead API are left untouched.
export function proxy(req: NextRequest) {
  if (!PAUSED || req.nextUrl.pathname === "/coming-soon") return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/coming-soon";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/|api/|images/|icon\\.png|apple-icon\\.jpg|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)"],
};
