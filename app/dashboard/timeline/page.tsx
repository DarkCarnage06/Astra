import { DashaTimeline } from '../../../components/dashboard/dasha-timeline';
import PremiumLock from '../../../components/dashboard/premium-lock';

export const metadata = {
  title: 'Dasha timeline · Astra',
  description: 'Your complete Vimshottari Dasha timeline.',
};

export default function TimelinePage() {
  return <PremiumLock requiredPlan="PRO"><DashaTimeline /></PremiumLock>;
}
