import type { CertificationItem, ProjectItem } from '../types';

export const PERSONAL_INFO = {
  fullName: 'Sakshi Gupta',
  headline: 'Software Developer | AI/ML Enthusiast | Problem Solver',
  heroRoles: [
    'Software Developer',
    'AI / ML & Generative AI Builder',
    'Data Science Undergraduate',
  ],
  heroIntro: 'Building thoughtful digital experiences and intelligent solutions through technology.',
  location: 'Greater Noida, Uttar Pradesh, India',
  email: 'sakshigupta8486@gmail.com',
  education: {
    degree: 'B.Tech – Computer Science and Engineering (Data Science)',
    shortDegree: 'B.Tech CSE (Data Science)',
    college: 'G.L. Bajaj Institute of Technology and Management',
    cgpa: '8.18',
    period: '2024–2028',
    graduationYear: '2028',
  },
  technicalInterests: [
    'Software Development',
    'Artificial Intelligence',
    'Generative AI',
    'Machine Learning',
    'Data Structures and Algorithms',
    'Full-Stack Development',
  ],
  socialLinks: {
    github: 'https://github.com/Sakshi-Gupta242',
    linkedin: 'https://www.linkedin.com/in/sakshi-gupta-042390346/',
    leetcode: 'https://leetcode.com/u/Saksh_codes/',
    codeforces: 'https://codeforces.com/profile/saksh_cpdev',
    codechef: 'https://www.codechef.com/users/sakshigupta242',
  },
};

export interface SkillGroup {
  category: string;
  subtitle: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Programming Languages',
    subtitle: 'Core fluency across systems, algorithmic problem solving, and data querying.',
    items: ['C++', 'Python', 'JavaScript', 'SQL'],
  },
  {
    category: 'Frontend Development',
    subtitle: 'Responsive, accessible, component-driven interfaces with modern tooling.',
    items: ['React.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Vite'],
  },
  {
    category: 'Backend Development',
    subtitle: 'Structured REST services, validation, and server-side application architecture.',
    items: ['FastAPI', 'Node.js', 'REST APIs'],
  },
  {
    category: 'AI/ML',
    subtitle: 'Applied Generative AI pipelines, computer vision, and retrieval-grounded reasoning.',
    items: [
      'Generative AI',
      'NLP',
      'RAG',
      'Prompt Engineering',
      'Data Analytics',
      'YOLOv8',
      'OpenCV',
    ],
  },
  {
    category: 'Databases',
    subtitle: 'Relational schema design, migrations, and structured data persistence.',
    items: ['PostgreSQL', 'SQLite'],
  },
  {
    category: 'Tools and Technologies',
    subtitle: 'Version control, collaborative workflows, and low-latency LLM inference.',
    items: ['Git', 'GitHub', 'Groq API'],
  },
];

