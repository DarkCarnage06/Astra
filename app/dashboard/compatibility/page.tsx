import { CompatibilityTool } from '../../../components/dashboard/compatibility';
import PremiumLock from '../../../components/dashboard/premium-lock';

export const metadata = {
  title: 'Compatibility · Astra',
  description: 'Compare your birth chart with your partner’s.',
};

export default function CompatibilityPage() {
  return <PremiumLock requiredPlan="PREMIUM"><CompatibilityTool /></PremiumLock>;
}
