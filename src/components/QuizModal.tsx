import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Check, AlertTriangle, SkipForward, ArrowRight } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';
import { shuffleArray } from '../data';
import type { DeviceDefinition, QuizQuestion } from '../data/types';
import type { DeviceProgress } from '../services/backendAdapter';

interface QuizModalProps {
  device: DeviceDefinition;
  questions: QuizQuestion[];
  progress: DeviceProgress;
  score: number;
  timeoutPenalty: 0 | -2;
  onSaveQuestionTime: (questionId: string, timeLeftSec: number) => void;
  onSubmitAnswer: (
    questionId: string,
    selectedText: string,
    timedOut: boolean
  ) => Promise<{ isCorrect?: boolean; deltaScore: number; explanation?: string; keyJustEarned?: boolean }>;
  onSkipDevice: () => Promise<void>;
  onClose: () => void;
}

export function QuizModal({
  device,
  questions,
  progress,
  score,
  timeoutPenalty,
  onSaveQuestionTime,
  onSubmitAnswer,
  onSkipDevice,
  onClose
}: QuizModalProps) {
  const initialIndex = useMemo(() => {
    const idx = questions.findIndex((q) => !progress.answered[q.id]);
    return idx >= 0 ? idx : Math.max(0, questions.length - 1);
  }, [questions, progress.answered]);

  const [currentIdx, setCurrentIdx] = useState(initialIndex);
  const initialTimeFor = (qId?: string) => {
    if (!qId) return GAME_CONFIG.questionTimeLimitSec;
    const saved = progress.questionTimeRemaining?.[qId];
    if (typeof saved === 'number' && Number.isFinite(saved)) {
      return Math.max(0, Math.min(GAME_CONFIG.questionTimeLimitSec, saved));
    }
    return GAME_CONFIG.questionTimeLimitSec;
  };
  const [timeLeft, setTimeLeft] = useState(() => initialTimeFor(questions[initialIndex]?.id));
  const [submitting, setSubmitting] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [feedback, setFeedback] = useState<{
    selectedText: string;
    isCorrect: boolean;
    timedOut: boolean;
    delta: number;
    explanation: string;
  } | null>(null);

  const submittedRef = useRef(false);
  const timeLeftRef = useRef(timeLeft);
  const saveTickRef = useRef(0);
  const onSaveTimeRef = useRef(onSaveQuestionTime);
  onSaveTimeRef.current = onSaveQuestionTime;
  timeLeftRef.current = timeLeft;
  const activeQuestion = questions[currentIdx];
  const activeQuestionId = activeQuestion?.id;
  const alreadyAnswered = activeQuestion ? progress.answered[activeQuestion.id] : undefined;

  const shuffledOptions = useMemo(() => {
    if (!activeQuestion) return [];
    return shuffleArray(activeQuestion.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestionId]);

  useEffect(() => {
    if (!activeQuestion) return;
    submittedRef.current = Boolean(alreadyAnswered);
    setConfirmSkip(false);
    saveTickRef.current = 0;
    if (alreadyAnswered) {
      setFeedback({
        selectedText: alreadyAnswered.selectedText,
        isCorrect: alreadyAnswered.isCorrect,
        timedOut: alreadyAnswered.timedOut,
        delta: alreadyAnswered.delta,
        explanation: activeQuestion.explanation
      });
      setTimeLeft(0);
    } else {
      setFeedback(null);
      const saved = progress.questionTimeRemaining?.[activeQuestion.id];
      const resumed =
        typeof saved === 'number' && Number.isFinite(saved)
          ? Math.max(0, Math.min(GAME_CONFIG.questionTimeLimitSec, saved))
          : GAME_CONFIG.questionTimeLimitSec;
      setTimeLeft(resumed);
      timeLeftRef.current = resumed;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestionId]);

  const hasFeedback = Boolean(feedback);
  const isAnswered = Boolean(alreadyAnswered);

  useEffect(() => {
    if (!activeQuestionId || hasFeedback || isAnswered) return;
    const id = window.setInterval(() => {
      const prev = timeLeftRef.current;
      const next = Math.max(0, Math.round((prev - 0.1) * 10) / 10);
      timeLeftRef.current = next;
      setTimeLeft(next);
      saveTickRef.current += 1;
      if (saveTickRef.current >= 10) {
        saveTickRef.current = 0;
        onSaveTimeRef.current(activeQuestionId, next);
      }
    }, 100);
    return () => {
      window.clearInterval(id);
      if (!submittedRef.current) {
        onSaveTimeRef.current(activeQuestionId, timeLeftRef.current);
      }
    };
  }, [activeQuestionId, hasFeedback, isAnswered]);

  const handleCloseWithSave = () => {
    if (activeQuestionId && !hasFeedback && !isAnswered && !submittedRef.current) {
      onSaveTimeRef.current(activeQuestionId, timeLeftRef.current);
    }
    onClose();
  };

  useEffect(() => {
    if (!activeQuestion || feedback || alreadyAnswered || submittedRef.current) return;
    if (timeLeft <= 0) {
      submittedRef.current = true;
      setSubmitting(true);
      onSubmitAnswer(activeQuestion.id, '', true)
        .then((res) => {
          setFeedback({
            selectedText: '',
            isCorrect: false,
            timedOut: true,
            delta: res.deltaScore,
            explanation: res.explanation ?? activeQuestion.explanation
          });
        })
        .finally(() => setSubmitting(false));
    }
  }, [timeLeft, activeQuestion, feedback, alreadyAnswered, onSubmitAnswer]);

  const handleChoose = async (optionText: string) => {
    if (!activeQuestion || feedback || submittedRef.current || submitting) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await onSubmitAnswer(activeQuestion.id, optionText, false);
      setFeedback({
        selectedText: optionText,
        isCorrect: Boolean(res.isCorrect),
        timedOut: false,
        delta: res.deltaScore,
        explanation: res.explanation ?? activeQuestion.explanation
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      onClose();
    }
  };

  const handleConfirmSkip = async () => {
    submittedRef.current = true;
    setSubmitting(true);
    try {
      await onSkipDevice();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = questions.filter((q) => Boolean(progress.answered[q.id])).length;
  const pctProgress = questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;
  const pctTime = Math.max(0, Math.min(100, (timeLeft / GAME_CONFIG.questionTimeLimitSec) * 100));
  const secDisplay = Math.ceil(timeLeft);

  const timerColor =
    secDisplay <= 7 ? 'var(--room-danger)' : secDisplay <= 15 ? 'var(--room-secondary)' : 'var(--room-accent)';

  const isFinished = progress.status === 'completed';

  if (!activeQuestion) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px]">
      <div className="w-full max-w-4xl rounded-2xl overflow-hidden lab-panel animate-popIn flex flex-col max-h-[92vh]">
        {/* Soft Cream Top Header with Colorful Device Accent */}
        <div
          className="px-5 py-3.5 bg-[var(--room-surface)] border-b border-[var(--room-border)] flex items-center gap-4 border-t-[5px]"
          style={{ borderTopColor: device.accentHex }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-3 h-3 rounded-[4px] shrink-0" style={{ backgroundColor: device.accentHex }} />
            <span className="metal-mania-regular text-xl sm:text-2xl text-[var(--room-text)] leading-none truncate">
              {device.name}
            </span>
          </div>

          <div className="flex-1 flex items-center gap-3 min-w-0">
            <div className="h-2.5 flex-1 rounded-md bg-[var(--room-border)]/70 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${pctProgress}%`,
                  backgroundColor: device.accentHex
                }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-[var(--room-muted)] shrink-0">
              {Math.min(currentIdx + 1, questions.length)}/{questions.length}
            </span>
          </div>

          <div className="px-3 py-1 rounded-lg bg-[var(--room-secondary-soft)] border border-[var(--room-border)] font-mono text-xs font-extrabold tabular-nums text-[var(--room-secondary)] shrink-0">
            {score.toLocaleString()} PTS
          </div>

          <button
            type="button"
            onClick={handleCloseWithSave}
            className="p-1.5 rounded-lg hover:bg-black/5 text-[var(--room-muted)] hover:text-[var(--room-text)] transition"
            aria-label="Close quiz console"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Column Soft Body */}
        <div className="flex-1 overflow-y-auto room-scroll p-5 sm:p-6 grid grid-cols-1 md:grid-cols-[1fr_80px] gap-6">
          <div className="flex flex-col gap-4 min-w-0">
            <div className="text-[11px] font-mono font-semibold text-[var(--room-muted)]">
              +5 correct · -2 wrong · {timeoutPenalty === 0 ? '0' : timeoutPenalty} timeout
            </div>

            {/* Crisp Soft Question Card */}
            <div
              className="rounded-xl p-5 bg-[var(--room-option)] border border-[var(--room-border-strong)] shadow-sm"
            >
              <p className="text-base sm:text-lg font-bold text-[var(--room-text)] leading-snug">
                {activeQuestion.prompt}
              </p>
            </div>

            {/* 2x2 Soft Tactile Option Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shuffledOptions.map((opt, i) => {
                const letters = ['A', 'B', 'C', 'D'];
                const isSelected = feedback?.selectedText === opt;
                const isRightOption = opt === activeQuestion.correctAnswer;

                let stateClass =
                  'bg-[var(--room-option)] hover:bg-[var(--room-option-hover)] border-[var(--room-border)] hover:border-[var(--room-accent)] text-[var(--room-text)] shadow-[0_2px_0_var(--room-border)]';
                let badgeNode = (
                  <span className="w-7 h-7 rounded-lg border border-[var(--room-border-strong)] bg-[var(--room-surface)] flex items-center justify-center font-mono text-xs font-extrabold text-[var(--room-muted)] shrink-0">
                    {letters[i]}
                  </span>
                );

                if (feedback) {
                  if (isRightOption) {
                    stateClass = 'bg-[#d9efe5] border-[#2b8a64] text-[#174d38] shadow-[0_2px_0_#2b8a64]';
                    badgeNode = (
                      <span className="w-7 h-7 rounded-lg bg-[#2b8a64] text-white flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </span>
                    );
                  } else if (isSelected && !feedback.isCorrect) {
                    stateClass = 'bg-[#f8dedb] border-[#c95448] text-[#6e241c] shadow-[0_2px_0_#c95448]';
                    badgeNode = (
                      <span className="w-7 h-7 rounded-lg bg-[#c95448] text-white flex items-center justify-center shrink-0">
                        <X className="w-4 h-4 stroke-[3]" />
                      </span>
                    );
                  } else {
                    stateClass = 'bg-[var(--room-surface)]/70 border-[var(--room-border)] text-[var(--room-muted)]/70';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback) || submitting}
                    onClick={() => handleChoose(opt)}
                    className={`rounded-xl p-4 border-[1.5px] text-left flex items-center gap-3 transition ${stateClass} ${
                      !feedback ? 'cursor-pointer active:translate-y-[1px]' : 'cursor-default'
                    }`}
                  >
                    {badgeNode}
                    <span className="text-sm font-semibold leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`animate-popIn rounded-xl p-4 border-[1.5px] text-sm leading-relaxed ${
                  feedback.isCorrect
                    ? 'bg-[#d9efe5] border-[#2b8a64]/50 text-[#174d38]'
                    : 'bg-[#f8dedb] border-[#c95448]/50 text-[#6e241c]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-sm">
                    {feedback.timedOut
                      ? `Time's up (${feedback.delta === 0 ? '0 pts' : `${feedback.delta} pts`})`
                      : feedback.isCorrect
                        ? `Correct! (+${feedback.delta} pts)`
                        : `Incorrect (${feedback.delta} pts)`}
                  </span>
                  <span className="font-mono text-xs font-semibold opacity-80">
                    Answer: {activeQuestion.correctAnswer}
                  </span>
                </div>
                <p className="text-xs sm:text-sm opacity-90">{feedback.explanation}</p>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--room-border)]">
              {!isFinished && progress.status !== 'skipped' ? (
                confirmSkip ? (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#f8dedb] border border-[#c95448]/50 text-xs text-[#6e241c] font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#c95448]" />
                    <span>Skip entire device (-10 pts)?</span>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmSkip}
                      className="px-2.5 py-1 rounded-md bg-[#c95448] text-white font-bold"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmSkip(false)}
                      className="px-2 py-1 rounded-md bg-white/80 text-[#1e2622]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmSkip(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--room-muted)] hover:text-[var(--room-danger)] transition"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Skip device (-10 pts)</span>
                  </button>
                )
              ) : (
                <span className="text-xs font-mono font-bold text-[var(--room-success)]">
                  {isFinished ? 'Device completed ✓' : 'Device skipped'}
                </span>
              )}

              {feedback && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl soft-btn-primary font-bold text-sm flex items-center gap-2"
                >
                  <span>{currentIdx < questions.length - 1 ? 'Next Question' : 'Finish Device'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Soft Vertical Countdown Timer */}
          <div className="flex md:flex-col items-center justify-center gap-3">
            <div className="flex flex-col items-center">
              <div
                className="relative w-8 h-44 md:h-60 rounded-lg bg-[var(--room-surface)] border-[1.5px] border-[var(--room-border-strong)] p-1 flex items-end shadow-inner"
                aria-label={`${secDisplay} seconds remaining`}
              >
                <div
                  className="w-full rounded-[4px] transition-all duration-100 ease-linear"
                  style={{
                    height: `${pctTime}%`,
                    backgroundColor: timerColor
                  }}
                />
              </div>

              <div className="mt-3 text-center">
                <div
                  className="font-mono text-2xl font-extrabold tabular-nums leading-none"
                  style={{ color: secDisplay <= 15 ? timerColor : 'var(--room-text)' }}
                >
                  {secDisplay}
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[var(--room-muted)] mt-1">
                  sec
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
