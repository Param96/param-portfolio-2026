import { revalidatePath } from 'next/cache';
import { type NextRequest, NextResponse } from 'next/server';
import { parseBody } from 'next-sanity/webhook';

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_WEBHOOK_SECRET;
    if (!secret) {
      return NextResponse.json({ message: 'Webhook unavailable' }, { status: 503 });
    }

    const { isValidSignature, body } = await parseBody<{ _type: string }>(
      req,
      secret
    );

    if (!isValidSignature) {
      return NextResponse.json({ message: 'Invalid signature' }, { status: 401 });
    }

    if (!body?._type) {
      const message = 'Bad Request';
      return NextResponse.json({ message, body }, { status: 400 });
    }

    // Revalidate all pages layout by default. 
    // This ensures any page fetching from Sanity will be rebuilt with new data.
    revalidatePath('/', 'layout');

    return NextResponse.json({ 
      status: 200,
      revalidated: true, 
      now: Date.now(), 
      body 
    });
  } catch (err: any) {
    console.error(err);
    return new Response(err.message, { status: 500 });
  }
}
