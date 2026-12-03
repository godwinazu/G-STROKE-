import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminOverview } from '@/components/admin/admin-overview';
import { requireAdminSession } from '@/lib/admin';

export default async function AdminPage() {
  if (!(await requireAdminSession())) redirect('/admin/login');
  return <AdminShell><AdminOverview /></AdminShell>;
}
