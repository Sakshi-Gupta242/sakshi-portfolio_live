import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Eye } from 'lucide-react';
import { CertificatePreviewModal } from '../components/CertificatePreviewModal';
import { Reveal } from '../components/Reveal';
import { SectionHeading } from '../components/SectionHeading';
import { ACHIEVEMENTS } from '../data/portfolioData';
import type { CertificateModalAsset } from '../types';

export function AchievementsSection() {
  const [selectedAsset, setSelectedAsset] = useState<CertificateModalAsset | null>(null);

  return (
    <section id="achievements" className="py-20 sm:py-28 border-t border-hairline/80">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            index="05"
            eyebrow="Achievements & Leadership"
            title="Hackathons, national competitions, and campus leadership."
            subtitle="Milestones across engineering competitions, open-source contributions, NCC service, and institutional coordination."
          />
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ACHIEVEMENTS.map((item, idx) => {
            const hasCert = Boolean(item.certificateFilePath && item.certificateFileType);
            const openCert = () => {
              if (!item.certificateFilePath || !item.certificateFileType) return;
              setSelectedAsset({
                title: item.certificateTitle || item.title,
                issuer: item.certificateIssuer || item.category,
                date: item.year,
                subtitle: item.detail,
                filePath: item.certificateFilePath,
                fileType: item.certificateFileType,
                downloadFilename:
                  item.certificateDownloadFilename || 'Sakshi_Gupta_Achievement.jpg',
              });
            };

            return (
              <Reveal key={item.title} delay={idx * 0.04}>
                <motion.article
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  onClick={hasCert ? openCert : undefined}
                  onKeyDown={
                    hasCert
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openCert();
                          }
                        }
                      : undefined
                  }
                  role={hasCert ? 'button' : undefined}
                  tabIndex={hasCert ? 0 : undefined}
                  aria-label={hasCert ? `View certificate for ${item.title}` : undefined}
                  className={`h-full bg-surface border border-hairline rounded-2xl p-6 shadow-card transition-all duration-200 flex flex-col justify-between ${
                    hasCert
                      ? 'cursor-pointer hover:shadow-editorial hover:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent'
                      : 'hover:border-accent/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="text-[10.5px] uppercase tracking-[0.14em] text-accent font-semibold">
                        {item.category}
                      </span>
                      <Award className="w-4 h-4 text-muted-light" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-lg font-medium text-ink leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-xs sm:text-[13px] text-muted leading-relaxed">
                      {item.detail}
                    </p>
                  </div>

                  {(item.year || hasCert) && (
                    <div className="mt-5 pt-3 border-t border-hairline/80 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-muted-light">
                        {item.year || ''}
                      </span>
                      {hasCert && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-deep">
                          <Eye className="w-3.5 h-3.5" />
                          View Certificate
                        </span>
                      )}
                    </div>
                  )}
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>

      <CertificatePreviewModal
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
      />
    </section>
  );
}
