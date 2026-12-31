'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useOnlineExamsStore, type MCQ, type ExamRules, type ExamTemplate, defaultExamRules } from '@/lib/stores/online-exams-store';
import { useBatches } from '@/hooks/use-batches';
import { shuffledIndexes } from '@/lib/exam-shuffle';
import { ExamScorecard, TemplatePreview, EXAM_TEMPLATES } from '@/components/dashboard/exam-scorecard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Plus, CheckCircle2, Clock, Copy, Upload, Trash2 } from 'lucide-react';

const blankQuestion = (): MCQ => ({ id: crypto.randomUUID(), text: '', options: ['', '', '', ''], correct: 0 });
const fieldStyle = 'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm';
const initialDetails = {
  title: '',
  instructions: 'Read every question. One option is correct. Do not switch browser tabs if tab-lock is on.',
  classNumber: 0,
  section: '',
  batchName: '',
  start: '',
  end: '',
  template: 'navy-report' as ExamTemplate,
  marks: 4,
  negativeMarking: false,
  negativeMarks: 1,
};

function parseBulk(text: string): MCQ[] {
  const trimmed = text.trim();
  if (trimmed.startsWith('[')) {
    const rows: unknown = JSON.parse(trimmed);
    if (!Array.isArray(rows) || !rows.length || rows.length > 200) throw new Error('Upload 1–200 questions.');
    return rows.map((row) => {
      const item = row as { text?: string; options?: string[]; correct?: number };
      if (typeof item.text !== 'string' || !item.text.trim() || !Array.isArray(item.options) || item.options.length !== 4 || item.options.some((o) => typeof o !== 'string' || !o.trim()) || !Number.isInteger(item.correct) || (item.correct ?? -1) < 0 || (item.correct ?? 9) > 3) throw new Error('Invalid JSON question format.');
      return { id: crypto.randomUUID(), text: item.text, options: item.options, correct: item.correct as number };
    });
  }
  const lines = trimmed.split(/\r?\n/).filter((line) => line.trim());
  return lines.map((line) => {
    const parts = line.split(',').map((part) => part.trim());
    if (parts.length < 6) throw new Error('CSV: question,A,B,C,D,correct(1-4 or A-D)');
    const letter = parts[5].toUpperCase();
    const correct = Number(parts[5]) >= 1 && Number(parts[5]) <= 4 ? Number(parts[5]) - 1 : 'ABCD'.indexOf(letter);
    if (correct < 0 || correct > 3) throw new Error('Correct option must be 1-4 or A-D.');
    return { id: crypto.randomUUID(), text: parts[0], options: parts.slice(1, 5), correct };
  });
}

