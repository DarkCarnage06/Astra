import { ArrowLeft, Eclipse } from 'lucide-react';
import Link from 'next/link';

export function EntryLayout({ title, description, children, back, backLabel = 'Back to Astra' }: {
  title: React.ReactNode;
  description: string;
  children: React.ReactNode;
  back?: string;
  backLabel?: string;
}) {
  return (
    <div className="astra-entry">
      <header className="astra-entry-nav">
        <Link href="/" className="workspace-brand"><Eclipse size={26} aria-hidden="true" /> ASTRA</Link>
        {back && <Link className="astra-entry-link" href={back}><ArrowLeft size={15} aria-hidden="true" /> {backLabel}</Link>}
      </header>
      <main id="main-content" tabIndex={-1} className="astra-entry-grid">
        <div className="astra-entry-copy">
          <h1>{title}</h1>
          <p>{description}</p>
          <div className="astra-entry-art" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none" stroke="currentColor">
              <circle cx="100" cy="100" r="83" />
              <circle cx="100" cy="100" r="59" strokeDasharray="2 5" />
              <ellipse cx="100" cy="100" rx="82" ry="29" transform="rotate(-32 100 100)" />
              <ellipse cx="100" cy="100" rx="82" ry="29" transform="rotate(32 100 100)" />
              <circle cx="100" cy="100" r="35" fill="#24192a" />
              <path d="M17 100h17m132 0h17M100 17v17m0 132v17" />
              <circle cx="148" cy="53" r="5" fill="currentColor" />
              <circle cx="54" cy="146" r="3" fill="currentColor" />
            </svg>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
