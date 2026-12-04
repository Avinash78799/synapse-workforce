import type { Metadata } from 'next';
import Link from 'next/link';
import WorkspaceConsole from '../WorkspaceConsole';

export const metadata: Metadata = {
  title: 'Workspace | Synapse Workforce',
  robots: { index: false, follow: false },
};

export default function WorkspacePage() {
  if (process.env.VERCEL && !process.env.API_INTERNAL_URL) {
    return <main className="login"><div className="login-card"><h1>Workspace unavailable</h1>
      <p>This preview shows the public site. Workspace sign-in will be available after the backend is connected.</p>
      <Link className="button primary" href="/">Back to Synapse Workforce</Link>
    </div></main>;
  }
  return <WorkspaceConsole />;
}
