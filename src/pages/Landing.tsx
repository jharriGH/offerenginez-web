import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Target,
  Hourglass,
  ClipboardList,
  Sparkles,
  Send,
  Check,
  Globe,
  PhoneCall,
  Mail,
  MessageSquare,
  FileText,
  Image,
  PenTool,
  BarChart3,
  Calendar,
  ChevronDown,
  Flame,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { api, type Tier } from '../lib/api';

const ASSETS = [
  { icon: <Globe className="w-6 h-6" />, title: 'Landing Page', desc: 'Niche-tuned, conversion-ready landing page deployed to a unique URL.' },
  { icon: <Mail className="w-6 h-6" />, title: 'Email Drip (7-day)', desc: '7 emails written, scheduled, and queued for warmed sending.' },
  { icon: <MessageSquare className="w-6 h-6" />, title: 'SMS Sequence', desc: 'Compliance-ready SMS sequence with opt-in language baked in.' },
  { icon: <PhoneCall className="w-6 h-6" />, title: 'Voicemail Drops', desc: 'Ringless voicemail script + audio rendered and scheduled.' },
  { icon: <Send className="w-6 h-6" />, title: 'Cold Outreach Set', desc: 'Multi-touch outbound sequence with reply-aware branching.' },
  { icon: <FileText className="w-6 h-6" />, title: 'Offer One-Pager', desc: 'PDF one-pager engineered to the niche, branded, send-ready.' },
  { icon: <Image className="w-6 h-6" />, title: 'Ad Creatives', desc: 'Static + short-video ad creatives sized for Meta and TikTok.' },
  { icon: <PenTool className="w-6 h-6" />, title: 'Copywriting Pack', desc: 'Headlines, hooks, body copy variants tuned to the offer.' },
  { icon: <BarChart3 className="w-6 h-6" />, title: 'Tracking Dashboard', desc: 'Per-campaign opens, clicks, replies, and hot-lead events.' },
  { icon: <Calendar className="w-6 h-6" />, title: 'Booking Funnel', desc: 'Calendar funnel with auto-confirmations and reminder cadence.' },
];

const PAIN = [
  { icon: <Hourglass className="w-7 h-7 text-gold" />, title: 'You waste hours per lead', body: 'Manual research, copywriting, design, and setup eats half your week before a single touch goes out.' },
  { icon: <Target className="w-7 h-7 text-gold" />, title: 'Most leads ghost you', body: 'Generic offers and slow follow-up mean cold leads stay cold. You burn budget chasing crickets.' },
  { icon: <ClipboardList className="w-7 h-7 text-gold" />, title: 'You can’t scale yourself', body: 'You’re the bottleneck. Agencies stall at 10 clients because no one can replicate the founder.' },
];

const STEPS = [
  { n: '01', title: 'Drop in a lead', body: 'Paste a business name, URL, or import a list. OfferEnginez extracts niche, geo, and offer levers.' },
  { n: '02', title: 'Engine builds everything', body: 'Landing page, email drip, SMS sequence, voicemails, ad creatives, copy pack, and tracking are generated and deployed.' },
  { n: '03', title: 'Live in 90 seconds', body: 'Campaign goes live across channels. Hot-lead events trigger a close link automatically.' },
];

const COMPARISON_ROWS = [
  { label: 'Setup Time', oe: '90 seconds', zachs: '2-4 hours', generic: '1-2 days', agency: '2-4 weeks' },
  { label: 'Cost Per Campaign', oe: '$0 marginal', zachs: '$50-200', generic: '$20-80', agency: '$2,000+' },
  { label: 'Channels', oe: 'Email, SMS, VM, Web, Ads', zachs: 'Email only', generic: 'Whatever you prompt', agency: 'Whatever they sell' },
  { label: 'Automation', oe: 'End-to-end', zachs: 'Manual hand-offs', generic: 'You stitch it', agency: 'They charge per touch' },
  { label: 'White Label', oe: 'Included on Agency+', zachs: 'No', generic: 'No', agency: 'Sometimes, extra' },
  { label: 'Monthly Cost', oe: '$97 / $197 / $297', zachs: '$497+', generic: '$20-200', agency: '$3,000-15,000' },
];

