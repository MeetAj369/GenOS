import React from 'react';
import { X, Compass, Dna, MessagesSquare, ArrowLeftRight, ShieldAlert, Rocket } from 'lucide-react';
import { useGenOs } from '../context/GenOsContext.jsx';

const FEATURES = [
  { icon: Compass, title: 'Discover Any Birth Year', text: 'Look up any year from 1883 to 2069, explore Past → Present → Future eras, and check boundary years.' },
  { icon: Dna, title: '20-Second Mindset Quiz', text: 'Answer 5 quick everyday scenarios to see which generation’s habits actually match yours.' },
  { icon: MessagesSquare, title: 'Generational Roundtable', text: 'Ask any life, family, or career question and see how different ages weigh in—plus where they agree.' },
  { icon: ArrowLeftRight, title: 'Tone Shift', text: 'Rewrite a message so it feels natural to an older relative, a colleague, or a younger reader without losing your point.' },
  { icon: ShieldAlert, title: 'Message Check', text: 'Estimate how an announcement, job note, or invitation lands across age groups before sending.' },
  { icon: Rocket, title: 'Future 2069 Lab', text: 'Explore how daily life, education, and work may evolve for Gen Beta (2025+), Gamma, and Delta.' },
];

export default function GuideModal({ isOpen, onClose }) {
  const { activeTheme, activeGeneration } = useGenOs();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="genos-surface flex h-full w-full max-w-md flex-col justify-between overflow-y-auto rounded-none border-l p-6 shadow-2xl">
        <div>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Welcome to GenOS</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Understanding 186 years of human perspectives
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close Guide"
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-elevated)' }}
            >
              <X size={18} />
            </button>
          </div>

          <div className="genos-elevated mb-5 p-4 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Why this exists:</strong> Today, six living generations—from the Silent Generation through Gen Alpha, plus newborns in Gen Beta—share homes, classrooms, and workplaces. GenOS helps bridge those perspectives.
          </div>

          <div className="space-y-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="genos-elevated flex items-start gap-3 p-3.5">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Icon size={15} />
                  </div>
                  <div>
                    <p className="text-xs font-bold">{f.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {f.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 border-t pt-4 text-xs space-y-1" style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}>
          <p>
            <strong style={{ color: 'var(--text-primary)' }}>Active Visual Theme:</strong>{' '}
            {activeTheme.label} {activeGeneration ? `(${activeGeneration.startYear}–${activeGeneration.endYear})` : ''}
          </p>
          <p>
            Generational spans reference widely accepted benchmarks from Pew Research Center & McCrindle (1883–2069).
          </p>
        </div>
      </div>
    </div>
  );
}
