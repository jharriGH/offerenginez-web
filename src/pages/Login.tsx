import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Flame, ArrowRight } from 'lucide-react';
import { api, type Tier } from '../lib/api';
import { setSubscriber } from '../lib/auth';

export default function Login() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const presetTier = (params.get('tier') as Tier | null) ?? 'solo';

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [tier, setTier] = useState<Tier>(presetTier);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError(null);
    try {
      let sub;
      try {
        sub = await api.subscribe({ email, name: name || undefined, tier });
      } catch (subErr) {
        sub = {
          id: `local_${Date.now()}`,
          email,
          name: name || undefined,
          tier,
          created_at: new Date().toISOString(),
        };
        console.warn('Subscribe fallback (API not ready):', subErr);
      }
      setSubscriber(sub);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-asphalt text-cream flex flex-col">
      <header className="container-x py-5">
        <Link to="/" className="flex items-center gap-2">
          <Flame className="w-7 h-7 text-gold" />
          <span className="font-display text-2xl tracking-wide">OfferEnginez</span>
        </Link>
      </header>

      <main className="flex-1 grid place-items-center px-5 py-10">
        <div className="w-full max-w-md bg-cream text-asphalt rounded-2xl p-8 shadow-card">
          <h1 className="font-display text-4xl">Sign In</h1>
          <p className="text-asphalt/70 text-sm mt-1">
            Enter your email to access your campaigns.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-semibold">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-asphalt/20 rounded-md px-3 py-2 focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive"
                placeholder="you@agency.com"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Name (optional)</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full border border-asphalt/20 rounded-md px-3 py-2 focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive"
                placeholder="Jane Operator"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Tier</span>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Tier)}
                className="mt-1 w-full border border-asphalt/20 rounded-md px-3 py-2 bg-white focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive"
              >
                <option value="solo">Solo — $97/mo</option>
                <option value="agency">Agency — $197/mo</option>
                <option value="whitelabel">White Label — $297/mo</option>
              </select>
            </label>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button type="submit" disabled={loading} className="btn-gold w-full">
              {loading ? 'Signing in...' : (
                <>
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-xs text-asphalt/60 text-center">
            By continuing you agree to OfferEnginez Terms and Privacy.
          </p>
        </div>
      </main>
    </div>
  );
}
