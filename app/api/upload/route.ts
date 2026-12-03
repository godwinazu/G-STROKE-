import { NextResponse } from 'next/server';
import { createR2PresignedUploadUrl } from '@/lib/r2';
import { isAdminCookieHeader } from '@/lib/admin';

export async function POST(request: Request) {
  try {
    if (!(await isAdminCookieHeader(request.headers.get('cookie')))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { filename, contentType, kind = 'image', size } = await request.json();
    const allowedTypes = kind === 'digital'
      ? ['application/pdf', 'application/zip', 'application/x-zip-compressed', 'application/octet-stream']
      : kind === 'reel'
        ? ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v', 'application/octet-stream']
        : ['image/jpeg', 'image/png', 'image/webp'];

    if (kind === 'reel' && (typeof size !== 'number' || size <= 0 || size > 150 * 1024 * 1024)) {
      return NextResponse.json({ error: 'Reel size must be between 1 byte and 150 MB' }, { status: 413 });
    }

    if (typeof filename !== 'string' || filename.length > 180) {
      return NextResponse.json({ error: 'A valid filename is required (180 characters maximum)' }, { status: 400 });
    }
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json({ error: `Unsupported ${kind} file type: ${contentType || 'unknown'}` }, { status: 400 });
    }
    if (!['image', 'digital', 'reel'].includes(kind)) {
      return NextResponse.json({ error: 'Unsupported upload kind' }, { status: 400 });
    }

    const bucketName = kind === 'digital' ? process.env.R2_BUCKET_NAME : process.env.R2_PUBLIC_BUCKET_NAME;
    if (!bucketName) return NextResponse.json({ error: 'The requested R2 bucket is not configured' }, { status: 503 });

    const safeFilename = filename.trim().replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'reel';
    const folder = kind === 'digital' ? 'digital' : kind === 'reel' ? 'reels' : 'artworks';
    const key = `${folder}/${Date.now()}-${safeFilename}`;
    const result = await createR2PresignedUploadUrl({ key, contentType, bucketName });

    return NextResponse.json({ ...result, key });
  } catch (error) {
    console.error('R2 upload error', error);
    return NextResponse.json({ error: 'Unable to create upload URL' }, { status: 500 });
  }
}
