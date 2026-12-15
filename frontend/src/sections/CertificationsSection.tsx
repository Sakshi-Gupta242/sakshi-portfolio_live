import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronDown, ChevronUp, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import { CertificatePreviewModal } from '../components/CertificatePreviewModal';
import { Reveal } from '../components/Reveal';
import { CERTIFICATIONS } from '../data/portfolioData';
import type { CertificateModalAsset, CertificationCategory, CertificationItem } from '../types';

type FilterCategory = 'All' | CertificationCategory;

export function CertificationsSection() {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [showAll, setShowAll] = useState(false);
  const [activeAsset, setActiveAsset] = useState<CertificateModalAsset | null>(null);

  const featuredCertificates = useMemo(
    () => CERTIFICATIONS.filter((c) => c.featured),
    []
  );
  const additionalCertificates = useMemo(
    () => CERTIFICATIONS.filter((c) => !c.featured),
    []
  );

  const visibleFeatured = useMemo(() => {
    if (selectedCategory === 'All') return featuredCertificates;
    return featuredCertificates.filter((c) => c.category === selectedCategory);
  }, [featuredCertificates, selectedCategory]);

  const openCertificate = (cert: CertificationItem) => {
    if (!cert.filePath) return;
    setActiveAsset({
      title: cert.name,
      issuer: cert.issuer,
      date: cert.date,
      subtitle: `${cert.domain} · ${cert.credentialType}`,
      filePath: cert.filePath,
      fileType: cert.fileType,
      downloadFilename: cert.downloadFilename,
      verificationUrl: cert.verificationUrl,
    });
  };

  const renderCard = (cert: CertificationItem, idx: number) => (
    <Reveal key={cert.id} delay={idx * 0.04}>
      <motion.article
        whileHover={{ y: -4 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={() => openCertificate(cert)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCertificate(cert);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`View certificate: ${cert.name} from ${cert.issuer}`}
        className="group h-full cursor-pointer bg-surface border border-hairline rounded-2xl p-6 shadow-card hover:shadow-editorial hover:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent transition-all duration-200 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-ivory-soft border border-hairline text-[10px] uppercase tracking-[0.12em] text-muted font-medium">
                {cert.category}
              </span>
              <p className="mt-2.5 text-[11px] uppercase tracking-[0.14em] text-accent font-semibold">
                {cert.issuer}
              </p>
              <h3 className="mt-1.5 font-serif text-lg font-medium text-ink leading-snug group-hover:text-accent-deep transition-colors">
                {cert.name}
              </h3>
            </div>
            <BadgeCheck className="w-5 h-5 text-accent shrink-0 mt-1" aria-hidden="true" />
          </div>

          <p className="mt-3 text-xs text-muted leading-relaxed">{cert.domain}</p>
        </div>

        <div className="mt-5 pt-3 border-t border-hairline/80 flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] text-muted-light">{cert.date}</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-accent-deep group-hover:translate-x-0.5 transition-transform">
            {cert.fileType === 'pdf' ? (
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>View Certificate</span>
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </motion.article>
    </Reveal>
  );

  return (
    <section id="certifications" className="py-20 sm:py-28 border-t border-hairline/80 bg-ivory-soft/35">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-[11px] uppercase tracking-editorial text-accent font-medium mb-3">
                06 &mdash; Certifications
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-medium tracking-tight text-ink leading-[1.15]">
                Verified credentials in AI, data science, cloud, and cybersecurity.
              </h2>
              <p className="mt-4 text-base sm:text-[17px] text-muted leading-relaxed">
                Curated highlights from verified certificates. Click any card to inspect, zoom, or download the original credential.
              </p>
            </div>
          </Reveal>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(['All', 'AI & Data Science', 'Cloud & Cybersecurity'] as FilterCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-ink text-ivory border-ink'
                    : 'bg-surface border-hairline text-muted hover:text-ink'
                }`}
              >
                {cat === 'All' ? `Featured (${featuredCertificates.length})` : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Curated Featured Gallery */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleFeatured.map((cert, idx) => renderCard(cert, idx))}
        </div>

        {/* Expandable Additional Certificates */}
        {additionalCertificates.length > 0 && (
          <div className="mt-10 pt-8 border-t border-hairline/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">
                  Additional Verified Course &amp; Participation Certificates
                </p>
                <p className="text-xs text-muted mt-0.5">
                  {additionalCertificates.length} supplementary fundamentals &amp; workshop credentials kept separate to keep the main gallery focused.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                aria-expanded={showAll}
                className="inline-flex items-center gap-2 self-start px-5 py-2.5 rounded-full border border-hairline bg-surface text-xs font-medium text-ink hover:border-ink transition-colors"
              >
                <span>
                  {showAll
                    ? 'Hide Additional Certificates'
                    : `View All Certificates (${additionalCertificates.length} More)`}
                </span>
                {showAll ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            <AnimatePresence>
              {showAll && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="pt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {additionalCertificates.map((cert, idx) => renderCard(cert, idx))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <CertificatePreviewModal
        asset={activeAsset}
        onClose={() => setActiveAsset(null)}
      />
    </section>
  );
}
