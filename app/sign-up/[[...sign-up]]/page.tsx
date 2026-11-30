import { SignUp } from '@clerk/nextjs';
import { EntryLayout } from '../../../components/ui/entry-layout';
import { authAppearance } from '../../../components/ui/auth-appearance';

export const metadata = {
  title: 'Create an account · Astra',
  description: 'Create an Astra account to generate and save your Vedic birth chart.',
};

export default function SignUpPage() {
  return (
    <EntryLayout
      title={<>Make this sky <em>your own.</em></>}
      description="Create an account to generate your birth chart and keep your Astra readings in one place."
      back="/"
    >
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" fallbackRedirectUrl="/birth-form" appearance={authAppearance} />
    </EntryLayout>
  );
}
