import { Suspense } from 'react';
import { BirthForm } from '../../components/birth-form/birth-form';
import { EntryLayout } from '../../components/ui/entry-layout';

export const metadata = {
  title: 'Birth details · Astra',
  description: 'Enter your birth details to generate your Vedic birth chart.',
};

export default function BirthFormPage() {
  return (
    <Suspense fallback={
      <EntryLayout title="Your birth details." description="Enter your birth details to generate your Vedic birth chart." back="/">
        <div className="astra-entry-panel" role="status">Loading birth details…</div>
      </EntryLayout>
    }>
      <BirthForm />
    </Suspense>
  );
}
