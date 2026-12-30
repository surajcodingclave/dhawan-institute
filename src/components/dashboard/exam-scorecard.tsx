'use client';

import type { Attempt, ExamTemplate, OnlineExam } from '@/lib/stores/online-exams-store';
import { gradeFromPercent } from '@/lib/exam-shuffle';

export const EXAM_TEMPLATES: { id: ExamTemplate; name: string; blurb: string }[] = [
  { id: 'navy-report', name: 'Navy Report', blurb: 'Blue report-card with name, batch, father, rank and marks.' },
  { id: 'indigo-card', name: 'Indigo Card', blurb: 'Modern indigo card, compact print layout.' },
  { id: 'gold-certificate', name: 'Gold Certificate', blurb: 'Certificate style with rank highlighted.' },
  { id: 'minimal', name: 'Minimal', blurb: 'Clean white sheet for quick print.' },
];

function wrapClass(template: ExamTemplate | 'Classic' | 'Detailed') {
  if (template === 'gold-certificate') return 'border-amber-300 bg-amber-50';
  if (template === 'minimal' || template === 'Classic') return 'border-slate-200 bg-white';
  if (template === 'indigo-card' || template === 'Detailed') return 'border-indigo-200 bg-gradient-to-br from-indigo-50 to-white';
  return 'border-sky-300 bg-gradient-to-b from-sky-50 to-sky-200/80';
}

export function ExamScorecard({
  attempt,
  exam,
  student,
  institute,
  rank,
  review = false,
}: {
  attempt: Attempt;
  exam: OnlineExam;
  student?: { name: string; fatherName?: string; class?: number };
  institute?: string;
  rank?: number;
  review?: boolean;
}) {
  const percent = attempt.maximum ? Math.round((attempt.score / attempt.maximum) * 100) : 0;
  const template = (exam.template === 'Classic' ? 'minimal' : exam.template === 'Detailed' ? 'indigo-card' : exam.template) as ExamTemplate;
  const name = student?.name || attempt.studentName;
  const father = student?.fatherName || '—';
  const batch = exam.batchName || `Class ${exam.classNumber}`;

  const print = () => {
    const node = document.getElementById(`scorecard-${attempt.id}`);
    if (!node) return;
    const win = window.open('', '_blank', 'noopener,noreferrer');
    if (!win) return;
    win.document.write(`<html><head><title>${exam.title} result</title><style>body{font-family:sans-serif;padding:24px}</style></head><body>${node.innerHTML}</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="space-y-3">
      <article id={`scorecard-${attempt.id}`} className={`rounded-2xl border-2 p-5 shadow-sm ${wrapClass(template)}`}>
        <header className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">{institute || 'Institute'}</p>
          <h3 className="mt-1 text-2xl font-black tracking-wide">{template === 'gold-certificate' ? 'CERTIFICATE' : 'REPORT CARD'}</h3>
          <p className="text-sm font-medium text-indigo-800">{exam.title}</p>
        </header>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-slate-500">Student Name</dt><dd className="font-semibold">{name}</dd></div>
          <div><dt className="text-xs text-slate-500">Father Name</dt><dd className="font-semibold">{father}</dd></div>
          <div><dt className="text-xs text-slate-500">Batch</dt><dd className="font-semibold">{batch}</dd></div>
          <div><dt className="text-xs text-slate-500">Test name</dt><dd className="font-semibold">{exam.title}</dd></div>
        </dl>
        <table className="mt-4 w-full overflow-hidden rounded-lg text-sm">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="p-2 text-left">Obtained</th>
              <th className="p-2 text-left">Total</th>
              <th className="p-2 text-left">%</th>
              <th className="p-2 text-left">Rank</th>
              <th className="p-2 text-left">Grade</th>
            </tr>
          </thead>
          <tbody className="bg-white/80">
            <tr>
              <td className="p-2 font-bold">{attempt.score}</td>
              <td className="p-2">{attempt.maximum}</td>
              <td className="p-2">{percent}%</td>
              <td className="p-2 font-bold">{rank ?? '—'}</td>
              <td className="p-2">{gradeFromPercent(percent)}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-xs text-slate-600">Correct {attempt.correct} · Wrong {attempt.wrong} · Skipped {attempt.skipped} · {new Date(attempt.submittedAt).toLocaleString('en-IN')}</p>
      </article>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border px-3 py-1.5 text-sm" onClick={print}>Print / Download PDF</button>
      </div>
      {review && (
        <details className="rounded-lg border bg-white p-3">
          <summary className="cursor-pointer font-medium text-indigo-700">Review answers</summary>
          <div className="mt-3 space-y-3">
            {exam.questions.map((q, index) => (
              <div key={q.id} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{index + 1}. {q.text}</p>
                <p className={attempt.answers[q.id] === q.correct ? 'text-green-700' : 'text-red-600'}>Your answer: {q.options[attempt.answers[q.id]] ?? 'Skipped'}</p>
                <p className="text-green-700">Correct: {q.options[q.correct]}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function TemplatePreview({ id, selected, onSelect }: { id: ExamTemplate; selected: boolean; onSelect: () => void }) {
  const meta = EXAM_TEMPLATES.find((item) => item.id === id)!;
  return (
    <button type="button" onClick={onSelect} className={`rounded-xl border-2 p-3 text-left transition ${selected ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300'}`}>
      <div className={`mb-2 h-24 rounded-lg border ${wrapClass(id)} p-2`}>
        <p className="text-[10px] font-bold tracking-widest">REPORT CARD</p>
        <p className="mt-1 text-[9px]">Name · Father · Batch</p>
        <p className="mt-2 text-[9px] font-semibold">Rank · Marks</p>
      </div>
      <p className="text-sm font-semibold">{meta.name}</p>
      <p className="text-xs text-slate-500">{meta.blurb}</p>
    </button>
  );
}
