'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@/lib/money';
import type { DashboardData } from '@/lib/admin-data';

export function AdminCommissions() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);

  const loadData = useCallback(async () => {
    const response = await fetch('/api/admin/data', { cache: 'no-store' });
    if (response.status === 401) router.replace('/admin/login');
    else if (response.ok) setData(await response.json());
  }, [router]);

  useEffect(() => { void loadData(); }, [loadData]);

  async function updateCommission(id: number, status: string) {
    const response = await fetch('/api/admin/records', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'commission', id, status }) });
    if (response.ok) await loadData();
  }

  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-[var(--border)] p-6"><p className="label">Commission inquiries</p></div>
      <div className="divide-y divide-[var(--border)]">
        {data?.commissions.map((commission) => (
          <div key={commission.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p className="font-medium">{commission.customerName} · {commission.subjectType}</p><p className="text-xs text-[var(--muted)]">{commission.email} · {commission.phone || 'Phone not provided'} · estimated {formatMoney(commission.budgetEstimate)} · {commission.status}</p></div>
            <select aria-label="Commission status" value={commission.status} onChange={(event) => updateCommission(commission.id, event.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-2 text-xs">{['PENDING','APPROVED','IN_PROGRESS','COMPLETED'].map((status) => <option key={status}>{status}</option>)}</select>
          </div>
        ))}
        {data && !data.commissions.length && <p className="p-6 text-sm text-[var(--muted)]">No inquiries yet.</p>}
      </div>
    </section>
  );
}
