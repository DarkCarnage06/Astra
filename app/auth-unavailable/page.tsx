import { ArrowLeft, CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { EntryLayout } from '../../components/ui/entry-layout';

export const metadata = {
  title: 'Sign-in unavailable · Astra',
  robots: { index: false, follow: false },
};

export default function AuthUnavailable() {
  return (
    <EntryLayout title={<>Sign-in is <em>unavailable.</em></>} description="Astra couldn’t open account features right now. You can still explore the site.">
      <section className="astra-entry-panel grid gap-4" aria-labelledby="sign-in-next">
        <CircleAlert className="text-gold" size={24} aria-hidden="true" />
        <h2 id="sign-in-next" className="font-display text-2xl font-medium">Explore Astra</h2>
        <p className="text-sm leading-relaxed text-secondary">Come back later to sign in, open your birth chart, or start a conversation.</p>
        <Link href="/#features" className="astra-button"><ArrowLeft size={16} aria-hidden="true" /> Explore Astra’s tools</Link>
      </section>
    </EntryLayout>
  );
}
