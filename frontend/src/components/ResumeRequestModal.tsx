import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Loader2, Mail, ShieldCheck, X } from 'lucide-react';
import { ApiError, portfolioApi } from '../services/api';
import type { ResumeRequestResponse } from '../types';

interface ResumeRequestModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM = {
  full_name: '',
  email: '',
  company: '',
  designation: '',
  purpose: '',
  message: '',
  website: '',
};

export function ResumeRequestModal({ open, onClose }: ResumeRequestModalProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ResumeRequestResponse | null>(null);

  const handleClose = () => {
    if (submitting) return;
    setError(null);
    if (submitted) {
      setSubmitted(null);
      setForm(INITIAL_FORM);
    }
    onClose();
  };

  const validate = (): string | null => {
    if (form.full_name.trim().length < 2) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid professional email address.';
    }
    if (form.company.trim().length < 2) return 'Please enter your company or organization.';
    if (form.designation.trim().length < 2) return 'Please enter your role or designation.';
    if (form.purpose.trim().length < 3) {
      return 'Please briefly state your purpose for requesting the resume.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await portfolioApi.submitResumeRequest({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        company: form.company.trim(),
        designation: form.designation.trim(),
        purpose: form.purpose.trim(),
        message: form.message.trim() || undefined,
        website: form.website || undefined,
      });
      setSubmitted(response);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to process your request right now. Please try again shortly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-ivory border border-hairline rounded-2xl shadow-editorial p-6 sm:p-9"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close resume request modal"
              className="absolute top-5 right-5 p-2 rounded-full border border-hairline bg-surface text-muted hover:text-ink transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {submitted ? (
              <div className="py-3 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-lavender-tint text-accent-deep flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
                  Access Link Issued &middot; {submitted.request_code}
                </p>
                <h3
                  id="resume-modal-title"
                  className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-ink"
                >
                  Resume Access Ready
                </h3>
                <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed">
                  {submitted.message}
                </p>

                <div className="mt-6 p-4 rounded-xl bg-surface border border-hairline text-left text-xs text-muted space-y-2">
                  <p>
                    <span className="font-medium text-ink">Reference ID:</span>{' '}
                    <span className="font-mono">{submitted.request_code}</span>
                  </p>
                  <p>
                    <span className="font-medium text-ink">Valid Until:</span>{' '}
                    {new Date(submitted.expires_at).toLocaleString()}
                  </p>
                  <p className="flex items-start gap-1.5 pt-1 border-t border-hairline">
                    <Mail className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                    <span>
                      {submitted.visitor_email_sent
                        ? `An access link has also been emailed to ${form.email.trim()}.`
                        : `Direct link is active below (Email delivery: ${submitted.visitor_email_status}).`}
                    </span>
                  </p>
                </div>

                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to={submitted.access_path}
                    onClick={handleClose}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep transition-colors"
                  >
                    View &amp; Download Resume
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full sm:w-auto px-6 py-3 rounded-full border border-hairline bg-surface text-xs font-medium text-muted hover:text-ink transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="pr-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lavender-tint/70 text-accent text-[11px] font-medium tracking-[0.12em] uppercase mb-3">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Private Resume Access
                  </div>
                  <h3
                    id="resume-modal-title"
                    className="font-serif text-2xl sm:text-3xl font-medium text-ink leading-tight"
                  >
                    Request Access to My Resume
                  </h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    Enter your details below to receive an immediate, time-limited link to view and download my resume.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {/* Honeypot field hidden from legitimate users */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="req-website">Website</label>
                    <input
                      id="req-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="req-name" className="block text-xs font-medium text-ink mb-1.5">
                        Full Name <span className="text-accent">*</span>
                      </label>
                      <input
                        id="req-name"
                        type="text"
                        required
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        placeholder="e.g. Ananya Sharma"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="req-email" className="block text-xs font-medium text-ink mb-1.5">
                        Professional Email <span className="text-accent">*</span>
                      </label>
                      <input
                        id="req-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="req-company" className="block text-xs font-medium text-ink mb-1.5">
                        Company / Organization <span className="text-accent">*</span>
                      </label>
                      <input
                        id="req-company"
                        type="text"
                        required
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="Organization name"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="req-designation" className="block text-xs font-medium text-ink mb-1.5">
                        Designation <span className="text-accent">*</span>
                      </label>
                      <input
                        id="req-designation"
                        type="text"
                        required
                        value={form.designation}
                        onChange={(e) => setForm({ ...form, designation: e.target.value })}
                        placeholder="e.g. Engineering Recruiter"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="req-purpose" className="block text-xs font-medium text-ink mb-1.5">
                      Purpose of Requesting Resume <span className="text-accent">*</span>
                    </label>
                    <input
                      id="req-purpose"
                      type="text"
                      required
                      value={form.purpose}
                      onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                      placeholder="e.g. Software Engineering Internship / AI/ML Role Evaluation"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label htmlFor="req-message" className="block text-xs font-medium text-ink mb-1.5">
                      Optional Message
                    </label>
                    <textarea
                      id="req-message"
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Share any context about the role, team, or timeline..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent resize-none"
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

                  <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-5 py-2.5 rounded-full border border-hairline text-xs font-medium text-muted hover:text-ink transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep disabled:opacity-60 transition-colors"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      {submitting ? 'Generating Access Link...' : 'Get Resume Access'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
