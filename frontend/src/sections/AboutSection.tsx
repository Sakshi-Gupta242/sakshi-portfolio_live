import { motion } from 'framer-motion';
import { Award, BookOpen, Code2, GraduationCap } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { PERSONAL_INFO } from '../data/portfolioData';

export function AboutSection() {
  return (
    <section id="about" className="py-20 sm:py-28 border-t border-hairline/80">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="01"
            eyebrow="About"
            title="Engineering with clarity, curiosity, and purpose."
            subtitle="I am a Computer Science and Engineering undergraduate specializing in Data Science, focused on software development, Artificial Intelligence, and Generative AI."
          />
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <Reveal delay={0.08} className="lg:col-span-7 space-y-5 text-[16px] text-ink-soft leading-[1.8]">
            <p>
              My journey in technology began with a curiosity for how structured algorithms and well-designed software come together to solve practical problems. Currently pursuing my Bachelor of Technology in Computer Science and Engineering (Data Science) at{' '}
              <span className="font-medium text-ink">{PERSONAL_INFO.education.college}</span>, I combine strong computer science fundamentals with applied work in modern full-stack development and AI systems.
            </p>
            <p>
              Across Artificial Intelligence and Generative AI, I enjoy turning complex capabilities—such as retrieval-augmented generation (RAG), multimodal triage, and computer vision—into reliable tools that everyday users can navigate effortlessly. Whether prototyping bilingual civic platforms or optimizing real-time vision pipelines, I care deeply about software architecture, latency, and human-centered usability.
            </p>
            <p>
              Beyond coursework and builds, I sharpen my algorithmic thinking through competitive programming on LeetCode and Codeforces, and test ideas under pressure in national hackathons—including winning the Smart India Hackathon Internal Round and SheBuilds, and reaching the finals at IIT Bombay&apos;s NEC&apos;25 and J.P. Morgan Chase Hackathon. Equally important to me is leadership and communication: as a Katalyst India mentee, NCC Cadet, Student Training &amp; Placement Coordinator, and campus anchor, I value collaboration, clarity, and helping teams move forward together.
            </p>
          </Reveal>

          <Reveal delay={0.16} className="lg:col-span-5 space-y-5">
            {/* Academic Credential Card */}
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="bg-surface border border-hairline rounded-2xl p-6 sm:p-7 shadow-card hover:shadow-editorial hover:border-accent/45 transition-all"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-lg bg-lavender-tint/75 text-accent-deep">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-light font-medium">
                    Education
                  </p>
                  <h3 className="font-serif text-lg font-medium text-ink">
                    {PERSONAL_INFO.education.shortDegree}
                  </h3>
                </div>
              </div>

              <p className="text-sm font-medium text-ink leading-snug">
                {PERSONAL_INFO.education.college}
              </p>
              <p className="mt-1 text-xs text-muted">{PERSONAL_INFO.location}</p>

              <div className="mt-5 pt-4 border-t border-hairline grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-light">CGPA</p>
                  <p className="mt-1 font-serif text-2xl font-medium text-ink">
                    {PERSONAL_INFO.education.cgpa}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-light">Tenure</p>
                  <p className="mt-1 font-serif text-2xl font-medium text-ink">
                    {PERSONAL_INFO.education.period}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Focus Pillars */}
            <div className="grid sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
              <div className="bg-ivory-soft/70 border border-hairline rounded-xl p-4 flex items-start gap-3.5">
                <Code2 className="w-4 h-4 text-accent shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-ink">Software &amp; Systems</p>
                  <p className="text-xs text-muted mt-0.5">
                    Full-stack React, TypeScript, FastAPI, PostgreSQL, and clean REST design.
                  </p>
                </div>
              </div>

              <div className="bg-ivory-soft/70 border border-hairline rounded-xl p-4 flex items-start gap-3.5">
                <BookOpen className="w-4 h-4 text-accent shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-ink">Applied AI &amp; GenAI</p>
                  <p className="text-xs text-muted mt-0.5">
                    NLP workflows, RAG architectures, prompt engineering, and YOLOv8 vision.
                  </p>
                </div>
              </div>

              <div className="bg-ivory-soft/70 border border-hairline rounded-xl p-4 flex items-start gap-3.5">
                <Award className="w-4 h-4 text-accent shrink-0 mt-1" />
                <div>
                  <p className="text-sm font-medium text-ink">Leadership &amp; Grit</p>
                  <p className="text-xs text-muted mt-0.5">
                    Competitive programming, hackathons, NCC discipline, and placement coordination.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
