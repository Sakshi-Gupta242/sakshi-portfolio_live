import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ApiError, portfolioApi } from '../services/api';
import type { ResumeAccessDetails } from '../types';

export function ResumeAccessPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<ResumeAccessDetails | null>(null);

  const verifyToken = useCallback(async () => {
    if (!token) {
      setError('No access token was provided in this link.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await portfolioApi.verifyResumeAccess(token);
      setDetails(res);
    } catch (err) {
      setDetails(null);
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to verify your resume access token.');
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void verifyToken();
  }, [verifyToken]);

  return (
    <div className="min-h-screen bg-ivory text-ink flex flex-col">
      <header className="border-b border-hairline bg-ivory/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="font-serif text-xl font-medium text-ink">
            Sakshi Gupta
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Portfolio
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {loading ? (
          <div className="bg-surface border border-hairline rounded-2xl p-12 text-center shadow-card">
            <Loader2 className="w-7 h-7 animate-spin text-accent mx-auto" />
            <p className="mt-4 text-sm text-muted">Verifying your private resume authorization...</p>
          </div>
        ) : error || !details ? (
          <div className="max-w-xl mx-auto bg-surface border border-hairline rounded-2xl p-8 sm:p-10 text-center shadow-card">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mb-5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
              Authorization Required
            </p>
            <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-ink">
              Access Link Unavailable
            </h1>
            <p className="mt-3 text-sm text-muted leading-relaxed">
              {error || 'This resume access link is invalid, expired, or has been revoked.'}
            </p>
            <div className="mt-7 flex justify-center">
              <Link
                to="/"
                className="px-6 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep transition-colors"
              >
                Return to Portfolio
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-card">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender-tint/70 text-accent-deep text-[11px] font-medium tracking-[0.12em] uppercase">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Authorized Private Access &middot; {details.request_code}
                  </div>
                  <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-medium text-ink">
                    Sakshi Gupta &mdash; Curriculum Vitae
                  </h1>
                  <p className="mt-1.5 text-sm text-muted">
                    Prepared for <span className="font-medium text-ink">{details.visitor_name}</span> ({details.company}).
                    Access valid until{' '}
                    <span className="font-medium text-ink">
                      {new Date(details.expires_at).toLocaleString()}
                    </span>
                    .
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href={details.download_url}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.1em] uppercase hover:bg-accent-deep transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>

                  <a
                    href={details.view_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-hairline bg-ivory text-ink text-xs font-medium tracking-[0.1em] uppercase hover:border-ink transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Tab
                  </a>

                  <button
                    type="button"
                    onClick={() => void verifyToken()}
                    title="Refresh short-lived signed URL"
                    className="p-3 rounded-full border border-hairline bg-ivory text-muted hover:text-ink transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs text-muted-light">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-accent" />
                  Signed document URL refreshes for {Math.round(details.url_ttl_seconds / 60)} minutes per load.
                </span>
                <span>Please treat this document as confidential.</span>
              </div>
            </div>

            <div className="bg-surface border border-hairline rounded-2xl overflow-hidden shadow-card">
              <iframe
                src={details.view_url}
                title="Sakshi Gupta Resume Preview"
                className="w-full h-[75vh] min-h-[540px] bg-ivory-soft"
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
