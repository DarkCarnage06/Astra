import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export function WorkspaceHeading({ title, description, icon: Icon, action }: {
  title: string;
  description: React.ReactNode;
  icon: LucideIcon;
  action?: React.ReactNode;
}) {
  return (
    <header className="workspace-heading">
      <div className="min-w-0">
        <span className="workspace-heading-icon"><Icon size={22} aria-hidden="true" /></span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
  );
}

export function ChartState({ status, title, description, onRetry }: {
  status: 'loading' | 'empty' | 'error';
  title: string;
  description: string;
  onRetry: () => void;
}) {
  if (status === 'loading') {
    return (
      <div className="workspace-skeleton" role="status">
        <span className="sr-only">Loading your chart…</span>
        <span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />
      </div>
    );
  }

  return (
    <section className="workspace-empty" aria-label={title}>
      <Compass size={30} aria-hidden="true" />
      <h2>{status === 'error' ? 'Couldn’t load your chart' : title}</h2>
      <p>{status === 'error' ? 'Check your connection and try loading your saved chart again.' : description}</p>
      {status === 'error' ? (
        <button type="button" className="astra-button" onClick={onRetry}>Try again</button>
      ) : (
        <Link href="/birth-form" className="astra-button">Create my birth chart <ArrowRight size={16} aria-hidden="true" /></Link>
      )}
    </section>
  );
}
