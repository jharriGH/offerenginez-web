import type { ReactNode } from 'react';

export default function StatTile({
  label,
  value,
  icon,
  accent = 'olive',
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  accent?: 'olive' | 'gold' | 'asphalt';
}) {
  const accentClass =
    accent === 'gold' ? 'text-gold' : accent === 'asphalt' ? 'text-asphalt' : 'text-olive';
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs uppercase tracking-wide text-asphalt/60">{label}</p>
        {icon && <div className={accentClass}>{icon}</div>}
      </div>
      <p className={`mt-2 font-display text-4xl ${accentClass}`}>{value}</p>
    </div>
  );
}
