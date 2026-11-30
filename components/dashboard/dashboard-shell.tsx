'use client';

import { MotionConfig } from 'framer-motion';
import { useCallback, useState } from 'react';
import { usePathname } from 'next/navigation';
import { DashboardSidebar } from './sidebar';
import { DashboardTopbar } from './topbar';
import { DashboardMobileNav } from './mobile-nav';

export function DashboardShell({ children, fixedContent = false }: {
  children: React.ReactNode;
  fixedContent?: boolean;
}) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const closeMenu = useCallback(() => setOpenForPath(null), []);
  const mobileOpen = openForPath === pathname;

  return (
    <MotionConfig reducedMotion="user">
      <div className="astra-workspace">
        <DashboardSidebar />
        <DashboardMobileNav isOpen={mobileOpen} onClose={closeMenu} />
        <div className="workspace-frame">
          <DashboardTopbar onOpenMobile={() => setOpenForPath(pathname)} mobileOpen={mobileOpen} />
          <main id="main-content" key={pathname} tabIndex={-1} className={fixedContent ? 'workspace-main workspace-main-fixed' : 'workspace-main'}>
            {children}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
