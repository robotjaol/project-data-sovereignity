import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronRight, Compass, RotateCcw, X, XCircle } from 'lucide-react';
import type { KnowledgeGraph } from '../data/graphBuilder';
import { buildTrainingQuiz, computeMasteryTier } from '../engine/quizEngine';
import { EMPTY_QUIZ_STATS, type QuizStats } from '../utils/storage';

interface TrainingQuizModalProps {
  open: boolean;
  graph: KnowledgeGraph;
  stats: QuizStats;
  onUpdateStats: (next: QuizStats) => void;
  onInspectNode: (nodeId: string) => void;
  onClose: () => void;
}

export const TrainingQuizModal: React.FC<TrainingQuizModalProps> = ({
  open,
  graph,
  stats,
  onUpdateStats,
  onInspectNode,
  onClose,
}) => {
  const questions = useMemo(() => buildTrainingQuiz(graph, 15), [graph]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  if (!open || questions.length === 0) return null;

  const q = questions[index % questions.length];
  const answered = selected !== null;
  const isCorrect = selected === q.correctIndex;
  const accuracy =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;
  const mastery = computeMasteryTier(accuracy, stats.totalAnswered);

  const handleAnswer = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    const ok = optIdx === q.correctIndex;
    const nextStreak = ok ? stats.streak + 1 : 0;
    onUpdateStats({
      totalAnswered: stats.totalAnswered + 1,
      totalCorrect: stats.totalCorrect + (ok ? 1 : 0),
      streak: nextStreak,
      bestStreak: Math.max(stats.bestStreak, nextStreak),
      history: [{ id: q.id, ok, at: new Date().toISOString() }, ...stats.history.slice(0, 49)],
    });
  };

  const handleNext = () => {
    setSelected(null);
    setIndex((i) => (i + 1) % questions.length);
  };

  return (
    <div
      data-testid="training-quiz-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Manager Training Quiz"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6 backdrop-blur-sm apple-fade-in"
    >
      <div className="flex max-h-[90vh] w-full max-w-[680px] flex-col rounded-3xl apple-glass ring-1 ring-black/[0.08] dark:ring-white/[0.12] shadow-[0_32px_96px_rgba(0,0,0,0.3)] overflow-hidden apple-sheet-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/[0.07] dark:border-white/[0.1] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071E3]/12 text-[#0071E3] dark:text-[#409CFF]">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                Manager Sovereignty Quiz
              </h2>
              <p className="text-[11.5px] text-[#6E6E73] dark:text-[#98989D]">
                {mastery.label} · {accuracy}% accuracy · Best streak {stats.bestStreak}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setIndex(0);
                onUpdateStats(EMPTY_QUIZ_STATS);
              }}
              aria-label="Reset quiz progress"
              className="rounded-full p-2 text-[#6E6E73] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quiz"
              className="rounded-full p-2 text-[#6E6E73] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Question Body */}
        <div className="atlas-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73] dark:text-[#98989D]">
            <span>
              Question {(index % questions.length) + 1} / {questions.length} · {q.division}
            </span>
            <span>{q.difficulty}</span>
          </div>

          <h3 className="text-[16px] font-semibold leading-snug tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {q.prompt}
          </h3>

          <div className="space-y-2">
            {q.options.map((opt, idx) => {
              const isPicked = selected === idx;
              const isRight = idx === q.correctIndex;
              let style =
                'border-black/[0.09] dark:border-white/[0.12] bg-white/80 dark:bg-white/[0.04] hover:border-[#0071E3] text-[#1D1D1F] dark:text-[#F5F5F7]';
              if (answered) {
                if (isRight) {
                  style =
                    'border-[#16794B] bg-[#ECFDF5] dark:bg-[#16794B]/20 text-[#064E3B] dark:text-[#6EE7B7]';
                } else if (isPicked) {
                  style =
                    'border-[#D70015] bg-[#FEF2F2] dark:bg-[#D70015]/20 text-[#7F1D1D] dark:text-[#FCA5A5]';
                } else {
                  style =
                    'border-black/[0.05] dark:border-white/[0.06] opacity-55 text-[#6E6E73] dark:text-[#8E8E93]';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleAnswer(idx)}
                  className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-[13px] transition-all ${
                    answered ? '' : 'cursor-pointer'
                  } ${style}`}
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-[10.5px] font-bold">
                    {answered && isRight ? (
                      <CheckCircle2 className="h-4 w-4 text-[#16794B] dark:text-[#30D158]" />
                    ) : answered && isPicked ? (
                      <XCircle className="h-4 w-4 text-[#D70015] dark:text-[#FF6961]" />
                    ) : (
                      String.fromCharCode(65 + idx)
                    )}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="rounded-2xl bg-black/[0.04] dark:bg-white/[0.07] p-4 space-y-2.5 apple-fade-in">
              <div className={`text-[12px] font-bold ${isCorrect ? 'text-[#16794B] dark:text-[#30D158]' : 'text-[#D70015] dark:text-[#FF6961]'}`}>
                {isCorrect ? 'Correct — strong governance instinct' : 'Not quite — review canonical evidence'}
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#424245] dark:text-[#D1D1D6]">
                {q.explanation}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {q.linkedNodeId ? (
                  <button
                    type="button"
                    onClick={() => {
                      onInspectNode(q.linkedNodeId!);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#0071E3] dark:text-[#409CFF] hover:underline cursor-pointer"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Inspect node {q.linkedNodeId}</span>
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1D1D1F] dark:bg-[#0071E3] px-4 py-1.5 text-[12px] font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  <span>Next Question</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
