import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Flame } from 'lucide-react';
import { isLoggedIn } from '../lib/auth';

export default function CheckoutSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => {
      navigate(isLoggedIn() ? '/dashboard?welcome=true' : '/login?welcome=true');
    }, 1800);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-asphalt text-cream grid place-items-center px-5">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold text-asphalt">
          <Check className="w-8 h-8" />
        </div>
        <h1 className="mt-6 font-display text-5xl">You’re in.</h1>
        <p className="mt-2 text-cream/80">Redirecting to your dashboard…</p>
        <Link to="/dashboard?welcome=true" className="btn-gold mt-6">
          <Flame className="w-4 h-4 mr-2" /> Open Dashboard
        </Link>
      </div>
    </div>
  );
}
