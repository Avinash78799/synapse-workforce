import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ClipboardCheck, FileText, Headphones, Layers2 } from 'lucide-react';
import { WorkspaceRedirect } from './WorkspaceRedirect';
import styles from './paper.module.css';

export const metadata: Metadata = {
  title: 'Synapse Workforce | AI support with human approval',
  description: 'Try a guided support workflow, review proposed actions, and follow the evidence in Synapse Workforce.',
};

const capabilities = [
  { icon: Headphones, title: 'Support triage', description: 'Give the assistant a fictional payment complaint. It reviews the case and prepares an escalation for a person to handle.' },
  { icon: ClipboardCheck, title: 'Approval inbox', description: 'See the proposed action and why it needs review. Approve or reject it with a reason.' },
  { icon: FileText, title: 'Trust and audit', description: 'Follow a run from the original request to its policy decision, action receipt, and recorded outcome.' },
];

const steps = [
  { title: 'Open your workspace', description: 'Sign in with your workspace account or accept your team’s invitation.' },
  { title: 'Run a sample case', description: 'Open Assistants, select the support demo, and start a run with fictional records.' },
  { title: 'Review the proposed action', description: 'Open Approvals to read the case and approve or reject the suggestion.' },
  { title: 'Check the outcome', description: 'Return to the Trust Dashboard to see the decision and what happened next.' },
];

export default function LandingPage() {
  return <div className={styles.paper}>
    <WorkspaceRedirect />
    <header className={styles.header}>
      <a className={styles.brand} href="/" aria-label="Synapse Workforce home"><span><Layers2 size={19}/></span> Synapse<span className={styles.brandTail}>Workforce</span></a>
      <nav className={styles.nav} aria-label="About Synapse">
        <a href="#capabilities">What it does</a><a href="#getting-started">How it works</a>
        <Link className={styles.headerAction} href="/workspace">Open workspace <ArrowRight size={16}/></Link>
      </nav>
    </header>
    <main>
      <section className={styles.hero} aria-labelledby="headline">
        <div className={styles.intro}>
          <p className={styles.kicker}>AI support with human approval</p>
          <h1 id="headline">Let AI triage.<br/><em>You decide.</em></h1>
          <p className={styles.lead}>Synapse Workforce helps ecommerce support teams review payment complaints, approve proposed actions, and see what happened in one workspace.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/workspace">Open workspace <ArrowRight size={19}/></Link>
            <a className={styles.textLink} href="#getting-started">See how it works <ArrowDown size={17}/></a>
          </div>
        </div>
        <div className={styles.collage} aria-hidden="true"><div className={styles.art}/></div>
      </section>
      <div className={styles.notice}><span/>Sandbox preview. Try the workflow with fictional records. Live Zendesk and Shopify connections are still being verified.</div>
      <section className={styles.capabilities} id="capabilities">
        <h2>From ticket to decision.</h2>
        <div className={styles.capabilityGrid}>{capabilities.map(({ icon: Icon, title, description }) =>
          <article key={title}><Icon size={25} strokeWidth={1.65}/><h3>{title}</h3><p>{description}</p></article>
        )}</div>
      </section>
      <section className={styles.guide} id="getting-started">
        <div><p className={styles.kicker}>Getting started</p><h2>Try a support run.</h2><Link className={styles.guideAction} href="/workspace">Go to workspace <ArrowRight size={17}/></Link></div>
        <ol>{steps.map(({ title, description }, index) => <li key={title}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
      </section>
    </main>
    <footer className={styles.footer}><span>Synapse Workforce</span><a href="#headline">Back to top ↑</a></footer>
  </div>;
}
