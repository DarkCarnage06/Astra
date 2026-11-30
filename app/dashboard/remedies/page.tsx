'use client';

import { Flame } from 'lucide-react';
import RemediesDashboard from '../../../components/dashboard/remedies';
import PremiumLock from '../../../components/dashboard/premium-lock';
import { ChartState, WorkspaceHeading } from '../../../components/dashboard/workspace-page';
import { useSavedChart } from '../../../lib/use-saved-chart';

export default function RemediesPage() {
  const { state, retry } = useSavedChart();
  return (
    <div className="workspace-page">
      <WorkspaceHeading title="Traditional remedies" description="Explore Vedic practices, mantras, and gemstone recommendations based on your planetary placements." icon={Flame} />
      {state.status === 'ready' ? (
        <PremiumLock requiredPlan="PRO"><RemediesDashboard chart={state.data.chart} /></PremiumLock>
      ) : (
        <ChartState status={state.status} onRetry={retry} title="Start with your birth chart" description="Create a chart to see the traditional remedies associated with your placements." />
      )}
    </div>
  );
}
