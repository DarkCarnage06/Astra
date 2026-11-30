'use client';

import {
  Award, CalendarDays, Clock3, Crown, Eclipse, HeartHandshake, LayoutDashboard,
  MessageSquare, PanelLeftClose, PanelLeftOpen, ScanLine, Settings, Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export const WORKSPACE_NAV = [
  { label: 'Workspace', links: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/ask-astra', label: 'Ask Astra', icon: MessageSquare },
    { href: '/dashboard/panchang', label: 'Panchang', icon: CalendarDays },
  ] },
  { label: 'Birth chart', links: [
    { href: '/dashboard/chart', label: 'Planetary positions', icon: ScanLine },
    { href: '/dashboard/timeline', label: 'Dasha timeline', icon: Clock3 },
    { href: '/dashboard/yogas', label: 'Yogas & Doshas', icon: Award },
    { href: '/dashboard/remedies', label: 'Remedies', icon: Sparkles },
    { href: '/dashboard/compatibility', label: 'Compatibility', icon: HeartHandshake },
  ] },
  { label: 'Account', links: [
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    { href: '/dashboard/billing', label: 'Billing & plans', icon: Crown },
  ] },
];

export function WorkspaceBrand() {
  return (
    <Link href="/" className="workspace-brand" aria-label="Astra home">
      <Eclipse size={26} aria-hidden="true" />
      <span>ASTRA</span>
    </Link>
  );
}

export function WorkspaceLinks({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="workspace-nav" aria-label="Astra workspace">
      {WORKSPACE_NAV.map(({ label, links }) => (
        <div className="workspace-nav-group" key={label}>
          <p className={collapsed ? 'sr-only' : 'workspace-nav-label'}>{label}</p>
          {links.map(({ href, label: name, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href ? 'page' : undefined}
              className="workspace-nav-link"
              title={collapsed ? name : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              <span className={collapsed ? 'sr-only' : undefined}>{name}</span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside className="workspace-sidebar" data-collapsed={collapsed}>
      <WorkspaceBrand />
      <WorkspaceLinks collapsed={collapsed} />
      <button
        type="button"
        className="workspace-nav-link workspace-sidebar-toggle"
        onClick={() => setCollapsed((previous) => !previous)}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <ToggleIcon size={18} aria-hidden="true" />
        {!collapsed && <span>Collapse sidebar</span>}
      </button>
    </aside>
  );
}
