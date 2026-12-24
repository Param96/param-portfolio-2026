import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import { Resend } from 'resend';
import { contactEmail, parseContact } from '@/lib/contact';
import { AUTHOR_EMAIL } from '@/lib/seo';
import { clientIp, hashVisitor } from '@/lib/visitor-id';

const MAX_MESSAGES = 5;
const WINDOW_SECONDS = 60 * 60;

/** Allows messages through when Redis is missing or down, so an outage never blocks a real person. */
async function isRateLimited(request: Request): Promise<boolean> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return false;
  try {
    const redis = new Redis({ url, token });
    const key = `contact:${await hashVisitor(clientIp(request.headers), token)}`;
    const [, count] = await redis
      .multi()
      .set(key, 0, { ex: WINDOW_SECONDS, nx: true })
      .incr(key)
      .exec<[string | null, number]>();
    return count > MAX_MESSAGES;
  } catch (error) {
    console.error('Contact rate limit unavailable:', error);
    return false;
  }
}

export async function POST(request: Request) {
  const result = parseContact(await request.json().catch(() => null));
  if (result.status === 'invalid') {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  // Look successful, so a script has no reason to try again.
  if (result.status === 'spam') return NextResponse.json({ success: true });

  if (await isRateLimited(request)) {
    return NextResponse.json(
      { error: 'Too many messages. Please try again in an hour, or email me directly.' },
      { status: 429, headers: { 'Retry-After': String(WINDOW_SECONDS) } },
    );
  }

  try {
    // Created here so a build without the key still succeeds.
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: 'Portfolio Contact <onboarding@resend.dev>', // Resend's default testing domain
      to: [AUTHOR_EMAIL],
      replyTo: result.message.email,
      ...contactEmail(result.message),
    });
    if (error) throw new Error(error.message);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact API Error:', error);
    return NextResponse.json({ error: 'The message could not be sent. Please try again.' }, { status: 502 });
  }
}
