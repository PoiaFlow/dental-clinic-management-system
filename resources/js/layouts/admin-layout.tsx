import { useState, type ReactNode } from 'react';
import AdminHeader from '@/layouts/admin-header';
import AdminSidebar from '@/layouts/admin-sidebar';
import { useFlashToast } from '@/hooks/use-flash-toast';

export default function AdminLayout({ children }: { children: ReactNode }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    useFlashToast();

    return (
        <div className="relative flex h-dvh overflow-hidden bg-neutral-50 dark:bg-neutral-950">
            <AdminSidebar
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
            />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <AdminHeader onMenuClick={() => setMobileOpen(true)} />
                <main className="min-h-0 flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
