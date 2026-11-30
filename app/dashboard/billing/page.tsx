import Link from 'next/link';
import { ArrowRight, CalendarDays, Check, Crown, MessageSquare, ScanLine } from 'lucide-react';
import { BillingPlans } from '../../../components/dashboard/billing';
import { WorkspaceHeading } from '../../../components/dashboard/workspace-page';
import { PAYMENTS_ENABLED } from '../../../config/payments';
import { getUserPlan } from '../../../lib/auth';

export const metadata = {
  title: 'Billing & plans · Astra',
  description: 'See current access and available Astra subscription plans.',
};

const included = [
  { href: '/dashboard/chart', label: 'Birth chart and planetary positions', Icon: ScanLine },
  { href: '/ask-astra', label: 'Conversations with Ask Astra', Icon: MessageSquare },
  { href: '/dashboard/panchang', label: 'Daily Panchang and Muhurtas', Icon: CalendarDays },
];

export default async function BillingPage() {
  return (
    <div className="workspace-page">
      <WorkspaceHeading title="Billing & plans" description={PAYMENTS_ENABLED ? 'Review your subscription and payment history.' : 'See what’s included in your Astra account during launch.'} icon={Crown} />
      {PAYMENTS_ENABLED ? <BillingPlans currentPlan={await getUserPlan()} /> : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
          <section className="workspace-panel p-5 sm:p-7" aria-labelledby="launch-access">
            <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-gold"><Check size={16} aria-hidden="true" /> Active access</p>
            <h2 id="launch-access" className="font-display text-3xl font-medium">Free launch access</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-secondary">Use your birth chart, Ask Astra, compatibility, and the rest of the workspace for free during launch.</p>
            <ul className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {included.map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link className="flex min-h-12 items-center gap-3 py-2 text-sm hover:text-gold" href={href}>
                    <Icon size={18} className="shrink-0 text-gold" aria-hidden="true" /> {label} <ArrowRight size={15} className="ml-auto shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="workspace-panel p-5 sm:p-7" aria-labelledby="billing-questions">
            <h2 id="billing-questions" className="workspace-panel-heading">Billing questions</h2>
            <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
              <details className="py-3">
                <summary className="cursor-pointer text-sm font-medium">Do I need a payment method?</summary>
                <p className="mt-2 text-sm leading-relaxed text-secondary">Astra’s launch access is free and requires no payment method.</p>
              </details>
              <details className="py-3">
                <summary className="cursor-pointer text-sm font-medium">When can I subscribe?</summary>
                <p className="mt-2 text-sm leading-relaxed text-secondary">Paid plans will appear here when subscriptions are available.</p>
              </details>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
