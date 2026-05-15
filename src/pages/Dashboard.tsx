import { useEffect, useMemo, useState } from 'react';
import { Navigate, Link, useSearchParams } from 'react-router-dom';
import {
  Zap,
  Flame,
  Send,
  Eye,
  X,
  Plus,
  BarChart3,
  Activity,
  Target,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import StatTile from '../components/StatTile';
import {
  api,
  unwrapNiches,
  unwrapCampaigns,
  type Niche,
  type Campaign,
  type ReportingSummary,
} from '../lib/api';
import { getSubscriber } from '../lib/auth';

const ASSET_TABS = [
  { key: 'landing_page', label: 'Landing Page' },
  { key: 'email_drip', label: 'Email Drip' },
  { key: 'sms_sequence', label: 'SMS Sequence' },
  { key: 'voicemails', label: 'Voicemails' },
  { key: 'cold_outreach', label: 'Cold Outreach' },
  { key: 'one_pager', label: 'One-Pager' },
  { key: 'ad_creatives', label: 'Ad Creatives' },
  { key: 'copy_pack', label: 'Copy Pack' },
  { key: 'tracking', label: 'Tracking' },
  { key: 'booking', label: 'Booking Funnel' },
];

function AssetViewerModal({
  campaign,
  onClose,
}: {
  campaign: Campaign;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState(ASSET_TABS[0].key);
  const [assets, setAssets] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getCampaignAssets(campaign.id)
      .then((data) => {
        if (!cancelled) {
          setAssets(data ?? {});
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAssets(campaign.assets ?? {});
          setError(err instanceof Error ? err.message : 'Failed to load assets');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [campaign]);

  const tabAssets = assets ?? {};
  const activeData = (tabAssets as Record<string, unknown>)[activeTab];

  return (
    <div className="fixed inset-0 z-50 bg-asphalt/70 grid place-items-center p-4" onClick={onClose}>
      <div
        className="bg-cream max-w-4xl w-full max-h-[85vh] rounded-2xl shadow-card overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-asphalt text-cream px-6 py-4 flex items-center justify-between">
          <div>
            <p className="font-display text-2xl">{campaign.business_name}</p>
            <p className="text-cream/70 text-xs uppercase tracking-wider">
              {campaign.niche} · <StatusBadge status={campaign.status} />
            </p>
          </div>
          <button onClick={onClose} className="text-cream/70 hover:text-gold">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="border-b border-asphalt/15 px-4 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {ASSET_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-3 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === t.key
                    ? 'border-gold text-asphalt'
                    : 'border-transparent text-asphalt/60 hover:text-asphalt'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-auto p-6 bg-white">
          {loading && <p className="text-sm text-asphalt/60">Loading asset...</p>}
          {error && !loading && (
            <p className="text-xs text-red-600 mb-3">Note: {error}</p>
          )}
          {!loading && activeData ? (
            <pre className="text-xs text-asphalt/80 whitespace-pre-wrap break-words bg-cream p-4 rounded border border-asphalt/10">
              {typeof activeData === 'string' ? activeData : JSON.stringify(activeData, null, 2)}
            </pre>
          ) : (
            !loading && (
              <p className="text-asphalt/60 text-sm">
                This asset hasn’t been generated yet. It will appear here once the engine completes this stage.
              </p>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const sub = getSubscriber();
  const [params] = useSearchParams();
  const welcome = params.get('welcome') === 'true';
  if (!sub) return <Navigate to="/login" replace />;

  const [niches, setNiches] = useState<Niche[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [summary, setSummary] = useState<ReportingSummary>({});
  const [loadingList, setLoadingList] = useState(true);
  const [viewing, setViewing] = useState<Campaign | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [businessUrl, setBusinessUrl] = useState('');
  const [selectedNiche, setSelectedNiche] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [creating, setCreating] = useState(false);

  async function refresh() {
    setLoadingList(true);
    setError(null);
    try {
      const [n, c, s] = await Promise.allSettled([
        api.niches(),
        api.listCampaigns(sub!.id),
        api.reportingSummary(sub!.id),
      ]);
      if (n.status === 'fulfilled') setNiches(unwrapNiches(n.value));
      if (c.status === 'fulfilled') setCampaigns(unwrapCampaigns(c.value));
      if (s.status === 'fulfilled') setSummary(s.value ?? {});
      const failed = [n, c, s].filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
      if (failed.length) {
        setError(failed.map((f) => String(f.reason?.message ?? f.reason)).join(' · '));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function createCampaign(e: React.FormEvent) {
    e.preventDefault();
    if (!businessName || !selectedNiche) return;
    setCreating(true);
    try {
      const created = await api.createCampaign({
        subscriber_id: sub!.id,
        business_name: businessName,
        business_url: businessUrl || undefined,
        niche: selectedNiche,
        city: city || undefined,
        state: stateCode || undefined,
      });
      if (created?.id) {
        try {
          await api.generateCampaign(created.id);
        } catch (genErr) {
          console.warn('generate fallback:', genErr);
        }
      }
      setBusinessName('');
      setBusinessUrl('');
      setCity('');
      setStateCode('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign');
    } finally {
      setCreating(false);
    }
  }

  async function sendCloseLink(campaignId: string) {
    try {
      await api.sendCloseLink(campaignId);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send close link');
    }
  }

  const totalCampaigns = summary.campaigns_total ?? campaigns.length;
  const liveCampaigns =
    summary.campaigns_live ?? campaigns.filter((c) => c.status === 'live' || c.status === 'hot').length;
  const hotLeads = summary.hot_leads ?? campaigns.filter((c) => c.status === 'hot').length;
  const revenue = summary.revenue_estimated ?? 0;

  const sortedCampaigns = useMemo(() => {
    return [...campaigns].sort((a, b) => {
      if (a.status === 'hot' && b.status !== 'hot') return -1;
      if (b.status === 'hot' && a.status !== 'hot') return 1;
      const ad = a.created_at ?? '';
      const bd = b.created_at ?? '';
      return bd.localeCompare(ad);
    });
  }, [campaigns]);

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <div className="container-x py-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-4xl">Dashboard</h1>
              <p className="text-asphalt/70 text-sm">Welcome back, {sub.name ?? sub.email}.</p>
            </div>
            <Link to="/dashboard/hot" className="btn-gold">
              <Flame className="w-4 h-4 mr-2" /> Hot Leads ({hotLeads})
            </Link>
          </div>

          {welcome && (
            <div className="mt-4 bg-gold/15 border border-gold/40 rounded-lg px-4 py-3 text-sm text-asphalt">
              <span className="font-semibold text-asphalt">Welcome aboard.</span> Your subscription is active — spin up your first campaign below.
            </div>
          )}

          {error && (
            <div className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}

          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatTile label="Total Campaigns" value={totalCampaigns} icon={<BarChart3 className="w-5 h-5" />} accent="asphalt" />
            <StatTile label="Live" value={liveCampaigns} icon={<Activity className="w-5 h-5" />} accent="olive" />
            <StatTile label="Hot Leads" value={hotLeads} icon={<Flame className="w-5 h-5" />} accent="gold" />
            <StatTile label="Est. Revenue" value={`$${revenue.toLocaleString()}`} icon={<Target className="w-5 h-5" />} accent="olive" />
          </div>

          <section className="mt-8 card p-6">
            <h2 className="font-display text-2xl mb-1">Spin Up a Campaign</h2>
            <p className="text-asphalt/70 text-sm mb-4">Drop a lead in. The engine builds and deploys all 10 assets.</p>
            <form onSubmit={createCampaign} className="grid sm:grid-cols-6 gap-3">
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Business name"
                required
                className="border border-asphalt/20 rounded-md px-3 py-2 sm:col-span-2"
              />
              <input
                value={businessUrl}
                onChange={(e) => setBusinessUrl(e.target.value)}
                placeholder="Business URL"
                type="url"
                className="border border-asphalt/20 rounded-md px-3 py-2 sm:col-span-2"
              />
              <select
                value={selectedNiche}
                onChange={(e) => setSelectedNiche(e.target.value)}
                required
                className="border border-asphalt/20 rounded-md px-3 py-2 bg-white sm:col-span-2"
              >
                <option value="">Select niche…</option>
                {niches.map((n) => (
                  <option key={n.slug ?? n.name} value={n.slug ?? n.name}>
                    {n.name}{n.vertical ? ` — ${n.vertical}` : ''}
                  </option>
                ))}
              </select>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="border border-asphalt/20 rounded-md px-3 py-2 sm:col-span-2"
              />
              <input
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value.toUpperCase().slice(0, 2))}
                placeholder="State (e.g. AZ)"
                maxLength={2}
                className="border border-asphalt/20 rounded-md px-3 py-2 uppercase sm:col-span-1"
              />
              <button type="submit" disabled={creating} className="btn-olive sm:col-span-3">
                {creating ? 'Launching...' : (
                  <>
                    <Plus className="w-4 h-4 mr-1.5" /> Launch Campaign
                  </>
                )}
              </button>
            </form>
          </section>

          <section className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl">Campaigns</h2>
              <button onClick={() => void refresh()} className="text-sm text-olive hover:underline">
                Refresh
              </button>
            </div>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-asphalt text-cream text-left text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Business</th>
                      <th className="px-4 py-3">Niche</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Hot Events</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingList && (
                      <tr>
                        <td colSpan={5} className="px-4 py-6 text-center text-asphalt/60">
                          Loading campaigns…
                        </td>
                      </tr>
                    )}
                    {!loadingList && sortedCampaigns.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-asphalt/60">
                          <Zap className="w-6 h-6 mx-auto mb-2 text-olive" />
                          No campaigns yet. Spin one up above to ship in 90 seconds.
                        </td>
                      </tr>
                    )}
                    {sortedCampaigns.map((c) => {
                      const hot = c.status === 'hot';
                      return (
                        <tr
                          key={c.id}
                          className={`border-t border-asphalt/10 ${hot ? 'bg-gold/10 border-l-4 border-l-gold' : ''}`}
                        >
                          <td className="px-4 py-3 font-semibold">{c.business_name}</td>
                          <td className="px-4 py-3 text-asphalt/80">{c.niche ?? '—'}</td>
                          <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                          <td className="px-4 py-3">{c.hot_events ?? 0}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                onClick={() => setViewing(c)}
                                className="btn-ghost !py-1.5 !px-3"
                              >
                                <Eye className="w-4 h-4 mr-1" /> View
                              </button>
                              {hot && (
                                <button
                                  onClick={() => void sendCloseLink(c.id)}
                                  className="btn-gold !py-1.5 !px-3"
                                >
                                  <Send className="w-4 h-4 mr-1" /> Send Close Link
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
      {viewing && <AssetViewerModal campaign={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
