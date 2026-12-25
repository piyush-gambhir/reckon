'use client';

import { useState } from 'react';
import { Output } from '@/components/output';
import { cn } from '@/lib/utils';
import demo from '@/lib/demo.json';

interface Tool {
  name: string;
  detail: string;
  /** Which contexts can reach it, by index in demo.contexts. */
  reach: number[];
}

const tools: { org: string; items: Tool[] }[] = [
  {
    org: 'acme',
    items: [
      { name: 'Jenkins', detail: 'prod server', reach: [0] },
      { name: 'Jenkins', detail: 'uat server', reach: [1] },
      { name: 'CubeAPM', detail: 'shared server', reach: [0, 1] },
      { name: 'Search Console', detail: 'whole company', reach: [0, 1] },
    ],
  },
  {
    org: 'globex',
    items: [
      { name: 'Jenkins', detail: 'whole company', reach: [2] },
      { name: 'Jira', detail: 'whole company', reach: [2] },
    ],
  },
];

export function EnvironmentSwitch() {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const context = demo.contexts[active];

  return (
    <div className="switch-panel rounded-2xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <p id="open-in" className="text-lg font-semibold">
          Open the agent in
        </p>
        <div role="group" aria-labelledby="open-in" className="flex flex-wrap gap-2">
          {demo.contexts.map(({ org, env }, index) => (
            <button
              key={`${org}/${env}`}
              type="button"
              aria-pressed={index === active}
              onClick={() => {
                setActive(index);
                setTouched(true);
              }}
              className={cn(
                'rounded-lg px-4 py-2.5 font-mono text-[0.9375rem] font-medium',
                index === active ? 'bg-[#17191c] text-white' : 'switch-option',
              )}
            >
              {org}/{env}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <div className="rounded-xl bg-page p-5 text-ink sm:p-6" aria-live="polite">
          <h2 className="font-semibold">Tools it can reach</h2>
          {tools.map(({ org, items }) => (
            <div key={org} className="mt-4">
              <h3 className="font-mono text-[0.8125rem] text-soft">{org}</h3>
              <ul className="mt-1">
                {items.map(({ name, detail, reach }) => {
                  const open = reach.includes(active);
                  return (
                    <li
                      key={name + detail}
                      className={cn('flex items-center gap-3 py-1.5', !open && 'text-soft')}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-2.5 shrink-0 rounded-full transition-colors',
                          open ? 'reach-on' : 'border border-current opacity-50',
                        )}
                      />
                      <span className={cn('leading-snug', open && 'font-medium')}>
                        {name}{' '}
                        <span className="text-sm font-normal text-soft">{detail}</span>
                        <span className="sr-only">{open ? ', reachable' : ', blocked'}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="terminal terminal-large flex min-w-0 flex-col justify-center overflow-hidden rounded-xl">
          <div key={active} className={cn(touched && 'term-shown-now')}>
            <pre
              tabIndex={0}
              aria-label="A command that works"
              className="overflow-x-auto px-4 pb-4 pt-5 sm:px-6 sm:pt-6"
            >
              <span className="term-key select-none">$ </span>
              {context.read.command}
              {'\n'}
              <Output text={context.read.output} />
            </pre>
            <pre className="min-h-[7.5rem] whitespace-pre-wrap border-t border-white/10 px-4 pb-5 pt-4 [overflow-wrap:anywhere] sm:px-6 sm:pb-6">
              <span className="term-key select-none">$ </span>
              {context.refused.command}
              {'\n'}
              <Output text={context.refused.output} />
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