export default function OnlineExaminations() {
  const user = useAuthStore((s) => s.user);
  const students = useStudentsStore((s) => s.students);
  const batches = useBatches();
  const schoolName = useSettingsStore((s) => s.schoolName);
  const { exams, attempts, schedule, submit } = useOnlineExamsStore();
  const [now, setNow] = useState(0);
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState(initialDetails);
  const [rules, setRules] = useState<ExamRules>(defaultExamRules);
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [questionMode, setQuestionMode] = useState<'manual' | 'import'>('manual');
  const [custom, setCustom] = useState<MCQ>(blankQuestion());
  const [active, setActive] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [confirm, setConfirm] = useState(false);
  const [linkedExam, setLinkedExam] = useState<string | null>(null);
  const tabWarn = useRef(0);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => { setLinkedExam(new URLSearchParams(window.location.search).get('exam')); }, []);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);

  const manager = user?.role === 'admin' || user?.role === 'teacher';
  const linkedStudent = useCurrentStudent();
  const student = linkedStudent || students.find((s) => s.id === user?.studentId);
  const studentBatch = student ? batches.find((b) => b.classNumber === student.class) : undefined;
  const instituteExams = exams.filter((e) => !user?.instituteId || !e.instituteId || e.instituteId === user.instituteId);
  const eligible = instituteExams.filter((e) => student && student.status === 'active' && Number(e.classNumber) === Number(student.class));
  const test = eligible.find((e) => e.id === active);
  const visibleAttempts = attempts.filter((a) => instituteExams.some((e) => e.id === a.examId) && (manager || (user?.role === 'student' ? a.studentId === user.studentId : user?.role === 'parent' && !!user.familyId && students.some((s) => s.id === a.studentId && s.familyId === user.familyId))));
  const updateQuestion = (id: string, patch: Partial<MCQ>) => setQuestions((items) => items.map((q) => q.id === id ? { ...q, ...patch } : q));
  const batch = batches.find((item) => item.classNumber === details.classNumber);

  const paper = useMemo(() => {
    if (!test || !student) return [];
    const qOrder = test.rules?.shuffleQuestions === false ? test.questions.map((_, i) => i) : shuffledIndexes(test.questions.length, `${student.id}:${test.id}:q`);
    return qOrder.map((qi) => {
      const q = test.questions[qi];
      const oOrder = test.rules?.shuffleOptions === false ? [0, 1, 2, 3] : shuffledIndexes(4, `${student.id}:${test.id}:${q.id}:o`);
      return { q, oOrder };
    });
  }, [test, student]);

  const submitTest = (reason?: string) => {
    if (!test) return;
    try {
      submit(test.id, answersRef.current);
      setActive(null);
      setConfirm(false);
      toast.success(reason || 'Test submitted. Scorecard ready to print.');
    } catch (error) {
      toast.error((error as Error).message);
      setConfirm(false);
    }
  };

  useEffect(() => {
    if (!test || test.rules?.tabLock === false) return;
    const examId = test.id;
    const auto = test.rules?.autoSubmitOnTab !== false;
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      tabWarn.current += 1;
      if (tabWarn.current === 1 || !auto) {
        toast.warning('Do not switch tabs. Next move will auto-submit this test.');
        return;
      }
      try {
        submit(examId, answersRef.current);
        setActive(null);
        toast.success('Tab change detected — test submitted.');
      } catch (error) {
        toast.error((error as Error).message);
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [test, submit]);

  const goStep2 = () => {
    if (!details.title.trim() || !details.start || !details.end || Date.parse(details.start) >= Date.parse(details.end) || Date.parse(details.end) <= Date.now() || !details.classNumber) {
      toast.error('Enter the title, batch, start time, and end time.');
      return;
    }
    setStep(2);
  };

  const publish = () => {
    if (!questions.length) { toast.error('Add at least one question.'); return; }
    try {
      schedule({
        ...details,
        batchName: batch?.name || details.batchName,
        section: '',
        start: new Date(details.start).toISOString(),
        end: new Date(details.end).toISOString(),
        questions,
        rules,
      });
      setCreating(false);
      setStep(1);
      setDetails(initialDetails);
      setQuestions([]);
      setRules(defaultExamRules);
      toast.success('Test scheduled. It will appear on this batch’s Online Examinations page.');
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const rankOf = (examId: string, studentId: string) => {
    const ranked = attempts.filter((a) => a.examId === examId).sort((a, b) => b.score - a.score || a.submittedAt.localeCompare(b.submittedAt));
    const index = ranked.findIndex((a) => a.studentId === studentId);
    return index >= 0 ? index + 1 : undefined;
  };

  return (
    <div className="min-w-0 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-700 p-6 text-white">
        <div>
          <h1 className="text-2xl font-bold">Online Examinations</h1>
          <p className="mt-1 text-blue-100">{manager ? 'Create a test for a batch. Students will find it on their Online Examinations page.' : user?.role === 'parent' ? 'Your children’s online test scorecards.' : `Only tests for ${studentBatch?.name ?? 'your registered batch'} appear here.`}</p>
        </div>
        {manager && <Button onClick={() => { setCreating(!creating); setStep(1); }}><Plus className="mr-2 h-4 w-4" />{creating ? 'Close' : 'Create test'}</Button>}
      </header>

      {manager && creating && (
        <Card>
          <CardContent className="space-y-5 pt-6">
            <p className="text-sm font-semibold text-indigo-600">Step {step} of 4 · {['Details', 'Result template', 'Questions', 'Rules & publish'][step - 1]}</p>
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><Label htmlFor="exam-title">Test title</Label><Input id="exam-title" className="mt-1" value={details.title} onChange={(e) => setDetails({ ...details, title: e.target.value })} placeholder="JEE Physics Chapter Test" /></div>
                <div>
                  <Label htmlFor="exam-batch">Batch</Label>
                  <select id="exam-batch" className={fieldStyle} value={details.classNumber || ''} onChange={(e) => {
                    const next = batches.find((item) => String(item.classNumber) === e.target.value);
                    setDetails({ ...details, classNumber: next?.classNumber || 0, batchName: next?.name || '', section: next?.sections[0] || '' });
                  }}>
                    <option value="">Select batch</option>
                    {batches.map((item) => <option key={item.id} value={item.classNumber}>{item.name}</option>)}
                  </select>
                  {batch && <p className="mt-1 text-xs text-slate-500">{students.filter((s) => s.status === 'active' && s.class === batch.classNumber).length} registered student(s) only</p>}
                </div>
                <div><Label htmlFor="exam-marks">Marks per correct</Label><Input id="exam-marks" className="mt-1" type="number" min="1" value={details.marks} onChange={(e) => setDetails({ ...details, marks: Number(e.target.value) })} /></div>
                <div><Label htmlFor="exam-start">Start date & time</Label><Input id="exam-start" className="mt-1" type="datetime-local" value={details.start} onChange={(e) => setDetails({ ...details, start: e.target.value })} /></div>
                <div><Label htmlFor="exam-end">End date & time</Label><Input id="exam-end" className="mt-1" type="datetime-local" value={details.end} onChange={(e) => setDetails({ ...details, end: e.target.value })} /></div>
                <div>
                  <Label>Negative marking</Label>
                  <select className={fieldStyle} value={details.negativeMarking ? 'yes' : 'no'} onChange={(e) => setDetails({ ...details, negativeMarking: e.target.value === 'yes' })}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                {details.negativeMarking && <div><Label htmlFor="exam-neg">Marks deducted per wrong</Label><Input id="exam-neg" className="mt-1" type="number" min="0" step="0.25" value={details.negativeMarks} onChange={(e) => setDetails({ ...details, negativeMarks: Number(e.target.value) })} /></div>}
                <div className="sm:col-span-2"><Label htmlFor="exam-ins">Details / instructions</Label><Textarea id="exam-ins" className="mt-1" value={details.instructions} onChange={(e) => setDetails({ ...details, instructions: e.target.value })} /></div>
                <Button onClick={goStep2}>Next: Choose template</Button>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">The printed scorecard includes name, father name, batch, test name, rank, and marks.</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {EXAM_TEMPLATES.map((item) => (
                    <TemplatePreview key={item.id} id={item.id} selected={details.template === item.id} onSelect={() => setDetails({ ...details, template: item.id })} />
                  ))}
                </div>
                <div className="flex gap-2"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button onClick={() => setStep(3)}>Next: Questions</Button></div>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-indigo-50 p-3 text-sm">{details.title} · {details.batchName} · {questions.length} questions</div>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Add questions">
                  <Button variant={questionMode === 'manual' ? 'default' : 'outline'} onClick={() => setQuestionMode('manual')}><Plus className="mr-2 h-4 w-4" />Write a question</Button>
                  <Button variant={questionMode === 'import' ? 'default' : 'outline'} onClick={() => setQuestionMode('import')}><Upload className="mr-2 h-4 w-4" />Import questions</Button>
                </div>
                {questionMode === 'import' && <section className="space-y-4 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-5 sm:p-6">
                  <div><h3 className="font-semibold">Import your question paper</h3><p className="mt-1 text-sm text-slate-600">Upload a JSON or CSV file, or download a sample to get started. Up to 200 questions · 1 MB maximum.</p></div>
                  <div className="flex flex-wrap gap-2">{(['csv', 'json'] as const).map((format) => <Button key={format} variant="outline" size="sm" onClick={() => {
                    const sample = format === 'json' ? JSON.stringify([{ text: 'What is 2 + 2?', options: ['2', '3', '4', '5'], correct: 2 }], null, 2) : 'What is 2 + 2?,2,3,4,5,C';
                    const url = URL.createObjectURL(new Blob([sample], { type: format === 'json' ? 'application/json' : 'text/csv' }));
                    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'sample-questions.' + format; anchor.click(); URL.revokeObjectURL(url);
                  }}>Download {format.toUpperCase()} sample</Button>)}</div>
                  <Label htmlFor="exam-upload" className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border bg-white p-6 text-center hover:border-indigo-400">
                    <Upload className="h-7 w-7 text-indigo-600" /><span className="font-medium">Choose question file</span><span className="text-xs text-slate-500">JSON or CSV · Questions are added to your paper below</span>
                  </Label>
                  <input id="exam-upload" className="sr-only" type="file" accept=".json,.csv,text/csv,application/json" onChange={async (event) => {
                    const file = event.target.files?.[0]; if (!file) return;
                    try {
                      if (file.size > 1000000) throw new Error('File must be under 1 MB.');
                      const imported = parseBulk(await file.text());
                      if (questions.length + imported.length > 200) throw new Error('A test can contain up to 200 questions.');
                      setQuestions((previous) => [...previous, ...imported]); toast.success(imported.length + ' questions imported');
                    } catch (error) { toast.error((error as Error).message); }
                    event.target.value = '';
                  }} />
                  <details className="text-sm text-slate-600"><summary className="cursor-pointer font-medium">File format help</summary><p className="mt-2">CSV: one question per row, followed by four options and the correct answer (A–D). Use the sample without a header row. JSON: use the sample structure; correct answers are numbered 0–3.</p></details>
                </section>}
                {questionMode === 'manual' && <section className="rounded-xl border p-5 space-y-4">
                  <div><h3 className="font-semibold">Write a question</h3><p className="mt-1 text-sm text-slate-500">Add four options, then choose the correct answer.</p></div>
                  <Label htmlFor="question-text">Question</Label><Textarea id="question-text" rows={3} value={custom.text} onChange={(e) => setCustom({ ...custom, text: e.target.value })} placeholder="Question" />
                  <div className="grid gap-2 sm:grid-cols-2">{custom.options.map((option, i) => (
                    <div key={i} className="space-y-1.5"><Label htmlFor={`question-option-${i}`}>Option {String.fromCharCode(65 + i)}</Label><Input id={`question-option-${i}`} value={option} placeholder="Enter answer option" onChange={(e) => setCustom({ ...custom, options: custom.options.map((o, idx) => idx === i ? e.target.value : o) })} /></div>
                  ))}</div>
                  <div className="flex flex-wrap items-end gap-3">
                    <div><Label>Correct option</Label><select className={fieldStyle} value={custom.correct} onChange={(e) => setCustom({ ...custom, correct: Number(e.target.value) })}>{[0, 1, 2, 3].map((i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}</option>)}</select></div>
                    <Button onClick={() => {
                      if (questions.length >= 200) { toast.error('A test can contain up to 200 questions.'); return; }
                      if (!custom.text.trim() || custom.options.some((o) => !o.trim())) { toast.error('Enter the question and all four options.'); return; }
                      setQuestions((items) => [...items, custom]);
                      setCustom(blankQuestion());
                    }}>Add question</Button>
                  </div>
                </section>}
                <div className="flex items-center justify-between border-b pb-3"><h3 className="font-semibold">Question paper</h3><span className="text-sm text-slate-500">{questions.length} questions · {questions.length * details.marks} marks</span></div>
                {!questions.length && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-slate-500">Your paper is empty. Write a question or import a file to get started.</p>}
                {questions.map((q, index) => (
                  <section key={q.id} className="rounded-xl border p-4 space-y-2">
                    <div className="flex justify-between"><p className="font-medium">Q{index + 1}. {q.text}</p><Button variant="ghost" size="sm" onClick={() => setQuestions(questions.filter((item) => item.id !== q.id))}><Trash2 className="h-4 w-4" /></Button></div>
                    <p className="text-xs text-slate-500">Correct: {String.fromCharCode(65 + q.correct)}. {q.options[q.correct]}</p>
                    <div className="grid gap-2 sm:grid-cols-2">{q.options.map((option, i) => <Input key={i} value={option} onChange={(e) => updateQuestion(q.id, { options: q.options.map((o, idx) => idx === i ? e.target.value : o) })} />)}</div>
                  </section>
                ))}
                <div className="flex gap-2"><Button variant="outline" onClick={() => setStep(2)}>Back</Button><Button disabled={!questions.length} onClick={() => setStep(4)}>Next: Rules</Button></div>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">Turn on the rules you want to apply.</p>
                {([
                  ['shuffleQuestions', 'Each student gets questions in a different order'],
                  ['shuffleOptions', 'Each student gets options in a different order'],
                  ['tabLock', 'Warn the student when they leave the test tab'],
                  ['autoSubmitOnTab', 'Auto-submit if they switch tabs again'],
                ] as [keyof ExamRules, string][]).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                    <input type="checkbox" checked={rules[key]} onChange={(e) => setRules({ ...rules, [key]: e.target.checked })} />
                    {label}
                  </label>
                ))}
                <div className="flex gap-2"><Button variant="outline" onClick={() => setStep(3)}>Back</Button><Button onClick={publish}>Schedule test</Button></div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {user?.role === 'student' && !student && <p className="rounded-lg border p-4">Your login must be linked to an active student record to take tests.</p>}
      {linkedExam && user?.role === 'student' && <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm">{eligible.some((exam) => exam.id === linkedExam) ? 'Your linked test is below. Start only during the live window.' : 'This test is only for registered students of the scheduled batch.'}</div>}

      {!test && user?.role !== 'parent' && (
        <div className="grid gap-4 md:grid-cols-2">
          {(manager ? instituteExams : eligible).map((exam) => {
            const done = attempts.some((a) => a.examId === exam.id && (a.studentId === user?.studentId || a.studentId === student?.id));
            const status = now < Date.parse(exam.start) ? 'Upcoming' : now > Date.parse(exam.end) ? 'Ended' : 'Live';
            const link = typeof location !== 'undefined' ? `${location.origin}/dashboard/student/online-exams?exam=${exam.id}` : `/dashboard/student/online-exams?exam=${exam.id}`;
            return (
              <Card key={exam.id} className={linkedExam === exam.id ? 'ring-2 ring-indigo-400' : undefined}>
                <CardContent className="space-y-3 pt-5">
                  <span className="text-xs font-semibold text-indigo-700">{status} · {exam.batchName || studentBatch?.name || `Batch ${exam.classNumber}`}</span>
                  <h2 className="text-lg font-semibold">{exam.title}</h2>
                  <p className="text-sm text-slate-500">{exam.questions.length} MCQs · {exam.questions.length * exam.marks} marks{exam.negativeMarking ? ` · −${exam.negativeMarks} / wrong` : ' · no negative marking'}</p>
                  <p className="text-sm"><Clock className="mr-1 inline h-4 w-4" />{new Date(exam.start).toLocaleString('en-IN')} – {new Date(exam.end).toLocaleString('en-IN')}</p>
                  {exam.instructions && <p className="whitespace-pre-wrap text-sm text-slate-600">{exam.instructions}</p>}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-slate-500">Exam link</p>
                    <p className="break-all rounded-lg bg-slate-50 p-2 font-mono text-xs text-slate-700">{link}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(link); toast.success('Exam link copied'); } catch { toast.error('Unable to copy link.'); } }}><Copy className="mr-2 h-4 w-4" />Copy link</Button>
                    {!manager && (
                      <Button disabled={done || status !== 'Live'} onClick={() => { tabWarn.current = 0; setActive(exam.id); setAnswers({}); }}>{done ? 'Submitted' : status === 'Live' ? 'Start test' : status}</Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {!manager && !eligible.length && (
            <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-slate-500">
              {student ? `There is no online test for ${studentBatch?.name || 'your batch'} yet. When an admin schedules one, the title, timing, marks, and start link will appear here.` : 'Tests appear here after your login is linked to a student profile.'}
            </p>
          )}
        </div>
      )}

      {test && (
        <Card>
          <CardContent className="space-y-5 pt-6">
            <h2 className="text-xl font-bold">{test.title}</h2>
            <p role="status" className="font-medium text-indigo-700">{now > Date.parse(test.end) ? 'Exam ended.' : `${Math.max(0, Math.ceil((Date.parse(test.end) - now) / 60000))} minutes remaining`} · {Object.keys(answers).length}/{test.questions.length} answered</p>
            {test.rules?.tabLock !== false && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Do not open another tab. Switching away can auto-submit this test.</p>}
            {paper.map(({ q, oOrder }, index) => (
              <fieldset key={q.id} disabled={now > Date.parse(test.end)} className="space-y-3 rounded-xl border p-4">
                <legend className="px-2 font-medium">{index + 1}. {q.text}</legend>
                {oOrder.map((original, display) => (
                  <label key={original} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${answers[q.id] === original ? 'border-indigo-500 bg-indigo-50' : 'hover:bg-slate-50'}`}>
                    <input type="radio" name={q.id} checked={answers[q.id] === original} onChange={() => setAnswers({ ...answers, [q.id]: original })} />
                    {String.fromCharCode(65 + display)}. {q.options[original]}
                  </label>
                ))}
              </fieldset>
            ))}
            <Button disabled={now > Date.parse(test.end)} onClick={() => setConfirm(true)}>Submit test</Button>
            <Button variant="outline" onClick={() => { if (window.confirm('Leave this test? Unsaved answers will be lost.')) setActive(null); }}>Leave test</Button>
          </CardContent>
        </Card>
      )}

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><CheckCircle2 className="h-5 w-5 text-indigo-600" />Results</h2>
        {!visibleAttempts.length && <p className="rounded-xl border border-dashed p-6 text-sm text-slate-500">Results appear after students submit. Parents see the same printable scorecards.</p>}
        {visibleAttempts.map((attempt) => {
          const exam = instituteExams.find((e) => e.id === attempt.examId);
          if (!exam) return null;
          const child = students.find((s) => s.id === attempt.studentId);
          return <ExamScorecard key={attempt.id} attempt={attempt} exam={exam} student={child} institute={schoolName} rank={rankOf(exam.id, attempt.studentId)} review={manager || user?.role === 'student'} />;
        })}
      </section>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit your answers?</DialogTitle>
            <DialogDescription>You answered {Object.keys(answers).length} of {test?.questions.length} questions. You can submit only once.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>Keep answering</Button>
            <Button onClick={() => submitTest()}>Confirm submission</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
