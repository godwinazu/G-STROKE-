import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminReelsManager } from '@/components/admin/admin-reels-manager';
import { requireAdminSession } from '@/lib/admin';

export default async function AdminReelsPage() {
  if (!(await requireAdminSession())) redirect('/admin/login');
  return <AdminShell><AdminReelsManager /></AdminShell>;
}
