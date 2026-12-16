import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, FileText, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import portraitImg from '../assets/sakshi-portrait.jpg';
import { PERSONAL_INFO } from '../data/portfolioData';

interface HeroSectionProps {
  onRequestResume: () => void;
}

export function HeroSection({ onRequestResume: _onRequestResume }: HeroSectionProps) {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PERSONAL_INFO.heroRoles.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
      {/* Subtle architectural background accents */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={{ y: [0, -10, 0], opacity: [0.45, 0.65, 0.45] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 right-[-8%] w-[460px] h-[460px] rounded-full bg-lavender-tint/55 blur-3xl"
        />
        <div className="absolute top-12 left-[6%] w-px h-28 bg-gradient-to-b from-hairline to-transparent hidden xl:block" />
        <svg
          className="absolute -bottom-24 -left-24 w-[420px] h-[420px] text-hairline/70"
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle cx="200" cy="200" r="198" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="200" cy="200" r="145" stroke="currentColor" strokeWidth="0.75" />
        </svg>
      </div>

      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ivory-soft/90 border border-hairline text-[11px] uppercase tracking-editorial text-accent font-medium mb-6"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{PERSONAL_INFO.location}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-5xl sm:text-6xl lg:text-[4.35rem] font-medium tracking-tight text-ink leading-[1.05]"
            >
              {PERSONAL_INFO.fullName}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5"
            >
              <p className="text-base sm:text-lg font-medium text-ink-soft tracking-wide">
                {PERSONAL_INFO.headline}
              </p>
              <div className="mt-2.5 h-7 flex items-center overflow-hidden">
                <span className="text-[11px] uppercase tracking-[0.15em] text-muted-light mr-2.5">
                  Focus &middot;
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={PERSONAL_INFO.heroRoles[roleIndex]}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="text-sm font-medium text-accent"
                  >
                    {PERSONAL_INFO.heroRoles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-xl font-serif italic text-xl sm:text-2xl text-muted leading-relaxed"
            >
              &ldquo;{PERSONAL_INFO.heroIntro}&rdquo;
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.12em] uppercase hover:bg-accent-deep transition-colors duration-200 shadow-card"
              >
                View My Work
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-ink/25 bg-surface text-ink text-xs font-medium tracking-[0.12em] uppercase hover:border-ink hover:bg-ivory-soft transition-colors duration-200"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Contact Me
              </motion.button>

              <motion.a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-accent/35 bg-lavender-tint/65 text-accent-deep text-xs font-medium tracking-[0.12em] uppercase hover:bg-lavender-tint transition-colors duration-200"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Request My Resume
              </motion.a>
            </motion.div>

            {/* Social Links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="mt-10 pt-7 border-t border-hairline flex flex-wrap items-center gap-6"
            >
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-light">
                Connect
              </span>
              <a
                href={PERSONAL_INFO.socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sakshi Gupta on LinkedIn"
                className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PERSONAL_INFO.socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sakshi Gupta on GitHub"
                className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>
            </motion.div>
          </div>

          {/* Editorial Portrait Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 order-1 lg:order-2 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[360px] sm:max-w-[400px]">
              <div
                className="absolute -inset-3 rounded-3xl border border-hairline/90 bg-ivory-soft/50 -z-10"
                aria-hidden="true"
              />
              <figure className="overflow-hidden rounded-2xl border border-hairline bg-surface shadow-editorial transition-transform duration-500 hover:-translate-y-1">
                <div className="aspect-[4/4.4] overflow-hidden bg-surface">
                  <img
                    src={portraitImg}
                    alt="Sakshi Gupta — Software Developer and AI/ML Enthusiast"
                    className="w-full h-full object-cover object-top"
                    loading="eager"
                  />
                </div>
                <figcaption className="px-5 py-3.5 border-t border-hairline bg-ivory flex items-center justify-between text-xs text-muted">
                  <span className="font-medium text-ink">B.Tech CSE (Data Science)</span>
                  <span>Class of 2028</span>
                </figcaption>
              </figure>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
