import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

export interface AccordionItem {
  question: string;
  answer: ReactNode;
}

export function Accordion({ items, defaultOpen = -1 }: { items: AccordionItem[]; defaultOpen?: number }) {
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-ink-800">
      {items.map((item, index) => (
        <details key={item.question} open={index === defaultOpen} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left text-sm font-bold text-navy-900 transition hover:bg-slate-50 dark:text-white dark:hover:bg-white/[0.03] sm:p-6 [&::-webkit-details-marker]:hidden">
            {item.question}
            <span className="grid size-7 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-400 transition group-open:rotate-45 group-open:border-coral-300 group-open:text-coral-500 dark:border-white/10">
              <Plus className="size-4" aria-hidden />
            </span>
          </summary>
          <div className="px-5 pb-5 text-sm leading-7 text-slate-600 dark:text-slate-400 sm:px-6 sm:pb-6">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
