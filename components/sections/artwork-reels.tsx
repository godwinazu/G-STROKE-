'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Share2, Volume2, VolumeX } from 'lucide-react';

type Reel = { id: number; title: string; slug: string; videoUrl: string; artworkId: number | null };

export function ArtworkReels() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(true);
  const [notice, setNotice] = useState('');
  const reelRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    fetch('/api/reels', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to load reels');
        const result = await response.json();
        setReels(result.reels);
      })
      .catch((error) => setNotice(error instanceof Error ? error.message : 'Unable to load reels'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!reels.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.75) {
          void video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      });
    }, { threshold: [0.75] });

    reelRefs.current.forEach((video) => { if (video) observer.observe(video); });
    return () => observer.disconnect();
  }, [reels]);

  async function shareReel(reel: Reel) {
    const url = `${window.location.origin}/reels#${encodeURIComponent(reel.slug)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: reel.title, text: `Watch ${reel.title} from G-STROKE visuals`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNotice('Reel link copied.');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setNotice('Unable to share this reel.');
    }
  }

  function downloadReel(reel: Reel) {
    const link = document.createElement('a');
    link.href = reel.videoUrl;
    link.download = `${reel.slug}.mp4`;
    link.rel = 'noopener';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  if (loading) return <div className="py-24 text-center text-sm text-[var(--muted)]">Loading reels…</div>;
  if (!reels.length) return <div className="py-24 text-center text-sm text-[var(--muted)]">{notice || 'New reels are being prepared.'}</div>;

  return (
    <div className="reels-feed" aria-label="Artwork reels">
      {reels.map((reel, index) => (
        <article key={reel.id} id={reel.slug} className="reel-card">
          <video
            ref={(element) => { reelRefs.current[index] = element; }}
            src={reel.videoUrl}
            muted={muted}
            loop
            playsInline
            preload="metadata"
            controls
            className="reel-video"
            aria-label={reel.title}
          />
          <div className="reel-controls">
            <button type="button" onClick={() => setMuted((value) => !value)} className="reel-action" aria-label={muted ? 'Unmute reel' : 'Mute reel'}>
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <button type="button" onClick={() => shareReel(reel)} className="reel-action" aria-label="Share reel"><Share2 className="h-5 w-5" /></button>
            <button type="button" onClick={() => downloadReel(reel)} className="reel-action" aria-label="Download reel"><Download className="h-5 w-5" /></button>
          </div>
          <div className="reel-caption">
            <p className="label">G-STROKE visuals</p>
            <h2 className="mt-2 text-xl font-semibold">{reel.title}</h2>
            {reel.artworkId && <a href="/gallery" className="mt-3 inline-flex rounded-full border border-white/25 px-4 py-2 text-xs text-white backdrop-blur">View related artwork</a>}
          </div>
        </article>
      ))}
      {notice && <p role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--card)] px-4 py-2 text-sm shadow-lg">{notice}</p>}
    </div>
  );
}
