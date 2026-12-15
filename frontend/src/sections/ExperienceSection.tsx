import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { EXPERIENCES } from '../data/portfolioData';

export function ExperienceSection() {
  return (
    <section id="experience" className="py-20 sm:py-28 border-t border-hairline/80">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Experience"
            title="Industry internships, mentorship, and applied AI."
            subtitle="Roles and structured programs shaping my engineering rigor, applied AI work, and professional communication."
          />
        </Reveal>

        <div className="relative pl-6 sm:pl-10 space-y-10">
          {/* Animated Vertical Timeline Rail */}
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{ originY: 0 }}
            className="absolute left-0 top-2 bottom-2 w-px bg-hairline"
            aria-hidden="true"
          />

          {EXPERIENCES.map((exp, idx) => (
            <Reveal key={exp.id} delay={idx * 0.08}>
              <motion.article
                whileHover={{ y: -3 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="relative bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-card hover:shadow-editorial hover:border-accent/50 transition-all duration-200"
              >
                {/* Timeline Dot */}
                <span
                  className="absolute -left-[31px] sm:-left-[47px] top-8 w-3.5 h-3.5 rounded-full bg-ivory border-2 border-accent shadow-sm"
                  aria-hidden="true"
                />

                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-accent font-medium">
                      <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                      {exp.type}
                    </p>
                    <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-medium text-ink leading-snug">
                      {exp.organization}
                    </h3>
                    <p className="mt-1 text-sm sm:text-base font-medium text-accent-deep">
                      {exp.role}
                    </p>
                  </div>
                  <span className="inline-flex self-start px-3.5 py-1 rounded-full bg-ivory-soft border border-hairline text-xs font-medium text-muted shrink-0">
                    {exp.period}
                  </span>
                </div>

                {(exp.domains || exp.responsibilities) && (
                  <div className="mt-5 pt-4 border-t border-hairline/80 grid sm:grid-cols-2 gap-4">
                    {exp.domains && (
                      <div>
                        <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-light font-semibold mb-2">
                          Business Units &amp; Domains
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {exp.domains.map((domain) => (
                            <span
                              key={domain}
                              className="px-2.5 py-1 rounded-md bg-lavender-tint/65 border border-accent/20 text-xs font-medium text-accent-deep"
                            >
                              {domain}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {exp.responsibilities && (
                      <div>
                        <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-light font-semibold mb-2">
                          Core Responsibilities
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {exp.responsibilities.map((resp) => (
                            <span
                              key={resp}
                              className="px-2.5 py-1 rounded-md bg-ivory border border-hairline text-xs text-ink-soft"
                            >
                              {resp}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <ul className="mt-5 space-y-2.5 text-sm sm:text-[15px] text-ink-soft leading-relaxed">
                  {exp.points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-accent/70 shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
