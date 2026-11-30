import { DashboardShell } from '../../components/dashboard/dashboard-shell';

export default function AskAstraLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell fixedContent>{children}</DashboardShell>;
}
