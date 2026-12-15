import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  CODING_PROFILES,
  EXPERIENCES,
  PERSONAL_INFO,
  PROJECTS,
  SKILL_GROUPS,
} from '../data/portfolioData';

interface PortfolioAssistantProps {
  onRequestResume: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  action?: { label: string; onClick: () => void };
}

const SUGGESTED_QUESTIONS = [
  'What projects has Sakshi built?',
  'What technologies does she know?',
  'Tell me about her internships.',
  'How can I access her resume or contact her?',
];

function buildGroundedAnswer(
  query: string,
  onRequestResume: () => void,
  scrollTo: (id: string) => void
): { text: string; action?: { label: string; onClick: () => void } } {
  const q = query.toLowerCase();

  if (q.includes('project') || q.includes('aahar') || q.includes('jeev') || q.includes('railway')) {
    const summary = PROJECTS.map(
      (p) => `${p.number}. ${p.shortTitle}: ${p.tagline} (${p.technologies.join(', ')})`
    ).join('\n');
    return {
      text: `Sakshi has built three featured projects:\n${summary}`,
      action: { label: 'Jump to Projects', onClick: () => scrollTo('projects') },
    };
  }

  if (q.includes('tech') || q.includes('skill') || q.includes('stack') || q.includes('language') || q.includes('know')) {
    const summary = SKILL_GROUPS.map((g) => `${g.category}: ${g.items.join(', ')}`).join('\n');
    return {
      text: `Here is Sakshi's technical stack:\n${summary}`,
      action: { label: 'View Skills Section', onClick: () => scrollTo('skills') },
    };
  }

  if (q.includes('intern') || q.includes('experience') || q.includes('s3k') || q.includes('ibm') || q.includes('myaiguru')) {
    const summary = EXPERIENCES.map(
      (e) => `• ${e.role} at ${e.organization} (${e.period})`
    ).join('\n');
    return {
      text: `Sakshi's internships & mentorship programs:\n${summary}`,
      action: { label: 'View Experience Timeline', onClick: () => scrollTo('experience') },
    };
  }

  if (q.includes('resume') || q.includes('cv')) {
    return {
      text: 'Sakshi keeps her resume in private storage and provides instant, time-limited access as soon as you submit your name, professional email, company, designation, and purpose.',
      action: { label: 'Open Resume Request Form', onClick: onRequestResume },
    };
  }

  if (q.includes('contact') || q.includes('email') || q.includes('reach') || q.includes('hire')) {
    return {
      text: `You can reach Sakshi at ${PERSONAL_INFO.email}, connect on LinkedIn/GitHub, or submit an inquiry directly through the Contact form.`,
      action: { label: 'Go to Contact Form', onClick: () => scrollTo('contact') },
    };
  }

  if (q.includes('achieve') || q.includes('certif') || q.includes('hackathon') || q.includes('award')) {
    const topAch = ACHIEVEMENTS.slice(0, 4).map((a) => `• ${a.title}`).join('\n');
    const topCert = CERTIFICATIONS.slice(0, 4).map((c) => `• ${c.name}`).join('\n');
    return {
      text: `Key highlights:\n${topAch}\n\nSelected certifications:\n${topCert}`,
      action: { label: 'Explore Achievements', onClick: () => scrollTo('achievements') },
    };
  }

  if (q.includes('coding') || q.includes('leetcode') || q.includes('codeforces') || q.includes('codechef') || q.includes('github')) {
    const links = CODING_PROFILES.map((p) => `• ${p.platform}: ${p.handle}`).join('\n');
    return {
      text: `Sakshi's verified public profiles:\n${links}`,
      action: { label: 'View Coding Profiles', onClick: () => scrollTo('profiles') },
    };
  }

  if (q.includes('education') || q.includes('college') || q.includes('cgpa') || q.includes('about')) {
    return {
      text: `${PERSONAL_INFO.fullName} is pursuing ${PERSONAL_INFO.education.degree} at ${PERSONAL_INFO.education.college} (${PERSONAL_INFO.education.period}, CGPA: ${PERSONAL_INFO.education.cgpa}) in ${PERSONAL_INFO.location}.`,
      action: { label: 'Read About Section', onClick: () => scrollTo('about') },
    };
  }

  return {
    text: `I answer questions strictly from Sakshi Gupta's verified portfolio data—ask me about her projects (AaharSetu, JeevRakshak AI, Railway Obstacle Detection), skills, S3K/IBM internships, education, coding profiles, or how to access her resume.`,
  };
}

export function PortfolioAssistant({ onRequestResume }: PortfolioAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hello! I'm Sakshi's portfolio guide. Ask me about her projects, technical skills, internships, or how to view her resume.",
    },
  ]);

  const scrollTo = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const askQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildGroundedAnswer(trimmed, () => {
      setOpen(false);
      onRequestResume();
    }, scrollTo);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      action: reply.action,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[370px] bg-ivory border border-hairline rounded-2xl shadow-editorial overflow-hidden flex flex-col max-h-[500px]"
            role="dialog"
            aria-label="Portfolio Guide Assistant"
          >
            <div className="px-4 py-3.5 bg-surface border-b border-hairline flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-lavender-tint text-accent-deep">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink">Portfolio Guide</p>
                  <p className="text-[10.5px] text-muted">Grounded in Sakshi&apos;s verified profile</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close portfolio assistant"
                className="p-1.5 rounded-full text-muted hover:text-ink hover:bg-ivory-soft transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-ink text-ivory'
                        : 'bg-surface border border-hairline text-ink-soft'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.action && (
                    <button
                      type="button"
                      onClick={msg.action.onClick}
                      className="mt-1.5 px-3 py-1 rounded-full bg-lavender-tint/80 text-accent-deep text-[11px] font-medium hover:bg-lavender-tint transition-colors"
                    >
                      {msg.action.label} &rarr;
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="px-3.5 py-2 border-t border-hairline bg-ivory-soft/60 flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askQuestion(q)}
                  className="px-2.5 py-1 rounded-full bg-surface border border-hairline text-[10.5px] text-muted hover:text-ink hover:border-accent/50 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-3 bg-surface border-t border-hairline flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, internships..."
                className="flex-1 px-3 py-2 rounded-full bg-ivory border border-hairline text-xs text-ink placeholder:text-muted-light focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="p-2 rounded-full bg-ink text-ivory hover:bg-accent-deep transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-ink text-ivory text-xs font-medium shadow-editorial hover:bg-accent-deep transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        <span>{open ? 'Close Guide' : 'Ask Portfolio Guide'}</span>
      </button>
    </div>
  );
}
