import { useState, type FormEvent } from 'react';
import { CheckCircle2, Github, Linkedin, Loader2, Lock, Mail, MapPin, Send } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { PERSONAL_INFO } from '../data/portfolioData';
import { ApiError, portfolioApi } from '../services/api';

interface ContactSectionProps {
  onRequestResume: () => void;
}

const INITIAL_CONTACT = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

export function ContactSection({ onRequestResume: _onRequestResume }: ContactSectionProps) {
  const [form, setForm] = useState(INITIAL_CONTACT);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const validate = (): string | null => {
    if (form.name.trim().length < 2) return 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) return 'Please include a subject.';
    if (form.message.trim().length < 10) return 'Please write a brief message (at least 10 characters).';
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await portfolioApi.submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website || undefined,
      });
      const emailDetail = res.owner_email_sent
        ? 'Email notification sent to Sakshi and confirmation emailed to you.'
        : `Saved in inbox (${res.owner_email_status}).`;
      setSuccessMsg(`${res.message} ${emailDetail}`);
      setForm(INITIAL_CONTACT);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to send your message right now. Please email directly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 sm:py-28 border-t border-hairline/80 bg-ivory-soft/35">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="08"
            eyebrow="Contact"
            title="Start a conversation."
            subtitle="Open to software engineering internships, AI/ML collaborations, technical mentorship, and speaking opportunities."
          />
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Direct Channels */}
          <Reveal delay={0.06} className="lg:col-span-5 space-y-6">
            <div className="bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-card space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted-light">Email</p>
                <a
                  href={`mailto:${PERSONAL_INFO.email}`}
                  className="mt-1 inline-flex items-center gap-2.5 text-base font-medium text-ink hover:text-accent transition-colors"
                >
                  <Mail className="w-4 h-4 text-accent" />
                  {PERSONAL_INFO.email}
                </a>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted-light">Location</p>
                <p className="mt-1 inline-flex items-center gap-2.5 text-sm text-ink-soft">
                  <MapPin className="w-4 h-4 text-accent" />
                  {PERSONAL_INFO.location}
                </p>
              </div>

              <div className="pt-4 border-t border-hairline flex flex-wrap gap-3">
                <a
                  href={PERSONAL_INFO.socialLinks.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </a>
                <a
                  href={PERSONAL_INFO.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="bg-lavender-tint/45 border border-accent/25 rounded-2xl p-6">
              <p className="font-serif text-lg font-medium text-ink">Hiring or Recruiting?</p>
              <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                Share your details via the resume access form to receive an instant, time-limited link to view and download my resume.
              </p>
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                Request My Resume
              </a>
            </div>
          </Reveal>

          {/* Contact Form */}
          <Reveal delay={0.12} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-card space-y-5"
              noValidate
            >
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-ink mb-1.5">
                    Name <span className="text-accent">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-ivory border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-ink mb-1.5">
                    Email <span className="text-accent">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@organization.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-ivory border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-ink mb-1.5">
                  Subject <span className="text-accent">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="How can we collaborate?"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-ivory border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-ink mb-1.5">
                  Message <span className="text-accent">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Write your message here..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-ivory border border-hairline text-sm text-ink placeholder:text-muted-light focus:outline-none focus:border-accent resize-none"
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

              {successMsg && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-lavender-tint/60 border border-accent/30 text-xs text-ink flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
