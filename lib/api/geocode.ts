import type { GeocodeResponse } from '../types/chart';
import { GEOCODE_CACHE_TTL_MS } from '../../config/features';
import { loadGeocodeCache, saveGeocodeCache } from '../storage';
import { track, ANALYTICS_EVENTS } from '../analytics';

export class GeocodeError extends Error {
  public readonly errorCode: string;

  constructor(errorCode: string, message: string) {
    super(message);
    this.name = 'GeocodeError';
    this.errorCode = errorCode;
  }
}

export async function resolveBirthTimezone(result: GeocodeResponse): Promise<GeocodeResponse> {
  // The geocoding endpoint uses UTC when the upstream timezone lookup fails.
  let needsLookup = !result.timezone;
  if (result.timezone) {
    try {
      needsLookup = new Intl.DateTimeFormat('en', { timeZone: result.timezone }).resolvedOptions().timeZone === 'UTC';
    } catch {
      needsLookup = true;
    }
  }
  if (!needsLookup) return result;

  try {
    const { default: lookup } = await import('@photostructure/tz-lookup');
    const timezone = lookup(result.latitude, result.longitude);
    new Intl.DateTimeFormat('en', { timeZone: timezone });
    return { ...result, timezone };
  } catch {
    throw new GeocodeError('timezone_unavailable', 'Couldn’t determine the birthplace timezone. Try a more specific city and country.');
  }
}

export async function geocodePlace(place: string): Promise<GeocodeResponse> {
  const normalized = place.trim();
  const cached = loadGeocodeCache(normalized) as GeocodeResponse | null;
  if (cached) {
    const result = await resolveBirthTimezone(cached);
    if (result !== cached) saveGeocodeCache(normalized, result, GEOCODE_CACHE_TTL_MS);
    track(ANALYTICS_EVENTS.GEOCODE_SUCCESS, { cached: true, place: normalized });
    return result;
  }

  track(ANALYTICS_EVENTS.GEOCODE_REQUESTED, { place: normalized });
  let response: Response;
  try {
    response = await fetch('/api/geocode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ place: normalized }),
      signal: AbortSignal.timeout(22_000),
    });
  } catch {
    throw new GeocodeError('geocode_unavailable', 'The birthplace lookup didn’t respond. Check your connection and try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    track(ANALYTICS_EVENTS.GEOCODE_FAILED, {
      place: normalized,
      status: response.status,
      error: data?.error ?? 'unknown',
    });
    throw new GeocodeError(
      data?.error ?? 'geocode_failed',
      response.status >= 500 ? 'Birthplace lookup is temporarily unavailable. Please try again.' : (data?.message ?? 'Couldn’t find that birthplace. Try a nearby city.'),
    );
  }

  const result = await resolveBirthTimezone(data as GeocodeResponse);
  saveGeocodeCache(normalized, result, GEOCODE_CACHE_TTL_MS);
  track(ANALYTICS_EVENTS.GEOCODE_SUCCESS, { cached: false, place: normalized });
  return result;
}
