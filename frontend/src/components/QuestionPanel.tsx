import type { McqQuestion } from '../types';

interface QuestionPanelProps {
  questions: McqQuestion[];
  answers: Record<string, string>;
  onAnswer: (questionId: string, optionId: string) => void;
}

export function QuestionPanel({ questions, answers, onAnswer }: QuestionPanelProps) {
  return (
    <div className="space-y-5">
      {questions.map((question, index) => (
        <article
          key={question.id}
          className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20"
        >
          <p className="text-sm font-medium text-cyan-300">Question {index + 1}</p>
          <h3 className="mt-2 text-lg font-semibold text-white">{question.text}</h3>
          <div className="mt-4 space-y-3">
            {question.options.map((option) => {
              const selected = answers[question.id] === option.id;
              return (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                    selected
                      ? 'border-cyan-400/50 bg-cyan-500/10'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    checked={selected}
                    onChange={() => onAnswer(question.id, option.id)}
                    className="accent-cyan-400"
                  />
                  <span className="text-slate-100">{option.text}</span>
                </label>
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}