export const CORE_COURSEWORK: string[] = [
  'Data Structures and Algorithms',
  'Object-Oriented Programming',
  'Operating Systems',
  'DBMS',
  'Cybersecurity',
];

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  type: string;
  domains?: string[];
  responsibilities?: string[];
  points: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 's3k-myaiguru',
    organization: 'S3K Technologies LLC (USA) & MYAIGURU Technologies India Pvt. Ltd.',
    role: 'AI Analyst Intern',
    period: 'October 2026 – March 2027',
    type: 'AI Internship',
    domains: ['AI Education', 'AI Services', 'AI Platforms', 'Robotics'],
    responsibilities: [
      'Market Research',
      'Platform Design & Development',
      'Platform QA & Testing',
      'Platform Deployment',
      'Training Content Generation',
      'Sales & Marketing Content Generation',
    ],
    points: [
      'Engaged across AI Education, AI Services, AI Platforms, and Robotics business units.',
      'Contributing to market research, platform design & development, QA & testing, and platform deployment.',
      'Supporting training content generation along with sales and marketing content workflows.',
    ],
  },
  {
    id: 'ibm-genai',
    organization: 'IBM',
    role: 'Generative AI Virtual Intern',
    period: '2026',
    type: 'Virtual Internship',
    points: [
      'Completed structured training in Generative AI foundations and modern model workflows.',
      'Practiced disciplined Prompt Engineering patterns for reliable, grounded outputs.',
      'Explored practical AI application design with NASSCOM EDA certification.',
    ],
  },
  {
    id: 'gs-ms-mentorship',
    organization: 'Goldman Sachs & Morgan Stanley',
    role: 'Mentorship Programs',
    period: '2026',
    type: 'Industry Mentorship',
    points: [
      'Engaged in engineering mentorship covering software design and production thinking.',
      'Strengthened Data Structures and Algorithms problem-solving under industry guidance.',
      'Prepared for technical interviews and structured engineering career development.',
    ],
  },
  {
    id: 'katalyst-india',
    organization: 'Katalyst India',
    role: 'Mentee',
    period: '2024–Present',
    type: 'National Mentorship Program',
    points: [
      'Selected for a multi-year national mentorship cohort supporting women in engineering.',
      'Focused on continuous technical development, leadership, and executive communication.',
      'Built long-term career readiness through workshops, reviews, and peer collaboration.',
    ],
  },
];

export interface JourneyMilestone {
  id: string;
  stage: string;
  title: string;
  period: string;
  summary: string;
  tags: string[];
}

