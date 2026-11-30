'use client';

import { useUser } from '@clerk/nextjs';
import { AlertCircle, ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { geocodePlace, resolveBirthTimezone } from '../../lib/api/geocode';
import { generateChart } from '../../lib/api/chart';
import { saveAccountChart } from '../../lib/storage';
import { toast } from '../../lib/toast';
import { validateBirthDetails, sanitizeString } from '../../lib/validators/birthData';
import { track, ANALYTICS_EVENTS } from '../../lib/analytics';
import type { BirthDetails, GeocodeResponse } from '../../lib/types/chart';
import { useSavedChart } from '../../lib/use-saved-chart';
import { ChartState } from '../dashboard/workspace-page';
import { EntryLayout } from '../ui/entry-layout';
import { BirthplaceField } from './birthplace-field';

export function BirthForm() {
  const router = useRouter();
  const isUpdate = useSearchParams().get('mode') === 'update';
  const { state, retry } = useSavedChart();

  useEffect(() => {
    if (!isUpdate && state.status === 'ready') router.replace('/dashboard');
  }, [isUpdate, router, state.status]);

  return (
    <EntryLayout
      title={isUpdate ? <>Update your <em>birth details.</em></> : <>Where did your <em>story begin?</em></>}
      description={isUpdate ? 'Change the details below to recalculate the birth chart saved to your account.' : 'Enter your birth details to map the sidereal sky at the moment you arrived.'}
      back={isUpdate ? '/dashboard/settings' : '/'}
      backLabel={isUpdate ? 'Back to settings' : 'Back to Astra'}
    >
      {state.status === 'error' ? (
        <ChartState status="error" title="Birth chart" description="" onRetry={retry} />
      ) : state.status === 'loading' || (!isUpdate && state.status === 'ready') ? (
        <ChartState status="loading" title="Birth chart" description="" onRetry={retry} />
      ) : (
        <BirthDetailsForm key={Number(isUpdate)} isUpdate={isUpdate} existing={state.status === 'ready' ? state.data.birthDetails : undefined} />
      )}
    </EntryLayout>
  );
}

function BirthDetailsForm({ isUpdate, existing }: { isUpdate: boolean; existing?: BirthDetails }) {
  const router = useRouter();
  const { user } = useUser();
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    date: existing?.date ?? '',
    time: existing?.knownTime ? existing.time : '',
    place: existing?.place ?? '',
    knownTime: existing?.knownTime ?? true,
  });
  const [location, setLocation] = useState<GeocodeResponse | null>(() => (
    existing?.latitude != null && existing.longitude != null && existing.timezone
      ? { latitude: existing.latitude, longitude: existing.longitude, timezone: existing.timezone, displayName: existing.displayPlace ?? existing.place, city: '', country: '' }
      : null
  ));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [step, setStep] = useState('');
  const [findingPlace, setFindingPlace] = useState(false);

  function update(field: 'name' | 'date' | 'time' | 'place', value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: '' }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step || findingPlace || !user) return;
    setMessage('');
    const validation = validateBirthDetails(form);
    if (!validation.valid) {
      setErrors(Object.fromEntries(validation.errors.map(({ field, message }) => [field, message])));
      document.getElementById('birth-' + validation.errors[0].field)?.focus();
      track(ANALYTICS_EVENTS.FORM_VALIDATION_FAIL, { errorCount: validation.errors.length });
      return;
    }
    setErrors({});
    track(ANALYTICS_EVENTS.FORM_SUBMITTED);
    try {
      setStep('Finding your birthplace…');
      const place = location ? await resolveBirthTimezone(location) : await geocodePlace(form.place);
      setLocation(place);
      const details: BirthDetails = {
        ...form,
        name: sanitizeString(form.name),
        place: form.place.trim(),
        time: form.knownTime ? form.time : '12:00',
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone,
        displayPlace: place.displayName,
      };
      setStep('Calculating your chart…');
      track(ANALYTICS_EVENTS.CHART_REQUESTED);
      const chart = await generateChart(details);
      saveAccountChart(user.id, { birthDetails: details, chart });
      if (isUpdate) toast.success('Birth details updated.');
      setStep('Opening your workspace…');
      router.push(isUpdate ? '/dashboard/settings' : '/dashboard');
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Couldn’t generate your birth chart. Please try again.');
      setStep('');
    }
  }

  const fields = [
    { id: 'name', label: 'Full name', icon: User, type: 'text', placeholder: 'e.g. Arjun Mehta' },
    { id: 'date', label: 'Date of birth', icon: Calendar, type: 'date' },
    { id: 'time', label: 'Time of birth', icon: Clock, type: 'time' },
  ] as const;

  return (
    <form className="astra-entry-panel grid gap-5" onSubmit={handleSubmit} noValidate aria-busy={Boolean(step)}>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ id, label, icon: Icon, type, ...field }) => (
          <div className={id === 'name' ? 'grid gap-2 sm:col-span-2' : 'grid content-start gap-2'} key={id}>
            <label className="astra-field-label" htmlFor={'birth-' + id}><Icon size={15} aria-hidden="true" /> {label}</label>
            <input
              id={'birth-' + id}
              name={id}
              type={type}
              placeholder={'placeholder' in field ? field.placeholder : undefined}
              autoComplete={id === 'name' ? 'name' : undefined}
              maxLength={id === 'name' ? 100 : undefined}
              value={form[id]}
              onChange={(event) => update(id, event.target.value)}
              disabled={Boolean(step) || (id === 'time' && !form.knownTime)}
              aria-invalid={Boolean(errors[id])}
              aria-describedby={errors[id] ? 'birth-' + id + '-error' : undefined}
              required={id !== 'time' || form.knownTime}
              className="astra-input"
            />
            {errors[id] && <p className="astra-form-error" id={'birth-' + id + '-error'} role="alert">{errors[id]}</p>}
          </div>
        ))}
      </div>
      <label className="astra-form-note flex min-h-8 cursor-pointer items-center gap-2.5">
        <input
          type="checkbox"
          checked={!form.knownTime}
          disabled={Boolean(step)}
          onChange={(event) => {
            setForm((previous) => ({ ...previous, knownTime: !event.target.checked }));
            setErrors((previous) => ({ ...previous, time: '' }));
          }}
          className="h-4 w-4 accent-gold"
        />
        I don’t know my exact birth time
      </label>
      {!form.knownTime && <p className="astra-form-note">Astra uses noon as an estimate. Time-sensitive placements may vary.</p>}
      <BirthplaceField
        id="birth-place"
        value={form.place}
        onChange={(value) => update('place', value)}
        onResolve={setLocation}
        onSearchingChange={setFindingPlace}
        result={location}
        error={errors.place}
        disabled={Boolean(step)}
      />
      {message && <p className="astra-form-error flex items-start gap-2" role="alert"><AlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" /> {message}</p>}
      <button type="submit" className="astra-button !w-full" disabled={Boolean(step) || findingPlace}>
        {step || (isUpdate ? 'Update my birth chart' : 'Generate my birth chart')}
        {!step && <ArrowRight size={16} aria-hidden="true" />}
      </button>
      <p className="sr-only" role="status">{step}</p>
      <p className="astra-form-note">Your chart is saved to your Astra account so you can return to it later.</p>
    </form>
  );
}
