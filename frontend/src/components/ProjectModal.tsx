import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, X } from 'lucide-react';
import type { ProjectItem } from '../types';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  return (
    <AnimatePresence>
      {project && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/45 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-ivory border border-hairline rounded-2xl shadow-editorial p-6 sm:p-10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute top-5 right-5 p-2 rounded-full border border-hairline bg-surface text-muted hover:text-ink transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-[11px] uppercase tracking-editorial text-accent font-medium">
              Project {project.number} &mdash; Detailed Case Study
            </p>
            <h3
              id="project-modal-title"
              className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-ink leading-snug pr-8"
            >
              {project.title}
            </h3>
            <p className="mt-3 text-muted text-base leading-relaxed">{project.description}</p>

            {/* Architecture Preview */}
            <div className="mt-6">
              <ProjectVisual type={project.visualType} />
            </div>

            {/* Problem Statement & Solution */}
            <div className="mt-7 grid sm:grid-cols-2 gap-5">
              <div className="bg-surface border border-hairline rounded-xl p-5">
                <h4 className="text-xs uppercase tracking-[0.14em] text-accent font-semibold mb-2.5">
                  Problem Statement
                </h4>
                <p className="text-sm text-muted leading-relaxed">{project.problemStatement}</p>
              </div>
              <div className="bg-surface border border-hairline rounded-xl p-5">
                <h4 className="text-xs uppercase tracking-[0.14em] text-accent font-semibold mb-2.5">
                  Solution
                </h4>
                <p className="text-sm text-muted leading-relaxed">{project.solution}</p>
              </div>
            </div>

            {/* Architecture & Technologies + Capabilities */}
            <div className="mt-5 grid sm:grid-cols-2 gap-5">
              <div className="bg-surface border border-hairline rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs uppercase tracking-[0.14em] text-accent font-semibold mb-2.5">
                    Architecture
                  </h4>
                  <p className="text-sm text-muted leading-relaxed">
                    {project.architectureSummary}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-hairline">
                  <h4 className="text-[11px] uppercase tracking-[0.14em] text-muted-light font-semibold mb-2.5">
                    Technologies Used
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-ivory-soft text-ink text-xs font-medium border border-hairline/80"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-surface border border-hairline rounded-xl p-5">
                <h4 className="text-xs uppercase tracking-[0.14em] text-accent font-semibold mb-3">
                  Key Features
                </h4>
                <ul className="space-y-2.5">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-ink-soft">
                      <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* My Contribution & Challenges Faced */}
            <div className="mt-5 grid sm:grid-cols-2 gap-5">
              <div className="bg-ivory-soft/70 border border-hairline rounded-xl p-5">
                <h4 className="text-xs uppercase tracking-[0.14em] text-accent font-semibold mb-2.5">
                  My Contribution
                </h4>
                <p className="text-sm text-ink-soft leading-relaxed">{project.myContribution}</p>
              </div>
              <div className="bg-ivory-soft/70 border border-hairline rounded-xl p-5">
                <h4 className="text-xs uppercase tracking-[0.14em] text-accent font-semibold mb-2.5">
                  Challenges Faced
                </h4>
                <p className="text-sm text-ink-soft leading-relaxed">{project.challengesFaced}</p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-muted">{project.highlights[0]}</span>
              <div className="flex items-center gap-3">
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-ivory text-xs font-medium tracking-[0.1em] uppercase hover:bg-accent-deep transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    GitHub Repository
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="px-4 py-2 rounded-full border border-hairline bg-surface text-xs text-muted">
                    Prototype source managed privately
                  </span>
                )}
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-ink text-ink text-xs font-medium tracking-[0.1em] uppercase hover:bg-ink hover:text-ivory transition-colors"
                  >
                    Live Demo
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
