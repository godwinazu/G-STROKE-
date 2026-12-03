import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminOrders } from '@/components/admin/admin-orders';
import { requireAdminSession } from '@/lib/admin';

export default async function AdminOrdersPage() {
  if (!(await requireAdminSession())) redirect('/admin/login');
  return <AdminShell><AdminOrders /></AdminShell>;
}
