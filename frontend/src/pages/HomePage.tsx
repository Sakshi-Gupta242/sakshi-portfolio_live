import { useMemo, useState } from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { PortfolioAssistant } from '../components/PortfolioAssistant';
import { ResumeRequestModal } from '../components/ResumeRequestModal';
import { useScrollSpy } from '../hooks/useScrollSpy';
import { AboutSection } from '../sections/AboutSection';
import { AchievementsSection } from '../sections/AchievementsSection';
import { CertificationsSection } from '../sections/CertificationsSection';
import { CodingProfilesSection } from '../sections/CodingProfilesSection';
import { ContactSection } from '../sections/ContactSection';
import { DeveloperJourneySection } from '../sections/DeveloperJourneySection';
import { ExperienceSection } from '../sections/ExperienceSection';
import { HeroSection } from '../sections/HeroSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { RecruiterCornerSection } from '../sections/RecruiterCornerSection';
import { SkillsSection } from '../sections/SkillsSection';

export function HomePage() {
  const [resumeModalOpen, setResumeModalOpen] = useState(false);

  const sectionIds = useMemo(
    () => [
      'home',
      'about',
      'skills',
      'experience',
      'journey',
      'projects',
      'achievements',
      'certifications',
      'profiles',
      'contact',
    ],
    []
  );

  const activeSection = useScrollSpy(sectionIds, 150);

  return (
    <div className="min-h-screen bg-ivory text-ink flex flex-col">
      <Navbar
        activeSection={activeSection}
        onRequestResume={() => setResumeModalOpen(true)}
      />

      <main className="flex-1">
        <HeroSection onRequestResume={() => setResumeModalOpen(true)} />
        <RecruiterCornerSection onRequestResume={() => setResumeModalOpen(true)} />
        <AboutSection />
        <SkillsSection />
        <ExperienceSection />
        <DeveloperJourneySection />
        <ProjectsSection />
        <AchievementsSection />
        <CertificationsSection />
        <CodingProfilesSection />
        <ContactSection onRequestResume={() => setResumeModalOpen(true)} />
      </main>

      <Footer />

      <PortfolioAssistant onRequestResume={() => setResumeModalOpen(true)} />

      <ResumeRequestModal
        open={resumeModalOpen}
        onClose={() => setResumeModalOpen(false)}
      />
    </div>
  );
}
