import Link from 'next/link';
import { SocialLinks } from '@/components/social-links';

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)]/80">
      <div className="container-shell flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-serif text-2xl">G-STROKE visuals</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Graphite, charcoal, and fine detail works shaped with patience and observation.</p>
        </div>
        <div className="flex flex-col gap-5 md:items-end">
          <SocialLinks />
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-sm text-[var(--muted)]">
            <Link href="#gallery">Gallery</Link>
            <Link href="#store">Store</Link>
            <Link href="#commissions">Commissions</Link>
          </nav>
          <p className="text-xs text-[var(--muted)]">
            Powered By:{' '}
            <a
              href="https://menositconsult.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--foreground)] underline decoration-[var(--border)] underline-offset-4 transition hover:text-[var(--accent)]"
            >
              Menos iT Consult
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
