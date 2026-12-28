'use client';

import { type FormEvent, Fragment, useEffect, useRef, useState } from 'react';
import { Output } from '@/components/output';
import { ReckonMark } from '@/components/reckon-mark';
import demo from '@/lib/demo.json';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

const { prepare, selfApply, apply } = demo;
/** The two writes here are ones reckon really offers. The reads can be anything. */
const lanes = [
  { command: 'jenkins build list', change: false },
  { command: 'jira.issue.create', change: true },
  { command: 'cubeapm traces search', change: false },
  { command: 'github.issue.create', change: true },
];

/** Reads go straight through. Changes wait until the visitor types the company's name. */
export function Approval() {
  const [answer, setAnswer] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const approved = answer === apply.answer;

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting));
    if (root.current) watcher.observe(root.current);
    return () => watcher.disconnect();
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAnswer(String(new FormData(event.currentTarget).get('answer')).trim());
  };

  return (
    <>
      <div
        ref={root}
        className={cn(
          'gate gate-ask rounded-3xl bg-tint p-5 sm:p-8',
          !approved && 'gate-locked',
          !seen && 'gate-still',
        )}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button
            type="button"
            role="switch"
            aria-checked={approved}
            onClick={() => setAnswer(approved ? null : apply.answer)}
            className="flex h-11 items-center gap-3 rounded-full bg-lift pl-2.5 pr-4 text-[0.9375rem] font-medium"
          >
            <span aria-hidden="true" className="gate-switch" />
            You say yes
          </button>
          <p aria-live="polite" className="text-soft">
            {approved
              ? 'You approved it in your own terminal, so it goes through.'
              : answer === null
                ? 'Not yet. Changes are prepared, then wait for you.'
                : 'You said no, so nothing changed.'}
          </p>
        </div>

        <div aria-hidden="true" className="mt-7">
          <div className="mb-2 flex justify-between text-lg font-semibold">
            <span>Your agent</span>
            <span>Your tools</span>
          </div>
          <div className="gate-field">
            {lanes.map(({ command, change }, index) => (
              <div key={command} className="gate-lane">
                <span
                  className={cn('gate-command', change && 'gate-change')}
                  style={{ animationDelay: `${index * -1.45}s` }}
                >
                  {/* On a phone the names may only break after a dot. */}
                  {command.split('.').map((part, at) => (
                    <Fragment key={part}>
                      {at ? '.' : null}
                      {at ? <wbr /> : null}
                      {part}
                    </Fragment>
                  ))}
                </span>
              </div>
            ))}
            <div className="gate-post">
              <ReckonMark className="size-9 sm:size-14" />
              <span className="font-mono text-sm font-medium max-sm:hidden">{site.binary}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <div className="min-w-0 rounded-3xl bg-raised p-5 sm:p-7">
          <h3 className="text-xl font-semibold tracking-[-0.015em]">The agent’s terminal</h3>
          <p className="mb-5 mt-1.5 leading-relaxed text-soft">
            It writes up the change. It can’t apply it.
          </p>
          {[prepare, selfApply].map(({ command, output }) => (
            <pre key={command} className="terminal mt-5 whitespace-pre-wrap [overflow-wrap:anywhere]">
              <Prompt />
              {command}
              {'\n'}
              <span className="text-soft">
                <Output text={output} />
              </span>
            </pre>
          ))}
        </div>

        <div className="flex min-w-0 flex-col rounded-3xl bg-lift p-5 sm:p-7">
          <h3 className="text-xl font-semibold tracking-[-0.015em]">Your terminal</h3>
          <p className="mb-5 mt-1.5 leading-relaxed text-soft">
            Try it: type <strong className="font-semibold text-ink">{apply.answer}</strong> and
            press Enter. For production it’s the company’s name, so a stray Enter can’t change
            anything.
          </p>
          <form onSubmit={submit} className="terminal mt-5 [overflow-wrap:anywhere]">
            <pre className="whitespace-pre-wrap font-[inherit]">
              <Prompt />
              {apply.command}
              {'\n'}
              <span className="text-soft">{apply.output}</span>
            </pre>
            <label className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{apply.prompt}</span>
              {answer === null ? (
                <input
                  name="answer"
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  placeholder={apply.answer}
                  className="h-11 w-40 rounded-lg bg-page px-3 text-base text-highlight caret-highlight placeholder:text-soft placeholder:opacity-100"
                />
              ) : (
                <span className="font-semibold text-highlight">{answer}</span>
              )}
            </label>
            <pre
              aria-live="polite"
              className="min-h-[3.3em] whitespace-pre-wrap pt-0 font-[inherit] text-accent-ink"
            >
              {answer === null ? '' : approved ? apply.applied : apply.cancelled}
            </pre>
          </form>
          <div className="mt-auto flex min-h-11 items-end pt-4">
            {answer === null ? null : (
              <button
                type="button"
                onClick={() => setAnswer(null)}
                className="h-11 rounded-lg bg-raised px-4 text-[0.9375rem] font-medium hover:bg-page"
              >
                Start again
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Prompt() {
  return <span className="select-none text-accent-ink">$ </span>;
}
