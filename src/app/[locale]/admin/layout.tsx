import { auth } from '@/auth';
import { getCurrentUserAccess, isAdminRole } from '@/lib/user-access';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface AdminLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function AdminLayout({ children, params }: AdminLayoutProps) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/${locale}/login?next=${encodeURIComponent('/admin')}`);
  }

  const access = await getCurrentUserAccess();
  if (!access) {
    // Role lookup errors fail closed; no admin page is rendered.
    redirect(`/${locale}/login?error=access`);
  }
  if (!isAdminRole(access.role)) {
    redirect(`/${locale}/orders`);
  }

  return <>{children}</>;
}
