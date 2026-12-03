'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DashboardData } from '@/lib/admin-data';

export function AdminOrders() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);

  const loadData = useCallback(async () => {
    const response = await fetch('/api/admin/data', { cache: 'no-store' });
    if (response.status === 401) router.replace('/admin/login');
    else if (response.ok) setData(await response.json());
  }, [router]);

  useEffect(() => { void loadData(); }, [loadData]);

  async function updateShipping(id: number, status: string) {
    const response = await fetch('/api/admin/records', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'shipping', id, status }) });
    if (response.ok) await loadData();
  }

  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-[var(--border)] p-6"><p className="label">Orders</p></div>
      <div className="divide-y divide-[var(--border)]">
        {data?.orders.map((order) => (
          <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div><p className="font-medium">{order.customerEmail}</p><p className="text-xs text-[var(--muted)]">{order.paystackReference} · {order.status} · {order.currency} {order.totalAmount}</p></div>
            {order.orderType === 'PHYSICAL' && order.status !== 'PENDING' && <select aria-label="Shipping status" value={order.shippingStatus} onChange={(event) => updateShipping(order.id, event.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-2 text-xs">{['UNFULFILLED','PROCESSING','SHIPPED','DELIVERED'].map((status) => <option key={status}>{status}</option>)}</select>}
          </div>
        ))}
        {data && !data.orders.length && <p className="p-6 text-sm text-[var(--muted)]">No orders yet.</p>}
      </div>
    </section>
  );
}
