import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(
  request: NextRequest
) {
  const host = request.headers.get("host")?.toLowerCase().split(":")[0];
  if (
    (host === "www.xellensagency.com" || host === "xellensagency.com") &&
    request.nextUrl.pathname === "/" &&
    (request.method === "GET" || request.method === "HEAD")
  ) {
    return NextResponse.rewrite(new URL("/lansering/index.html", request.url));
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
