'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Database, Globe, LogOut, User } from 'lucide-react';
import Link from 'next/link';
import { clearAll } from '../../lib/storage';
import { useSavedChart } from '../../lib/use-saved-chart';

function SettingsSection({ icon: Icon, title, children }: {
  icon: typeof User;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="workspace-panel grid content-start gap-4 p-4 sm:p-6">
      <h2 className="workspace-panel-heading"><Icon size={19} aria-hidden="true" /> {title}</h2>
      {children}
    </section>
  );
}

function ProfileForm({ user }: { user: NonNullable<ReturnType<typeof useUser>['user']> }) {
  const [firstName, setFirstName] = useState(user.firstName ?? '');
  const [lastName, setLastName] = useState(user.lastName ?? '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean } | null>(null);
  const changed = firstName.trim() !== (user.firstName ?? '') || lastName.trim() !== (user.lastName ?? '');

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !changed) return;
    setSaving(true);
    setFeedback(null);
    try {
      await user.update({ firstName: firstName.trim(), lastName: lastName.trim() });
      setFirstName(firstName.trim());
      setLastName(lastName.trim());
      setFeedback({ message: 'Your profile is saved.' });
    } catch {
      setFeedback({ message: 'Your profile couldn’t be saved. Check your details and try again.', error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-4" aria-busy={saving}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">First name
          <input className="astra-input" value={firstName} onChange={(event) => { setFeedback(null); setFirstName(event.target.value); }} autoComplete="given-name" maxLength={64} required disabled={saving} />
        </label>
        <label className="grid gap-2 text-sm font-medium">Last name
          <input className="astra-input" value={lastName} onChange={(event) => { setFeedback(null); setLastName(event.target.value); }} autoComplete="family-name" maxLength={64} disabled={saving} />
        </label>
      </div>
      <dl className="text-sm"><dt className="text-secondary">Account email</dt><dd className="mt-1 break-all">{user.primaryEmailAddress?.emailAddress ?? 'No primary email'}</dd></dl>
      <button type="submit" className="astra-button" disabled={!changed || !firstName.trim() || saving}>{saving ? 'Saving…' : 'Save profile'}</button>
      {feedback && <p className={feedback.error ? 'astra-form-error' : 'text-sm text-gold'} role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
    </form>
  );
}

export function SettingsPanel() {
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const { state, retry } = useSavedChart();
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState('');
  const birth = state.status === 'ready' ? state.data.birthDetails : null;

  async function leave() {
    try {
      clearAll();
      await signOut({ redirectUrl: '/' });
    } catch {
      setNotice('Couldn’t sign out. Please try again.');
    }
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <SettingsSection icon={User} title="Profile">
        {!isLoaded && <p className="astra-form-note" role="status">Loading your profile…</p>}
        {user && <ProfileForm key={user.id} user={user} />}
      </SettingsSection>

      <SettingsSection icon={Globe} title="Birth details">
        {state.status === 'loading' && <p className="astra-form-note" role="status">Loading birth details…</p>}
        {state.status === 'error' && <div className="grid gap-3">
          <p className="astra-form-error" role="alert">Your birth details couldn’t be loaded.</p>
          <button type="button" className="astra-button astra-button-secondary" onClick={retry}>Try again</button>
        </div>}
        {birth && (
          <dl className="grid gap-3 border-y border-white/10 py-4 text-sm sm:grid-cols-2">
            {[
              ['Name', birth.name],
              ['Date', birth.date],
              ['Time', birth.knownTime ? birth.time : 'Estimated (noon)'],
              ['Birthplace', birth.displayPlace ?? birth.place],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-secondary">{label}</dt>
                <dd className="mt-1 break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {state.status === 'empty' && <p className="astra-form-note">Create a chart to manage the birth details saved to your account.</p>}
        {(birth || state.status === 'empty') && (
          <Link href={birth ? '/birth-form?mode=update' : '/birth-form'} className="astra-button astra-button-secondary">
            {birth ? 'Update birth details' : 'Create a birth chart'} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </SettingsSection>

      <SettingsSection icon={Database} title="This browser">
        <p className="astra-form-note">Clear cached birth details, chart data, readings, and location lookups from this browser. You can still open the chart saved to your account.</p>
        {confirmClear ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="astra-button" onClick={() => { clearAll(); setConfirmClear(false); setNotice('Browser cache cleared.'); }}>Clear local data</button>
            <button type="button" className="astra-button astra-button-secondary" onClick={() => setConfirmClear(false)}>Cancel</button>
          </div>
        ) : <button type="button" className="astra-button astra-button-secondary" onClick={() => { setNotice(''); setConfirmClear(true); }}>Clear browser cache</button>}
      </SettingsSection>

      <SettingsSection icon={LogOut} title="Account session">
        <p className="astra-form-note">Sign out of Astra on this device.</p>
        <button type="button" className="astra-button astra-button-secondary" onClick={() => void leave()}><LogOut size={16} aria-hidden="true" /> Sign out</button>
      </SettingsSection>
      {notice && <p className="text-sm text-gold lg:col-span-2" role="status">{notice}</p>}
    </div>
  );
}