const PRICING: Array<{
  tier: Tier;
  name: string;
  price: string;
  blurb: string;
  features: string[];
  popular?: boolean;
}> = [
  {
    tier: 'solo',
    name: 'Solo',
    price: '$97',
    blurb: 'For operators running their own outbound.',
    features: ['Up to 50 campaigns/mo', 'All 10 assets per campaign', 'Hot-lead detection', 'Email + SMS + voicemail', 'Tracking dashboard'],
  },
  {
    tier: 'agency',
    name: 'Agency',
    price: '$197',
    blurb: 'For agencies and consultancies scaling outbound for clients.',
    features: ['Up to 250 campaigns/mo', 'Everything in Solo', 'Multi-client workspaces', 'White-label client portal', 'Priority queue', 'Slack support'],
    popular: true,
  },
  {
    tier: 'whitelabel',
    name: 'White Label',
    price: '$297',
    blurb: 'Resell OfferEnginez under your brand.',
    features: ['Unlimited campaigns', 'Everything in Agency', 'Custom domain + branding', 'Reseller dashboard', 'Bring-your-own SMTP/SMS', 'Dedicated support'],
  },
];

const FAQ = [
  { q: 'How long does a campaign actually take to go live?', a: 'On average 60-90 seconds from lead drop. Heavy creative renders may extend up to 3 minutes — the engine emits status events end-to-end.' },
  { q: 'Do I bring my own sending infrastructure?', a: 'Solo and Agency tiers ship with managed sending. White Label lets you plug in your own SMTP, SMS provider, and voicemail vendor.' },
  { q: 'Is OfferEnginez compliant with TCPA / CAN-SPAM / GDPR?', a: 'Yes. SMS sequences include opt-in language, email drips include unsubscribe footers, and we honor DNC + suppression lists.' },
  { q: 'Can my clients see this is OfferEnginez under the hood?', a: 'Agency and White Label tiers white-label the client-facing portal. Your brand, your domain.' },
  { q: 'What if a campaign asset is off?', a: 'You can regenerate any single asset in one click. Every campaign supports unlimited regenerations.' },
  { q: 'Do I need to be technical?', a: 'No. You drop in a lead, the engine builds everything, you approve and go. If you can paste a URL, you can run OfferEnginez.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-asphalt/15 py-4">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="font-semibold text-asphalt">{q}</span>
        <ChevronDown className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="mt-3 text-asphalt/80 leading-relaxed">{a}</p>}
    </div>
  );
}

