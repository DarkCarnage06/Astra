'use client';

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { loadAccountChart, saveAccountChart, type SavedChart } from './storage';

type ChartState = { status: 'loading' | 'empty' | 'error' } | { status: 'ready'; data: SavedChart };
type ChartResult = { owner: string; state: ChartState };

export function useSavedChart() {
  const { isLoaded, user } = useUser();
  const owner = user?.id;
  const [result, setResult] = useState<ChartResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const state: ChartState = result?.owner === owner && result
    ? result.state
    : { status: isLoaded && !owner ? 'error' : 'loading' };

  useEffect(() => {
    if (!owner) return;
    const account = owner;
    const controller = new AbortController();
    const cached = loadAccountChart(account);
    if (cached) {
      setResult({ owner: account, state: { status: 'ready', data: cached } });
      return;
    }

    async function restore() {
      try {
        const response = await fetch('/api/chart', {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
          cache: 'no-store',
        });
        if (response.status === 404) {
          if (!controller.signal.aborted) setResult({ owner: account, state: { status: 'empty' } });
          return;
        }
        if (!response.ok) throw new Error('Chart unavailable');
        const data: SavedChart = await response.json();
        if (!data.birthDetails || !data.chart) throw new Error('Invalid chart response');
        if (controller.signal.aborted) return;
        saveAccountChart(account, data);
        setResult({ owner: account, state: { status: 'ready', data } });
      } catch {
        if (!controller.signal.aborted) setResult({ owner: account, state: { status: 'error' } });
      }
    }

    void restore();
    return () => controller.abort();
  }, [attempt, owner]);

  function retry() {
    setResult(null);
    setAttempt((previous) => previous + 1);
  }

  return { state, retry };
}
