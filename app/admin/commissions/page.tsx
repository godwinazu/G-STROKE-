import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminCommissions } from '@/components/admin/admin-commissions';
import { requireAdminSession } from '@/lib/admin';

export default async function AdminCommissionsPage() {
  if (!(await requireAdminSession())) redirect('/admin/login');
  return <AdminShell><AdminCommissions /></AdminShell>;
}