export const DEVELOPER_JOURNEY: JourneyMilestone[] = [
  {
    id: 'foundation',
    stage: '01',
    title: 'Programming & C++ / DSA Foundations',
    period: '2024',
    summary:
      'Started B.Tech in CSE (Data Science) at G.L. Bajaj Institute of Technology and Management, building core problem-solving fluency in C++, Python, and Data Structures & Algorithms across LeetCode, Codeforces, and CodeChef.',
    tags: ['C++', 'Python', 'DSA', 'Competitive Programming'],
  },
  {
    id: 'web',
    stage: '02',
    title: 'Full-Stack Web Engineering',
    period: '2024–2025',
    summary:
      'Expanded into React, TypeScript, Tailwind CSS, FastAPI, Node.js, and relational databases (PostgreSQL & SQLite) to ship complete, user-facing web applications rather than isolated scripts.',
    tags: ['React.js', 'TypeScript', 'FastAPI', 'PostgreSQL'],
  },
  {
    id: 'ai-cv',
    stage: '03',
    title: 'AI/ML, Computer Vision & Hackathons',
    period: '2025–2026',
    summary:
      "Applied YOLOv8, OpenCV, NLP, and RAG workflows in real prototypes—including Railway Track Obstacle Detection, AaharSetu, and JeevRakshak AI—while competing in SIH Internal, SheBuilds, NEC'25 IIT Bombay, and GenerationTech 2025.",
    tags: ['YOLOv8', 'OpenCV', 'NLP', 'RAG', 'Hackathons'],
  },
  {
    id: 'genai-ibm',
    stage: '04',
    title: 'Generative AI & IBM Virtual Internship',
    period: '2026',
    summary:
      'Completed IBM Generative AI Virtual Internship training focused on Prompt Engineering, practical GenAI workflows, and NASSCOM EDA certification, alongside Goldman Sachs & Morgan Stanley mentorship programs.',
    tags: ['Generative AI', 'Prompt Engineering', 'IBM', 'Mentorship'],
  },
  {
    id: 's3k',
    stage: '05',
    title: 'AI Analyst Intern — S3K Technologies & MYAIGURU',
    period: 'Oct 2026 – Mar 2027',
    summary:
      'Joined S3K Technologies LLC (USA) & MYAIGURU Technologies India Pvt. Ltd. across AI Education, AI Services, AI Platforms, and Robotics, spanning market research, platform design, QA, deployment, and content generation.',
    tags: ['AI Platforms', 'Platform QA', 'Deployment', 'Market Research'],
  },
  {
    id: 'goals',
    stage: '06',
    title: 'Current Engineering & Career Goals',
    period: '2026–2028',
    summary:
      'Focused on software engineering and applied AI/ML internships, building reliable full-stack AI systems with strong security, clean architecture, and measurable real-world utility.',
    tags: ['Software Engineering', 'Applied AI/ML', 'System Design'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'aaharsetu',
    number: '01',
    shortTitle: 'AaharSetu',
    title: 'AaharSetu – Inclusive Food Safety & Community Assistance Platform',
    tagline: 'Bilingual AI/NLP civic prototype for food-safety triage and vendor hygiene improvement.',
    technologies: ['React', 'TypeScript', 'FastAPI', 'Tailwind CSS', 'AI/NLP'],
    description:
      'An independent student prototype built for food-safety complaint classification, source-grounded guidance, vendor hygiene assessment, and structured improvement planning.',
    problemStatement:
      'Reporting food-safety issues and accessing practical vendor hygiene guidance is often fragmented, monolingual, and difficult for everyday citizens and small food vendors to navigate.',
    solution:
      'Built an inclusive, mobile-first civic prototype combining bilingual AI/NLP complaint triage with source-grounded hygiene recommendations, vendor improvement planning, and printable summaries.',
    architectureSummary:
      'A mobile-first React and TypeScript interface communicating with a Python/FastAPI REST backend that orchestrates bilingual NLP classification, source-grounded guidance, synthetic analytics, and printable incident summaries.',
    myContribution:
      'Designed and implemented the end-to-end prototype: mobile-first React + TypeScript UI, FastAPI backend endpoints, AI/NLP classification workflows, bilingual support, synthetic analytics views, and printable summary formatting.',
    challengesFaced:
      'Structuring bilingual NLP outputs and hygiene checklists so guidance stays consistent, source-grounded, and printable cleanly on mobile viewports.',
    features: [
      'AI/NLP complaint classification workflows',
      'Bilingual accessibility and guidance support',
      'Printable structured incident summaries',
      'Synthetic analytics dashboard for hygiene trends',
      'Mobile-first React + TypeScript frontend',
      'Python / FastAPI REST backend',
    ],
    highlights: [
      'Designed to make food-safety reporting approachable for both citizens and small vendors.',
      'Combines vendor hygiene assessment with actionable improvement planning.',
    ],
    liveDemoUrl: 'https://sakshi-gupta242.github.io/AaharSetu/',
    visualType: 'aaharsetu',
  },
  {
    id: 'jeevrakshak-ai',
    number: '02',
    shortTitle: 'JeevRakshak AI',
    title: 'JeevRakshak AI – AI-Powered Animal Emergency Triage & Rescue Assistant',
    tagline: 'Low-latency multimodal triage, OpenStreetMap rescue discovery, and automated PDF reporting.',
    technologies: ['Python', 'Streamlit', 'Groq API', 'OpenStreetMap', 'SQLite'],
    description:
      'A Generative AI assistant designed for animal emergency triage and immediate first-response guidance, combining visual assessment with local rescue discovery and structured case tracking.',
    problemStatement:
      'When an injured or distressed animal is encountered, bystanders rarely have immediate guidance on severity triage, safe first-response steps, or nearby rescue services, and responders lack structured intake notes.',
    solution:
      'Created a rapid-response Streamlit application powered by Groq API for image-assisted triage, integrated OpenStreetMap lookup for nearby rescue centers, SQLite case persistence, and automated PDF handoff reports.',
    architectureSummary:
      'Built on Python and Streamlit with Groq API inference for rapid triage analysis, OpenStreetMap integration to locate nearby veterinary and rescue responders, SQLite persistence for case tracking, and automated PDF incident report generation.',
    myContribution:
      'Architected and built the complete application: Streamlit interface, Groq API image and triage prompting pipeline, OpenStreetMap rescue discovery integration, SQLite case tracking schema, and automated PDF report generator.',
    challengesFaced:
      'Keeping triage latency low via Groq API while keeping first-response guidance clearly structured and generating clean portable PDFs directly from active case records.',
    features: [
      'Multimodal image analysis for rapid emergency assessment',
      'Structured first-response emergency guidance',
      'OpenStreetMap-powered nearby rescue discovery',
      'Persistent SQLite case tracking workflow',
      'Automated PDF incident reports for handoff',
    ],
    highlights: [
      'Prioritizes speed and clarity during time-sensitive animal rescue situations.',
      'Produces portable PDF case summaries ready for veterinary teams.',
    ],
    githubUrl: 'https://github.com/Sakshi-Gupta242/JeevRakshak-AI',
    visualType: 'jeevrakshak',
  },
  {
    id: 'railway-obstacle',
    number: '03',
    shortTitle: 'Railway Track Obstacle Detection',
    title: 'Railway Track Obstacle Detection System',
    tagline: 'Real-time YOLOv8 & OpenCV vision pipeline with ROI filtering sustaining 25+ FPS.',
    technologies: ['Python', 'YOLOv8', 'OpenCV'],
    description:
      'A real-time railway track obstacle detection system engineered with YOLOv8 and OpenCV to identify hazards along active track corridors while filtering peripheral noise.',
    problemStatement:
      'Generic object detectors running on full railway camera frames trigger excessive false alerts from off-track surroundings (trees, vehicles, platforms) and risk dropping below real-time frame rates.',
    solution:
      'Implemented a corridor-specific Region of Interest (ROI) polygon mask using OpenCV paired with YOLOv8 inference so detections focus strictly on the track path while sustaining 25+ FPS.',
    architectureSummary:
      'Streams video frames through an OpenCV preprocessing stage and a Region of Interest (ROI) corridor mask before YOLOv8 inference, suppressing off-track false positives while sustaining 25+ FPS throughput.',
    myContribution:
      'Developed the Python computer vision pipeline, designed the OpenCV ROI corridor filtering logic, integrated YOLOv8 detection, and tuned frame processing to achieve 25+ FPS.',
    challengesFaced:
      'Balancing detection sensitivity along track corridors against peripheral background noise while keeping per-frame inference overhead low enough for 25+ FPS execution.',
    features: [
      'Real-time object and obstacle detection via YOLOv8',
      'Corridor-specific Region of Interest (ROI) filtering',
      'Reduced off-track false detections in cluttered scenes',
      'Sustained 25+ FPS real-time processing performance',
    ],
    highlights: [
      'Demonstrates practical computer vision optimization balancing accuracy and frame rate.',
      'Targets safety-critical automated corridor monitoring scenarios.',
    ],
    githubUrl: 'https://github.com/Sakshi-Gupta242/railway-track-obstacle-detection',
    visualType: 'railway',
  },
];

export interface AchievementItem {
  title: string;
  category: string;
  year?: string;
  detail: string;
  certificateFilePath?: string;
  certificateFileType?: 'pdf' | 'image';
  certificateTitle?: string;
  certificateIssuer?: string;
  certificateDownloadFilename?: string;
}

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    title: 'Winner – Smart India Hackathon Internal Hackathon',
    category: 'Hackathon',
    year: '2026',
    detail: 'Selected as winning team at the institutional Smart India Hackathon (SIH) internal round.',
  },
  {
    title: "Rank 37 (Basic Track) – National Entrepreneurship Challenge (NEC'25), IIT Bombay",
    category: 'National Competition',
    year: '2025',
    detail: 'Secured Rank 37 in the NEC 2025 Basic Track among 100+ competing teams nationwide at E-Cell IIT Bombay.',
    certificateFilePath: '/certificates/iitb-nec-2025-rank37.jpg',
    certificateFileType: 'image',
    certificateTitle: "National Entrepreneurship Challenge (NEC'25) – Rank 37",
    certificateIssuer: 'E-Cell, IIT Bombay',
    certificateDownloadFilename: 'Sakshi_Gupta_IIT_Bombay_NEC_2025_Rank37.jpg',
  },
  {
    title: 'Participant – GenerationTech Design Challenge 2025, JPMorgan Chase',
    category: 'Design Challenge',
    year: 'May 2025',
    detail: 'Participated in the JPMorgan Chase GenerationTech Design Challenge 2025 (Tech for Social Good).',
    certificateFilePath: '/certificates/jpmorgan-generationtech-2025-participant.jpg',
    certificateFileType: 'image',
    certificateTitle: 'GenerationTech Design Challenge 2025 – Participation Certificate',
    certificateIssuer: 'JPMorgan Chase',
    certificateDownloadFilename: 'Sakshi_Gupta_JPMorgan_GenerationTech_2025.jpg',
  },
  {
    title: 'Winner – SheBuilds Hackathon',
    category: 'Hackathon',
    detail: 'Awarded first place for end-to-end product execution, architecture, and technical pitch.',
  },
  {
    title: 'Open Source Contributor – GirlScript Summer of Code',
    category: 'Open Source',
    year: '2026',
    detail: 'Selected as a contributor for GirlScript Summer of Code (GSSoC) 2026.',
    certificateFilePath: '/certificates/gssoc-2026-contributor.jpg',
    certificateFileType: 'image',
    certificateTitle: 'GirlScript Summer of Code 2026 – Contributor Selection',
    certificateIssuer: 'G.L. Bajaj Institute of Technology & Management / GSSoC 2026',
    certificateDownloadFilename: 'Sakshi_Gupta_GSSoC_2026_Contributor.jpg',
  },
  {
    title: 'NCC Cadet & CATC-129 Camp Participant',
    category: 'Leadership & Service',
    year: '2025–Present',
    detail: 'Active National Cadet Corps cadet; completed the CATC-129 training camp.',
  },
  {
    title: 'Public Speaking & Anchoring',
    category: 'Communication',
    detail: 'Anchored college orientations and pre-placement sessions for incoming cohorts and recruiters.',
  },
  {
    title: 'Student Training & Placement Coordinator',
    category: 'Campus Leadership',
    detail: 'Coordinated institutional placement drives, student readiness, and recruiter communications.',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  // Featured Main Gallery (7 Strongest Non-Redundant Certificates)
  {
    id: 'ibm-genai-internship',
    name: 'Virtual Internship via FSP – Generative AI (PBELGEN331IN)',
    issuer: 'IBM (IBMMooc / IBMCEP)',
    category: 'AI & Data Science',
    domain: 'Generative AI & Prompt Engineering',
    date: 'September 26, 2026',
    credentialType: 'Virtual Internship Completion',
    selectionReason: 'Validates hands-on Generative AI virtual internship training with IBM.',
    filePath: '/certificates/ibm-virtual-internship-genai-2026.jpg',
    fileType: 'image',
    downloadFilename: 'Sakshi_Gupta_IBM_Generative_AI_Internship_2026.jpg',
    featured: true,
  },
  {
    id: 'nasscom-eda',
    name: 'Exploratory Data Analysis (Assessment Certificate)',
    issuer: 'NASSCOM FutureSkills Prime (IT-ITeS SSC)',
    category: 'AI & Data Science',
    domain: 'Data Science & Analytics · Bronze Category',
    date: 'July 31, 2026',
    credentialType: 'Skill Assessment (FSP/2026/7/10348398)',
    selectionReason: 'Industry-aligned competency assessment directly supporting Data Science specialization.',
    filePath: '/certificates/nasscom-exploratory-data-analysis-2026.jpg',
    fileType: 'image',
    downloadFilename: 'Sakshi_Gupta_NASSCOM_Exploratory_Data_Analysis_2026.jpg',
    featured: true,
  },
  {
    id: 'tcs-ion-genai',
    name: 'Generative AI Essentials & AI and Cybersecurity Awareness',
    issuer: 'TCS iON & MPIT–CoE ("AI for All")',
    category: 'AI & Data Science',
    domain: 'Generative AI & AI Security',
    date: 'July 2026',
    credentialType: 'Certificate of Completion (8770-32842646-1016)',
    selectionReason: 'Bridges applied Generative AI concepts with cybersecurity awareness.',
    filePath: '/certificates/tcs-ion-genai-and-ai-cybersecurity-2026.jpg',
    fileType: 'image',
    downloadFilename: 'Sakshi_Gupta_TCS_iON_GenAI_and_Cybersecurity_2026.jpg',
    featured: true,
  },
  {
    id: 'aws-cloud-foundations',
    name: 'AWS Academy Graduate – Cloud Foundations (20 Hours)',
    issuer: 'AWS Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Cloud Computing & Infrastructure',
    date: 'August 4, 2026',
    credentialType: 'Training Badge (Credly: xSVSzO5h)',
    selectionReason: 'Core cloud architecture and deployment foundation for full-stack and AI systems.',
    filePath: '/certificates/aws-academy-cloud-foundations-2026.jpg',
    fileType: 'image',
    downloadFilename: 'Sakshi_Gupta_AWS_Academy_Cloud_Foundations_2026.jpg',
    featured: true,
    verificationUrl: 'https://www.credly.com/go/xSVSzO5h',
  },
  {
    id: 'palo-alto-instructor-secops',
    name: 'Security Operations Configuration (Authorized Academy Instructor)',
    issuer: 'Palo Alto Networks Cybersecurity Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Security Operations & Configuration',
    date: 'December 7, 2026',
    credentialType: 'Authorized Academy Instructor (TTDripE0w0)',
    selectionReason: 'Highest-tier Palo Alto credential demonstrating instructor-level SecOps mastery.',
    filePath: '/certificates/palo-alto-instructor-secops-configuration.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Palo_Alto_Instructor_SecOps_Configuration.pdf',
    featured: true,
    verificationUrl: 'https://paloaltonetworksacademy.net/mod/customcert/verify_certificate.php',
  },
  {
    id: 'palo-alto-cloud-automation',
    name: 'Cloud Security Automation',
    issuer: 'Palo Alto Networks Cybersecurity Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Cloud Security Engineering',
    date: 'August 17, 2026',
    credentialType: 'Student Certificate (GPfxJSetVv)',
    selectionReason: 'Adds specialized cloud security automation depth distinct from introductory tracks.',
    filePath: '/certificates/palo-alto-cloud-security-automation.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Palo_Alto_Cloud_Security_Automation.pdf',
    featured: true,
    verificationUrl: 'https://paloaltonetworksacademy.net/mod/customcert/verify_certificate.php',
  },
  {
    id: 'redhat-linux-rh104',
    name: 'Red Hat Training: Getting Started with Linux Fundamentals (RH104 - RHA) v9.1',
    issuer: 'Red Hat',
    category: 'Cloud & Cybersecurity',
    domain: 'Linux & Systems Administration · 16 Credit Hours',
    date: 'December 1, 2026',
    credentialType: 'Certificate of Attendance',
    selectionReason: 'Essential Linux systems and CLI foundation for backend and cloud deployment.',
    filePath: '/certificates/redhat-linux-fundamentals-rh104.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Red_Hat_Linux_Fundamentals_RH104.pdf',
    featured: true,
    verificationUrl: 'https://www.credly.com/badges/9a250353-b9e2-471d-ae9e-50e8906cfef7',
  },

  // Additional Genuine Certificates (Expandable "View All Certificates" Drawer)
  {
    id: 'palo-alto-cloud-fundamentals',
    name: 'Cloud Security Fundamentals',
    issuer: 'Palo Alto Networks Cybersecurity Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Cloud Security Principles',
    date: 'July 29, 2026',
    credentialType: 'Student Certificate (CRqkwtWb5H)',
    selectionReason: 'Foundational cloud security module complementing Cloud Security Automation.',
    filePath: '/certificates/palo-alto-cloud-security-fundamentals.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Palo_Alto_Cloud_Security_Fundamentals.pdf',
    featured: false,
  },
  {
    id: 'palo-alto-network-fundamentals',
    name: 'Network Security Fundamentals',
    issuer: 'Palo Alto Networks Cybersecurity Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Network Security',
    date: 'July 30, 2026',
    credentialType: 'Student Certificate (l12CUicGYA)',
    selectionReason: 'Core network security coursework supporting cybersecurity fundamentals.',
    filePath: '/certificates/palo-alto-network-security-fundamentals.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Palo_Alto_Network_Security_Fundamentals.pdf',
    featured: false,
  },
  {
    id: 'palo-alto-secops-fundamentals',
    name: 'Security Operations Fundamentals',
    issuer: 'Palo Alto Networks Cybersecurity Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Security Operations',
    date: 'August 19, 2026',
    credentialType: 'Student Certificate (kvwurNSX5r)',
    selectionReason: 'Foundational SecOps track preceding Security Operations Configuration.',
    filePath: '/certificates/palo-alto-security-operations-fundamentals.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Palo_Alto_Security_Operations_Fundamentals.pdf',
    featured: false,
  },
  {
    id: 'palo-alto-cyber-foundation',
    name: 'Cybersecurity Foundation',
    issuer: 'Palo Alto Networks Cybersecurity Academy',
    category: 'Cloud & Cybersecurity',
    domain: 'Cybersecurity Basics',
    date: 'July 29, 2026',
    credentialType: 'Student Certificate (5mX0rETYaV)',
    selectionReason: 'Introductory cybersecurity completion preceding advanced tracks.',
    filePath: '/certificates/palo-alto-cybersecurity-foundation.pdf',
    fileType: 'pdf',
    downloadFilename: 'Sakshi_Gupta_Palo_Alto_Cybersecurity_Foundation.pdf',
    featured: false,
  },
  {
    id: 'awaaz-design-thinking',
    name: 'Design Thinking on Problem Solving',
    issuer: 'Awaaz Leadership Labs & Unpollute',
    category: 'Professional Development',
    domain: 'Design Thinking & Problem Solving',
    date: 'February 10, 2026',
    credentialType: 'Certificate of Participation',
    selectionReason: 'Participation workshop supporting structured problem framing and leadership.',
    filePath: '/certificates/awaaz-design-thinking-problem-solving-2026.jpg',
    fileType: 'image',
    downloadFilename: 'Sakshi_Gupta_Design_Thinking_Participation_2026.jpg',
    featured: false,
  },
];

