import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Github } from 'lucide-react';
import { ProjectModal } from '../components/ProjectModal';
import { ProjectVisual } from '../components/ProjectVisual';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { PROJECTS } from '../data/portfolioData';
import type { ProjectItem } from '../types';

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  return (
    <section id="projects" className="py-20 sm:py-28 border-t border-hairline/80 bg-ivory-soft/35">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Selected Projects"
            title="Applied AI, civic prototypes, and real-time computer vision."
            subtitle="Editorial case studies highlighting the problem space, technical stack, and engineering decisions behind each build."
          />
        </Reveal>

        <div className="space-y-10">
          {PROJECTS.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 0.06}>
              <motion.article
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="group bg-surface border border-hairline rounded-2xl p-6 sm:p-9 shadow-card hover:shadow-editorial hover:border-accent/45 transition-all duration-300"
              >
                <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Editorial Summary */}
                  <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="flex items-center gap-3 text-[11px] uppercase tracking-editorial text-accent font-medium">
                      <span>Project {project.number}</span>
                      <span className="h-px w-8 bg-hairline" />
                      <span>{project.shortTitle}</span>
                    </div>

                    <h3 className="mt-3 font-serif text-2xl sm:text-[1.85rem] font-medium text-ink leading-snug">
                      {project.title}
                    </h3>

                    <p className="mt-4 text-sm sm:text-[15.5px] text-muted leading-relaxed">
                      {project.description}
                    </p>

                    <ul className="mt-5 grid sm:grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-[13px] text-ink-soft">
                      {project.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-md bg-ivory border border-hairline text-xs font-medium text-ink-soft"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 pt-5 border-t border-hairline flex flex-wrap items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.1em] uppercase hover:bg-accent-deep transition-colors"
                      >
                        View Case Study
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-hairline bg-ivory text-ink text-xs font-medium tracking-[0.08em] uppercase hover:border-ink transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" />
                          GitHub Repository
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-accent text-accent-deep text-xs font-medium tracking-[0.08em] uppercase hover:bg-lavender-tint/50 transition-colors"
                        >
                          Live Demo
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Architecture Visual */}
                  <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-1' : ''} transition-transform duration-300 group-hover:scale-[1.01]`}>
                    <ProjectVisual type={project.visualType} />
                  </div>
                </div>
              </motion.article>
            </Reveal>
          ))}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
