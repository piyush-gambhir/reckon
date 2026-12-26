'use client';

import { useEffect, useRef, useState } from 'react';
import { Mark } from '@/components/mark';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

const lanes = [
  { command: 'jenkins build list', writes: false },
  { command: 'jira.issue.create', writes: true },
  { command: 'cubeapm traces search', writes: false },
  { command: 'jenkins.job.build', writes: true },
];

/** Reads go straight through. Changes wait until the visitor says yes. */
export function Gate() {
  const [locked, setLocked] = useState(true);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    if (root.current) watcher.observe(root.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={root} className={cn('gate gate-ask', locked && 'gate-locked', !seen && 'is-still')}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          role="switch"
          aria-checked={!locked}
          onClick={() => setLocked(!locked)}
          className="flex items-center gap-3 rounded-full bg-[#26292e] py-2 pl-2 pr-4 text-[0.9375rem] font-medium text-white hover:bg-[#30343a]"
        >
          <span aria-hidden="true" className="gate-switch" />
          You say yes
        </button>
        <p aria-live="polite" className="text-[#b9bec5]">
          {locked
            ? 'Not yet. Changes are prepared, then wait for you.'
            : 'You approved them in your own terminal, so they go through.'}
        </p>
      </div>

      <div aria-hidden="true" className="gate-field mt-8">
        <div className="gate-end left-0">Your agent</div>
        <div className="gate-end right-0 text-right">Your tools</div>
        <div className="gate-lanes">
          {lanes.map(({ command, writes: change }, index) => (
            <div key={command} className="gate-lane">
              <span
                className={cn('gate-command', change && 'gate-change')}
                style={{ animationDelay: `${index * -1.45}s` }}
              >
                {command}
              </span>
            </div>
          ))}
        </div>
        <div className="gate-post">
          <Mark className="size-9 sm:size-14" />
          <span className="font-mono text-xs text-[#b9bec5]">{site.binary}</span>
        </div>
      </div>
    </div>
  );
}
