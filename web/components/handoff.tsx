'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { handoffMessage } from '@/lib/agent-setup';

/** Copies the message that gets an agent to set the tool up by itself. */
export function HandoffButton() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() => {
        if (!navigator.clipboard) {
          const field = document.createElement('textarea');
          field.value = handoffMessage;
          document.body.append(field);
          field.select();
          setCopied(document.execCommand('copy'));
          field.remove();
          return;
        }
        navigator.clipboard.writeText(handoffMessage).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
      className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-6 font-medium text-page hover:bg-white"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      <span aria-live="polite">{copied ? 'Copied, now paste it' : 'Copy setup message'}</span>
    </button>
  );
}

/** The same message, shown in full. */
export function Handoff() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-5 rounded-2xl bg-raised p-6 sm:p-8">
      <div className="max-w-[42rem]">
        <h3 className="text-lg font-semibold">Let your agent do it</h3>
        <p className="mt-2 text-[1.0625rem] leading-relaxed text-soft [overflow-wrap:anywhere]">
          {handoffMessage}
        </p>
      </div>
      <HandoffButton />
    </div>
  );
}
