import { PERSONAL_INFO } from '../data/portfolioData';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-ivory-soft/50">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <p className="font-serif text-xl font-medium text-ink">{PERSONAL_INFO.fullName}</p>
          <p className="mt-1 text-sm text-muted">Software Developer | AI/ML Enthusiast</p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-muted">
          <a
            href={PERSONAL_INFO.socialLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            GitHub
          </a>
          <a
            href={PERSONAL_INFO.socialLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            LinkedIn
          </a>
          <a
            href={PERSONAL_INFO.socialLinks.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            LeetCode
          </a>
          <a
            href={PERSONAL_INFO.socialLinks.codeforces}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            Codeforces
          </a>
          <Link to="/admin/login" className="text-muted-light hover:text-ink transition-colors">
            Admin
          </Link>
        </div>

        <p className="text-xs text-muted-light">
          &copy; 2026 Sakshi Gupta. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
