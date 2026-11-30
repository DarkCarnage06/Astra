'use client';

import { useState } from 'react';
import { CheckCircle2, MapPin, Search } from 'lucide-react';
import { geocodePlace } from '../../lib/api/geocode';
import type { GeocodeResponse } from '../../lib/types/chart';

export function BirthplaceField({ id, value, onChange, onResolve, onSearchingChange, result, error, disabled }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onResolve: (result: GeocodeResponse | null) => void;
  onSearchingChange: (searching: boolean) => void;
  result: GeocodeResponse | null;
  error?: string;
  disabled?: boolean;
}) {
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState('');

  async function search() {
    setSearching(true);
    onSearchingChange(true);
    setLookupError('');
    try {
      onResolve(await geocodePlace(value));
    } catch (cause) {
      onResolve(null);
      setLookupError(cause instanceof Error ? cause.message : 'Couldn’t find your birthplace. Try a nearby city.');
    } finally {
      setSearching(false);
      onSearchingChange(false);
    }
  }

  return (
    <div className="grid gap-2" aria-busy={searching}>
      <label className="astra-field-label" htmlFor={id}><MapPin size={15} aria-hidden="true" /> Birthplace</label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          name="place"
          value={value}
          onChange={(event) => { setLookupError(''); onResolve(null); onChange(event.target.value); }}
          disabled={disabled || searching}
          maxLength={200}
          placeholder="e.g. Mumbai, India"
          className="astra-input flex-1"
          aria-invalid={Boolean(error || lookupError)}
          aria-describedby={id + '-hint' + (error || lookupError ? ' ' + id + '-error' : '')}
          required
        />
        <button
          type="button"
          className="astra-button astra-button-secondary"
          onClick={() => void search()}
          disabled={disabled || searching || value.trim().length < 2}
          aria-label={searching ? 'Finding birthplace' : 'Find birthplace'}
        >
          <Search size={15} aria-hidden="true" /> {searching ? 'Finding…' : 'Find'}
        </button>
      </div>
      <p className="astra-form-note" id={id + '-hint'}>Include the city and country for a more precise match.</p>
      {(error || lookupError) && <p className="astra-form-error" id={id + '-error'} role="alert">{error || lookupError}</p>}
      {result && <p className="flex items-start gap-2 text-sm text-gold" role="status"><CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> <span>{result.displayName}<small className="mt-0.5 block text-secondary">{result.timezone}</small></span></p>}
    </div>
  );
}
