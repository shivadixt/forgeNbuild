import { useState } from 'react';
import { LockOpen, HelpCircle, X, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import type { DoorRiddle } from '../data/types';

interface RiddleModalProps {
  fromRoom: number;
  toRoom: number;
  riddle: DoorRiddle;
  riddleBonusPoints: number;
  alreadyAttempted: boolean;
  previouslySolved: boolean | null;
  onSubmit: (answer: string) => Promise<{ ok: boolean; isCorrect?: boolean; message: string; explanation?: string }>;
  onProceedToAirlock: () => void;
  onClose: () => void;
}

export function RiddleModal({
  fromRoom,
  toRoom,
  riddle,
  riddleBonusPoints,
  alreadyAttempted,
  previouslySolved,
  onSubmit,
  onProceedToAirlock,
  onClose
}: RiddleModalProps) {
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    attempted: boolean;
    solved: boolean;
    message: string;
    explanation: string;
  } | null>(
    alreadyAttempted
      ? {
          attempted: true,
          solved: Boolean(previouslySolved),
          message: previouslySolved
            ? 'Riddle already solved! Airlock is unlocked.'
            : 'Riddle already attempted (0 penalty). Airlock is unlocked.',
          explanation: riddle.explanation
        }
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || result || submitting) return;
    setSubmitting(true);
    try {
      const res = await onSubmit(answer);
      setResult({
        attempted: true,
        solved: Boolean(res.isCorrect),
        message: res.message,
        explanation: res.explanation ?? riddle.explanation
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-xl rounded-2xl overflow-hidden lab-panel animate-popIn">
        <div className="px-6 py-4 bg-[var(--room-surface)] border-b border-[var(--room-border)] flex items-center justify-between border-t-[5px] border-t-[var(--room-accent)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--room-accent)] text-[var(--room-on-accent)] flex items-center justify-center shadow-sm">
              <LockOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="metal-mania-regular text-2xl text-[var(--room-text)] leading-none">
                Airlock Riddle · Room {fromRoom} → {toRoom === 3 ? 'Finish' : `Room ${toRoom}`}
              </h2>
              <p className="text-xs text-[var(--room-muted)] font-medium mt-0.5">
                1 attempt · +{riddleBonusPoints} pts if right · 0 penalty if wrong
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/5 text-[var(--room-muted)] hover:text-[var(--room-text)]"
            aria-label="Close riddle modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl p-5 bg-[var(--room-option)] border border-[var(--room-border-strong)] shadow-sm">
            <p className="text-base sm:text-lg font-semibold text-[var(--room-text)] leading-relaxed italic">
              “{riddle.clue}”
            </p>
            <div className="mt-3">
              {showHint ? (
                <p className="text-xs font-semibold text-[var(--room-secondary)] flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" /> Hint: {riddle.hint}
                </p>
              ) : (
                !result && (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="text-xs font-bold text-[var(--room-accent)] hover:underline inline-flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" /> Show hint
                  </button>
                )
              )}
            </div>
          </div>

          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <label
                htmlFor="door-riddle-input"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--room-muted)]"
              >
                Your Answer (One Attempt)
              </label>
              <div className="flex gap-2">
                <input
                  id="door-riddle-input"
                  type="text"
                  autoFocus
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer…"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--room-option)] border border-[var(--room-border-strong)] text-[var(--room-text)] text-sm font-semibold focus:outline-none focus:border-[var(--room-accent)]"
                />
                <button
                  type="submit"
                  disabled={submitting || !answer.trim()}
                  className="px-5 py-2.5 rounded-xl soft-btn-primary disabled:opacity-50 font-bold text-sm"
                >
                  Unlock
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-xl p-4 border-[1.5px] flex items-start gap-3 ${
                  result.solved
                    ? 'bg-[#d9efe5] border-[#2b8a64]/50 text-[#174d38]'
                    : 'bg-[var(--room-accent-soft)] border-[var(--room-accent)]/40 text-[var(--room-text)]'
                }`}
              >
                {result.solved ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2b8a64] shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-5 h-5 text-[var(--room-accent)] shrink-0 mt-0.5" />
                )}
                <div className="text-sm">
                  <div className="font-bold">{result.message}</div>
                  <p className="mt-1 text-xs opacity-85 leading-relaxed">{result.explanation}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onProceedToAirlock}
                className="w-full py-3 rounded-xl soft-btn-primary font-bold text-sm flex items-center justify-center gap-2"
              >
                <span>{toRoom === 3 ? 'Cross Exit Airlock (Complete Preview)' : `Open Airlock → Room ${toRoom}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
