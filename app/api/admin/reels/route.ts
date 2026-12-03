import { NextResponse } from 'next/server';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { reels } from '@/lib/schema';
import { isAdminCookieHeader } from '@/lib/admin';

const reelSchema = z.object({
  title: z.string().trim().min(2).max(255),
  slug: z.string().trim().min(2).max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  videoKey: z.string().min(1).max(500).optional(),
  artworkId: z.number().int().positive().nullable().optional(),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(100000).default(0),
});

export async function POST(request: Request) {
  if (!(await isAdminCookieHeader(request.headers.get('cookie')))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = reelSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid reel details' }, { status: 400 });
  if (!parsed.data.videoKey) return NextResponse.json({ error: 'Upload a reel video first' }, { status: 400 });

  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, '');
  if (!publicBaseUrl) return NextResponse.json({ error: 'R2_PUBLIC_BASE_URL is not configured' }, { status: 503 });

  try {
    await db.insert(reels).values({
      title: parsed.data.title,
      slug: parsed.data.slug,
      r2VideoKey: parsed.data.videoKey,
      r2VideoUrl: `${publicBaseUrl}/${parsed.data.videoKey}`,
      artworkId: parsed.data.artworkId ?? null,
      isVisible: parsed.data.isVisible,
      sortOrder: parsed.data.sortOrder,
    });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Reel create error', error);
    return NextResponse.json({ error: 'Unable to save reel. Check that the slug is unique.' }, { status: 409 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminCookieHeader(request.headers.get('cookie')))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = z.discriminatedUnion('action', [
    z.object({ id: z.number().int().positive(), action: z.enum(['archive', 'restore', 'hide', 'show']) }),
    z.object({ id: z.number().int().positive(), action: z.literal('edit'), reel: reelSchema }),
  ]).safeParse(await request.json().catch(() => null));
  if (!payload.success) return NextResponse.json({ error: 'Invalid reel action' }, { status: 400 });

  const { id, action } = payload.data;
  if (action === 'edit') {
    const value = payload.data.reel;
    await db.update(reels).set({
      title: value.title,
      slug: value.slug,
      artworkId: value.artworkId ?? null,
      isVisible: value.isVisible,
      sortOrder: value.sortOrder,
    }).where(eq(reels.id, id));
    return NextResponse.json({ success: true });
  }

  await db.update(reels).set({
    ...(action === 'archive' ? { archivedAt: new Date(), isVisible: false } : {}),
    ...(action === 'restore' ? { archivedAt: null, isVisible: true } : {}),
    ...(action === 'hide' ? { isVisible: false } : {}),
    ...(action === 'show' ? { isVisible: true } : {}),
  }).where(eq(reels.id, id));

  return NextResponse.json({ success: true });
}
