import { useState } from 'react';
import { KeyRound, ShieldCheck, Play, ArrowRight } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';

interface LoginPreviewProps {
  defaultCode: string;
  hasExistingProgress: boolean;
  onStart: (teamCode: string, resumeExisting: boolean) => void;
}

export function LoginPreview({ defaultCode, hasExistingProgress, onStart }: LoginPreviewProps) {
  const [code, setCode] = useState(defaultCode || 'DEMO-NOC-01');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(code.trim().toUpperCase() || 'DEMO-NOC-01', false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1e2e28]/90 backdrop-blur-[2px]">
      <div className="relative w-full max-w-4xl grid grid-cols-1 md:grid-cols-[1.15fr_0.9fr] rounded-2xl overflow-hidden lab-panel animate-popIn">
        {/* Left: Soft Cream Playbook Briefing */}
        <div className="p-7 sm:p-9 flex flex-col justify-between bg-[var(--room-panel)] border-b md:border-b-0 md:border-r border-[var(--room-border)]">
          <div>
            <h1 className="metal-mania-regular text-5xl sm:text-6xl leading-[0.98] text-[var(--room-text)]">
              Forge N <span className="text-[var(--room-accent)]">Build</span>
            </h1>
            <p className="mt-2 text-sm font-semibold text-[var(--room-muted)]">
              3D Cloud Operations Adventure Game
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--room-muted)]">
              Explore two colorful cloud labs—starting inside the{' '}
              <span className="font-bold text-[var(--room-text)]">Network Operations Centre</span> and crossing
              the airlock into the{' '}
              <span className="font-bold text-[var(--room-text)]">Power &amp; Cooling Room</span>.
            </p>
          </div>

          <div className="mt-7 pt-4 border-t border-[var(--room-border)] flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[var(--room-muted)] font-mono font-bold">
            <span>START {GAME_CONFIG.startingScore.toLocaleString()} PTS</span>
            <span>LIMIT 03:00:00</span>
            <span>NO RETURN LOCK</span>
          </div>
        </div>

        {/* Right: Soft Inner Card Login */}
        <div className="p-7 sm:p-9 flex flex-col justify-center bg-[var(--room-surface)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--room-accent)] text-[var(--room-on-accent)] flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="metal-mania-regular text-2xl text-[var(--room-text)] leading-none">
                Team Access Gate
              </h2>
              <p className="text-xs text-[var(--room-muted)] mt-1">Frontend mock · backend-ready adapter</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="team-access-code"
                className="block text-[11px] font-bold uppercase tracking-wider text-[var(--room-muted)] mb-2"
              >
                Team Access Code (Login Credential)
              </label>
              <input
                id="team-access-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="DEMO-NOC-01"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--room-option)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-mono text-sm font-bold tracking-wider placeholder:text-[var(--room-muted)]/60 focus:outline-none focus:border-[var(--room-accent)]"
              />
            </div>

            <div className="rounded-xl p-3 bg-[var(--room-secondary-soft)] border border-[var(--room-border)] flex items-start gap-2.5 text-xs leading-relaxed text-[var(--room-text)]">
              <KeyRound className="w-4 h-4 text-[var(--room-secondary)] shrink-0 mt-0.5" />
              <span>
                Your <strong>Team Access Code</strong> only logs your team in. It is separate from the{' '}
                <strong>8 collectible in-game Keys</strong> earned inside rooms.
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl soft-btn-primary font-bold text-sm flex items-center justify-center gap-2"
            >
              <span>ENTER WITH TEAM CODE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-3 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onStart('DEMO-NOC-01', hasExistingProgress)}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--room-option)] hover:bg-[var(--room-option-hover)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <Play className="w-3.5 h-3.5 text-[var(--room-success)] fill-[var(--room-success)]" />
              {hasExistingProgress ? 'Resume Saved Demo Session' : 'Quick Demo Start'}
            </button>
            <p className="text-[11px] text-center text-[var(--room-muted)] font-medium">
              Mystery Box demo codes: <span className="font-mono font-bold text-[var(--room-success)]">PASS20</span> /{' '}
              <span className="font-mono font-bold text-[var(--room-danger)]">FAIL07</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
