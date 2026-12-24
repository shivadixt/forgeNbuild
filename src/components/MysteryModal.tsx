import { useState } from 'react';
import { Sparkles, X, CheckCircle2, XCircle } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';
import type { MysteryTask } from '../data/types';

interface MysteryModalProps {
  roomId: number;
  task: MysteryTask;
  result: 'none' | 'passed' | 'failed';
  repeatAllowed: boolean;
  onVerify: (code: string) => Promise<{ ok: boolean; isCorrect?: boolean; message: string }>;
  onClose: () => void;
}

export function MysteryModal({
  roomId,
  task,
  result,
  repeatAllowed,
  onVerify,
  onClose
}: MysteryModalProps) {
  const [code, setCode] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const locked = !repeatAllowed && result !== 'none';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || locked || submitting) return;
    setSubmitting(true);
    try {
      const res = await onVerify(code);
      setStatusMsg({ ok: res.ok && Boolean(res.isCorrect), text: res.message });
      if (res.ok) setCode('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-lg rounded-2xl overflow-hidden lab-panel animate-popIn">
        <div className="px-6 py-4 bg-[var(--room-surface)] border-b border-[var(--room-border)] flex items-center justify-between border-t-[5px] border-t-[var(--room-secondary)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--room-secondary-soft)] border border-[var(--room-border)] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[var(--room-secondary)]" />
            </div>
            <div>
              <h2 className="metal-mania-regular text-2xl text-[var(--room-text)] leading-none">
                Room {roomId} Mystery Box
              </h2>
              <p className="text-xs text-[var(--room-muted)] font-medium mt-0.5">
                Optional offline task (+20 pass / -7 fail)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/5 text-[var(--room-muted)] hover:text-[var(--room-text)]"
            aria-label="Close Mystery Box"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl p-4 bg-[var(--room-option)] border border-[var(--room-border)] border-l-4 border-l-[var(--room-secondary)] shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[var(--room-text)]">{task.title}</h3>
            </div>
            <p className="mt-2 text-sm text-[var(--room-text)]/90 leading-relaxed">{task.instructions}</p>
            <p className="mt-3 text-xs text-[var(--room-muted)] border-t border-[var(--room-border)] pt-2">
              Volunteer check: {task.volunteerNote}
            </p>
          </div>

          {locked ? (
            <div
              className={`rounded-xl p-4 border-[1.5px] flex items-center gap-3 ${
                result === 'passed'
                  ? 'bg-[#d9efe5] border-[#2b8a64]/50 text-[#174d38]'
                  : 'bg-[#f8dedb] border-[#c95448]/50 text-[#6e241c]'
              }`}
            >
              {result === 'passed' ? (
                <CheckCircle2 className="w-5 h-5 text-[#2b8a64] shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-[#c95448] shrink-0" />
              )}
              <div className="text-sm">
                <div className="font-bold">
                  {result === 'passed' ? 'Mystery Box Passed (+20 pts)' : 'Mystery Box Failed (-7 pts)'}
                </div>
                <div className="text-xs opacity-80 mt-0.5">
                  This room’s Mystery Box has already been recorded.
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <label
                htmlFor="mystery-code-input"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--room-muted)]"
              >
                Volunteer Verification Code
              </label>
              <div className="flex gap-2">
                <input
                  id="mystery-code-input"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter code…"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--room-option)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-mono text-sm font-bold uppercase tracking-wider focus:outline-none focus:border-[var(--room-accent)]"
                />
                <button
                  type="submit"
                  disabled={submitting || !code.trim()}
                  className="px-5 py-2.5 rounded-xl soft-btn-primary disabled:opacity-50 font-bold text-sm"
                >
                  Verify
                </button>
              </div>
              <div className="text-[11px] text-[var(--room-muted)] font-medium">
                Demo codes:{' '}
                <button
                  type="button"
                  onClick={() => setCode(GAME_CONFIG.demoMysteryCodes.passCode)}
                  className="font-mono font-bold text-[var(--room-success)] underline decoration-dotted"
                >
                  {GAME_CONFIG.demoMysteryCodes.passCode}
                </button>{' '}
                (+20) ·{' '}
                <button
                  type="button"
                  onClick={() => setCode(GAME_CONFIG.demoMysteryCodes.failCode)}
                  className="font-mono font-bold text-[var(--room-danger)] underline decoration-dotted"
                >
                  {GAME_CONFIG.demoMysteryCodes.failCode}
                </button>{' '}
                (-7)
              </div>
            </form>
          )}

          {statusMsg && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border ${
                statusMsg.ok
                  ? 'bg-[#d9efe5] border-[#2b8a64]/45 text-[#174d38]'
                  : 'bg-[#f8dedb] border-[#c95448]/45 text-[#6e241c]'
              }`}
            >
              {statusMsg.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
