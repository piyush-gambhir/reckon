'use client';

import { type ReactNode, useState } from 'react';
import { CommandLine } from '@/components/command-line';
import { Fold } from '@/components/fold';
import { Output } from '@/components/output';
import { ProductIcon } from '@/components/product-icon';
import demo from '@/lib/demo.json';
import { cn } from '@/lib/utils';

const moments = [
  {
    title: 'It saves what it reads',
    body: 'Each read in a session is kept with its result, the connection it used and the time.',
    sheet: <Session upTo={1} />,
  },
  {
    title: 'It notes what it found',
    body: 'A finding has to point to a read, so you can check it instead of trusting it.',
    sheet: <Session upTo={2} />,
  },
  {
    title: 'The next chat starts there',
    body: 'The chat is gone, the work isn’t. A new agent sees the findings and what to test next.',
    sheet: <Session upTo={3} />,
  },
  {
    title: 'You get one summary',
    body: 'A single digest across every company you work in. Only you can run this one.',
    sheet: <Brief />,
  },
];

/** One piece of work, from the first read to the morning after. */
export function SavedWork() {
  const [active, setActive] = useState(0);

  return (
    <ol className="saved grid gap-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[repeat(4,1fr)] lg:gap-x-3">
      {moments.map(({ title, body, sheet }, index) => {
        const { command, output } = demo.saved[index]!;
        const open = index === active;
        return (
          <li key={title} className="contents">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`saved-${index}`}
              onClick={() => setActive(index)}
              className={cn(
                'grid grid-cols-[2.25rem_1fr] content-center gap-x-3 rounded-2xl p-4 text-left sm:p-5 lg:col-start-1',
                open ? 'bg-accent text-on-accent' : 'bg-raised hover:bg-lift',
              )}
              style={{ order: index * 2 }}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid size-8 place-items-center rounded-full text-[0.9375rem] font-semibold',
                  open ? 'bg-on-accent text-accent' : 'bg-lift',
                )}
              >
                {index + 1}
              </span>
              <span>
                <span className="block text-xl font-semibold leading-8 tracking-[-0.015em]">
                  {title}
                </span>
                <span className={cn(
                    'mt-0.5 block leading-relaxed',
                    !open && 'saved-more text-soft max-lg:hidden',
                  )}>
                  {body}
                </span>
              </span>
            </button>
            <div
              id={`saved-${index}`}
              className={cn(
                'min-w-0 flex-col gap-3 rounded-3xl bg-tint p-3 sm:p-5 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:flex',
                open ? 'appear flex' : 'hidden lg:invisible',
              )}
              style={{ order: index * 2 + 1 }}
            >
              <div className="flex flex-1 flex-col justify-center">{sheet}</div>
              <CommandLine command={command} />
              <Fold label="Raw output">
                <pre
                  tabIndex={open ? 0 : -1}
                  aria-label="Output"
                  className="terminal overflow-x-auto rounded-xl bg-raised px-4 py-3.5 text-soft"
                >
                  <Output text={output} />
                </pre>
              </Fold>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** The saved session, as far as it has come. */
function Session({ upTo }: { upTo: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 text-[#17181b] sm:p-6">
      <p className="text-2xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[2rem]">
        Why did checkout build 212 fail?
      </p>
      <dl className="mt-5 grid gap-2">
        <Row label="Read" on={upTo === 1} shown>
          <span className="flex items-center gap-2.5">
            <ProductIcon lazy name="jenkins" className="size-7" />
            checkout builds, from jenkins-prod
          </span>
        </Row>
        <Row label="Found" on={upTo === 2} shown={upTo >= 2}>
          Build 212 failed. 213 passed the same afternoon.
        </Row>
        <Row label="To test" on={upTo === 3} shown={upTo >= 3}>
          A flaky test, not the code change
        </Row>
      </dl>
    </div>
  );
}

function Row({
  label,
  on,
  shown,
  children,
}: {
  label: string;
  on: boolean;
  shown: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid min-h-12 grid-cols-[4rem_1fr] items-center gap-2 rounded-xl px-3 py-2.5 leading-snug',
        on ? 'bg-highlight' : 'bg-[#eceef0]',
        !shown && 'text-[#5c6068]',
      )}
    >
      <dt className="text-sm font-semibold">{label}</dt>
      <dd>{shown ? children : 'Nothing yet'}</dd>
    </div>
  );
}

function Brief() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {[
        { org: 'acme', count: '1', what: 'open session', about: 'Why did checkout build 212 fail?' },
        {
          org: 'globex',
          count: '1',
          what: 'change waiting for you',
          about: 'Cart total is off by one cent',
        },
      ].map(({ org, count, what, about }, index) => (
        <div
          key={org}
          className={cn(
            'rounded-2xl p-4 text-[#17181b] sm:p-6',
            index ? 'bg-highlight' : 'bg-white',
          )}
        >
          <p className="font-semibold">{org}</p>
          <p className="mt-3 text-[4.5rem] font-semibold leading-none tracking-[-0.05em]">
            {count}
          </p>
          <p className="mt-1 text-lg font-semibold leading-tight">{what}</p>
          <p className="mt-2 leading-snug">{about}</p>
        </div>
      ))}
    </div>
  );
}
