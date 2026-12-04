'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Bot, ChevronDown, ClipboardCheck, FlaskConical, List, ShieldCheck } from 'lucide-react';
import styles from './trust.module.css';

type Action = {
  id: number;
  run_id: string | null;
  timestamp: string;
  agent: string;
  summary: string;
  reason: string;
  policy_version: string | null;
  permission: string;
  status: string;
  environment: string;
  reversibility: string;
};
type TrustData = { pending_approvals: number; actions: Action[] };
type Filter = 'all' | 'waiting' | 'uncertain';

function statusTone(status: string) {
  if (status === 'Completed' || status === 'Verified') return 'complete';
  if (status === 'Waiting for approval' || status === 'Outcome needs verification' || status === 'Needs review') return 'attention';
  if (status === 'Failed' || status === 'Blocked') return 'blocked';
  return 'neutral';
}

export function TrustPanel({ api, onApprovals, onAssistants, onRuns, onRun }: {
  api: (path: string) => Promise<TrustData>;
  onApprovals: () => void;
  onAssistants: () => void;
  onRuns: () => void;
  onRun: (id: string) => void;
}) {
  const [data, setData] = useState<TrustData | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    let current = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      try {
        const result = await api('/trust');
        if (current) { setData(result); setError(false); }
      } catch {
        if (current) setError(true);
      } finally {
        if (current) timer = setTimeout(load, 5000);
      }
    }
    void load();
    return () => { current = false; clearTimeout(timer); };
  }, [api]);

  const pending = data?.pending_approvals;
  const actions = data?.actions.filter(action =>
    filter === 'all' || (filter === 'waiting' && action.status === 'Waiting for approval') ||
    (filter === 'uncertain' && ['Outcome needs verification', 'Needs review'].includes(action.status))
  );

  return <div className={styles.dashboard}>
    {error && <p className={styles.error} role="alert">{data
      ? 'The latest update failed. The approval count and action history may be out of date.'
      : 'The approval count and action history are temporarily unavailable. The workspace will retry.'}</p>}

    <div className={styles.overview}>
      <section className={styles.approval} aria-labelledby="approval-title">
        <span className={styles.approvalIcon}><ClipboardCheck size={23} aria-hidden="true"/></span>
        <div>
          <h2 id="approval-title">{pending === undefined ? 'Approvals' : pending === 0
            ? 'No approvals waiting' : `${pending} ${pending === 1 ? 'action needs' : 'actions need'} approval`}</h2>
          <p>Approve or reject proposed actions before they can go ahead.</p>
          <button className={styles.primary} onClick={onApprovals}>Open approvals <ArrowRight size={17} aria-hidden="true"/></button>
        </div>
      </section>

      <section className={styles.shortcuts} aria-labelledby="shortcuts-title">
        <h2 id="shortcuts-title">Where to go</h2>
        <button onClick={onAssistants}><Bot size={19} aria-hidden="true"/><span><strong>Assistants</strong><small>Choose an assistant and start a run.</small></span><ArrowUpRight size={16} aria-hidden="true"/></button>
        <button onClick={onRuns}><List size={19} aria-hidden="true"/><span><strong>Runs</strong><small>Follow a workflow and its results.</small></span><ArrowUpRight size={16} aria-hidden="true"/></button>
      </section>
    </div>

    <div className={styles.sandbox}><FlaskConical size={18} aria-hidden="true"/><p><strong>Sandbox workspace.</strong> Live Zendesk and Shopify actions are still unverified.</p></div>

    <section className={styles.history} aria-labelledby="history-title">
      <div className={styles.historyHeader}>
        <div><h2 id="history-title">Action history</h2><p>See what an assistant tried to do, why it was allowed or stopped, and the result.</p></div>
        {data && data.actions.length > 0 && <label className={styles.filter}>Show
          <select value={filter} onChange={event => setFilter(event.target.value as Filter)}>
            <option value="all">All recent actions</option>
            <option value="waiting">Waiting for approval</option>
            <option value="uncertain">Needs verification or review</option>
          </select>
        </label>}
      </div>
      {!data && !error && <p className={styles.empty} role="status">Loading action history…</p>}
      {actions?.length === 0 && <p className={styles.empty}>{filter === 'all'
        ? 'No actions yet. Start a run from Assistants to see its actions here.'
        : 'None of the recent actions match this filter.'}</p>}
      {actions?.map(action => <details className={styles.action} key={action.id}>
        <summary>
          <span className={styles.actionIcon}><ShieldCheck size={19} aria-hidden="true"/></span>
          <span className={styles.actionName}><strong>{action.summary === 'Review an agent action' ? 'Recorded assistant action' : action.summary}</strong>
            <small>{action.agent} <span aria-hidden="true">·</span> <time dateTime={action.timestamp}>{new Date(action.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time></small></span>
          <span className={styles.status} data-tone={statusTone(action.status)}>{action.status}</span>
          <ChevronDown className={styles.chevron} size={17} aria-hidden="true"/>
        </summary>
        <div className={styles.evidence}>
          <dl>
            <div><dt>Why this happened</dt><dd>{action.reason}</dd></div>
            <div><dt>Approval decision</dt><dd>{action.permission}</dd></div>
            <div><dt>Can it be undone?</dt><dd>{action.reversibility}</dd></div>
            <div><dt>Policy version</dt><dd>{action.policy_version ?? 'Not recorded'}</dd></div>
          </dl>
          {action.run_id && <button className={styles.runLink} onClick={() => { if (action.run_id) onRun(action.run_id); }}>Open related run <ArrowUpRight size={15} aria-hidden="true"/></button>}
        </div>
      </details>)}
    </section>
  </div>;
}
