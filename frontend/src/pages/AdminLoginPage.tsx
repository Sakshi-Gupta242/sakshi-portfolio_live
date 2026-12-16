import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { ApiError, portfolioApi, setStoredAdminToken } from '../services/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    portfolioApi
      .getAdminMe()
      .then(() => {
        if (active) navigate('/admin', { replace: true });
      })
      .catch(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await portfolioApi.adminLogin(email.trim(), password);
      setStoredAdminToken(res.access_token);
      navigate('/admin', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Verify backend connectivity.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory text-ink flex flex-col justify-between px-5 py-10">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Portfolio
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto my-auto py-8">
        <div className="bg-surface border border-hairline rounded-2xl p-8 sm:p-10 shadow-editorial">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender-tint/70 text-accent-deep text-[11px] font-medium tracking-[0.12em] uppercase mb-4">
            <Lock className="w-3.5 h-3.5" />
            Private Console
          </div>

          <h1 className="font-serif text-3xl font-medium text-ink">Admin Sign In</h1>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            Sign in to monitor resume access logs, manage link revocations, review contact inquiries, and manage private resume storage.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-ink mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domain.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-ivory border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-ink mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-lg bg-ivory border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.14em] uppercase hover:bg-accent-deep disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto text-center text-xs text-muted-light">
        Sakshi Gupta Portfolio &middot; Protected Administrative Area
      </footer>
    </div>
  );
}
