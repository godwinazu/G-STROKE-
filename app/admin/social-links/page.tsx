import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminSocialLinks } from '@/components/admin/admin-social-links';
import { requireAdminSession } from '@/lib/admin';

export default async function AdminSocialLinksPage() {
  if (!(await requireAdminSession())) redirect('/admin/login');
  return <AdminShell><AdminSocialLinks /></AdminShell>;
}
