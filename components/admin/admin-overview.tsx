'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@/lib/money';
import type { DashboardData } from '@/lib/admin-data';

export function AdminOverview() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);

  const loadData = useCallback(async () => {
    const response = await fetch('/api/admin/data', { cache: 'no-store' });
    if (response.status === 401) {
      router.replace('/admin/login');
      return;
    }
    if (response.ok) setData(await response.json());
  }, [router]);

  useEffect(() => { void loadData(); }, [loadData]);

  if (!data) return <p className="text-sm text-[var(--muted)]">Loading overview…</p>;

  const peak = Math.max(...data.analytics.revenueByDay.map((day) => day.revenue), 1);

  return (
    <>
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { label: 'Paid revenue', value: formatMoney(data.stats.revenue) },
          { label: 'Paid orders', value: data.stats.paidOrders.toLocaleString() },
          { label: 'Download requests', value: data.stats.downloads.toLocaleString() },
        ].map((item) => (
          <div key={item.label} className="panel p-6">
            <p className="label">{item.label}</p>
            <p className="mt-4 text-3xl font-semibold">{item.value}</p>
          </div>
        ))}
      </div>

      <section className="panel mt-8 grid gap-8 p-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <p className="label">Sales · last seven days</p>
          <div className="mt-6 grid h-48 grid-cols-7 items-end gap-3" role="img" aria-label="Daily paid revenue for the last seven days">
            {data.analytics.revenueByDay.map((day) => (
              <div key={day.label} className="flex h-full flex-col items-center justify-end gap-2">
                <div title={formatMoney(day.revenue)} className="w-full max-w-10 rounded-t bg-[var(--accent)]" style={{ height: `${Math.max((day.revenue / peak) * 100, 3)}%` }} />
                <span className="text-[10px] text-[var(--muted)]">{day.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="label">Top sellers</p>
          <ol className="mt-5 space-y-4">
            {data.analytics.topSelling.map((item, index) => (
              <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
                <span><span className="mr-3 text-[var(--muted)]">0{index + 1}</span>{item.name}</span>
                <span className="text-[var(--muted)]">{item.quantity}</span>
              </li>
            ))}
            {!data.analytics.topSelling.length && <li className="text-sm text-[var(--muted)]">Sales will appear here.</li>}
          </ol>
        </div>
      </section>
    </>
  );
}
