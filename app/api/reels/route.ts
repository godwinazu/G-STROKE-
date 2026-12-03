import { NextResponse } from 'next/server';
import { and, asc, isNull, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { reels } from '@/lib/schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const visibleReels = await db.select({
      id: reels.id,
      title: reels.title,
      slug: reels.slug,
      videoUrl: reels.r2VideoUrl,
      artworkId: reels.artworkId,
    }).from(reels).where(and(
      eq(reels.isVisible, true),
      isNull(reels.archivedAt)
    )).orderBy(asc(reels.sortOrder));

    return NextResponse.json({ reels: visibleReels });
  } catch (error) {
    console.error('Reels read error', error);
    return NextResponse.json({ error: 'Unable to load reels' }, { status: 500 });
  }
}
