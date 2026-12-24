import { ShieldAlert, ArrowRight, RotateCcw } from 'lucide-react';

interface AirlockWarningDialogProps {
  fromRoom: number;
  toRoom: number;
  unfinishedDevices: number;
  mysteryUntouched: boolean;
  onStay: () => void;
  onConfirmCross: () => void;
}

export function AirlockWarningDialog({
  fromRoom,
  toRoom,
  unfinishedDevices,
  mysteryUntouched,
  onStay,
  onConfirmCross
}: AirlockWarningDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl overflow-hidden lab-panel animate-popIn">
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#f8dedb] border border-[#c95448]/40 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5 text-[#c95448]" />
            </div>
            <h3 className="metal-mania-regular text-2xl text-[var(--room-text)] leading-none">
              {toRoom === 3 ? 'Complete Preview?' : `Enter Room ${toRoom}?`}
            </h3>
          </div>

          <p className="text-sm text-[var(--room-muted)] leading-relaxed">
            <strong className="text-[var(--room-text)]">
              {toRoom === 3
                ? `Leaving Room ${fromRoom} permanently seals it and concludes this 2-room preview.`
                : `Entering Room ${toRoom} permanently seals Room ${fromRoom}.`}
            </strong>{' '}
            Per the no-return rule, you will not be able to come back—even after refreshing the page.
          </p>

          {(unfinishedDevices > 0 || mysteryUntouched) && (
            <div className="rounded-xl p-3 bg-[var(--room-secondary-soft)] border border-[var(--room-border)] border-l-4 border-l-[var(--room-secondary)] text-xs font-medium text-[var(--room-text)] space-y-1">
              {unfinishedDevices > 0 && (
                <div>{unfinishedDevices} optional quiz device(s) remaining in Room {fromRoom}</div>
              )}
              {mysteryUntouched && <div>Room {fromRoom} Mystery Box is still available (+20 pts)</div>}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={onStay}
              className="flex-1 py-2.5 px-3.5 rounded-xl bg-[var(--room-option)] hover:bg-[var(--room-option-hover)] border border-[var(--room-border-strong)] text-[var(--room-text)] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Stay in Room {fromRoom}</span>
            </button>
            <button
              type="button"
              onClick={onConfirmCross}
              className="flex-1 py-2.5 px-3.5 rounded-xl soft-btn-primary font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <span>{toRoom === 3 ? 'Proceed & Finish' : `Proceed to Room ${toRoom}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TransitionCurtainProps {
  visible: boolean;
  fromRoom: number;
  toRoom: number;
}

export function TransitionCurtain({ visible, fromRoom, toRoom }: TransitionCurtainProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#f2efe3] text-[#1e2622]">
      <div className="w-12 h-12 border-4 border-[#d2ccb9] border-t-[#2b8a64] rounded-xl animate-spin mb-5" />
      <div className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#2b8a64] uppercase mb-1.5">
        Airlock Transition
      </div>
      <h2 className="metal-mania-regular text-3xl sm:text-4xl tracking-wide">
        Sealing Room {fromRoom} · Opening Room {toRoom}
      </h2>
      <p className="mt-1.5 text-sm text-[#56615a] font-medium">
        {toRoom === 2 ? 'Loading Power & Cooling Room…' : 'Finalizing…'}
      </p>
    </div>
  );
}
