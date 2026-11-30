'use client';

import { Award } from 'lucide-react';
import YogasDashboard from '../../../components/dashboard/yogas';
import PremiumLock from '../../../components/dashboard/premium-lock';
import { ChartState, WorkspaceHeading } from '../../../components/dashboard/workspace-page';
import { useSavedChart } from '../../../lib/use-saved-chart';

export default function YogasPage() {
  const { state, retry } = useSavedChart();
  return (
    <div className="workspace-page">
      <WorkspaceHeading title="Yogas & Doshas" description="Explore the planetary combinations in your birth chart and what Vedic astrology associates with them." icon={Award} />
      {state.status === 'ready' ? (
        <PremiumLock requiredPlan="PRO"><YogasDashboard chart={state.data.chart} /></PremiumLock>
      ) : (
        <ChartState status={state.status} onRetry={retry} title="Start with your birth chart" description="Create a chart to see the yogas and doshas associated with your placements." />
      )}
    </div>
  );
}
