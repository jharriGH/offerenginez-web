import { Flame } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-asphalt text-cream/80 mt-20">
      <div className="container-x py-10 grid sm:grid-cols-3 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-6 h-6 text-gold" />
            <span className="font-display text-xl tracking-wide text-cream">OfferEnginez</span>
          </div>
          <p className="text-sm">
            From local business lead to live multi-channel campaign in 90 seconds. Fully automated.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-cream mb-2">Product</p>
          <ul className="space-y-1">
            <li><a href="#pricing" className="hover:text-gold">Pricing</a></li>
            <li><a href="#faq" className="hover:text-gold">FAQ</a></li>
            <li><a href="/login" className="hover:text-gold">Sign In</a></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-cream mb-2">Company</p>
          <ul className="space-y-1">
            <li><a href="mailto:hello@offerenginez.com" className="hover:text-gold">hello@offerenginez.com</a></li>
            <li>OfferEnginez &copy; {new Date().getFullYear()}</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
