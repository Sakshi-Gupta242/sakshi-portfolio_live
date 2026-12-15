import { BookOpen, BrainCircuit, Code2, Database, Layout, Server, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { CORE_COURSEWORK, SKILL_GROUPS } from '../data/portfolioData';

function getCategoryIcon(category: string) {
  if (category.includes('Programming')) return <Code2 className="w-4 h-4 text-accent" />;
  if (category.includes('Frontend')) return <Layout className="w-4 h-4 text-accent" />;
  if (category.includes('Backend')) return <Server className="w-4 h-4 text-accent" />;
  if (category.includes('AI')) return <BrainCircuit className="w-4 h-4 text-accent" />;
  if (category.includes('Databases')) return <Database className="w-4 h-4 text-accent" />;
  return <Wrench className="w-4 h-4 text-accent" />;
}

export function SkillsSection() {
  return (
    <section id="skills" className="py-20 sm:py-28 border-t border-hairline/80 bg-ivory-soft/35">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow="Technical Skills"
            title="A disciplined toolkit across software engineering and AI."
            subtitle="Organized by core engineering domain—grounded in hands-on projects, internships, and academic coursework."
          />
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SKILL_GROUPS.map((group, idx) => (
            <Reveal key={group.category} delay={idx * 0.05}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="h-full bg-surface border border-hairline rounded-2xl p-6 sm:p-7 shadow-card hover:shadow-editorial hover:border-accent/50 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-hairline">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-lg bg-lavender-tint/65 border border-accent/20">
                        {getCategoryIcon(group.category)}
                      </span>
                      <h3 className="font-serif text-xl font-medium text-ink">{group.category}</h3>
                    </div>
                    <span className="text-[11px] font-mono text-muted-light">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-muted leading-relaxed">{group.subtitle}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 rounded-lg bg-ivory border border-hairline text-xs font-medium text-ink-soft hover:border-accent/60 hover:bg-lavender-tint/40 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>

        {/* Core Computer Science Coursework */}
        <Reveal delay={0.12}>
          <div className="mt-8 bg-surface border border-hairline rounded-2xl p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-ivory-soft border border-hairline text-accent">
                <BookOpen className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-accent font-semibold">
                  Core CS Coursework
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Academic foundations supporting systems and software engineering
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {CORE_COURSEWORK.map((course) => (
                <span
                  key={course}
                  className="px-3 py-1.5 rounded-lg bg-ivory-soft/80 border border-hairline text-xs font-medium text-ink-soft"
                >
                  {course}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
