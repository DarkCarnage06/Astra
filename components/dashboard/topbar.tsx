'use client';

import { UserButton } from '@clerk/nextjs';
import { ArrowUpRight, Menu, Sparkles } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { WORKSPACE_NAV } from './sidebar';

export function DashboardTopbar({ onOpenMobile, mobileOpen }: { onOpenMobile: () => void; mobileOpen: boolean }) {
  const pathname = usePathname();
  const title = WORKSPACE_NAV.flatMap(({ links }) => links).find(({ href }) => href === pathname)?.label ?? 'Overview';

  return (
    <header className="workspace-topbar">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="workspace-icon-button workspace-mobile-trigger"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          aria-expanded={mobileOpen}
          aria-controls="workspace-menu"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <span className="truncate text-sm font-medium text-text">{title}</span>
      </div>
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        {pathname !== '/ask-astra' && (
          <Link href="/ask-astra" className="workspace-ask-link">
            <Sparkles size={15} aria-hidden="true" />
            <span>Ask Astra</span>
            <ArrowUpRight size={13} className="hidden sm:block" aria-hidden="true" />
          </Link>
        )}
        <UserButton appearance={{ elements: { avatarBox: 'h-9 w-9' } }} />
      </div>
    </header>
  );
}
