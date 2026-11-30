'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { WorkspaceBrand, WorkspaceLinks } from './sidebar';

export function DashboardMobileNav({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (isOpen && !element?.open) element?.showModal();
    if (!isOpen && element?.open) element.close();
  }, [isOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) onClose(); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [onClose]);

  return (
    <dialog
      ref={dialog}
      id="workspace-menu"
      className="workspace-drawer"
      aria-label="Workspace navigation"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="workspace-drawer-inner">
        <div className="workspace-drawer-header">
          <WorkspaceBrand />
          <button type="button" className="workspace-icon-button" onClick={onClose} aria-label="Close navigation">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <WorkspaceLinks onNavigate={onClose} />
      </div>
    </dialog>
  );
}
