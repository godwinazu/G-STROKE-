'use client';

import { FormEvent, useEffect, useState } from 'react';
import { EMPTY_SOCIAL_LINKS, SOCIAL_PLATFORMS, type SocialLinks } from '@/lib/social-links';

export function AdminSocialLinks() {
  const [links, setLinks] = useState<SocialLinks>(EMPTY_SOCIAL_LINKS);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch('/api/social-links', { cache: 'no-store' })
      .then(async (response) => { if (response.ok) setLinks(await response.json()); })
      .catch(() => setNotice('Unable to load social links.'));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      const response = await fetch('/api/social-links', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(links),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save social links.');
      setLinks(result.socialLinks);
      setNotice('Social links saved.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to save social links.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel p-6">
      <p className="label">Social profile links</p>
      <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
        {SOCIAL_PLATFORMS.map((platform) => (
          <label key={platform.id} htmlFor={`social-${platform.id}`} className="text-sm font-medium">
            {platform.label}
            <input
              id={`social-${platform.id}`}
              type="url"
              value={links[platform.id]}
              onChange={(event) => setLinks((current) => ({ ...current, [platform.id]: event.target.value }))}
              placeholder={`https://${platform.id === 'x' ? 'x.com' : `${platform.id}.com`}/your-profile`}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm font-normal"
            />
          </label>
        ))}
        <button type="submit" disabled={busy} className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-white disabled:opacity-60 dark:text-[#111113] sm:col-span-2">
          {busy ? 'Saving links…' : 'Save social links'}
        </button>
      </form>
      {notice && <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{notice}</p>}
    </section>
  );
}
