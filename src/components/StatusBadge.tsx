import type { CampaignStatus } from '../lib/api';

const STYLES: Record<CampaignStatus, string> = {
  queued: 'bg-asphalt/10 text-asphalt',
  building: 'bg-blue-100 text-blue-800',
  ready: 'bg-olive/15 text-olive',
  live: 'bg-olive text-cream',
  hot: 'bg-gold text-asphalt',
  closed: 'bg-asphalt text-cream',
  failed: 'bg-red-100 text-red-700',
};

export default function StatusBadge({ status }: { status: CampaignStatus | string }) {
  const cls = STYLES[status as CampaignStatus] ?? 'bg-asphalt/10 text-asphalt';
  return (
    <span className={`inline-flex items-center text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded ${cls}`}>
      {status}
    </span>
  );
}
