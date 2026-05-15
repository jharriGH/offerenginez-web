import { Link, useNavigate } from 'react-router-dom';
import { Flame, LogOut } from 'lucide-react';
import { getSubscriber, clearSubscriber } from '../lib/auth';

export default function Header() {
  const sub = getSubscriber();
  const navigate = useNavigate();

  const logout = () => {
    clearSubscriber();
    navigate('/');
  };

  return (
    <header className="bg-asphalt text-cream border-b border-asphalt/40">
      <div className="container-x flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2">
          <Flame className="w-7 h-7 text-gold" />
          <span className="font-display text-2xl tracking-wide">OfferEnginez</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {sub ? (
            <>
              <Link to="/dashboard" className="hover:text-gold transition-colors">
                Dashboard
              </Link>
              <Link to="/dashboard/hot" className="hover:text-gold transition-colors">
                Hot Leads
              </Link>
              <span className="hidden sm:inline text-cream/60">{sub.email}</span>
              <button onClick={logout} className="btn-ghost !text-cream !border-cream/40 !py-1.5 !px-3">
                <LogOut className="w-4 h-4 mr-1" /> Logout
              </button>
            </>
          ) : (
            <>
              <a href="#pricing" className="hover:text-gold transition-colors">
                Pricing
              </a>
              <a href="#faq" className="hover:text-gold transition-colors">
                FAQ
              </a>
              <Link to="/login" className="btn-gold !py-2 !px-4">
                Sign In
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
