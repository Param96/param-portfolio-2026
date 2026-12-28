import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { Redis } from '@upstash/redis';
import { mayAdminister } from "@/lib/admin";
import { clientIp, hashVisitor } from "@/lib/visitor-id";

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/cms(.*)", "/dashboard(.*)"]);
const isClerkRoute = createRouteMatcher([
  "/sign-in(.*)", "/sign-up(.*)", "/api(.*)", "/trpc(.*)", "/__clerk/:path*",
]);

async function trackVisit(req: NextRequest) {
  // --- VERCEL KV LIVE ENVIRONMENTAL TRACKING ---
  const path = req.nextUrl.pathname;
  const isPublicPage = req.method === 'GET' && 
    !path.startsWith('/api') && 
    !path.startsWith('/_next') && 
    !path.startsWith('/admin') && 
    !path.startsWith('/__clerk') &&
    !path.includes('.'); // exclude files like .js, .png, favicon.ico

  if (isPublicPage && process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      const redis = new Redis({
        url: process.env.KV_REST_API_URL,
        token: process.env.KV_REST_API_TOKEN,
      });

      const timestamp = Date.now();
      const userAgent = req.headers.get('user-agent') || 'unknown';
      // Only a daily hash is stored, never the IP address or browser details.
      const member = await hashVisitor(`${clientIp(req.headers)}|${userAgent}`, process.env.KV_REST_API_TOKEN);

      // Active visitors for this route and for the whole site, both dropped within the hour
      const pipeline = redis.pipeline();
      for (const key of [`live:route:${path}`, 'live:global']) {
        pipeline.zadd(key, { score: timestamp, member });
        pipeline.zremrangebyscore(key, 0, timestamp - 3600 * 1000);
        pipeline.expire(key, 3600);
      }
      await pipeline.exec();

    } catch {
      // Fail silently to not disrupt edge routing
    }
  }
}

const clerkProxy = clerkMiddleware(async (auth, req, event) => {
  if (isAdminRoute(req)) {
    const { userId } = await auth.protect();
    // Signed in is not enough: they must also be an administrator.
    if (!mayAdminister(userId)) return NextResponse.rewrite(new URL("/refused", req.url), { status: 403 });
  }
  event.waitUntil(trackVisit(req));
});

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (isAdminRoute(req) || isClerkRoute(req)) {
    return clerkProxy(req, event);
  }

  // Public pages use Clerk on the client and do not need a server session.
  // Serve their HTML directly, including to visitors without Clerk cookies.
  event.waitUntil(trackVisit(req));
}

export const config = {
  matcher: [
    "/((?!.*\\..*|_next).*)",
    "/",
    "/(api|trpc)(.*)",
    "/__clerk/:path*"
  ],
};
