import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { DEVELOPER_JOURNEY } from '../data/portfolioData';

export function DeveloperJourneySection() {
  const [selectedId, setSelectedId] = useState(DEVELOPER_JOURNEY[0].id);
  const active = DEVELOPER_JOURNEY.find((m) => m.id === selectedId) || DEVELOPER_JOURNEY[0];

  return (
    <section id="journey" className="py-20 sm:py-24 border-t border-hairline/80 bg-ivory-soft/35">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Developer Journey"
            title="From C++ foundations to applied Generative AI systems."
            subtitle="Explore how my coursework, competitive programming, hackathons, and industry internships connect."
          />
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Stage List */}
          <div className="lg:col-span-5 space-y-2.5">
            {DEVELOPER_JOURNEY.map((milestone) => {
              const isSelected = milestone.id === active.id;
              return (
                <button
                  key={milestone.id}
                  type="button"
                  onClick={() => setSelectedId(milestone.id)}
                  className={`w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-surface border-accent shadow-card'
                      : 'bg-ivory/70 border-hairline hover:bg-surface hover:border-accent/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`text-xs font-mono px-2 py-1 rounded-md ${
                        isSelected
                          ? 'bg-lavender-tint text-accent-deep font-semibold'
                          : 'bg-ivory-soft text-muted-light'
                      }`}
                    >
                      {milestone.stage}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-ink">{milestone.title}</p>
                      <p className="text-xs text-muted mt-0.5">{milestone.period}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Stage Detail Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.article
                key={active.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="bg-surface border border-hairline rounded-2xl p-7 sm:p-9 shadow-card"
              >
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-hairline">
                  <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] text-accent font-semibold">
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    Stage {active.stage}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-ivory-soft border border-hairline text-xs font-medium text-muted">
                    {active.period}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-2xl sm:text-[1.75rem] font-medium text-ink leading-snug">
                  {active.title}
                </h3>

                <p className="mt-4 text-sm sm:text-base text-ink-soft leading-relaxed">
                  {active.summary}
                </p>

                <div className="mt-6 pt-5 border-t border-hairline flex flex-wrap gap-2">
                  {active.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-md bg-lavender-tint/55 border border-accent/20 text-xs font-medium text-accent-deep"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
