import type { ProjectItem } from '../types';

interface ProjectVisualProps {
  type: ProjectItem['visualType'];
}

export function ProjectVisual({ type }: ProjectVisualProps) {
  if (type === 'aaharsetu') {
    return (
      <div className="relative h-full w-full bg-ivory-soft/80 border border-hairline rounded-xl p-6 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-muted">
          <span>Civic AI / NLP Architecture</span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface border border-hairline text-accent">
            Bilingual Flow
          </span>
        </div>

        <svg
          viewBox="0 0 420 190"
          className="w-full h-44 my-4"
          role="img"
          aria-label="AaharSetu architecture diagram showing React frontend, FastAPI NLP pipeline, and printable summary output"
        >
          <defs>
            <marker id="arrow-aahar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#5C6488" />
            </marker>
          </defs>
          <rect x="14" y="42" width="108" height="96" rx="10" fill="#FFFFFF" stroke="#E6E1D6" strokeWidth="1.5" />
          <text x="68" y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill="#171717">React + TS</text>
          <text x="68" y="96" textAnchor="middle" fontSize="9.5" fill="#5C5A55">Complaint Intake</text>
          <text x="68" y="112" textAnchor="middle" fontSize="9.5" fill="#5C6488">EN / HI Support</text>

          <line x1="126" y1="90" x2="156" y2="90" stroke="#5C6488" strokeWidth="1.5" markerEnd="url(#arrow-aahar)" />

          <rect x="160" y="28" width="116" height="124" rx="10" fill="#EAE7F2" stroke="#5C6488" strokeWidth="1.2" />
          <text x="218" y="62" textAnchor="middle" fontSize="11" fontWeight="600" fill="#171717">FastAPI Core</text>
          <text x="218" y="84" textAnchor="middle" fontSize="9.5" fill="#2D2C29">AI / NLP Triage</text>
          <text x="218" y="102" textAnchor="middle" fontSize="9.5" fill="#2D2C29">Source Guidance</text>
          <text x="218" y="120" textAnchor="middle" fontSize="9.5" fill="#2D2C29">Hygiene Scoring</text>

          <line x1="280" y1="90" x2="310" y2="90" stroke="#5C6488" strokeWidth="1.5" markerEnd="url(#arrow-aahar)" />

          <rect x="314" y="42" width="94" height="96" rx="10" fill="#FFFFFF" stroke="#E6E1D6" strokeWidth="1.5" />
          <text x="361" y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill="#171717">Outputs</text>
          <text x="361" y="96" textAnchor="middle" fontSize="9.5" fill="#5C5A55">Action Plan</text>
          <text x="361" y="112" textAnchor="middle" fontSize="9.5" fill="#5C5A55">Print Summary</text>
        </svg>

        <div className="flex items-center justify-between text-xs text-muted border-t border-hairline/80 pt-3">
          <span>Mobile-first prototype</span>
          <span className="font-medium text-ink">Synthetic Analytics &amp; Triage</span>
        </div>
      </div>
    );
  }

  if (type === 'jeevrakshak') {
    return (
      <div className="relative h-full w-full bg-ivory-soft/80 border border-hairline rounded-xl p-6 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-muted">
          <span>Emergency Triage Pipeline</span>
          <span className="px-2.5 py-0.5 rounded-full bg-surface border border-hairline text-accent">
            Groq + OSM
          </span>
        </div>

        <svg
          viewBox="0 0 420 190"
          className="w-full h-44 my-4"
          role="img"
          aria-label="JeevRakshak AI pipeline showing image intake, Groq AI triage, OpenStreetMap rescue lookup, and SQLite plus PDF reporting"
        >
          <defs>
            <marker id="arrow-jeev" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#5C6488" />
            </marker>
          </defs>
          <rect x="14" y="34" width="102" height="54" rx="8" fill="#FFFFFF" stroke="#E6E1D6" strokeWidth="1.5" />
          <text x="65" y="57" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#171717">Image Intake</text>
          <text x="65" y="74" textAnchor="middle" fontSize="9" fill="#5C5A55">Streamlit UI</text>

          <rect x="14" y="104" width="102" height="54" rx="8" fill="#FFFFFF" stroke="#E6E1D6" strokeWidth="1.5" />
          <text x="65" y="127" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#171717">Location</text>
          <text x="65" y="144" textAnchor="middle" fontSize="9" fill="#5C5A55">OpenStreetMap</text>

          <line x1="120" y1="61" x2="158" y2="85" stroke="#5C6488" strokeWidth="1.5" markerEnd="url(#arrow-jeev)" />
          <line x1="120" y1="131" x2="158" y2="107" stroke="#5C6488" strokeWidth="1.5" markerEnd="url(#arrow-jeev)" />

          <rect x="162" y="42" width="112" height="106" rx="10" fill="#EAE7F2" stroke="#5C6488" strokeWidth="1.2" />
          <text x="218" y="78" textAnchor="middle" fontSize="11" fontWeight="600" fill="#171717">Groq AI Engine</text>
          <text x="218" y="98" textAnchor="middle" fontSize="9.5" fill="#2D2C29">Severity Triage</text>
          <text x="218" y="116" textAnchor="middle" fontSize="9.5" fill="#2D2C29">First-Aid Guidance</text>

          <line x1="278" y1="95" x2="310" y2="95" stroke="#5C6488" strokeWidth="1.5" markerEnd="url(#arrow-jeev)" />

          <rect x="314" y="42" width="94" height="106" rx="10" fill="#FFFFFF" stroke="#E6E1D6" strokeWidth="1.5" />
          <text x="361" y="76" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#171717">Case Record</text>
          <text x="361" y="97" textAnchor="middle" fontSize="9.5" fill="#5C5A55">SQLite Tracking</text>
          <text x="361" y="116" textAnchor="middle" fontSize="9.5" fill="#5C6488">Auto PDF Report</text>
        </svg>

        <div className="flex items-center justify-between text-xs text-muted border-t border-hairline/80 pt-3">
          <span>Rapid veterinary handoff</span>
          <span className="font-medium text-ink">Open-Source Repository</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-ivory-soft/80 border border-hairline rounded-xl p-6 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-muted">
        <span>Computer Vision Corridor</span>
        <span className="px-2.5 py-0.5 rounded-full bg-surface border border-hairline text-accent">
          25+ FPS
        </span>
      </div>

      <svg
        viewBox="0 0 420 190"
        className="w-full h-44 my-4"
        role="img"
        aria-label="Railway Track Obstacle Detection ROI polygon and YOLOv8 bounding box visualization"
      >
        <rect x="20" y="18" width="380" height="154" rx="10" fill="#FFFFFF" stroke="#E6E1D6" strokeWidth="1.5" />
        {/* Corridor ROI Trapezoid */}
        <polygon
          points="155,34 265,34 340,162 80,162"
          fill="#EAE7F2"
          fillOpacity="0.65"
          stroke="#5C6488"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {/* Rail lines */}
        <line x1="175" y1="36" x2="122" y2="160" stroke="#171717" strokeWidth="2" strokeOpacity="0.7" />
        <line x1="245" y1="36" x2="298" y2="160" stroke="#171717" strokeWidth="2" strokeOpacity="0.7" />
        {/* Obstacle detection box inside ROI */}
        <rect x="184" y="88" width="54" height="38" rx="4" fill="#5C6488" fillOpacity="0.18" stroke="#171717" strokeWidth="1.8" />
        <text x="211" y="80" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#171717">
          OBSTACLE · ROI ACTIVE
        </text>
        {/* Off-track ignored marker */}
        <rect x="44" y="68" width="38" height="28" rx="3" fill="none" stroke="#8A867E" strokeWidth="1.2" strokeDasharray="3 3" />
        <text x="63" y="110" textAnchor="middle" fontSize="8" fill="#8A867E">
          Filtered
        </text>
        <text x="348" y="44" textAnchor="end" fontSize="9" fontWeight="500" fill="#5C6488">
          YOLOv8 + OpenCV
        </text>
      </svg>

      <div className="flex items-center justify-between text-xs text-muted border-t border-hairline/80 pt-3">
        <span>Region of Interest filtering</span>
        <span className="font-medium text-ink">Reduced False Detections</span>
      </div>
    </div>
  );
}
