import { Settings } from 'lucide-react';
import { SettingsPanel } from '../../../components/dashboard/settings';
import { WorkspaceHeading } from '../../../components/dashboard/workspace-page';

export const metadata = {
  title: 'Settings · Astra',
  description: 'Manage your Astra profile and birth details.',
};

export default function SettingsPage() {
  return (
    <div className="workspace-page">
      <WorkspaceHeading title="Settings" description="Manage your profile, birth details, and this device." icon={Settings} />
      <SettingsPanel />
    </div>
  );
}
