'use client';

import { useState, type ReactNode } from 'react';

export default function EventTabs({ tabs }: { tabs: { id: string; label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0].id);
  return (
    <div>
      <div role="tablist" aria-label="Разделы ивента" className="flex gap-8 overflow-x-auto border-b border-line">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              onClick={() => setActive(t.id)}
              className={`-mb-px shrink-0 border-b-2 pb-4 text-[17px] transition-colors ${
                on ? 'border-signal font-semibold text-paper' : 'border-transparent text-paper/85 hover:text-paper'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={t.id !== active} className="pt-8">
          {t.content}
        </div>
      ))}
    </div>
  );
}
