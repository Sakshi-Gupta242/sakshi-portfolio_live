import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, Github, Linkedin, Terminal, Trophy } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { CODING_PROFILES } from '../data/portfolioData';

function getPlatformIcon(platform: string) {
  switch (platform) {
    case 'GitHub':
      return <Github className="w-5 h-5" />;
    case 'LinkedIn':
      return <Linkedin className="w-5 h-5" />;
    case 'Codeforces':
      return <Terminal className="w-5 h-5" />;
    case 'CodeChef':
      return <Trophy className="w-5 h-5" />;
    default:
      return <Code2 className="w-5 h-5" />;
  }
}

export function CodingProfilesSection() {
  return (
    <section id="profiles" className="py-20 sm:py-28 border-t border-hairline/80">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="07"
            eyebrow="Coding & Social Profiles"
            title="Public repositories and competitive programming handles."
            subtitle="Explore my code, problem-solving practice, and professional network."
          />
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CODING_PROFILES.map((profile, idx) => (
            <Reveal key={profile.platform} delay={idx * 0.04}>
              {profile.url ? (
                <motion.a
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="group block h-full focus:outline-none"
                >
                  <div className="h-full bg-surface border border-hairline rounded-2xl p-6 shadow-card group-hover:border-accent/55 group-hover:shadow-editorial transition-all duration-200 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="p-2.5 rounded-xl bg-ivory-soft border border-hairline text-ink group-hover:bg-lavender-tint/65 group-hover:border-accent/30 group-hover:text-accent-deep transition-colors">
                          {getPlatformIcon(profile.platform)}
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-accent-deep group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>

                      <h3 className="mt-5 font-serif text-xl font-medium text-ink">
                        {profile.platform}
                      </h3>
                      <p className="mt-0.5 text-xs font-mono text-accent">{profile.handle}</p>
                      <p className="mt-3 text-xs sm:text-[13px] text-muted leading-relaxed">
                        {profile.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-hairline/80 flex items-center justify-between text-xs font-medium text-ink group-hover:text-accent-deep transition-colors">
                      <span>Visit Public Profile</span>
                      <span className="text-[11px] text-muted-light group-hover:text-accent transition-colors">
                        Opens in new tab
                      </span>
                    </div>
                  </div>
                </motion.a>
              ) : null}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
