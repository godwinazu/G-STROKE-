import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminArtworkManager } from '@/components/admin/admin-artwork-manager';
import { requireAdminSession } from '@/lib/admin';

export default async function AdminArtworksPage() {
  if (!(await requireAdminSession())) redirect('/admin/login');
  return <AdminShell><AdminArtworkManager /></AdminShell>;
}