export default function Landing() {
  const [checkoutLoading, setCheckoutLoading] = useState<Tier | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  async function startCheckout(tier: Tier) {
    setCheckoutLoading(tier);
    setCheckoutError(null);
    try {
      const res = await api.startCheckout({ tier });
      const url = res?.url ?? res?.checkout_url;
      if (url) {
        window.location.href = url;
      } else {
        window.location.href = `/login?tier=${tier}`;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Checkout failed';
      setCheckoutError(msg);
      window.location.href = `/login?tier=${tier}`;
    } finally {
      setCheckoutLoading(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="bg-asphalt text-cream">
        <div className="container-x py-20 sm:py-28 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full">
              <Zap className="w-3.5 h-3.5" /> Fully Automated Offer Engineering
            </span>
            <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95]">
              From Local Business Lead<br />
              to <span className="text-gold">Live Campaign</span><br />
              in 90 Seconds.
            </h1>
            <p className="mt-5 text-lg text-cream/80 max-w-xl">
              OfferEnginez generates the landing page, email drip, SMS sequence, voicemails, ad creatives, and tracking — and deploys the whole campaign live across channels. Fully automated.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#pricing" className="btn-gold">
                <Zap className="w-4 h-4 mr-2" /> Start a Campaign
              </a>
              <Link to="/login" className="btn-ghost !text-cream !border-cream/40">
                Sign In
              </Link>
            </div>
            <div className="mt-6 flex items-center gap-5 text-sm text-cream/70">
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-gold" /> No setup fees</span>
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-gold" /> Cancel anytime</span>
              <span className="flex items-center gap-1.5"><Check className="w-4 h-4 text-gold" /> Live in 90s</span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="bg-cream/5 border border-gold/30 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-gold mb-3">
                <Flame className="w-5 h-5" /> <span className="text-sm font-semibold uppercase tracking-wider">Live Campaign</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-cream/60">Niche</span><span>HVAC — Phoenix, AZ</span></div>
                <div className="flex justify-between"><span className="text-cream/60">Landing page</span><span className="text-gold">Deployed</span></div>
                <div className="flex justify-between"><span className="text-cream/60">Email drip</span><span className="text-gold">Queued (7)</span></div>
                <div className="flex justify-between"><span className="text-cream/60">SMS sequence</span><span className="text-gold">Scheduled</span></div>
                <div className="flex justify-between"><span className="text-cream/60">Voicemails</span><span className="text-gold">Rendered</span></div>
                <div className="flex justify-between"><span className="text-cream/60">Ad creatives</span><span className="text-gold">8 assets</span></div>
                <div className="flex justify-between"><span className="text-cream/60">Hot events</span><span className="font-semibold">3 in last hour</span></div>
              </div>
              <div className="mt-4 pt-4 border-t border-cream/10 text-xs text-cream/60">
                Time to live: <span className="text-gold font-semibold">87 seconds</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pain */}
      <section className="container-x py-20">
        <h2 className="font-display text-4xl sm:text-5xl text-center">The cost of building campaigns by hand</h2>
        <p className="mt-3 text-center text-asphalt/70 max-w-2xl mx-auto">
          Every campaign you build by hand is a campaign your competitor shipped while you were stuck in Figma.
        </p>
        <div className="mt-10 grid sm:grid-cols-3 gap-5">
          {PAIN.map((p) => (
            <div key={p.title} className="card p-6">
              <div className="mb-3">{p.icon}</div>
              <h3 className="font-display text-2xl mb-2">{p.title}</h3>
              <p className="text-asphalt/75 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Solution */}
      <section className="bg-cream border-y border-asphalt/10">
        <div className="container-x py-20">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 bg-olive/15 text-olive text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full">
              The OfferEnginez Way
            </span>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">Three steps. Ninety seconds. Done.</h2>
          </div>
          <div className="mt-10 grid sm:grid-cols-3 gap-5">
            {STEPS.map((s) => (
              <div key={s.n} className="bg-olive text-cream rounded-xl p-7">
                <div className="font-display text-5xl text-gold mb-3">{s.n}</div>
                <h3 className="font-display text-2xl mb-2">{s.title}</h3>
                <p className="text-cream/85 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Gets Built */}
      <section id="what-gets-built" className="container-x py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-4xl sm:text-5xl">What Gets Built, Every Time</h2>
          <p className="mt-3 text-asphalt/70">10 production assets shipped with every campaign. No upsells, no a la carte.</p>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {ASSETS.map((a) => (
            <div key={a.title} className="card p-5">
              <div className="text-olive mb-2">{a.icon}</div>
              <p className="font-display text-xl">{a.title}</p>
              <p className="mt-1 text-sm text-asphalt/75 leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-asphalt text-cream">
        <div className="container-x py-20">
          <h2 className="font-display text-4xl sm:text-5xl text-center">Stack ranked, head to head</h2>
          <div className="mt-10 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th className="text-left py-3 px-4 border-b border-cream/15 font-semibold"></th>
                  <th className="text-left py-3 px-4 border-b border-cream/15 bg-gold text-asphalt font-display text-xl rounded-tl-lg">OfferEnginez</th>
                  <th className="text-left py-3 px-4 border-b border-cream/15 font-display text-xl">Zachs Tool</th>
                  <th className="text-left py-3 px-4 border-b border-cream/15 font-display text-xl">Generic AI</th>
                  <th className="text-left py-3 px-4 border-b border-cream/15 font-display text-xl">Agency Retainer</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr key={row.label} className={idx % 2 ? 'bg-cream/5' : ''}>
                    <td className="py-3 px-4 font-semibold text-cream/90">{row.label}</td>
                    <td className="py-3 px-4 bg-gold/15 text-gold font-semibold">{row.oe}</td>
                    <td className="py-3 px-4 text-cream/80">{row.zachs}</td>
                    <td className="py-3 px-4 text-cream/80">{row.generic}</td>
                    <td className="py-3 px-4 text-cream/80">{row.agency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container-x py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-4xl sm:text-5xl">Pricing</h2>
          <p className="mt-3 text-asphalt/70">No setup fees. No per-campaign charges. Cancel anytime.</p>
        </div>
        {checkoutError && (
          <p className="mt-4 text-center text-sm text-red-600">Checkout: {checkoutError}</p>
        )}
        <div className="mt-10 grid lg:grid-cols-3 gap-5">
          {PRICING.map((p) => (
            <div
              key={p.tier}
              className={`card p-7 relative ${p.popular ? 'border-2 border-gold' : ''}`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-asphalt text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <p className="font-display text-3xl">{p.name}</p>
              <p className="text-sm text-asphalt/70 mt-1">{p.blurb}</p>
              <div className="mt-5">
                <span className="font-display text-5xl">{p.price}</span>
                <span className="text-asphalt/60 ml-1">/mo</span>
              </div>
              <ul className="mt-5 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-olive mt-0.5 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => startCheckout(p.tier)}
                disabled={checkoutLoading === p.tier}
                className={`mt-6 w-full ${p.popular ? 'btn-gold' : 'btn-olive'} ${checkoutLoading === p.tier ? 'opacity-60 cursor-wait' : ''}`}
              >
                {checkoutLoading === p.tier ? 'Loading...' : `Start with ${p.name}`}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Math Stat Block */}
      <section className="bg-olive text-cream">
        <div className="container-x py-16 grid sm:grid-cols-4 gap-6 text-center">
          <div>
            <p className="font-display text-5xl text-gold">90s</p>
            <p className="mt-2 text-cream/80 text-sm">Average time from lead to live campaign</p>
          </div>
          <div>
            <p className="font-display text-5xl text-gold">10</p>
            <p className="mt-2 text-cream/80 text-sm">Production assets per campaign, every time</p>
          </div>
          <div>
            <p className="font-display text-5xl text-gold">$0</p>
            <p className="mt-2 text-cream/80 text-sm">Marginal cost to ship the next campaign</p>
          </div>
          <div>
            <p className="font-display text-5xl text-gold">24/7</p>
            <p className="mt-2 text-cream/80 text-sm">Hot-lead detection across every channel</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-x py-20 max-w-3xl">
        <h2 className="font-display text-4xl sm:text-5xl text-center">Frequently Asked</h2>
        <div className="mt-8">
          {FAQ.map((f) => (
            <FaqItem key={f.q} q={f.q} a={f.a} />
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-gold text-asphalt">
        <div className="container-x py-14 text-center">
          <h2 className="font-display text-4xl sm:text-5xl">
            <Sparkles className="inline w-8 h-8 mb-1 mr-2" />
            Stop building campaigns. Start shipping them.
          </h2>
          <p className="mt-3 text-asphalt/80 max-w-xl mx-auto">
            Pick a tier. Drop in a lead. Watch the engine deploy a full campaign in 90 seconds.
          </p>
          <a href="#pricing" className="mt-6 inline-flex items-center justify-center bg-asphalt text-cream hover:bg-black font-semibold px-7 py-3 rounded-md shadow-card">
            <Zap className="w-4 h-4 mr-2" /> Start a Campaign
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
