import { motion } from 'framer-motion';
import { Briefcase, Code2, FileText, FolderKanban, Mail } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { PERSONAL_INFO } from '../data/portfolioData';

interface RecruiterCornerSectionProps {
  onRequestResume: () => void;
}

export function RecruiterCornerSection({ onRequestResume: _onRequestResume }: RecruiterCornerSectionProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section aria-label="Recruiter Quick Access" className="py-10 border-t border-hairline/80 bg-ivory-soft/55">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-card flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-editorial text-accent font-semibold">
                Recruiter Corner
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-medium text-ink">
                Quick Snapshot for Hiring Teams
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">
                {PERSONAL_INFO.education.shortDegree} &middot; {PERSONAL_INFO.education.college} (CGPA{' '}
                {PERSONAL_INFO.education.cgpa}, Class of {PERSONAL_INFO.education.graduationYear}).
                Jump straight to my resume, internships, projects, or coding profiles.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <motion.a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.08em] uppercase hover:bg-accent-deep transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                View / Request Resume
              </motion.a>

              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
              >
                <FolderKanban className="w-3.5 h-3.5 text-accent" />
                Explore Projects
              </button>

              <button
                type="button"
                onClick={() => scrollTo('experience')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5 text-accent" />
                Internships
              </button>

              <button
                type="button"
                onClick={() => scrollTo('profiles')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
              >
                <Code2 className="w-3.5 h-3.5 text-accent" />
                Coding Profiles
              </button>

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-hairline bg-ivory text-xs font-medium text-ink hover:border-ink transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-accent" />
                Contact Me
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
