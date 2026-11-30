import { SignIn } from '@clerk/nextjs';
import { EntryLayout } from '../../../components/ui/entry-layout';
import { authAppearance } from '../../../components/ui/auth-appearance';

export const metadata = {
  title: 'Sign in · Astra',
  description: 'Sign in to your Astra account to access your birth chart and readings.',
};

export default function SignInPage() {
  return (
    <EntryLayout
      title={<>Return to <em>your sky.</em></>}
      description="Sign in to open your saved birth chart, readings, and conversations with Astra."
      back="/"
    >
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/dashboard" appearance={authAppearance} />
    </EntryLayout>
  );
}
