'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, Clapperboard, Image, Link2, Package, ShoppingBag } from 'lucide-react';

const links = [
  { href: '/admin', label: 'Overview', icon: BarChart3 },
  { href: '/admin/artworks', label: 'Artworks', icon: Image },
  { href: '/admin/reels', label: 'Reels', icon: Clapperboard },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/admin/commissions', label: 'Commissions', icon: Package },
  { href: '/admin/social-links', label: 'Social links', icon: Link2 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/admin/session', { method: 'DELETE' });
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <main className="container-shell py-10 md:py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="label">G-STROKE visuals</p>
          <h1 className="mt-2 text-4xl">Studio operations</h1>
        </div>
        <button type="button" onClick={logout} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm">Sign out</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="panel h-fit p-3">
          <nav aria-label="Admin navigation" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? 'bg-[var(--accent-soft)] text-[var(--foreground)]' : 'text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--foreground)]'}`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
