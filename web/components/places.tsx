'use client';

import { Fragment, type KeyboardEvent, useRef, useState } from 'react';
import { Ban, Check } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Output } from '@/components/output';
import { ProductIcon } from '@/components/product-icon';
import demo from '@/lib/demo.json';
import { cn } from '@/lib/utils';

const { contexts } = demo;

/** Each company's connections, and the contexts (by index) that can use them. */
const orgs = [
  {
    org: 'acme',
    connections: [
      { name: 'Jenkins', logo: 'jenkins', scope: 'prod only', reach: [0] },
      { name: 'Jenkins', logo: 'jenkins', scope: 'uat only', reach: [1] },
      { name: 'CubeAPM', logo: 'cubeapm', scope: 'shared', reach: [0, 1] },
      { name: 'Search Console', logo: 'gsc', scope: 'shared', reach: [0, 1] },
    ],
  },
  {
    org: 'globex',
    connections: [
      { name: 'Jenkins', logo: 'jenkins', scope: 'shared', reach: [2] },
      { name: 'Jira', logo: 'jira', scope: 'shared', reach: [2] },
    ],
  },
];

/** Open the agent somewhere else and other tools answer. */
export function Places() {
  const [active, setActive] = useState(0);
  const [raw, setRaw] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function navigate(event: KeyboardEvent) {
    const count = contexts.length;
    const next = {
      ArrowRight: (active + 1) % count,
      ArrowLeft: (active + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="places @container rounded-3xl bg-tint p-2 sm:p-3">
      <div
        role="tablist"
        aria-label="Where to open the agent"
        className="flex gap-1"
        onKeyDown={navigate}
      >
        {contexts.map(({ org, env }, index) => (
          <button
            key={`${org}/${env}`}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            id={`place-${index}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={`inside-${index}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className="h-11 flex-1 whitespace-nowrap rounded-lg px-1 font-mono text-[0.8125rem] font-medium text-soft hover:text-ink aria-selected:bg-accent aria-selected:text-on-accent sm:flex-none sm:px-4 sm:text-[0.9375rem]"
          >
            {org}/{env}
          </button>
        ))}
      </div>

      <div className="grid gap-3 pt-3 @3xl:grid-cols-2">
        <div className="grid min-w-0">
          {contexts.map(({ org, env, about, read, result, refused }, index) => (
            <div
              key={`${org}/${env}`}
              role="tabpanel"
              id={`inside-${index}`}
              aria-labelledby={`place-${index}`}
              className={cn(
                'flex min-w-0 flex-col justify-center gap-4 px-3 py-3 @3xl:gap-6 [grid-area:1/1] @3xl:p-8',
                index === active ? 'appear' : 'invisible',
              )}
            >
              <div>
                <h3 className="text-[2.5rem] font-semibold leading-none tracking-[-0.045em] @3xl:text-[3.5rem]">
                  {org}/{env}
                </h3>
                <p className="mt-3 leading-relaxed text-soft">{about}</p>
              </div>
              {[
                { ...read, ok: true, note: result },
                { ...refused, ok: false, note: refused.output },
              ].map(({ command, ok, note }) => (
                <div key={command}>
                  <div className="flex items-start rounded-xl bg-lift pl-4 pr-0.5 @3xl:pr-1">
                    <code className="terminal min-w-0 flex-1 py-3 [overflow-wrap:anywhere]">
                      {command.split(' ').map((word, at) => (
                        <Fragment key={at}>
                          <span className="inline-block">{word}</span>{' '}
                        </Fragment>
                      ))}
                    </code>
                    <CopyButton text={command} label={`Copy ${command}`} />
                  </div>
                  <p
                    className={cn(
                      'mt-2 flex gap-2 pl-1 text-[0.9375rem] leading-snug [overflow-wrap:anywhere]',
                      ok ? 'text-ink' : 'text-stop',
                    )}
                  >
                    {ok ? (
                      <Check className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                    ) : (
                      <Ban className="mt-0.5 size-4 shrink-0" />
                    )}
                    {note}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="flex min-w-0 flex-col rounded-xl bg-lift p-3 @3xl:p-5">
          <div className="mb-2 flex items-center justify-between pl-1">
            <h4 className="font-semibold">{raw ? 'Terminal output' : 'What it can reach'}</h4>
            <button
              type="button"
              aria-pressed={raw}
              onClick={() => setRaw(!raw)}
              className="h-11 rounded-lg bg-raised px-3 text-sm font-medium text-soft hover:text-ink aria-pressed:text-accent-ink"
            >
              Raw output
            </button>
          </div>
          {/* Both views share one cell, so switching never moves the page. */}
          <div className="grid min-w-0 flex-1">
            <pre
              tabIndex={raw ? 0 : -1}
              aria-label="Terminal output"
              className={cn(
                'terminal min-w-0 overflow-auto rounded-lg bg-page p-4 [grid-area:1/1] [contain:size]',
                raw ? 'appear' : 'invisible',
              )}
            >
              <Output text={contexts[active]!.read.output} />
              {'\n\n'}
              <span className="whitespace-pre-wrap">
                <Output text={contexts[active]!.refused.output} />
              </span>
            </pre>
            <div
              className={cn(
                'flex min-w-0 flex-col gap-4 [grid-area:1/1]',
                raw ? 'invisible' : 'appear',
              )}
            >
              {orgs.map(({ org, connections }) => (
                <div key={org}>
                  <h5 className="mb-2 pl-1 text-sm text-soft">{org}</h5>
                  <ul className="grid grid-cols-2 gap-2">
                    {connections.map(({ name, logo, scope, reach }) => {
                      const open = reach.includes(active);
                      return (
                        <li
                          key={name + scope}
                          className={cn(
                            'place flex items-center gap-2.5 rounded-xl p-2.5 sm:gap-3 sm:p-3',
                            open ? 'place-open bg-accent text-on-accent' : 'bg-page text-soft',
                          )}
                        >
                          <ProductIcon lazy name={logo} className="size-9 p-1.5 sm:size-10" />
                          <span className="min-w-0 leading-tight">
                            <span className="block font-semibold max-sm:text-[0.9375rem]">
                              {name}
                            </span>
                            <span className="text-[0.8125rem]">
                              {scope}
                              <span className="sr-only">
                                {open ? ', in reach' : ', out of reach'}
                              </span>
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
