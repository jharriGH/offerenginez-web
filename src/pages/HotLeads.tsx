import { useEffect, useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Flame, Send, ArrowLeft, Activity } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import StatusBadge from '../components/StatusBadge';
import { api, unwrapHotLeads, type Campaign } from '../lib/api';
import { getSubscriber } from '../lib/auth';

export default function HotLeads() {
  const sub = getSubscriber();
  if (!sub) return <Navigate to="/login" replace />;

  const [leads, setLeads] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [firing, setFiring] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.hotLeads(sub!.id);
      setLeads(unwrapHotLeads(data));
    } catch (err) {
      try {
        const all = await api.listCampaigns(sub!.id);
        const list = Array.isArray(all) ? all : (all?.campaigns ?? []);
        setLeads(list.filter((c: Campaign) => c.status === 'hot'));
      } catch (err2) {
        setError(err2 instanceof Error ? err2.message : 'Failed to load hot leads');
      }
      if (!error) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg) console.warn('hotLeads endpoint fell back:', msg);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function fireCloseSequence(id: string) {
    setFiring(id);
    try {
      await api.fireCloseSequence(id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fire close sequence');
    } finally {
      setFiring(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <div className="container-x py-10">
          <Link to="/dashboard" className="text-sm text-olive hover:underline inline-flex items-center">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
          <div className="mt-3 flex items-center gap-3">
            <Flame className="w-8 h-8 text-gold" />
            <h1 className="font-display text-4xl">Hot Leads</h1>
          </div>
          <p className="text-asphalt/70 mt-1 text-sm">
            Campaigns showing buyer-intent signals. Fire the close sequence to convert.
          </p>

          {error && (
            <div className="mt-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </div>
          )}

          <div className="mt-6 grid gap-4">
            {loading && <p className="text-sm text-asphalt/60">Loading hot leads…</p>}
            {!loading && leads.length === 0 && (
              <div className="card p-10 text-center">
                <Flame className="w-10 h-10 mx-auto text-gold/60 mb-3" />
                <p className="font-display text-2xl">No hot leads yet</p>
                <p className="text-asphalt/70 text-sm mt-1">
                  Once a campaign trips a buyer-intent event, it will show here.
                </p>
              </div>
            )}
            {leads.map((c) => (
              <div
                key={c.id}
                className="card p-6 border-l-4 border-l-gold bg-gold/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl">{c.business_name}</p>
                    <p className="text-asphalt/70 text-sm">{c.niche ?? '—'}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <StatusBadge status={c.status} />
                      <span className="inline-flex items-center text-xs font-semibold bg-gold/20 text-asphalt px-2.5 py-1 rounded">
                        <Activity className="w-3 h-3 mr-1" /> {c.hot_events ?? 0} hot events
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => void fireCloseSequence(c.id)}
                    disabled={firing === c.id}
                    className="btn-gold"
                  >
                    {firing === c.id ? 'Firing...' : (
                      <>
                        <Send className="w-4 h-4 mr-2" /> Fire Close Sequence
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
