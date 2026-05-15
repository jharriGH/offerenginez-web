import type { CampaignStatus } from '../lib/api';

const STYLES: Record<string, string> = {
  queued: 'bg-asphalt/15 text-asphalt',
  processing: 'bg-blue-100 text-blue-800',
  building: 'bg-blue-100 text-blue-800',
  ready: 'bg-olive/15 text-olive',
  sent: 'bg-olive text-cream',
  live: 'bg-olive text-cream',
  hot: 'bg-gold text-asphalt animate-pulse',
  closed: 'bg-emerald-600 text-cream',
  failed: 'bg-red-100 text-red-700',
};

export default function StatusBadge({ status }: { status: CampaignStatus | string }) {
  const cls = STYLES[status] ?? 'bg-asphalt/10 text-asphalt';
  return (
    <span className={`inline-flex items-center text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded ${cls}`}>
      {status}
    </span>
  );
}
