import type {ReactNode} from 'react';

interface ControlCardProps {
  index: string;
  title: string;
  children: ReactNode;
  status?: string;
  statusTone?: 'default' | 'active';
}

export function ControlCard({
  index,
  title,
  children,
  status,
  statusTone = 'default',
}: ControlCardProps) {
  return (
    <section className="rounded-2xl border border-[#2d2d2d] bg-[#161616] p-5 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
      <h2 className="mb-3.5 font-display text-lg font-bold tracking-wide text-[#ff7070] tabular-nums">
        {index}. {title}
      </h2>
      <div>{children}</div>
      {status ? (
        <p
          aria-live="polite"
          className={`mt-3 text-xs font-medium transition-colors duration-150 ${
            statusTone === 'active' ? 'text-[#ffb4b4]' : 'text-[#ff9999]/80'
          }`}
        >
          {status}
        </p>
      ) : null}
    </section>
  );
}