export interface CodingProfileItem {
  platform: string;
  handle: string;
  description: string;
  url: string;
}

export const CODING_PROFILES: CodingProfileItem[] = [
  {
    platform: 'GitHub',
    handle: '@Sakshi-Gupta242',
    description: 'Open-source contributions, AI/ML prototypes, and full-stack engineering repositories.',
    url: 'https://github.com/Sakshi-Gupta242',
  },
  {
    platform: 'LinkedIn',
    handle: 'Sakshi Gupta',
    description: 'Professional background, mentorship milestones, certifications, and updates.',
    url: 'https://www.linkedin.com/in/sakshi-gupta-042390346/',
  },
  {
    platform: 'LeetCode',
    handle: 'Saksh_codes',
    description: 'Consistent algorithmic problem solving across data structures, dynamic programming, and graphs.',
    url: 'https://leetcode.com/u/Saksh_codes/',
  },
  {
    platform: 'Codeforces',
    handle: 'saksh_cpdev',
    description: 'Competitive programming contests, timed problem solving, and C++ implementations.',
    url: 'https://codeforces.com/profile/saksh_cpdev',
  },
  {
    platform: 'CodeChef',
    handle: 'sakshigupta242',
    description: 'Competitive programming practice, algorithmic challenges, and timed problem solving.',
    url: 'https://www.codechef.com/users/sakshigupta242',
  },
];
