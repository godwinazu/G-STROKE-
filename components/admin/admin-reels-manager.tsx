'use client';

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DashboardData, Reel } from '@/lib/admin-data';

const emptyReel = { title: '', slug: '', artworkId: '' as string, isVisible: true, sortOrder: '0' };

export function AdminReelsManager() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [reel, setReel] = useState(emptyReel);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    const response = await fetch('/api/admin/data', { cache: 'no-store' });
    if (response.status === 401) {
      router.replace('/admin/login');
      return;
    }
    if (response.ok) setData(await response.json());
  }, [router]);

  useEffect(() => { void loadData(); }, [loadData]);

  function editReel(item: Reel) {
    setEditingId(item.id);
    setReel({
      title: item.title,
      slug: item.slug,
      artworkId: item.artworkId ? String(item.artworkId) : '',
      isVisible: item.isVisible,
      sortOrder: String(item.sortOrder),
    });
    setVideoFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function updateReel(id: number, action: 'archive' | 'restore' | 'hide' | 'show') {
    const response = await fetch('/api/admin/reels', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    if (response.ok) await loadData();
  }

  async function saveReel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editingId === null && !videoFile) {
      setNotice('Choose a reel video first.');
      return;
    }

    setBusy(true);
    setNotice('Uploading reel…');
    try {
      let videoKey: string | undefined;
      if (videoFile) {
        const signedResponse = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: videoFile.name, contentType: videoFile.type, kind: 'reel', size: videoFile.size }),
        });
        const signed = await signedResponse.json();
        if (!signedResponse.ok) throw new Error(signed.error || 'Could not prepare the video upload.');

        const uploadResponse = await fetch(signed.url, {
          method: 'PUT',
          headers: { 'Content-Type': videoFile.type },
          body: videoFile,
        });
        if (!uploadResponse.ok) throw new Error('R2 rejected the reel upload. Check the bucket CORS policy.');
        videoKey = signed.key;
      }

      const payload = {
        title: reel.title,
        slug: reel.slug,
        videoKey,
        artworkId: reel.artworkId ? Number(reel.artworkId) : null,
        isVisible: reel.isVisible,
        sortOrder: Number(reel.sortOrder),
      };

      const response = await fetch('/api/admin/reels', {
        method: editingId === null ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingId === null ? payload : { id: editingId, action: 'edit', reel: payload }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save reel.');

      setReel(emptyReel);
      setVideoFile(null);
      setEditingId(null);
      setNotice(editingId === null ? 'Reel published.' : 'Reel updated.');
      await loadData();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Reel upload failed.');
    } finally {
      setBusy(false);
    }
  }

  function videoChange(event: ChangeEvent<HTMLInputElement>) {
    setVideoFile(event.target.files?.[0] || null);
  }

  return (
    <>
      <section className="panel p-6">
        <p className="label">{editingId === null ? 'Add reel' : 'Edit reel'}</p>
        <form onSubmit={saveReel} className="mt-5 grid gap-3 md:grid-cols-2">
          <input required value={reel.title} onChange={(event) => setReel({ ...reel, title: event.target.value, slug: reel.slug || event.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') })} placeholder="Reel title" className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm" />
          <input required value={reel.slug} onChange={(event) => setReel({ ...reel, slug: event.target.value })} placeholder="URL slug" className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm" />
          <select value={reel.artworkId} onChange={(event) => setReel({ ...reel, artworkId: event.target.value })} className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm">
            <option value="">No linked artwork</option>
            {data?.artworks.map((artwork) => <option key={artwork.id} value={artwork.id}>{artwork.title}</option>)}
          </select>
          <input required type="number" min="0" value={reel.sortOrder} onChange={(event) => setReel({ ...reel, sortOrder: event.target.value })} placeholder="Sort order" className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm" />
          <input required={editingId === null} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={videoChange} className="text-sm md:col-span-2" />
          <label className="flex items-center gap-2 text-sm text-[var(--muted)]"><input type="checkbox" checked={reel.isVisible} onChange={(event) => setReel({ ...reel, isVisible: event.target.checked })} /> Visible in reel feed</label>
          <div className="flex gap-3 md:col-span-2"><button disabled={busy} className="flex-1 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white disabled:opacity-60 dark:text-[#111113]">{busy ? 'Saving…' : editingId === null ? 'Upload and publish reel' : 'Save reel changes'}</button>{editingId !== null && <button type="button" onClick={() => { setEditingId(null); setReel(emptyReel); setVideoFile(null); }} className="rounded-full border border-[var(--border)] px-5 py-3 text-sm">Cancel</button>}</div>
        </form>
        {notice && <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{notice}</p>}
      </section>

      <section className="panel mt-8 overflow-hidden"><div className="border-b border-[var(--border)] p-6"><p className="label">Reel inventory</p></div><div className="divide-y divide-[var(--border)]">{data?.reels.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium">{item.title}</p><p className="text-xs text-[var(--muted)]">/{item.slug} · order {item.sortOrder} · {item.archivedAt ? 'Archived' : item.isVisible ? 'Visible' : 'Hidden'}</p></div><div className="flex gap-2"><button onClick={() => editReel(item)} className="rounded-full border border-[var(--border)] px-3 py-2 text-xs">Edit</button>{!item.archivedAt && <button onClick={() => updateReel(item.id, item.isVisible ? 'hide' : 'show')} className="rounded-full border border-[var(--border)] px-3 py-2 text-xs">{item.isVisible ? 'Hide' : 'Show'}</button>}<button onClick={() => updateReel(item.id, item.archivedAt ? 'restore' : 'archive')} className="rounded-full border border-[var(--border)] px-3 py-2 text-xs">{item.archivedAt ? 'Restore' : 'Archive'}</button></div></div>)}{data && !data.reels.length && <p className="p-6 text-sm text-[var(--muted)]">No reels yet.</p>}</div></section>
    </>
  );
}
